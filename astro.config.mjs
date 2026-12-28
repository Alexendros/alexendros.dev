import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import amplify from '@aws-amplifygen3/adapter-astro';
import { deployTarget } from './scripts/lib/deploy-target.mjs';
import { lastmodForSitemapUrl } from './src/lib/sitemapLastmod.ts';

// Migración Vercel → AWS Amplify: `DEPLOY_TARGET=amplify` construye para Amplify;
// sin la variable el build sigue siendo el de Vercel (producción actual).
const target = deployTarget();
const isAmplify = target === 'amplify';

export default defineConfig({
  trailingSlash: 'always',
  site: 'https://alexendros.dev',
  integrations: [
    sitemap({
      filter: (page) =>
        !page.includes('/design-system') &&
        !page.includes('/designsystem') &&
        !page.includes('/sobre-mi') &&
        !page.includes('/aprende/'),
      serialize(item) {
        const lastmod = lastmodForSitemapUrl(item.url);
        return lastmod ? { ...item, lastmod } : item;
      }
    })
  ],
  // Sitio estático (Astro 7): prerender por defecto; API con prerender = false.
  output: 'static',
  // scripts/fix-vercel-runtime.mjs alinea el runtime de las funciones con
  // package.json#engines.node, la fuente de verdad del repo.
  adapter: isAmplify
    ? // Cabeceras, redirecciones y subdominios los añade al manifiesto del CDN
      // scripts/amplify-manifest.mjs (desde vercel.json y src/lib/csp.ts), sin
      // middleware: no gasta cómputo por visita.
      amplify()
    : vercel({
        maxDuration: 10,
        // Sin Image Optimization on-demand de Vercel: las fichas se optimizan en el build.
        imageService: false
      }),
  build: {
    // Externaliza estilos a /_astro/*.css (CSP style-src sin unsafe-inline).
    inlineStylesheets: 'never'
  },
  // sharp en build para Image de astro:assets; sin superficie /_image en runtime
  // (scripts/strip-function-image.mjs retira ruta y restos del trace).
  image: { service: { entrypoint: 'astro/assets/services/sharp' } },
  vite: {
    plugins: [tailwindcss()],
    // Una hoja por entrada: menos CSS render-blocking en cascada (LHCI).
    // assetsInlineLimit 0: evita que Vite/Astro incrusten chunks JS <4KB
    // como <script type="module"> inline; esos quedan bloqueados por CSP
    // (script-src solo admite 'self' + hash del theme-init).
    build: { cssMinify: true, cssCodeSplit: false, assetsInlineLimit: 0 },
    // Expone VERCEL al prerender estático: en builds locales/CI y en Amplify queda
    // vacío y Layout.astro omite los scripts /_vercel/* (que allí darían 404).
    define: {
      __IS_VERCEL__: JSON.stringify(!!process.env.VERCEL && !isAmplify),
      __DEPLOY_TARGET__: JSON.stringify(target)
    }
  }
});
