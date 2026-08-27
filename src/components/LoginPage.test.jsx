// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';
import LoginPage from './LoginPage';

expect.extend(matchers);

beforeEach(() => {
    vi.useFakeTimers();
});

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

describe('LoginPage Component - Suíte de Testes de Rebranding e Autenticação', () => {
    it('1. Validação visual e textual das siglas governamentais oficiais (CG-SIC / GESI / DTISD)', () => {
        render(<LoginPage onLogin={vi.fn()} />);

        // Badge superior oficial
        expect(screen.getByText('CG-SIC / GESI / DTISD')).toBeInTheDocument();

        // Título institucional do Portal
        expect(screen.getByText('HU-BRASIL')).toBeInTheDocument();
        expect(screen.getByText('PORTAL')).toBeInTheDocument();
        expect(screen.getByText('Gestão de Portfólio Hospitalar')).toBeInTheDocument();

        // Rodapé com nova hierarquia institucional
        expect(screen.getByText('GESI / DTISD')).toBeInTheDocument();
        expect(screen.getByText('HU-BRASIL SEDE')).toBeInTheDocument();
        expect(screen.getByText('AMBIENTE SEGURO')).toBeInTheDocument();
    });

    it('2. Autenticação via Acesso Corporativo (SIG) disparando callback onLogin', () => {
        const onLoginMock = vi.fn();
        render(<LoginPage onLogin={onLoginMock} />);

        const sigButton = screen.getByRole('button', { name: /Acesso Corporativo \(SIG\)/i });
        fireEvent.click(sigButton);

        act(() => {
            vi.advanceTimersByTime(1600);
        });

        expect(onLoginMock).toHaveBeenCalledTimes(1);
    });

    it('3. Autenticação via gov.br exibindo estado de loading e disparando callback', () => {
        const onLoginMock = vi.fn();
        render(<LoginPage onLogin={onLoginMock} />);

        const govButton = screen.getByRole('button', { name: /Entrar com gov.br/i });
        fireEvent.click(govButton);

        // Estado intermediário de loading
        expect(screen.getByText('Autenticando...')).toBeInTheDocument();

        act(() => {
            vi.advanceTimersByTime(1600);
        });

        expect(onLoginMock).toHaveBeenCalledTimes(1);
    });
});
