const express = require("express");
const path = require("path");
const session = require("express-session");
const flash = require("express-flash");
const app = express();

const db = require("./models/db");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({ secret: "financeiro", resave: false, saveUninitialized: true }));
app.use(flash());

const faturaRoutes = require("./routes/faturaRoutes");
app.use("/fatura", faturaRoutes);

app.get("/", (req, res) => {
  res.redirect("/fatura");
});

app.get("/faturador", (req, res) => {
  res.render("faturador");
});

app.listen(3000, () => {
  console.log("Servidor rodando em http://localhost:3000");
});