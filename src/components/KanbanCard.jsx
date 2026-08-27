// src/components/KanbanCard.jsx
import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Clock, MessageSquare, Paperclip, ChevronDown, ChevronUp, AlertOctagon, Archive, Tag, CheckSquare, Square, AlertTriangle, AlertCircle, MoreVertical, ClipboardList, ArrowLeft, ArrowRight, CheckCircle2, Box, Plus, Trash2, RefreshCw, Link, Activity, Sparkles, Star, ChevronsUp, Zap, Inbox } from 'lucide-react';
import { Draggable } from '@hello-pangea/dnd';

import { getTagColor } from '../utils/colors';
import { priorityStyles } from '../utils/theme';

/* 
MOCK DE DADOS DEMONSTRATIVO:

1. Card do Módulo 3 (HU, sem a badge MVP - No Backlog):
{
    id: 120,
    externalId: "##HU-6005",
    title: "SIOFI - Importar Planilha de Unidades Gerenciais - UGR",
    project: "SIOFI",
    status: "BACKLOG", 
    tags: ["Módulo 3"],
    acceptanceCriteria: []
}

2. Card do Módulo 1 (Com badge MVP - Concluído):
{
    id: 147,
    externalId: "##HU-59219",
    title: "SIOF - Transferir Recurso Financeiro (V2)",
    project: "SIOFI",
    status: "done", // correspondente à coluna "Concluído"
    tags: ["Módulo 1"],
    acceptanceCriteria: []
}
*/

/**
 * Função utilitária para cálculo dinâmico da Eficiência de Fluxo (Flow Efficiency).
 * Fórmula: (Tempo de Trabalho Ativo / Lead Time Total) * 100
 * @param {Object} card 
 * @returns {number|null} Eficiência em porcentagem ou null caso sem métricas
 */
export function calculateFlowEfficiency(card) {
    if (!card) return null;
    
    if (typeof card.flowEfficiency === 'number') {
        return Math.min(100, Math.max(0, Math.round(card.flowEfficiency)));
    }

    const totalTime = card.age || card.leadTime || card.daysInBoard || 0;
    if (totalTime <= 0) return null;

    let activeTime = 0;
    if (typeof card.activeTime === 'number') {
        activeTime = card.activeTime;
    } else if (typeof card.devTime === 'number') {
        activeTime = card.devTime;
    } else if (typeof card.activeDays === 'number') {
        activeTime = card.activeDays;
    } else {
        const colUpper = String(card._columnId || card.status || '').toUpperCase();
        if (colUpper.includes('DESENVOLVIMENTO')) {
            activeTime = Math.min(totalTime, Math.max(1, Math.round(totalTime * 0.6)));
        } else if (colUpper.includes('CONCLUÍDO') || colUpper.includes('CONCLUIDO') || colUpper.includes('DONE')) {
            activeTime = Math.round(totalTime * 0.45);
        } else if (colUpper.includes('HOMOLOGAÇÃO') || colUpper.includes('HOMOLOGACAO') || colUpper.includes('ANÁLISE') || colUpper.includes('ANALISE')) {
            activeTime = Math.round(totalTime * 0.35);
        } else {
            activeTime = Math.round(totalTime * 0.2);
        }
    }

    if (activeTime <= 0) return 0;
    return Math.min(100, Math.round((activeTime / totalTime) * 100));
}

