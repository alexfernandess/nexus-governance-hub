// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';
import PortfolioHub from './PortfolioHub';

expect.extend(matchers);

afterEach(() => {
    cleanup();
});

describe('PortfolioHub Component - Suíte de Testes Unitários e de Integração', () => {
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
        isOpen: true,
        isPageView: true,
        projects: mockProjects,
        onClose: vi.fn(),
        onEditProject: vi.fn(),
        onNewProject: vi.fn(),
        onToggleProjectStatus: vi.fn(),
        onDeleteProject: vi.fn(),
        onToggleSidebar: vi.fn(),
        isSidebarCollapsed: false
    };

    it('1. Renderização dos 5 KPIs no grid de topo com valores e rótulos dinâmicos da CGSIC (6 Projetos)', () => {
        render(<PortfolioHub {...defaultProps} />);

        // KPI 1: Total Projetos (6)
        expect(screen.getByText(/Total Projetos/i)).toBeInTheDocument();
        expect(screen.getByText('6')).toBeInTheDocument();

        // KPI 2: Ativos (4)
        expect(screen.getByText('Ativos')).toBeInTheDocument();
        expect(screen.getAllByText('4').length).toBeGreaterThanOrEqual(1);

        // KPI 3: Inativos (2)
        expect(screen.getByText('Inativos')).toBeInTheDocument();
        expect(screen.getByText('2')).toBeInTheDocument();

        // KPI 4: EM ANDAMENTO (WIP: 43 + 41 + 0 + 12 = 96)
        expect(screen.getByText(/EM ANDAMENTO \(WIP\)/i)).toBeInTheDocument();
        expect(screen.getByText('96')).toBeInTheDocument();

        // KPI 5: CONCLUÍDOS (Sprint: 44)
        expect(screen.getByText(/CONCLUÍDOS \(Sprint\)/i)).toBeInTheDocument();
        expect(screen.getByText('44')).toBeInTheDocument();
    });

    it('2. Renderização da tabela, ordenação de inativos no final e cabeçalho "CARDS ATIVOS (WIP)" (CA 1)', () => {
        render(<PortfolioHub {...defaultProps} />);

        // Cabeçalho refinado
        const wipHeader = screen.getByText('CARDS ATIVOS (WIP)');
        expect(wipHeader).toBeInTheDocument();
        expect(screen.getByText('AÇÕES')).toBeInTheDocument();

        // Tooltip explicativo
        expect(screen.getByText(/Soma de cards nas etapas de Análise, Desenvolvimento e Homologação/i)).toBeInTheDocument();

        // Linhas de projetos renderizadas
        const rows = screen.getAllByRole('row');
        // A primeira linha de dados é AGHU e a última é SIGO (Retomada - Inativo)
        expect(rows[1]).toHaveTextContent('AGHU - Módulo de Inventário');
        expect(rows[rows.length - 1]).toHaveTextContent('SIGO (Retomada)');
    });

    it('3. Busca textual dinâmica filtrando projetos por nome, sigla e PO', () => {
        render(<PortfolioHub {...defaultProps} />);

        const searchInput = screen.getByPlaceholderText(/Buscar por projeto, sigla, PO ou ação orçamentária/i);

        // Busca por Sigla
        fireEvent.change(searchInput, { target: { value: 'PRIS' } });
        expect(screen.getByRole('cell', { name: 'Prisma (MVP)' })).toBeInTheDocument();
        expect(screen.queryByRole('cell', { name: 'Eleições v2' })).not.toBeInTheDocument();

        // Busca por PO
        fireEvent.change(searchInput, { target: { value: 'Claudia (GP)' } });
        expect(screen.getByRole('cell', { name: 'AGHU - Módulo de Inventário' })).toBeInTheDocument();
        expect(screen.queryByText('Eleições v2')).not.toBeInTheDocument();

        // Busca sem resultados
        fireEvent.change(searchInput, { target: { value: 'XYZ-INEXISTENTE' } });
        expect(screen.getByText(/Nenhum projeto encontrado/i)).toBeInTheDocument();
    });

    it('4. Filtro por status (TODOS, ATIVOS, INATIVOS/AGUARDANDO)', () => {
        render(<PortfolioHub {...defaultProps} />);

        const statusSelect = screen.getByRole('combobox');

        // Filtra apenas Ativos (4)
        fireEvent.change(statusSelect, { target: { value: 'ATIVOS' } });
        expect(screen.getByRole('cell', { name: 'AGHU - Módulo de Inventário' })).toBeInTheDocument();
        expect(screen.getByRole('cell', { name: 'Eleições v2' })).toBeInTheDocument();
        expect(screen.queryByRole('cell', { name: 'Prisma (MVP)' })).not.toBeInTheDocument();
        expect(screen.queryByRole('cell', { name: 'SIGO (Retomada)' })).not.toBeInTheDocument();

        // Filtra apenas Inativos / Aguardando (2)
        fireEvent.change(statusSelect, { target: { value: 'INATIVOS' } });
        expect(screen.queryByRole('cell', { name: 'AGHU - Módulo de Inventário' })).not.toBeInTheDocument();
        expect(screen.getByRole('cell', { name: 'Prisma (MVP)' })).toBeInTheDocument();
        expect(screen.getByRole('cell', { name: 'SIGO (Retomada)' })).toBeInTheDocument();
    });

    it('5. Disparo de ações de gestão na tabela (Editar, Alternar Status, Excluir e Fechar)', () => {
        render(<PortfolioHub {...defaultProps} />);

        // Ação: Editar Projeto
        const editButtons = screen.getAllByTitle(/Editar Projeto/i);
        fireEvent.click(editButtons[0]);
        expect(defaultProps.onEditProject).toHaveBeenCalled();

        // Ação: Alternar Status (Reativar SIGO)
        const reactivateButton = screen.getByTitle('Reativar Projeto "SIGO (Retomada)"');
        fireEvent.click(reactivateButton);
        expect(defaultProps.onToggleProjectStatus).toHaveBeenCalled();

        // Ação: Excluir Projeto (SisNav sem itens vinculados)
        const deleteButton = screen.getByTitle('Excluir Projeto "SisNav (Melhorias)"');
        fireEvent.click(deleteButton);
        expect(defaultProps.onDeleteProject).toHaveBeenCalled();

        // Ação: Fechar Hub
        const closeBtn = screen.getByTitle(/Fechar Hub e voltar ao Kanban/i);
        fireEvent.click(closeBtn);
        expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
    });

    it('6. Toggle de Full-screen / Expandir e Reduzir controlando a Sidebar', () => {
        render(<PortfolioHub {...defaultProps} />);

        const expandBtn = screen.getByTitle(/Expandir para tela cheia/i);
        fireEvent.click(expandBtn);
        expect(defaultProps.onToggleSidebar).toHaveBeenCalledWith(true);
    });

    it('7. Gatilho pulsante e Popover Flutuante de Insights de IA sob demanda no cabeçalho', () => {
        render(<PortfolioHub {...defaultProps} />);

        // Inicialmente, os insights não ocupam a tela
        expect(screen.queryByText('Insights de Governança')).not.toBeInTheDocument();

        // O gatilho pulsante com badge '3' está visível no topo
        const aiTriggerBtn = screen.getByTitle(/Insights do Assistente de Governança/i);
        expect(aiTriggerBtn).toBeInTheDocument();
        expect(screen.getAllByText('3').length).toBeGreaterThanOrEqual(1);

        // Aciona o clique no botão pulsante para abrir o Popover
        fireEvent.click(aiTriggerBtn);

        // O popover flutuante é renderizado com os 3 insights
        expect(screen.getByText('Insights de Governança')).toBeInTheDocument();
        expect(screen.getByText('3 Ativos')).toBeInTheDocument();
        expect(screen.getAllByText('Sobrecarga Detectada').length).toBeGreaterThanOrEqual(1);
        expect(screen.getAllByText('Fluxo Otimizado').length).toBeGreaterThanOrEqual(1);
        expect(screen.getAllByText('Realocação Sugerida').length).toBeGreaterThanOrEqual(1);

        // Clica no botão de fechar do popover
        const closePopoverBtn = screen.getByTitle('Fechar Insights');
        fireEvent.click(closePopoverBtn);

        // O popover é fechado e a tela permanece limpa
        expect(screen.queryByText('Insights de Governança')).not.toBeInTheDocument();
    });

    it('8. Botão de IA contextual na coluna de AÇÕES como o ÚLTIMO à direita (CA 2, CA 3)', () => {
        render(<PortfolioHub {...defaultProps} />);

        // CA 1: Exatamente 3 botões de IA ativos na tabela (AGHU, SIOF, SisNav)
        const activeAiButtons = screen.getAllByLabelText(/Ver Insight de IA para/i);
        expect(activeAiButtons).toHaveLength(3);

        // CA 3: Linhas sem alerta (Prisma, Eleições v2, SIGO) exibem o ícone apagado/desabilitado
        const disabledAiButtons = screen.getAllByTitle('Nenhum insight ativo para este projeto');
        expect(disabledAiButtons).toHaveLength(3);
        expect(disabledAiButtons[0]).toBeDisabled();

        // CA 2: Clica para abrir o popover contextual de SIOF
        const siofAiBtn = screen.getByTitle('Insight de IA: Sobrecarga Detectada');
        fireEvent.click(siofAiBtn);

        // Popover contextual de SIOF é renderizado
        expect(screen.getByText(/O volume de Work In Progress \(WIP\) está 35% acima/i)).toBeInTheDocument();
        expect(screen.getByText('Risco')).toBeInTheDocument();

        // Fecha o popover da linha
        const closeRowPopoverBtn = screen.getByTitle('Fechar');
        fireEvent.click(closeRowPopoverBtn);
        expect(screen.queryByText(/O volume de Work In Progress \(WIP\) está 35% acima/i)).not.toBeInTheDocument();
    });

    it('9. Fechamento do Popover de Insights ao clicar fora (Click Outside) (CA 1)', () => {
        render(<PortfolioHub {...defaultProps} />);

        // Abre o popover do topo
        const aiTriggerBtn = screen.getByTitle(/Insights do Assistente de Governança/i);
        fireEvent.click(aiTriggerBtn);
        expect(screen.getByText('Insights de Governança')).toBeInTheDocument();

        // Clica fora do popover (ex: no body ou na tabela)
        fireEvent.mouseDown(document.body);

        // O popover deve fechar automaticamente
        expect(screen.queryByText('Insights de Governança')).not.toBeInTheDocument();

        // Abre o popover de linha (SIOF)
        const siofAiBtn = screen.getByTitle('Insight de IA: Sobrecarga Detectada');
        fireEvent.click(siofAiBtn);
        expect(screen.getByText(/O volume de Work In Progress \(WIP\) está 35% acima/i)).toBeInTheDocument();

        // Clica fora do popover de linha
        fireEvent.mouseDown(document.body);
        expect(screen.queryByText(/O volume de Work In Progress \(WIP\) está 35% acima/i)).not.toBeInTheDocument();
    });

    it('10. Fechamento do Popover de Insights ao pressionar a tecla Escape (ESC) (CA 2)', () => {
        render(<PortfolioHub {...defaultProps} />);

        // Abre o popover do topo
        const aiTriggerBtn = screen.getByTitle(/Insights do Assistente de Governança/i);
        fireEvent.click(aiTriggerBtn);
        expect(screen.getByText('Insights de Governança')).toBeInTheDocument();

        // Pressiona ESC
        fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' });

        // O popover deve fechar com segurança
        expect(screen.queryByText('Insights de Governança')).not.toBeInTheDocument();

        // Abre o popover de linha
        const siofAiBtn = screen.getByTitle('Insight de IA: Sobrecarga Detectada');
        fireEvent.click(siofAiBtn);
        expect(screen.getByText(/O volume de Work In Progress \(WIP\) está 35% acima/i)).toBeInTheDocument();

        // Pressiona ESC
        fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' });
        expect(screen.queryByText(/O volume de Work In Progress \(WIP\) está 35% acima/i)).not.toBeInTheDocument();
    });
});

