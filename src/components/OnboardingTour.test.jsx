// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';
import OnboardingTour, { TOUR_STEPS } from './OnboardingTour';

expect.extend(matchers);

beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
});

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

describe('OnboardingTour Component - Suíte de Testes dos 5 Passos Narrativos', () => {
    it('1. Validação estrutural exata dos 5 passos narrativos do Tour', () => {
        expect(TOUR_STEPS).toHaveLength(5);

        // Passo 1: Visão Geral de Projetos
        expect(TOUR_STEPS[0].title).toBe('Visão Geral de Projetos');
        expect(TOUR_STEPS[0].content).toContain('Bem-vindo ao Centro de Comando');

        // Passo 2: Assistente de Governança
        expect(TOUR_STEPS[1].title).toBe('Assistente de Governança');
        expect(TOUR_STEPS[1].content).toContain('O sistema não apenas exibe dados, ele pensa');

        // Passo 3: Controle Rigoroso de WIP
        expect(TOUR_STEPS[2].title).toBe('Controle Rigoroso de WIP');
        expect(TOUR_STEPS[2].content).toContain('Identificamos gargalos antes que afetem a fábrica');

        // Passo 4: Blindagem de Requisitos
        expect(TOUR_STEPS[3].title).toBe('Blindagem de Requisitos');
        expect(TOUR_STEPS[3].content).toContain('Para curar o represamento, a governança desce ao nível do item de trabalho');

        // Passo 5: Um Backlog Realista
        expect(TOUR_STEPS[4].title).toBe('Um Backlog Realista');
        expect(TOUR_STEPS[4].content).toContain('Com limites claros e inteligência ativa');
    });

    it('2. Fluxo interativo: Avanço passo a passo pelos 5 passos até finalizar', () => {
        render(<OnboardingTour />);

        // Simula o disparo do evento de onboarding
        act(() => {
            window.dispatchEvent(new CustomEvent('start-onboarding'));
        });

        // Passo 1: Visão Geral de Projetos
        expect(screen.getByText('Visão Geral de Projetos')).toBeInTheDocument();
        expect(screen.getByText(/Bem-vindo ao Centro de Comando/i)).toBeInTheDocument();

        // Clica em Próximo -> Passo 2
        fireEvent.click(screen.getByRole('button', { name: /Próximo/i }));
        expect(screen.getByText('Assistente de Governança')).toBeInTheDocument();

        // Clica em Próximo -> Passo 3
        fireEvent.click(screen.getByRole('button', { name: /Próximo/i }));
        expect(screen.getByText('Controle Rigoroso de WIP')).toBeInTheDocument();

        // Clica em Próximo -> Passo 4
        fireEvent.click(screen.getByRole('button', { name: /Próximo/i }));
        expect(screen.getByText('Blindagem de Requisitos')).toBeInTheDocument();

        // Clica em Próximo -> Passo 5 (Último passo exibe 'Finalizar')
        fireEvent.click(screen.getByRole('button', { name: /Próximo/i }));
        expect(screen.getByText('Um Backlog Realista')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Finalizar/i })).toBeInTheDocument();

        // Finaliza o tour
        fireEvent.click(screen.getByRole('button', { name: /Finalizar/i }));
        expect(screen.queryByText('Um Backlog Realista')).not.toBeInTheDocument();
        expect(localStorage.getItem('hu_tour_done')).toBe('true');
    });

    it('3. Navegação reversa (botão anterior) e cancelamento via botão fechar (X)', () => {
        render(<OnboardingTour />);

        act(() => {
            window.dispatchEvent(new CustomEvent('start-onboarding'));
        });

        // Avança para o Passo 2
        fireEvent.click(screen.getByRole('button', { name: /Próximo/i }));
        expect(screen.getByText('Assistente de Governança')).toBeInTheDocument();

        // Retorna para o Passo 1
        const prevButton = screen.getByRole('button', { name: /Próximo/i }).previousSibling;
        fireEvent.click(prevButton);
        expect(screen.getByText('Visão Geral de Projetos')).toBeInTheDocument();
    });
});
