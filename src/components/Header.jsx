// src/components/Header.jsx
import React, { useState } from 'react';
import { Menu, Search, Plus, TrendingUp, AlertCircle, BarChart2, ChevronDown, LayoutGrid, FolderPlus, XCircle, Clock, HelpCircle, Sparkles, Bell, Moon, Sun, Eye, EyeOff, ListFilter, SlidersHorizontal, ArrowUpDown, Settings, Megaphone } from 'lucide-react';
import ChangelogModal from './ChangelogModal';

export default function Header({
    activeProject,
    setActiveProject,
    projects,
    currentContext,
    setCurrentContext,
    onNewCard,
    onOpenProjectModal,
    onOpenSprintModal,
    searchTerm,
    setSearchTerm,
    totalResults,
    isSearching,
    metrics,
    currentView,
    setCurrentView,
    user,
    theme,
    setTheme,
    isCompactMode,
    setIsCompactMode,
    labelFilter,
    setLabelFilter,
    sortConfig,
    setSortConfig,
    allTags = []
}) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isNewMenuOpen, setIsNewMenuOpen] = useState(false);
    const [isFilterPopoverOpen, setIsFilterPopoverOpen] = useState(false);
    const [isSortPopoverOpen, setIsSortPopoverOpen] = useState(false);
    const [isChangelogOpen, setIsChangelogOpen] = useState(false);
    const [hasInteracted, setHasInteracted] = useState(false);

    const isFilterAvailable = !!activeProject;

    const selectedTagList = React.useMemo(() => {
        if (!labelFilter) return [];
        return Array.isArray(labelFilter) ? labelFilter : [labelFilter];
    }, [labelFilter]);

    const projectTags = React.useMemo(() => {
        if (!activeProject) return [];
        const tagSet = new Set();

        allTags.forEach(t => {
            if (t && typeof t === 'string' && t.trim()) tagSet.add(t.trim());
        });

        if (tagSet.size === 0) {
            ['Módulo 1', 'Módulo 2', 'Módulo 3', 'Governança', 'Arquitetura', 'Backend', 'UI/UX'].forEach(t => tagSet.add(t));
        }

        return Array.from(tagSet).sort((a, b) => a.localeCompare(b, 'pt-BR'));
    }, [allTags, activeProject]);

    const handleToggleTag = (tag) => {
        if (!setLabelFilter) return;
        const currentList = Array.isArray(labelFilter) ? [...labelFilter] : (labelFilter ? [labelFilter] : []);
        if (currentList.includes(tag)) {
            const updated = currentList.filter(t => t !== tag);
            setLabelFilter(updated.length > 0 ? updated : null);
        } else {
            setLabelFilter([...currentList, tag]);
        }
    };

    const handleClearTags = () => {
        if (setLabelFilter) setLabelFilter(null);
    };

    return (
        <header id="app-header" className="h-16 bg-white dark:bg-[#1E1E1E]/95 backdrop-blur-md border-b border-slate-200 dark:border-[#2D2D2D] flex items-center justify-between px-6 sticky top-0 z-10 transition-colors duration-300">
            <div className="flex items-center gap-4">
                {/* Seletor de Contexto (O Hambúrguer) & Ícone Dinâmico de Favorito */}
                <div className="relative flex items-center gap-2">

                    <div className="flex items-center gap-2 p-2">
                        <span className="font-bold text-slate-700 dark:text-slate-300 text-lg uppercase tracking-tight">
                            {currentView === 'dashboard' ? 'PAINEL EXECUTIVO' : (activeProject || 'HU-Project')}
                        </span>
                        
                        {/* Botão de Engrenagem (Atalho para Editar Projeto Ativo - Diretriz 3) */}
                        {currentView !== 'dashboard' && (
                            <button
                                onClick={() => {
                                    if (onOpenProjectModal) {
                                        const projObj = (projects || []).find(p => p.name === activeProject || p.id === activeProject || p.sigla === activeProject);
                                        onOpenProjectModal(projObj || { name: activeProject || 'HU-Project', id: activeProject || 'huproject' });
                                    }
                                }}
                                className="p-1 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors flex-shrink-0"
                                title={`Editar Configurações do Projeto "${activeProject || 'HU-Project'}"`}
                            >
                                <Settings className="w-4 h-4" />
                            </button>
                        )}
                        
                        {/* Sprint Badge CRUD Gatilho */}
                        {currentView !== 'dashboard' && (
                            <div 
                                onClick={() => onOpenSprintModal && onOpenSprintModal()}
                                className="ml-2 flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-800/50 text-indigo-600 dark:text-indigo-400 px-3 py-1 rounded-full text-[10px] font-black border border-indigo-100/50 dark:border-indigo-800/50 cursor-pointer transition-colors"
                                title="Gerenciar Sprints"
                            >
                                <Clock className="w-3 h-3" /> SPRINT 16
                            </div>
                        )}
                    </div>

                    {/* Indicador de Visão (Compacto/Detalhado) */}
                    <button
                        onClick={() => setIsCompactMode(!isCompactMode)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors group"
                        title={isCompactMode ? "Mostrar detalhes (Visão Detalhada)" : "Ocultar detalhes (Visão Compacta)"}
                    >
                        {isCompactMode
                            ? <EyeOff className="w-5 h-5 text-slate-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" />
                            : <Eye className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        }
                    </button>


                </div>
            </div>

            {/* Centro: Mega Barra de Busca com Ícone de Filtro Embutido (Pixel-Perfect Alignment) */}
            <div id="mega-search" className="flex-1 flex items-center justify-center px-8">
                <div className="relative w-full max-w-xl">
                    {/* Ícone de Busca no canto esquerdo */}
                    <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 shrink-0 pointer-events-none" />

                    {/* Campo de Texto com respiro amplo (pr-28) para não sobrepor aos ícones flutuantes à direita */}
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Escape') setSearchTerm('');
                        }}
                        placeholder="Buscar Projeto, Item de Trabalho, PO, Responsável, etc..."
                        className="w-full bg-slate-50 dark:bg-[#2A2A2A] hover:bg-slate-100 dark:hover:bg-slate-700/80 border border-slate-200/80 dark:border-[#3D3D3D] rounded-full pl-11 pr-28 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900/40 transition-all outline-none"
                    />

                    {/* Ações e Filtro Embutidos no Canto Direito (absolute right-3 top-1/2 -translate-y-1/2) */}
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                        {isSearching && (
                            <span className="text-[10px] font-bold bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full animate-in fade-in zoom-in duration-300">
                                {totalResults} {totalResults === 1 ? 'resultado' : 'resultados'}
                            </span>
                        )}
                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm('')}
                                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-1 rounded-full hover:bg-slate-200/60 dark:hover:bg-slate-700"
                                title="Limpar busca (Esc)"
                            >
                                <XCircle className="w-4 h-4" />
                            </button>
                        )}

                        {/* Divisor vertical sutil entre busca e filtro */}
                        {isFilterAvailable && <div className="w-px h-4 bg-slate-200 dark:bg-[#3D3D3D] mx-0.5 shrink-0"></div>}

                        {/* Botão do Ícone de Filtro Embutido (SlidersHorizontal) */}
                        {isFilterAvailable && (
                            <div className="relative shrink-0">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsFilterPopoverOpen(!isFilterPopoverOpen);
                                        setIsSortPopoverOpen(false);
                                    }}
                                    className={`p-1.5 rounded-full transition-all flex items-center justify-center relative cursor-pointer ${selectedTagList.length > 0
                                        ? 'bg-blue-500 text-white shadow-md ring-2 ring-blue-400/50 scale-105'
                                        : 'text-slate-400 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                                        }`}
                                    title={selectedTagList.length > 0 ? `${selectedTagList.length} tag(s) selecionada(s)` : 'Filtrar por Tags do Projeto'}
                                >
                                    <SlidersHorizontal className="w-4 h-4" />

                                    {/* Indicador Visual de Filtro Ativo (Badge Overlay) */}
                                    {selectedTagList.length > 0 && (
                                        <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white dark:ring-[#1E1E1E] animate-pulse" />
                                    )}
                                </button>

                                {/* Popover Dropdown de Multi-Select por Checkboxes */}
                                {isFilterPopoverOpen && (
                                    <div className="absolute right-0 top-full mt-3 w-64 bg-white dark:bg-[#252525] border border-slate-200 dark:border-[#3D3D3D] rounded-xl shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                                        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-[#333]">
                                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                                                <SlidersHorizontal className="w-3.5 h-3.5 text-blue-500" />
                                                Tags ({activeProject})
                                            </span>
                                            {selectedTagList.length > 0 && (
                                                <span className="text-[10px] font-bold bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded-full">
                                                    {selectedTagList.length} selecionada(s)
                                                </span>
                                            )}
                                        </div>

                                        <div className="max-h-48 overflow-y-auto custom-scrollbar space-y-1 my-2 pr-1">
                                            {projectTags.length === 0 ? (
                                                <p className="text-xs text-slate-400 py-2 text-center">Nenhuma tag cadastrada neste projeto.</p>
                                            ) : (
                                                projectTags.map(tag => {
                                                    const isChecked = selectedTagList.includes(tag);
                                                    return (
                                                        <label
                                                            key={tag}
                                                            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${isChecked
                                                                ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-bold'
                                                                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                                                                }`}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                checked={isChecked}
                                                                onChange={() => handleToggleTag(tag)}
                                                                className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                                            />
                                                            <span className="truncate">{tag}</span>
                                                        </label>
                                                    );
                                                })
                                            )}
                                        </div>

                                        <div className="pt-2 border-t border-slate-100 dark:border-[#333] flex justify-between items-center">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    handleClearTags();
                                                    setIsFilterPopoverOpen(false);
                                                }}
                                                disabled={selectedTagList.length === 0}
                                                className={`text-[11px] font-bold transition-colors ${selectedTagList.length > 0
                                                    ? 'text-rose-500 hover:text-rose-700 dark:hover:text-rose-400 cursor-pointer'
                                                    : 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
                                                    }`}
                                            >
                                                Limpar tudo
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setIsFilterPopoverOpen(false)}
                                                className="text-[11px] font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-md transition-colors"
                                            >
                                                Concluído
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Botão de Ícone de Ordenação por Aging (ArrowUpDown) */}
                        <div className="relative shrink-0">
                            <button
                                type="button"
                                onClick={() => {
                                    setIsSortPopoverOpen(!isSortPopoverOpen);
                                    setIsFilterPopoverOpen(false);
                                }}
                                className={`p-1.5 rounded-full transition-all flex items-center justify-center relative cursor-pointer ${sortConfig && sortConfig.key === 'aging'
                                    ? 'bg-blue-500 text-white shadow-md ring-2 ring-blue-400/50 scale-105'
                                    : 'text-slate-400 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                                    }`}
                                title={
                                    sortConfig && sortConfig.key === 'aging'
                                        ? `Ordenado por Aging (${sortConfig.direction === 'asc' ? 'Mais Antigos Primeiro' : 'Mais Recentes Primeiro'})`
                                        : 'Ordenar por Aging (Idade do Item)'
                                }
                            >
                                <ArrowUpDown className="w-4 h-4" />

                                {/* Indicador Visual de Ordenação Ativa (Badge Overlay) */}
                                {sortConfig && sortConfig.key === 'aging' && (
                                    <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white dark:ring-[#1E1E1E] animate-pulse" />
                                )}
                            </button>

                            {/* Popover Menu de Ordenação por Aging */}
                            {isSortPopoverOpen && (
                                <div className="absolute right-0 top-full mt-3 w-60 bg-white dark:bg-[#252525] border border-slate-200 dark:border-[#3D3D3D] rounded-xl shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-[#333]">
                                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                                            <ArrowUpDown className="w-3.5 h-3.5 text-blue-500" />
                                            Ordenar por Aging
                                        </span>
                                    </div>

                                    <div className="space-y-1 my-2">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (setSortConfig) setSortConfig({ key: 'aging', direction: 'asc' });
                                                setIsSortPopoverOpen(false);
                                            }}
                                            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${sortConfig && sortConfig.key === 'aging' && sortConfig.direction === 'asc'
                                                ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-bold'
                                                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                                                }`}
                                        >
                                            <span>Mais Antigos Primeiro (Aging Alto)</span>
                                            {sortConfig && sortConfig.key === 'aging' && sortConfig.direction === 'asc' && (
                                                <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                                            )}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (setSortConfig) setSortConfig({ key: 'aging', direction: 'desc' });
                                                setIsSortPopoverOpen(false);
                                            }}
                                            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${sortConfig && sortConfig.key === 'aging' && sortConfig.direction === 'desc'
                                                ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-bold'
                                                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                                                }`}
                                        >
                                            <span>Mais Recentes Primeiro (Aging Baixo)</span>
                                            {sortConfig && sortConfig.key === 'aging' && sortConfig.direction === 'desc' && (
                                                <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                                            )}
                                        </button>
                                    </div>

                                    <div className="pt-2 border-t border-slate-100 dark:border-[#333] flex justify-between items-center">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (setSortConfig) setSortConfig(null);
                                                setIsSortPopoverOpen(false);
                                            }}
                                            disabled={!sortConfig}
                                            className={`text-[11px] font-bold transition-colors ${sortConfig
                                                ? 'text-rose-500 hover:text-rose-700 dark:hover:text-rose-400 cursor-pointer'
                                                : 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
                                                }`}
                                        >
                                            Limpar Ordenação
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setIsSortPopoverOpen(false)}
                                            className="text-[11px] font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-md transition-colors"
                                        >
                                            Concluído
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Lado Direito: KPIs de Governança e Ações Principais */}
            <div id="header-metrics" className="flex items-center gap-5 shrink-0">
                {/* Indicadores de Governança Restritos/Harmoizados */}
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-2.5 py-1.5 rounded-lg text-[11px] font-black border border-emerald-100/50" title="Entregas no Mês (Throughput)">
                        <TrendingUp className="w-3.5 h-3.5" /> {metrics?.throughput || 0}
                    </div>
                    <div className="flex items-center gap-1.5 bg-blue-50 text-blue-600 px-2.5 py-1.5 rounded-lg text-[11px] font-black border border-blue-100/50" title="Tempo Médio (Avg Aging)">
                        <Clock className="w-3.5 h-3.5" /> {metrics?.avgAging || 0}d
                    </div>
                    <div className="flex items-center gap-1.5 bg-rose-50 text-rose-600 px-2.5 py-1.5 rounded-lg text-[11px] font-black border border-rose-100/50" title="Itens Bloqueados (Gargalos)">
                        <AlertCircle className="w-3.5 h-3.5" /> {metrics?.totalBlocked || 0}
                    </div>
                    <div className="flex items-center gap-1.5 bg-cyan-50 text-cyan-600 px-2.5 py-1.5 rounded-lg text-[11px] font-black border border-cyan-100/50 mr-1" title="Aderência ao DoD (Média Global)">
                        <BarChart2 className="w-3.5 h-3.5" /> {metrics?.avgDod || 0}%
                    </div>
                </div>

                <div className="w-px h-8 bg-slate-200 dark:bg-[#3D3D3D] mx-1"></div>


                {/* Botão de Ação Principal (Criação de Item de Trabalho) */}
                <button
                    onClick={() => onNewCard && onNewCard('ITEM')}
                    className="flex items-center gap-1.5 py-2 px-3 lg:px-4 text-xs font-bold bg-slate-50/50 dark:bg-[#2A2A2A] hover:bg-slate-100 dark:hover:bg-slate-700/80 border border-slate-200/60 dark:border-[#3D3D3D] rounded-lg shadow-sm backdrop-blur-sm transition-all text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
                    title="Criar novo item de trabalho"
                >
                    <Plus className="w-3.5 h-3.5" /> NOVO ITEM
                </button>

                {/* ── Grupo de Utilidades e Perfil (Avatar Centralizado) ── */}
                <div className="flex items-center gap-3 ml-2">
                    {/* Ícone de Novidades / Tour Guiado (Megafone com Ping Contínuo até Primeiro Clique - Diretriz 2 & CAs 2, 3) */}
                    <div className="relative shrink-0">
                        <button
                            id="btn-megaphone-tour"
                            type="button"
                            onClick={() => {
                                setHasInteracted(true);
                                if (setCurrentView) setCurrentView('portfolio_hub');
                                window.dispatchEvent(new CustomEvent('start-onboarding'));
                            }}
                            className="relative p-2 text-amber-500 hover:text-amber-600 dark:text-amber-400 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-full transition-all cursor-pointer group shrink-0"
                            title="Tour Guiado do Portal"
                            aria-label="Iniciar Tour Guiado"
                        >
                            <Megaphone className="w-5 h-5 transition-transform group-hover:scale-110" />
                            {!hasInteracted && (
                                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-500"></span>
                                </span>
                            )}
                        </button>
                    </div>

                    {/* Sino de Notificações */}
                    <div className="relative p-2 text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800 rounded-full transition-all cursor-pointer group" title="Notificações e Alertas">
                        <Bell className="w-5 h-5 transition-transform group-hover:scale-110" />
                        <div className="absolute top-2 right-2 w-2.5 h-2.5 bg-rose-500 border-2 border-white dark:border-slate-900 rounded-full shadow-sm"></div>
                    </div>

                    {/* Avatar do Usuário (Centro) */}
                    <div className="w-9 h-9 bg-slate-800 dark:bg-[#3D3D3D] rounded-full flex items-center justify-center text-white font-black text-[11px] ring-2 ring-slate-100 dark:ring-slate-800 shrink-0 cursor-pointer shadow-md hover:ring-blue-400 dark:hover:ring-blue-500 transition-all">
                        {user?.name ? user.name.substring(0, 2).toUpperCase() : 'AL'}
                    </div>

                    {/* Modo Escuro (Direita do Avatar) */}
                    <button
                        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                        className="p-2 text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800 rounded-full transition-all"
                        title="Alternar Tema Escuro/Claro"
                    >
                        {theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                    </button>

                    {/* Ajuda/Tutoriais */}
                    <button
                        id="btn-help-tour"
                        type="button"
                        onClick={() => {
                            setHasInteracted(true);
                            if (setCurrentView) setCurrentView('portfolio_hub');
                            window.dispatchEvent(new CustomEvent('start-onboarding'));
                        }}
                        className="p-2 text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800 rounded-full transition-all cursor-pointer shrink-0"
                        title="Ajuda e Tutoriais"
                        aria-label="Ajuda e Tutoriais"
                    >
                        <HelpCircle className="w-5 h-5 transition-transform hover:scale-110" />
                    </button>
                </div>
            </div>

            {/* Modal de Release Notes / Novidades do Sistema (Diretriz 2 & CA 2) */}
            <ChangelogModal 
                isOpen={isChangelogOpen} 
                onClose={() => setIsChangelogOpen(false)} 
            />
        </header>
    );
}
