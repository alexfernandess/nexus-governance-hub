/**
 * @file useCardSorter.js
 * @description Hook customizado e função utilitária para ordenação de cartões Kanban.
 * Aplica ordenação multinível baseada na Semântica de Cores (Prioridade de Negócio)
 * e desempate por Aging ("Antigravity" - dias parados no quadro).
 */

import { useMemo } from 'react';

/**
 * Mapeamento de Pesos Semânticos de Prioridade / Cor (Fator 1)
 * Menor peso indica maior criticidade (flutua para o topo).
 * 🔴 Crítica = 1
 * 🟠 Alta    = 2
 * 🟡/🔵 Média = 3
 * 🟢 Baixa   = 4
 */
export const PRIORITY_WEIGHTS = Object.freeze({
  // Peso 1: 🔴 Crítica
  'CRÍTICA': 1,
  'CRITICA': 1,
  'CRITICAL': 1,
  'BUG': 1,
  'ROSE': 1,
  'RED': 1,

  // Peso 2: 🟠 Alta
  'ALTA': 2,
  'HIGH': 2,
  'ORANGE': 2,
  'AMBER': 2,

  // Peso 3: 🟡 / 🔵 Média (Normal)
  'MÉDIA': 3,
  'MEDIA': 3,
  'MEDIUM': 3,
  'NORMAL': 3,
  'YELLOW': 3,
  'BLUE': 3,

  // Peso 4: 🟢 Baixa
  'BAIXA': 4,
  'LOW': 4,
  'GREEN': 4,
  'EMERALD': 4,
});

/**
 * Obtém o peso numérico da prioridade de um cartão.
 * @param {Object} card 
 * @returns {number} Peso de 1 a 4 (padrão: 3 - Média)
 */
export function getCardPriorityWeight(card) {
  if (!card) return 3;

  // Busca em campos comuns de prioridade, tipo ou cor semântica
  const rawPriority = card.priority || card.type || card.color || card.colorSemantic || card.badgeColor || '';
  const normalizedKey = String(rawPriority).trim().toUpperCase();

  return PRIORITY_WEIGHTS[normalizedKey] ?? 3;
}

/**
 * Extrai a quantidade de dias de Aging de um cartão.
 * @param {Object} card 
 * @returns {number} Dias parados no quadro (0 por padrão)
 */
export function getCardAging(card) {
  if (!card) return 0;

  // 1. Caso haja um campo explícito de aging / idade em dias
  if (typeof card.age === 'number' && !isNaN(card.age)) return card.age;
  if (typeof card.aging === 'number' && !isNaN(card.aging)) return card.aging;
  if (typeof card.daysInBoard === 'number' && !isNaN(card.daysInBoard)) return card.daysInBoard;

  // 2. Cálculo dinâmico a partir de data de criação se disponível
  const dateStr = card.createdAt || card.created_at || card.date;
  if (dateStr) {
    const createdTime = new Date(dateStr).getTime();
    if (!isNaN(createdTime)) {
      const now = Date.now();
      const diffDays = Math.floor((now - createdTime) / (1000 * 60 * 60 * 24));
      return diffDays >= 0 ? diffDays : 0;
    }
  }

  return 0;
}

/**
 * Função utilitária pura (sem efeitos colaterais) para ordenar o array de cartões.
 * Não altera a array original (imutabilidade).
 * 
 * Critérios de Ordenação:
 * 1º - Fator 1: Prioridade Semântica (🔴 1 -> 🟠 2 -> 🟡/🔵 3 -> 🟢 4)
 * 2º - Fator 2: Desempate por Aging em dias (Maior número de dias parados no topo)
 * 
 * @param {Array<Object>} cards Array de cartões a ser ordenado
 * @returns {Array<Object>} Novo array ordenado
 */
export function sortCards(cards) {
  if (!Array.isArray(cards) || cards.length === 0) {
    return [];
  }

  return [...cards].sort((cardA, cardB) => {
    // 0. Fator 0: Card movido manualmente para o topo (Mover para o Topo)
    if (cardA._isTop || cardA.isPinnedToTop) return -1;
    if (cardB._isTop || cardB.isPinnedToTop) return 1;

    // 0.1 Fator 0.1: Ordenação Manual explícita (Drag and Drop / _orderIndex)
    if (typeof cardA._orderIndex === 'number' && typeof cardB._orderIndex === 'number') {
      return cardA._orderIndex - cardB._orderIndex;
    }
    // Se apenas um deles foi arrastado manualmente, ele ganha prioridade relativa à ordenação original? 
    // É mais seguro apenas comparar os que possuem _orderIndex e deixar os demais caírem para a ordenação semântica,
    // mas se um tem _orderIndex e o outro não, o manual deve ter preferência? 
    // Geralmente num drop na mesma coluna, TODOS ganham _orderIndex pela nossa lógica no handleDragEnd.

    // 1. Fator 1: Comparação por Peso de Prioridade (Ordem Crescente de Peso: 1 -> 4)
    const weightA = getCardPriorityWeight(cardA);
    const weightB = getCardPriorityWeight(cardB);

    if (weightA !== weightB) {
      return weightA - weightB;
    }

    // 2. Fator 2: Desempate por Aging em Dias (Ordem Decrescente: maior aging no topo)
    const agingA = getCardAging(cardA);
    const agingB = getCardAging(cardB);

    if (agingB !== agingA) {
      return agingB - agingA;
    }

    // 3. Critério de Estabilidade Secundário (ID / Ordem de inserção)
    const idA = String(cardA.id || cardA._uuid || '');
    const idB = String(cardB.id || cardB._uuid || '');
    return idA.localeCompare(idB);
  });
}

/**
 * Custom Hook React que memoiza o resultado da ordenação dos cartões.
 * Evita reprocessamentos desnecessários durante re-renderizações da UI.
 * 
 * @param {Array<Object>} cards Array de cartões a ser ordenado
 * @returns {Array<Object>} Array de cartões ordenado e memoizado
 * 
 * @example
 * const sortedCards = useCardSorter(column.cards);
 * return sortedCards.map(card => <KanbanCard key={card.id} card={card} />);
 */
export function useCardSorter(cards) {
  return useMemo(() => sortCards(cards), [cards]);
}

export default useCardSorter;
