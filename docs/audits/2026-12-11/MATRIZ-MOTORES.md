# Matriz de motores — 2026-12-11

### Propósito de este documento

- **Objetivos:** dejar constancia de la verificación en un motor distinto de Chromium (issue #232) y del bloqueo de WebKit.
- **Estructura:** método → resultado Firefox → estado WebKit → pendiente humano.
- **Contenido a integrar según contexto:** actualizar cuando WebKit pueda ejecutarse y cuando haya una pasada con lector de pantalla.

## Método

- Build estático servido con `serve` en `:4341` (`playwright.matrix.config.ts`), sin reconstruir.
- Seis suites: `a11y` (axe en 20 rutas × 2 temas), `chrome`, `cp09-a11y-ux` (teclado, foco, reflujo, zoom), `home-grid-nav` (sin scroll horizontal a 320, 390 y 768 px), `skip-link` y `objetivos-tactiles` (44 px).
- Comando: `pnpm build && bash scripts/audit/browser-matrix.sh firefox`.
- Fuera del CI: Playwright descarga el motor y, en Linux sin dependencias de sistema, su instalación exige `sudo`.

## Resultado en Firefox

```
78 passed (40.7s)
```

- axe: 0 violaciones en las 20 rutas y en ambos temas.
- Sin scroll horizontal a 320 px; skip link, menú, foco y objetivos táctiles se comportan igual que en Chromium.
- No se detectaron diferencias de render que exigieran cambios de código.

## Estado de WebKit

El motor se descarga, pero no arranca en este host: faltan `libicu74`, `libxml2` y `libflite1`, y `playwright install-deps` requiere `sudo`. `scripts/audit/browser-matrix.sh webkit` falla en todas las pruebas por el arranque, no por el sitio. Queda pendiente hasta disponer de esas dependencias o de un entorno con ellas (CI con imagen oficial o máquina macOS).

## Pendiente que no se puede automatizar

- Recorrido completo con NVDA o VoiceOver: menú, formulario, banner de cookies y FAQ.
- Dispositivo táctil real para 1.4.13 y 2.5.7.

La matriz WCAG sigue sin acreditar conformidad hasta cerrar esos dos puntos.
