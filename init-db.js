import Database from 'better-sqlite3';
const db = new Database('huproject.db', { verbose: console.log });

// Criando a tabela de Itens de Trabalho (work_items) - Padrão HUBrasil
db.exec(`
  CREATE TABLE IF NOT EXISTS work_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    external_id TEXT UNIQUE,
    title TEXT NOT NULL,
    target_aghu TEXT,
    sprint_cycle TEXT,
    po_titular TEXT,
    po_eventual TEXT,
    assignee TEXT,
    description TEXT,
    dod_list TEXT,
    story_points TEXT,
    priority TEXT DEFAULT 'MÉDIA',
    status TEXT DEFAULT 'BACKLOG',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Criando a tabela de Audit Trail (audit_logs)
db.exec(`
  CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    timestamp TEXT,
    user TEXT,
    action TEXT,
    entityId TEXT,
    details TEXT
  );
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS workitemHistory (
    id TEXT PRIMARY KEY,
    action TEXT,
    cardId TEXT,
    user TEXT,
    previousState TEXT,
    newState TEXT,
    timestamp TEXT
  );
`);

console.log("✅ Base de dados 'huproject.db' estabilizada e tabelas 'work_items', 'audit_logs' e 'workitemHistory' criadas.");
db.close();