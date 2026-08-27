import { test, expect } from '@playwright/test';

test.describe('HU-Project - Fluxo Principal do Kanban', () => {
    // Define a porta padrão do Vite (5173) ou a porta configurada no seu ambiente
    const BASE_URL = 'http://localhost:5173';

    test('Deve criar, adicionar CA e mover o card pelo board', async ({ page }) => {
        // Cria um título único para evitar conflito (Erro 409) na API do SQLite caso o teste rode múltiplas vezes
        const uniqueTitle = `Teste Automatizado de Esteira - ${Date.now()}`;

        // 1. Setup: Acessar a URL local
        console.log('1. Acesso ao formulário da aplicação sendo realizado...');
        await page.goto(BASE_URL);

        // BURLANDO A TELA DE LOGIN (Novo Passo!)
        await page.getByRole('button', { name: 'Acesso Corporativo (SIG)' }).click();
        await expect(page.getByRole('heading', { name: 'BACKLOG' })).toBeVisible();
        console.log('1.1. Login concluído e Board carregado com sucesso.');

        // IGNORAR MODAL DE ONBOARDING (TOUR VIRTUAL)
        // O modal tem um timeout interno de 1.5s para aparecer. 
        // Usamos try/catch para fechar o modal sem quebrar o teste caso ele não apareça.
        const tourHeader = page.getByText('Guia do Portal');
        try {
            await tourHeader.waitFor({ state: 'visible', timeout: 3000 });
            // Como o botão 'X' não tem texto acessível, subimos dois níveis na DOM até o container flex-between e pegamos o botão
            await tourHeader.locator('..').locator('..').locator('button').first().click();
        } catch (error) {
            // Se estourar o timeout de 3s, o modal não apareceu. Segue o jogo!
        }

        // 2. Criação de Item
        console.log('2. Acionando o botão NOVO para criação de item...');
        await page.getByRole('button', { name: 'NOVO', exact: true }).click();

        console.log('3. Preenchendo os campos do formulário (Título)...');
        const titleInput = page.getByPlaceholder('Título do item de trabalho...');
        await expect(titleInput).toBeVisible();
        await titleInput.fill(uniqueTitle);

        console.log('3.1. Salvando o item de trabalho...');
        await page.getByRole('button', { name: 'Salvar Item' }).click();

        // 3. Validação no Board
        console.log('4. Validando se o card foi renderizado na coluna BACKLOG...');
        const cardContainer = page.locator('.group').filter({ hasText: uniqueTitle }).first();
        await expect(cardContainer).toBeVisible({ timeout: 20000 });

        const backlogColumn = page.locator('xpath=//div[contains(@class, "flex-shrink-0") and .//h3[text()="BACKLOG"]]');
        console.log('4.1. Card renderizado na coluna de origem.');

        // 4. Critérios de Aceite (CA) Inline (Testando o recurso rápido do cartão)
        console.log('5. Expandindo e validando Critérios de Aceitação (CA)...');
        await cardContainer.getByTitle('Alternar Critérios').click();

        // Valida que o critério padrão foi renderizado na lista
        const defaultCriterion = cardContainer.getByText('Cobertura de Testes Automatizados >= 75%');
        await expect(defaultCriterion).toBeVisible();
        console.log('5.1. CA Padrão verificado.');

        // Testa a inclusão de um SEGUNDO CA direto pelo cartão
        console.log('6. Inserindo um segundo Critério de Aceitação via Board (inline)...');
        const addCaBtn = cardContainer.getByTitle('Adicionar Novo CA');
        await addCaBtn.waitFor({ state: 'visible' });
        await addCaBtn.click();

        // Preenche o novo critério inline
        const caInput = cardContainer.getByPlaceholder('Digite e aperte Enter...');
        await expect(caInput).toBeVisible();
        await caInput.fill('Segundo critério adicionado via Board');
        await caInput.press('Enter');

        // Valida que o segundo critério foi adicionado na lista
        const newCriterion = cardContainer.getByText('Segundo critério adicionado via Board');
        await expect(newCriterion).toBeVisible();
        console.log('6.1. Segundo CA inserido e validado com sucesso.');

        // 5. Movimentação (Drag and Drop)
        const inDevelopmentColumn = page.locator('xpath=//div[contains(@class, "flex-shrink-0") and .//h3[text()="EM DESENVOLVIMENTO"]]');

        // Realiza o Drag and Drop simulando o movimento humano para @hello-pangea/dnd
        await cardContainer.hover();
        await page.mouse.down();
        
        await inDevelopmentColumn.hover();
        await page.waitForTimeout(500); // Pausa crucial para o React calcular e ativar a zona de drop
        
        await page.mouse.up();

        console.log('7.1. Drag and Drop concluído. Validando posição final do card...');

        // Verifica se o card permaneceu na coluna "EM DESENVOLVIMENTO"
        const cardInDev = inDevelopmentColumn.locator('.group').filter({ hasText: uniqueTitle }).first();
        await expect(cardInDev).toBeVisible({ timeout: 10000 });
        console.log('8. Teste de ponta-a-ponta finalizado com SUCESSO! 🎉');

        // 6. Limpeza (Teardown) - Excluir o card de teste para não poluir o board
        console.log('9. Limpando o card de teste...');
        page.on('dialog', dialog => dialog.accept()); // Aceita automaticamente o alert/confirm
        await cardInDev.getByTitle('Opções do Card').click();
        await page.getByTitle('Excluir Definitivamente').click();
        await expect(cardInDev).not.toBeVisible();
        console.log('9.1. Card de teste excluído com sucesso.');
    });
});
