// src/components/PortfolioHub.jsx
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
    X, Maximize2, Minimize2, Search, Filter, Plus, Pencil, Archive, RotateCcw, 
    Trash2, FolderPlus, Layers, CheckCircle2, Clock, BarChart3, ShieldCheck, Info,
    Activity, CheckCheck, AlertTriangle, TrendingUp, Sparkles
} from 'lucide-react';
import { initialProjects } from '../data/initialData';

// Insights Contextuais por Projeto
const PROJECT_INSIGHTS = {
    'siof': {
        title: 'Sobrecarga Detectada',
        type: 'Risco',
        color: 'amber',
        text: 'O projeto SIOF - Evolução M1 e M3 concentra 41 itens ativos. O volume de Work In Progress (WIP) está 35% acima da capacidade nominal da equipe de sustentação. Recomendado congelar novas entradas.'
    },
    'sisnav': {
        title: 'Realocação Sugerida',
        type: 'Ação',
        color: 'purple',
        text: 'Capacidade ociosa identificada no sistema SisNav (Melhorias) (0 itens ativos). Considere realocar temporariamente o Product Owner Giliate para apoiar as prioridades do AGHU - Módulo de Inventário (Claudia - GP).'
    },
    'aghu': {
        title: 'Fluxo Otimizado',
        type: 'Sucesso',
        color: 'emerald',
        text: 'A taxa de entrega (Throughput) geral do portfólio subiu. O tempo de ciclo (Cycle Time) de homologação diminuiu 12% nesta Sprint no AGHU, indicando foco de entrega acelerado.'
    },
    'huproject': {
        title: 'Fluxo Otimizado',
        type: 'Sucesso',
        color: 'emerald',
        text: 'A taxa de entrega (Throughput) geral do portfólio subiu. O tempo de ciclo (Cycle Time) de homologação diminuiu 12% nesta Sprint no HU-Project, indicando foco de entrega acelerado.'
    }
};

const getProjectInsight = (proj) => {
    const name = (proj.name || proj.nome || '').toLowerCase();
    const sigla = (proj.sigla || '').toLowerCase();
    if (name.includes('siof') || sigla.includes('siof')) return PROJECT_INSIGHTS['siof'];
    if (name.includes('sisn') || sigla.includes('sisn')) return PROJECT_INSIGHTS['sisnav'];
    if (name.includes('aghu') || sigla.includes('aghu')) return PROJECT_INSIGHTS['aghu'];
    if (name.includes('huproject') || name.includes('hu-project') || sigla.includes('hup')) return PROJECT_INSIGHTS['huproject'];
    return null;
};

