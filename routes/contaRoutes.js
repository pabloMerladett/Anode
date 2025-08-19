const express = require("express");
const router = express.Router();
const db = require("../models/db");

// LISTAR MOVIMENTOS + SALDO POR CLIENTE
router.get("/", (req, res) => {
  const movimentos = db.prepare("SELECT * FROM contas ORDER BY id DESC").all();
  const saldoPorCliente = db.prepare(`
    SELECT documento_cliente, 
           SUM(CASE WHEN tipo='credito' THEN valor ELSE -valor END) AS saldo
    FROM contas
    GROUP BY documento_cliente
  `).all();

  res.render("contas/index", { movimentos, saldoPorCliente });
});

router.get("/listar", (req, res) => {
  const movimentos = db.prepare("SELECT * FROM contas ORDER BY id DESC").all();
  const saldoPorCliente = db.prepare(`
    SELECT documento_cliente, 
           SUM(CASE WHEN tipo='credito' THEN valor ELSE -valor END) AS saldo
    FROM contas
    GROUP BY documento_cliente
  `).all();

  res.render("contas/index", { movimentos, saldoPorCliente });
});

module.exports = router;
