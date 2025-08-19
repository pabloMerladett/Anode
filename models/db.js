// models/db.js
const Database = require("better-sqlite3");
const path = require("path");

const dbPath = path.resolve(__dirname, "../database/finance.db");
const db = new Database(dbPath, { verbose: console.log });

try {
  console.log("Banco conectado com sucesso.");
} catch (err) {
  console.error("Erro ao abrir banco:", err.message);
}

module.exports = db;


