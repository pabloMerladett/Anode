// app.js
const express = require("express");
const path = require("path");
const session = require("express-session");
const flash = require("express-flash");

const app = express();

// Banco de dados
const db = require("./models/db");

// Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Flash e sessão
app.use(
  session({ secret: "financeiro", resave: false, saveUninitialized: true })
);
app.use(flash());

// Rotas
const clienteRoutes = require("./routes/clienteRoutes");
const produtoRoutes = require("./routes/produtoRoutes");
const faturaRoutes = require("./routes/faturaRoutes");
const contaRoutes = require("./routes/contaRoutes");
const cobranzaRoutes = require("./routes/cobranzaRoutes");




app.use("/cobranza", cobranzaRoutes);
app.use("/clientes", clienteRoutes);
app.use("/produtos", produtoRoutes);
app.use("/fatura", faturaRoutes);
app.use("/contas", contaRoutes);

// Rota principal
app.get("/", (req, res) => {
  res.render("index");
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
