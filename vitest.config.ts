import { defineConfig } from 'vitest/config';

/**
 * Dos proyectos:
 * - `unit`: lógica en Node; los ficheros que necesitan DOM lo piden con
 *   `// @vitest-environment happy-dom`.
 * - `astro`: componentes `.astro` con la Container API. Usa la config de Vite de
 *   Astro (vitest.astro.config.ts), que fija `__DEPLOY_TARGET__` en compilación;
 *   por eso va aparte y solo recoge `*.astro.test.ts`.
 */
export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
          exclude: ['**/*.astro.test.ts', '**/node_modules/**'],
          environment: 'node'
        }
      },
      './vitest.astro.config.ts'
    ],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts', 'scripts/**/*.{ts,mjs,mts}'],
      exclude: ['**/*.test.ts', 'src/env.d.ts'],
      reporter: ['text-summary', 'html', 'json-summary'],
      // Trinquete: suben cuando suba la cobertura real, nunca bajan.
      thresholds: {}
    }
  }
});
