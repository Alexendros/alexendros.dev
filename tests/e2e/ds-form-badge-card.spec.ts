import { expect, test, type Page } from '@playwright/test';

/**
 * Campos, insignias y fichas migrados a VisualManual (issue #254, fases 2-4).
 * La paridad de aspecto se mide en el navegador contra los tokens del sitio:
 * el formulario conserva borde, radio, fondo y altura; la insignia de portada
 * mantiene el par `--brand-soft`/`--accent-fg`; la ficha de referencias, su
 * borde y su sombra con el hover correspondiente.
 */

/** Color computado de un token del sitio, resuelto en el propio documento. */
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

/** Sombra computada de un token del sitio. */
async function tokenShadow(page: Page, token: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement('span');
    probe.style.boxShadow = `var(${name})`;
    document.body.append(probe);
    const shadow = getComputedStyle(probe).boxShadow;
    probe.remove();
    return shadow;
  }, token);
}

test('formulario: input y textarea conservan borde, radio, fondo y altura', async ({ page }) => {
  await page.goto('/contacto/');

  const borde = await tokenColor(page, '--border-strong');
  const fondo = await tokenColor(page, '--card');

  const input = page.locator('#contact-name');
  await expect(input).toHaveClass(/ds-input/);

  const caja = await input.boundingBox();
  expect(caja?.height).toBeGreaterThanOrEqual(44);

  const estilosInput = await input.evaluate((element) => {
    const computed = getComputedStyle(element);
    return {
      border: computed.borderTopColor,
      borderRadius: computed.borderTopLeftRadius,
      background: computed.backgroundColor
    };
  });
  expect(estilosInput.border).toBe(borde);
  expect(estilosInput.borderRadius).toBe('10px');
  expect(estilosInput.background).toBe(fondo);

  const textarea = page.locator('#contact-message');
  await expect(textarea).toHaveClass(/ds-textarea/);

  const cajaTextarea = await textarea.boundingBox();
  expect(cajaTextarea?.height).toBeGreaterThanOrEqual(44);

  const estilosTextarea = await textarea.evaluate((element) => {
    const computed = getComputedStyle(element);
    return {
      border: computed.borderTopColor,
      borderRadius: computed.borderTopLeftRadius,
      background: computed.backgroundColor
    };
  });
  expect(estilosTextarea.border).toBe(borde);
  expect(estilosTextarea.borderRadius).toBe('10px');
  expect(estilosTextarea.background).toBe(fondo);
});

test('formulario: el foco dibuja un outline sólido de 2px', async ({ page }) => {
  await page.goto('/contacto/');

  const foco = await tokenColor(page, '--focus-color');
  const input = page.locator('#contact-name');
  await input.focus();

  const estilos = await input.evaluate((element) => {
    const computed = getComputedStyle(element);
    return {
      style: computed.outlineStyle,
      width: computed.outlineWidth,
      color: computed.outlineColor,
      offset: computed.outlineOffset
    };
  });
  expect(estilos.style).toBe('solid');
  expect(estilos.width).toBe('2px');
  expect(estilos.color).toBe(foco);
  expect(estilos.offset).toBe('2px');
});

test('portada: la insignia usa el par --brand-soft / --accent-fg', async ({ page }) => {
  await page.goto('/');

  const badge = page.locator('#servicios article .ds-badge').first();
  await expect(badge).toHaveClass(/badge-brand/);

  const estilos = await badge.evaluate((element) => {
    const computed = getComputedStyle(element);
    return { background: computed.backgroundColor, color: computed.color };
  });
  expect(estilos.background).toBe(await tokenColor(page, '--brand-soft'));
  expect(estilos.color).toBe(await tokenColor(page, '--accent-fg'));
});

test('referencias: la ficha conserva borde y sombra, y el hover sube la sombra', async ({
  page
}) => {
  await page.goto('/referencias/');

  const card = page.locator('#main .ds-card').first();
  await expect(card).toBeVisible();

  const estilos = await card.evaluate((element) => {
    const computed = getComputedStyle(element);
    return { border: computed.borderTopColor, shadow: computed.boxShadow };
  });
  expect(estilos.border).toBe(await tokenColor(page, '--border-card'));
  expect(estilos.shadow).toBe(await tokenShadow(page, '--shadow-1'));

  await card.hover();
  await expect
    .poll(async () => card.evaluate((element) => getComputedStyle(element).boxShadow))
    .toBe(await tokenShadow(page, '--shadow-2'));
});
