// src/components/KanbanBoard.jsx
import React, { useState, useCallback } from 'react';
import { Plus, CheckCircle2, Layers, LayoutList, FileEdit, X, Archive } from 'lucide-react';
import { DragDropContext } from '@hello-pangea/dnd';
import SwimlaneRow, { COLUMN_WIDTH, LANE_BAR_WIDTH } from './SwimlaneRow';
import FlatKanban from './FlatKanban';
import BacklogDrawer from './BacklogDrawer';
import { SWIMLANES } from '../utils/swimlaneUtils';
import { REGULAR_COLUMNS, VERIFICACAO_COLUMNS, DEFAULT_COLUMNS, BOARD_COLUMNS } from '../utils/boardConfig';

// ── Cabeçalho de coluna normal ────────────────────────────────────────────────
function RegularColumnHeader({ col, allCards, onDeactivateColumn }) {
  const count = col.isSplit 
    ? allCards.filter(c => col.splitZones.some(z => z.id === c._columnId)).length
    : allCards.filter(c => {
        const normalizeStr = (s) => (s || '').toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const itemColNorm = normalizeStr(c._columnId);
        const itemStatusNorm = normalizeStr(c.status);
        const colNorm = normalizeStr(col.id);
        return itemColNorm === colNorm || itemStatusNorm === colNorm;
      }).length;
  const isOver = col.limit && count > col.limit;

  const handleDeactivate = (e) => {
    e.stopPropagation();
    if (count > 0) {
      alert(`Não é possível desativar esta coluna pois ela contém ${count} itens ativos. Mova-os antes de desativar.`);
      return;
    }
    if (window.confirm(`Deseja desativar a coluna "${col.title}"? Ela será ocultada do fluxo ativo mas permanecerá nos registros históricos.`)) {
      if (onDeactivateColumn) onDeactivateColumn(col.id);
    }
  };

  return (
    <div
      id={`column-header-${col.id}`}
      className="group/colheader flex flex-col items-center justify-center gap-1.5 py-2 px-2 border-r border-slate-200/60 dark:border-[#3D3D3D]/40 bg-white/80 dark:bg-[#1E1E1E]/60 backdrop-blur-sm shrink-0 relative"
      style={{ minWidth: 320, width: 320, maxWidth: 320 }}
    >
      <div className="flex items-center justify-center gap-1.5 w-full">
        <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest truncate text-center leading-none">
          {col.title}
        </span>
        {col.isCustom && (
          <button
            type="button"
            onClick={handleDeactivate}
            className="opacity-0 group-hover/colheader:opacity-100 transition-opacity p-0.5 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 rounded hover:bg-amber-50 dark:hover:bg-amber-950/30"
            title="Desativar / Arquivar Coluna"
            aria-label={`Desativar coluna ${col.title}`}
          >
            <Archive className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
        isOver
          ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 animate-pulse'
          : 'bg-slate-100 dark:bg-[#2A2A2A] text-slate-500 dark:text-slate-400'
      }`}>
        {count}{col.limit ? ` / ${col.limit}` : ''}
      </span>
    </div>
  );
}

// ── Cabeçalho de sub-coluna (Verificação) ─────────────────────────────────────
function SubColumnHeader({ col, allCards }) {
  const count = allCards.filter(c => c._columnId === col.id).length;
  return (
    <div
      className={`flex flex-col items-center justify-center gap-1 py-2 px-2 border-r border-slate-200/60 dark:border-[#3D3D3D]/40 shrink-0 ${
        col.isWaiting ? 'bg-amber-50/60 dark:bg-amber-900/10' : 'bg-emerald-50/40 dark:bg-emerald-900/10'
      }`}
      style={{ minWidth: 320, width: 320, maxWidth: 320 }}
    >
      <span className={`text-[9px] font-black uppercase tracking-wider ${
        col.isWaiting ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
      }`}>
        {col.title}
      </span>
      {count > 0 && (
        <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
          col.isWaiting
            ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400'
            : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
        }`}>{count}</span>
      )}
    </div>
  );
}

