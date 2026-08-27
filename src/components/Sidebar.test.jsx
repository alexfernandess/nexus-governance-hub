// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';
import Sidebar from './Sidebar';

expect.extend(matchers);

afterEach(() => {
    cleanup();
});

describe('Sidebar Component - Suíte de Testes Unitários e de Integração', () => {
    const mockProjects = [
        { 
            id: 1, 
            nome: "AGHU - Módulo de Inventário", 
            sigla: "AGHU-INV", 
            categoria: "Projetos", 
            acao: "20W4 - Ações de Apoio", 
            po: "Claudia (GP)", 
            wip: 43, 
            status: "Ativo",
            hasInsight: true 
        },
        { 
            id: 2, 
            nome: "SIOF - Evolução M1 e M3", 
            sigla: "SIOF", 
            categoria: "Sustentação", 
            acao: "Não informada", 
            po: "Alex Alves", 
            wip: 41, 
            status: "Ativo",
            hasInsight: true 
        },
        { 
            id: 3, 
            nome: "SisNav (Melhorias)", 
            sigla: "SISN", 
            categoria: "Sustentação", 
            acao: "20W4 - Ações de Apoio", 
            po: "Giliate", 
            wip: 0, 
            status: "Ativo",
            hasInsight: true 
        },
        { 
            id: 4, 
            nome: "Prisma (MVP)", 
            sigla: "PRIS", 
            categoria: "Projetos", 
            acao: "Não informada", 
            po: "Alex Alves", 
            wip: 5, 
            status: "Aguardando",
            hasInsight: false 
        },
        { 
            id: 5, 
            nome: "Eleições v2", 
            sigla: "ELEC", 
            categoria: "Projetos", 
            acao: "Ações DTISD", 
            po: "Pendente", 
            wip: 12, 
            status: "Ativo",
            hasInsight: false 
        },
        { 
            id: 6, 
            nome: "SIGO (Retomada)", 
            sigla: "SIGO", 
            categoria: "Projetos", 
            acao: "Vice-Presidência", 
            po: "Alex Alves", 
            wip: 0, 
            status: "Inativo",
            hasInsight: false 
        }
    ];

    const defaultProps = {
        activeModule: 'projetos',
        setActiveModule: vi.fn(),
        currentView: 'kanban',
        setCurrentView: vi.fn(),
        laneFilter: null,
        setLaneFilter: vi.fn(),
        theme: 'light',
        favorites: ['AGHU - Módulo de Inventário'],
        toggleFavorite: vi.fn(),
        projects: mockProjects,
        activeProject: null,
        setActiveProject: vi.fn(),
        onOpenProjectModal: vi.fn(),
        onOpenPortfolioHub: vi.fn(),
        isPortfolioHubOpen: false,
        onDeleteProject: vi.fn(),
        onToggleProjectStatus: vi.fn()
    };

    it('1. Renderização das 3 seções estruturadas: VISÃO GLOBAL ("Gestão de Portfólio" e "Painel de Projetos"), PROJETOS (2) e SUSTENTAÇÃO (2)', () => {
        render(<Sidebar {...defaultProps} />);

        // Seção 1: VISÃO GLOBAL (Nomenclatura Corporativa Aprovada)
        expect(screen.getByText('VISÃO GLOBAL')).toBeInTheDocument();
        expect(screen.getByText('Gestão de Portfólio')).toBeInTheDocument();
        expect(screen.getByText('Painel de Projetos')).toBeInTheDocument();

        // Seção 2: PROJETOS (Evolução) -> 2 ativos (AGHU - Módulo de Inventário e Eleições v2)
        expect(screen.getByText('PROJETOS')).toBeInTheDocument();
        expect(screen.getByText('AGHU - Módulo de Inventário')).toBeInTheDocument();
        expect(screen.getByText('Eleições v2')).toBeInTheDocument();

        // Seção 3: SUSTENTAÇÃO (Manutenção / Legados) -> 2 ativos (SIOF e SisNav)
        expect(screen.getByText('SUSTENTAÇÃO')).toBeInTheDocument();
        expect(screen.getByText('SIOF - Evolução M1 e M3')).toBeInTheDocument();
        expect(screen.getByText('SisNav (Melhorias)')).toBeInTheDocument();

        // Inativos / Aguardando retráteis -> 2 (Prisma e SIGO)
        expect(screen.getByText(/Projetos Inativos \(2\)/i)).toBeInTheDocument();
    });

    it('2. Roteamento: "Gestão de Portfólio" define view "portfolio_hub" e chama onOpenPortfolioHub', () => {
        render(<Sidebar {...defaultProps} />);

        const gestaoBtn = screen.getByText('Gestão de Portfólio').closest('button');
        fireEvent.click(gestaoBtn);

        expect(defaultProps.setCurrentView).toHaveBeenCalledWith('portfolio_hub');
        expect(defaultProps.setActiveProject).toHaveBeenCalledWith(null);
        expect(defaultProps.onOpenPortfolioHub).toHaveBeenCalledTimes(1);
    });

    it('3. Roteamento: "Painel de Projetos" define view "kanban" e limpa filtros de projeto/raia', () => {
        render(<Sidebar {...defaultProps} />);

        const painelBtn = screen.getByText('Painel de Projetos').closest('button');
        fireEvent.click(painelBtn);

        expect(defaultProps.setCurrentView).toHaveBeenCalledWith('kanban');
        expect(defaultProps.setLaneFilter).toHaveBeenCalledWith(null);
        expect(defaultProps.setActiveProject).toHaveBeenCalledWith(null);
    });

    it('4. Roteamento: Clicar em projeto individual renderiza Kanban daquele projeto', () => {
        render(<Sidebar {...defaultProps} />);

        const projectBtn = screen.getByText('AGHU - Módulo de Inventário').closest('button');
        fireEvent.click(projectBtn);

        expect(defaultProps.setCurrentView).toHaveBeenCalledWith('kanban');
        expect(defaultProps.setActiveProject).toHaveBeenCalledWith('AGHU - Módulo de Inventário');
    });

    it('5. Controle de Eventos: Botão de criação rápida (+) abre ProjectModal sem acionar navegação indevida', () => {
        render(<Sidebar {...defaultProps} />);

        const plusBtn = screen.getByTitle('Novo Projeto');
        fireEvent.click(plusBtn);

        expect(defaultProps.onOpenProjectModal).toHaveBeenCalledTimes(1);
    });

    it('6. Accordions: Alternar visibilidade das pastas "PROJETOS" e "SUSTENTAÇÃO"', () => {
        render(<Sidebar {...defaultProps} />);

        // Fecha a pasta PROJETOS
        const projectsHeaderBtn = screen.getByText('PROJETOS').closest('button');
        fireEvent.click(projectsHeaderBtn);

        // AGHU não deve estar visível
        expect(screen.queryByText('AGHU - Módulo de Inventário')).not.toBeInTheDocument();

        // Reabre a pasta PROJETOS
        fireEvent.click(projectsHeaderBtn);
        expect(screen.getByText('AGHU - Módulo de Inventário')).toBeInTheDocument();

        // Fecha a pasta SUSTENTAÇÃO
        const sustentacaoHeaderBtn = screen.getByText('SUSTENTAÇÃO').closest('button');
        fireEvent.click(sustentacaoHeaderBtn);

        // SIOF não deve estar visível
        expect(screen.queryByText('SIOF - Evolução M1 e M3')).not.toBeInTheDocument();

        // Reabre a pasta SUSTENTAÇÃO
        fireEvent.click(sustentacaoHeaderBtn);
        expect(screen.getByText('SIOF - Evolução M1 e M3')).toBeInTheDocument();
    });

    it('7. Busca dinâmica de projetos na barra de pesquisa da Sidebar', () => {
        render(<Sidebar {...defaultProps} />);

        const searchInput = screen.getByPlaceholderText(/Buscar projetos.../i);

        fireEvent.change(searchInput, { target: { value: 'Eleições' } });
        expect(screen.getByText('Eleições v2')).toBeInTheDocument();
        expect(screen.queryByText('AGHU - Módulo de Inventário')).not.toBeInTheDocument();
    });
});
