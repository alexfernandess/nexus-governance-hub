import Database from 'better-sqlite3';

console.log('🚀 Iniciando saneamento do banco de dados (WIP & Portfólios)...');

try {
  const db = new Database('huproject.db');

  // 1. Garantir que os projetos de suporte existam na tabela projects
  const insertProj = db.prepare(`
    INSERT INTO projects (id, name, sigla, owner, color_theme, estimativa, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO NOTHING
  `);
  insertProj.run('intranet', 'Intranet', 'INTR', 'Alex Alves', 'purple', 'fibonacci', 'Inativo');
  insertProj.run('siof', 'SIOF', 'SIOF', 'Alex Alves', 'amber', 'fibonacci', 'Inativo');
  insertProj.run('siofi', 'SIOFI', 'SIOFI', 'Alex Alves', 'rose', 'fibonacci', 'Inativo');
  console.log('✅ Portfólios antigos cadastrados com sucesso.');

  // 2. Mapeamento e saneamento do HU-Project
  const resHu = db.prepare(`
    UPDATE work_items 
    SET projectId = 'huproject' 
    WHERE targetAghu = 'HU-Project' OR targetAghu IS NULL OR targetAghu = ''
  `).run();
  console.log(`✅ Associados ${resHu.changes} itens de trabalho ao HU-Project.`);

  // 3. Mapeamento e arquivamento de portfólios antigos para evitar poluição visual
  const resIntranet = db.prepare(`
    UPDATE work_items 
    SET projectId = 'intranet', status = 'CONCLUÍDO' 
    WHERE targetAghu = 'Intranet'
  `).run();
  console.log(`✅ Arquivados e associados ${resIntranet.changes} itens da Intranet.`);

  const resSiof = db.prepare(`
    UPDATE work_items 
    SET projectId = 'siof', status = 'CONCLUÍDO' 
    WHERE targetAghu = 'SIOF'
  `).run();
  console.log(`✅ Arquivados e associados ${resSiof.changes} itens do SIOF.`);

  const resSiofi = db.prepare(`
    UPDATE work_items 
    SET projectId = 'siofi', status = 'CONCLUÍDO' 
    WHERE targetAghu = 'SIOFI'
  `).run();
  console.log(`✅ Arquivados e associados ${resSiofi.changes} itens do SIOFI.`);

  // 4. Ajuste de fluxo (WIP Limpo): exatamente 1 item em andamento
  // ID 54 (Trilha de Auditoria) -> Mantido em EM DESENVOLVIMENTO
  // ID 99 (Pesquisa Avançada) e ID 101 (Soft Delete) -> Movidos para CONCLUÍDO (Done)
  // ID 161 (Alerta Quebra WIP) e ID 168 (Demanda Recuperada) -> Movidos para BACKLOG (To Do)
  
  const resConcluidos = db.prepare(`
    UPDATE work_items 
    SET status = 'CONCLUÍDO' 
    WHERE id IN (99, 101)
  `).run();

  const resBacklog = db.prepare(`
    UPDATE work_items 
    SET status = 'BACKLOG' 
    WHERE id IN (161, 168)
  `).run();

  const resAndamento = db.prepare(`
    UPDATE work_items 
    SET status = 'EM DESENVOLVIMENTO' 
    WHERE id = 54
  `).run();

  console.log(`✅ Ajustado WIP: 1 item em andamento, ${resConcluidos.changes} itens concluídos e ${resBacklog.changes} itens no Backlog.`);
  
  db.close();
  console.log('🎉 Saneamento do MVP concluído com sucesso!');

} catch (error) {
  console.error('❌ Falha crítica no saneamento do banco de dados:', error.message);
  process.exit(1);
}
