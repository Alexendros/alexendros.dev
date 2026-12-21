import { test, expect } from '@playwright/test';

test('tipografía: Geist en cuerpo, titular y antetítulo', async ({ page }) => {
  await page.goto('/');
  for (const selector of ['body', 'h1', '#top .eyebrow']) {
    const font = await page
      .locator(selector)
      .first()
      .evaluate((el) => getComputedStyle(el).fontFamily);
    expect(font, selector).toMatch(/^"?Geist"?,/);
  }
});

test('tipografía: un único preload, Geist (LCP)', async ({ page }) => {
  await page.goto('/');
  const preload = page.locator('link[rel="preload"][as="font"]');
  await expect(preload).toHaveCount(1);
  await expect(preload).toHaveAttribute('href', /Geist-Variable.*\.woff2$/);
});

test('hero: dos columnas, esquema del método y fondo liso', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('#top [data-flow]')).toHaveCount(1);
  await expect(page.locator('#top [data-terminal-prompt]')).toHaveCount(0);
  const grid = await page.evaluate(
    () => getComputedStyle(document.body, '::before').backgroundImage
  );
  const processSurface = page.locator('#metodo .steps');
  await expect(processSurface).toBeVisible();

  expect(grid).toBe('none');
});

test('tarjetas: sombra del sistema y sin desplazamiento al pasar el puntero', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');

  const homeRoute = page.locator('#servicios article[data-via]').first();
  await expect(homeRoute.locator('.ds-badge').first()).toBeVisible();
  expect(await homeRoute.evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe('none');
  await homeRoute.hover();
  expect(await homeRoute.evaluate((el) => getComputedStyle(el).transform)).toBe('none');

  await page.goto('/servicios/');
  const linkedCard = page.locator('[data-catalogo-item]').first();
  expect(await linkedCard.evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe('none');
  await linkedCard.hover();
  await page.waitForTimeout(250);
  expect(await linkedCard.evaluate((el) => getComputedStyle(el).transform)).toBe('none');
});

test('cards enlazables: reduced motion elimina la elevación por movimiento', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/servicios/');

  const card = page.locator('[data-catalogo-item]').first();
  await card.hover();
  expect(await card.evaluate((el) => getComputedStyle(el).transform)).toBe('none');
  expect(await card.evaluate((el) => getComputedStyle(el).transitionProperty)).not.toContain(
    'transform'
  );
  expect(await page.locator('html').evaluate((el) => getComputedStyle(el).scrollBehavior)).toBe(
    'auto'
  );
});

test('referencias: tipología visible e imagen sin zoom', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/referencias/');

  const card = page.locator('#main .ds-card').first();
  await expect(card.locator('[data-project-type]')).toHaveClass(/ds-badge/);
  await card.hover();
  expect(await card.locator('img').evaluate((el) => getComputedStyle(el).transform)).toBe('none');
});

test('cabecera: plana sobre el lienzo, sin desenfoque, y foco con anillo', async ({ page }) => {
  await page.goto('/');

  const styles = await page.locator('#site-header').evaluate((el) => {
    const computed = getComputedStyle(el);
    return {
      backdrop: computed.backdropFilter,
      background: computed.backgroundColor,
      canvas: getComputedStyle(document.body).backgroundColor
    };
  });
  expect(styles.backdrop).toBe('none');
  expect(styles.background).toBe(styles.canvas);

  const contactCta = page.locator('#site-header a.ds-button');
  await contactCta.focus();
  expect(await contactCta.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
});

test('catálogo: tres vías conservan sus superficies', async ({ page }) => {
  await page.goto('/servicios/');

  const catalogItems = page.locator('[data-catalogo-item]');
  await expect(catalogItems).toHaveCount(3);
  await expect(page.locator('[data-product-card]')).toHaveCount(0);

  const surfaces = await catalogItems.evaluateAll((elements) =>
    elements.map((element) => {
      const styles = getComputedStyle(element);
      return { background: styles.backgroundColor, border: styles.borderTopColor };
    })
  );

  for (const surface of surfaces) {
    expect(surface.background).not.toBe('rgba(0, 0, 0, 0)');
    expect(surface.border).not.toBe('rgba(0, 0, 0, 0)');
  }
});

test('badges: neutras, sin color de marca', async ({ page }) => {
  await page.goto('/');
  const classes = await page
    .locator('#servicios .ds-badge')
    .evaluateAll((nodes) => nodes.map((node) => node.className));
  expect(classes.length).toBeGreaterThan(0);
  for (const value of classes) expect(value).not.toMatch(/ds-badge--/);
});

test('home: cuatro encabezados compartidos conservan su relación accesible', async ({ page }) => {
  await page.goto('/');

  const headers = page.locator('[data-section-header]');
  await expect(headers).toHaveCount(4);
  for (const id of ['servicios', 'referencias', 'metodo', 'contacto']) {
    const section = page.locator(`#${id}`);
    const headingId = await section.getAttribute('aria-labelledby');
    expect(headingId).toBe(`${id}-heading`);
    await expect(section.locator(`[data-section-header] h2#${headingId}`)).toBeVisible();
  }
});

for (const theme of ['light', 'dark'] as const) {
  test(`borde de tarjeta de VisualManual en ${theme}`, async ({ page }) => {
    await page.addInitScript((selectedTheme) => {
      localStorage.setItem('theme', selectedTheme);
    }, theme);
    await page.goto('/servicios/');

    const { actual, expected } = await page
      .locator('[data-catalogo-item]')
      .first()
      .evaluate((el) => {
        const probe = document.createElement('span');
        probe.style.color = 'var(--ds-border)';
        document.body.append(probe);
        const color = getComputedStyle(probe).color;
        probe.remove();
        return { actual: getComputedStyle(el).borderColor, expected: color };
      });
    expect(actual).toBe(expected);
  });
}

test('cierre de contacto: tarjeta lisa y formulario en Geist', async ({ page }) => {
  await page.goto('/');

  const panel = page.locator('#contacto [data-contact-panel]');
  await expect(panel).toBeVisible();
  await expect(panel).toHaveClass(/ds-card/);
  expect(await panel.evaluate((el) => getComputedStyle(el).backgroundImage)).toBe('none');
  const background = await panel.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(background).not.toBe('rgba(0, 0, 0, 0)');

  await page.goto('/contacto/');
  const inputFont = await page
    .locator('input[name="name"]')
    .evaluate((el) => getComputedStyle(el).fontFamily);
  expect(inputFont).toContain('Geist');
});

for (const theme of ['light', 'dark'] as const) {
  test(`proceso ${theme}: marcadores en tinta sin estado de progreso`, async ({ page }) => {
    await page.addInitScript((selectedTheme) => {
      localStorage.setItem('theme', selectedTheme);
    }, theme);
    await page.goto('/');

    const steps = page.locator('#steps .step');
    await expect(steps).toHaveCount(4);
    for (let index = 0; index < 4; index += 1) {
      await expect(steps.nth(index)).toHaveAttribute('data-content', String(index + 1));
      await expect(steps.nth(index)).not.toHaveAttribute('aria-current');
    }

    const marker = await steps.first().evaluate((el) => {
      const styles = getComputedStyle(el, '::before');
      return { background: styles.backgroundColor, foreground: styles.color };
    });
    const primary = await page
      .locator('#top .ds-button')
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(marker.background).toBe(primary);
    expect(marker.foreground).not.toBe(marker.background);
  });
}
