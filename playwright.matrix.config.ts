import { defineConfig } from '@playwright/test';

/**
 * Configuración de la matriz de motores (issue #232).
 *
 * Sirve el build ya generado en el puerto 4341 para no chocar con la suite
 * principal (4321) y no reconstruye: `pnpm build` se ejecuta antes a mano.
 * El motor se elige con `--browser=firefox` o `--browser=webkit`.
 */
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  reporter: 'list',
  webServer: {
    command: 'pnpm exec serve .vercel/output/static -l 4341 --no-clipboard',
    url: 'http://127.0.0.1:4341',
    reuseExistingServer: true,
    timeout: 120_000
  },
  use: {
    baseURL: 'http://127.0.0.1:4341'
  }
});
