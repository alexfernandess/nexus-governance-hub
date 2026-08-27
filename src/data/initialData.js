// src/data/initialData.js

/**
 * ============================================================================
 * SINGLE SOURCE OF TRUTH: PROJETOS REAIS DO MAPA MENTAL DA CGSIC & GP
 * ============================================================================
 * 1. AGHU - Módulo de Inventário (43 WIP, Ativo, Projetos, hasInsight: true)
 * 2. SIOF - Evolução M1 e M3 (41 WIP, Ativo, Sustentação, hasInsight: true)
 * 3. SisNav (Melhorias) (0 WIP, Ativo, Sustentação, hasInsight: true)
 * 4. Prisma (MVP) (5 WIP, Aguardando, Projetos, hasInsight: false)
 * 5. Eleições v2 (12 WIP, Ativo, Projetos, hasInsight: false)
 * 6. SIGO (Retomada) (0 WIP, Inativo, Projetos, hasInsight: false)
 * ============================================================================
 */
export const initialProjects = [
    { 
        id: 1, 
        nome: "AGHU - Módulo de Inventário", 
        name: "AGHU - Módulo de Inventário", 
        sigla: "AGHU-INV", 
        categoria: "Projetos", 
        category: "Projetos", 
        acao: "20W4 - Ações de Apoio", 
        budget_action: "20W4 - Ações de Apoio",
        budgetAction: "20W4 - Ações de Apoio",
        po: "Claudia (GP)", 
        owner: "Claudia (GP)",
        productOwner: "Claudia (GP)",
        wip: 43, 
        itemsCount: 43, 
        items_count: 43, 
        status: "Ativo",
        hasInsight: true,
        color: "blue",
        color_theme: "blue"
    },
    { 
        id: 2, 
        nome: "SIOF - Evolução M1 e M3", 
        name: "SIOF - Evolução M1 e M3", 
        sigla: "SIOF", 
        categoria: "Sustentação", 
        category: "Sustentação", 
        acao: "Não informada", 
        budget_action: "Não informada",
        budgetAction: "Não informada",
        po: "Alex Alves", 
        owner: "Alex Alves",
        productOwner: "Alex Alves",
        wip: 41, 
        itemsCount: 41, 
        items_count: 41, 
        status: "Ativo",
        hasInsight: true,
        color: "amber",
        color_theme: "amber"
    },
    { 
        id: 3, 
        nome: "SisNav (Melhorias)", 
        name: "SisNav (Melhorias)", 
        sigla: "SISN", 
        categoria: "Sustentação", 
        category: "Sustentação", 
        acao: "20W4 - Ações de Apoio", 
        budget_action: "20W4 - Ações de Apoio",
        budgetAction: "20W4 - Ações de Apoio",
        po: "Giliate", 
        owner: "Giliate",
        productOwner: "Giliate",
        wip: 0, 
        itemsCount: 0, 
        items_count: 0, 
        status: "Ativo",
        hasInsight: true,
        color: "emerald",
        color_theme: "emerald"
    },
    { 
        id: 4, 
        nome: "Prisma (MVP)", 
        name: "Prisma (MVP)", 
        sigla: "PRIS", 
        categoria: "Projetos", 
        category: "Projetos", 
        acao: "Não informada", 
        budget_action: "Não informada",
        budgetAction: "Não informada",
        po: "Alex Alves", 
        owner: "Alex Alves",
        productOwner: "Alex Alves",
        wip: 5, 
        itemsCount: 5, 
        items_count: 5, 
        status: "Aguardando",
        hasInsight: false,
        color: "indigo",
        color_theme: "indigo"
    },
    { 
        id: 5, 
        nome: "Eleições v2", 
        name: "Eleições v2", 
        sigla: "ELEC", 
        categoria: "Projetos", 
        category: "Projetos", 
        acao: "Ações DTISD", 
        budget_action: "Ações DTISD",
        budgetAction: "Ações DTISD",
        po: "Pendente", 
        owner: "Pendente",
        productOwner: "Pendente",
        wip: 12, 
        itemsCount: 12, 
        items_count: 12, 
        status: "Ativo",
        hasInsight: false,
        color: "rose",
        color_theme: "rose"
    },
    { 
        id: 6, 
        nome: "SIGO (Retomada)", 
        name: "SIGO (Retomada)", 
        sigla: "SIGO", 
        categoria: "Projetos", 
        category: "Projetos", 
        acao: "Vice-Presidência", 
        budget_action: "Vice-Presidência",
        budgetAction: "Vice-Presidência",
        po: "Alex Alves", 
        owner: "Alex Alves",
        productOwner: "Alex Alves",
        wip: 0, 
        itemsCount: 0, 
        items_count: 0, 
        status: "Inativo",
        hasInsight: false,
        color: "purple",
        color_theme: "purple"
    }
];

