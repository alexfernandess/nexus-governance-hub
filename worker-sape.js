import 'dotenv/config';
import mysql from 'mysql2/promise';
import Database from 'better-sqlite3';

// 1. Conexão com o banco local do HU Project (SQLite)
const dbHu = new Database('huproject.db');

// ==========================================
// 🛠️ O "DE-PARA" DE STATUS (SAPE -> HU PROJECT)
// ==========================================
// Ajuste os números abaixo conforme os IDs da tabela 'issue_statuses' do seu Redmine.
// Pelo histórico, sabemos que existem status como "Em andamento", "Em validação" e "Validada".
const statusMap = {
    1: 'BACKLOG',             // Ex: Nova / Aberta
    2: 'EM DESENVOLVIMENTO',  // Ex: Em andamento
    3: 'EM HOMOLOGAÇÃO',      // Ex: Em validação / Feedback
    4: 'CONCLUÍDO',           // Ex: Validada
    5: 'CONCLUÍDO'            // Ex: Fechada
};

async function sincronizarSAPE() {
    console.log('🚀 [HU WORKER] Iniciando sincronização e Orquestração de Status...');

    let conexaoSape;

    try {
        // 2. Conexão com o banco do SAPE (MySQL)
        conexaoSape = await mysql.createConnection({
            host: process.env.SAPE_DB_HOST,
            port: process.env.SAPE_DB_PORT,
            user: process.env.SAPE_DB_USER,
            password: process.env.SAPE_DB_PASS,
            database: process.env.SAPE_DB_NAME
        });

        console.log('✅ [SAPE] Conectado ao MySQL com sucesso!');

        // 3. A Extração
        const [rows] = await conexaoSape.execute(`
            SELECT id, subject, status_id, project_id, description 
            FROM issues 
            WHERE project_id = 31
            ORDER BY created_on DESC
            LIMIT 5;
        `);

        console.log(`📥 Foram encontrados ${rows.length} registros no SAPE. Atualizando o Kanban...`);

        let inseridos = 0;
        let atualizados = 0;

        // 4. A Injeção e Movimentação (Upsert no HU Project)
        const transaction = dbHu.transaction((issues) => {
            for (const issue of issues) {
                const externalIdStr = `SAPE-${issue.id}`;
                const descricaoSegura = issue.description || 'Sem descrição detalhada. Acompanhar pelo link original.';
                const tagSape = JSON.stringify(['SAPE']);

                // MÁGICA AQUI: Descobre a coluna certa no Kanban ou joga pro Backlog se for um ID desconhecido
                const colunaDestino = statusMap[issue.status_id] || 'BACKLOG';

                const existing = dbHu.prepare('SELECT id, status FROM work_items WHERE externalId = ?').get(externalIdStr);

                if (existing) {
                    // Atualiza o card e MOVE de coluna se o status lá no SAPE mudou
                    dbHu.prepare(`
                        UPDATE work_items 
                        SET title = ?, description = ?, status = ?, targetAghu = ?, tags = ?, updatedAt = CURRENT_TIMESTAMP 
                        WHERE externalId = ?
                    `).run(issue.subject, descricaoSegura, colunaDestino, 'Intranet', tagSape, externalIdStr);

                    if (existing.status !== colunaDestino) {
                        console.log(`   🔀 Card #${issue.id} movido de ${existing.status} para ${colunaDestino}`);
                    }
                    atualizados++;
                } else {
                    // Insere o card novo JÁ NA COLUNA CORRETA
                    dbHu.prepare(`
                        INSERT INTO work_items (externalId, title, description, targetAghu, tags, status, priority, isBlocked) 
                        VALUES (?, ?, ?, ?, ?, ?, 'MÉDIA', 0)
                    `).run(externalIdStr, issue.subject, descricaoSegura, 'Intranet', tagSape, colunaDestino);
                    inseridos++;
                }
            }
        });

        transaction(rows);

        console.log(`🎉 [RESUMO] Orquestração concluída!`);
        console.log(`   ➡️ Cards Novos: ${inseridos}`);
        console.log(`   🔄 Cards Sincronizados/Movidos: ${atualizados}`);

    } catch (error) {
        console.error('❌ [ERRO] Falha na integração:', error.message);
    } finally {
        if (conexaoSape) {
            await conexaoSape.end();
            console.log('🔌 [SAPE] Conexão encerrada.');
        }
    }
}

sincronizarSAPE();