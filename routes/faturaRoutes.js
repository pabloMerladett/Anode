const express = require("express"); 
const router = express.Router();
const db = require("../models/db");

// =============================
// TELA FATURADOR
// =============================
router.get("/", (req, res) => {
  res.render("fatura/faturador");
});

// =============================
// BUSCAR CLIENTE
// =============================
router.get("/cliente/:documento", (req, res) => {
  const cliente = db.prepare("SELECT * FROM clientes WHERE documento = ?").get(req.params.documento);
  res.json(cliente || {});
});

// =============================
// GERAR NOVO NUMERO DE FATURA
// =============================
router.get("/novo-numero", (req, res) => {
  const ultimo = db.prepare("SELECT ultimo_numero FROM numerador WHERE id = 1").get();
  const prox = ultimo ? ultimo.ultimo_numero + 1 : 1;

  // Atualiza numerador para já reservar o número
  db.prepare("UPDATE numerador SET ultimo_numero = ? WHERE id = 1").run(prox);

  res.json({ numero: prox });
});

// =============================
// BUSCAR PRODUTO
// =============================
router.get('/produto/:codigo', (req, res) => {
  const codigo = req.params.codigo;
  const sql = "SELECT codigo, produto, descricao, preco FROM produtos WHERE codigo = ?";
  const prod = db.prepare(sql).get(codigo);

  if (!prod) {
    return res.json({});
  }

  res.json(prod);
});

// =============================
// ADD ITEM (pré-nota)
// =============================
router.post("/add-pre-nota", (req, res) => {
  const {
    numero_fatura,
    documento,
    nome,
    codigo_produto,
    produto,
    quantidade,
    preco,
    total
  } = req.body;

  try {
    // Busca último numero_fatura já reservado

    db.prepare(`
      INSERT INTO pre_nota (
        numero_fatura,
        documento,
        nome,
        codigo_produto,
        produto,
        quantidade,
        preco,
        total
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      numero_fatura,
      documento,
      nome,
      codigo_produto,
      produto,
      quantidade,
      preco,
      total
    );

    res.status(200).json({ success: true, numero_fatura });
  } catch (err) {
    console.error("Erro ao adicionar item à pre_nota:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// =============================
// LISTAR ITENS DA FATURA ATUAL
// =============================
router.get("/itens/:numero", (req, res) => {
  const itens = db.prepare("SELECT * FROM pre_nota WHERE numero_fatura = ?").all(req.params.numero);
  res.json(itens);
});

// =============================
// FINALIZAR FATURA
// =============================
router.post("/finalizar", (req, res) => {
  const { documento, nome } = req.body;

  try {
    // Pega numero_fatura atual
    const ultimo = db.prepare("SELECT ultimo_numero FROM numerador WHERE id = 1").get();
    const numero_fatura = ultimo ? ultimo.ultimo_numero : 1;

    // Pega os itens da pré-nota
    const itens = db.prepare("SELECT * FROM pre_nota WHERE numero_fatura = ?").all(numero_fatura);

    if (!itens || itens.length === 0) {
      return res.status(400).json({ error: "Nenhum item na fatura." });
    }

    // Grava itens no talonario
    const insertTalonario = db.prepare(`
      INSERT INTO talonario (
        numero_fatura,
        documento,
        nome,
        codigo_produto,
        produto,
        quantidade,
        preco,
        total,
        data
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now','localtime'))
    `);

    itens.forEach(item => {
      insertTalonario.run(
        numero_fatura,
        documento,
        nome,
        item.codigo_produto,
        item.produto,
        item.quantidade,
        item.preco,
        item.total
      );
    });

    // Total geral
    const valorTotal = itens.reduce((soma, i) => soma + i.total, 0);

    // Lança débito em contas
    db.prepare(`
      INSERT INTO contas (documento_cliente, nome_cliente, tipo, valor, data, origem)
      VALUES (?, ?, 'debito', ?, datetime('now','localtime'), 'fatura')
    `).run(documento, nome, valorTotal);

    res.json({ ok: true, numero_fatura });
  } catch (err) {
    console.error("Erro ao finalizar fatura:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// =============================
// LISTAR TODAS AS FATURAS
// =============================
router.get("/listar", (req, res) => {
  try {
    const faturas = db.prepare("SELECT * FROM talonario ORDER BY data DESC").all();
    res.render("fatura/listar", { talonario: faturas });
  } catch (err) {
    console.error("Erro ao listar faturas:", err.message);
    res.status(500).json({ error: "Erro ao listar faturas" });
  }
});


module.exports = router;
