import { test, expect } from '@playwright/test';

test('Deve permitir a edição simultânea de cards sem travar o banco', async ({ browser }) => {
    // Cria dois usuários isolados simultaneamente
    const user1 = await browser.newContext();
    const user2 = await browser.newContext();

    const page1 = await user1.newPage();
    const page2 = await user2.newPage();

    // Ambos acessam o board ao mesmo tempo
    await Promise.all([
        page1.goto('http://localhost:5173'),
        page2.goto('http://localhost:5173')
    ]);

    // O Usuário 1 clica no checkbox do Card A e o Usuário 2 clica no Card B no MESMO milissegundo
    await Promise.all([
        page1.locator('.card-A-checkbox').click(),
        page2.locator('.card-B-checkbox').click()
    ]);

    // Valida se as duas ações foram salvas com sucesso (UI refletiu a mudança)
    await expect(page1.locator('.card-A-checkbox')).toBeChecked();
    await expect(page2.locator('.card-B-checkbox')).toBeChecked();
});