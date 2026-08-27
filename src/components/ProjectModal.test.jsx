// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import * as matchers from '@testing-library/jest-dom/matchers';
import ProjectModal from './ProjectModal';

expect.extend(matchers);

afterEach(() => {
    cleanup();
});

describe('ProjectModal Component - Suíte de Testes Unitários e de Integração', () => {
    const defaultProps = {
        isOpen: true,
        onClose: vi.fn(),
        onSave: vi.fn(),
        onProjectUpdated: vi.fn(),
        initialData: null,
        projectToEdit: null
    };

    it('1. Renderização de todos os campos do formulário em Grid de 12 colunas', () => {
        render(<ProjectModal {...defaultProps} />);

        // Linha 1: Identificação
        expect(screen.getByText(/Nome do Projeto/i)).toBeInTheDocument();
        expect(screen.getByText(/Sigla/i)).toBeInTheDocument();

        // Linha 2: Administrativo (Ação Orçamentária e Nº Documento pareados)
        expect(screen.getByText(/Ação Orçamentária/i)).toBeInTheDocument();
        expect(screen.getByText(/Nº Documento/i)).toBeInTheDocument();

        // Linha 3: Gestão
        expect(screen.getByText(/Product Owner/i)).toBeInTheDocument();
        expect(screen.getByText(/Status/i)).toBeInTheDocument();

        // Linha 4: Descrição
        expect(screen.getByText(/Descrição \/ Visão Geral/i)).toBeInTheDocument();

        // Linha 5: Configurações
        expect(screen.getByText(/Tema \(Cor\)/i)).toBeInTheDocument();
        expect(screen.getByText(/Estimativa/i)).toBeInTheDocument();
    });

    it('2. Geração automática da Sigla com base no Nome digitado', () => {
        render(<ProjectModal {...defaultProps} />);

        const nameInput = screen.getByPlaceholderText(/ex: Comunidade AGHU/i);
        const siglaInput = screen.getByPlaceholderText(/ex: AGHU/i);

        fireEvent.change(nameInput, { target: { value: 'Sistema de Navegação Hospitalar' } });

        // Sigla gerada a partir das iniciais: SDNH
        expect(siglaInput.value).toBe('SDNH');
    });

    it('3. Validação de campos obrigatórios impedindo salvamento sem Ação Orçamentária', () => {
        render(<ProjectModal {...defaultProps} />);

        const nameInput = screen.getByPlaceholderText(/ex: Comunidade AGHU/i);
        fireEvent.change(nameInput, { target: { value: 'Projeto Piloto HU' } });

        const saveButton = screen.getByRole('button', { name: /SALVAR PROJETO/i });
        const form = saveButton.closest('form');
        fireEvent.submit(form);

        // Ação orçamentária é obrigatória e deve exibir erro
        expect(screen.getByText(/Este campo é obrigatório/i)).toBeInTheDocument();
        expect(defaultProps.onSave).not.toHaveBeenCalled();
    });

    it('4. Preenchimento completo e submissão de Novo Projeto incluindo "Nº Documento"', () => {
        render(<ProjectModal {...defaultProps} />);

        // Preenchendo os campos
        fireEvent.change(screen.getByPlaceholderText(/ex: Comunidade AGHU/i), { target: { value: 'Portal HU Inova' } });
        const budgetSelect = screen.getByLabelText(/Ação Orçamentária/i);
        fireEvent.change(budgetSelect, { target: { value: '20RG - Expansão de TI' } });
        fireEvent.change(screen.getByPlaceholderText(/ex: 23546.001234\/2026-00/i), { target: { value: 'DOC-2026-SEI-8877' } });
        fireEvent.change(screen.getByPlaceholderText(/ex: João Silva/i), { target: { value: 'Alex Alves' } });

        const saveButton = screen.getByRole('button', { name: /SALVAR PROJETO/i });
        const form = saveButton.closest('form');
        fireEvent.submit(form);

        expect(defaultProps.onSave).toHaveBeenCalledTimes(1);
        expect(defaultProps.onSave).toHaveBeenCalledWith(expect.objectContaining({
            name: 'Portal HU Inova',
            budgetAction: '20RG - Expansão de TI',
            documentNumber: 'DOC-2026-SEI-8877',
            productOwner: 'Alex Alves',
            status: 'Ativo'
        }));
    });

    it('5. Modo de Edição: Pré-carregamento dos dados e atualização com sucesso', () => {
        const editData = {
            id: 'hup-edit',
            name: 'HU-Project v2',
            sigla: 'HUP2',
            budgetAction: '20RG - Expansão TI',
            documentNumber: 'DOC-9900',
            productOwner: 'Gestor DTI',
            status: 'Ativo',
            color: 'emerald',
            description: 'Descrição de teste'
        };

        render(<ProjectModal {...defaultProps} projectToEdit={editData} />);

        expect(screen.getByDisplayValue('HU-Project v2')).toBeInTheDocument();
        expect(screen.getByDisplayValue('HUP2')).toBeInTheDocument();
        expect(screen.getByDisplayValue('20RG - Expansão TI')).toBeInTheDocument();
        expect(screen.getByDisplayValue('DOC-9900')).toBeInTheDocument();
        expect(screen.getByDisplayValue('Gestor DTI')).toBeInTheDocument();
        expect(screen.getByDisplayValue('Descrição de teste')).toBeInTheDocument();

        const saveButton = screen.getByRole('button', { name: /ATUALIZAR PROJETO/i });
        const form = saveButton.closest('form');
        fireEvent.submit(form);

        expect(defaultProps.onSave).toHaveBeenCalledWith(expect.objectContaining({
            name: 'HU-Project v2',
            sigla: 'HUP2',
            documentNumber: 'DOC-9900'
        }));
    });
});
