/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

export default getViteConfig({
  test: {
    name: 'astro',
    include: ['src/**/*.astro.test.ts'],
    environment: 'node',
    // Layout.astro lee el fondo con `tokens.css?raw`: sin esto Vitest la vacía.
    css: { include: [/tokens\.css/] }
  }
});
