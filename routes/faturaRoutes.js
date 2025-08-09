const express = require("express");
const router = express.Router();
const db = require("../models/db");

// TELA FATURADOR
router.get("/", (req, res) => {
  res.render("fatura/faturador");
});

// BUSCAR CLIENTE
router.get("/cliente/:documento", (req, res) => {
  const cliente = db.prepare("SELECT * FROM clientes WHERE documento = ?").get(req.params.documento);
  res.json(cliente || {});
});

// GERAR NOVO NUMERO DE FATURA
router.get("/novo-numero", (req, res) => {
  const ultimo = db.prepare("SELECT numero FROM faturas ORDER BY numero DESC LIMIT 1").get();
  const prox = ultimo ? ultimo.numero + 1 : 1;
  res.json({ numero: prox });
});

// BUSCAR PRODUTO
router.get("/produto/:codigo", (req, res) => {
  const prod = db.prepare("SELECT * FROM produtos WHERE codigo = ?").get(req.params.codigo);
  res.json(prod || {});
});

// ADD ITEM (pré-nota)
router.post("/add-item", (req, res) => {
  const { numeroFatura, codigo_produto, produto, quantidade, preco_unitario, subtotal } = req.body;
  db.prepare(`
    INSERT INTO fatura_itens (numeroFatura, codigo_produto, produto, quantidade, preco_unitario, subtotal)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(numeroFatura, codigo_produto, produto, quantidade, preco_unitario, subtotal);
  res.sendStatus(200);
});

// LISTAR ITENS DA FATURA ATUAL
router.get("/itens/:numero", (req, res) => {
  const itens = db.prepare("SELECT * FROM fatura_itens WHERE numeroFatura = ?").all(req.params.numero);
  res.json(itens);
});

// FINALIZAR FATURA
router.post("/finalizar", (req, res) => {
  const { numeroFatura, documento, nome, total } = req.body;
  // insere cabeçalho
  db.prepare(`INSERT INTO faturas (numero, documento_cliente, nome_cliente, data, total) VALUES (?, ?, ?, datetime('now','localtime'), ?)`)
    .run(numeroFatura, documento, nome, total);

  // lança débito na conta
  db.prepare(`INSERT INTO contas (documento_cliente, tipo, valor, origem, numero_fatura) VALUES (?, 'debito', ?, 'fatura', ?)`)
    .run(documento, total, numeroFatura);

  res.json({ ok: true });
});

module.exports = router;
