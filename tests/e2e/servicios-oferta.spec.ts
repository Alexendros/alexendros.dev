import { expect, test, type Page } from '@playwright/test';
import { OFERTA } from '../../src/content/oferta';

const retiredSlugs = ['informe-comercial', 'cumplimiento-normativo', 'ciberseguridad'];

test('DIS-05: /servicios/ solo contiene catálogo, sin fichas de producto en índice', async ({
  page
}) => {
  await page.goto('/servicios/');
  await expect(page.locator('[data-paquete]')).toHaveCount(3);
  await expect(page.locator('[data-product-card]')).toHaveCount(0);
  for (const slug of retiredSlugs) {
    await expect(page.locator(`[data-product-card="${slug}"]`)).toHaveCount(0);
  }
  await expect(page.locator('[data-services-primary-action]')).toHaveCount(0);
  await expect(page.locator('[data-detail-island]')).toHaveCount(0);
  await expect(page.locator('[data-needs-configurator]')).toHaveCount(0);
  await expect(page.locator('#faq')).toHaveCount(0);
});

async function mainText(page: Page, route: string) {
  await page.goto(route);
  return page.locator('main h2, main h3, main p').evaluateAll((nodes) =>
    nodes
      // Los paquetes (decisión 0049) son el mismo componente en portada y catálogo.
      .filter((node) => !node.closest('[data-paquetes]'))
      .map((node) => (node.textContent ?? '').replace(/\s+/g, ' ').trim())
      .filter(Boolean)
  );
}

test('DIS-05: /servicios/ no repite encabezados ni párrafos principales de portada', async ({
  page
}) => {
  const homeText = new Set(await mainText(page, '/'));
  // Los nombres canónicos de las tres vías se comparten a propósito entre portada y
  // catálogo (decisión 0042): no son duplicación de contenido, sino la misma taxonomía.
  const nombresCanonicos = new Set<string>(OFERTA.map((item) => item.nombre));
  const duplicated = (await mainText(page, '/servicios/')).filter(
    (text) => homeText.has(text) && !nombresCanonicos.has(text)
  );
  expect(duplicated).toEqual([]);
});

test('DIS-05: /servicios/ enlaza la ficha publicada y el enlace mide 44 px de alto', async ({
  page
}) => {
  await page.goto('/servicios/');
  const link = page.getByRole('link', {
    name: 'Conocer más sobre Colaboración en proyectos de programación',
    exact: true
  });
  await expect(link).toHaveAttribute('href', '/servicios/software-a-medida/');
  const { height } = await link.evaluate((node) => node.getBoundingClientRect());
  expect(height).toBeGreaterThanOrEqual(44);
});