export default function KanbanCard(props) {
    // Desestruturação defensiva das props com valores default
    const {
        card,
        index = 0,
        columnId,
        onCardClick,
        isCompactMode = false,
        onArchiveCard,
        onToggleCriterion,
        onAddCriterion,
        onMoveCardLateral,
        onMoveToTop,
        isFirstColumn = false,
        isLastColumn = false,
        onDeleteCard,
        id,
        containerClassName = '',
        selectedCards = [],
        onToggleCardSelection,
        recordLog,
        latestLog,
        isCompact = false,
        isBacklogView = false,
        isBacklog = false,
        variant
    } = props || {};

    const isCompactView = Boolean(isCompact || isBacklogView || isBacklog || variant === 'compact' || columnId === 'backlog');

    const [showMenu, setShowMenu] = useState(false);
    const [showCriteria, setShowCriteria] = useState(false);

    // Helpers para Badges Auxiliares e EAP (com encadeamento opcional e fallbacks seguros)
    const typeBadge = useMemo(() => {
        if (!card) return null;
        const projUpper = String(card.project || '').toUpperCase();
        // Remova as Tags HU, EP e DM dos itens de trabalho do projeto SIOFI / SIOF
        if (!projUpper || projUpper.includes('SIOF') || projUpper.includes('SIOFI') || projUpper === 'GERAL') {
            return null;
        }
        const idStr = String(card.externalId || card.id || card.moduleEap || '');
        const match = idStr.match(/(HU|DM|EP)/i);
        return match ? match[0].toUpperCase() : null;
    }, [card?.externalId, card?.id, card?.moduleEap, card?.project]);

    const eapBadges = useMemo(() => {
        if (!card) return [];
        const badges = [];
        const tags = Array.isArray(card.tags) ? card.tags : [];
        const title = typeof card.title === 'string' ? card.title : '';
        const moduleEap = typeof card.moduleEap === 'string' ? card.moduleEap : '';
        
        const matchesTagOrTitle = (kw) => {
            const lowerKw = kw.toLowerCase();
            return tags.some(t => typeof t === 'string' && t.toLowerCase().includes(lowerKw)) ||
                   title.toLowerCase().includes(lowerKw) ||
                   moduleEap.toLowerCase().includes(lowerKw);
        };

        if (matchesTagOrTitle('Módulo 1') || matchesTagOrTitle('Transferência Financeira')) {
            badges.push('Módulo 1');
        }
        if (matchesTagOrTitle('Módulo 2') || matchesTagOrTitle('Pagamento')) {
            badges.push('Módulo 2');
        }
        if (matchesTagOrTitle('Módulo 3') || matchesTagOrTitle('Orçamento') || matchesTagOrTitle('Planilha')) {
            badges.push('Módulo 3');
        }
        if (matchesTagOrTitle('Módulo 4') || matchesTagOrTitle('Monitoramento')) {
            badges.push('Módulo 4');
        }
        if (matchesTagOrTitle('Gestão de Acesso') || matchesTagOrTitle('Login') || matchesTagOrTitle('Acesso')) {
            badges.push('Gestão de Acesso');
        }
        if (matchesTagOrTitle('Integração') || matchesTagOrTitle('SIG')) {
            badges.push('Integração');
        }
        
        if (badges.length === 0 && card.moduleEap) {
            badges.push(String(card.moduleEap));
        }

        return badges;
    }, [card?.tags, card?.title, card?.moduleEap]);

    const getEAPStyle = (eap) => {
        const name = eap || card?.moduleEap || 'Módulo';
        switch (name) {
            case 'Módulo 1':
                return 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-100 dark:border-blue-800/40';
            case 'Módulo 2':
                return 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border-indigo-100 dark:border-indigo-800/40';
            case 'Módulo 3':
                return 'bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 border-sky-100 dark:border-sky-800/40';
            case 'Módulo 4':
                return 'bg-cyan-50 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300 border-cyan-100 dark:border-cyan-800/40';
            case 'Gestão de Acesso':
                return 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border-purple-100 dark:border-purple-800/40';
            case 'Integração':
                return 'bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 border-violet-100 dark:border-violet-800/40';
            default:
                return 'bg-slate-50 dark:bg-slate-900/30 text-slate-700 dark:text-slate-300 border-slate-100 dark:border-slate-800/40';
        }
    };

    const isConcluido = useMemo(() => {
        const statusStr = String(columnId || card?.status || '').toUpperCase();
        return statusStr === 'CONCLUIDO' || statusStr === 'CONCLUÍDO' || statusStr === 'DONE';
    }, [columnId, card?.status]);

    const customTags = useMemo(() => {
        if (!card || !Array.isArray(card.tags)) return [];
        const eapKeywords = ['módulo 1', 'transferência financeira', 'módulo 2', 'pagamento', 'módulo 3', 'orçamento', 'planilha', 'módulo 4', 'monitoramento', 'gestão de acesso', 'login', 'acesso', 'integração', 'sig', 'hu', 'ep', 'dm'];
        return card.tags.filter(t => t && typeof t === 'string' && !eapKeywords.some(kw => t.toLowerCase().trim() === kw));
    }, [card?.tags]);

    // Função utilitária de cálculo dinâmico de progresso do módulo (Tratamento Defensivo)
    const getModuleProgress = useCallback((moduleName) => {
        const allCards = Array.isArray(window.__allCards) ? window.__allCards : [];
        const modName = moduleName || card?.moduleEap || 'Módulo';
        const moduleCards = allCards.filter(c => {
            if (!c) return false;
            const tags = Array.isArray(c.tags) ? c.tags : [];
            const title = typeof c.title === 'string' ? c.title : '';
            const mod = typeof c.moduleEap === 'string' ? c.moduleEap : '';
            const matches = (kw) => {
                const lkw = kw.toLowerCase();
                return tags.some(t => typeof t === 'string' && t.toLowerCase().includes(lkw)) ||
                       title.toLowerCase().includes(lkw) ||
                       mod.toLowerCase().includes(lkw);
            };
            
            if (modName === 'Módulo 1') return matches('Módulo 1') || matches('Transferência Financeira');
            if (modName === 'Módulo 2') return matches('Módulo 2') || matches('Pagamento');
            if (modName === 'Módulo 3') return matches('Módulo 3') || matches('Orçamento') || matches('Planilha');
            if (modName === 'Módulo 4') return matches('Módulo 4') || matches('Monitoramento');
            if (modName === 'Gestão de Acesso') return matches('Gestão de Acesso') || matches('Login') || matches('Acesso');
            if (modName === 'Integração') return matches('Integração') || matches('SIG');
            return matches(modName);
        });

        if (moduleCards.length === 0) return { percent: 0, completed: 0, total: 0 };

        const completed = moduleCards.filter(c => {
            if (!c) return false;
            const statusStr = String(c._columnId || c.status || '').toUpperCase();
            return statusStr === 'CONCLUIDO' || statusStr === 'CONCLUÍDO' || statusStr === 'DONE';
        }).length;

        const total = moduleCards.length;
        const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

        return { percent, completed, total };
    }, [card?.moduleEap]);

    const getModuleDetail = useCallback((eap) => {
        const name = eap || card?.moduleEap || 'Módulo';
        if (name === 'Módulo 1') return 'Módulo 1 — Transferência Financeira';
        if (name === 'Módulo 2') return 'Módulo 2 — Pagamentos';
        if (name === 'Módulo 3') return 'Módulo 3 — Transferência de Orçamento';
        if (name === 'Módulo 4') return 'Módulo 4 — Monitoramento';
        return name;
    }, [card?.moduleEap]);

    // Inline Addition State
    const [isAddingDOD, setIsAddingDOD] = useState(false);
    const [newDODText, setNewDODText] = useState('');

    // Inline Editing State
    const [editingDodIdx, setEditingDodIdx] = useState(null);
    const [editingDodText, setEditingDodText] = useState('');

    // Highlight State
    const [isHighlighted, setIsHighlighted] = useState(false);

    const cardRef = useRef(null);

    const isSelected = Boolean(card?.id && selectedCards?.includes(card.id));

    const cardIdVal = card?.id;
    const cardRawIdVal = card?.rawId;

    // Ouvinte do Highlight
    useEffect(() => {
        if (!cardIdVal && !cardRawIdVal) return;
        const handleHighlight = (e) => {
            if (e.detail?.cardId === cardIdVal || e.detail?.rawId === cardRawIdVal) {
                setIsHighlighted(true);
                setTimeout(() => setIsHighlighted(false), 3000);
            }
        };
        window.addEventListener('highlight-card', handleHighlight);
        return () => window.removeEventListener('highlight-card', handleHighlight);
    }, [cardIdVal, cardRawIdVal]);

    // Manipulador para cliques fora do card
    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (cardRef.current && !cardRef.current.contains(event.target)) {
                if (showMenu) setShowMenu(false);
                if (showCriteria) setShowCriteria(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
        };
    }, [showMenu, showCriteria]);

    const getAgingColor = (days) => {
        const numDays = typeof days === 'number' ? days : 0;
        if (numDays <= 5) return 'text-emerald-500';
        if (numDays <= 10) return 'text-amber-500';
        return 'text-rose-500';
    };
    const agingColor = getAgingColor(card?.age);

    const cardPriorityKey = String(card?.priority || card?.type || 'DEFAULT').toUpperCase();
    const currentTheme = (priorityStyles && priorityStyles[cardPriorityKey]) || (priorityStyles && priorityStyles['DEFAULT']) || {};

    // Normalização Segura de Critérios com Optimistic UI
    const [localDodItems, setLocalDodItems] = useState(() => card?.acceptanceCriteria || card?.criteria || []);
    const [isSaving, setIsSaving] = useState(false);

    // Sincroniza estado quando a prop externa muda
    React.useEffect(() => {
        setLocalDodItems(card?.acceptanceCriteria || card?.criteria || []);
    }, [card?.acceptanceCriteria, card?.criteria]);

    const hasCriteria = Array.isArray(localDodItems) && localDodItems.length > 0;

    // Progresso Dinâmico Memoizado baseado no estado local
    const { totalCriteria, doneCriteria, displayDod } = useMemo(() => {
        if (!hasCriteria) return { totalCriteria: 0, doneCriteria: 0, displayDod: typeof card?.dod === 'number' ? card.dod : 0 };
        const total = localDodItems.length;
        const done = localDodItems.filter(c => typeof c === 'object' && c !== null ? c.done : card?.dod === 100).length;
        return {
            totalCriteria: total,
            doneCriteria: done,
            displayDod: total > 0 ? Math.round((done / total) * 100) : 0
        };
    }, [localDodItems, hasCriteria, card?.dod]);

    const isDodComplete = totalCriteria > 0 && doneCriteria === totalCriteria;
    const isIntegrationActive = Boolean(
        card?.tags?.some(t => typeof t === 'string' && t.toLowerCase() === 'integração') &&
        card?.status?.toUpperCase() !== 'CONCLUÍDO' &&
        card?.status?.toUpperCase() !== 'FINALIZADO'
    );

    // Cálculo da Eficiência de Fluxo
    const flowEfficiency = useMemo(() => calculateFlowEfficiency(card), [card]);

    // Renderização defensiva: se a propriedade 'card' não existir, evita o crash do componente
    if (!card) {
        return null;
    }

    const handleToggleDod = async (idx) => {
        const updated = [...localDodItems];
        if (typeof updated[idx] === 'object' && updated[idx] !== null) {
            updated[idx] = { ...updated[idx], done: !updated[idx].done };
            setLocalDodItems(updated);
            if (recordLog && card.id) recordLog('UPDATE_DOD', 'Alex Alves', card.id, { action: 'Critério de Aceite atualizado' });

            window.dispatchEvent(new CustomEvent('sync-card-dod', {
                detail: { cardId: card.id, rawId: card.rawId, updatedCriteria: updated }
            }));

            setIsSaving(true);
            try {
                const rawId = String(card.id || card.rawId || '').replace(/#EP-|#AG-/g, '');
                if (rawId) {
                    await fetch(`http://localhost:3001/items/${encodeURIComponent(rawId)}/criteria`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            acceptanceCriteria: JSON.stringify(updated),
                            dod: JSON.stringify(updated)
                        })
                    });
                }
            } catch (err) {
                console.error("Erro no auto-save do DOD:", err);
            } finally {
                setIsSaving(false);
            }
        }
    };

    const handleAddDodCard = async () => {
        if (newDODText.trim()) {
            const text = newDODText.trim();
            const updated = [...localDodItems, { text, done: false, id: Date.now() }];
            setLocalDodItems(updated);
            if (recordLog && card.id) recordLog('UPDATE_DOD', 'Alex Alves', card.id, { action: 'Critério de Aceite modificado' });
            setNewDODText('');
            setIsAddingDOD(false);
            setShowCriteria(true);

            window.dispatchEvent(new CustomEvent('sync-card-dod', {
                detail: { cardId: card.id, rawId: card.rawId, updatedCriteria: updated }
            }));

            setIsSaving(true);
            try {
                const rawId = String(card.id || card.rawId || '').replace(/#EP-|#AG-/g, '');
                if (rawId) {
                    await fetch(`http://localhost:3001/items/${encodeURIComponent(rawId)}/criteria`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            acceptanceCriteria: JSON.stringify(updated),
                            dod: JSON.stringify(updated)
                        })
                    });
                }
            } catch (err) {
                console.error("Erro no auto-save do DOD (Add):", err);
            } finally {
                setIsSaving(false);
            }
        }
    };

    const handleEditDodCard = async (idx) => {
        if (!editingDodText.trim()) {
            setEditingDodIdx(null);
            return;
        }

        const updated = [...localDodItems];
        const text = editingDodText.trim();
        if (typeof updated[idx] === 'object' && updated[idx] !== null) {
            updated[idx] = { ...updated[idx], text };
        } else {
            updated[idx] = { text, done: card.dod === 100, id: Date.now() };
        }

        setLocalDodItems(updated);
        if (recordLog && card.id) recordLog('UPDATE_DOD', 'Alex Alves', card.id, { action: 'Critério de Aceite modificado' });
        setEditingDodIdx(null);
        setEditingDodText('');

        window.dispatchEvent(new CustomEvent('sync-card-dod', {
            detail: { cardId: card.id, rawId: card.rawId, updatedCriteria: updated }
        }));

        setIsSaving(true);
        try {
            const rawId = String(card.id || card.rawId || '').replace(/#EP-|#AG-/g, '');
            if (rawId) {
                await fetch(`http://localhost:3001/items/${encodeURIComponent(rawId)}/criteria`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        acceptanceCriteria: JSON.stringify(updated),
                        dod: JSON.stringify(updated)
                    })
                });
            }
        } catch (err) {
            console.error("Erro no auto-save do DOD (Edit):", err);
        } finally {
            setIsSaving(false);
        }
    };

    const rawIdDisplay = String(card.id || card.externalId || card.rawId || 'N/A');
    const cardIdDisplay = rawIdDisplay.startsWith('#') ? rawIdDisplay : `#${rawIdDisplay}`;
    const cardTitleDisplay = card.title || 'S/ Título';
    const cardAgeDisplay = typeof card.age === 'number' ? card.age : 0;

    if (!card.id) {
        console.warn("ALERTA: Tarefa renderizada sem ID", card);
    }

    const safeDraggableId = String(card.id || card._uuid || card.externalId || card.rawId || `fallback-${index}-${Math.random()}`);
    const safeIndex = typeof index === 'number' ? index : 0;

    return (
        <Draggable draggableId={safeDraggableId} index={safeIndex}>
            {(provided, snapshot) => (
                <div
                    ref={(node) => {
                        provided.innerRef(node);
                        cardRef.current = node;
                    }}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    onClick={(e) => {
                        onCardClick && onCardClick(card);
                    }}
                    id={id}
                    style={{
                        ...(snapshot.isDragging ? {
                            zIndex: 99999,
                            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
                        } : {
                            boxShadow: '0 1px 4px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.03)',
                        }),
                        ...provided.draggableProps.style
                    }}
                    className={`
                      ${card.isBlocked
                            ? 'bg-rose-50/70 dark:bg-rose-950/20 animate-[pulse_2s_ease-in-out_infinite]'
                            : isIntegrationActive
                                ? 'bg-yellow-50/70 dark:bg-yellow-900/20 animate-[pulse_3s_ease-in-out_infinite]'
                                : card.hasExternalDependency
                                    ? 'bg-amber-50/50 dark:bg-amber-950/20'
                                    : 'bg-white dark:bg-[#1E1E1E]'}
                      border border-slate-100/80 dark:border-slate-700/25
                      cursor-grab active:cursor-grabbing
                      group flex flex-col w-full
                      ${containerClassName || ''}
                      ${isDodComplete && !isSaving
                            ? 'border-l-green-500 border-l-2'
                            : card.isBlocked
                                ? 'border-l-rose-600 border-l-4'
                                : card.hasExternalDependency
                                    ? 'border-l-amber-500 border-l-4'
                                    : currentTheme.leftBorder || 'border-l-slate-300'
                        }
                      ${snapshot.isDragging
                            ? 'opacity-90 shadow-2xl ring-2 ring-blue-400/30 rounded-xl z-[99999]'
                            : 'hover:shadow-md'
                        }
                      ${isSelected ? 'ring-2 ring-blue-500 shadow-blue-500/20 bg-blue-50/20 dark:bg-blue-900/10' : ''}
                      ${isDodComplete && !isSaving && !isSelected ? 'ring-2 ring-green-500 shadow-green-500/20' : ''}
                      ${isHighlighted ? 'ring-4 ring-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.6)] bg-yellow-50 dark:bg-yellow-900/30 !border-yellow-400 z-[50] scale-[1.02] transition-all duration-500' : 'transition-[background-color,border-color,box-shadow,opacity] duration-200'}
                      ${isSaving ? 'opacity-70' : ''}
                      ${isCompactView
                            ? 'py-2 px-3 rounded-xl min-h-[95px]'
                            : isCompactMode
                                ? 'py-1.5 px-2.5 rounded-lg min-h-[56px]'
                                : 'py-2.5 px-3.5 rounded-xl min-h-[95px]'
                        }
                    `}
                >

                    {/* 1ª Linha: ID, Tag de Projeto (Centro), Responsáveis e Três Pontos */}
                    <div className="flex justify-between items-center mb-1 group/header">
                        <div className="flex items-center gap-1.5 shrink-0 min-w-0">

                            <button
                                onClick={(e) => { e.stopPropagation(); onToggleCardSelection && onToggleCardSelection(card.id); }}
                                className={`flex-shrink-0 focus:outline-none transition-colors ${isSelected ? 'text-blue-500' : 'text-slate-300 hover:text-slate-400 opacity-0 group-hover:opacity-100'} ${selectedCards?.length > 0 ? 'opacity-100' : ''}`}
                                title={isSelected ? "Desmarcar cartão" : "Selecionar cartão"}
                            >
                                {isSelected ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                            </button>
                            {card.isBlocked === 2 ? <AlertOctagon className="w-4 h-4 text-rose-500 shrink-0" /> : card.isBlocked === 1 ? <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" /> : null}
                            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 tracking-wider font-mono tracking-wide whitespace-nowrap">{cardIdDisplay}</span>
                        </div>

                        <div className="flex-1 flex justify-center px-1 min-w-0 overflow-hidden">
                            {card.project && (
                                <span className="flex items-center gap-1 text-[9px] font-bold bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-100/50 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full uppercase font-mono max-w-[120px] truncate tracking-wide" title={card.project}>
                                    <Box className="w-2.5 h-2.5 shrink-0" /> <span className="truncate">{card.project}</span>
                                </span>
                            )}
                        </div>

                        <div className="flex gap-1.5 items-center justify-end shrink-0">
                            {/* Assignees */}
                            {Array.isArray(card.assignees) && card.assignees.length > 0 && (
                                <div className="flex -space-x-1.5">
                                    {card.assignees.slice(0, 3).map((initial, idx) => {
                                        const getInitials = (name) => {
                                            if (!name) return '';
                                            const parts = name.trim().split(' ').filter(Boolean);
                                            if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
                                            return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
                                        };
                                        return (
                                            <div key={idx} style={{ zIndex: 3 - idx }} className={`w-5 h-5 rounded-full border border-white flex items-center justify-center text-[8px] font-bold text-white shadow-sm ${idx === 0 ? 'bg-slate-800' : idx === 1 ? 'bg-slate-600' : 'bg-slate-700'}`} title={initial}>
                                                {getInitials(initial)}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Três Pontos Verticais */}
                            <div className="relative">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setShowMenu(!showMenu);
                                    }}
                                    className="bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-600 rounded-md p-0.5 text-slate-400 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors focus:outline-none"
                                    title="Opções do Card"
                                >
                                    <MoreVertical className="w-3.5 h-3.5" />
                                </button>

                                {showMenu && (
                                    <div className="absolute right-0 mt-1.5 w-48 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-md shadow-lg py-1 z-50">
                                        {!isFirstColumn && (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onMoveCardLateral && onMoveCardLateral(card.id, columnId, 'left');
                                                    setShowMenu(false);
                                                }}
                                                className="w-full text-left px-3 py-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2"
                                            >
                                                <ArrowLeft className="w-3.5 h-3.5 text-slate-400" /> Mover para a Esquerda
                                            </button>
                                        )}
                                        {!isLastColumn && (
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onMoveCardLateral && onMoveCardLateral(card.id, columnId, 'right');
                                                    setShowMenu(false);
                                                }}
                                                className="w-full text-left px-3 py-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2"
                                            >
                                                <ArrowRight className="w-3.5 h-3.5 text-slate-400" /> Mover para a Direita
                                            </button>
                                        )}
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (onMoveToTop) {
                                                    onMoveToTop(card.id, columnId);
                                                } else if (onMoveCardLateral) {
                                                    onMoveCardLateral(card.id, columnId, 'top');
                                                }
                                                setShowMenu(false);
                                            }}
                                            className="w-full text-left px-3 py-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2"
                                        >
                                            <ChevronsUp className="w-3.5 h-3.5 text-slate-400" /> Mover para o Topo
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (onMoveCardLateral) {
                                                    onMoveCardLateral(card.id, columnId, 'backlog');
                                                }
                                                setShowMenu(false);
                                            }}
                                            className="w-full text-left px-3 py-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex items-center gap-2"
                                        >
                                            <Inbox className="w-3.5 h-3.5 text-slate-400" /> Mover para o Backlog
                                        </button>
                                        <div className="h-px bg-slate-50 dark:bg-slate-700 my-1 w-full"></div>
                                        <button
                                            disabled={displayDod < 100}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (onArchiveCard && displayDod === 100) {
                                                    const updatedCard = { ...card, dod: 100 };
                                                    onArchiveCard(updatedCard, columnId);
                                                }
                                                setShowMenu(false);
                                            }}
                                            className={`w-full text-left px-3 py-1.5 text-[11px] font-bold flex items-center gap-2 transition-all group ${displayDod < 100
                                                ? 'text-slate-300 dark:text-slate-500 cursor-not-allowed bg-slate-50/50 dark:bg-slate-800/50'
                                                : 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30'
                                                }`}
                                            title={displayDod < 100 ? `Pendência: ${100 - displayDod}% do CA ainda não concluído.` : 'Arquivar Item'}
                                        >
                                            <CheckCircle2 className={`w-3.5 h-3.5 ${displayDod < 100 ? 'text-slate-300 dark:text-slate-500' : 'group-hover:scale-110 transition-transform'}`} />
                                            {displayDod < 100 ? 'CA Pendente' : 'Arquivar Item'}
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (onArchiveCard) onArchiveCard(card, columnId);
                                                setShowMenu(false);
                                            }}
                                            className="w-full text-left px-3 py-1.5 text-[11px] font-bold flex items-center gap-2 transition-all group text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50"
                                            title="Arquivar Item (Exclusão Lógica)"
                                        >
                                            <Archive className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600" />
                                            Arquivar Item
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Título do Card */}
                    <div className="min-w-0 mb-1 flex items-start gap-1.5">
                        <h4 className={`text-[13px] font-bold text-slate-800 dark:text-slate-100 leading-snug group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors ${isCompactView ? 'line-clamp-2' : 'truncate'}`} title={cardTitleDisplay}>
                            {cardTitleDisplay}
                        </h4>
                        {/* Ícone de Integração (Ex: SAPE, GLPI) */}
                        {((typeof card.id === 'string' && (card.id.startsWith('SAPE') || card.id.startsWith('GLPI'))) ||
                            (typeof card.rawId === 'string' && (card.rawId.startsWith('SAPE') || card.rawId.startsWith('GLPI'))) ||
                            isIntegrationActive) && (
                                <div className={`mt-0.5 flex-shrink-0 ${isIntegrationActive ? 'text-amber-500' : 'text-blue-500'}`} title="Origem: Integração Externa">
                                    {isIntegrationActive ? <AlertTriangle className="w-4 h-4" /> : <Link className="w-3.5 h-3.5" />}
                                </div>
                            )}
                    </div>

                    {/* 1.5ª Linha: POs e Prazo */}
                    {!isCompactMode && !isCompactView && ((Array.isArray(card.productOwners) && card.productOwners.length > 0) || card.dueDate || card.deadline) && (
                        <div className="flex flex-wrap gap-1 mb-2 items-center">
                            {Array.isArray(card.productOwners) && card.productOwners.map(po => (
                                <span key={po} className="text-[9px] font-black bg-slate-800 text-white px-1.5 py-0.5 rounded shadow-sm uppercase">
                                    {po}
                                </span>
                            ))}
                            {(card.dueDate || card.deadline) && (
                                <span className="animate-pulse bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {card.dueDate || card.deadline}
                                </span>
                            )}
                        </div>
                    )}

                    {/* 2ª Linha: Indicador de Salvamento */}
                    {!isCompactMode && !isCompactView && isSaving && (
                        <div className="flex w-full mb-2 items-center justify-end">
                            <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 flex items-center gap-1 animate-pulse">
                                <RefreshCw className="w-3 h-3 animate-spin" /> Salvando...
                            </span>
                        </div>
                    )}

                    {/* 3ª Linha: Box de Governança */}
                    {!isCompactMode && !isCompactView && hasCriteria && (
                        <div className="bg-slate-200 dark:bg-slate-700/30 border border-slate-300/50 dark:border-slate-600/50 rounded-xl p-2.5 mb-2 flex-grow transition-all duration-300">
                            {/* Header do Box */}
                            <div
                                className="flex items-center justify-between cursor-pointer group mb-1.5"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setShowCriteria(!showCriteria);
                                }}
                                title="Alternar Critérios"
                            >
                                <div className="flex items-center gap-2.5 flex-1 pr-1">
                                    <span className="font-black text-[11px] uppercase tracking-widest text-slate-600 dark:text-slate-400">CA</span>
                                    <div className="flex-1 bg-white dark:bg-slate-800 border border-slate-300/50 dark:border-slate-600/50 h-1.5 rounded-full overflow-hidden">
                                        <div className="bg-green-500 h-full transition-all duration-300" style={{ width: `${displayDod}%` }}></div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                    <span className="font-bold text-[10px] text-slate-600 dark:text-slate-400 font-mono tracking-wider">{displayDod}%</span>
                                    <button className="text-slate-500 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors focus:outline-none">
                                        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${showCriteria ? 'rotate-180' : ''}`} />
                                    </button>
                                </div>
                            </div>

                            {/* Lista de Critérios */}
                            <div className={`grid transition-all duration-300 ease-in-out ${showCriteria ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                                <div className="overflow-hidden flex flex-col gap-2 mt-1">
                                    {(localDodItems || []).map((criterion, idx) => {
                                        const isObject = typeof criterion === 'object' && criterion !== null;
                                        const text = isObject ? (criterion.text || '') : criterion;
                                        const isDone = isObject ? Boolean(criterion.done) : (card.dod === 100);

                                        return (
                                            <div key={idx} className="flex items-start gap-1.5 text-[11px] text-slate-700 dark:text-slate-300">
                                                <input
                                                    type="checkbox"
                                                    checked={isDone}
                                                    disabled={!isObject}
                                                    onMouseDown={(e) => e.stopPropagation()}
                                                    onClick={(e) => e.stopPropagation()}
                                                    onChange={(e) => {
                                                        e.stopPropagation();
                                                        handleToggleDod(idx);
                                                    }}
                                                    className="shrink-0 mt-0.5 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500 disabled:opacity-50 cursor-pointer w-3.5 h-3.5"
                                                />
                                                {editingDodIdx === idx ? (
                                                    <div className="flex-1 flex gap-1 items-center" onMouseDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
                                                        <input
                                                            type="text"
                                                            autoFocus
                                                            value={editingDodText}
                                                            onChange={(e) => setEditingDodText(e.target.value)}
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') handleEditDodCard(idx);
                                                                if (e.key === 'Escape') setEditingDodIdx(null);
                                                            }}
                                                            className="flex-1 text-[11px] p-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-400"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => handleEditDodCard(idx)}
                                                            className="bg-blue-500 text-white rounded p-1 hover:bg-blue-600 transition-colors"
                                                        >
                                                            <CheckSquare className="w-3 h-3" />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setEditingDodIdx(idx);
                                                            setEditingDodText(text);
                                                        }}
                                                        title="Clique para editar"
                                                        className={`line-clamp-2 flex-1 font-medium cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800/50 rounded px-1 -ml-1 border border-transparent hover:border-dashed hover:border-slate-300 transition-colors ${isDone ? 'line-through text-slate-500 dark:text-slate-600' : ''}`}
                                                    >
                                                        {text}
                                                    </span>
                                                )}
                                            </div>
                                        );
                                    })}

                                    {/* Formulário Inline de Novo Item */}
                                    {isAddingDOD && (
                                        <div
                                            className="flex items-center gap-2 mt-1 transition-all"
                                            onMouseDown={(e) => e.stopPropagation()}
                                            onPointerDown={(e) => e.stopPropagation()}
                                            onTouchStart={(e) => e.stopPropagation()}
                                            onClick={(e) => e.stopPropagation()}
                                            onKeyDown={(e) => e.stopPropagation()}
                                        >
                                            <input
                                                type="text"
                                                autoFocus
                                                value={newDODText}
                                                onChange={(e) => setNewDODText(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        handleAddDodCard();
                                                    }
                                                    if (e.key === 'Escape') {
                                                        setIsAddingDOD(false);
                                                        setNewDODText('');
                                                    }
                                                }}
                                                placeholder="Digite e aperte Enter..."
                                                className="flex-1 text-[11px] p-1.5 rounded bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-200 border border-slate-300 dark:border-slate-600 focus:outline-none focus:border-blue-400 dark:focus:border-blue-500 focus:ring-1 focus:ring-blue-400 shadow-sm"
                                            />
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleAddDodCard();
                                                }}
                                                className="p-1.5 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors shadow-sm cursor-pointer"
                                            >
                                                <Plus className="w-3.5 h-3.5 pointer-events-none" />
                                            </button>
                                        </div>
                                    )}

                                    {/* Botão de Edição Rápida (+) */}
                                    {!isAddingDOD && (
                                        <button
                                            type="button"
                                            onMouseDown={(e) => e.stopPropagation()}
                                            onPointerDown={(e) => e.stopPropagation()}
                                            onTouchStart={(e) => e.stopPropagation()}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setIsAddingDOD(true);
                                                setShowCriteria(true);
                                            }}
                                            className="mt-1 flex items-center justify-center w-full py-1.5 rounded-md hover:bg-slate-300/60 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none border border-dashed border-slate-300/70 cursor-pointer"
                                            title="Adicionar Novo CA"
                                        >
                                            <Plus className="w-3.5 h-3.5 pointer-events-none" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {(!hasCriteria || isCompactView) && <div className="flex-grow"></div>}

                    {/* Badge Row (EAP, Type, MVP) - Hidden in compact backlog mode */}
                    <div className="flex flex-wrap gap-2 items-center mb-3 mt-1">

                        {eapBadges.map(eap => {
                            const progress = getModuleProgress(eap);
                            const moduleDisplayName = eap || card?.moduleEap || 'Módulo';
                            const percentDisplay = typeof progress?.percent === 'number' ? progress.percent : 0;
                            const tooltip = `${moduleDisplayName} | ${percentDisplay}%`;
                            
                            return (
                                <span 
                                    key={eap} 
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${getEAPStyle(moduleDisplayName)}`}
                                    title={tooltip}
                                >
                                    {moduleDisplayName}
                                </span>
                            );
                        })}
                        {isConcluido && (
                            <span className="flex items-center gap-1 bg-amber-500 text-white font-extrabold text-[10px] px-2 py-0.5 rounded-md shadow-sm uppercase tracking-wide">
                                <Star className="w-2.5 h-2.5 fill-white" /> MVP
                            </span>
                        )}
                        {customTags.map(tag => (
                            <span key={tag} className={`flex items-center gap-1 text-[9px] font-bold border px-2 py-0.5 rounded-md uppercase tracking-wider ${getTagColor(tag)}`}>
                                {tag}
                            </span>
                        ))}
                    </div>

                    {/* 4ª Linha: Métricas e Rodapé */}
                    <div className={`flex justify-between items-center mt-auto ${isCompactView ? 'pt-1' : ''}`}>

                        {/* Esquerda: Criticidade Pill */}
                        <div className="flex items-center" title={`Criticidade: ${card.priority || card.type || 'Normal'}`}>
                            <div className={`px-2 py-1 border rounded text-[9px] font-black uppercase tracking-widest ${currentTheme.badge || 'bg-slate-100 text-slate-700'}`}>
                                {card.priority || card.type || 'Normal'}
                            </div>
                        </div>

                        {/* Direita: Aging e Story Points */}
                        <div className="flex items-center gap-3 justify-end">

                            {/* Aging Pill */}
                            <div className="flex items-center justify-center gap-1.5" title="Aging WIP">
                                {card.isBlocked === 2 && <AlertOctagon className="w-4 h-4 text-rose-500 drop-shadow-sm" title="Impedimento Crítico" />}
                                {card.isBlocked === 1 && <AlertTriangle className="w-4 h-4 text-amber-500 drop-shadow-sm" title="Atenção / Dependência" />}
                                <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold font-mono tracking-tight ${cardAgeDisplay > 15 ? 'bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-800/50' : 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800/50'}`}>
                                    <Clock className="w-3 h-3" /> {cardAgeDisplay}d
                                </div>
                            </div>

                            {/* Flow Efficiency Pill */}
                            {flowEfficiency !== null && (
                                <div
                                    className="flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold font-mono text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/40 shadow-sm"
                                    title={`Eficiência de Fluxo (Flow Efficiency): ${flowEfficiency}%`}
                                >
                                    <Zap className="w-3 h-3 text-amber-500 fill-amber-500" /> {flowEfficiency}%
                                </div>
                            )}

                            {/* Story Points (Circle), Posição & Batimento Cardíaco */}
                            <div className="flex items-center gap-1.5">

                                {(isCompactView || columnId === 'backlog') && (
                                    <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-100/50 dark:bg-slate-800/50 px-1.5 py-0.5 rounded" title={`Posição #${index + 1} no Backlog`}>
                                        #{index + 1}
                                    </span>
                                )}


                                {(card.storyPoints || card.complexity) && (
                                    <div className="w-6 h-6 rounded-full border border-slate-200 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 shadow-sm flex items-center justify-center text-[10px] font-bold text-slate-600 dark:text-slate-300 font-mono" title="Story Points / Esforço estimado">
                                        {card.storyPoints || card.complexity}
                                    </div>
                                )}

                                {latestLog && (() => {
                                    const formatDateToBR = (isoString) => {
                                        if (!isoString) return '';
                                        const date = new Date(isoString);
                                        return new Intl.DateTimeFormat('pt-BR', {
                                            day: '2-digit',
                                            month: '2-digit',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            second: '2-digit',
                                            timeZone: 'America/Sao_Paulo'
                                        }).format(date).replace(', ', ' às ');
                                    };

                                    const getActionText = (log) => {
                                        if (log.action === 'UPDATE_DOD') return 'Critério de Aceitação alterado';
                                        if (log.action === 'UPDATE_TEXT') return 'Título ou descrição alterados';
                                        if (log.action === 'MOVE_COLUMN') return `Movido de ${log.details?.from || '?'} para ${log.details?.to || '?'}`;
                                        if (log.action === 'CREATE_CARD') return 'Criou este item de trabalho';
                                        return 'Item de trabalho alterado';
                                    };

                                    return (
                                        <div
                                            className="flex items-center gap-1 text-blue-500 hover:text-blue-600 cursor-help bg-blue-50 dark:bg-blue-900/30 px-1.5 py-0.5 rounded border border-blue-200 dark:border-blue-700/50 shadow-sm transition-all"
                                            title={`${getActionText(latestLog)} ${latestLog.user ? `por ${latestLog.user}` : ''} em (${formatDateToBR(latestLog.timestamp)})`}
                                        >
                                            <Activity className="w-4 h-4" />
                                        </div>
                                    );
                                })()}
                            </div>

                        </div>
                    </div>
                </div>
            )}
        </Draggable>
    );
}