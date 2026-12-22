import { expect, test, type Page } from '@playwright/test';

/**
 * VisualManual es el único sistema: los valores que pinta el portal son los de
 * la copia vendida. La extensión propia solo sube los controles a 44 px.
 */

async function token(page: Page, name: string): Promise<string> {
  return page.evaluate(
    (property) => getComputedStyle(document.documentElement).getPropertyValue(property).trim(),
    name
  );
}

test('VisualManual: Archivo, canto recto y controles de 44 px', async ({ page }) => {
  await page.goto('/');
  expect(await token(page, '--ds-font-sans')).toContain('Archivo');
  expect(await token(page, '--ds-font-mono')).toContain('Geist Mono');
  expect(parseFloat(await token(page, '--ds-radius'))).toBe(0);
  for (const name of ['--ds-control-height', '--ds-control-height-sm', '--ds-target-min']) {
    expect(await token(page, name), name).toBe('2.75rem');
  }
});

for (const theme of ['light', 'dark'] as const) {
  test(`VisualManual: página, banda y botón con los colores de marca (${theme})`, async ({
    page
  }) => {
    await page.addInitScript((value) => localStorage.setItem('theme', value), theme);
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

    const colors = await page.evaluate(() => {
      const resolve = (name: string) => {
        const probe = document.createElement('span');
        probe.style.color = `var(${name})`;
        document.body.append(probe);
        const color = getComputedStyle(probe).color;
        probe.remove();
        return color;
      };
      const body = getComputedStyle(document.body);
      const button = document.querySelector('#top .ds-button');
      const hero = document.querySelector('#top');
      if (!button || !hero) throw new Error('Falta la banda o el CTA de portada');
      return {
        actual: [
          body.backgroundColor,
          body.color,
          getComputedStyle(hero).backgroundColor,
          getComputedStyle(button).backgroundColor
        ],
        expected: ['--ds-background', '--ds-foreground', '--ds-brand', '--ds-brand-foreground'].map(
          resolve
        )
      };
    });
    expect(colors.actual).toEqual(colors.expected);
  });
}

test('un tema guardado con el nombre anterior se conserva', async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('sembrado')) {
      localStorage.setItem('theme', 'alexdark');
      sessionStorage.setItem('sembrado', '1');
    }
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');
});

test('solo se descargan las fuentes de VisualManual, del propio origen', async ({
  page,
  baseURL
}) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const fonts = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .map((entry) => entry.name)
      .filter((url) => /\.woff2(?:$|\?)/i.test(url))
  );
  expect(fonts.length).toBeGreaterThan(0);
  for (const url of fonts) {
    expect(url).toMatch(/(?:archivo|geistmono)/i);
    expect(url.startsWith(baseURL ?? '')).toBe(true);
  }
});
