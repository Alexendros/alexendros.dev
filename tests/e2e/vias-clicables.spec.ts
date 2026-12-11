import { expect, test } from '@playwright/test';

const vias = [
  {
    title: 'Revisar lo que ya existe',
    href: '/contacto/?motivo=propuestaComercial&origen=home&via=revisar'
  },
  {
    title: 'Crear una web o una tienda',
    href: '/contacto/?motivo=propuestaComercial&origen=home&via=crear'
  },
  {
    title: 'Sumar un programador al equipo',
    href: '/servicios/software-a-medida/'
  }
] as const;

test.describe('portada: vías accionables', () => {
  test('cada vía de #servicios enlaza a su destino con pista de CTA', async ({ page }) => {
    await page.goto('/');
    const tarjetas = page.locator('#servicios article[data-via]');
    await expect(tarjetas).toHaveCount(vias.length);

    for (const via of vias) {
      const tarjeta = tarjetas.filter({ hasText: via.title });
      await expect(tarjeta).toHaveCount(1);
      const enlace = tarjeta.locator('a[data-track-cta]');
      await expect(enlace).toHaveCount(1);
      await expect(enlace).toHaveAttribute('href', via.href);
      await expect(enlace).toHaveAttribute('data-track-cta', via.title);
    }
  });

  test('el enlace de cada vía ofrece un objetivo de al menos 44 px de alto', async ({ page }) => {
    await page.goto('/');
    const enlaces = page.locator('#servicios article[data-via] a[data-track-cta]');
    const boxes = await enlaces.evaluateAll((nodes) =>
      nodes.map((node) => {
        const rect = node.getBoundingClientRect();
        const after = getComputedStyle(node, '::after');
        return {
          title: node.textContent?.trim() ?? '',
          height: Math.max(rect.height, parseFloat(after.height) || 0)
        };
      })
    );
    expect(boxes.length).toBe(vias.length);
    for (const box of boxes) {
      expect(box.height, `${box.title} height`).toBeGreaterThanOrEqual(44);
    }
  });

  test('«Revisar lo que ya existe» abre contacto con la vía marcada', async ({ page }) => {
    await page.goto('/');
    await page
      .locator('#servicios')
      .getByRole('link', { name: 'Revisar lo que ya existe', exact: true })
      .click();

    await expect(page).toHaveURL(/\/contacto\/\?.*via=revisar/);
    await expect(page.locator('input[name="via"][value="revisar"]')).toBeChecked();
  });

  test('«Sumar un programador al equipo» abre la ficha de colaboración', async ({ page }) => {
    await page.goto('/');
    await page
      .locator('#servicios')
      .getByRole('link', { name: 'Sumar un programador al equipo', exact: true })
      .click();

    await expect(page).toHaveURL(/\/servicios\/software-a-medida\/$/);
    await expect(page.locator('h1')).toContainText('Colaboración en proyectos de programación');
  });
});
