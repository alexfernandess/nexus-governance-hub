import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import { GoogleGenerativeAI } from '@google/generative-ai';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

import 'dotenv/config';

const app = express();
// 1. Você conecta no banco
const db = new Database('huproject.db');

// 2. Você injeta essas linhas para habilitar a concorrência e chaves estrangeiras:
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// 3. Garantir a tabela de Itens de Trabalho (work_items)
db.exec(`
  CREATE TABLE IF NOT EXISTS work_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    externalId TEXT UNIQUE,
    title TEXT NOT NULL,
    targetAghu TEXT,
    assignee TEXT,
    storyPoints INTEGER DEFAULT 0,
    priority TEXT CHECK(priority IN ('BAIXA', 'MÉDIA', 'ALTA', 'CRÍTICA')),
    status TEXT DEFAULT 'BACKLOG',
    tags TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    dod INTEGER DEFAULT 0,
    acceptanceCriteria TEXT,
    isBlocked INTEGER DEFAULT 0,
    productOwners TEXT,
    uiScreenshot TEXT,
    description TEXT,
    hasExternalDependency INTEGER DEFAULT 0,
    external_id INT,
    ready_for_validation INTEGER DEFAULT 0,
    finished_at TEXT DEFAULT NULL
  );
`);

// 4. Garantir a tabela de Trilha de Auditoria (audit_logs)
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

// 5. Garantir a tabela de Projetos (projects)
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    sigla TEXT UNIQUE NOT NULL,
    owner TEXT,
    color_theme TEXT,
    estimativa TEXT,
    status TEXT DEFAULT 'Ativo',
    budget_action TEXT,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// 5b. Garantir a tabela de Histórico de Projetos (projectHistory)
db.exec(`
  CREATE TABLE IF NOT EXISTS projectHistory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id TEXT NOT NULL,
    action TEXT NOT NULL,
    user_name TEXT DEFAULT 'Alex Alves',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
  );
`);

try {
  db.exec('ALTER TABLE projects ADD COLUMN budget_action TEXT;');
} catch (e) {}

try {
  db.exec('ALTER TABLE projects ADD COLUMN description TEXT;');
} catch (e) {}

try {
  db.exec('ALTER TABLE projects ADD COLUMN document_number TEXT;');
} catch (e) {}

