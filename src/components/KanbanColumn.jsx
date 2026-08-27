import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import KanbanCard from './KanbanCard';
import { FileEdit, ChevronLeft, ChevronRight, Plus, MoreHorizontal, Trash2, ArrowLeft, ArrowRight, Search, Copy, Check, Pin, Archive } from 'lucide-react';
import { Droppable } from '@hello-pangea/dnd';
import { useCardSorter } from '../hooks/useCardSorter';

export default function KanbanColumn(props) {
    // Desestruturação defensiva de props
    const {
        column,
        onCardClick,
        onDragEnd,
        isCompactMode,
        onNewCard,
        onArchiveCard,
        onDeactivateColumn,
        onDeleteColumn,
        onMoveColumn,
        onToggleCriterion,
        onAddCriterion,
        onMoveCardLateral,
        onMoveToTop,
        isFirst,
        isLast,
        renderCardBadge,
        onDeleteCard,
        selectedCards = [],
        onToggleCardSelection,
        laneId,
        recordLog,
        getLatestLogForCard,
        isBacklogPinned,
        onToggleBacklogPin
    } = props || {};

    // 1. Declarar TODOS os Hooks do React no topo de forma incondicional (Regras dos Hooks)
    const rawCards = useMemo(() => Array.isArray(column?.cards) ? column.cards : [], [column?.cards]);
    const displayCards = useCardSorter(rawCards);

    const [isEditing, setIsEditing] = useState(false);
    const [title, setTitle] = useState(column?.title || '');
    
    // Persistência do estado de redução no localStorage (Feature: Colunas Retráteis)
    const [isCollapsed, setIsCollapsed] = useState(() => {
        if (!column?.id) return false;
        const saved = localStorage.getItem(`kanban_col_collapsed_${column.id}`);
        return saved === 'true';
    });

    const toggleCollapse = useCallback((e, targetState) => {
        if (e && e.stopPropagation) e.stopPropagation();
        setIsCollapsed(prev => {
            const nextState = typeof targetState === 'boolean' ? targetState : !prev;
            if (column?.id) {
                try {
                    localStorage.setItem(`kanban_col_collapsed_${column.id}`, String(nextState));
                } catch (err) {}
            }
            return nextState;
        });
    }, [column?.id]);
    
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [isCopied, setIsCopied] = useState(false);
    const searchInputRef = useRef(null);



    // Suporte à Tecla ESC (Limpa a pesquisa, oculta o overlay e remove o foco)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' || e.key === 'Esc') {
                setSearchTerm('');
                setIsSearchOpen(false);
                if (searchInputRef.current) {
                    searchInputRef.current.blur();
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const isOverWip = useMemo(() => {
        return Boolean(column?.limit && rawCards.length > column.limit);
    }, [column?.limit, rawCards.length]);

    const isCompletedColumn = useMemo(() => {
        const titleStr = String(column?.title || '').toLowerCase();
        return titleStr.includes('concluído') || titleStr.includes('concluido');
    }, [column?.title]);

    const isBacklogColumn = column?.id === 'backlog';

    // Filtragem em tempo real por título ou ID do cartão
    const filteredCards = useMemo(() => {
        if (!searchTerm.trim()) return displayCards;
        const term = searchTerm.toLowerCase().trim();
        return displayCards.filter(card => {
            if (!card) return false;
            const idStr = String(card.id || card.externalId || card.rawId || '').toLowerCase();
            const titleStr = String(card.title || '').toLowerCase();
            return idStr.includes(term) || titleStr.includes(term);
        });
    }, [displayCards, searchTerm]);

    // Copiar títulos dos cartões visíveis para a área de transferência
    const handleCopyTitles = useCallback(() => {
        if (!filteredCards || filteredCards.length === 0) return;

        const titlesText = filteredCards
            .map(card => {
                const idDisplay = card.externalId || card.id || '';
                return idDisplay ? `[${idDisplay}] ${card.title || ''}` : card.title || '';
            })
            .join('\n');

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(titlesText).then(() => {
                setIsCopied(true);
                setTimeout(() => setIsCopied(false), 2000);
            }).catch(err => {
                console.error('Erro ao copiar títulos:', err);
            });
        }
    }, [filteredCards]);

    // Cláusula de Guarda Defensiva: Se 'column' for nula/indefinida após a declaração dos hooks
    if (!column) {
        return (
            <div className="p-4 border rounded-lg animate-pulse bg-slate-100 dark:bg-slate-800">
                Carregando...
            </div>
        );
    }

    return (
        <div
            id={`column-${column.id}`}
            className={`flex flex-col bg-slate-50 dark:bg-[#1E1E1E]/40 rounded-2xl border shadow-sm transition-all duration-300 ease-in-out relative overflow-hidden ${
                isCollapsed 
                    ? 'w-14 min-w-[3.5rem] max-w-[3.5rem] shrink-0' 
                    : column?.id === 'backlog'
                        ? 'w-full min-w-full max-w-full flex-1'
                        : 'w-[320px] min-w-[320px] max-w-[320px] shrink-0'
            } border-slate-200/60 dark:border-[#3D3D3D]/50`}
        >
            {/* ESTADO EXPANDIDO */}
            {!isCollapsed && (
                <>
                    <div 
                        id={`column-header-${column.id}`} 
                        className={`px-4 flex items-center justify-between shrink-0 gap-2 ${
                            isBacklogColumn 
                                ? 'h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-[#2D2D2D]' 
                                : 'px-4 pt-4 pb-4 min-h-[64px] border-b border-transparent'
                        }`}
                    >
                        {isBacklogColumn ? (
                            <>
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                    <span className="text-xs font-bold tracking-wider text-slate-800 dark:text-slate-200 uppercase">
                                        {title || 'BACKLOG'}
                                    </span>
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                        {column.cards.length} {column.cards.length === 1 ? 'item' : 'itens'}
                                    </span>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                    {/* Botão Pin */}
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onToggleBacklogPin && onToggleBacklogPin();
                                        }}
                                        className={`p-1 rounded-md transition-all ${
                                            isBacklogPinned 
                                                ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400' 
                                                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-300'
                                        }`}
                                        title={isBacklogPinned ? "Desafixar Backlog" : "Fixar Backlog na lateral"}
                                    >
                                        <Pin className={`w-4 h-4 transition-transform duration-200 ${isBacklogPinned ? 'rotate-45' : ''}`} />
                                    </button>

                                    {/* Botão de Pesquisa */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setIsSearchOpen(prev => !prev);
                                        }}
                                        className={`p-1 rounded-md transition-colors relative ${
                                            isSearchOpen || searchTerm 
                                                ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400' 
                                                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-300'
                                        }`}
                                        title="Pesquisar itens no Backlog"
                                    >
                                        <Search className="w-4 h-4" />
                                        {searchTerm && <span className="w-1.5 h-1.5 rounded-full bg-blue-500 absolute top-0.5 right-0.5 animate-pulse"></span>}
                                    </button>

                                    {/* Botão Copiar Títulos */}
                                    <button
                                        onClick={handleCopyTitles}
                                        disabled={filteredCards.length === 0}
                                        className={`p-1 rounded-md transition-colors ${
                                            isCopied
                                                ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400'
                                                : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-300'
                                        } ${filteredCards.length === 0 ? 'opacity-40 cursor-not-allowed' : ''}`}
                                        title={isCopied ? 'Títulos copiados com sucesso!' : `Copiar ${filteredCards.length} título(s) visível(is)`}
                                    >
                                        {isCopied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
                                    </button>

                                    {/* Botão PLUS Estilizado */}
                                    <button
                                        onClick={() => onNewCard && onNewCard(column.id)}
                                        className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors"
                                        title="Novo Item no Backlog"
                                    >
                                        <Plus className="w-4 h-4" />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            onBlur={() => setIsEditing(false)}
                                            onKeyDown={(e) => { if (e.key === 'Enter') setIsEditing(false); }}
                                            autoFocus
                                            className="text-xs font-bold text-slate-700 uppercase tracking-tighter border-b-2 border-blue-500 bg-blue-50 focus:outline-none px-1 rounded-t w-32 text-center"
                                        />
                                    ) : (
                                        <div className="flex items-center gap-1.5 flex-1 min-w-0 justify-center">
                                            <h3
                                                onDoubleClick={() => setIsEditing(true)}
                                                className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-tighter cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors truncate text-center"
                                                title="Duplo clique para editar"
                                            >
                                                {title}
                                            </h3>
                                            <button
                                                onClick={() => onNewCard && onNewCard(column.id)}
                                                className="w-5 h-5 flex items-center justify-center rounded-full bg-transparent hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors"
                                                title="Adicionar novo item nesta coluna"
                                            >
                                                <Plus className="w-3.5 h-3.5" />
                                            </button>
                                            <div className="relative flex items-center">
                                                <button
                                                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                                                    className="w-5 h-5 flex items-center justify-center rounded-full bg-transparent hover:bg-slate-200 dark:hover:bg-slate-700/50 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors ml-1 focus:outline-none"
                                                    title="Opções da Coluna"
                                                >
                                                    <MoreHorizontal className="w-3.5 h-3.5" />
                                                </button>

                                                {isMenuOpen && (
                                                    <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-slate-200 shadow-xl rounded-xl py-1 z-50 animate-in fade-in zoom-in-95 duration-150">
                                                        {!isFirst && (
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    onMoveColumn && onMoveColumn(column.id, 'LEFT');
                                                                    setIsMenuOpen(false);
                                                                }}
                                                                className="w-full text-left px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-2"
                                                            >
                                                                <ArrowLeft className="w-3.5 h-3.5 flex-shrink-0" />
                                                                Mover para Esquerda
                                                            </button>
                                                        )}
                                                        {!isLast && (
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    onMoveColumn && onMoveColumn(column.id, 'RIGHT');
                                                                    setIsMenuOpen(false);
                                                                }}
                                                                className="w-full text-left px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-2"
                                                            >
                                                                <ArrowRight className="w-3.5 h-3.5 flex-shrink-0" />
                                                                Mover para Direita
                                                            </button>
                                                        )}
                                                        {(!isFirst || !isLast) && <div className="w-full h-px bg-slate-100 dark:bg-slate-800 my-1"></div>}
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                if (column.cards && column.cards.length > 0) {
                                                                    alert(`Não é possível desativar esta coluna pois ela contém ${column.cards.length} itens ativos. Mova-os antes de desativar.`);
                                                                    setIsMenuOpen(false);
                                                                    return;
                                                                }
                                                                if (window.confirm(`Deseja desativar a coluna "${column.title}"? Ela será ocultada do fluxo ativo mas permanecerá nos registros históricos.`)) {
                                                                    if (onDeactivateColumn) onDeactivateColumn(column.id);
                                                                    else if (onDeleteColumn) onDeleteColumn(column.id);
                                                                }
                                                                setIsMenuOpen(false);
                                                            }}
                                                            className="w-full text-left px-3 py-2 text-xs font-bold text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 flex items-center gap-2"
                                                            title="Desativar / Arquivar Coluna"
                                                        >
                                                            <Archive className="w-3.5 h-3.5 flex-shrink-0" />
                                                            <span>Desativar / Arquivar</span>
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isOverWip ? 'bg-rose-100 text-rose-600 animate-bounce' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>
                                        {column.cards.length}{column.limit ? ` / ${column.limit}` : ''}
                                    </span>
                                </div>
                                <button
                                    onClick={(e) => toggleCollapse(e, true)}
                                    className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700/50 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer shrink-0"
                                    title="Recolher coluna"
                                >
                                    <ChevronLeft className="w-5 h-5" />
                                </button>
                            </>
                        )}
                    </div>

                    {/* Floating Absolute Search Overlay (Fixado Definitivamente em top-[46px] left-[8px] right-[8px]) */}
                    {isBacklogColumn && (isSearchOpen || searchTerm) && (
                        <div className="absolute left-[8px] right-[8px] top-[46px] z-50 flex items-center gap-2 bg-white dark:bg-[#252525] px-3 py-2 rounded-xl shadow-lg border border-slate-200 dark:border-[#3D3D3D] animate-in fade-in zoom-in-95 duration-150">
                            <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                            <input
                                ref={searchInputRef}
                                type="text"
                                placeholder="Pesquisar por título ou ID... (ESC)"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                autoFocus
                                onKeyDown={(e) => {
                                    if (e.key === 'Escape') {
                                        setSearchTerm('');
                                        setIsSearchOpen(false);
                                        e.target.blur();
                                    }
                                }}
                                className="w-full text-xs bg-transparent text-slate-700 dark:text-slate-200 focus:outline-none placeholder-slate-400 dark:placeholder-slate-500"
                            />
                            <button
                                onClick={handleCopyTitles}
                                disabled={filteredCards.length === 0}
                                className={`p-1 rounded-md text-xs font-medium flex items-center justify-center transition-all shrink-0 ${
                                    isCopied
                                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                                        : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                                } ${filteredCards.length === 0 ? 'opacity-40 cursor-not-allowed' : ''}`}
                                title={isCopied ? 'Títulos copiados com sucesso!' : `Copiar ${filteredCards.length} título(s)`}
                            >
                                {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                            <button
                                onClick={() => {
                                    setSearchTerm('');
                                    setIsSearchOpen(false);
                                    if (searchInputRef.current) searchInputRef.current.blur();
                                }}
                                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-[11px] font-bold"
                                title="Fechar busca (ESC)"
                            >
                                ✕
                            </button>
                        </div>
                    )}

                    {column.isSplit ? (
                        <div className="flex-1 flex flex-col">
                            {column.splitZones.map((zone, zIndex) => {
                                const zoneCards = column.cards.filter(c => c._columnId === zone.id);
                                return (
                                    <Droppable key={zone.id} droppableId={zone.id}>
                                        {(provided, snapshot) => (
                                            <div
                                                className={`flex flex-col flex-1 px-3 py-3 transition-colors ${zIndex === 0 ? 'bg-slate-100/50 dark:bg-[#2A2A2A]/30 border-b border-dashed border-slate-300 dark:border-[#3D3D3D]' : 'bg-transparent'} ${snapshot.isDraggingOver ? 'bg-blue-50/30 ring-2 ring-blue-300 ring-inset rounded-xl' : ''}`}
                                            >
                                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex justify-between">
                                                    <span>{zone.title}</span>
                                                    <span>{zoneCards.length}</span>
                                                </div>
                                                <div
                                                    ref={provided.innerRef}
                                                    {...provided.droppableProps}
                                                    className="flex-1 min-h-[200px] p-3 flex flex-col gap-4"
                                                >
                                                    {zoneCards.map((card, index) => (
                                                        <KanbanCard
                                                            key={`task-${card.id || card._uuid || 'card'}-${index}`}
                                                            id={index === 0 ? `column-first-card-${zone.id}` : undefined}
                                                            index={index}
                                                            card={card}
                                                            onCardClick={onCardClick}
                                                            columnId={zone.id}
                                                            isCompactMode={isCompactMode}
                                                            onArchiveCard={onArchiveCard}
                                                            onMoveCardLateral={onMoveCardLateral}
                                                            onMoveToTop={onMoveToTop}
                                                            isFirstColumn={isFirst}
                                                            isLastColumn={isLast}
                                                            containerClassName={zIndex === 1 ? 'relative before:absolute before:inset-0 before:-m-1 before:rounded-xl before:ring-2 before:ring-blue-400/30 before:animate-pulse before:pointer-events-none' : ''}
                                                            selectedCards={selectedCards}
                                                            onToggleCardSelection={onToggleCardSelection}
                                                            recordLog={recordLog}
                                                            latestLog={typeof getLatestLogForCard === 'function' ? getLatestLogForCard(card.id || card.rawId) : null}
                                                        />
                                                    ))}
                                                    {provided.placeholder}
                                                </div>
                                            </div>
                                        )}
                                    </Droppable>
                                );
                            })}
                        </div>
                    ) : (
                        <Droppable droppableId={laneId ? `${column.id}__${laneId}` : column.id}>
                            {(provided, snapshot) => (
                                <div
                                    ref={provided.innerRef}
                                    {...provided.droppableProps}
                                    className={`flex-1 min-h-[200px] flex flex-col gap-4 p-4 transition-colors ${column.id === 'backlog' ? 'overflow-y-auto custom-scrollbar min-h-0' : ''} ${snapshot.isDraggingOver ? 'bg-blue-50/30 ring-2 ring-blue-300 ring-inset rounded-xl' : ''}`}
                                >
                                    {filteredCards.length === 0 ? (
                                        <div className="h-full min-h-[200px] flex flex-col justify-center items-center text-center opacity-80 pb-16">
                                            <FileEdit className="w-12 h-12 text-slate-200 dark:text-slate-700 mb-3" />
                                            <span className="text-slate-400 dark:text-slate-500 font-medium">
                                                {searchTerm ? 'Nenhum item encontrado.' : 'Tudo em ordem por aqui.'}
                                            </span>
                                            <span className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                                                {searchTerm ? 'Tente outros termos de busca.' : 'Pronto para novas demandas?'}
                                            </span>
                                        </div>
                                    ) : (
                                        filteredCards.map((card, index) => (
                                            <KanbanCard
                                                key={`task-${card.id || card._uuid || 'card'}-${index}`}
                                                id={index === 0 ? `column-first-card-${column.id}` : undefined}
                                                containerClassName={column.id === 'backlog' && index < 2 ? 'highlight-recent-card' : ''}
                                                index={index}
                                                card={card}
                                                onCardClick={onCardClick}
                                                columnId={column.id}
                                                isCompactMode={isCompactMode}
                                                onArchiveCard={onArchiveCard}
                                                onDeleteCard={onDeleteCard}
                                                onMoveCardLateral={onMoveCardLateral}
                                                onMoveToTop={onMoveToTop}
                                                isFirstColumn={isFirst}
                                                isLastColumn={isLast}
                                                selectedCards={selectedCards}
                                                onToggleCardSelection={onToggleCardSelection}
                                                recordLog={recordLog}
                                                latestLog={typeof getLatestLogForCard === 'function' ? getLatestLogForCard(card.id || card.rawId) : null}
                                            />
                                        ))
                                    )}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    )}
                </>
            )}

            {/* ESTADO COLAPSADO */}
            {isCollapsed && (
                <div className="flex flex-col h-full items-center bg-slate-50/50 dark:bg-[#1E1E1E]/40 overflow-hidden w-full select-none">
                    {/* Botão Ancorado no Topo */}
                    <div className="p-3 flex justify-center w-full border-b border-slate-200/40 dark:border-slate-800/40">
                        <button
                            onClick={(e) => toggleCollapse(e, false)}
                            className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700/50 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                            title="Expandir coluna"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Título e Contagem Centralizados */}
                    <div 
                        onClick={(e) => toggleCollapse(e, false)}
                        className="flex-1 flex flex-col items-center justify-center py-6 overflow-hidden w-full gap-3 cursor-pointer group"
                        title="Clique para expandir coluna"
                    >
                        <h3
                            className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest whitespace-nowrap [writing-mode:vertical-lr] rotate-180 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors"
                        >
                            {title}
                        </h3>
                        <span
                            className={`text-[10px] font-bold px-1.5 py-2 rounded-full flex items-center justify-center [writing-mode:vertical-lr] rotate-180 ${isOverWip ? 'bg-rose-100 text-rose-600' : 'bg-slate-200/50 dark:bg-[#3D3D3D]/50 text-slate-500 dark:text-slate-400'}`}
                        >
                            {column.cards.length}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}
