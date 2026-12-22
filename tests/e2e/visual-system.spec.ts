import { test, expect } from '@playwright/test';

test('tipografía: Archivo en cuerpo, titular y precio', async ({ page }) => {
  await page.goto('/');
  for (const selector of ['body', 'h1', '[data-hero-price]']) {
    const font = await page
      .locator(selector)
      .first()
      .evaluate((el) => getComputedStyle(el).fontFamily);
    expect(font, selector).toMatch(/^"?Archivo"?,/);
  }
});

test('tipografía: un único preload, Archivo (LCP)', async ({ page }) => {
  await page.goto('/');
  const preload = page.locator('link[rel="preload"][as="font"]');
  await expect(preload).toHaveCount(1);
  await expect(preload).toHaveAttribute('href', /Archivo-Variable.*\.woff2$/);
});

test('hero: banda de marca con el precio de partida en el primer fotograma', async ({ page }) => {
  await page.goto('/');

  const hero = page.locator('#top');
  await expect(hero.locator('[data-hero-price]')).toBeVisible();
  const styles = await hero.evaluate((el) => {
    const probe = document.createElement('span');
    probe.style.color = 'var(--ds-brand)';
    document.body.append(probe);
    const brand = getComputedStyle(probe).color;
    probe.remove();
    const title = el.querySelector('h1');
    if (!title) throw new Error('Falta el titular');
    return {
      brand,
      background: getComputedStyle(el).backgroundColor,
      image: getComputedStyle(el).backgroundImage,
      titleAnimation: getComputedStyle(title).animationName
    };
  });
  expect(styles.background).toBe(styles.brand);
  expect(styles.image).toBe('none');
  expect(styles.titleAnimation).toBe('none');
  await expect(page.locator('#metodo .ds-steps')).toBeVisible();
});

test('bloques: planos y sin desplazamiento al pasar el puntero', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');

  const homeRoute = page.locator('#servicios article[data-via]').first();
  expect(await homeRoute.evaluate((el) => getComputedStyle(el).boxShadow)).toBe('none');
  await homeRoute.hover();
  expect(await homeRoute.evaluate((el) => getComputedStyle(el).transform)).toBe('none');

  await page.goto('/referencias/');
  const linkedCard = page.locator('#main .ds-card--link').first();
  expect(await linkedCard.evaluate((el) => getComputedStyle(el).boxShadow)).toBe('none');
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
  await expect(card.locator('[data-project-type]')).toBeVisible();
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

test('catálogo: tres vías abiertas, separadas por la regla del sistema', async ({ page }) => {
  await page.goto('/servicios/');

  await expect(page.locator('[data-catalogo-item]')).toHaveCount(3);
  await expect(page.locator('[data-product-card]')).toHaveCount(0);
  for (const item of await page.locator('[data-catalogo-item]').all()) {
    await expect(item).toHaveClass(/ds-card--open/);
    const widths = await item.evaluate((el) => {
      const styles = getComputedStyle(el);
      return [styles.borderTopWidth, styles.borderLeftWidth].map(Number.parseFloat);
    });
    expect(widths[0]).toBeGreaterThan(0);
    expect(widths[1]).toBe(0);
  }
});

test('home: las secciones conservan su relación accesible con el encabezado', async ({ page }) => {
  await page.goto('/');

  for (const id of ['servicios', 'referencias', 'metodo', 'contacto']) {
    const section = page.locator(`#${id}`);
    const headingId = await section.getAttribute('aria-labelledby');
    expect(headingId).toBe(`${id}-heading`);
    await expect(section.locator(`h2#${headingId}`)).toBeVisible();
  }
});

for (const theme of ['light', 'dark'] as const) {
  test(`borde de tarjeta de VisualManual en ${theme}`, async ({ page }) => {
    await page.addInitScript((selectedTheme) => {
      localStorage.setItem('theme', selectedTheme);
    }, theme);
    await page.goto('/referencias/');

    const { actual, expected } = await page
      .locator('#main .ds-card--link')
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

test('cierre de contacto: banda de marca y formulario en Archivo', async ({ page }) => {
  await page.goto('/');

  const band = page.locator('#contacto');
  await expect(band).toBeVisible();
  await expect(band).toHaveClass(/ds-band--brand/);
  expect(await band.evaluate((el) => getComputedStyle(el).backgroundImage)).toBe('none');

  await page.goto('/contacto/');
  const inputFont = await page
    .locator('input[name="name"]')
    .evaluate((el) => getComputedStyle(el).fontFamily);
  expect(inputFont).toContain('Archivo');
});

for (const theme of ['light', 'dark'] as const) {
  test(`proceso ${theme}: marcadores de marca sin estado de progreso`, async ({ page }) => {
    await page.addInitScript((selectedTheme) => {
      localStorage.setItem('theme', selectedTheme);
    }, theme);
    await page.goto('/');

    const steps = page.locator('#steps > li');
    await expect(steps).toHaveCount(4);
    for (const step of await steps.all()) await expect(step).not.toHaveAttribute('aria-current');

    const marker = await steps.first().evaluate((el) => {
      const styles = getComputedStyle(el, '::before');
      return { background: styles.backgroundColor, foreground: styles.color };
    });
    const brand = await page.locator('#top').evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(marker.background).toBe(brand);
    expect(marker.foreground).not.toBe(marker.background);
  });
}
