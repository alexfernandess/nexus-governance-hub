import Database from 'better-sqlite3';

const db = new Database('huproject.db');

const title = "Aprimoramento da Usabilidade";
const status = "EM DESENVOLVIMENTO";
const priority = "MÉDIA";
const tags = JSON.stringify(["Front-end", "Usabilidade", "Experiência do Usuário"]);
const dod = JSON.stringify([
  { text: "O cartão deve apresentar um sombreamento de elevação ao ser clicado", done: false, id: Date.now() },
  { text: "A movimentação entre as etapas do processo deve ser contínua e sem saltos bruscos na tela", done: false, id: Date.now() + 1 },
  { text: "O menu deve conter atalho direto para concluir", done: false, id: Date.now() + 2 }
]);

try {
  const info = db.prepare(`
    INSERT INTO work_items (title, status, priority, tags, dod, isBlocked)
    VALUES (?, ?, ?, ?, ?, 0)
  `).run(title, status, priority, tags, dod);

  console.log('✅ Card recuperado com sucesso! ID:', info.lastInsertRowid);
} catch (error) {
  console.error('❌ Erro ao recuperar o card:', error);
} finally {
  db.close();
}
