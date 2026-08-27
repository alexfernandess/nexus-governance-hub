const Database = require('better-sqlite3');
const db = new Database('huproject.db');

const seedData = [
  { external_id: '#EP-005', priority: 'MÉDIA', title: 'Trava de "CA Obrigatório"', target_aghu: 'HU-Project', dod: 0, acceptanceCriteria: [{ text: 'Bloquear transição sem DOD', done: true }], assignees: ['AL'], story_points: 5, isBlocked: 0, tags: ['Governança', 'Regras de Negócio'], status: 'BACKLOG' },
  { external_id: '#EP-008', priority: 'ALTA', title: 'Configurar json-server (Mock API)', target_aghu: 'HU-Project', dod: 0, acceptanceCriteria: [{ text: 'Instalar json-server', done: true }, { text: 'Criar db.json', done: true }, { text: 'Substituir chamadas', done: false }, { text: 'Testar rotas', done: false }], assignees: ['JM', 'RC'], story_points: 8, isBlocked: 0, tags: ['Arquitetura', 'Backend'], status: 'BACKLOG' },
  { external_id: '#EP-010', priority: 'BAIXA', title: 'Assistente de Refinamento (IA)', target_aghu: 'HU-Project', dod: 0, acceptanceCriteria: [{ text: 'Integrar chamadas ao LLM', done: false }], assignees: ['PR'], story_points: 13, isBlocked: 0, tags: ['IA', 'Inovação'], status: 'BACKLOG' },
  { external_id: '#EP-001', priority: 'CRÍTICA', title: 'Modal de Criação/Edição de Card', target_aghu: 'HU-Project', dod: 0, acceptanceCriteria: [{ text: 'Criar React Portal', done: true }, { text: 'Implementar formulário', done: true }, { text: 'Adicionar botão Zen Mode', done: false }], assignees: ['AL', 'RC', 'JM'], story_points: 21, isBlocked: 0, tags: ['UI/UX', 'Core'], status: 'EM ANÁLISE' },
  { external_id: '#EP-006', priority: 'MÉDIA', title: 'Sistema Dinâmico de Tags', target_aghu: 'HU-Project', dod: 0, acceptanceCriteria: [{ text: 'Mapear tags padrão', done: true }, { text: 'Seleção múltipla', done: false }], assignees: ['JM'], story_points: 8, isBlocked: 1, tags: ['Funcionalidade'], status: 'EM ANÁLISE' },
  { external_id: '#EP-004', priority: 'ALTA', title: 'Refatoração do Card (DOD Inline)', target_aghu: 'HU-Project', dod: 50, acceptanceCriteria: [{ text: 'Extrair componente', done: true }, { text: 'Input controlado', done: false }], assignees: ['RC'], story_points: 13, isBlocked: 0, tags: ['Refatoração', 'React'], status: 'EM DESENVOLVIMENTO' },
  { external_id: '#EP-003', priority: 'MÉDIA', title: 'Spotlight Search Effect', target_aghu: 'HU-Project', dod: 100, acceptanceCriteria: [{ text: 'Transição suave', done: true }, { text: 'Gerenciar estados', done: true }], assignees: ['JM', 'AL'], story_points: 3, isBlocked: 0, tags: ['UX', 'Frontend'], status: 'EM HOMOLOGAÇÃO' },
  { external_id: '#EP-002', priority: 'CRÍTICA', title: 'Setup do Ambiente Local (Vite + Tailwind)', target_aghu: 'HU-Project', dod: 100, acceptanceCriteria: [{ text: 'Instalar dependências', done: true }, { text: 'Configurar index.css', done: true }, { text: 'Repositório Git', done: true }], assignees: ['AL', 'RC', 'PR'], story_points: 5, isBlocked: 0, tags: ['Infra'], status: 'CONCLUÍDO' },
  { external_id: '#AG-001', priority: 'MÉDIA', title: 'Integração de Ferramentas de Gestão', target_aghu: 'Comunidade AGHU', dod: 0, acceptanceCriteria: [], assignees: [], story_points: 0, isBlocked: 0, tags: ['Processos'], status: 'BACKLOG' }
];

try {
  const insert = db.prepare(`
    INSERT INTO work_items (external_id, title, target_aghu, assignee, story_points, priority, status, dod, acceptanceCriteria, isBlocked, tags) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const update = db.prepare(`
    UPDATE work_items SET 
      title = ?, target_aghu = ?, assignee = ?, story_points = ?, priority = ?, status = ?, dod = ?, acceptanceCriteria = ?, isBlocked = ?, tags = ?
    WHERE external_id = ?
  `);

  db.transaction(() => {
    // 1. Atualizar o Migrate SQLite manualmente para HU-Project
    db.prepare("UPDATE work_items SET target_aghu = 'HU-Project' WHERE title LIKE '%Migração SQLite%'").run();

    for (const card of seedData) {
      // Verifica se já existe
      const existing = db.prepare('SELECT id FROM work_items WHERE external_id = ?').get(card.external_id);
      
      const assigneeJson = JSON.stringify(card.assignees || []);
      const tagsJson = JSON.stringify(card.tags || []);
      const criteriaJson = JSON.stringify(card.acceptanceCriteria || []);

      if (existing) {
        update.run(
          card.title, card.target_aghu, assigneeJson, card.story_points, card.priority, card.status, card.dod, criteriaJson, card.isBlocked, tagsJson, card.external_id
        );
      } else {
        insert.run(
          card.external_id, card.title, card.target_aghu, assigneeJson, card.story_points, card.priority, card.status, card.dod, criteriaJson, card.isBlocked, tagsJson
        );
      }
    }
  })();
  console.log("Migração concluída com sucesso!");
} catch (err) {
  console.error("Erro na importação:", err);
}
