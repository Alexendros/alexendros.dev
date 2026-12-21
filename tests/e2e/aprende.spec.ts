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

  test('portada: índice de los ocho temas, todos visibles y enlazados', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/aprende/');
    await expect(page.getByRole('navigation', { name: 'Aprende' })).toBeVisible();
    const temas = page.locator('.ruta-tema');
    await expect(temas).toHaveCount(8);
    const enlaces = page.locator('.ruta-tema-titulo a');
    await expect(enlaces).toHaveCount(8);
    for (const a of await enlaces.all()) await expect(a).toBeVisible();
    // Sin desbordamiento horizontal en móvil.
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      390
    );
    await enlaces.first().click();
    await expect(page).toHaveURL(/\/aprende\/1-programa\/$/);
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

  test('repetir el repaso no reemite aprende_repaso_completado pero sí actualiza el progreso', async ({
    page
  }) => {
    // Registra las llamadas a window.va (cola de Vercel Analytics) y stubbea /_vercel/*.
    await page.addInitScript(() => {
      const w = window as unknown as { va: (...a: unknown[]) => void; __vaLlamadas: unknown[][] };
      w.__vaLlamadas = [];
      w.va = (...a: unknown[]) => {
        w.__vaLlamadas.push(a);
      };
      localStorage.setItem('aprende_progreso', '{}');
    });
    await page.context().route(
      (url) => url.pathname.startsWith('/_vercel'),
      (route) =>
        route.fulfill({ status: 200, contentType: 'application/javascript', body: '/* e2e */' })
    );
    // /aprende no muestra el CMP: se fija el consentimiento de analítica con la cookie
    // en formato del CMP (sin revision, readConsent toma la versión vigente).
    await page.context().addCookies([
      {
        name: 'consent_v1',
        value: encodeURIComponent(
          JSON.stringify({
            categories: ['necessary', 'analytics'],
            consentTimestamp: new Date().toISOString()
          })
        ),
        url: 'http://127.0.0.1:4321'
      }
    ]);
    await page.goto('/aprende/3-servicio/');

    const bloque = page.locator('[data-repaso]');
    const num = (await bloque.getAttribute('data-repaso')) ?? '';
    const preguntas = bloque.locator('fieldset[data-correcta]');
    const total = await preguntas.count();
    const completados = () =>
      page.evaluate(() =>
        (window as unknown as { __vaLlamadas: unknown[][] }).__vaLlamadas
          .filter((a) => a[0] === 'event')
          .map((a) => a[1] as { name: string; data?: Record<string, unknown> })
          .filter((e) => e.name === 'aprende_repaso_completado')
      );
    const progreso = () =>
      page.evaluate(
        (n) => JSON.parse(localStorage.getItem('aprende_progreso') ?? '{}')[n] ?? null,
        num
      );
    const responder = async (fallarPrimera: boolean) => {
      for (let i = 0; i < total; i++) {
        const p = preguntas.nth(i);
        const correcta = Number(await p.getAttribute('data-correcta'));
        const valor = fallarPrimera && i === 0 ? (correcta + 1) % 2 : correcta;
        await p.locator(`input[value="${valor}"]`).check({ force: true });
      }
    };

    await responder(true);
    await expect(bloque.locator('[data-total-texto]')).toHaveText(
      `Has acertado ${total - 1} de ${total}.`
    );
    await expect.poll(completados).toHaveLength(1);
    expect((await completados())[0].data).toEqual({ tema: num, aciertos: total - 1, total });
    expect(await progreso()).toEqual({ aciertos: total - 1, total });

    await bloque.locator('[data-repetir]').click();
    await responder(false);
    await expect(bloque.locator('[data-total-texto]')).toHaveText(
      `Has acertado ${total} de ${total}.`
    );
    await expect.poll(progreso).toEqual({ aciertos: total, total });
    expect(await completados()).toHaveLength(1);
  });

  for (const tema of ['light', 'dark']) {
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
      // Incluye el índice de secciones con la sección activa (visualmanual#117).
      const resultados = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(resultados.violations).toEqual([]);
    });
  }

  test('oscuro del sistema sin tema guardado: superficies de VisualManual y axe limpio', async ({
    page
  }) => {
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
    await page.goto('/aprende/3-servicio/#repaso');
    expect(await page.locator('html').getAttribute('data-theme')).toBeNull();
    // La media query debe dar el mismo resultado que data-theme="dark".
    const superficies = () =>
      page.evaluate(() => {
        const probe = document.createElement('div');
        document.body.append(probe);
        const colores = [
          '--ds-background',
          '--ds-wash',
          '--ds-separator',
          '--ds-popover',
          '--ds-popover-foreground'
        ].map((token) => {
          probe.style.backgroundColor = `var(${token})`;
          return getComputedStyle(probe).backgroundColor;
        });
        probe.remove();
        return colores;
      });
    const sistema = await superficies();
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    expect(await superficies()).toEqual(sistema);
    await page.evaluate(() => document.documentElement.removeAttribute('data-theme'));
    const resultados = await new AxeBuilder({ page })
      .include('nav.ds-section-nav')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(resultados.violations).toEqual([]);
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
