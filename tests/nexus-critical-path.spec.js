import { test, expect } from '@playwright/test';

/**
 * ============================================================================
 * SUÍTE END-TO-END: NEXUS / HU-PROJECT - CAMINHO CRÍTICO E GOVERNANÇA ÁGIL
 * ============================================================================
 * Cobertura Completa:
 * 1. Autenticação e Validação Visual de Rebranding Governamental
 * 2. Navegação Estruturada via Sidebar (Visão Global, Projetos e Sustentação)
 * 3. Criação de Projetos com Pareamento Semântico e "Nº Documento"
 * 4. Centro de Comando Executivo (PortfolioHub) com 5 KPIs e Filtros
 * ============================================================================
 */

test.describe('Nexus / HU-Project - Testes de Caminho Crítico (E2E)', () => {
    const BASE_URL = 'http://localhost:5173';

    test.beforeEach(async ({ page }) => {
        // Acessa a aplicação antes de cada teste
        await page.goto(BASE_URL);
    });

    test('1. Fluxo de Autenticação: Validação das siglas oficiais e Login Corporativo', async ({ page }) => {
        console.log('📌 [E2E] Validando elementos visuais e siglas na tela de login...');

        // Validação da Badge Superior de Governança
        const topBadge = page.getByText('CG-SIC / GESI / DTISD');
        await expect(topBadge).toBeVisible();

        // Validação do Título Institucional Rebranded
        await expect(page.getByText('HU-BRASIL')).toBeVisible();
        await expect(page.getByText('PORTAL')).toBeVisible();

        // Validação do Rodapé de Hierarquia Organizacional
        await expect(page.getByText('GESI / DTISD')).toBeVisible();
        await expect(page.getByText('HU-BRASIL SEDE')).toBeVisible();
        await expect(page.getByText('AMBIENTE SEGURO')).toBeVisible();

        // Executa o login corporativo
        console.log('📌 [E2E] Realizando login via Acesso Corporativo (SIG)...');
        await page.getByRole('button', { name: /Acesso Corporativo \(SIG\)/i }).click();

        // Aguarda transição para a aplicação principal
        await expect(page.locator('#sidebar-nav')).toBeVisible({ timeout: 10000 });
        console.log('✅ [E2E] Login efetuado e aplicação carregada com sucesso.');
    });

    test('2. Navegação via Sidebar: Roteamento entre Central de Projetos (Hub) e Kanban Global', async ({ page }) => {
        // Realiza login
        await page.getByRole('button', { name: /Acesso Corporativo \(SIG\)/i }).click();
        await expect(page.locator('#sidebar-nav')).toBeVisible();

        // Ocultar modal de onboarding se aparecer
        const tourHeader = page.getByText('Guia do Portal');
        try {
            await tourHeader.waitFor({ state: 'visible', timeout: 2500 });
            await tourHeader.locator('..').locator('..').locator('button').first().click();
        } catch (e) {
            // Modal não exibido, segue o fluxo
        }

        console.log('📌 [E2E] Validando seções categorizadas da Sidebar...');
        await expect(page.getByText('VISÃO GLOBAL')).toBeVisible();
        await expect(page.getByText('PROJETOS')).toBeVisible();
        await expect(page.getByText('SUSTENTAÇÃO')).toBeVisible();

        // Clicar em "Central de Projetos" -> Deve renderizar PortfolioHub
        console.log('📌 [E2E] Acessando Central de Projetos...');
        await page.getByRole('button', { name: /Central de Projetos/i }).click();

        const hubHeader = page.getByText('HUB GLOBAL DE PORTFÓLIO E GOVERNANÇA DE PROJETOS');
        await expect(hubHeader).toBeVisible();

        // Teste de Full-screen no Hub (Ocultação da Sidebar)
        console.log('📌 [E2E] Testando botão de expandir/tela cheia no Hub...');
        const expandBtn = page.getByTitle(/Expandir para tela cheia/i);
        if (await expandBtn.isVisible()) {
            await expandBtn.click();
            // Restaura
            const restoreBtn = page.getByTitle(/Restaurar tamanho normal/i);
            if (await restoreBtn.isVisible()) {
                await restoreBtn.click();
            }
        }

        // Alternar para "Painel Consolidado" -> Deve renderizar o Kanban Global
        console.log('📌 [E2E] Alternando para Painel Consolidado (Kanban)...');
        await page.getByRole('button', { name: /Painel Consolidado/i }).click();
        await expect(page.locator('#kanban-board')).toBeVisible();

        // Testar Accordions (Colapsar e Expandir pastas)
        console.log('📌 [E2E] Testando Accordions de Projetos e Sustentação...');
        const projetosAccordion = page.getByRole('button', { name: /PROJETOS/i });
        await projetosAccordion.click(); // Fecha
        await projetosAccordion.click(); // Reabre
    });

    test('3. Formulário de Novo Projeto: Grid 12 colunas, validação e persistência com Nº Documento', async ({ page }) => {
        const uniqueProjectName = `Proj E2E ${Date.now()}`;
        const uniqueDocNumber = `SEI-${Date.now().toString().slice(-6)}`;

        // Realiza login
        await page.getByRole('button', { name: /Acesso Corporativo \(SIG\)/i }).click();
        await expect(page.locator('#sidebar-nav')).toBeVisible();

        // Abrir modal de novo projeto pelo botão '+' no cabeçalho da seção PROJETOS
        console.log('📌 [E2E] Abrindo ProjectModal pelo atalho inline (+)...');
        const plusButton = page.locator('button[title="Novo Projeto"]').first();
        await plusButton.click();

        // Validação da visibilidade dos campos estruturados em Grid
        await expect(page.getByText('NOVO PROJETO')).toBeVisible();
        const nameInput = page.getByPlaceholder(/ex: Comunidade AGHU/i);
        const budgetInput = page.getByPlaceholder(/Ex: 20W4 - Ação de Apoio/i);
        const docInput = page.getByPlaceholder(/ex: 23546.001234\/2026-00/i);
        const poInput = page.getByPlaceholder(/ex: Nome do PO/i);

        await expect(nameInput).toBeVisible();
        await expect(budgetInput).toBeVisible();
        await expect(docInput).toBeVisible();

        // Preenchimento dos dados do projeto
        console.log('📌 [E2E] Preenchendo dados do projeto com pareamento de Ação Orçamentária e Nº Documento...');
        await nameInput.fill(uniqueProjectName);
        await budgetInput.fill('20RG - Expansão Tecnológica');
        await docInput.fill(uniqueDocNumber);
        await poInput.fill('Alex Alves (PO)');

        // Submissão do formulário
        await page.getByRole('button', { name: /Criar Projeto/i }).click();

        // Confirmação de que o projeto foi criado e aparece na lista
        console.log('📌 [E2E] Verificando se o projeto recém-criado consta na Sidebar...');
        await expect(page.getByText(uniqueProjectName)).toBeVisible({ timeout: 10000 });
        console.log('✅ [E2E] Projeto criado e persistido com sucesso.');
    });

    test('4. Centro de Comando Executivo (PortfolioHub): Validação dos 5 KPIs e barra de pesquisa', async ({ page }) => {
        // Realiza login
        await page.getByRole('button', { name: /Acesso Corporativo \(SIG\)/i }).click();
        await expect(page.locator('#sidebar-nav')).toBeVisible();

        // Acessa o Hub Executivo
        await page.getByRole('button', { name: /Central de Projetos/i }).click();
        await expect(page.getByText('HUB GLOBAL DE PORTFÓLIO E GOVERNANÇA DE PROJETOS')).toBeVisible();

        console.log('📌 [E2E] Validando os 5 indicadores de topo (KPIs)...');
        await expect(page.getByText('Total Projetos')).toBeVisible();
        await expect(page.getByText('Ativos')).toBeVisible();
        await expect(page.getByText('Inativos')).toBeVisible();
        await expect(page.getByText('EM ANDAMENTO (WIP)')).toBeVisible();
        await expect(page.getByText('CONCLUÍDOS (Sprint)')).toBeVisible();

        // Validação da Tabela e Coluna WIP
        await expect(page.getByText('CARDS ATIVOS (WIP)')).toBeVisible();

        // Teste da Barra de Pesquisa do Hub
        console.log('📌 [E2E] Testando pesquisa textual na tabela de projetos...');
        const searchInput = page.getByPlaceholder(/Buscar por projeto, sigla, PO ou ação orçamentária/i);
        await searchInput.fill('HU-Project');
        await expect(page.getByRole('cell', { name: 'HU-Project' })).toBeVisible();
    });
});
