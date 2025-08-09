const express = require("express");
const router = express.Router();
const db = require("../models/db");

// LISTAR CLIENTES
router.get("/", (req, res) => {
  const clientes = db.prepare("SELECT * FROM clientes").all();
  res.render("clientes/index", { clientes });
});

// FORMULÁRIO DE NOVO CLIENTE
router.get("/add", (req, res) => {
  res.render("clientes/add");
});

// SALVAR NOVO CLIENTE
router.post("/add", (req, res) => {
  const { documento, nome, telefone, endereco } = req.body;

  try {
    db.prepare("INSERT INTO clientes (documento, nome, telefone, endereco) VALUES (?, ?, ?, ?)")
      .run(documento, nome, telefone, endereco);

    req.flash("success_msg", "Cliente cadastrado com sucesso!");
    res.redirect("/clientes");
  } catch (err) {
    console.error(err);
    req.flash("error_msg", "Erro ao cadastrar cliente.");
    res.redirect("/clientes");
  }
});

// FORMULÁRIO DE EDIÇÃO
router.get("/edit/:id", (req, res) => {
  const cliente = db.prepare("SELECT * FROM clientes WHERE id = ?").get(req.params.id);
  res.render("clientes/edit", { cliente });
});

// ATUALIZAR CLIENTE
router.post("/edit/:id", (req, res) => {
  const { documento, nome, telefone, endereco } = req.body;

  db.prepare(
    "UPDATE clientes SET documento = ?, nome = ?, telefone = ?, endereco = ? WHERE id = ?"
  ).run(documento, nome, telefone, endereco, req.params.id);

  req.flash("success_msg", "Cliente atualizado com sucesso!");
  res.redirect("/clientes");
});

// EXCLUIR CLIENTE
router.get("/delete/:id", (req, res) => {
  db.prepare("DELETE FROM clientes WHERE id = ?").run(req.params.id);
  req.flash("success_msg", "Cliente removido!");
  res.redirect("/clientes");
});

module.exports = router;
