import { expect, test, type Page } from '@playwright/test';

/**
 * Botón de VisualManual: el CTA de portada usa la tinta del sistema y mide al
 * menos 44 px; la vitrina expone cuatro variantes y tres tamaños con el
 * componente real; el foco es un único outline sólido de 2px.
 */

async function tokenColor(page: Page, token: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement('span');
    probe.style.color = `var(${name})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, token);
}

/** Enfoca por teclado hasta que el elemento activo case con el selector. */
async function tabUntil(page: Page, selector: string): Promise<void> {
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  for (let step = 0; step < 180; step += 1) {
    await page.keyboard.press('Tab');
    const matched = await page.evaluate(
      (value) => document.activeElement?.matches(value) ?? false,
      selector
    );
    if (matched) return;
  }
  throw new Error(`El foco por teclado no alcanzó ${selector}`);
}

test('portada: el CTA principal usa la tinta de VisualManual y mide 44px', async ({ page }) => {
  await page.goto('/');

  const cta = page.getByRole('link', { name: 'Solicitar propuesta', exact: true }).first();
  await expect(cta).toHaveClass(/ds-button/);
  await expect(cta).toHaveClass(/ds-button--lg/);

  const box = await cta.boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(44);

  const styles = await cta.evaluate((element) => {
    const computed = getComputedStyle(element);
    return { background: computed.backgroundColor, color: computed.color };
  });
  // Sobre la banda ámbar el botón invierte la marca: fondo de tinta, texto ámbar.
  expect(styles.background).toBe(await tokenColor(page, '--ds-brand-foreground'));
  expect(styles.color).toBe(await tokenColor(page, '--ds-brand'));
});

test('vitrina: cuatro variantes y tres tamaños, todos de al menos 44px', async ({ page }) => {
  await page.goto('/design-system/');

  const botones = page.locator('[data-ds-button-matrix] .ds-button');
  await expect(botones).toHaveCount(12);

  for (const variant of ['primary', 'secondary', 'outline', 'ghost'] as const) {
    for (const size of ['sm', 'md', 'lg'] as const) {
      const boton = botones.filter({ hasText: `${variant} ${size}` });
      await expect(boton).toHaveCount(1);
      const altura = await boton.evaluate((element) => element.getBoundingClientRect().height);
      expect(altura, `${variant} ${size}`).toBeGreaterThanOrEqual(44);
    }
  }

  await expect(botones.filter({ hasText: 'secondary sm' })).toHaveClass(/ds-button--secondary/);
  await expect(botones.filter({ hasText: 'outline sm' })).toHaveClass(/ds-button--outline/);
  await expect(botones.filter({ hasText: 'ghost sm' })).toHaveClass(/ds-button--ghost/);
});

test('foco por teclado: outline sólido de 2px y sin segundo anillo', async ({ page }) => {
  await page.goto('/design-system/');

  await tabUntil(page, '[data-ds-button-matrix] .ds-button');
  const foco = await page.evaluate(() => {
    const element = document.activeElement;
    if (!(element instanceof HTMLElement)) return null;
    const computed = getComputedStyle(element);
    return {
      outlineStyle: computed.outlineStyle,
      outlineWidth: computed.outlineWidth,
      outlineOffset: computed.outlineOffset,
      boxShadow: computed.boxShadow
    };
  });

  expect(foco).not.toBeNull();
  expect(foco?.outlineStyle).toBe('solid');
  expect(foco?.outlineWidth).toBe('2px');
  expect(foco?.outlineOffset).toBe('2px');
  expect(foco?.boxShadow).toBe('none');
});
