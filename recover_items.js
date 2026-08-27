import Database from 'better-sqlite3';
import path from 'path';

// Inicialização direta do banco de dados na raiz do workspace
const dbPath = path.resolve('huproject.db');
const db = new Database(dbPath);

try {
  console.log('🔄 [RECUPERAÇÃO] Analisando o histórico com tratamento de conflitos...');

  // Executa todo o processo dentro de uma transação segura
  const runRecovery = db.transaction(() => {
    // 1. Identifica IDs presentes no histórico mas ausentes na tabela work_items
    const missingQuery = db.prepare(`
      SELECT DISTINCT work_item_id 
      FROM workItemHistory 
      WHERE work_item_id NOT IN (SELECT id FROM work_items)
    `);
    const missingRows = missingQuery.all();
    const missingIds = missingRows.map(r => r.work_item_id);

    console.log(`📊 Encontrados ${missingIds.length} IDs ausentes na tabela principal.`);

    if (missingIds.length === 0) {
      console.log('✨ Todos os itens do histórico já estão presentes na base ativa.');
      return;
    }

    let restoredCount = 0;
    let skippedCount = 0;

    // 2. Para cada ID ausente, resgata as informações do último registro no histórico
    for (const id of missingIds) {
      const historyRecord = db.prepare(`
        SELECT * FROM workItemHistory 
        WHERE work_item_id = ? 
        ORDER BY id DESC 
        LIMIT 1
      `).get(id);

      if (historyRecord) {
        try {
          const extId = historyRecord.externalid || `EP-${id}`;

          // Verifica se o externalid já existe para evitar conflito de unique constraint
          const existingExt = db.prepare('SELECT id FROM work_items WHERE externalid = ?').get(extId);

          if (existingExt) {
            console.warn(`⚠️ Pulando ID ${id}: o externalid '${extId}' já pertence ao item ID ${existingExt.id}.`);
            skippedCount++;
            continue;
          }

          // Insere de volta na tabela work_items
          db.prepare(`
            INSERT INTO work_items (id, externalid, title, targetAg, assignee)
            VALUES (?, ?, ?, ?, ?)
          `).run(
            id,
            extId,
            historyRecord.title || `Item Restaurado ${id}`,
            historyRecord.targetAg || 'HU-Project',
            historyRecord.assignee || '["AL"]'
          );
          restoredCount++;
        } catch (err) {
          console.warn(`⚠️ Falha ao restaurar ID ${id}:`, err.message);
        }
      }
    }

    console.log(`✅ Sucesso! ${restoredCount} registros recuperados (${skippedCount} ignorados por conflito).`);
  });

  // Dispara a transação
  runRecovery();

  // Validação final da contagem
  const finalCount = db.prepare('SELECT COUNT(*) as total FROM work_items').get();
  console.log(`📈 Total atualizado de itens ativos na tabela work_items: ${finalCount.total}`);

} catch (error) {
  console.error('❌ Erro crítico durante o processo de recuperação:', error.message);
} finally {
  // Fecha a conexão com segurança
  db.close();
  console.log('🔒 Conexão com o banco fechada com segurança.');
}