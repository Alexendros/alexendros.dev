import { test, expect } from '@playwright/test';

/** Ruta formativa /aprende (decisiones 0043–0045). */
const paginas = ['/aprende/', '/aprende/1-programa/', '/aprende/3-servicio/', '/aprende/glosario/'];

test.describe('aprende', () => {
  for (const ruta of paginas) {
    test(`${ruta} sin desbordamiento horizontal en móvil`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(ruta);
      const sobra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(sobra).toBeLessThanOrEqual(0);
    });
  }

  test('los términos muestran su definición al enfocarlos', async ({ page }) => {
    await page.goto('/aprende/3-servicio/');
    const termino = page.locator('main .seccion .ds-term').first();
    await termino.focus();
    const tip = page.locator('.aprende-tip');
    await expect(tip).toBeVisible();
    const id = await termino.getAttribute('aria-describedby');
    expect(await page.locator(`#${id}`).count()).toBe(1);
    await page.keyboard.press('Escape');
    await expect(tip).toBeHidden();
  });

  test('el selector recomienda lenguaje y tipo de solución', async ({ page }) => {
    await page.goto('/aprende/1-programa/');
    for (const [n, v] of [
      ['datos', 'texto'],
      ['porta', 'host'],
      ['mant', 'yo'],
      ['disparo', 'periodico']
    ]) {
      await page.locator(`input[name="${n}"][value="${v}"]`).check({ force: true });
    }
    await expect(page.locator('[data-r="lenguaje"]')).toHaveText('Bash');
    await expect(page.locator('[data-r="solucion"]')).toContainText('temporizador');
  });

  test('el repaso corrige y suma aciertos', async ({ page }) => {
    await page.goto('/aprende/3-servicio/');
    const preguntas = page.locator('fieldset[data-correcta]');
    const total = await preguntas.count();
    for (let i = 0; i < total; i++) {
      const p = preguntas.nth(i);
      const correcta = await p.getAttribute('data-correcta');
      await p.locator(`input[value="${correcta}"]`).check({ force: true });
    }
    await expect(page.locator('[data-total-texto]')).toHaveText(
      `Has acertado ${total} de ${total}.`
    );
  });

  test('la búsqueda del glosario filtra y cuenta', async ({ page }) => {
    await page.goto('/aprende/glosario/');
    await page.locator('[data-buscar]').fill('systemd');
    await expect(page.locator('[data-contador]')).not.toContainText('127 de 127');
    await expect(page.locator('#systemd')).toBeVisible();
  });

  test('enlaces internos relativos y canónico en el subdominio', async ({ page }) => {
    await page.goto('/aprende/3-servicio/');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://aprende.alexendros.dev/3-servicio/'
    );
    const absolutos = await page.locator('main a[href^="/aprende"]').count();
    expect(absolutos).toBe(0);
    await page.locator('a[rel="next"]').click();
    await expect(page).toHaveURL(/\/aprende\/4-aplicacion\/$/);
  });
});
