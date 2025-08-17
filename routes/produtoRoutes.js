const express = require("express");
const router = express.Router();
const db = require("../models/db");

// LISTAR PRODUTOS
router.get("/", (req, res) => {
  const produtos = db.prepare("SELECT * FROM produtos").all();
  res.render("produtos/index", { produtos });
});

// FORMULÁRIO DE NOVO PRODUTO
router.get("/add", (req, res) => {
  res.render("produtos/add");
});

// SALVAR NOVO PRODUTO
router.post("/add", (req, res) => {
  const { codigo, produto, descricao, preco } = req.body;

  try {
    db.prepare("INSERT INTO produtos (numeroFatura, documento, nome, codigo_produto, produto, quantidade, preco, total) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
      .run(numeroFatura, documento, nome, codigo_produto, produto, quantidade, preco, total);

    req.flash("success_msg", "Produto cadastrado com sucesso!");
    res.redirect("/produtos");
  } catch (err) {
    console.error(err);
    req.flash("error_msg", "Erro ao cadastrar produto.");
    res.redirect("/produtos");
  }
});

// FORMULÁRIO DE EDIÇÃO
router.get("/edit/:id", (req, res) => {
  const prod = db.prepare("SELECT * FROM produtos WHERE id = ?").get(req.params.id);
  res.render("produtos/edit", { prod });
});

// ATUALIZAR PRODUTO
router.post("/edit/:id", (req, res) => {
  const { codigo, produto, descricao, preco } = req.body;

  db.prepare("UPDATE produtos SET codigo = ?, produto = ?, descricao = ?, preco = ? WHERE id = ?")
    .run(codigo, produto, descricao, preco, req.params.id);

  req.flash("success_msg", "Produto atualizado com sucesso!");
  res.redirect("/produtos");
});

// EXCLUIR PRODUTO
router.get("/delete/:id", (req, res) => {
  db.prepare("DELETE FROM produtos WHERE id = ?").run(req.params.id);
  req.flash("success_msg", "Produto removido!");
  res.redirect("/produtos");
});

module.exports = router;