try {
  const projectCount = db.prepare('SELECT COUNT(*) as count FROM projects').get().count;
  if (projectCount === 0) {
    const insertProj = db.prepare(`
      INSERT INTO projects (id, name, sigla, owner, color_theme, estimativa, status, budget_action, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertProj.run('huproject', 'HU-Project', 'HU-Project', 'Alex Alves', 'blue', 'fibonacci', 'Ativo', '20W4 - Apoio a Hospitais', 'Gestão geral de projetos.');
    insertProj.run('comunidade', 'Comunidade AGHU', 'AGHU', 'Alex Alves', 'emerald', 'fibonacci', 'Ativo', '20W4 - Comunidade', 'Comunidade AGHU.');
    console.log('Seeded initial projects successfully.');
  }
} catch (e) {
  console.error('Error seeding projects:', e.message);
}

// 6. Garantir integridade relacional em work_items adicionando coluna projectId e executando migração
try {
  db.exec('ALTER TABLE work_items ADD COLUMN projectId TEXT;');
  console.log('Added projectId column to work_items table.');
} catch (e) {
  // Ignora se a coluna já existe
}

try {
  db.exec(`
    UPDATE work_items 
    SET projectId = 'huproject' 
    WHERE (projectId IS NULL OR projectId = '') AND (targetAghu = 'HU-Project' OR targetAghu IS NULL OR targetAghu = '');
  `);
  db.exec(`
    UPDATE work_items 
    SET projectId = 'comunidade' 
    WHERE (projectId IS NULL OR projectId = '') AND targetAghu = 'Comunidade AGHU';
  `);
  console.log('Migrated existing work_items to respective projectId.');
} catch (e) {
  console.error('Erro na migração de projetos existentes:', e.message);
}

// Configurar armazenamento do Multer (Upload de Protótipos)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'public/uploads';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('public/uploads'));

// Endpoint para buscar todos os gestores de TI consolidados
app.get('/api/gestores', (req, res) => {
  try {
    const gestores = db.prepare('SELECT * FROM gestores_ti ORDER BY sigla ASC').all();
    res.json(gestores);
  } catch (error) {
    console.error('Erro ao buscar gestores:', error);
    res.status(500).json({ error: 'Erro interno ao buscar gestores' });
  }
});

// Endpoint para inserir ou atualizar um gestor de TI
app.post('/api/gestores', (req, res) => {
  try {
    const {
      sigla, nome_unidade, uf, regiao,
      chefe_titular, celular_titular, email_titular,
      chefe_substituto, celular_substituto, email_substituto
    } = req.body;

    if (!sigla) {
      console.error('Erro de Inserção: Sigla não informada.');
      return res.status(400).json({ error: 'A Sigla é obrigatória.' });
    }

    if (email_titular) {
      const existingEmail = db.prepare('SELECT sigla FROM gestores_ti WHERE email_titular = ? AND sigla != ?').get(email_titular, sigla);
      if (existingEmail) {
        return res.status(400).json({ error: `E-mail corporativo já cadastrado para a unidade ${existingEmail.sigla}.` });
      }
    }

    const stmt = db.prepare(`
      INSERT INTO gestores_ti (
        regiao, uf, cidade, sigla, nome_unidade, superintendente,
        chefe_titular, email_titular, celular_titular, chefe_substituto, celular_substituto, email_substituto
      ) VALUES (
        @regiao, @uf, '', @sigla, @nome_unidade, '',
        @chefe_titular, @email_titular, @celular_titular, @chefe_substituto, @celular_substituto, @email_substituto
      )
      ON CONFLICT(sigla) DO UPDATE SET
        regiao=excluded.regiao,
        uf=excluded.uf,
        nome_unidade=excluded.nome_unidade,
        chefe_titular=excluded.chefe_titular,
        email_titular=excluded.email_titular,
        celular_titular=excluded.celular_titular,
        chefe_substituto=excluded.chefe_substituto,
        celular_substituto=excluded.celular_substituto,
        email_substituto=excluded.email_substituto;
    `);

    const result = stmt.run({
      sigla: sigla || '',
      nome_unidade: nome_unidade || '',
      uf: uf || '',
      regiao: regiao || '',
      chefe_titular: chefe_titular || '',
      celular_titular: celular_titular || '',
      email_titular: email_titular || '',
      chefe_substituto: chefe_substituto || '',
      celular_substituto: celular_substituto || '',
      email_substituto: email_substituto || ''
    });

    res.json({ success: true, changes: result.changes, sigla });
  } catch (error) {
    console.error('Falha crítica na inserção do gestor:', error);
    res.status(500).json({ error: 'Erro interno ao salvar gestor' });
  }
});

// Endpoint para inativar/ativar um gestor
app.patch('/api/gestores/:sigla/status', (req, res) => {
  const { sigla } = req.params;
  const { status } = req.body;

  if (!sigla || !status) {
    return res.status(400).json({ error: 'Sigla e Status são obrigatórios.' });
  }

  try {
    const stmt = db.prepare('UPDATE gestores_ti SET status = ? WHERE sigla = ?');
    const result = stmt.run(status, sigla);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Gestor não encontrado.' });
    }

    res.json({ success: true, sigla, status });
  } catch (error) {
    console.error('Erro ao atualizar status do gestor:', error);
    res.status(500).json({ error: 'Erro interno ao atualizar status.' });
  }
});

// GET: Buscar todos os projetos cadastrados (enriquecido com a contagem de itens vinculados - CA 1)
app.get('/api/projects', (req, res) => {
  try {
    const projects = db.prepare(`
      SELECT p.*, 
             COALESCE((
               SELECT COUNT(*) 
               FROM work_items w 
               WHERE LOWER(w.projectId) = LOWER(p.id) 
                  OR LOWER(w.projectId) = LOWER(p.name) 
                  OR LOWER(w.projectId) = LOWER(p.sigla)
             ), 0) AS itemsCount
      FROM projects p
      ORDER BY p.name ASC
    `).all();
    console.log('📨 GET /api/projects retornado:', projects.map(p => ({ id: p.id, name: p.name, itemsCount: p.itemsCount })));
    res.json(projects);
  } catch (error) {
    console.error('Erro ao buscar projetos:', error);
    res.status(500).json({ error: 'Erro interno ao buscar projetos' });
  }
});

// POST: Criar ou editar um projeto (Upsert)
app.post('/api/projects', (req, res) => {
  try {
    const { id, name, sigla, productOwner, color, theme, estimationScale, status, budgetAction, description, documentNumber, document_number } = req.body;
    if (!name || !sigla || !budgetAction) {
      return res.status(400).json({ error: 'Nome, Sigla e Ação Orçamentária são obrigatórios.' });
    }

    const cleanId = id || sigla.toLowerCase();
    const finalColor = color || theme || 'blue';
    const finalEstimativa = estimationScale || 'fibonacci';
    const finalOwner = productOwner || '';
    const cleanBudgetAction = budgetAction || '';
    const cleanDocNumber = documentNumber || document_number || '';
    const cleanDescription = description || '';

    const stmt = db.prepare(`
      INSERT INTO projects (id, name, sigla, owner, color_theme, estimativa, status, budget_action, document_number, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        sigla = excluded.sigla,
        owner = excluded.owner,
        color_theme = excluded.color_theme,
        estimativa = excluded.estimativa,
        status = excluded.status,
        budget_action = excluded.budget_action,
        document_number = excluded.document_number,
        description = excluded.description
    `);
    
    stmt.run(cleanId, name.trim(), sigla.trim().toUpperCase(), finalOwner.trim(), finalColor, finalEstimativa, status || 'Ativo', cleanBudgetAction.trim(), cleanDocNumber.trim(), cleanDescription.trim());

    // 📝 REGISTRO NA TRILHA DE AUDITORIA DE PROJETOS (projectHistory - CA 3)
    const activeUser = req.body.user_name || req.body.userName || req.body.user || 'Alex Alves';
    db.prepare(`
      INSERT INTO projectHistory (project_id, action, user_name)
      VALUES (?, ?, ?)
    `).run(cleanId, 'Projeto criado', activeUser);

    res.json({
      id: cleanId,
      name: name.trim(),
      sigla: sigla.trim().toUpperCase(),
      productOwner: finalOwner.trim(),
      color: finalColor,
      theme: finalColor,
      estimationScale: finalEstimativa,
      status: status || 'Ativo',
      isActive: (status || 'Ativo') === 'Ativo',
      budgetAction: cleanBudgetAction.trim(),
      documentNumber: cleanDocNumber.trim(),
      document_number: cleanDocNumber.trim(),
      description: cleanDescription.trim()
    });
  } catch (error) {
    console.error('Erro ao salvar projeto:', error);
    res.status(500).json({ error: 'Erro de banco de dados ao salvar projeto' });
  }
});

// DELETE: Excluir um projeto
app.delete('/api/projects/:id', (req, res) => {
  const { id } = req.params;
  try {
    // 1. Verificar se existem work_items vinculados a este projectId
    const linkedItemsCount = db.prepare('SELECT COUNT(*) as count FROM work_items WHERE projectId = ?').get(id).count;
    if (linkedItemsCount > 0) {
      return res.status(400).json({ error: 'Não é possível excluir um projeto que possui itens de trabalho vinculados. Esvazie-o primeiro.' });
    }

    // 2. Deletar o projeto
    const info = db.prepare('DELETE FROM projects WHERE id = ?').run(id);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Projeto não encontrado.' });
    }

    res.json({ success: true, id });
  } catch (error) {
    console.error('Erro ao excluir projeto:', error);
    res.status(500).json({ error: 'Erro de banco de dados ao excluir projeto.' });
  }
});

// PUT: Atualizar projeto existente (ex: Desativação/Soft Delete ou Edição de Campos)
app.put('/api/projects/:id', (req, res) => {
  const { id } = req.params;
  const { status, name, sigla, productOwner, color, theme, estimationScale, budgetAction, documentNumber, document_number, description } = req.body;

  try {
    const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Projeto não encontrado.' });
    }

    const updatedName = name !== undefined ? String(name).trim() : existing.name;
    const updatedSigla = sigla !== undefined ? String(sigla).trim().toUpperCase() : existing.sigla;
    const updatedOwner = productOwner !== undefined ? String(productOwner).trim() : existing.owner;
    const updatedColor = (color || theme) !== undefined ? (color || theme) : existing.color_theme;
    const updatedEstimativa = estimationScale !== undefined ? estimationScale : existing.estimativa;
    const updatedStatus = status !== undefined ? status : existing.status;
    const updatedBudgetAction = budgetAction !== undefined ? String(budgetAction).trim() : existing.budget_action;
    const updatedDocNumber = (documentNumber !== undefined || document_number !== undefined) ? String(documentNumber || document_number).trim() : existing.document_number;
    const updatedDescription = description !== undefined ? String(description).trim() : existing.description;

    const stmt = db.prepare(`
      UPDATE projects 
      SET name = ?, sigla = ?, owner = ?, color_theme = ?, estimativa = ?, status = ?, budget_action = ?, document_number = ?, description = ?
      WHERE id = ?
    `);

    stmt.run(updatedName, updatedSigla, updatedOwner, updatedColor, updatedEstimativa, updatedStatus, updatedBudgetAction, updatedDocNumber, updatedDescription, id);

    // 📝 REGISTRO NA TRILHA DE AUDITORIA DE PROJETOS (projectHistory - CA 3)
    const activeUser = req.body.user_name || req.body.userName || req.body.user || 'Alex Alves';
    db.prepare(`
      INSERT INTO projectHistory (project_id, action, user_name)
      VALUES (?, ?, ?)
    `).run(id, 'Dados ou status do projeto atualizados', activeUser);

    res.json({
      id,
      name: updatedName,
      sigla: updatedSigla,
      productOwner: updatedOwner,
      color: updatedColor,
      theme: updatedColor,
      estimationScale: updatedEstimativa,
      status: updatedStatus,
      isActive: updatedStatus === 'Ativo',
      budgetAction: updatedBudgetAction,
      documentNumber: updatedDocNumber,
      document_number: updatedDocNumber,
      description: updatedDescription
    });
  } catch (error) {
    console.error('Erro ao atualizar projeto:', error);
    res.status(500).json({ error: 'Erro de banco de dados ao atualizar projeto.' });
  }
});

// GET: Buscar histórico de auditoria de um projeto (projectHistory)
app.get('/api/projects/:id/history', (req, res) => {
  const { id } = req.params;
  try {
    const history = db.prepare(`
      SELECT id, project_id, action, user_name, created_at 
      FROM projectHistory 
      WHERE project_id = ? 
      ORDER BY created_at DESC, id DESC
    `).all(id);
    res.json(history);
  } catch (error) {
    console.error('Erro ao buscar histórico do projeto:', error);
    res.status(500).json({ error: 'Erro interno ao buscar histórico do projeto' });
  }
});

// ============================================================================
// 🤖 CONFIGURAÇÃO DO GEMINI AI (GOOGLE AI STUDIO)
// ============================================================================
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Modelo padrão (Texto livre para o Chat)
const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

// Modelo ESTRITO para JSON (Para não crashar a UI no Kanban/Sumário)
const modelJson = genAI.getGenerativeModel({
  model: 'gemini-flash-latest',
  generationConfig: { responseMimeType: 'application/json' }
});
// ============================================================================

app.get('/status', (req, res) => {
  res.json({
    status: 'Operacional',
    timestamp: new Date().toISOString(),
    projeto: 'HU-Project'
  });
});

// GET: Alimentar o Kanban
// GET: Alimentar o Kanban (com suporte a filtro opcional de projeto)
app.get('/items', (req, res) => {
  try {
    const { projectId } = req.query;
    let items;
    if (projectId) {
      items = db.prepare('SELECT * FROM work_items WHERE projectId = ? ORDER BY rowid DESC').all(projectId);
    } else {
      items = db.prepare('SELECT * FROM work_items ORDER BY rowid DESC').all();
    }
    res.json(items);
  } catch (error) {
    console.error('Erro ao buscar items:', error);
    res.status(500).json({ error: 'Erro interno ao buscar items' });
  }
});

// Endpoint de Upload de Imagem
app.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
  res.json({ url: `http://localhost:3001/uploads/${req.file.filename}` });
});

// PUT: Atualizar Status via Drag and Drop com Trava de WIP (Work In Progress)
app.put('/items/:id/status', (req, res) => {
  try {
    const { id } = req.params;

    if (!id || id === 'undefined' || id === 'null' || id.trim() === '') {
      return res.status(400).json({ error: 'ID do item é inválido ou ausente.' });
    }

    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ error: 'Payload vazio. Nenhum dado fornecido para atualização.' });
    }

    // Adicionei o 'user' desestruturado aqui para a nossa Trilha de Auditoria
    const { status, ready_for_validation, finished_at, user } = req.body;

    if (!status) return res.status(400).json({ error: 'Status é obrigatório.' });

    // ========================================================================
    // 🔍 BUSCA DO ESTADO ATUAL (Necessário para o WIP e para a Auditoria)
    // ========================================================================
    // Buscamos o assignee, status atual, id e externalId com suporte a prefixos
    const cleanId = String(id).replace(/#EP-|#AG-/g, '');
    const currentItem = db.prepare('SELECT id, externalId, assignee, status FROM work_items WHERE id = ? OR externalId = ? OR id = ? OR externalId = ? OR externalId = ?').get(id, id, cleanId, `#EP-${cleanId}`, `#AG-${cleanId}`);

    if (!currentItem) {
      return res.status(404).json({ error: 'Item de trabalho não encontrado no banco de dados.' });
    }

    // ========================================================================
    // 🛡️ REGRA DE NEGÓCIO: BLOQUEIO DE WIP (WORK IN PROGRESS)
    // ========================================================================
    if (status === 'EM DESENVOLVIMENTO' || status === 'Em Desenvolvimento' || status === 'IN PROGRESS') {

      if (currentItem.assignee) {
        const wipCount = db.prepare(`
          SELECT COUNT(*) as current_wip 
          FROM work_items 
          WHERE assignee = ? AND (status = 'EM DESENVOLVIMENTO' OR status = 'Em Desenvolvimento' OR status = 'IN PROGRESS')
        `).get(currentItem.assignee);

        const MAX_WIP = 2; // Hard Limit

        if (wipCount.current_wip >= MAX_WIP) {
          console.warn(`[WIP BLOCK] Usuário ${currentItem.assignee} tentou exceder o limite de WIP.`);
          return res.status(409).json({
            error: `Limite de WIP estourado. Você já possui ${MAX_WIP} itens "Em Desenvolvimento". Conclua uma tarefa antes de puxar uma nova.`
          });
        }
      }
    }

    // ========================================================================
    // 💾 ATUALIZAÇÃO NO BANCO DE DADOS (Com higienização de booleanos)
    // ========================================================================
    // Higienizando o booleano igual fizemos na rota principal
    const readyForValidationDb = ready_for_validation ? 1 : 0;

    // Tratando a data de finalização
    const finishedAtDb = finished_at ? finished_at : null;

    const info = db.prepare(`
      UPDATE work_items 
      SET 
        status = ?,
        ready_for_validation = ?,
        finished_at = ?
      WHERE id = ? OR externalId = ? OR id = ? OR externalId = ? OR externalId = ?
    `).run(status, readyForValidationDb, finishedAtDb, id, id, cleanId, `#EP-${cleanId}`, `#AG-${cleanId}`);

    // ========================================================================
    // 📝 TRILHA DE AUDITORIA (Histórico de Movimentação)
    // ========================================================================
    const prevStatusNorm = (currentItem.status || '').trim().toUpperCase();
    const newStatusNorm = (status || '').trim().toUpperCase();

    if (prevStatusNorm !== newStatusNorm) {
      try {
        const logId = 'log-' + Date.now();
        const entityIdToLog = currentItem.externalId || currentItem.id;
        // Pega o usuário logado que vem do frontend, se não vier, usa um fallback para não quebrar
        const userToLog = user || 'Alex Alves';

        console.log(`🔍 [AUDITORIA] Registrando movimentação do Card #${entityIdToLog}: status anterior "${currentItem.status}" ➔ novo status "${status}" (Usuário: ${userToLog})`);

        const auditQuery = `
          INSERT INTO workitemHistory (id, action, cardId, user, previousState, newState, timestamp)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

        db.prepare(auditQuery).run(
          logId,
          'MOVE_COLUMN',
          entityIdToLog,
          userToLog,
          currentItem.status, // De onde o card saiu
          status,             // Para onde o card foi
          new Date().toISOString()
        );

        console.log(`✅ [AUDITORIA] Movimentação registrada com sucesso na tabela workitemHistory (ID: ${logId})`);
      } catch (auditErr) {
        console.error('❌ 🚨 [ERRO CRÍTICO NA AUDITORIA] Falha ao registrar movimentação no workitemHistory:', auditErr.message, auditErr);
      }
    } else {
      console.log(`ℹ️ [AUDITORIA] Nenhuma alteração de status detectada após normalização ("${currentItem.status}" === "${status}").`);
    }

    // Retorna sucesso para o frontend
    res.json({ success: true, changes: info.changes, newStatus: status });

  } catch (error) {
    console.error(`❌ Erro no PUT /items/${req.params.id}/status:`, error.message);
    res.status(500).json({ error: error.message });
  }
});
// ========================================================================

// PUT: Atualizar um item existente pelo ID (Edição completa via SidePanel)
app.put('/items/:id', (req, res) => {
  const { id } = req.params;
  console.log("Payload recebido (PUT /items/:id):", req.body);
  let {
    title, targetAghu, assignee, storyPoints,
    priority, status, tags, productOwners, dod,
    acceptanceCriteria, isBlocked, uiScreenshot,
    description, hasExternalDependency, projectId
  } = req.body;

  // Normalização/Mapeamento bidirecional de projectId e targetAghu
  if (projectId && !targetAghu) {
    if (projectId === 'huproject') targetAghu = 'HU-Project';
    else if (projectId === 'comunidade') targetAghu = 'Comunidade AGHU';
    else targetAghu = projectId;
  }
  if (targetAghu && !projectId) {
    if (targetAghu === 'HU-Project') projectId = 'huproject';
    else if (targetAghu === 'Comunidade AGHU') projectId = 'comunidade';
    else projectId = targetAghu.toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  // Sanitização de Prioridade
  const validPriorities = ['BAIXA', 'MÉDIA', 'ALTA', 'CRÍTICA'];
  if (priority && !validPriorities.includes(priority.toUpperCase())) {
    priority = 'MÉDIA';
  } else if (priority) {
    priority = priority.toUpperCase();
  }

  // Sanitização forçada extrema de tipos para SQLite
  const safeTags = typeof req.body.tags === 'string' ? req.body.tags : JSON.stringify(req.body.tags || []);
  const safeProductOwners = typeof req.body.productOwners === 'string' ? req.body.productOwners : JSON.stringify(req.body.productOwners || []);
  const safeAssignees = typeof req.body.assignees === 'string' ? req.body.assignees : JSON.stringify(req.body.assignees || []);
  const safeAssignee = typeof req.body.assignee === 'string' ? req.body.assignee : JSON.stringify(req.body.assignee || []);
  const safeDod = typeof req.body.dod === 'string' ? req.body.dod : JSON.stringify(req.body.dod || []);
  const safeAcceptanceCriteria = typeof req.body.acceptanceCriteria === 'string' ? req.body.acceptanceCriteria : JSON.stringify(req.body.acceptanceCriteria || []);

  try {
    if (title) {
      const existing = db.prepare('SELECT id, status, externalId FROM work_items WHERE LOWER(title) = LOWER(?) AND id != ? AND externalId != ?').get(title, id, id);
      if (existing) {
        const itemIdentifier = existing.externalId || existing.id;
        return res.status(409).json({
          error: `Ops! Já existe um item com este título na coluna ${existing.status || 'Backlog'} (ID #${itemIdentifier}).`,
          duplicateId: existing.id,
          externalId: existing.externalId
        });
      }
    }

    const cleanId = String(id).replace(/#EP-|#AG-/g, '');
    const info = db.prepare(`
      UPDATE work_items SET 
        title = ?, targetAghu = ?, assignee = ?, storyPoints = ?, 
        priority = ?, status = ?, tags = ?, productOwners = ?, 
        dod = ?, acceptanceCriteria = ?, isBlocked = ?, uiScreenshot = ?,
        description = ?, hasExternalDependency = ?, projectId = ?,
        updatedAt = CURRENT_TIMESTAMP
      WHERE id = ? OR externalId = ? OR id = ? OR externalId = ? OR externalId = ?
    `).run(
      title ?? null, targetAghu ?? null, safeAssignee ?? null, storyPoints != null && storyPoints !== '' ? Number(storyPoints) : null,
      priority ?? null, status ?? null, safeTags ?? null, safeProductOwners ?? null,
      safeDod ?? null, safeAcceptanceCriteria ?? null, isBlocked ? 1 : 0, uiScreenshot ?? null,
      description ?? null, hasExternalDependency ? 1 : 0, projectId ?? null, id, id, cleanId, `#EP-${cleanId}`, `#AG-${cleanId}`
    );

    if (info.changes === 0) {
      return res.status(404).json({ error: 'Item não encontrado.' });
    }
    res.json({ success: true, changes: info.changes, id: parseInt(id) || id });
  } catch (error) {
    console.error('❌ PUT /items/:id error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// PATCH: Atualização Parcial de um item (Título, Descrição, Critérios, etc.)
app.patch('/items/:id', (req, res) => {
  const { id } = req.params;
  console.log("Payload recebido (PATCH /items/:id):", req.body);
  const allowedFields = [
    'title', 'targetAghu', 'assignee', 'storyPoints',
    'priority', 'status', 'tags', 'productOwners', 'dod',
    'acceptanceCriteria', 'isBlocked', 'uiScreenshot',
    'description', 'hasExternalDependency', 'projectId'
  ];

  const payload = { ...req.body };
  if (payload.projectId && !payload.targetAghu) {
    if (payload.projectId === 'huproject') payload.targetAghu = 'HU-Project';
    else if (payload.projectId === 'comunidade') payload.targetAghu = 'Comunidade AGHU';
    else payload.targetAghu = payload.projectId;
  }
  if (payload.targetAghu && !payload.projectId) {
    if (payload.targetAghu === 'HU-Project') payload.projectId = 'huproject';
    else if (payload.targetAghu === 'Comunidade AGHU') payload.projectId = 'comunidade';
    else payload.projectId = payload.targetAghu.toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  try {
    const updates = [];
    const params = [];
    const safeStringify = (val) => typeof val === 'object' && val !== null ? JSON.stringify(val) : val;

    for (const [key, rawVal] of Object.entries(payload)) {
      if (allowedFields.includes(key)) {
        let val = rawVal;
        if (['assignee', 'tags', 'productOwners', 'dod', 'acceptanceCriteria'].includes(key)) {
          val = safeStringify(rawVal);
        } else if (key === 'isBlocked' || key === 'hasExternalDependency') {
          val = rawVal ? 1 : 0;
        } else if (key === 'priority' && typeof rawVal === 'string') {
          val = rawVal.toUpperCase();
        }
        updates.push(`${key} = ?`);
        params.push(val ?? null);
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'Nenhum campo válido para atualização enviado.' });
    }

    updates.push('updatedAt = CURRENT_TIMESTAMP');
    const cleanId = String(id).replace(/#EP-|#AG-/g, '');
    params.push(id, id, cleanId, `#EP-${cleanId}`, `#AG-${cleanId}`);

    const sql = `UPDATE work_items SET ${updates.join(', ')} WHERE id = ? OR externalId = ? OR id = ? OR externalId = ? OR externalId = ?`;
    const info = db.prepare(sql).run(...params);

    if (info.changes === 0) {
      return res.status(404).json({ error: 'Item não encontrado para atualização.' });
    }

    res.json({ success: true, changes: info.changes, id });
  } catch (error) {
    console.error('❌ PATCH /items/:id error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// PATCH: Atualizar apenas Critérios de Aceite e DoD (Edição Inline no Card)
app.patch('/items/:id/criteria', (req, res) => {
  const { id } = req.params;
  console.log("Payload recebido (PATCH /items/:id/criteria):", req.body);
  const { acceptanceCriteria, dod } = req.body;

  // Sanitização forçada extrema de tipos para SQLite
  const safeDod = typeof req.body.dod === 'string' ? req.body.dod : JSON.stringify(req.body.dod || []);
  const safeAcceptanceCriteria = typeof req.body.acceptanceCriteria === 'string' ? req.body.acceptanceCriteria : JSON.stringify(req.body.acceptanceCriteria || []);

  try {
    let sql = 'UPDATE work_items SET updatedAt = CURRENT_TIMESTAMP';
    const params = [];

    // Serialização JSON defensiva caso venha como objeto do frontend
    if (acceptanceCriteria !== undefined) {
      sql += ', acceptanceCriteria = ?';
      params.push(safeAcceptanceCriteria);
    }

    if (dod !== undefined) {
      sql += ', dod = ?';
      params.push(safeDod);
    }

    const cleanId = String(id).replace(/#EP-|#AG-/g, '');
    sql += ' WHERE id = ? OR externalId = ? OR id = ? OR externalId = ? OR externalId = ?';
    params.push(id, id, cleanId, `#EP-${cleanId}`, `#AG-${cleanId}`);

    const info = db.prepare(sql).run(...params);

    if (info.changes === 0) {
      return res.status(404).json({ error: 'Item não encontrado para atualização de critérios.' });
    }

    res.json({ success: true, id, message: 'Critérios atualizados com sucesso.' });
  } catch (error) {
    console.error('Erro no PATCH /items/:id/criteria:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// PATCH: Atualização Granular de um único Critério de Aceite (Endpoint Moderno c/ SQLite JSON1)
// Atualiza exclusivamente o 'done' do critério específico utilizando funções JSON atômicas do SQLite.
app.patch('/items/:cardId/criteria/:criterionId', async (req, res) => {
  const { cardId, criterionId } = req.params;
  const { completed } = req.body;

  if (typeof completed !== 'boolean') {
    return res.status(400).json({ error: 'O corpo da requisição deve conter { "completed": boolean }' });
  }

  try {
    // Como o better-sqlite3 é síncrono nativamente, simulamos o wrap async/await solicitado 
    // ou simplesmente executamos, mas a arquitetura Node processa rapidamente.
    // Query atômica: Atualiza tanto acceptanceCriteria quanto dod simultaneamente.
    const sql = `
      UPDATE work_items 
      SET 
        updatedAt = CURRENT_TIMESTAMP,
        acceptanceCriteria = (
          SELECT json_group_array(
            CASE 
              WHEN json_extract(value, '$.id') = @criterionId THEN json_set(value, '$.done', @completed)
              ELSE value
            END
          )
          FROM json_each(acceptanceCriteria)
        ),
        dod = (
          SELECT json_group_array(
            CASE 
              WHEN json_extract(value, '$.id') = @criterionId THEN json_set(value, '$.done', @completed)
              ELSE value
            END
          )
          FROM json_each(dod)
        )
      WHERE id = @cardId OR externalId = @cardId
    `;

    // .run com named parameters previne SQL Injection e organiza os bindings
    const info = db.prepare(sql).run({
      cardId: cardId,
      criterionId: Number(criterionId), // IDs de critério normalmente são timestamps (numbers)
      completed: completed ? 1 : 0 // SQLite boolean (0 ou 1)
    });

    if (info.changes === 0) {
      return res.status(404).json({ error: 'Card não encontrado.' });
    }

    // Retorna o item atualizado para o frontend sincronizar
    const updatedItem = db.prepare('SELECT id, externalId, acceptanceCriteria FROM work_items WHERE id = ? OR externalId = ?').get(cardId, cardId);

    res.status(200).json({
      success: true,
      message: 'Critério atualizado com sucesso (Atômico).',
      cardId: updatedItem.id,
      acceptanceCriteria: JSON.parse(updatedItem.acceptanceCriteria)
    });

  } catch (error) {
    console.error('Erro no PATCH /items/:cardId/criteria/:criterionId:', error);
    res.status(500).json({ error: 'Erro interno ao processar a atualização do critério.' });
  }
});


// POST: Salvar ou Criar do Modal (Universal com suporte a uiScreenshot)
app.post('/items', (req, res) => {
  console.log('📨 POST /items recebido');
  let {
    externalId, title, targetAghu, assignee, storyPoints,
    priority, status, tags, productOwners, dod,
    acceptanceCriteria, isBlocked, uiScreenshot,
    description, projectId
  } = req.body;

  // Normalização/Mapeamento bidirecional de projectId e targetAghu
  if (projectId && !targetAghu) {
    if (projectId === 'huproject') targetAghu = 'HU-Project';
    else if (projectId === 'comunidade') targetAghu = 'Comunidade AGHU';
    else targetAghu = projectId;
  }
  if (targetAghu && !projectId) {
    if (targetAghu === 'HU-Project') projectId = 'huproject';
    else if (targetAghu === 'Comunidade AGHU') projectId = 'comunidade';
    else projectId = targetAghu.toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  // Sanitização de Prioridade
  const validPriorities = ['BAIXA', 'MÉDIA', 'ALTA', 'CRÍTICA'];
  if (priority && !validPriorities.includes(priority)) {
    priority = 'MÉDIA';
  }

  // Serialização JSON para campos que podem vir como array/objeto
  const safeStringify = (val) => typeof val === 'object' && val !== null ? JSON.stringify(val) : val;
  assignee = safeStringify(assignee);
  tags = safeStringify(tags);
  productOwners = safeStringify(productOwners);
  dod = safeStringify(dod);
  acceptanceCriteria = safeStringify(acceptanceCriteria);

  try {
    if (title) {
      const existing = db.prepare('SELECT id, status, externalId FROM work_items WHERE LOWER(title) = LOWER(?)').get(title);
      if (existing) {
        const itemIdentifier = existing.externalId || existing.id;
        return res.status(409).json({
          error: `Ops! Já existe um item com este título na coluna ${existing.status || 'Backlog'} (ID #${itemIdentifier}).`,
          duplicateId: existing.id,
          externalId: existing.externalId
        });
      }
    }

    const info = db.prepare(`
        INSERT INTO work_items (
          externalId, title, targetAghu, assignee, storyPoints, 
          priority, status, tags, productOwners, dod, 
          acceptanceCriteria, isBlocked, uiScreenshot, description, projectId
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
      externalId ?? null, title ?? null, targetAghu ?? null, assignee ?? null, storyPoints ?? null,
      priority ?? null, status ?? null, tags ?? null, productOwners ?? null, dod ?? null,
      acceptanceCriteria ?? null, isBlocked ? 1 : 0, uiScreenshot ?? null, description ?? null, projectId ?? null
    );
    res.status(201).json({ success: true, id: info.lastInsertRowid, externalId });
  } catch (error) {
    console.error('❌ POST /items error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// DELETE: Excluir um item pelo ID
app.delete('/items/:id', (req, res) => {
  const { id } = req.params;
  try {
    const info = db.prepare('DELETE FROM work_items WHERE id = ? OR externalId = ?').run(id, id);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Item não encontrado para exclusão.' });
    }
    res.json({ success: true, changes: info.changes, id });
  } catch (error) {
    console.error('❌ DELETE /items/:id error:', error.message);
    res.status(500).json({ error: 'Erro interno ao excluir o item.' });
  }
});

// ============================================================================
// 🤖 ROTAS DE IA REATORADAS
// ============================================================================

// --- Rota de Geração de Critérios de Aceite (CA) ---
app.post('/ai/gerar-ca', async (req, res) => {
  const { projeto, titulo, descricao } = req.body;

  // Prevenção GIGO: Validação no Back-end
  if (!titulo || !descricao) {
    return res.status(400).json({ error: 'Título e Descrição são obrigatórios para a geração.' });
  }

  try {
    // Usando o modelo FLASH para economia e velocidade
    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

    const prompt = `Você é um Engenheiro de Software Sênior focado na entrega pragmática.

    CONTEXTO: Rede HU Brasil (EBSERH).

    SUA TAREFA:
    Gerar uma checklist de Critérios de Aceitação (CA) extremamente objetivos, acionáveis e concisos para um card de Kanban. O foco é a execução e validação técnica da entrega.

    DIRETRIZES DE GERAÇÃO (ESTRITAS):
    1. Formato Checklist: NUNCA use o formato BDD (Dado/Quando/Então). Use verbos no infinitivo para indicar ações claras.
    2. Quantidade: OBRIGATORIAMENTE gere EXATAMENTE 3 critérios essenciais, nem mais, nem menos.
    3. Estilo: Vá direto ao ponto. Descreva a ação ou o ajuste técnico esperado sem enrolação.
    4. Proibido: Não crie "Cenários", não use cabeçalhos, não escreva texto introdutório e não enumere as linhas (ex: "1.", "2.").

    EXEMPLOS DO ESTILO DE ESCRITA ESPERADO:
    - Permitir edição inline de Critérios de Aceitação no card e no painel.
    - Corrigir 'stacking context' (corte visual) durante o movimento de drag & drop do card.
    - Centralizar os ícones do menu lateral (Sidebar) no estado recolhido.
    - O cálculo de Aging deve considerar apenas dias úteis.

    DADOS DO ITEM:
    - Projeto: ${projeto || 'Não informado'}
    - Título: ${titulo}
    - Descrição: ${descricao}

    Retorne APENAS os itens da checklist, um por linha.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    res.json({ criterios: text });
  } catch (error) {
    console.error('Erro na geração de CA via Gemini:', error);
    res.status(500).json({ error: 'Falha ao processar os critérios com a Inteligência Artificial.' });
  }
});

// --- Rota de Refinamento de IA (História + DoD + Visão) ---
app.post('/ai/refine', async (req, res) => {
  const { title, description, imageUrl } = req.body;
  if (!title) return res.status(400).json({ error: 'Título é obrigatório.' });

  try {
    let promptParts = [
      `Você é um Consultor de Governança EBSERH.
      Analise o Título e a Descrição. Se houver uma imagem de interface anexada, use-a para detalhar os requisitos.
      Gere uma User Story (Como/Quero/Para) e EXATAMENTE 5 critérios de aceite claros e técnicos.
      Responda APENAS um JSON: {"userStory": "...", "criteria": ["...", ...]}
      
      Título: ${title}
      Descrição: ${description || 'Nenhuma descrição fornecida'}`
    ];

    if (imageUrl) {
      const fileName = imageUrl.split('/').pop();
      const filePath = path.join('public/uploads', fileName);
      if (fs.existsSync(filePath)) {
        const imageBuffer = fs.readFileSync(filePath);
        promptParts.push({
          inlineData: { data: imageBuffer.toString('base64'), mimeType: 'image/png' }
        });
      }
    }

    // Usando o modelJson (Nativo)
    const result = await modelJson.generateContent(promptParts);
    const text = result.response.text();
    res.json(JSON.parse(text));
  } catch (error) {
    console.error('Erro Gemini Vision:', error);
    res.status(500).json({ error: 'IA falhou ao processar história.' });
  }
});

// --- Rota de Chat Analítico Contextual ---
app.post('/ai/chat', async (req, res) => {
  try {
    const { prompt, context } = req.body;

    const safePrompt = prompt || "Analise o contexto atual.";
    const safeThroughput = context?.throughput || 'N/A';
    const safeAging = context?.avgAging || 'N/A';
    const safeNome = context?.nome || 'Não identificado';
    const safeTelefone = context?.telefone || 'Não informado';

    const aiPrompt = `Você é o HU-Project AI EBSERH. Analise estes indicadores: Throughput ${safeThroughput}, Aging ${safeAging}d. (Usuário: ${safeNome}, Telefone: ${safeTelefone}).
    Como Assistente de Governança, você tem a permissão de manipular dados dos itens de trabalho. Restrição Crítica: Você deve processar, atualizar ou gerar Critérios de Aceite para apenas UM item de trabalho (EP) por interação. Se o usuário solicitar a atualização de múltiplos itens de uma vez, peça educadamente para que ele informe por qual item deseja começar.
    Responda à dúvida: ${safePrompt}`;

    // Usando o model padrão (Texto Livre)
    const result = await model.generateContent(aiPrompt);
    res.json({ reply: result.response.text() });
  } catch (error) {
    console.error('Erro no chat (Interceptado):', error);
    res.status(500).json({
      error: 'O Assistente AI encontrou uma instabilidade momentânea. Por favor, tente novamente.',
      details: error.message
    });
  }
});

// --- Rota de Sumário Executivo do Projeto ---
app.post('/ai/project-summary', async (req, res) => {
  const { projectName, metrics, stalledItems } = req.body;
  if (!projectName) return res.status(400).json({ error: 'Nome do projeto é obrigatório.' });

  try {
    let prompt = `Você é um Consultor Executivo de Projetos e Agente de Governança.
    Apresente EXATAMENTE 3 'Ações de Liderança' diretas, acionáveis e curtas para o projeto "${projectName}".
    Considere as seguintes métricas do projeto:
    - Conclusão: ${metrics.completionRate}%
    - Previsão de Conclusão: ${metrics.forecast}
    
    E considere os seguintes itens parados/impedidos no fluxo (se houver):
    ${stalledItems && stalledItems.length > 0 ? stalledItems.map(item => `- [${item.id}] ${item.title} (Idade: ${item.age}d)`).join('\n') : 'Nenhum item bloqueado ou crítico identificado.'}
    
    Regras:
    1. Retorne APENAS um JSON no formato: {"actions": ["Ação 1", "Ação 2", "Ação 3"]}.
    2. Não inclua markdown \`\`\`json ou texto extra.
    3. As ações devem ser táticas, sugerindo reuniões, cobranças de DOD, ou desbloqueios específicos.`;

    // Usando o modelJson (Nativo)
    const result = await modelJson.generateContent(prompt);
    const text = result.response.text();
    res.json(JSON.parse(text));
  } catch (error) {
    console.error('Erro Gemini Project Summary:', error);
    res.status(500).json({ error: 'IA falhou ao gerar sumário executivo.' });
  }
});

// --- Endpoints da Trilha de Auditoria (Audit Trail) ---

// POST: Registrar novo log de auditoria
app.post('/audit-logs', (req, res) => {
  try {
    const { id, timestamp, user, action, entityId, details } = req.body;
    const logId = id || crypto.randomUUID();
    const logTimestamp = timestamp || new Date().toISOString();
    const safeDetails = typeof details === 'object' && details !== null ? JSON.stringify(details) : (details || '');

    const stmt = db.prepare(`
      INSERT INTO audit_logs (id, timestamp, user, action, entityId, details)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    stmt.run(logId, logTimestamp, user || 'Usuário Ativo', action, String(entityId || ''), safeDetails);

    let parsedDetails = details;
    if (typeof details === 'string') {
      try { parsedDetails = JSON.parse(details); } catch (e) { }
    }

    res.status(201).json({
      success: true,
      log: {
        id: logId,
        timestamp: logTimestamp,
        user: user || 'Usuário Ativo',
        action,
        entityId: String(entityId || ''),
        details: parsedDetails
      }
    });
  } catch (error) {
    console.error('❌ Erro no POST /audit-logs:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// GET: Buscar histórico de logs por ID de Item de Trabalho
app.get('/items/:id/audit-logs', (req, res) => {
  const { id } = req.params;
  try {
    const cleanId = String(id).replace(/#EP-|#AG-/g, '');
    const stmt = db.prepare(`
      SELECT * FROM audit_logs 
      WHERE entityId = ? OR entityId = ? OR entityId = ? OR entityId = ?
      ORDER BY timestamp DESC
    `);
    const rows = stmt.all(id, cleanId, `#EP-${cleanId}`, `#AG-${cleanId}`);

    const formattedLogs = rows.map(row => {
      let parsedDetails = row.details;
      try {
        parsedDetails = JSON.parse(row.details);
      } catch (e) { }
      return {
        ...row,
        details: parsedDetails
      };
    });

    res.json(formattedLogs);
  } catch (error) {
    console.error('❌ Erro no GET /items/:id/audit-logs:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// GET: Buscar todos os logs de auditoria
app.get('/audit-logs', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM audit_logs ORDER BY timestamp DESC').all();
    const formattedLogs = rows.map(row => {
      let parsedDetails = row.details;
      try { parsedDetails = JSON.parse(row.details); } catch (e) { }
      return { ...row, details: parsedDetails };
    });
    res.json(formattedLogs);
  } catch (error) {
    console.error('❌ Erro no GET /audit-logs:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// GET: Buscar todo o histórico de trabalho
app.get('/api/workitemHistory', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM workitemHistory ORDER BY timestamp DESC').all();
    res.json(rows);
  } catch (error) {
    console.error('Erro GET /api/workitemHistory:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// GET: Buscar histórico de um card específico (garantindo busca por id interno E externalId)
const getHistoryForCard = (req, res) => {
  const cardId = req.params.cardId || req.params.id;
  try {
    if (!cardId) return res.json([]);
    const item = db.prepare('SELECT id, externalId FROM work_items WHERE id = ? OR externalId = ?').get(cardId, cardId);

    const candidateIds = new Set();
    const addIdVariants = (idStr) => {
      if (!idStr) return;
      const str = String(idStr).trim();
      if (!str) return;
      candidateIds.add(str);
      const clean = str.replace(/#EP-|#AG-/g, '');
      candidateIds.add(clean);
      candidateIds.add(`#EP-${clean}`);
      candidateIds.add(`#AG-${clean}`);
    };

    addIdVariants(cardId);
    if (item) {
      addIdVariants(item.id);
      addIdVariants(item.externalId);
    }

    const idsArray = Array.from(candidateIds);
    const placeholders = idsArray.map(() => '?').join(', ');
    const stmt = db.prepare(`
      SELECT * FROM workitemHistory 
      WHERE cardId IN (${placeholders})
      ORDER BY timestamp DESC
    `);
    const rows = stmt.all(...idsArray);
    res.json(rows);
  } catch (error) {
    console.error('Erro GET histórico de card:', error.message);
    res.status(500).json({ error: error.message });
  }
};

app.get('/api/workitemHistory/:cardId', getHistoryForCard);
app.get('/items/:id/history', getHistoryForCard);
app.get('/items/:id/logs', getHistoryForCard);


// Endpoint de Governança: Trilha de Auditoria (POST)
app.post('/api/workitemHistory', (req, res) => {
  const { id, timestamp, user, action, entityId, details } = req.body;
  const cardId = entityId || '';
  const previousState = details?.from || '';
  const newState = details?.to || details?.action || '';

  const query = `
      INSERT INTO workitemHistory
      (id, action, cardId, user, previousState, newState, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

  try {
    const stmt = db.prepare(query);
    // Note a ordem exata exigida pelo VALUES
    stmt.run(id, action, cardId, user || 'Alex Alves', previousState, newState, timestamp || new Date().toISOString());
    res.status(201).json({ success: true });
  } catch (err) {
    console.error('Erro DB Histórico:', err.message);
    res.status(500).json({ error: 'Falha DB' });
  }
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(3001, () => console.log('🚀 Backend HU-Project rodando na porta 3001'));
}

export default app;