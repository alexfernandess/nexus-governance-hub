import { describe, it, expect } from 'vitest';
import { sortCards, getCardPriorityWeight, getCardAging } from './useCardSorter';

describe('useCardSorter / sortCards Utility', () => {
  it('should correctly determine priority weights', () => {
    expect(getCardPriorityWeight({ priority: 'Crítica' })).toBe(1);
    expect(getCardPriorityWeight({ priority: 'Alta' })).toBe(2);
    expect(getCardPriorityWeight({ priority: 'Média' })).toBe(3);
    expect(getCardPriorityWeight({ priority: 'Baixa' })).toBe(4);
    expect(getCardPriorityWeight({ type: 'CRÍTICA' })).toBe(1);
    expect(getCardPriorityWeight({ color: 'amber' })).toBe(2);
  });

  it('should sort cards by Priority (Factor 1) from Critical (1) to Low (4)', () => {
    const cards = [
      { id: '1', priority: 'Baixa', age: 10 },
      { id: '2', priority: 'Crítica', age: 2 },
      { id: '3', priority: 'Média', age: 5 },
      { id: '4', priority: 'Alta', age: 1 }
    ];

    const sorted = sortCards(cards);
    expect(sorted.map(c => c.id)).toEqual(['2', '4', '3', '1']);
  });

  it('should break ties by Aging (Factor 2) in descending order (higher aging first)', () => {
    const cards = [
      { id: '1', priority: 'Alta', age: 3 },
      { id: '2', priority: 'Alta', age: 15 },
      { id: '3', priority: 'Alta', age: 7 },
      { id: '4', priority: 'Crítica', age: 2 }
    ];

    const sorted = sortCards(cards);
    // Critical (2) first, then Alta sorted by age descending (15 -> 7 -> 3)
    expect(sorted.map(c => c.id)).toEqual(['4', '2', '3', '1']);
  });

  it('should handle missing age or empty arrays safely without mutating original array', () => {
    const cards = [
      { id: '1', priority: 'Média' },
      { id: '2', priority: 'Crítica', age: 5 }
    ];
    const originalCopy = [...cards];

    const sorted = sortCards(cards);
    expect(sorted.map(c => c.id)).toEqual(['2', '1']);
    expect(cards).toEqual(originalCopy); // immutability test
  });
});
