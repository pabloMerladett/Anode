const express = require("express");
const router = express.Router();
const CobranzaController = require("../controllers/cobranzaController");

// Mostrar formulário de cobrança
router.get("/form", CobranzaController.formCobranza);

// Buscar cliente pelo documento
router.post("/buscar", CobranzaController.buscarCliente);

// Registrar pagamento
router.post("/registrar", CobranzaController.registrarPagamento);

module.exports = router;
