import React, { useState } from 'react';
import {
    BarChart2, BarChart3, PieChart, Shield,
    LayoutGrid, LayoutList, Search, Star, PanelLeftClose, Plus, Trash2, Archive, RotateCcw, 
    ChevronDown, MoreVertical, Pencil, Settings, Table, Layers, FolderKanban, Wrench
} from 'lucide-react';
import KanbanColumn from './KanbanColumn';
import { initialProjects } from '../data/initialData';

export default function Sidebar({
    activeModule,
    setActiveModule,
    currentView,
    setCurrentView,
    laneFilter,
    setLaneFilter,
    theme,
    favorites = [],
    toggleFavorite,
    projects = [],
    activeProject,
    setActiveProject,
    onOpenProjectModal,
    backlogColumnData,
    onCardClick,
    onArchiveCard,
    onToggleCriterion,
    onAddCriterion,
    onMoveCardLateral,
    onMoveToTop,
    onNewCard,
    isCompactMode,
    onDeleteCard,
    selectedCards,
    onToggleCardSelection,
    recordLog,
    getLatestLogForCard,
    isBacklogPinned,
    onToggleBacklogPin,
    onDeleteProject,
    onToggleProjectStatus,
    onOpenPortfolioHub,
    isPortfolioHubOpen = false
}) {
    // Efeito de brilho customizado para texto Ativo
    const activeTextGlow = { textShadow: '0 0 10px rgba(255, 255, 255, 0.4)' };
    const [projectSearch, setProjectSearch] = useState('');
    const [showInactive, setShowInactive] = useState(false);
    const [openMenuProjectId, setOpenMenuProjectId] = useState(null);

    // Estados dos Accordions para categorização de pastas (CA 1, CA 2)
    const [isProjectsOpen, setIsProjectsOpen] = useState(true);
    const [isSustentacaoOpen, setIsSustentacaoOpen] = useState(true);

    // Normalização dos Projetos a partir da Fonte Central (Single Source of Truth)
    const projectSource = Array.isArray(projects) && projects.length > 0 ? projects : initialProjects;
    const normalizedProjects = projectSource.map(p => 
        typeof p === 'string' 
            ? { id: p.toLowerCase().replace(/[^a-z0-9]/g, ''), name: p, nome: p, sigla: p, status: 'Ativo', itemsCount: 0 } 
            : { 
                ...p, 
                name: p.nome || p.name,
                nome: p.nome || p.name,
                status: p.status || (p.isActive === false ? 'Inativo' : 'Ativo') 
            }
    );
    
    const allProjects = [...normalizedProjects];

    const filteredProjects = allProjects.filter(p => p.name.toLowerCase().includes(projectSearch.toLowerCase()));

    // Ordenação de Projetos: Favoritos primeiro, depois por nome
    const sortedProjects = [...filteredProjects].sort((a, b) => {
        const aFav = favorites.includes(a.name);
        const bFav = favorites.includes(b.name);
        if (aFav && !bFav) return -1;
        if (!aFav && bFav) return 1;
        return a.name.localeCompare(b.name);
    });

    const activeProjectsList = sortedProjects.filter(p => p.status === 'Ativo');
    const inactiveProjects = sortedProjects.filter(p => p.status !== 'Ativo');

    // Regra de Separação: Projetos (Evolução) vs Sustentação (Legados/Manutenção - CA 2)
    const isSustentacaoProject = (proj) => {
        const category = (proj.categoria || proj.category || proj.tipo || '').toUpperCase();
        if (category.includes('SUSTENTA')) return true;
        if (category.includes('PROJETO') || category.includes('EVOLU')) return false;
        const name = (proj.name || proj.nome || '').toUpperCase();
        const sigla = (proj.sigla || '').toUpperCase();
        return name.includes('SIOF') || name.includes('INTRANET') || name.includes('SISN') || 
               name.includes('SUSTENTA') || name.includes('MANUTEN') || name.includes('LEGADO') ||
               sigla.includes('SIOF') || sigla.includes('INTRANET');
    };

    const evolucaoProjects = activeProjectsList.filter(p => !isSustentacaoProject(p));
    const sustentacaoProjects = activeProjectsList.filter(p => isSustentacaoProject(p));

    // Helper Component para renderizar subitens
    const SubMenuItem = ({
        id,
        label,
        isActive,
        badge,
        onClick
    }) => {
        return (
            <button
                onClick={onClick}
                className={`w-full text-left pl-8 pr-3 py-2 rounded-xl text-[13px] transition-all duration-200 flex items-center relative overflow-hidden
                    ${isActive
                        ? 'text-blue-600 dark:text-white bg-blue-100 dark:bg-[#2A2A2A] font-bold shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 font-medium hover:text-slate-700 dark:hover:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-500/10'
                    }`}
            >
                {/* Identificador Visual Vertical */}
                {isActive && (
                    <div className="absolute left-[-12px] top-0 bottom-0 w-[4px] rounded-r-md bg-blue-600 dark:bg-blue-500 shadow-[0_0_10px_rgba(37,99,235,0.8)]"></div>
                )}

                {/* Bullet Secundário */}
                <div className={`absolute left-[16px] w-1.5 h-1.5 rounded-full transition-colors duration-200 ${isActive ? 'bg-blue-600 dark:bg-white' : 'bg-slate-400 dark:bg-slate-600'}`}></div>

                <div className="flex flex-1 items-center justify-between pr-1 overflow-hidden gap-2">
                    <span className="truncate" style={isActive && theme === 'dark' ? activeTextGlow : {}}>{label}</span>
                    {badge && badge > 0 && (
                        <span className="flex-shrink-0 inline-flex items-center justify-center min-w-[20px] h-[20px] px-1.5 text-[10px] font-black text-white bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)] rounded-full text-center">
                            {badge}
                        </span>
                    )}
                </div>
            </button>
        );
    };

    const getModuleTitle = () => {
        switch (activeModule) {
            case 'projetos': return 'PAINEL DE TRABALHO';
            case 'dashboards': return 'DASHBOARDS';
            case 'governanca': return 'GESTÃO';
            case 'backlog': return 'GAVETA BACKLOG';
            default: return 'MENU';
        }
    };

    // Renderizador comum de linhas de projeto/sustentação
    const renderProjectRow = (proj) => {
        const isSelected = activeProject === proj.name && currentView === 'kanban';

        return (
            <div key={proj.id} className="flex items-center gap-1 group relative pr-1">
                {/* Ação Primária: Selecionar Projeto (Renderiza o Kanban Board com filtro do projeto) */}
                <button
                    onClick={() => { 
                        setCurrentView('kanban'); 
                        setActiveProject(proj.name); 
                    }}
                    className={`flex-1 flex items-center justify-between py-2 px-3 gap-2 rounded-xl text-[13px] transition-all duration-200
                        ${isSelected
                            ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 font-semibold shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#2A2A2A]'
                        }
                    `}
                >
                    <span className="truncate flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isSelected ? 'bg-blue-600 dark:bg-blue-400' : 'bg-slate-300 dark:bg-slate-600'}`} />
                        {proj.name}
                    </span>
                    {favorites.includes(proj.name) && (
                        <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400 shrink-0" />
                    )}
                </button>

                {/* Menu de Contexto (3 Pontos) */}
                <div className="relative">
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuProjectId(prev => prev === proj.id ? null : proj.id);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-all flex-shrink-0 focus:outline-none"
                        title="Opções do Projeto"
                    >
                        <MoreVertical className="w-4 h-4" />
                    </button>

                    {openMenuProjectId === proj.id && (
                        <>
                            {/* Backdrop */}
                            <div
                                className="fixed inset-0 z-40"
                                onClick={(e) => { e.stopPropagation(); setOpenMenuProjectId(null); }}
                            />

                            {/* Popover */}
                            <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-50 py-1 flex flex-col text-xs font-semibold animate-in fade-in zoom-in-95 duration-150">
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenMenuProjectId(null);
                                        onOpenProjectModal && onOpenProjectModal(proj);
                                    }}
                                    className="flex items-center gap-2.5 px-3 py-2 text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left"
                                >
                                    <Pencil className="w-3.5 h-3.5 text-blue-500" />
                                    <span>Editar Projeto</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        toggleFavorite(proj.name);
                                    }}
                                    className="flex items-center gap-2.5 px-3 py-2 text-slate-700 dark:text-slate-200 hover:bg-yellow-50 dark:hover:bg-yellow-900/30 hover:text-yellow-600 dark:hover:text-yellow-400 transition-colors text-left"
                                >
                                    <Star className={`w-3.5 h-3.5 ${favorites.includes(proj.name) ? 'fill-yellow-400 text-yellow-400' : 'text-slate-400'}`} />
                                    <span>{favorites.includes(proj.name) ? 'Remover dos Favoritos' : 'Favoritar Projeto'}</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setOpenMenuProjectId(null);
                                        onToggleProjectStatus && onToggleProjectStatus(proj, 'Inativo');
                                    }}
                                    className="flex items-center gap-2.5 px-3 py-2 text-slate-700 dark:text-slate-200 hover:bg-amber-50 dark:hover:bg-amber-900/30 hover:text-amber-600 dark:hover:text-amber-400 transition-colors text-left"
                                >
                                    <Archive className="w-3.5 h-3.5 text-amber-500" />
                                    <span>Arquivar</span>
                                </button>

                                {proj.name !== 'SIOF' && (
                                    (proj.itemsCount || proj.items_count || 0) > 0 ? (
                                        <button
                                            type="button"
                                            disabled={true}
                                            onClick={(e) => e.stopPropagation()}
                                            className="flex items-center gap-2.5 px-3 py-2 text-slate-400 dark:text-slate-500 opacity-50 cursor-not-allowed transition-colors text-left border-t border-slate-100 dark:border-slate-700/60"
                                            title="Não é possível excluir projetos com itens vinculados. Arquive-o ou esvazie-o primeiro."
                                        >
                                            <Trash2 className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                                            <span>Excluir</span>
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setOpenMenuProjectId(null);
                                                onDeleteProject && onDeleteProject(proj);
                                            }}
                                            className="flex items-center gap-2.5 px-3 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/30 transition-colors text-left border-t border-slate-100 dark:border-slate-700/60"
                                        >
                                            <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                                            <span>Excluir</span>
                                        </button>
                                    )
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        );
    };

    return (
        <aside
            id="sidebar-nav"
            className="flex flex-col h-full w-full border-r border-slate-200 dark:border-[#2D2D2D] bg-white/90 dark:bg-[#1E1E1E]/85 backdrop-blur-xl text-slate-700 dark:text-slate-300"
        >
            {/* FLYOUT HEADER (Ocultado na visão de Backlog para evitar cabeçalhos duplicados) */}
            {activeModule !== 'backlog' && (
                <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-[#2D2D2D] shrink-0">
                    <span
                        className="text-xs font-bold tracking-wider text-slate-800 dark:text-slate-200 uppercase"
                        style={theme === 'dark' ? activeTextGlow : {}}
                    >
                        {getModuleTitle()}
                    </span>
                </div>
            )}

            {/* SCROLLABLE NAV (Flush layout na visão do Backlog alinhado ao topo do Board) */}
            <nav className={`flex-1 flex flex-col h-full ${
                activeModule === 'backlog' ? 'p-0 space-y-0 overflow-hidden' : 'px-4 pt-3 pb-4 space-y-4 overflow-x-hidden overflow-y-auto custom-scrollbar'
            }`}>

                {/* --- MÓDULO PRINCIPAL DE PROJETOS E VISÕES GLOBAIS --- */}
                {activeModule === 'projetos' && (
                    <div className="flex flex-col gap-3.5">
                        {/* Botão Novo Projeto - Estilo GMail Compose (CA 1) */}
                        <button
                            type="button"
                            onClick={() => onOpenProjectModal && onOpenProjectModal()}
                            className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/35 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer group"
                            title="Novo Projeto"
                            aria-label="Novo Projeto"
                        >
                            <div className="p-1 rounded-lg bg-white/20 text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Plus className="w-4 h-4 stroke-[3]" />
                            </div>
                            <span className="tracking-wider uppercase font-black text-xs">Novo Projeto</span>
                        </button>

                        {/* Input de Busca */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Buscar projetos..."
                                value={projectSearch}
                                onChange={(e) => setProjectSearch(e.target.value)}
                                className="w-full bg-slate-100 dark:bg-[#2A2A2A] text-slate-700 dark:text-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 border border-transparent dark:border-[#333] transition-all"
                            />
                        </div>

                        {/* ── 1. SEÇÃO FIXA: VISÃO GLOBAL (CA 1) ── */}
                        <div className="flex flex-col gap-1">
                            <div className="px-2 py-1 text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                <Layers className="w-3 h-3 text-blue-500" />
                                <span>VISÃO GLOBAL</span>
                            </div>

                            {/* Item 1: "Gestão de Portfólio" (PortfolioHub Executivo com KPIs e Tabela) */}
                            <button
                                onClick={() => {
                                    setCurrentView('portfolio_hub');
                                    setActiveProject(null);
                                    if (onOpenPortfolioHub) onOpenPortfolioHub();
                                }}
                                className={`w-full flex items-center justify-between py-2.5 px-3 rounded-xl text-[13px] transition-all duration-200 relative overflow-hidden group
                                    ${(currentView === 'portfolio_hub' || currentView === 'portfolio' || isPortfolioHubOpen) && !activeProject
                                        ? 'text-blue-700 dark:text-white bg-blue-100 dark:bg-[#2A2A2A] font-bold shadow-sm'
                                        : 'text-slate-600 dark:text-slate-300 font-semibold hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10'
                                    }
                                `}
                            >
                                {(currentView === 'portfolio_hub' || currentView === 'portfolio' || isPortfolioHubOpen) && !activeProject && (
                                    <div className="absolute left-[-12px] top-0 bottom-0 w-[4px] rounded-r-md bg-blue-600 dark:bg-blue-500 shadow-[0_0_10px_rgba(37,99,235,0.8)]"></div>
                                )}
                                <div className="flex items-center gap-2.5 min-w-0 pr-2">
                                    <PieChart className={`w-4 h-4 flex-shrink-0 transition-colors ${(currentView === 'portfolio_hub' || currentView === 'portfolio' || isPortfolioHubOpen) && !activeProject ? 'text-blue-600 dark:text-white' : 'text-blue-500'}`} />
                                    <span className="truncate">Gestão de Portfólio</span>
                                </div>
                            </button>

                            {/* Item 2: "Painel de Projetos" (Kanban Global com todos os cards) */}
                            <button
                                onClick={() => {
                                    setCurrentView('kanban');
                                    setLaneFilter(null);
                                    setActiveProject(null);
                                }}
                                className={`w-full flex items-center justify-between py-2.5 px-3 rounded-xl text-[13px] transition-all duration-200 relative overflow-hidden group
                                    ${currentView === 'kanban' && !laneFilter && !activeProject
                                        ? 'text-blue-700 dark:text-white bg-blue-100 dark:bg-[#2A2A2A] font-bold shadow-sm'
                                        : 'text-slate-600 dark:text-slate-300 font-semibold hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10'
                                    }
                                `}
                            >
                                {currentView === 'kanban' && !laneFilter && !activeProject && (
                                    <div className="absolute left-[-12px] top-0 bottom-0 w-[4px] rounded-r-md bg-blue-600 dark:bg-blue-500 shadow-[0_0_10px_rgba(37,99,235,0.8)]"></div>
                                )}
                                <div className="flex items-center gap-2.5 min-w-0 pr-2">
                                    <LayoutGrid className={`w-4 h-4 flex-shrink-0 transition-colors ${currentView === 'kanban' && !laneFilter && !activeProject ? 'text-blue-600 dark:text-white' : 'text-indigo-500'}`} />
                                    <span className="truncate">Painel de Projetos</span>
                                </div>
                            </button>
                        </div>

                        {/* Divisor */}
                        <div className="border-t border-slate-200/60 dark:border-slate-800/80 mx-1"></div>

                        {/* ── 2. SEÇÃO RETRÁTIL: PROJETOS (EVOLUÇÃO) (CA 1, CA 2) ── */}
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center justify-between px-2 py-1 select-none">
                                <button
                                    type="button"
                                    onClick={() => setIsProjectsOpen(prev => !prev)}
                                    className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 uppercase tracking-widest transition-colors cursor-pointer"
                                >
                                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isProjectsOpen ? 'rotate-0' : '-rotate-90'}`} />
                                    <FolderKanban className="w-3 h-3 text-emerald-500" />
                                    <span>PROJETOS</span>
                                    <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-slate-200/80 dark:bg-[#2A2A2A] text-slate-700 dark:text-slate-200 tabular-nums">
                                        {evolucaoProjects.length}
                                    </span>
                                </button>
                            </div>

                            {isProjectsOpen && (
                                <div className="flex flex-col gap-0.5 animate-in fade-in slide-in-from-top-1 duration-150 pl-1">
                                    {evolucaoProjects.length === 0 ? (
                                        <span className="text-[11px] text-slate-400 italic px-3 py-1">Nenhum projeto de evolução.</span>
                                    ) : (
                                        evolucaoProjects.map(renderProjectRow)
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Divisor */}
                        <div className="border-t border-slate-200/60 dark:border-slate-800/80 mx-1"></div>

                        {/* ── 3. SEÇÃO RETRÁTIL: SUSTENTAÇÃO (LEGADOS/MANUTENÇÃO) (CA 1, CA 2) ── */}
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center justify-between px-2 py-1 select-none">
                                <button
                                    type="button"
                                    onClick={() => setIsSustentacaoOpen(prev => !prev)}
                                    className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 uppercase tracking-widest transition-colors cursor-pointer"
                                >
                                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isSustentacaoOpen ? 'rotate-0' : '-rotate-90'}`} />
                                    <Wrench className="w-3 h-3 text-amber-500" />
                                    <span>SUSTENTAÇÃO</span>
                                    <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-slate-200/80 dark:bg-[#2A2A2A] text-slate-700 dark:text-slate-200 tabular-nums">
                                        {sustentacaoProjects.length}
                                    </span>
                                </button>
                            </div>

                            {isSustentacaoOpen && (
                                <div className="flex flex-col gap-0.5 animate-in fade-in slide-in-from-top-1 duration-150 pl-1">
                                    {sustentacaoProjects.length === 0 ? (
                                        <span className="text-[11px] text-slate-400 italic px-3 py-1">Nenhum sistema de sustentação.</span>
                                    ) : (
                                        sustentacaoProjects.map(renderProjectRow)
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Seção Collapsible de Projetos Inativos / Arquivados */}
                        {inactiveProjects.length > 0 && (
                            <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                                <button
                                    type="button"
                                    onClick={() => setShowInactive(prev => !prev)}
                                    className="w-full px-2 py-1.5 text-[10px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 flex items-center justify-between transition-colors uppercase tracking-wider rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/50"
                                >
                                    <span className="flex items-center gap-1.5">
                                        <Archive className="w-3.5 h-3.5" /> Projetos Inativos ({inactiveProjects.length})
                                    </span>
                                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showInactive ? 'rotate-180' : ''}`} />
                                </button>

                                {showInactive && (
                                    <div className="flex flex-col gap-1 mt-2">
                                        {inactiveProjects.map(proj => (
                                            <div key={proj.id} className="flex items-center gap-1 group relative pr-1 opacity-60 hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => { setCurrentView('kanban'); setActiveProject(proj.name); }}
                                                    className={`flex-1 flex items-center py-2 px-3 gap-2 rounded-xl text-[13px] transition-all duration-200 ${
                                                        activeProject === proj.name
                                                            ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 font-semibold'
                                                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#2A2A2A]'
                                                    }`}
                                                >
                                                    <span className="truncate">{proj.name}</span>
                                                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400">Inativo</span>
                                                </button>

                                                {/* Botão de Reativar Projeto */}
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); onToggleProjectStatus && onToggleProjectStatus(proj, 'Ativo'); }}
                                                    className="opacity-0 group-hover:opacity-100 p-2 rounded-lg text-slate-400 hover:text-emerald-500 dark:hover:text-emerald-400 transition-all flex-shrink-0 focus:outline-none"
                                                    title={`Reativar Projeto "${proj.name}"`}
                                                >
                                                    <RotateCcw className="w-4 h-4" />
                                                </button>

                                                {/* Botão de Excluir */}
                                                {proj.name !== 'SIOF' && (
                                                    (proj.itemsCount || proj.items_count || 0) > 0 ? (
                                                        <button
                                                            type="button"
                                                            disabled={true}
                                                            onClick={(e) => e.stopPropagation()}
                                                            className="opacity-40 p-2 rounded-lg text-slate-400 dark:text-slate-600 cursor-not-allowed flex-shrink-0 focus:outline-none"
                                                            title="Não é possível excluir projetos com itens vinculados. Arquive-o ou esvazie-o primeiro."
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={(e) => { e.stopPropagation(); onDeleteProject && onDeleteProject(proj); }}
                                                            className="opacity-0 group-hover:opacity-100 p-2 rounded-lg text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 transition-all flex-shrink-0 focus:outline-none"
                                                            title={`Excluir Projeto "${proj.name}"`}
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    )
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* --- DASHBOARDS --- */}
                {activeModule === 'dashboards' && (
                    <div className="flex flex-col space-y-2">
                        <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <BarChart2 className="w-3.5 h-3.5" /> Visões Analíticas & BI
                        </div>
                        <div className="flex flex-col gap-0.5">
                            <SubMenuItem
                                id="analytics"
                                label="Dashboard Analítico"
                                isActive={currentView === 'analytics' || currentView === 'dashboard'}
                                onClick={() => setCurrentView('analytics')}
                            />
                            <SubMenuItem
                                id="dashboard_executivo"
                                label="Painel Executivo B.I."
                                isActive={currentView === 'dashboard_executivo'}
                                onClick={() => setCurrentView('dashboard_executivo')}
                            />
                            <SubMenuItem
                                id="gestao_contratos"
                                label="Gestão de Contratos"
                                isActive={currentView === 'gestao_contratos'}
                                onClick={() => setCurrentView('gestao_contratos')}
                            />
                            <SubMenuItem
                                id="portfolio"
                                label="Portfólio Geral"
                                isActive={currentView === 'portfolio'}
                                onClick={() => setCurrentView('portfolio')}
                            />
                        </div>
                    </div>
                )}

                {/* --- GESTÃO --- */}
                {activeModule === 'governanca' && (
                    <div className="flex flex-col space-y-2">
                        <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <Shield className="w-3.5 h-3.5" /> Gestão DTI
                        </div>
                        <div className="flex flex-col gap-0.5">
                            <SubMenuItem
                                id="motor_mensageria"
                                label="Motor de Automações"
                                isActive={currentView === 'motor_mensageria'}
                                onClick={() => setCurrentView('motor_mensageria')}
                            />
                            <SubMenuItem
                                id="gestores_ti"
                                label="Gestores de TI"
                                isActive={currentView === 'gestores_ti'}
                                onClick={() => setCurrentView('gestores_ti')}
                            />
                        </div>
                    </div>
                )}

                {/* --- GAVETA BACKLOG --- */}
                {activeModule === 'backlog' && (
                    <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
                        {backlogColumnData ? (
                            <KanbanColumn
                                column={backlogColumnData}
                                onCardClick={onCardClick}
                                onArchiveCard={onArchiveCard}
                                onToggleCriterion={onToggleCriterion}
                                onAddCriterion={onAddCriterion}
                                onMoveCardLateral={onMoveCardLateral}
                                onMoveToTop={onMoveToTop}
                                onNewCard={onNewCard}
                                isCompactMode={isCompactMode}
                                onDeleteCard={onDeleteCard}
                                selectedCards={selectedCards}
                                onToggleCardSelection={onToggleCardSelection}
                                recordLog={recordLog}
                                getLatestLogForCard={getLatestLogForCard}
                                isBacklogPinned={isBacklogPinned}
                                onToggleBacklogPin={onToggleBacklogPin}
                            />
                        ) : (
                            <div className="p-4 text-xs text-slate-400 text-center">
                                Carregando Backlog...
                            </div>
                        )}
                    </div>
                )}
            </nav>
        </aside>
    );
}