// ── Componente principal ───────────────────────────────────────────────────────
export default function KanbanBoard({
  allCards = [],
  laneOverrides,
  laneFilter,
  viewMode,
  isCompactMode,
  onDragEnd,
  onCardClick,
  onArchiveCard,
  onToggleCriterion,
  onAddCriterion,
  onMoveCardLateral,
  onMoveToTop,
  onNewCard,
  onAddColumn,
  onDeleteCard,
  selectedCards,
  onToggleCardSelection,
  recordLog,
  getLatestLogForCard,
}) {
  // Controla a animação de transição entre modos
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Estado para colunas customizáveis (com suporte a soft delete / is_active)
  const [customColumns, setCustomColumns] = useState(() => {
    try {
      const saved = localStorage.getItem('hu_custom_columns');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [isPromptingColumn, setIsPromptingColumn] = useState(false);
  const [promptTitle, setPromptTitle] = useState('');

  // 5 colunas base obrigatórias + Colunas Customizadas Ativas (is_active !== false)
  const activeBoardColumns = [
    ...BOARD_COLUMNS,
    ...customColumns.filter(c => c.is_active !== false && c.isActive !== false)
  ];

  const handleCreateColumn = (title) => {
    const colTitle = (title || promptTitle || '').trim();
    if (!colTitle) return;
    const newCol = {
      id: colTitle.toLowerCase().replace(/[^a-z0-9]/g, '_'),
      title: colTitle.toUpperCase(),
      limit: null,
      isWaiting: false,
      isCustom: true,
      is_active: true,
      isActive: true,
      status: 'Ativo'
    };
    setCustomColumns(prev => {
      if (prev.some(c => c.id === newCol.id || c.title === newCol.title)) {
        const updated = prev.map(c => (c.id === newCol.id || c.title === newCol.title) ? { ...c, is_active: true, isActive: true, status: 'Ativo' } : c);
        try { localStorage.setItem('hu_custom_columns', JSON.stringify(updated)); } catch (e) {}
        return updated;
      }
      const updated = [...prev, newCol];
      try {
        localStorage.setItem('hu_custom_columns', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    setPromptTitle('');
    setIsPromptingColumn(false);
    if (typeof onAddColumn === 'function') {
      onAddColumn(newCol);
    }
  };

  const handleDeactivateColumn = (columnId) => {
    // Restrição de Segurança: verificar cards ativos na coluna
    const normalizeStr = (s) => (s || '').toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const colNorm = normalizeStr(columnId);
    const activeCards = allCards.filter(c => {
      const itemColNorm = normalizeStr(c._columnId);
      const itemStatusNorm = normalizeStr(c.status);
      return itemColNorm === colNorm || itemStatusNorm === colNorm;
    });

    if (activeCards.length > 0) {
      alert(`Não é possível desativar esta coluna pois ela contém ${activeCards.length} itens ativos. Mova-os antes de desativar.`);
      return false;
    }

    // Soft delete / Desativação lógica
    setCustomColumns(prev => {
      const updated = prev.map(c => {
        if (c.id === columnId) {
          return { ...c, is_active: false, isActive: false, status: 'Inativo' };
        }
        return c;
      });
      try {
        localStorage.setItem('hu_custom_columns', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    return true;
  };

  // Efeito para disparar a animação quando o modo de visão mudar (via Sidebar)
  React.useEffect(() => {
    setIsTransitioning(true);
    const timer = setTimeout(() => setIsTransitioning(false), 250);
    return () => clearTimeout(timer);
  }, [viewMode]);

  const sortedCards = allCards;
  const visibleLanes = laneFilter ? SWIMLANES.filter(l => l.id === laneFilter) : SWIMLANES;

  return (
    <main
      id="kanban-board"
      className={`flex-1 flex flex-col h-full overflow-hidden bg-slate-50 dark:bg-[#121212] transition-colors duration-300 relative ${
        viewMode === 'flat' ? 'kanban-mode-flat' : 'kanban-mode-swimlane'
      }`}
    >
        {/* ── Único container de scroll horizontal e vertical responsivo (CA 1) ── */}
        <div 
          className="flex-1 overflow-x-auto overflow-y-auto custom-scrollbar w-full h-full pb-4" 
          style={{ minHeight: 0 }}
        >
          <div 
            className="flex flex-col pt-2 w-max min-w-full"
          >
            {/* ── Header sticky para modo Swimlane ── */}
            {viewMode === 'swimlane' && sortedCards.length > 0 && (
              <div
                className="flex flex-nowrap w-max border-b-2 border-slate-200 dark:border-[#3D3D3D]/60 bg-white/95 dark:bg-[#1E1E1E]/90 backdrop-blur-md shadow-sm"
                style={{ position: 'sticky', top: 0, zIndex: 30 }}
              >
                {/* 5 Colunas obrigatórias + Colunas Customizadas (CA 2) */}
                {activeBoardColumns.map(col => (
                  <RegularColumnHeader 
                    key={col.id} 
                    col={col} 
                    allCards={sortedCards} 
                    onDeactivateColumn={handleDeactivateColumn} 
                  />
                ))}

                {/* ── Botão Adicionar Coluna no extremo direito (CA 3) ── */}
                <div className="flex items-center px-4 border-l border-slate-200 dark:border-[#3D3D3D]/40 flex-shrink-0">
                  {isPromptingColumn ? (
                    <div className="flex items-center gap-2 bg-white dark:bg-[#2A2A2A] p-1.5 rounded-xl border border-blue-500 shadow-md">
                      <input
                        type="text"
                        autoFocus
                        placeholder="Nome da Coluna..."
                        value={promptTitle}
                        onChange={(e) => setPromptTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleCreateColumn();
                          if (e.key === 'Escape') setIsPromptingColumn(false);
                        }}
                        className="text-xs px-2 py-1 bg-slate-100 dark:bg-[#1E1E1E] rounded-lg text-slate-800 dark:text-slate-100 outline-none w-36 font-bold"
                      />
                      <button
                        onClick={() => handleCreateColumn()}
                        className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors"
                      >
                        OK
                      </button>
                      <button
                        onClick={() => setIsPromptingColumn(false)}
                        className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setIsPromptingColumn(true)}
                      className="h-8 px-3 flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-[#2A2A2A] text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-all border border-slate-200/60 dark:border-[#3D3D3D]/50 text-xs font-bold"
                      title="Adicionar Novo Estado ao Workflow"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Nova Coluna</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* ── Área de conteúdo do Board ── */}
            <div
              className="transition-opacity duration-200"
              style={{
                opacity: isTransitioning ? 0 : 1,
              }}
            >
              {sortedCards.length === 0 ? (
                <div className="h-[60vh] flex flex-col justify-center items-center text-center opacity-80 mt-10" style={{ width: '100vw', maxWidth: '100%' }}>
                  <FileEdit className="w-16 h-16 text-slate-300 dark:text-slate-600 mb-4" />
                  <span className="text-slate-500 dark:text-slate-400 font-bold text-xl">Projeto em fase de concepção.</span>
                  <span className="text-sm text-slate-400 dark:text-slate-500 mt-2">Adicione o primeiro item no Backlog ou no Board para estruturar as colunas.</span>
                </div>
              ) : viewMode === 'swimlane' ? (
                /* ── MODO RAIAS ── */
                <>
                  {visibleLanes.map(lane => (
                    <SwimlaneRow
                      key={lane.id}
                      lane={lane}
                      columns={activeBoardColumns}
                      allCards={sortedCards}
                      laneOverrides={laneOverrides}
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
                    />
                  ))}
                </>
              ) : (
                /* ── MODO FLAT ── */
                <FlatKanban
                  columns={activeBoardColumns}
                  allCards={sortedCards}
                  onCardClick={onCardClick}
                  onArchiveCard={onArchiveCard}
                  onToggleCriterion={onToggleCriterion}
                  onAddCriterion={onAddCriterion}
                  onMoveCardLateral={onMoveCardLateral}
                  onMoveToTop={onMoveToTop}
                  onNewCard={onNewCard}
                  onAddColumn={handleCreateColumn}
                  onDeactivateColumn={handleDeactivateColumn}
                  onDeleteColumn={handleDeactivateColumn}
                  isCompactMode={isCompactMode}
                  onDeleteCard={onDeleteCard}
                  selectedCards={selectedCards}
                  onToggleCardSelection={onToggleCardSelection}
                  recordLog={recordLog}
                  getLatestLogForCard={getLatestLogForCard}
                />
              )}
            </div>
            <div className="h-10" />
          </div>
        </div>
    </main>
  );
};
