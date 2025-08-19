const db = require("../models/db");

// Exibir formulário
exports.formCobranza = (req, res) => {
  res.render("cobranza/form", {
    cliente: null,
    saldo: null,
    erro: null,
    sucesso: null
  });
};

// Buscar cliente pelo documento
exports.buscarCliente = (req, res) => {
  const { documento_cliente } = req.body;

  try {
    const cliente = db.prepare(`
      SELECT nome_cliente FROM contas WHERE documento_cliente = ? LIMIT 1
    `).get(documento_cliente);

    if (!cliente) {
      return res.render("cobranza/form", {
        cliente: null,
        saldo: null,
        erro: "Cliente não encontrado.",
        sucesso: null
      });
    }

    const saldoRow = db.prepare(`
      SELECT 
        IFNULL(SUM(CASE WHEN tipo = 'debito' THEN valor ELSE 0 END),0) -
        IFNULL(SUM(CASE WHEN tipo = 'credito' THEN valor ELSE 0 END),0) as saldo
      FROM contas WHERE documento_cliente = ?
    `).get(documento_cliente);

    res.render("cobranza/form", {
      cliente: { documento_cliente, nome: cliente.nome_cliente },
      saldo: saldoRow.saldo,
      erro: null,
      sucesso: null
    });
  } catch (err) {
    console.error("Erro buscar cliente:", err.message);
    res.status(500).send("Erro ao buscar cliente.");
  }
};

// Registrar pagamento
exports.registrarPagamento = (req, res) => {
  const { documento_cliente, valor } = req.body;

  try {
    const cliente = db.prepare(`
      SELECT nome_cliente FROM contas WHERE documento_cliente = ? LIMIT 1
    `).get(documento_cliente);

    if (!cliente) {
      return res.render("cobranza/form", {
        cliente: null,
        saldo: null,
        erro: "Cliente não encontrado.",
        sucesso: null
      });
    }

    db.prepare(`
      INSERT INTO contas (documento_cliente, nome_cliente, valor, origem, tipo)
      VALUES (?, ?, ?, 'cobranza', 'credito')
    `).run(documento_cliente, cliente.nome_cliente, parseFloat(valor));

    const saldoRow = db.prepare(`
      SELECT 
        IFNULL(SUM(CASE WHEN tipo = 'debito' THEN valor ELSE 0 END),0) -
        IFNULL(SUM(CASE WHEN tipo = 'credito' THEN valor ELSE 0 END),0) as saldo
      FROM contas WHERE documento_cliente = ?
    `).get(documento_cliente);

    res.render("cobranza/form", {
      cliente: { documento_cliente, nome: cliente.nome_cliente },
      saldo: saldoRow.saldo,
      erro: null,
      sucesso: "Pagamento registrado com sucesso!"
    });
  } catch (err) {
    console.error("Erro registrar pagamento:", err.message);
    res.status(500).send("Erro ao registrar pagamento.");
  }
};
