// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';
import KanbanBoard from './KanbanBoard';

expect.extend(matchers);

describe('KanbanBoard - Gestão de Colunas e Soft Delete', () => {
    beforeEach(() => {
        window.localStorage.clear();
        vi.restoreAllMocks();
    });

    afterEach(() => {
        cleanup();
    });

    const mockCards = [
        {
            id: 'CARD-1',
            title: 'Card em Testes',
            status: 'EM_TESTES',
            _columnId: 'em_testes',
            _laneId: 'sustentacao'
        },
        {
            id: 'CARD-2',
            title: 'Card em To Do',
            status: 'TO DO',
            _columnId: 'todo',
            _laneId: 'sustentacao'
        }
    ];

    it('1. Deve renderizar as 5 colunas base obrigatórias e permitir adicionar uma coluna customizada com flag is_active: true', () => {
        render(
            <KanbanBoard
                allCards={mockCards}
                viewMode="swimlane"
            />
        );

        // Verifica as colunas base no header
        expect(screen.getByText('TO DO')).toBeInTheDocument();
        expect(screen.getByText('EM ANÁLISE')).toBeInTheDocument();
        expect(screen.getByText('EM DESENVOLVIMENTO')).toBeInTheDocument();
        expect(screen.getByText('EM HOMOLOGAÇÃO')).toBeInTheDocument();
        expect(screen.getByText('CONCLUÍDO')).toBeInTheDocument();

        // Abre prompt de nova coluna
        const newColBtn = screen.getByTitle(/Adicionar Novo Estado ao Workflow/i);
        fireEvent.click(newColBtn);

        const input = screen.getByPlaceholderText('Nome da Coluna...');
        fireEvent.change(input, { target: { value: 'Homologação Externa' } });
        
        const okBtn = screen.getByRole('button', { name: /OK/i });
        fireEvent.click(okBtn);

        // Coluna customizada criada
        expect(screen.getByText('HOMOLOGAÇÃO EXTERNA')).toBeInTheDocument();

        const stored = JSON.parse(localStorage.getItem('hu_custom_columns'));
        expect(stored).toHaveLength(1);
        expect(stored[0].is_active).toBe(true);
        expect(stored[0].title).toBe('HOMOLOGAÇÃO EXTERNA');
    });

    it('2. Restrição de Segurança: Bloqueia a desativação de uma coluna com cards ativos e exibe alerta impeditivo', () => {
        // Mock de coluna customizada previamente salva
        localStorage.setItem('hu_custom_columns', JSON.stringify([
            { id: 'em_testes', title: 'EM TESTES', isCustom: true, is_active: true, isActive: true }
        ]));

        const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {});

        render(
            <KanbanBoard
                allCards={mockCards}
                viewMode="swimlane"
            />
        );

        expect(screen.getByText('EM TESTES')).toBeInTheDocument();

        // Clica no botão de desativar da coluna customizada
        const deactivateBtn = screen.getByLabelText(/Desativar coluna EM TESTES/i);
        fireEvent.click(deactivateBtn);

        // Deve disparar o alerta impeditivo informando a contagem de itens
        expect(alertMock).toHaveBeenCalledWith('Não é possível desativar esta coluna pois ela contém 1 itens ativos. Mova-os antes de desativar.');

        // A coluna deve continuar ativa no localStorage
        const stored = JSON.parse(localStorage.getItem('hu_custom_columns'));
        expect(stored[0].is_active).toBe(true);
    });

    it('3. Desativação Lógica (Soft Delete): Desativa com sucesso coluna vazia aplicando is_active: false e ocultando do fluxo ativo', () => {
        // Coluna customizada vazia
        localStorage.setItem('hu_custom_columns', JSON.stringify([
            { id: 'homolog_externa', title: 'HOMOLOGAÇÃO EXTERNA', isCustom: true, is_active: true, isActive: true }
        ]));

        vi.spyOn(window, 'confirm').mockReturnValue(true);

        const { rerender } = render(
            <KanbanBoard
                allCards={mockCards} // Não contém cards em 'homolog_externa'
                viewMode="swimlane"
            />
        );

        expect(screen.getByText('HOMOLOGAÇÃO EXTERNA')).toBeInTheDocument();

        const deactivateBtn = screen.getByLabelText(/Desativar coluna HOMOLOGAÇÃO EXTERNA/i);
        fireEvent.click(deactivateBtn);

        // Verifica que no localStorage a coluna foi marcada como is_active: false (soft delete)
        const stored = JSON.parse(localStorage.getItem('hu_custom_columns'));
        expect(stored[0].is_active).toBe(false);
        expect(stored[0].status).toBe('Inativo');

        // A coluna não deve mais aparecer no fluxo ativo do Kanban
        expect(screen.queryByText('HOMOLOGAÇÃO EXTERNA')).not.toBeInTheDocument();
    });
});
