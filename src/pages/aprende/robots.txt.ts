import type { APIRoute } from 'astro';
import { ORIGEN_APRENDE } from '../../aprende/ruta';

/** robots.txt de aprende.alexendros.dev (servido en la raíz del subdominio). */
export const GET: APIRoute = () =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${ORIGEN_APRENDE}/sitemap.xml\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