export const portfolioData = initialProjects;

export const defaultFavorites = ['AGHU - Módulo de Inventário'];

export const initialKanbanData = {
    'AGHU - Módulo de Inventário': {
        columns: [
            {
                id: 'backlog', title: 'BACKLOG', limit: 10, cards: [
                    { id: '#EP-005', type: 'Média', title: 'Trava de "CA Obrigatório"', project: 'AGHU - Módulo de Inventário', dod: 0, acceptanceCriteria: [{ text: 'Bloquear transição sem DOD', done: true }], assignees: ['AL'], complexity: '5', age: 2, isBlocked: false, tags: ['Governança', 'Regras de Negócio'] },
                    { id: '#EP-008', type: 'Alta', title: 'Configurar json-server (Mock API)', project: 'AGHU - Módulo de Inventário', dod: 0, acceptanceCriteria: [{ text: 'Instalar json-server', done: true }, { text: 'Criar db.json', done: true }, { text: 'Substituir chamadas', done: false }, { text: 'Testar rotas', done: false }], assignees: ['JM', 'RC'], complexity: '8', age: 1, isBlocked: false, tags: ['Arquitetura', 'Backend'] },
                    { id: '#EP-010', type: 'Baixa', title: 'Assistente de Refinamento (IA)', project: 'AGHU - Módulo de Inventário', dod: 0, acceptanceCriteria: [{ text: 'Integrar chamadas ao LLM', done: false }], assignees: ['PR'], complexity: '13', age: 1, isBlocked: false, tags: ['IA', 'Inovação'] }
                ]
            },
            {
                id: 'analise', title: 'EM ANÁLISE', limit: 4, cards: [
                    { id: '#EP-001', type: 'Crítica', title: 'Modal de Criação/Edição de Card', project: 'AGHU - Módulo de Inventário', dod: 0, acceptanceCriteria: [{ text: 'Criar React Portal', done: true }, { text: 'Implementar formulário', done: true }, { text: 'Adicionar botão Zen Mode', done: false }], assignees: ['AL', 'RC', 'JM'], complexity: '21', age: 5, isBlocked: false, tags: ['UI/UX', 'Core'] },
                    { id: '#EP-006', type: 'Média', title: 'Sistema Dinâmico de Tags', project: 'AGHU - Módulo de Inventário', dod: 0, acceptanceCriteria: [{ text: 'Mapear tags padrão', done: true }, { text: 'Seleção múltipla', done: false }], assignees: ['JM'], complexity: '8', age: 3, isBlocked: true, tags: ['Funcionalidade'] }
                ]
            },
            {
                id: 'desenvolvimento', title: 'EM DESENVOLVIMENTO', limit: 3, cards: [
                    { id: '#EP-004', type: 'Alta', title: 'Refatoração do Card (DOD Inline)', project: 'AGHU - Módulo de Inventário', dod: 50, acceptanceCriteria: [{ text: 'Extrair componente', done: true }, { text: 'Input controlado', done: false }], assignees: ['RC'], complexity: '13', age: 2, isBlocked: false, tags: ['Refatoração', 'React'] }
                ]
            },
            {
                id: 'homologacao', title: 'EM HOMOLOGAÇÃO', limit: 3, cards: [
                    { id: '#EP-003', type: 'Média', title: 'Spotlight Search Effect', project: 'AGHU - Módulo de Inventário', dod: 100, acceptanceCriteria: [{ text: 'Transição suave', done: true }, { text: 'Gerenciar estados', done: true }], assignees: ['JM', 'AL'], complexity: '3', age: 1, isBlocked: false, tags: ['UX', 'Frontend'] }
                ]
            },
            {
                id: 'concluido', title: 'CONCLUÍDO', limit: null, cards: [
                    { id: '#EP-002', type: 'Crítica', title: 'Setup do Ambiente Local (Vite + Tailwind)', project: 'AGHU - Módulo de Inventário', dod: 100, acceptanceCriteria: [{ text: 'Instalar dependências', done: true }, { text: 'Configurar index.css', done: true }, { text: 'Repositório Git', done: true }], assignees: ['AL', 'RC', 'PR'], complexity: '5', age: 7, isBlocked: false, tags: ['Infra'] }
                ]
            }
        ]
    }
};