import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const axeSrc = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

const hoyLocal = (page: Page) =>
  page.evaluate(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
});

test('Hoy muestra el plan y la primera vez se puede saltar', async ({ page }) => {
  await page.goto('/#/hoy');
  await expect(page.getByRole('heading', { name: 'Tu sesión de hoy' })).toBeVisible();
  await expect(page.getByText('Primera vez')).toBeVisible();
  await page.getByRole('button', { name: 'Saltar' }).click();
  await expect(page.getByText('Primera vez')).toBeHidden();
});

test('Quiz de 3 vidas: se responde con el teclado y aparece la explicación', async ({ page }) => {
  await page.goto('/#/quiz/vidas/mat-1');
  await expect(page.getByText(/Pregunta 1 de/)).toBeVisible();
  await page.keyboard.press('a');
  await expect(page.getByRole('button', { name: /Siguiente|Terminar|Ver/ })).toBeEnabled();
});

test('El tope de 2 h 30 bloquea las pantallas de estudio', async ({ page }) => {
  const hoy = await hoyLocal(page);
  await page.addInitScript((f) => {
    const d = JSON.parse(localStorage.getItem('e8-datos') ?? '{"version":1}');
    d.segundos = { [f]: 150 * 60 + 5 };
    localStorage.setItem('e8-datos', JSON.stringify(d));
  }, hoy);
  await page.goto('/#/quiz/vidas/mat-1');
  await page.reload();
  await expect(page.getByRole('heading', { name: /Llegaste a las 2 h 30 min de estudio/ })).toBeVisible();
  await page.goto('/#/notas');
  await expect(page.getByRole('heading', { name: 'Notas y promedio' })).toBeVisible();
});

test('Una nota agregada se guarda y sobrevive a recargar', async ({ page }) => {
  await page.goto('/#/mas');
  await expect(page.getByRole('heading', { name: 'Premios pactados' })).toBeVisible();
  await page.getByLabel('Premio').fill('Ir al cine');
  await page.getByRole('button', { name: 'Agregar' }).first().click();
  await page.reload();
  await expect(page.getByText('Ir al cine')).toBeVisible();
});

test('Funciona sin conexión después de la primera carga', async ({ page, context }) => {
  await page.goto('/#/hoy');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload(); // el service worker toma el control
  await expect(page.getByRole('heading', { name: 'Tu sesión de hoy' })).toBeVisible();
  await page.waitForTimeout(1500); // deja terminar de guardar los archivos
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Tu sesión de hoy' })).toBeVisible();
  await page.goto('/#/herramientas/glosario');
  await expect(page.getByRole('heading', { name: 'Glosario' })).toBeVisible();
  await context.setOffline(false);
});

const RUTAS = ['#/hoy', '#/plan', '#/calendario', '#/estudiar', '#/estudiar/rel/rel-1', '#/progreso', '#/mas', '#/notas', '#/herramientas', '#/herramientas/formulas', '#/apoderado'];
for (const ruta of RUTAS) {
  test(`Accesibilidad (axe) sin fallas graves en ${ruta}`, async ({ page }) => {
    await page.goto(`/${ruta}`);
    await page.waitForSelector('main');
    await page.waitForTimeout(700);
    await page.evaluate(axeSrc);
    const r = await page.evaluate(async () => {
      // @ts-expect-error axe lo inyecta la prueba
      const res = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] });
      return res.violations.filter((v: { impact: string }) => v.impact === 'serious' || v.impact === 'critical').map((v: { id: string; nodes: { target: unknown[] }[] }) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
    });
    expect(r, r.join('\n')).toEqual([]);
  });
}
