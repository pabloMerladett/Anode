const express = require("express");
const router = express.Router();
const clienteController = require("../controllers/clienteController");

// LISTAR clientes
router.get("/", clienteController.listarClientes);

// FORM de adicionar
router.get("/add", clienteController.formAdicionar);

// ADICIONAR cliente
router.post("/add", clienteController.adicionarCliente);

// FORM de editar
router.get("/edit/:id", clienteController.editarCliente);

// ATUALIZAR cliente
router.post("/update/:id", clienteController.atualizarCliente);

// DELETAR cliente
router.get("/delete/:id", clienteController.deletarCliente);

module.exports = router;
