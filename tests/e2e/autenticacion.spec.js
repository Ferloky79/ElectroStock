import { expect, test } from '@playwright/test';

test('muestra la pantalla de inicio de sesion', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/ElectroStock/);
    await expect(page.getByRole('heading', { name: 'Inicia sesion' })).toBeVisible();
    await expect(page.getByLabel('Correo electronico')).toBeVisible();
    await expect(page.getByLabel('Contraseña', { exact: true })).toBeVisible();
});

test('protege una ruta privada cuando no existe una sesion', async ({ page }) => {
    await page.goto('/#usuarios');
    await expect(page).toHaveURL(/#login$/);
    await expect(page.getByRole('heading', { name: 'Inicia sesion' })).toBeVisible();
});

test('presenta un mensaje seguro ante credenciales invalidas', async ({ page }) => {
    await page.route('**/auth/v1/token**', async (route) => {
        await route.fulfill({
            status: 400,
            contentType: 'application/json',
            body: JSON.stringify({ code: 'invalid_credentials', message: 'Invalid login credentials' })
        });
    });
    await page.goto('/');
    await page.getByLabel('Correo electronico').fill('nadie@electrostock.example');
    await page.getByLabel('Contraseña', { exact: true }).fill('contrasena-invalida');
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await expect(page.getByRole('alert')).toHaveText('Correo o contraseña incorrectos.');
});
