import { useState, useCallback, useEffect } from 'react';

/**
 * Custom Hook para gerenciar a Trilha de Auditoria (Audit Trail) do painel Kanban.
 * Refatorado para integrar com o backend Node.js e banco SQLite (workitemHistory).
 */
export const useAuditTrail = () => {
  const [logs, setLogs] = useState([]);

  const fetchLogs = useCallback(async () => {
    if (typeof fetch !== 'function') return;
    try {
      const res = await fetch('http://localhost:3001/api/workitemHistory');
      if (res && res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          const formattedLogs = data.map(log => ({
            id: log.id,
            action: log.action,
            entityId: log.cardId,
            user: log.user,
            timestamp: log.timestamp,
            details: {
              from: log.previousState,
              to: log.newState,
              action: log.newState // fallback para UPDATE_TEXT/DOD
            }
          }));
          setLogs(formattedLogs);
        }
      }
    } catch (err) {
      console.error("Erro ao carregar histórico:", err);
    }
  }, []);

  // Carrega o histórico persistido do backend SQLite no primeiro render
  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);


  const recordLog = useCallback((action, user, entityId, details) => {
    const newLog = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      user: user || 'Alex Alves', // Padronizado com o seu perfil
      entityId: entityId ? String(entityId) : '',
      action,
      details
    };

    // 1. Atualização Otimista da UI local
    setLogs(prevLogs => [newLog, ...prevLogs]);

    // 2. Persistência remota assíncrona no SQLite (Backend Node)
    if (typeof fetch === 'function') {
      fetch('http://localhost:3001/api/workitemHistory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLog)
      }).catch(err => {
        console.error('[Motor de Governança] Falha ao salvar no SQLite:', err);
      });
    }
  }, []);

  const fetchLogsForCard = useCallback(async (cardId) => {
    if (!cardId || typeof fetch !== 'function') return [];
    try {
      const cleanId = String(cardId).replace(/#EP-|#AG-/g, '');
      // Atualizado para a API de busca específica de um card
      const res = await fetch(`http://localhost:3001/api/workitemHistory/${encodeURIComponent(cleanId)}`);
      if (res && res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn('Erro ao carregar logs do card no servidor:', err);
    }
    return getLogsForCard(cardId); // Fallback para o estado local
  }, [logs]);

  const getLogsForCard = useCallback((cardId) => {
    if (!cardId) return [];
    return logs.filter(log =>
      log.entityId === cardId ||
      (log.entityId && cardId && String(log.entityId).replace(/\D/g, '') === String(cardId).replace(/\D/g, ''))
    );
  }, [logs]);

  const getLatestLogForCard = useCallback((cardId) => {
    const cardLogs = getLogsForCard(cardId);
    return cardLogs.length > 0 ? cardLogs[0] : null;
  }, [getLogsForCard]);

  return {
    logs,
    recordLog,
    getLogsForCard,
    getLatestLogForCard,
    fetchLogsForCard,
    fetchLogs
  };

};

export default useAuditTrail;