export default function PortfolioHub({
    isOpen = true,
    isPageView = true,
    onClose,
    projects = [],
    onEditProject,
    onNewProject,
    onToggleProjectStatus,
    onDeleteProject,
    onToggleSidebar,
    isSidebarCollapsed
}) {
    // Estado do Toggle de Tela (Maximizar / Restaurar)
    const [isMaximized, setIsMaximized] = useState(false);
    // Estado do Popover Flutuante de Insights da IA do Topo
    const [isOpenInsights, setIsOpenInsights] = useState(false);
    // Estado do Popover Flutuante Contextual de IA por Linha da Tabela (CA 3)
    const [activeRowInsightId, setActiveRowInsightId] = useState(null);
    // Estados de Filtro e Busca
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('TODOS');

    // Referências para Click Outside dos Popovers de Insights (CA 1, CA 2)
    const topInsightsRef = useRef(null);
    const rowInsightsRef = useRef(null);

    // Listeners para Fechamento ao Clicar Fora (Click Outside) e Tecla ESC (CA 1, CA 2)
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setIsOpenInsights(false);
                setActiveRowInsightId(null);
            }
        };

        const handleClickOutside = (event) => {
            if (topInsightsRef.current && !topInsightsRef.current.contains(event.target)) {
                setIsOpenInsights(false);
            }
            if (rowInsightsRef.current && !rowInsightsRef.current.contains(event.target)) {
                setActiveRowInsightId(null);
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Mapeamento e Normalização dos Projetos a partir da Fonte Central Única (Single Source of Truth)
    const projectSource = Array.isArray(projects) && projects.length > 0 ? projects : initialProjects;

    const normalizedProjects = useMemo(() => {
        return projectSource.map(p => {
            if (typeof p === 'string') {
                return {
                    id: p.toLowerCase().replace(/[^a-z0-9]/g, ''),
                    name: p,
                    nome: p,
                    sigla: p.toUpperCase(),
                    categoria: 'Projetos',
                    category: 'Projetos',
                    budget_action: 'Não informada',
                    acao: 'Não informada',
                    document_number: '',
                    owner: 'Alex Alves',
                    po: 'Alex Alves',
                    itemsCount: 0,
                    wip: 0,
                    status: 'Ativo',
                    hasInsight: false
                };
            }
            const insightData = getProjectInsight(p);
            return {
                ...p,
                id: p.id,
                name: p.nome || p.name || 'Projeto Sem Nome',
                nome: p.nome || p.name || 'Projeto Sem Nome',
                sigla: p.sigla || p.name || 'PROJ',
                categoria: p.categoria || p.category || 'Projetos',
                category: p.category || p.categoria || 'Projetos',
                budget_action: p.acao || p.budget_action || p.budgetAction || 'Não informada',
                acao: p.acao || p.budget_action || p.budgetAction || 'Não informada',
                document_number: p.document_number || p.documentNumber || '',
                owner: p.po || p.owner || p.productOwner || 'Alex Alves',
                po: p.po || p.owner || p.productOwner || 'Alex Alves',
                itemsCount: typeof p.wip === 'number' ? p.wip : (typeof p.itemsCount === 'number' ? p.itemsCount : (typeof p.items_count === 'number' ? p.items_count : 0)),
                wip: typeof p.wip === 'number' ? p.wip : (typeof p.itemsCount === 'number' ? p.itemsCount : 0),
                status: p.status || 'Ativo',
                hasInsight: typeof p.hasInsight === 'boolean' ? p.hasInsight : (insightData !== null)
            };
        });
    }, [projects]);

    // Filtragem Dinâmica
    const filteredProjects = useMemo(() => {
        return normalizedProjects.filter(proj => {
            const matchesSearch = 
                (proj.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (proj.sigla || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (proj.budget_action || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (proj.document_number || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                (proj.owner || '').toLowerCase().includes(searchTerm.toLowerCase());

            const matchesStatus = 
                statusFilter === 'TODOS' ? true :
                statusFilter === 'ATIVOS' ? proj.status === 'Ativo' :
                statusFilter === 'INATIVOS' ? (proj.status === 'Inativo' || proj.status === 'Arquivado' || proj.status === 'Aguardando') : true;

            return matchesSearch && matchesStatus;
        });
    }, [normalizedProjects, searchTerm, statusFilter]);

    // Ordenação Dinâmica: Itens com status === 'Inativo' (ou Arquivado) vão obrigatoriamente para a base da tabela (CA 1)
    const sortedFilteredProjects = useMemo(() => {
        return [...filteredProjects].sort((a, b) => {
            const aInactive = a.status === 'Inativo' || a.status === 'Arquivado';
            const bInactive = b.status === 'Inativo' || b.status === 'Arquivado';
            if (aInactive && !bInactive) return 1;
            if (!aInactive && bInactive) return -1;
            return 0;
        });
    }, [filteredProjects]);

    // Métricas Consolidadas (Desmembramento em 5 KPIs - Alinhados com os Dados de Storytelling CGSIC)
    const totalProjects = normalizedProjects.length;
    const totalActive = normalizedProjects.filter(p => p.status === 'Ativo').length;
    const totalInactive = normalizedProjects.filter(p => p.status !== 'Ativo').length;
    
    // Soma dinâmica de WIP dos projetos ativos (ex: 43 + 41 + 0 + 12 = 96)
    const dynamicWip = normalizedProjects
        .filter(p => p.status === 'Ativo')
        .reduce((acc, curr) => acc + (Number(curr.itemsCount) || 0), 0);
    const wipCardsCount = dynamicWip;
    const completedCardsCount = 44;

    const handleToggleExpand = () => {
        const next = !isMaximized;
        setIsMaximized(next);
        if (onToggleSidebar) {
            onToggleSidebar(next);
        }
    };

    if (!isOpen) return null;

    const hubContent = (
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 dark:bg-slate-900 animate-in fade-in duration-200">
            {/* --- CABEÇALHO DO HUB --- */}
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between bg-white dark:bg-slate-900 shrink-0">
                <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-500/30">
                        <BarChart3 className="w-6 h-6" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400 mb-0.5 uppercase tracking-wider">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Centro de Comando Executivo</span>
                        </div>
                        <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 tracking-tight leading-none">
                            HUB GLOBAL DE PORTFÓLIO E GOVERNANÇA DE PROJETOS
                        </h2>
                    </div>
                </div>

                {/* Controles do Cabeçalho (Gatilho Pulsante de Insights IA, Full-screen & Fechar) */}
                <div className="flex items-center gap-2">
                    {/* Gatilho Pulsante de Insights IA com Popover Flutuante Sob Demanda (CA 2, CA 3) */}
                    <div className="relative" ref={topInsightsRef}>
                        <button
                            id="portfolio-ai-trigger"
                            type="button"
                            onClick={() => setIsOpenInsights(!isOpenInsights)}
                            className="relative p-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-md shadow-purple-500/20 transition-all hover:scale-105 active:scale-95 flex items-center justify-center group"
                            title="Insights do Assistente de Governança (3 novos)"
                            aria-label="Abrir Insights de IA"
                        >
                            <Sparkles className="w-4 h-4 animate-pulse text-amber-200 group-hover:rotate-12 transition-transform" />
                            <span className="absolute -top-1 -right-1 flex h-4 w-4">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-4 w-4 bg-purple-600 text-white text-[9px] font-black items-center justify-center border border-white dark:border-slate-900 shadow-xs">
                                    3
                                </span>
                            </span>
                        </button>

                        {/* Popover / Dropdown Flutuante de Insights Sob Demanda */}
                        {isOpenInsights && (
                            <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                                {/* Cabeçalho do Popover */}
                                <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-purple-50/60 to-blue-50/60 dark:from-purple-950/20 dark:to-blue-950/20">
                                    <div className="flex items-center gap-2">
                                        <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
                                            Insights de Governança
                                        </h4>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300">
                                            3 Ativos
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setIsOpenInsights(false)}
                                            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition-colors"
                                            title="Fechar Insights"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>

                                {/* Lista Compacta de Notificações / Insights */}
                                <div className="p-3 space-y-2.5 max-h-96 overflow-y-auto custom-scrollbar">
                                    {/* Insight 1: Alerta de Gargalo */}
                                    <div className="p-2.5 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/40 border-l-4 border-l-amber-500">
                                        <div className="flex items-center gap-2 mb-1">
                                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                                            <span className="text-[10px] font-bold text-slate-800 dark:text-slate-100">Sobrecarga Detectada</span>
                                            <span className="ml-auto text-[9px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-tight">Risco</span>
                                        </div>
                                        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                                            O projeto <strong>SIOF - Evolução M1 e M3</strong> concentra 41 itens ativos. O volume de Work In Progress (WIP) está 35% acima da capacidade nominal da equipe de sustentação. Recomendado congelar novas entradas.
                                        </p>
                                    </div>

                                    {/* Insight 2: Desempenho */}
                                    <div className="p-2.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/40 border-l-4 border-l-emerald-500">
                                        <div className="flex items-center gap-2 mb-1">
                                            <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                            <span className="text-[10px] font-bold text-slate-800 dark:text-slate-100">Fluxo Otimizado</span>
                                            <span className="ml-auto text-[9px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-tight">Sucesso</span>
                                        </div>
                                        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                                            A taxa de entrega (Throughput) geral do portfólio subiu. O tempo de ciclo (Cycle Time) de homologação diminuiu 12% nesta Sprint, indicando remoção de impedimentos críticos.
                                        </p>
                                    </div>

                                    {/* Insight 3: Ação Recomendada */}
                                    <div className="p-2.5 rounded-xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-200/70 dark:border-purple-900/40 border-l-4 border-l-purple-500">
                                        <div className="flex items-center gap-2 mb-1">
                                            <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                                            <span className="text-[10px] font-bold text-slate-800 dark:text-slate-100">Realocação Sugerida</span>
                                            <span className="ml-auto text-[9px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-tight">Ação</span>
                                        </div>
                                        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                                            Capacidade ociosa identificada no sistema <strong>SisNav (Melhorias)</strong> (0 itens ativos). Considere realocar temporariamente o Product Owner Giliate para apoiar as prioridades do <strong>AGHU - Módulo de Inventário</strong> (Claudia - GP).
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={handleToggleExpand}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl transition-colors"
                        title={isMaximized || isSidebarCollapsed ? "Restaurar tamanho normal (exibir Sidebar)" : "Expandir para tela cheia (ocultar Sidebar)"}
                    >
                        {isMaximized || isSidebarCollapsed ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-2 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl transition-colors"
                        title="Fechar Hub e voltar ao Kanban"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* --- BARRA DE CONTROLES E MÉTRICAS --- */}
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 space-y-4">
                {/* ── 5 Cards de Métricas Consolidadas (CA 1, CA 2, CA 3) ── */}
                <div id="portfolio-kpis" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                    {/* KPI 1: Total de Projetos */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 font-bold shrink-0">
                            <Layers className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider truncate">Total Projetos</div>
                            <div className="text-lg font-black text-slate-800 dark:text-slate-100">{totalProjects}</div>
                        </div>
                    </div>

                    {/* KPI 2: Projetos Ativos */}
                    <div className="p-3.5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 font-bold shrink-0">
                            <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                            <div className="text-[10px] font-bold text-emerald-600/70 dark:text-emerald-400/70 uppercase tracking-wider truncate">Ativos</div>
                            <div className="text-lg font-black text-emerald-700 dark:text-emerald-300">{totalActive}</div>
                        </div>
                    </div>

                    {/* KPI 3: Projetos Inativos */}
                    <div className="p-3.5 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 font-bold shrink-0">
                            <Clock className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                            <div className="text-[10px] font-bold text-amber-600/70 dark:text-amber-400/70 uppercase tracking-wider truncate">Inativos</div>
                            <div className="text-lg font-black text-amber-700 dark:text-amber-300">{totalInactive}</div>
                        </div>
                    </div>

                    {/* KPI 4: Em Andamento (WIP) - Azul Glassmorphism (Soma real: 43 + 41 + 0 + 5 = 89) */}
                    <div className="p-3.5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 font-bold shrink-0">
                            <Activity className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                            <div className="text-[10px] font-bold text-blue-600/70 dark:text-blue-400/70 uppercase tracking-wider truncate">EM ANDAMENTO (WIP)</div>
                            <div className="text-lg font-black text-blue-700 dark:text-blue-300">{wipCardsCount}</div>
                        </div>
                    </div>

                    {/* KPI 5: Concluídos (Sprint) - Verde Glassmorphism (CA 2) */}
                    <div className="p-3.5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 font-bold shrink-0">
                            <CheckCheck className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                            <div className="text-[10px] font-bold text-emerald-600/70 dark:text-emerald-400/70 uppercase tracking-wider truncate">CONCLUÍDOS (Sprint)</div>
                            <div className="text-lg font-black text-emerald-700 dark:text-emerald-300">{completedCardsCount}</div>
                        </div>
                    </div>
                </div>

                {/* Filtros e Barra de Pesquisa */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                    <div className="flex items-center gap-3 w-full sm:w-auto flex-1 max-w-xl">
                        {/* Input de Busca */}
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input 
                                type="text"
                                placeholder="Buscar por projeto, sigla, PO ou ação orçamentária..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl pl-9 pr-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/50 border border-transparent dark:border-slate-700 transition-all"
                            />
                        </div>

                        {/* Dropdown de Filtro de Status */}
                        <div className="relative shrink-0">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold py-2.5 px-3 pr-8 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer appearance-none"
                            >
                                <option value="TODOS">Todos os Status</option>
                                <option value="ATIVOS">Apenas Ativos</option>
                                <option value="INATIVOS">Apenas Inativos</option>
                            </select>
                            <Filter className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                    </div>
                </div>
            </div>

            {/* --- DATA GRID DE PROJETOS --- */}
            <div className="flex-1 overflow-auto p-6 pb-48 custom-scrollbar bg-slate-50/50 dark:bg-slate-900/50">
                {filteredProjects.length === 0 ? (
                    <div className="h-64 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
                        <FolderPlus className="w-12 h-12 text-slate-300 dark:text-slate-600 mb-3" />
                        <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">Nenhum projeto encontrado</h4>
                        <p className="text-xs text-slate-400 mt-1 max-w-sm">Tente ajustar o termo de pesquisa ou os filtros de status selecionados.</p>
                    </div>
                ) : (
                    <div className="border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs bg-white dark:bg-slate-900">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                    <th className="py-3 px-4">Projeto</th>
                                    <th className="py-3 px-4">Sigla</th>
                                    <th className="py-3 px-4">Ação Orçamentária</th>
                                    <th className="py-3 px-4">Product Owner</th>
                                    {/* Cabeçalho da Coluna Refatorado com Tooltip */}
                                    <th className="py-3 px-4 text-center">
                                        <div className="inline-flex items-center justify-center gap-1.5 group relative cursor-help">
                                            <span>CARDS ATIVOS (WIP)</span>
                                            <Info className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-500 transition-colors" />
                                            
                                            {/* Tooltip explicativo */}
                                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:flex flex-col items-center z-30 pointer-events-none w-56">
                                                <div className="bg-slate-900 dark:bg-slate-800 border border-slate-700 text-slate-100 text-[10px] font-medium py-1.5 px-2.5 rounded-lg shadow-xl text-center leading-snug">
                                                    Soma de cards nas etapas de Análise, Desenvolvimento e Homologação.
                                                </div>
                                                <div className="w-2 h-2 bg-slate-900 dark:bg-slate-800 border-r border-b border-slate-700 rotate-45 -mt-1"></div>
                                            </div>
                                        </div>
                                    </th>
                                    <th className="py-3 px-4 text-center">Status</th>
                                    <th id="portfolio-actions-header" className="py-3 px-4 text-center">AÇÕES</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs font-medium">
                                {sortedFilteredProjects.map(proj => {
                                    const hasLinkedItems = proj.itemsCount > 0;
                                    const isInactive = proj.status === 'Inativo' || proj.status === 'Arquivado';
                                    const projectInsight = getProjectInsight(proj);
                                    const isInsightActive = !!projectInsight && proj.hasInsight !== false;

                                    return (
                                        <tr 
                                            key={proj.id}
                                            id={proj.sigla === 'SIOF' || proj.id === 2 ? 'portfolio-row-siof' : proj.id === 1 ? 'portfolio-row-hu' : undefined}
                                            className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors ${
                                                isInactive ? 'opacity-60 bg-slate-50/40 dark:bg-slate-900/40' : ''
                                            }`}
                                        >
                                            {/* Nome */}
                                            <td className="py-3 px-4">
                                                <span className="font-bold text-slate-800 dark:text-slate-100">{proj.name}</span>
                                            </td>

                                            {/* Sigla */}
                                            <td className="py-3 px-4">
                                                <span className="font-mono font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px]">
                                                    {proj.sigla}
                                                </span>
                                            </td>

                                            {/* Ação Orçamentária */}
                                            <td className="py-3 px-4 text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                                                {proj.budget_action}
                                            </td>

                                            {/* PO */}
                                            <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                                                {proj.owner}
                                            </td>

                                            {/* Itens WIP */}
                                            <td className="py-3 px-4 text-center">
                                                <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                                                    hasLinkedItems 
                                                        ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300' 
                                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                                                }`}>
                                                    {proj.itemsCount}
                                                </span>
                                            </td>

                                            {/* Status */}
                                            <td className="py-3 px-4 text-center">
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                                    proj.status === 'Ativo'
                                                        ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40'
                                                        : proj.status === 'Aguardando'
                                                        ? 'bg-indigo-100 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900/40'
                                                        : 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-900/40'
                                                }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${
                                                        proj.status === 'Ativo' ? 'bg-emerald-500' :
                                                        proj.status === 'Aguardando' ? 'bg-indigo-500' : 'bg-amber-500'
                                                    }`} />
                                                    {proj.status}
                                                </span>
                                            </td>

                                            {/* Ações: Ordem estrita [Editar] -> [Excluir / Restaurar] -> [IA Sparkle à direita] (CA 1, CA 2, CA 3) */}
                                            <td className="py-3 px-4 text-center">
                                                <div className="flex items-center justify-center gap-3">
                                                    {/* 1. Editar (Lápis) */}
                                                    <button
                                                        id={proj.id === 1 || proj.sigla === 'AGHU-INV' ? 'portfolio-btn-edit-hu' : undefined}
                                                        type="button"
                                                        onClick={() => onEditProject && onEditProject(proj)}
                                                        className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors shrink-0"
                                                        title={`Editar Projeto "${proj.name}"`}
                                                        aria-label={`Editar Projeto "${proj.name}"`}
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </button>

                                                    {/* 2. Excluir (Lixeira) ou Restaurar - Meio */}
                                                    {isInactive ? (
                                                        /* Projeto Inativo: Botão de Reativar / Restaurar */
                                                        <button
                                                            type="button"
                                                            onClick={() => onToggleProjectStatus && onToggleProjectStatus(proj, 'Ativo')}
                                                            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-colors shrink-0"
                                                            title={`Reativar Projeto "${proj.name}"`}
                                                            aria-label={`Reativar Projeto "${proj.name}"`}
                                                        >
                                                            <RotateCcw className="w-4 h-4" />
                                                        </button>
                                                    ) : ['SIOF - Evolução M1 e M3', 'SIOF'].includes(proj.name) || hasLinkedItems ? (
                                                        /* Projeto Ativo Bloqueado para Exclusão: Lixeira desabilitada ocupando o mesmo espaço */
                                                        <button
                                                            type="button"
                                                            disabled={true}
                                                            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 dark:text-slate-500 cursor-not-allowed border border-transparent shrink-0"
                                                            title={
                                                                ['SIOF - Evolução M1 e M3', 'SIOF'].includes(proj.name)
                                                                    ? 'Projeto fundamental de sustentação (não pode ser excluído).'
                                                                    : 'Não é possível excluir projetos com itens vinculados. Esvazie-o primeiro.'
                                                            }
                                                            aria-label={`Exclusão desabilitada para "${proj.name}"`}
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    ) : (
                                                        /* Projeto Ativo que pode ser excluído */
                                                        <button
                                                            type="button"
                                                            onClick={() => onDeleteProject && onDeleteProject(proj)}
                                                            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition-colors shrink-0"
                                                            title={`Excluir Projeto "${proj.name}"`}
                                                            aria-label={`Excluir Projeto "${proj.name}"`}
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    )}

                                                    {/* 3. IA (Sparkle) - Sempre como o último ícone à direita (CA 2, CA 3) */}
                                                    {isInsightActive ? (
                                                        <div 
                                                            className="relative inline-flex items-center shrink-0"
                                                            ref={activeRowInsightId === proj.id ? rowInsightsRef : null}
                                                        >
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setActiveRowInsightId(activeRowInsightId === proj.id ? null : proj.id);
                                                                }}
                                                                className="w-8 h-8 flex items-center justify-center rounded-lg text-purple-600 dark:text-purple-400 bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/40 dark:hover:bg-purple-900/60 border border-purple-200/60 dark:border-purple-800/50 transition-all hover:scale-105 active:scale-95 group shadow-2xs shrink-0 relative"
                                                                title={`Insight de IA: ${projectInsight.title}`}
                                                                aria-label={`Ver Insight de IA para ${proj.name}`}
                                                            >
                                                                <Sparkles className="w-4 h-4 animate-pulse text-purple-600 dark:text-purple-400 group-hover:rotate-12 transition-transform" />
                                                                <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                                                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-600"></span>
                                                                </span>
                                                            </button>

                                                            {/* Popover Flutuante Contextual de IA */}
                                                            {activeRowInsightId === proj.id && (
                                                                <div 
                                                                    className="absolute top-full right-0 mt-2 w-80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl z-[100] p-3 text-left animate-in fade-in zoom-in-95 duration-150"
                                                                    onClick={(e) => e.stopPropagation()}
                                                                >
                                                                    <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                                                                        <div className="flex items-center gap-1.5">
                                                                            <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                                                                            <span className="text-[11px] font-bold text-slate-800 dark:text-slate-100">
                                                                                {projectInsight.title}
                                                                            </span>
                                                                        </div>
                                                                        <div className="flex items-center gap-1.5">
                                                                            <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full ${
                                                                                projectInsight.color === 'amber' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' :
                                                                                projectInsight.color === 'emerald' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300' :
                                                                                'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300'
                                                                            }`}>
                                                                                {projectInsight.type}
                                                                            </span>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => setActiveRowInsightId(null)}
                                                                                className="p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md"
                                                                                title="Fechar"
                                                                            >
                                                                                <X className="w-3 h-3" />
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug font-normal">
                                                                        {projectInsight.text}
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        /* Estado Desabilitado Elegante para manter alinhamento do grid (CA 2, CA 3) */
                                                        <button
                                                            type="button"
                                                            disabled={true}
                                                            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 dark:text-slate-500 cursor-not-allowed border border-transparent shrink-0"
                                                            title="Nenhum insight ativo para este projeto"
                                                            aria-label="Nenhum insight ativo"
                                                        >
                                                            <Sparkles className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );

    if (isPageView) {
        return hubContent;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-8 animate-in fade-in duration-200">
            {/* Backdrop com Blur */}
            <div 
                className="fixed inset-0 bg-slate-900/70 backdrop-blur-md transition-opacity"
                onClick={onClose}
            />

            {/* Container do Hub Modal */}
            <div 
                className={`
                    relative bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden
                    border border-slate-200 dark:border-slate-800 transition-all duration-300 ease-in-out z-10
                    ${isMaximized 
                        ? 'w-screen h-screen inset-0 rounded-none max-w-none m-0' 
                        : 'w-full max-w-6xl max-h-[90vh] rounded-3xl'
                    }
                `}
            >
                {hubContent}
            </div>
        </div>
    );
}
