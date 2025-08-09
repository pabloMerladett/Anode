-- Tabela de Clientes
CREATE TABLE IF NOT EXISTS clientes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  documento TEXT UNIQUE NOT NULL,
  nome TEXT NOT NULL,
  telefone TEXT,
  endereco TEXT
);

-- Tabela de Produtos
CREATE TABLE IF NOT EXISTS produtos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo TEXT UNIQUE NOT NULL,
  produto TEXT NOT NULL,
  descricao TEXT,
  preco REAL NOT NULL
);

-- Tabela de Pré-Nota (itens temporários antes da fatura oficial)
CREATE TABLE IF NOT EXISTS pre_nota (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero_fatura INTEGER,
  codigo_produto TEXT,
  produto TEXT,
  quantidade INTEGER,
  preco_unitario REAL,
  subtotal REAL
);

-- Tabela de Talonário (faturas emitidas oficialmente)
CREATE TABLE IF NOT EXISTS talonario (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero_fatura INTEGER,
  documento_cliente TEXT,
  nome_cliente TEXT,
  data TEXT,
  total REAL
);

-- Tabela de Contas (controle financeiro por cliente)
CREATE TABLE IF NOT EXISTS contas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  documento_cliente TEXT,
  tipo TEXT CHECK(tipo IN ('credito', 'debito')) NOT NULL,
  valor REAL NOT NULL,
  data TEXT DEFAULT (datetime('now','localtime')),
  origem TEXT
);

-- Tabela para controle do número sequencial da fatura
CREATE TABLE IF NOT EXISTS numerador (
  id INTEGER PRIMARY KEY,
  ultimo_numero INTEGER
);

-- Inicializa o numerador com valor 0, se não existir
INSERT INTO numerador (id, ultimo_numero)
SELECT 1, 0
WHERE NOT EXISTS (SELECT 1 FROM numerador WHERE id = 1);
