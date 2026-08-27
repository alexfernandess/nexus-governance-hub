// src/components/FlatKanban.jsx
// Visão "Flat" — todos os cards misturados por coluna, sem divisão por raia.
// Utiliza a visualização clássica com KanbanColumn e botão de adicionar novas colunas customizadas.
import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import KanbanColumn from './KanbanColumn';
import { BOARD_COLUMNS } from '../utils/boardConfig';

export default function FlatKanban({
  columns = BOARD_COLUMNS,
  allCards = [],
  onCardClick,
  onArchiveCard,
  onToggleCriterion,
  onAddCriterion,
  onMoveCardLateral,
  onMoveToTop,
  onNewCard,
  onAddColumn,
  onDeactivateColumn,
  onDeleteColumn,
  isCompactMode,
  onDeleteCard,
  selectedCards,
  onToggleCardSelection,
  recordLog,
  getLatestLogForCard
}) {
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState('');

  const activeColumns = (columns || BOARD_COLUMNS).filter(col => col.id !== 'backlog');

  const handleCreateColumn = () => {
    if (newColumnTitle.trim() && onAddColumn) {
      onAddColumn(newColumnTitle.trim());
      setNewColumnTitle('');
      setIsAddingColumn(false);
    }
  };

  return (
    <div className="flex flex-row flex-nowrap w-max justify-start items-start min-h-[calc(100vh-160px)] gap-4 pt-3 pl-3 pr-6 pb-6 h-fit">
      {activeColumns.map((col, idx) => {
        // Filtra todos os cards que pertencem a esta coluna, independente da raia
        const columnCards = allCards.filter(c => {
          const normalizeStr = (s) => (s || '').toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
          const itemColNorm = normalizeStr(c._columnId);
          const itemStatusNorm = normalizeStr(c.status);
          if (col.isSplit) {
            return col.splitZones.some(z => {
              const zoneNorm = normalizeStr(z.id);
              return itemColNorm === zoneNorm || itemStatusNorm === zoneNorm;
            });
          } else {
            const colNorm = normalizeStr(col.id);
            return itemColNorm === colNorm || itemStatusNorm === colNorm;
          }
        });

        const columnData = {
          ...col,
          cards: columnCards
        };

        return (
          <KanbanColumn
            key={col.id}
            column={columnData}
            onCardClick={onCardClick}
            onArchiveCard={onArchiveCard}
            onToggleCriterion={onToggleCriterion}
            onAddCriterion={onAddCriterion}
            onMoveCardLateral={onMoveCardLateral}
            onMoveToTop={onMoveToTop}
            onNewCard={onNewCard}
            onDeactivateColumn={onDeactivateColumn}
            onDeleteColumn={onDeactivateColumn || onDeleteColumn}
            isFirst={idx === 0}
            isLast={idx === activeColumns.length - 1}
            isCompactMode={isCompactMode}
            onDeleteCard={onDeleteCard}
            selectedCards={selectedCards}
            onToggleCardSelection={onToggleCardSelection}
            recordLog={recordLog}
            getLatestLogForCard={getLatestLogForCard}
          />
        );
      })}

      {/* ── Botão / Input Inline para Adicionar Nova Coluna / Estado Customizado (Extremo Direito) ── */}
      <div className="flex flex-col shrink-0 w-[300px] min-h-[220px]">
        {isAddingColumn ? (
          <div className="p-4 rounded-2xl bg-white dark:bg-[#1E1E1E] border border-blue-500 shadow-xl flex flex-col gap-3 animate-in fade-in zoom-in-95 duration-150">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider">
              Novo Estado do Fluxo
            </span>
            <input
              type="text"
              autoFocus
              placeholder="ex: REVISÃO, DEPLOY, TESTES..."
              value={newColumnTitle}
              onChange={(e) => setNewColumnTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateColumn();
                if (e.key === 'Escape') setIsAddingColumn(false);
              }}
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddingColumn(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleCreateColumn}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-all"
              >
                Adicionar Coluna
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsAddingColumn(true)}
            className="w-full h-full min-h-[160px] rounded-2xl border-2 border-dashed border-slate-300 dark:border-[#333] hover:border-blue-500 dark:hover:border-blue-500 bg-slate-50/50 dark:bg-[#1A1A1A]/40 hover:bg-blue-50/30 dark:hover:bg-blue-900/10 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all flex flex-col items-center justify-center gap-2 p-6 group cursor-pointer"
            title="Adicionar Novo Estado ao Workflow"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-200/60 dark:bg-[#2A2A2A] group-hover:bg-blue-100 dark:group-hover:bg-blue-900/40 text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 flex items-center justify-center transition-colors">
              <Plus className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider">Adicionar Coluna</span>
            <span className="text-[10px] text-slate-400 font-medium">Novo estado de workflow</span>
          </button>
        )}
      </div>
    </div>
  );
}
