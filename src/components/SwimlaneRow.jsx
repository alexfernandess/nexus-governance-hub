// src/components/SwimlaneRow.jsx
import React, { useState } from 'react';
import { Code2, Network, Zap, ChevronDown, ChevronRight, Clock } from 'lucide-react';
import { Droppable } from '@hello-pangea/dnd';
import KanbanCard from './KanbanCard';

const ICONS = { Code2, Network, Zap };

export const COLUMN_WIDTH   = 340;
export const LANE_BAR_WIDTH = 0;   // Sem barra vertical — header horizontal minimalista

export default function SwimlaneRow({
  lane,
  columns,
  allCards,
  laneOverrides,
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
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const Icon = ICONS[lane.icon] || Zap;

  const laneCards  = allCards.filter(c => c._laneId === lane.id);
  const activeCount = laneCards.filter(c => c._columnId !== 'finalizado').length;

  // ── Auto-ocultar raias vazias ────────────────────────────────────────────────
  if (laneCards.length === 0) return null;

  const normalizeStr = (s) => (s || '').toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const getCardsForCell = (col) => {
    const colNorm = normalizeStr(col.id);
    return col.isSplit 
      ? laneCards.filter(c => col.splitZones.some(z => {
          const zoneNorm = normalizeStr(z.id);
          return normalizeStr(c._columnId) === zoneNorm || normalizeStr(c.status) === zoneNorm;
        }))
      : laneCards.filter(c => normalizeStr(c._columnId) === colNorm || normalizeStr(c.status) === colNorm);
  };

  return (
    <div className="flex flex-col transition-all duration-300">

      {/* ── Separador e cabeçalho horizontal minimalista ── */}
      <div
        className="
          flex items-center gap-2.5 px-4
          border-t border-b border-slate-100 dark:border-[#2D2D2D]/70
          bg-slate-50/60 dark:bg-[#181818]/60
          cursor-pointer select-none group
        "
        style={{ height: 30, borderLeft: `2px solid ${lane.accentColor}` }}
        onClick={() => setIsCollapsed(!isCollapsed)}
        title={isCollapsed ? `Expandir: ${lane.title}` : `Colapsar: ${lane.title}`}
      >
        {/* Ícone */}
        <Icon
          className="w-3 h-3 flex-shrink-0 opacity-70 group-hover:opacity-100 transition-opacity"
          style={{ color: lane.accentColor }}
        />

        {/* Título — discreto */}
        <span
          className="text-[10px] font-semibold tracking-wide"
          style={{ color: lane.accentColor + 'cc' }}
        >
          {lane.shortTitle || lane.title}
        </span>

        {/* Subtítulo — mais apagado */}
        <span className="text-[9px] text-slate-400 dark:text-slate-600 font-normal hidden sm:block">
          · {lane.subtitle}
        </span>

        <div className="flex-1" />

        {/* Contador de cards ativos */}
        {activeCount > 0 && (
          <span
            className="text-[8px] font-black px-1.5 py-0.5 rounded-full tabular-nums"
            style={{ background: lane.accentColor + '18', color: lane.accentColor }}
          >
            {activeCount}
          </span>
        )}

        {/* Chevron */}
        {isCollapsed
          ? <ChevronRight className="w-3 h-3 text-slate-400 dark:text-slate-600 opacity-60 group-hover:opacity-100 transition-opacity" />
          : <ChevronDown  className="w-3 h-3 text-slate-400 dark:text-slate-600 opacity-60 group-hover:opacity-100 transition-opacity" />
        }
      </div>

      {/* ── Células por coluna (cards) ── */}
      {!isCollapsed && (
        <div className="flex flex-row flex-nowrap w-max border-b border-slate-100 dark:border-slate-800/60">
          {columns.map((col, colIdx) => {
            if (col.isSplit) {
                return (
                  <div key={col.id} className="flex flex-col border-r border-slate-100 dark:border-slate-800/40 shrink-0" style={{ minWidth: 320, width: 320, maxWidth: 320 }}>
                    {col.splitZones.map((zone, zIdx) => {
                        const zoneDroppableId = `${zone.id}__${lane.id}`;
                        const zoneCards = laneCards.filter(c => normalizeStr(c._columnId) === normalizeStr(zone.id) || normalizeStr(c.status) === normalizeStr(zone.id));
                        return (
                          <Droppable droppableId={zoneDroppableId} key={zoneDroppableId}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.droppableProps}
                                className={`flex flex-col p-2.5 flex-1 transition-colors duration-150 ${zIdx === 0 ? 'bg-slate-50/50 dark:bg-slate-800/20 border-b border-dashed border-slate-200 dark:border-slate-700/50' : 'bg-transparent'}`}
                                style={{
                                  minHeight: 90,
                                  backgroundColor: snapshot.isDraggingOver ? `${lane.accentColor}08` : undefined,
                                  outline: snapshot.isDraggingOver ? `1px solid ${lane.accentColor}30` : undefined,
                                }}
                              >
                                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2 px-1">
                                    {zone.title}
                                </div>
                                {zoneCards.map((card, idx) => (
                                    <div key={card._uuid || card.id || idx} className={zIdx === 1 ? 'relative before:absolute before:inset-0 before:-m-1 before:rounded-xl before:ring-2 before:ring-blue-400/30 before:animate-pulse pointer-events-none' : ''}>
                                        <div className="pointer-events-auto relative z-10">
                                            <KanbanCard index={idx} card={card} columnId={zone.id} onCardClick={onCardClick} isCompactMode={isCompactMode} onArchiveCard={onArchiveCard} onToggleCriterion={onToggleCriterion} onAddCriterion={onAddCriterion} onMoveCardLateral={onMoveCardLateral} onMoveToTop={onMoveToTop} isFirstColumn={colIdx === 0} isLastColumn={colIdx === columns.length - 1} onDeleteCard={onDeleteCard} selectedCards={selectedCards} onToggleCardSelection={onToggleCardSelection} recordLog={recordLog} latestLog={typeof getLatestLogForCard === 'function' ? getLatestLogForCard(card.id || card.rawId) : null} />
                                        </div>
                                    </div>
                                ))}
                                {provided.placeholder}
                                {zoneCards.length === 0 && !snapshot.isDraggingOver && (
                                  <button
                                    onClick={() => onNewCard && onNewCard(zone.id, lane.id)}
                                    className="flex items-center justify-center w-full h-10 mt-1 rounded-lg border border-dashed border-slate-200/70 dark:border-slate-700/40 hover:border-current transition-colors group"
                                    style={{ '--tw-border-opacity': 0.4 }}
                                  >
                                    <span className="text-[8px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-70 transition-opacity" style={{ color: lane.accentColor }}>+ Novo</span>
                                  </button>
                                )}
                              </div>
                            )}
                          </Droppable>
                        );
                    })}
                  </div>
                );
            }

            const cellCards  = getCardsForCell(col);
            const droppableId = `${col.id}__${lane.id}`;

            return (
              <Droppable droppableId={droppableId} key={droppableId}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="flex flex-col p-2.5 border-r border-slate-100 dark:border-slate-800/40 transition-colors duration-150 shrink-0"
                    style={{
                      minWidth: 320, width: 320, maxWidth: 320,
                      minHeight: 90,
                      backgroundColor: snapshot.isDraggingOver
                        ? `${lane.accentColor}08`
                        : undefined,
                      outline: snapshot.isDraggingOver
                        ? `1px solid ${lane.accentColor}30`
                        : undefined,
                    }}
                  >
                    {cellCards.map((card, idx) => (
                      <div
                        id={idx === 0 ? `column-first-card-${col.id}` : undefined}
                        key={card._uuid || card.id || idx}
                        className={col.isWaiting ? 'relative' : undefined}
                      >
                        {col.isWaiting && (
                          <div className="absolute top-2 right-8 z-10 flex items-center gap-1 bg-amber-50 dark:bg-amber-900/30 text-amber-500 dark:text-amber-400 text-[8px] font-bold px-1.5 py-0.5 rounded-full pointer-events-none border border-amber-200/60 dark:border-amber-700/30">
                            <Clock className="w-2.5 h-2.5 flex-shrink-0" />
                            Ag. ok
                          </div>
                        )}
                        <KanbanCard
                          index={idx}
                          card={card}
                          columnId={col.id}
                          onCardClick={onCardClick}
                          isCompactMode={isCompactMode}
                          onArchiveCard={onArchiveCard}
                          onToggleCriterion={onToggleCriterion}
                          onAddCriterion={onAddCriterion}
                          onMoveCardLateral={onMoveCardLateral}
                          onMoveToTop={onMoveToTop}
                          isFirstColumn={colIdx === 0}
                          isLastColumn={colIdx === columns.length - 1}
                          onDeleteCard={onDeleteCard}
                          selectedCards={selectedCards}
                          onToggleCardSelection={onToggleCardSelection}
                          recordLog={recordLog}
                          latestLog={typeof getLatestLogForCard === 'function' ? getLatestLogForCard(card.id || card.rawId) : null}
                        />
                      </div>
                    ))}

                    {provided.placeholder}

                    {cellCards.length === 0 && !snapshot.isDraggingOver && (
                      <button
                        onClick={() => onNewCard && onNewCard(col.id, lane.id)}
                        className="flex items-center justify-center w-full h-12 rounded-lg border border-dashed border-slate-200/70 dark:border-slate-700/40 hover:border-current transition-colors group"
                        style={{ '--tw-border-opacity': 0.4 }}
                        title={`Novo item em ${col.title}`}
                      >
                        <span
                          className="text-[9px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-70 transition-opacity"
                          style={{ color: lane.accentColor }}
                        >+ Novo</span>
                      </button>
                    )}
                  </div>
                )}
              </Droppable>
            );
          })}
        </div>
      )}

      {/* ── Estado colapsado ── */}
      {isCollapsed && (
        <div className="flex flex-row border-b border-slate-100 dark:border-slate-800/60">
          {columns.map((col) => {
            const count = getCardsForCell(col).length;
            return (
              <div
                key={col.id}
                className="flex items-center justify-center border-r border-slate-100 dark:border-slate-800/40"
                style={{ width: COLUMN_WIDTH, minWidth: COLUMN_WIDTH, height: 32 }}
              >
                {count > 0 && (
                  <span
                    className="text-[9px] font-bold px-2 py-0.5 rounded-full tabular-nums"
                    style={{ background: `${lane.accentColor}15`, color: lane.accentColor }}
                  >
                    {count}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
