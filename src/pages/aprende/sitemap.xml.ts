import type { APIRoute } from 'astro';
import { canonica, PAGINAS } from '../../aprende/ruta';

/** Sitemap propio de aprende.alexendros.dev; el del apex excluye /aprende. */
export const GET: APIRoute = () => {
  const urls = PAGINAS.map((p) => `  <url><loc>${canonica(p)}</loc></url>`).join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
  );
};
