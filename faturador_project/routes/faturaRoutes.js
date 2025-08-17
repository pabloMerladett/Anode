const express = require("express");
const router = express.Router();
const db = require("../models/db");

router.get("/", (req, res) => {
  res.render("faturador");
});

router.get("/novo-numero", (req, res) => {
  const ultimo = db.prepare("SELECT numero FROM talonario ORDER BY numero DESC LIMIT 1").get();
  const prox = ultimo ? ultimo.numero + 1 : 1;
  res.json({ numero: prox });
});

router.get("/cliente/:doc", (req, res) => {
  const cli = db.prepare("SELECT * FROM clientes WHERE documento = ?").get(req.params.doc);
  res.json(cli || {});
});

router.get("/produto/:cod", (req, res) => {
  const prod = db.prepare("SELECT * FROM produtos WHERE codigo = ?").get(req.params.cod);
  res.json(prod || {});
});

router.post("/add-item", (req, res) => {
  const { numeroFatura, codigo_produto, produto, quantidade, preco_unitario, subtotal } = req.body;
  db.prepare(\`
    INSERT INTO pre_notas (numeroFatura, codigo_produto, produto, quantidade, preco_unitario, subtotal)
    VALUES (?, ?, ?, ?, ?, ?)
  \`).run(numeroFatura, codigo_produto, produto, quantidade, preco_unitario, subtotal);
  res.sendStatus(200);
});
  
router.get("/itens/:numero", (req, res) => {
  const itens = db.prepare("SELECT * FROM fatura_itens WHERE numeroFatura = ?").all(req.params.numero);
  res.json(itens);
});

router.post("/finalizar", (req, res) => {
  const { numeroFatura, documento, nome, total } = req.body;
  db.prepare(\`
    INSERT INTO faturas (numero, documento, nome, total, data)
    VALUES (?, ?, ?, ?, datetime('now'))
  \`).run(numeroFatura, documento, nome, total);
  res.sendStatus(200);
});

)};
module.exports = router;