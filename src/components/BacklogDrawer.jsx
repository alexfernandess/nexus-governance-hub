// src/components/BacklogDrawer.jsx
import React from 'react';
import { PanelLeftOpen } from 'lucide-react';
import KanbanColumn from './KanbanColumn';

export default function BacklogDrawer({
  isOpen,
  onToggle,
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
  getLatestLogForCard
}) {
  return (
    <>
      {/* O Backlog Drawer Container (Gaveta Lateral Esquerda - Flush Layout & Sem Redundância) */}
      <aside
        id="backlog-drawer"
        className={`h-full flex flex-col bg-slate-50 dark:bg-[#1E1E1E]/40 transition-all duration-300 ease-in-out relative shrink-0 border-r border-slate-200/80 dark:border-[#2D2D2D] ${
          isOpen
            ? 'w-[320px] min-w-[320px] max-w-[320px] opacity-100 z-20'
            : 'w-0 min-w-0 max-w-0 border-none opacity-0 overflow-hidden pointer-events-none'
        }`}
      >
        {/* Conteúdo da Gaveta: Renderiza a Coluna de Backlog Flush (100% de largura e altura sem cabeçalho duplicado) */}
        <div className="flex-1 h-full overflow-hidden p-0">
          {backlogColumnData && (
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
            />
          )}
        </div>
      </aside>

      {/* Botão de Toggle Flutuante/Docked para Expandir a Gaveta quando Recolhida */}
      {!isOpen && (
        <button
          onClick={onToggle}
          className="absolute left-0 top-1/2 -translate-y-1/2 bg-blue-600 hover:bg-blue-700 text-white py-3 px-1.5 rounded-r-xl shadow-xl transition-all z-30 flex flex-col items-center gap-2 group cursor-pointer border border-l-0 border-blue-400/50"
          title="Expandir Gaveta do Backlog"
        >
          <PanelLeftOpen className="w-4 h-4 group-hover:scale-110 transition-transform" />
          <span className="[writing-mode:vertical-lr] rotate-180 text-[10px] font-black tracking-widest uppercase py-1 select-none">
            BACKLOG
          </span>
        </button>
      )}
    </>
  );
}
