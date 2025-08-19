const db = require("../models/db");

// LISTAR clientes
exports.listarClientes = (req, res) => {
  try {
    const stmt = db.prepare("SELECT * FROM clientes ORDER BY id DESC");
    const clientes = stmt.all();
    res.render("clientes/index", {
      clientes,
      success_msg: req.flash("success_msg"),
      error_msg: req.flash("error_msg")
    });
  } catch (err) {
    req.flash("error_msg", "Erro ao buscar clientes.");
    res.redirect("/");
  }
};

// FORM de adicionar cliente
exports.formAdicionar = (req, res) => {
  res.render("clientes/add", {
    success_msg: req.flash("success_msg"),
    error_msg: req.flash("error_msg")
  });
};

// ADICIONAR cliente
exports.adicionarCliente = (req, res) => {
  const { documento, nome, telefone, endereco } = req.body;
  try {
    const stmt = db.prepare(`
      INSERT INTO clientes (documento, nome, telefone, endereco)
      VALUES (?, ?, ?, ?)
    `);
    stmt.run(documento, nome, telefone, endereco);
    req.flash("success_msg", "Cliente adicionado com sucesso.");
    res.redirect("/clientes");
  } catch (err) {
    req.flash("error_msg", "Erro ao adicionar cliente.");
    res.redirect("/clientes");
  }
};

// FORM de editar cliente
exports.editarCliente = (req, res) => {
  const { id } = req.params;
  try {
    const stmt = db.prepare("SELECT * FROM clientes WHERE id = ?");
    const cliente = stmt.get(id);
    if (!cliente) {
      req.flash("error_msg", "Cliente não encontrado.");
      return res.redirect("/clientes");
    }
    res.render("clientes/edit", {
      cliente,
      success_msg: req.flash("success_msg"),
      error_msg: req.flash("error_msg")
    });
  } catch (err) {
    req.flash("error_msg", "Erro ao buscar cliente.");
    res.redirect("/clientes");
  }
};

// ATUALIZAR cliente
exports.atualizarCliente = (req, res) => {
  const { id } = req.params;
  const { documento, nome, telefone, endereco } = req.body;
  try {
    const stmt = db.prepare(`
      UPDATE clientes
      SET documento = ?, nome = ?, telefone = ?, endereco = ?
      WHERE id = ?
    `);
    stmt.run(documento, nome, telefone, endereco, id);
    req.flash("success_msg", "Cliente atualizado com sucesso.");
    res.redirect("/clientes");
  } catch (err) {
    req.flash("error_msg", "Erro ao atualizar cliente.");
    res.redirect("/clientes");
  }
};

// DELETAR cliente
exports.deletarCliente = (req, res) => {
  const { id } = req.params;
  try {
    const stmt = db.prepare("DELETE FROM clientes WHERE id = ?");
    stmt.run(id);
    req.flash("success_msg", "Cliente deletado com sucesso.");
    res.redirect("/clientes");
  } catch (err) {
    req.flash("error_msg", "Erro ao deletar cliente.");
    res.redirect("/clientes");
  }
};
