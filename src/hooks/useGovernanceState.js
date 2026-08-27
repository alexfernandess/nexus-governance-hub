import { useState, useEffect, useMemo, useCallback } from 'react';
import useDebounce from './useDebounce';
import { normalizeCard } from '../utils/dataUtils';
import { getLaneId } from '../utils/swimlaneUtils';
import { getCurrentSprint } from '../utils/timeUtils';
import { DEFAULT_COLUMNS, STATUS_TO_COL } from '../utils/boardConfig';

// Função pura para blindar o estado contra cards duplicados
export const deduplicateCards = (cardsArray) => {
  const uniqueCardsMap = new Map();
  cardsArray.forEach(card => {
    const uniqueId = card.id || card.external_id;
    if (!uniqueCardsMap.has(uniqueId)) {
      uniqueCardsMap.set(uniqueId, card);
    }
  });
  return Array.from(uniqueCardsMap.values());
};

export function parseWorkItems(workItems, laneOverrides = {}) {
  const parsedCards = workItems.map(item => {
    let parsedTags = [], parsedAssignees = [], parsedOwners = [];
    try { parsedTags = item.tags ? JSON.parse(item.tags) : []; } catch (e) { }
    try { parsedOwners = item.productOwners ? JSON.parse(item.productOwners) : []; } catch (e) { }
    try {
      const parsed = JSON.parse(item.assignee);
      parsedAssignees = Array.isArray(parsed) ? parsed : (item.assignee ? [item.assignee] : []);
    } catch (e) {
      parsedAssignees = item.assignee ? [item.assignee] : [];
    }

    const rawDate = item.createdAt || item.created_at;
    const creationDate = rawDate ? new Date(rawDate) : new Date();
    const ageInDays = Math.max(1, Math.floor((new Date() - creationDate) / (1000 * 60 * 60 * 24)));

    const normalizeString = (str) => {
      if (!str) return '';
      return str.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    };

    const statusRaw = item.status || 'BACKLOG';
    const statusNorm = normalizeString(statusRaw);

    let columnId = 'backlog';
    for (const [key, val] of Object.entries(STATUS_TO_COL)) {
      if (normalizeString(key) === statusNorm || normalizeString(val) === statusNorm) {
        columnId = val;
        break;
      }
    }

    const cleanText = (text) => typeof text === 'string' ? text.replace(/##/g, '').trim() : text;

    const parseChecklist = (field) => {
      if (!field) return [];
      let parsed = field;
      if (typeof field === 'string') {
        try {
          parsed = JSON.parse(field);
        } catch (e) {
          return [{ text: String(field), done: false, id: Date.now() }];
        }
      }
      if (!Array.isArray(parsed)) {
        return [{ text: String(parsed), done: false, id: Date.now() }];
      }
      return parsed.map((c, idx) => {
        if (typeof c === 'string') return { text: cleanText(c), done: false, id: Date.now() + idx };
        if (c && typeof c === 'object') {
          return {
            text: cleanText(c.text || ''),
            done: !!c.done,
            id: c.id || (Date.now() + idx)
          };
        }
        return c;
      });
    };

    const parsedDod = parseChecklist(item.dod || item.acceptanceCriteria);

    if (!item._uuid) {
      item._uuid = item.id ? `uuid-${item.id}` : `uuid-${item.externalId || 'card'}-${Math.random().toString(36).substr(2, 9)}`;
    }

    const card = {
      id: item.externalId || `#EP-${String(item.id || '000').padStart(3, '0')}`,
      rawId: item.id,
      _uuid: item._uuid,
      type: item.priority === 'CRÍTICA' ? 'Crítica' : item.priority === 'ALTA' ? 'Alta' : item.priority === 'BAIXA' ? 'Baixa' : 'MÉDIA',
      title: cleanText(item.title || 'S/ Título'),
      project: item.targetAghu || 'Geral',
      dod: parsedDod,
      acceptanceCriteria: parsedDod,
      assignees: Array.isArray(parsedAssignees) ? parsedAssignees : [],
      productOwners: Array.isArray(parsedOwners) ? parsedOwners : [],
      complexity: item.storyPoints?.toString() || '0',
      age: ageInDays,
      isBlocked: !!item.isBlocked,
      hasExternalDependency: item.hasExternalDependency === 1,
      tags: Array.isArray(parsedTags) ? parsedTags.map(cleanText) : [],
      status: item.status || 'BACKLOG',
      _columnId: columnId,
      description: item.description,
    };
    card._laneId = getLaneId(card, laneOverrides);
    
    // Mock: Injetando Sprints
    const cleanId = String(card.id || card.rawId || '').replace(/\D/g, '');
    card.sprintId = (cleanId === '033' || cleanId === '9595') ? 'sprint-4' : null;

    return card;
  });

  const priorityWeights = { 'CRÍTICA': 4, 'ALTA': 3, 'MÉDIA': 2, 'BAIXA': 1, 'NORMAL': 1 };
  return parsedCards.sort((a, b) => {
    const pA = a.type ? a.type.toUpperCase() : 'MÉDIA';
    const pB = b.type ? b.type.toUpperCase() : 'MÉDIA';

    const weightA = priorityWeights[pA] || 1;
    const weightB = priorityWeights[pB] || 1;

    if (weightA !== weightB) {
      return weightB - weightA;
    }

    const idA = a.rawId || 0;
    const idB = b.rawId || 0;
    return idB - idA;
  });
}

export function useGovernanceState(options = {}) {
  const recordLog = typeof options === 'object' && options !== null ? options.recordLog : undefined;
  const fetchLogs = typeof options === 'object' && options !== null ? options.fetchLogs : undefined;
  const initialKanbanData = typeof options === 'object' && options !== null ? options.initialKanbanData : undefined;
  const [allCards, setAllCards] = useState([]);
  
  const [sprints, setSprints] = useState([
    { id: 'sprint-4', name: 'Sprint 04', status: 'active', startDate: '2026-07-20', endDate: '2026-08-03' },
    { id: 'sprint-5', name: 'Sprint 05', status: 'planned', startDate: '2026-08-04', endDate: '2026-08-18' }
  ]);

  const [laneOverrides, setLaneOverrides] = useState(() => {
    try {
      const saved = localStorage.getItem('hu_lane_overrides');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  const [laneFilter, setLaneFilter] = useState(null);
  const [pendingFinalization, setPendingFinalization] = useState(null);
  
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [panelMode, setPanelMode] = useState('ITEM');
  const [selectedCard, setSelectedCard] = useState(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  
  const [activeProject, setActiveProject] = useState(null);
  const [selectedCards, setSelectedCards] = useState([]);
  const [labelFilter, setLabelFilter] = useState(null);
  const [sortConfig, setSortConfig] = useState(null); // { key: 'aging', direction: 'asc' | 'desc' } | null
  const [isModule3FilterActive, setIsModule3FilterActive] = useState(false);

  const debouncedSearch = useDebounce(searchTerm, 300);

  // ── Extração Dinâmica de Tags Únicas ─────────────────────────────────────────
  const allTags = useMemo(() => {
    const tagSet = new Set();
    allCards.forEach(card => {
      if (Array.isArray(card.tags)) {
        card.tags.forEach(t => {
          if (t && typeof t === 'string' && t.trim()) {
            tagSet.add(t.trim());
          }
        });
      }
    });
    // Garantir tags padrão de módulo se não estiverem presentes no dataset
    ['Módulo 1', 'Módulo 2', 'Módulo 3', 'Governança', 'Arquitetura', 'Backend', 'UI/UX'].forEach(t => tagSet.add(t));
    return Array.from(tagSet).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [allCards]);

  // ── Métricas Executivas ──────────────────────────────────────────────────────
  const globalMetrics = useMemo(() => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    let weeklyDeliveries = 0, totalBlocked = 0, wipCount = 0, totalAge = 0, totalDod = 0;

    allCards.forEach(card => {
      const normalized = normalizeCard(card);
      const isDone = card._columnId === 'concluido';
      const isBacklog = card._columnId === 'backlog';
      if (isDone) {
        const updatedAt = card.updatedAt ? new Date(card.updatedAt) : new Date();
        if (updatedAt >= sevenDaysAgo) weeklyDeliveries++;
      } else if (!isBacklog) {
        wipCount++;
      }
      if (normalized.isBlocked) totalBlocked++;
      totalAge += normalized.age || 0;
      totalDod += normalized.acceptanceCriteria.length > 0
        ? Math.round((normalized.acceptanceCriteria.filter(c => c.done).length / normalized.acceptanceCriteria.length) * 100)
        : 0;
    });

    return {
      throughput: weeklyDeliveries,
      totalBlocked,
      wipCount,
      avgAging: allCards.length > 0 ? Math.round(totalAge / allCards.length) : 0,
      avgDod: allCards.length > 0 ? Math.round(totalDod / allCards.length) : 0,
    };
  }, [allCards]);

  const dashboardData = useMemo(() => {
    const sprint = getCurrentSprint();
    const agingData = allCards.map(card => ({
      column: card._columnId,
      age: card.age || 0,
      type: card.type,
    }));
    const throughputData = [
      { label: 'S1', evolucao: 12, correcao: 3 },
      { label: 'S2', evolucao: 15, correcao: 5 },
      { label: 'S3', evolucao: 10, correcao: 8 },
      { label: 'S4 (Atual)', evolucao: globalMetrics.throughput, correcao: globalMetrics.totalBlocked },
    ];
    const gargalos = allCards.filter(c => c.isBlocked).sort((a, b) => (b.age || 0) - (a.age || 0)).slice(0, 10);
    return { sprint, agingData, throughputData, gargalos };
  }, [allCards, globalMetrics]);

  // Persiste laneOverrides
  useEffect(() => {
    localStorage.setItem('hu_lane_overrides', JSON.stringify(laneOverrides));
  }, [laneOverrides]);

  // ── Event Bus: Escuta alterações de DOD feitas nos Cards ──
  useEffect(() => {
    const handleSyncDod = (e) => {
      const { cardId, rawId, updatedCriteria } = e.detail;
      setAllCards(prev => prev.map(c => {
        if (c.id === cardId || c.rawId === rawId) {
          return { ...c, acceptanceCriteria: updatedCriteria, dod: updatedCriteria };
        }
        return c;
      }));
    };
    window.addEventListener('sync-card-dod', handleSyncDod);
    return () => window.removeEventListener('sync-card-dod', handleSyncDod);
  }, []);

  // ── Fetch Inicial / Recarga dos Dados do Quadro ─────────────────────────────
  const fetchBoardData = useCallback(async () => {
    setIsSyncing(true);
    try {
      const res = await fetch('http://localhost:3001/items');
      if (!res.ok) throw new Error('API error');
      const workItems = await res.json();
      const parsed = parseWorkItems(workItems, laneOverrides);
      setAllCards(deduplicateCards(parsed));
    } catch (err) {
      console.error('Erro ao buscar dados:', err);
      const flatCards = [];
      if (initialKanbanData) {
        Object.values(initialKanbanData).forEach(project => {
          project.columns.forEach(col => {
            col.cards.forEach(card => {
              const normalized = normalizeCard(card);
              flatCards.push({
                ...normalized,
                _columnId: col.id,
                _laneId: getLaneId(normalized, laneOverrides),
              });
            });
          });
        });
      }
      setAllCards(flatCards);
    } finally { 
      setIsSyncing(false); 
    }
  }, [laneOverrides, initialKanbanData]);

  useEffect(() => {
    fetchBoardData();
  }, [fetchBoardData]);

  const openPanel = (mode = 'ITEM', card = null, columnId = null) => {
    setPanelMode(mode);
    setSelectedCard(card || (columnId ? { columnId } : null));
    setIsPanelOpen(true);
  };
  const closePanel = () => { setIsPanelOpen(false); setSelectedCard(null); };

  // ── Handlers (Actions) ────────────────────────────────────────────────────────
  const handlePanelSave = async (savedItem, showToast) => {
    if (savedItem) {
      const normalizedItem = normalizeCard(savedItem);

      if (normalizedItem.priority) {
        const p = normalizedItem.priority.toUpperCase();
        normalizedItem.type = p === 'CRÍTICA' ? 'Crítica' : p === 'ALTA' ? 'Alta' : p === 'BAIXA' ? 'Baixa' : 'MÉDIA';
      }

      const itemId = normalizedItem.id || normalizedItem.rawId;
      if (!itemId) return;

      setAllCards(prev => {
        const exists = prev.some(c =>
          (c.rawId && c.rawId.toString() === itemId.toString()) ||
          (c.id && c.id.toString() === itemId.toString())
        );

        if (exists) {
          return prev.map(c => {
            const isMatch = (c.rawId && c.rawId.toString() === itemId.toString()) ||
              (c.id && c.id.toString() === itemId.toString());

            if (isMatch) {
              const safeParse = (val, fallback) => {
                if (Array.isArray(val)) return val;
                if (typeof val === 'string') {
                  try { return JSON.parse(val); } catch (e) { return fallback; }
                }
                return val || fallback;
              };

              return { 
                ...c, 
                ...savedItem, 
                id: c.id, 
                rawId: c.rawId,
                acceptanceCriteria: safeParse(savedItem.acceptanceCriteria, c.acceptanceCriteria || []),
                dod: safeParse(savedItem.dod, c.dod || []),
                assignees: safeParse(savedItem.assignees || savedItem.assignee, c.assignees || []),
                productOwners: safeParse(savedItem.productOwners, c.productOwners || []),
                tags: safeParse(savedItem.tags, c.tags || [])
              };
            }
            return c;
          });
        } else {
          const targetProject = normalizedItem.targetAghu || normalizedItem.project || 'Geral';
          const laneId = targetProject === 'Comunidade AGHU' ? 'aghu' : 'dev';
          const newCard = {
            ...normalizedItem,
            _uuid: `uuid-new-${Date.now()}-${Math.random()}`,
            rawId: itemId,
            id: itemId,
            _columnId: 'backlog',
            _laneId: laneId
          };
          return [newCard, ...prev];
        }
      });
      if (showToast) showToast('Registro salvo com sucesso!');
    }
    setIsSyncing(true);
    fetch('http://localhost:3001/items').finally(() => setIsSyncing(false)).catch(() => { });
  };

  const handleApplyChatAction = async (action, showToast) => {
    if (action.type === 'ADD_CA') {
      const { targetCardId, data } = action;
      
      let updatedCardRawId = null;
      let updatedCriteriaArray = [];

      setAllCards(prev => prev.map(c => {
        const cleanCardId = c.id ? String(c.id).replace(/\D/g, '') : (c.rawId ? String(c.rawId).replace(/\D/g, '') : '');
        const targetCleanId = String(targetCardId).replace(/\D/g, '');
        const isMatch = cleanCardId && cleanCardId === targetCleanId;
        if (isMatch) {
          const currentCriteria = c.acceptanceCriteria || c.criteria || [];
          const newCriteria = (data || []).map(item => ({ 
            id: crypto.randomUUID(), 
            text: item.title || item.text || '', 
            done: item.completed || item.done || false 
          }));
          const updatedCriteria = [...currentCriteria, ...newCriteria];
          
          updatedCardRawId = c.rawId || c.id;
          updatedCriteriaArray = updatedCriteria;

          return { ...c, acceptanceCriteria: updatedCriteria, dod: updatedCriteria, criteria: updatedCriteria };
        }
        return c;
      }));

      if (updatedCardRawId) {
          try {
              const cleanId = String(updatedCardRawId).replace(/#EP-|#AG-/g, '');
              await fetch(`http://localhost:3001/items/${encodeURIComponent(cleanId)}/criteria`, {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                      acceptanceCriteria: JSON.stringify(updatedCriteriaArray),
                      dod: JSON.stringify(updatedCriteriaArray)
                  })
              });
              if(showToast) showToast(`Critérios aplicados ao card #${targetCardId}!`);
          } catch (err) {
              console.error("Erro ao salvar novos critérios:", err);
              if(showToast) showToast('Erro ao aplicar critérios no servidor.');
          }
      } else {
          if(showToast) showToast(`Card #${targetCardId} não encontrado no board.`);
      }
    }
  };

  const applyCardMove = (card, destColId, destLaneId, destIndex, extraFields = {}, showErrorToast) => {
    const destCol = DEFAULT_COLUMNS.find(c => c.id === destColId);
    const newStatus = destCol?.title || destColId.toUpperCase();

    const timestamps = {};
    if (destColId === 'ag_homologacao' && !card.ready_for_validation) {
      timestamps.ready_for_validation = new Date().toISOString();
    }
    if (destColId === 'finalizado' && !card.finished_at) {
      timestamps.finished_at = new Date().toISOString();
      if (card.createdAt) {
        const created = new Date(card.createdAt);
        const finished = new Date(timestamps.finished_at);
        const diffDays = Math.ceil((finished - created) / (1000 * 60 * 60 * 24));
        timestamps.leadTimeDays = diffDays;
      }
    }

    const updatedCard = {
      ...card,
      _columnId: destColId,
      _laneId: destLaneId || card._laneId,
      status: newStatus,
      ...timestamps,
      ...extraFields,
    };

    setAllCards(prev => {
      const sourceIndex = prev.findIndex(c => c._uuid === card._uuid);
      if (sourceIndex < 0) return prev;

      const tempCards = [...prev];
      tempCards.splice(sourceIndex, 1);

      const laneId = destLaneId || card._laneId;
      const cardsInDestCol = tempCards.filter(c => c._columnId === destColId && c._laneId === laneId);

      let targetGlobalIndex;
      if (destIndex < cardsInDestCol.length) {
        const anchorCard = cardsInDestCol[destIndex];
        targetGlobalIndex = tempCards.findIndex(c => c._uuid === anchorCard._uuid);
      } else if (cardsInDestCol.length > 0) {
        const anchorCard = cardsInDestCol[cardsInDestCol.length - 1];
        targetGlobalIndex = tempCards.findIndex(c => c._uuid === anchorCard._uuid) + 1;
      } else {
        const allColumnIds = DEFAULT_COLUMNS.map(c => c.id);
        const destColOrderIndex = allColumnIds.indexOf(destColId);
        const lastCardOfPrevCol = tempCards.slice().reverse().find(c => allColumnIds.indexOf(c._columnId) < destColOrderIndex);
        targetGlobalIndex = lastCardOfPrevCol ? tempCards.indexOf(lastCardOfPrevCol) + 1 : 0;
      }

      tempCards.splice(targetGlobalIndex, 0, updatedCard);
      return tempCards;
    });

    if (destLaneId && destLaneId !== card._laneId) {
      setLaneOverrides(prev => ({ ...prev, [card.id]: destLaneId }));
    }

    setIsSyncing(true);
    const rawId = String(updatedCard.rawId || updatedCard.id).replace(/#EP-|#AG-/g, '');
    fetch(`http://localhost:3001/items/${rawId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: newStatus,
        ...timestamps,
      }),
    })
      .then(res => {
        if (res.ok) {
          fetchBoardData();
          if (typeof fetchLogs === 'function') fetchLogs();
        }
      })
      .finally(() => setIsSyncing(false))
      .catch(e => console.error('Erro ao salvar status:', e));
  };

  const handleDragEnd = async (result, showErrorToast) => {
    const { destination, source, draggableId, type } = result;

    if (type === 'form-checklist') {
      window.dispatchEvent(new CustomEvent('reorder-checklist', { detail: result }));
      return;
    }

    if (!destination || (destination.droppableId === source.droppableId && destination.index === source.index)) {
      return;
    }

    if (source.droppableId === destination.droppableId) {
      setAllCards(prev => {
        const tempCards = [...prev];
        const [colId, laneId] = destination.droppableId.split('__');
        const normalizeStr = (s) => (s || '').toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const colNorm = normalizeStr(colId);

        const filterFn = (c) => {
          if (laneId && c._laneId !== laneId) return false;
          const itemColNorm = normalizeStr(c._columnId);
          const itemStatusNorm = normalizeStr(c.status);
          const isSplitZone = !DEFAULT_COLUMNS.find(col => col.id === colId);
          if (isSplitZone) return c._columnId === colId;
          return itemColNorm === colNorm || itemStatusNorm === colNorm;
        };

        const cardsInContext = tempCards.filter(filterFn);
        const cardToMove = prev.find(c => c._uuid === draggableId || c.id === draggableId || c.rawId === draggableId);
        if (!cardToMove) return prev;

        const globalSourceIdx = tempCards.findIndex(c => c._uuid === cardToMove._uuid);
        if (globalSourceIdx < 0) return prev;
        tempCards.splice(globalSourceIdx, 1);

        const newCardsInContext = tempCards.filter(filterFn);
        let globalTargetIdx;
        if (destination.index < newCardsInContext.length) {
          const anchorCard = newCardsInContext[destination.index];
          globalTargetIdx = tempCards.findIndex(c => c._uuid === anchorCard._uuid);
        } else if (newCardsInContext.length > 0) {
          const anchorCard = newCardsInContext[newCardsInContext.length - 1];
          globalTargetIdx = tempCards.findIndex(c => c._uuid === anchorCard._uuid) + 1;
        } else {
          globalTargetIdx = tempCards.length;
        }

        tempCards.splice(globalTargetIdx, 0, cardToMove);

        // Atribuir _orderIndex para todos os cards na coluna de destino, garantindo que o array mantenha a ordem do drop
        const updatedCardsInContext = tempCards.filter(filterFn);
        updatedCardsInContext.forEach((c, index) => {
          c._orderIndex = index;
        });

        return tempCards;
      });
      return;
    }

    const movedCard = allCards.find(c => c._uuid === draggableId || c.id === draggableId || c.rawId === draggableId || String(c.id) === String(draggableId));
    const cardIdToLog = movedCard?.externalId || movedCard?.id || draggableId;

    if (typeof recordLog === 'function') {
      recordLog(
        'MOVE_COLUMN',
        'Alex Alves', // Usuário mockado por enquanto
        cardIdToLog,
        { from: source.droppableId, to: destination.droppableId }
      );
    }

    let destColId = destination.droppableId;
    let destLaneId = null;
    if (destination.droppableId.includes('__')) {
      [destColId, destLaneId] = destination.droppableId.split('__');
    }

    let sourceColId = source.droppableId;
    if (source.droppableId.includes('__')) {
      [sourceColId] = source.droppableId.split('__');
    }

    const card = allCards.find(c => c._uuid === draggableId || c.id === draggableId || c.rawId === draggableId);
    if (!card) return;

    if (sourceColId === 'ag_sustentacao' && destColId === 'finalizado') {
      setPendingFinalization({ card, destColId, destLaneId, destIndex: destination.index });
      return;
    }

    const cardsBackup = [...allCards];
    const overridesBackup = { ...laneOverrides };

    const destCol = DEFAULT_COLUMNS.find(c => c.id === destColId);
    const newStatus = destCol?.title || destColId.toUpperCase();

    const timestamps = {};
    if (destColId === 'ag_homologacao' && !card.ready_for_validation) {
      timestamps.ready_for_validation = new Date().toISOString();
    }
    if (destColId === 'finalizado' && !card.finished_at) {
      timestamps.finished_at = new Date().toISOString();
      if (card.createdAt) {
        const created = new Date(card.createdAt);
        const finished = new Date(timestamps.finished_at);
        timestamps.leadTimeDays = Math.ceil((finished - created) / (1000 * 60 * 60 * 24));
      }
    }

    setAllCards(prev => {
      const currentCard = prev.find(c => c._uuid === card._uuid);
      if (!currentCard) return prev;

      const updatedCard = {
        ...currentCard,
        _columnId: destColId,
        _laneId: destLaneId || currentCard._laneId,
        status: newStatus,
        ...timestamps,
      };

      const sourceIndex = prev.indexOf(currentCard);
      const tempCards = [...prev];
      tempCards.splice(sourceIndex, 1);

      const laneId = destLaneId || currentCard._laneId;
      const cardsInDestCol = tempCards.filter(c => c._columnId === destColId && c._laneId === laneId);

      let targetGlobalIndex;
      if (destination.index < cardsInDestCol.length) {
        const anchorCard = cardsInDestCol[destination.index];
        targetGlobalIndex = tempCards.findIndex(c => c._uuid === anchorCard._uuid);
      } else if (cardsInDestCol.length > 0) {
        const anchorCard = cardsInDestCol[cardsInDestCol.length - 1];
        targetGlobalIndex = tempCards.findIndex(c => c._uuid === anchorCard._uuid) + 1;
      } else {
        const allColumnIds = DEFAULT_COLUMNS.map(c => c.id);
        const destColOrderIndex = allColumnIds.indexOf(destColId);
        const lastCardOfPrevCol = tempCards.slice().reverse().find(c => allColumnIds.indexOf(c._columnId) < destColOrderIndex);
        targetGlobalIndex = lastCardOfPrevCol ? tempCards.indexOf(lastCardOfPrevCol) + 1 : 0;
      }

      tempCards.splice(targetGlobalIndex, 0, updatedCard);
      
      // Atribuir _orderIndex na coluna de destino para manter a ordem manual do DND
      const updatedCardsInDestCol = tempCards.filter(c => c._columnId === destColId && c._laneId === laneId);
      updatedCardsInDestCol.forEach((c, index) => {
        c._orderIndex = index;
      });

      return deduplicateCards(tempCards);
    });

    if (destLaneId && destLaneId !== card._laneId) {
      setLaneOverrides(prev => ({ ...prev, [card.id]: destLaneId }));
    }

    try {
      setIsSyncing(true);
      const rawId = String(card.rawId || card.id).replace(/#EP-|#AG-/g, '');
      const response = await fetch(`http://localhost:3001/items/${rawId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, ...timestamps })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (response.status === 409) {
          if(showErrorToast) showErrorToast(`🚫 WIP Excedido: ${errorData.error || 'Limite de cards nesta coluna atingido.'}`);
        } else {
          console.error("Erro do servidor:", errorData);
          if(showErrorToast) showErrorToast(`Erro: ${errorData.error || 'Falha ao atualizar o card no servidor.'}`);
        }
        setAllCards(cardsBackup);
        setLaneOverrides(overridesBackup);
        return;
      }

      // ✅ Re-carrega dados do quadro e do histórico no frontend após o sucesso da API (200 OK)
      await fetchBoardData();
      if (typeof fetchLogs === 'function') {
        await fetchLogs();
      }

    } catch (err) {
      console.error('Erro de rede/conexão no Drag and Drop:', err);
      setAllCards(cardsBackup);
      setLaneOverrides(overridesBackup);
      if(showErrorToast) showErrorToast('Erro de conexão ao tentar mover o card. A ação foi desfeita.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleFeedbackConfirm = (showToast) => {
    if (!pendingFinalization) return;
    const { card } = pendingFinalization;
    setPendingFinalization(null);
    openPanel('ITEM', card);
    if(showToast) showToast('📝 Adicione o feedback antes de finalizar.');
  };

  const handleFeedbackSkip = () => {
    if (!pendingFinalization) return;
    const { card, destColId, destLaneId, destIndex } = pendingFinalization;
    setPendingFinalization(null);
    applyCardMove(card, destColId, destLaneId, destIndex);
  };

  const handleFeedbackCancel = () => {
    setPendingFinalization(null);
  };

  const handleToggleCriterion = (columnId, cardId, updatedCriteria) => {
    setAllCards(prev => prev.map(c => {
      if (c.id === cardId || c.rawId === cardId) {
        return { ...c, acceptanceCriteria: updatedCriteria, dod: updatedCriteria };
      }
      return c;
    }));
  };

  const handleAddCriterion = (columnId, cardId, updatedCriteria) => {
    setAllCards(prev => prev.map(c => {
      if (c.id === cardId || c.rawId === cardId) {
        return { ...c, acceptanceCriteria: updatedCriteria, dod: updatedCriteria };
      }
      return c;
    }));
  };

  const handleMoveCardLateral = async (cardId, sourceColumnId, direction) => {
    const card = allCards.find(c => c.id === cardId || c.rawId === cardId || c._uuid === cardId);
    if (!card) return;

    let targetIndex;
    if (direction === 'backlog') {
      targetIndex = 0;
    } else {
      const colIndex = DEFAULT_COLUMNS.findIndex(c => c.id === sourceColumnId);
      if (colIndex === -1) return;
      targetIndex = direction === 'left' ? colIndex - 1 : colIndex + 1;
    }
    if (targetIndex < 0 || targetIndex >= DEFAULT_COLUMNS.length) return;

    const destCol = DEFAULT_COLUMNS[targetIndex];
    const rawId = String(card.rawId || card.id).replace(/#EP-|#AG-/g, '');

    try {
      setIsSyncing(true);
      const response = await fetch(`http://localhost:3001/items/${rawId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: destCol.title }),
      });

      if (!response.ok) {
        throw new Error(`Erro ao persistir movimentação no servidor: status ${response.status}`);
      }

      setAllCards(prev => prev.map(c => {
        if (c.id !== cardId) return c;
        return { ...c, _columnId: destCol.id, status: destCol.title };
      }));

      // ✅ Re-carrega dados do quadro e do histórico no frontend após o sucesso da API (200 OK)
      await fetchBoardData();
      if (typeof fetchLogs === 'function') {
        await fetchLogs();
      }
    } catch (err) {
      console.error('Erro ao mover card lateralmente:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleMoveToTop = (cardId, columnId) => {
    setAllCards(prevCards => {
      const cardIndex = prevCards.findIndex(c => c.id === cardId || c.rawId === cardId || c._uuid === cardId);
      if (cardIndex === -1) return prevCards;

      const targetCard = { ...prevCards[cardIndex], _isTop: true, isPinnedToTop: true };
      const targetColumnId = columnId || targetCard._columnId;

      // Imutabilidade: Remove o card do seu índice atual na matriz
      const remainingCards = prevCards.filter((_, idx) => idx !== cardIndex);

      // Encontra a primeira ocorrência de um card pertencente à mesma coluna
      const firstInColIndex = remainingCards.findIndex(c => c._columnId === targetColumnId || c.status === targetColumnId);

      if (firstInColIndex === -1) {
        // Se não houver outros cartões na mesma coluna, insere no topo do array
        return [targetCard, ...remainingCards];
      }

      // Insere o card no topo da coluna imutavelmente [targetCard, ...columnItems]
      return [
        ...remainingCards.slice(0, firstInColIndex),
        targetCard,
        ...remainingCards.slice(firstInColIndex)
      ];
    });
  };

  const handleArchiveCard = (card, showToast) => {
    const updatedDod = Array.isArray(card.dod) ? card.dod.map(item => ({ ...item, done: true })) : [];
    setAllCards(prev => prev.map(c => {
      if (c.id !== card.id) return c;
      return { ...c, _columnId: 'concluido', status: 'CONCLUÍDO', dod: updatedDod, acceptanceCriteria: updatedDod, finished_at: new Date().toISOString() };
    }));
    const rawId = String(card.rawId || card.id).replace('#EP-', '').replace('#AG-', '');
    setIsSyncing(true);
    fetch(`http://localhost:3001/items/${encodeURIComponent(rawId)}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'CONCLUÍDO' }),
    }).finally(() => setIsSyncing(false)).catch(console.error);
    if(showToast) showToast(`Item ${card.id} concluído com sucesso!`);
  };

  const handleDeleteCard = (card, showToast) => {
    setAllCards(prev => prev.filter(c => c._uuid !== card._uuid));
    const rawId = card.rawId || card.id;
    setIsSyncing(true);
    fetch(`http://localhost:3001/items/${encodeURIComponent(rawId)}`, {
      method: 'DELETE'
    }).finally(() => setIsSyncing(false)).catch(console.error);
    if(showToast) showToast(`Item ${card.id} excluído com sucesso!`);
  };

  const handleToggleCardSelection = (cardId) => {
    setSelectedCards(prev =>
      prev.includes(cardId) ? prev.filter(id => id !== cardId) : [...prev, cardId]
    );
  };

  const handleClearSelection = () => setSelectedCards([]);

  const handleBulkDelete = async (showToast) => {
    if (!window.confirm(`Tem certeza que deseja excluir permanentemente ${selectedCards.length} itens? Esta ação não pode ser desfeita.`)) return;
    setIsSyncing(true);
    for (const cardId of selectedCards) {
      const card = allCards.find(c => c.id === cardId);
      if (card) {
        const rawId = card.rawId || card.id;
        await fetch(`http://localhost:3001/items/${encodeURIComponent(rawId)}`, { method: 'DELETE' }).catch(console.error);
      }
    }
    setAllCards(prev => prev.filter(c => !selectedCards.includes(c.id)));
    setSelectedCards([]);
    setIsSyncing(false);
    if(showToast) showToast(`${selectedCards.length} itens excluídos com sucesso!`);
  };

  const handleBulkArchive = async (showToast) => {
    setIsSyncing(true);
    const updatedCards = [];
    for (const cardId of selectedCards) {
      const card = allCards.find(c => c.id === cardId);
      if (card) {
        const rawId = String(card.rawId || card.id).replace('#EP-', '').replace('#AG-', '');
        await fetch(`http://localhost:3001/items/${encodeURIComponent(rawId)}/status`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'CONCLUÍDO' }),
        }).catch(console.error);

        const updatedDod = Array.isArray(card.dod) ? card.dod.map(item => ({ ...item, done: true })) : [];
        updatedCards.push({
          ...card,
          _columnId: 'concluido',
          status: 'CONCLUÍDO',
          dod: updatedDod,
          acceptanceCriteria: updatedDod,
          finished_at: new Date().toISOString()
        });
      }
    }
    setAllCards(prev => prev.map(c => {
      const updated = updatedCards.find(uc => uc.id === c.id);
      return updated ? updated : c;
    }));
    setSelectedCards([]);
    setIsSyncing(false);
    if(showToast) showToast(`${updatedCards.length} itens arquivados com sucesso!`);
  };

  // ── Derived/Filtered Cards ────────────────────────────────────────────────────
  const filteredCards = useMemo(() => {
    let result = allCards;

    // Quick Filter Executivo: Módulo 3
    if (isModule3FilterActive) {
      result = result.filter(card => {
        if (!card) return false;
        const normalize = (str) => typeof str === 'string'
          ? str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim()
          : '';

        const moduleProp = normalize(card.moduleEap || card.eapModule || card.module || card.module_eap || '');
        if (moduleProp.includes('modulo 3') || moduleProp.includes('modulo3') || moduleProp === 'm3') {
          return true;
        }

        if (Array.isArray(card.tags)) {
          const hasTag = card.tags.some(t => {
            const normTag = normalize(t);
            return normTag.includes('modulo 3') || normTag.includes('orcamento') || normTag.includes('planilha');
          });
          if (hasTag) return true;
        }

        const titleNorm = normalize(card.title || '');
        const projNorm = normalize(card.project || card.targetAghu || '');

        if (titleNorm.includes('modulo 3') || titleNorm.includes('orcamento') || titleNorm.includes('planilha') || titleNorm.includes('transferencia orcamentaria')) {
          return true;
        }
        if (projNorm.includes('modulo 3')) {
          return true;
        }

        return false;
      });
    }

    if (debouncedSearch) {
      const term = debouncedSearch.toLowerCase();
      result = result.filter(card =>
        (card.title && card.title.toLowerCase().includes(term)) ||
        (card.id && card.id.toString().toLowerCase().includes(term)) ||
        (card.project && card.project.toLowerCase().includes(term)) ||
        (card.tags && card.tags.some(t => t && typeof t === 'string' && t.toLowerCase().includes(term))) ||
        (card.assignees && card.assignees.some(a => a && typeof a === 'string' && a.toLowerCase().includes(term))) ||
        (card.productOwners && card.productOwners.some(po => po && typeof po === 'string' && po.toLowerCase().includes(term))) ||
        (card.description && card.description.toLowerCase().includes(term)) ||
        (card.status && card.status.toLowerCase().includes(term)) ||
        (card.type && card.type.toLowerCase().includes(term)) ||
        (card.complexity && card.complexity.toString().toLowerCase().includes(term)) ||
        (card.dod && card.dod.some(d => d && d.text && typeof d.text === 'string' && d.text.toLowerCase().includes(term))) ||
        (card.acceptanceCriteria && card.acceptanceCriteria.some(ac => ac && ac.text && typeof ac.text === 'string' && ac.text.toLowerCase().includes(term)))
      );
    }
    if (labelFilter) {
      const filterArray = Array.isArray(labelFilter) ? labelFilter : [labelFilter];
      if (filterArray.length > 0) {
        result = result.filter(card => {
          if (!card) return false;
          return filterArray.some(fTag => {
            const normFilter = (fTag || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
            if (!normFilter) return false;

            const hasTag = Array.isArray(card.tags) && card.tags.some(t => {
              const normT = (t || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
              return normT === normFilter || normT.includes(normFilter) || normFilter.includes(normT);
            });
            if (hasTag) return true;

            const moduleProp = (card.moduleEap || card.eapModule || card.module || card.module_eap || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
            if (moduleProp && (moduleProp === normFilter || moduleProp.includes(normFilter) || normFilter.includes(moduleProp))) {
              return true;
            }

            const titleNorm = (card.title || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
            return titleNorm.includes(normFilter);
          });
        });
      }
    }
    if (activeProject && activeProject !== 'Portfólio') {
      const activeProjNorm = activeProject.trim().toLowerCase();
      if (activeProjNorm === 'comunidade aghu' || activeProjNorm === 'aghu') {
        result = result.filter(card => {
          const cardProjNorm = (card.project || '').trim().toLowerCase();
          return cardProjNorm === 'comunidade aghu' ||
            cardProjNorm === 'aghu' ||
            (card.tags && card.tags.some(t => t.trim().toLowerCase() === 'aghu'));
        });
      } else {
        result = result.filter(card => {
          const cardProjNorm = (card.project || '').trim().toLowerCase();
          const matchesProject = cardProjNorm.includes(activeProjNorm) || activeProjNorm.includes(cardProjNorm);
          const matchesTags = card.tags && card.tags.some(t => {
            const tNorm = t.trim().toLowerCase();
            return tNorm.includes(activeProjNorm) || activeProjNorm.includes(tNorm);
          });
          return matchesProject || matchesTags;
        });
      }
    }
    return result;
  }, [allCards, debouncedSearch, labelFilter, activeProject, isModule3FilterActive]);

  const sortedCards = useMemo(() => {
    if (!sortConfig || !sortConfig.key) return filteredCards;

    return [...filteredCards].sort((a, b) => {
      if (sortConfig.key === 'aging') {
        const getAgeInDays = (card) => {
          if (!card) return 0;
          if (typeof card.age === 'number' && !isNaN(card.age)) return card.age;
          const rawDate = card.createdAt || card.created_at || card.date;
          if (!rawDate) return 0;
          const d = new Date(rawDate);
          return isNaN(d.getTime()) ? 0 : Math.max(0, Math.floor((new Date() - d) / (1000 * 60 * 60 * 24)));
        };

        const ageA = getAgeInDays(a);
        const ageB = getAgeInDays(b);

        if (sortConfig.direction === 'asc') {
          // Mais Antigos Primeiro (Aging Alto)
          return ageB - ageA;
        } else if (sortConfig.direction === 'desc') {
          // Mais Recentes Primeiro (Aging Baixo)
          return ageA - ageB;
        }
      }
      return 0;
    });
  }, [filteredCards, sortConfig]);

  let displayCards = sortedCards;
  if (activeProject) {
    const activeProjNorm = activeProject.trim().toLowerCase();
    displayCards = sortedCards.filter(card => {
      const cardProjNorm = (card.project || '').trim().toLowerCase();
      return cardProjNorm.includes(activeProjNorm) || activeProjNorm.includes(cardProjNorm);
    });
  }

  const backlogColDef = DEFAULT_COLUMNS.find(c => c.id === 'backlog') || { id: 'backlog', title: 'BACKLOG', limit: 10 };
  const sourceCards = activeProject ? displayCards : sortedCards;
  const backlogCards = sourceCards.filter(c => c._columnId === 'backlog' && (!laneFilter || c._laneId === laneFilter));
  const backlogColumnData = {
    ...backlogColDef,
    title: 'BACKLOG',
    cards: Array.isArray(backlogCards) ? backlogCards : []
  };

  return {
    allCards,
    sprints,
    laneOverrides,
    laneFilter,
    setLaneFilter,
    pendingFinalization,
    isPanelOpen,
    panelMode,
    selectedCard,
    searchTerm,
    setSearchTerm,
    isSyncing,
    setIsSyncing,
    activeProject,
    setActiveProject,
    selectedCards,
    labelFilter,
    setLabelFilter,
    sortConfig,
    setSortConfig,
    allTags,
    isModule3FilterActive,
    setIsModule3FilterActive,
    globalMetrics,
    dashboardData,
    filteredCards: sortedCards,
    displayCards,
    backlogColumnData,
    fetchBoardData,
    openPanel,
    closePanel,
    handlePanelSave,
    handleApplyChatAction,
    applyCardMove,
    handleDragEnd,
    handleFeedbackConfirm,
    handleFeedbackSkip,
    handleFeedbackCancel,
    handleToggleCriterion,
    handleAddCriterion,
    handleMoveCardLateral,
    handleMoveToTop,
    handleArchiveCard,
    handleDeleteCard,
    handleToggleCardSelection,
    handleClearSelection,
    handleBulkDelete,
    handleBulkArchive
  };
}
