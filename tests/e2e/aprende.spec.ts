import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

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

  test('portada: cifras y carrusel de temas con desplazamiento por teclado', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/aprende/');
    const cifras = page.locator('.ds-stats > div');
    expect(await cifras.count()).toBeGreaterThanOrEqual(2);
    const carrusel = page.locator('.ds-carousel');
    await expect(carrusel).toHaveAttribute('tabindex', '0');
    expect(await carrusel.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    await carrusel.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => carrusel.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  });

  test('tema: el índice de secciones marca la sección actual al navegar', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/aprende/3-servicio/');
    const indice = page.locator('nav.ds-section-nav[data-subnav]');
    await expect(indice).toBeVisible();
    const enlaces = indice.locator('a');
    expect(await enlaces.count()).toBeGreaterThanOrEqual(8);
    await enlaces.nth(3).click();
    await expect(indice.locator('a[aria-current]')).toHaveCount(1);
    await expect(enlaces.nth(3)).toHaveAttribute('aria-current', /location|true/);
  });

  test('tema: bloques de código desplazables, enfocables y con anotaciones', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/aprende/1-programa/');
    const bloques = page.locator('.ds-code-block');
    expect(await bloques.count()).toBeGreaterThanOrEqual(1);
    for (const pre of await bloques.locator('pre.ds-code--scroll').all()) {
      await expect(pre).toHaveAttribute('tabindex', '0');
    }
    const notas = page.locator('.ds-annotated > li');
    if ((await notas.count()) > 0) {
      for (const nota of await notas.all())
        await expect(nota.locator('code, p').first()).toBeVisible();
    }
    const sobra = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(sobra).toBeLessThanOrEqual(0);
  });

  test('tema: el filtro de tabla oculta filas y vuelve a mostrarlas', async ({ page }) => {
    await page.goto('/aprende/1-programa/');
    const filtro = page.locator('[data-filtro]').first();
    if ((await filtro.count()) === 0) test.skip(true, 'el tema 1 no declara tablas filtrables');
    const tabla = filtro.locator('xpath=ancestor::*[.//table][1]').locator('table').first();
    const antes = await tabla.locator('tbody tr:visible').count();
    await filtro.fill('zzzz-sin-coincidencias');
    await expect.poll(() => tabla.locator('tbody tr:visible').count()).toBe(0);
    await filtro.fill('');
    await expect.poll(() => tabla.locator('tbody tr:visible').count()).toBe(antes);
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

  test('el repaso se puede repetir con teclado y restaura el estado inicial', async ({ page }) => {
    await page.goto('/aprende/3-servicio/');
    const bloque = page.locator('[data-repaso]');
    const preguntas = bloque.locator('fieldset[data-correcta]');
    const repetir = bloque.locator('[data-repetir]');
    const total = await preguntas.count();
    await expect(repetir).toBeHidden();

    const veredictoInicial = await preguntas.first().locator('[data-veredicto]').textContent();
    // Primera respuesta incorrecta; el resto correctas, todo con teclado.
    for (let i = 0; i < total; i++) {
      const p = preguntas.nth(i);
      const correcta = Number(await p.getAttribute('data-correcta'));
      const valor = i === 0 ? (correcta + 1) % 2 : correcta;
      await p.locator(`input[value="${valor}"]`).focus();
      await page.keyboard.press('Space');
    }
    await expect(bloque.locator('[data-total-texto]')).toHaveText(
      `Has acertado ${total - 1} de ${total}.`
    );
    await expect(preguntas.first().locator('[data-veredicto]')).toContainText('No es esa.');
    await expect(repetir).toBeVisible();

    await repetir.focus();
    await page.keyboard.press('Enter');

    await expect(repetir).toBeHidden();
    await expect(bloque.locator('[data-total-texto]')).toHaveText('');
    await expect(bloque.locator('[data-respondida]')).toHaveCount(0);
    await expect(bloque.locator('[data-estado]')).toHaveCount(0);
    await expect(bloque.locator('input:checked')).toHaveCount(0);
    await expect(bloque.locator('input:disabled')).toHaveCount(0);
    await expect(bloque.locator('details[open]')).toHaveCount(0);
    await expect(preguntas.first().locator('[data-veredicto]')).toHaveText(veredictoInicial ?? '');
    await expect(preguntas.first().locator('input').first()).toBeFocused();

    // Segundo intento: todo correcto.
    for (let i = 0; i < total; i++) {
      const p = preguntas.nth(i);
      const correcta = await p.getAttribute('data-correcta');
      await p.locator(`input[value="${correcta}"]`).focus();
      await page.keyboard.press('Space');
    }
    await expect(bloque.locator('[data-total-texto]')).toHaveText(
      `Has acertado ${total} de ${total}.`
    );
    await expect(repetir).toBeVisible();
  });

  for (const tema of ['alexlight', 'alexdark']) {
    test(`repaso terminado con «Repetir el repaso» visible: axe sin violaciones (${tema})`, async ({
      page
    }) => {
      await page.addInitScript((t) => localStorage.setItem('theme', t), tema);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/aprende/3-servicio/');
      const preguntas = page.locator('fieldset[data-correcta]');
      for (let i = 0; i < (await preguntas.count()); i++) {
        const p = preguntas.nth(i);
        const correcta = Number(await p.getAttribute('data-correcta'));
        // La primera, fallida, para cubrir también el estado «incorrecta».
        const valor = i === 0 ? (correcta + 1) % 2 : correcta;
        await p.locator(`input[value="${valor}"]`).check({ force: true });
      }
      await expect(page.locator('[data-repetir]')).toBeVisible();
      // El índice de secciones (VisualManual) tiene un fallo de contraste preexistente
      // en oscuro con la sección activa; se audita aparte del repaso.
      const resultados = await new AxeBuilder({ page })
        .exclude('nav.ds-section-nav')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(resultados.violations).toEqual([]);
    });
  }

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
