import { expect, test, type Page } from '@playwright/test';

/**
 * Campos, insignias y fichas de VisualManual: lo que pinta el navegador son los
 * tokens del sistema, sin reglas de paridad propias.
 */

/** Color computado de un token, resuelto en el propio documento. */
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

/** Sombra computada de un token. */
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

test('formulario: input y textarea usan borde, radio, fondo y altura del sistema', async ({
  page
}) => {
  await page.goto('/contacto/');

  const borde = await tokenColor(page, '--ds-input');
  const fondo = await tokenColor(page, '--ds-background');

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
  expect(estilosInput.borderRadius).toBe('8px');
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
  expect(estilosTextarea.borderRadius).toBe('8px');
  expect(estilosTextarea.background).toBe(fondo);
});

test('formulario: el foco dibuja un outline sólido de 2px', async ({ page }) => {
  await page.goto('/contacto/');

  const foco = await tokenColor(page, '--ds-ring');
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

test('portada: la insignia es neutra', async ({ page }) => {
  await page.goto('/');

  const badge = page.locator('#servicios article .ds-badge').first();

  const estilos = await badge.evaluate((element) => {
    const computed = getComputedStyle(element);
    return { background: computed.backgroundColor, color: computed.color };
  });
  expect(estilos.background).toBe(await tokenColor(page, '--ds-secondary'));
  expect(estilos.color).toBe(await tokenColor(page, '--ds-secondary-foreground'));
});

test('referencias: la ficha usa borde y sombra del sistema, sin elevarse al pasar el puntero', async ({
  page
}) => {
  await page.goto('/referencias/');

  const card = page.locator('#main .ds-card').first();
  await expect(card).toBeVisible();

  const estilos = await card.evaluate((element) => {
    const computed = getComputedStyle(element);
    return { border: computed.borderTopColor, shadow: computed.boxShadow };
  });
  expect(estilos.border).toBe(await tokenColor(page, '--ds-border'));
  expect(estilos.shadow).toBe(await tokenShadow(page, '--ds-shadow'));

  await card.hover();
  await page.waitForTimeout(250);
  expect(await card.evaluate((element) => getComputedStyle(element).boxShadow)).toBe(
    estilos.shadow
  );
});
