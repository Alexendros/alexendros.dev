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
      // Trinquete por carpeta (medido 2026-12-21): suben cuando suba la cobertura
      // real, nunca bajan. Sin umbral global: `scripts/` son sobre todo CLIs.
      thresholds: {
        'src/lib/**': { lines: 95, statements: 93, functions: 95, branches: 85 },
        'src/pages/api/**': { lines: 90, statements: 90, functions: 85, branches: 70 },
        'src/scripts/**': { lines: 90, statements: 88, functions: 88, branches: 75 },
        'src/aprende/**': { lines: 85, statements: 80, functions: 80, branches: 75 },
        'src/content/**': { lines: 90, statements: 85, functions: 95, branches: 70 }
      }
    }
  }
});
