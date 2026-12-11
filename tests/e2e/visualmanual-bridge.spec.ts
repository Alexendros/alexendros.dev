import { expect, test } from '@playwright/test';

/**
 * Puente VisualManual → Alexendros (issue #253): los tokens --ds-* deben
 * resolver a la tipografía, los radios, el acento y las superficies del sitio,
 * sin descargar Geist ni adoptar el violeta de la copia vendida.
 */

async function colorOf(page: import('@playwright/test').Page, property: string): Promise<string> {
  return page.evaluate((token) => {
    const probe = document.createElement('span');
    probe.style.color = `var(${token})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, property);
}

test('puente VisualManual: tipografía, radios, controles y acento propios', async ({ page }) => {
  await page.goto('/');

  const tokens = await page.locator('html').evaluate((element) => {
    const styles = getComputedStyle(element);
    return {
      fontSans: styles.getPropertyValue('--ds-font-sans').trim(),
      fontMono: styles.getPropertyValue('--ds-font-mono').trim(),
      controlHeight: styles.getPropertyValue('--ds-control-height').trim(),
      controlHeightSm: styles.getPropertyValue('--ds-control-height-sm').trim(),
      radius: styles.getPropertyValue('--ds-radius').trim()
    };
  });

  expect(tokens.fontSans).toContain('Plus Jakarta');
  expect(tokens.fontSans).not.toContain('Geist');
  expect(tokens.fontMono).not.toContain('Geist');
  expect(tokens.controlHeight).toBe('2.75rem');
  expect(tokens.controlHeightSm).toBe('2.75rem');
  expect(parseFloat(tokens.controlHeight)).toBeGreaterThanOrEqual(2.75);
  // El CSS minificado puede escribir `.75rem`: se compara el valor, no el texto.
  expect(tokens.radius).toMatch(/rem$/);
  expect(parseFloat(tokens.radius)).toBe(0.75);

  const dsAccent = await colorOf(page, '--ds-accent');
  const brand = await colorOf(page, '--brand');
  expect(dsAccent).toBe(brand);
});

test('puente VisualManual: el fondo ds sigue al tema oscuro', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('theme', 'alexdark');
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'alexdark');

  const dsBackground = await colorOf(page, '--ds-background');
  const background = await colorOf(page, '--bg');
  expect(dsBackground).toBe(background);

  const dsForeground = await colorOf(page, '--ds-foreground');
  const foreground = await colorOf(page, '--fg');
  expect(dsForeground).toBe(foreground);
});

test('puente VisualManual: ninguna fuente Geist se descarga', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });

  const geistFonts = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .map((entry) => entry.name)
      .filter((url) => /\.woff2(?:$|\?)/i.test(url) && /geist/i.test(url))
  );

  expect(geistFonts).toEqual([]);
});
