import { describe, it, expect } from 'vitest';
import { reorderList, moveBetweenLists } from '../src/utils/dndUtils';

describe('Motor de Drag and Drop (State Machine)', () => {

    const mockColumn = [
        { id: '1', title: 'Task A' },
        { id: '2', title: 'Task B' },
        { id: '3', title: 'Task C' }
    ];

    it('Deve reordenar um item na mesma coluna (do topo para a base)', () => {
        // When: Movemos a Task A (index 0) para a posição da Task C (index 2)
        const result = reorderList(mockColumn, 0, 2);

        // Then:
        expect(result.length).toBe(3);
        expect(result[0].id).toBe('2'); // Task B sobe
        expect(result[1].id).toBe('3'); // Task C sobe
        expect(result[2].id).toBe('1'); // Task A vai para o fim
    });

    it('Deve transferir um card entre colunas e atualizar seu status', () => {
        const sourceCol = [
            { id: '1', title: 'Task A', status: 'TODO' },
            { id: '2', title: 'Task B', status: 'TODO' }
        ];
        const destCol = [
            { id: '3', title: 'Task C', status: 'DOING' }
        ];

        const dropSource = { droppableId: 'TODO', index: 0 };
        const dropDest = { droppableId: 'DOING', index: 1 };

        // When: Movemos a Task A da origem (index 0) para o destino (index 1)
        const result = moveBetweenLists(sourceCol, destCol, dropSource, dropDest);

        // Then: Origem perde o item
        expect(result.newSourceList.length).toBe(1);
        expect(result.newSourceList[0].id).toBe('2');

        // Then: Destino ganha o item na posição correta (index 1)
        expect(result.newDestinationList.length).toBe(2);
        expect(result.newDestinationList[0].id).toBe('3');
        expect(result.newDestinationList[1].id).toBe('1'); // Item movido

        // Then: O status do item foi atualizado
        expect(result.movedItem.status).toBe('DOING');
    });

    it('Não deve mutar o array original (Princípio de Imutabilidade)', () => {
        const originalList = [{ id: '1' }, { id: '2' }];

        reorderList(originalList, 0, 1);

        expect(originalList[0].id).toBe('1'); // Garante que a referência original não foi corrompida
    });
});