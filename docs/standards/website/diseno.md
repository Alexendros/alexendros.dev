# Design system

### Propósito de este documento

- **Objetivo:** contrato vigente de tokens, tipografía, componentes y accesibilidad del portal.
- **Fuentes de verdad:** VisualManual (copia vendida en `src/styles/vendor/visualmanual/`), `src/styles/extension.css` y los componentes de `src/components/`.
- **Alcance:** documenta el sistema real. La vitrina viva es `/design-system` (noindex) en este repositorio. El subdominio `designsystem.alexendros.dev` (mismo proyecto Hobby `alexendros-dev`) reescribe `/` e `/index.html` hacia esa vitrina; en el host del subdominio, `/design-system` redirige a `/`. El 308 apex → subdominio solo se reactivará cuando el body del subdominio muestre `data-ds-vitrina` en producción (hoy el apex sirve la vitrina localmente).

## 1. Principios

1. **VisualManual es el sistema canónico** (decisión 0053). Colores, tipografía, medidas, temas y componentes salen de la copia vendida. No hay paleta, fuentes ni variantes propias.
2. **Lo que falta va aparte.** Las piezas que VisualManual no tiene viven en `src/styles/extension.css` o en el módulo CSS de su componente, hechas solo con tokens `--ds-*`.
3. **Una sola excepción de valor.** `extension.css` sube `--ds-control-height`, `--ds-control-height-sm` y `--ds-target-min` a 2.75rem (44 px) por accesibilidad. La lista es cerrada y la comprueba `pnpm check:visualmanual`.
4. **Reglas duras.** Sin colores literales, `@font-face` propias, `transition: all`, sombras de Tailwind ni `!important` fuera de la impresión.
5. **Accesibilidad medible.** Contraste ≥4.5:1 en texto y ≥3:1 en foco y bordes de control, objetivos táctiles ≥44 px y reduced motion en todo movimiento.

## 2. Hojas de estilo

| Orden | Fichero                          | Contenido                                                                       |
| ----- | -------------------------------- | ------------------------------------------------------------------------------- |
| 1     | `vendor/visualmanual/tokens.css` | Tokens `--ds-*` y temas                                                         |
| 2     | `vendor-components.css`          | `components.css` vendida, en `layer(vendor)`                                    |
| 3     | `global.css`                     | Utilidades de Tailwind con los nombres de VisualManual, base y roles de titular |
| 4     | `extension.css`                  | Excepción de 44 px, contenedores, cabecera, pie, pasos, prosa legal, impresión  |

`global.css` vacía los espacios de nombres de Tailwind (color, texto, radio, sombra, fuente) y expone solo los de VisualManual: una utilidad como `bg-blue-500` no genera nada. El orden de capas se declara en `src/lib/cspInline.ts`.

### Copia vendida

- **Versión:** 2.3.0, licencia MIT, byte a byte (`manifest.json` con `sha256` y `sri.json`). No se edita ni se enlaza el CDN: la CSP solo admite `style-src 'self'`.
- **Actualización:** sustituir los ficheros, recalcular `sha256` y `sri` del `manifest.json` y pasar `pnpm check:visualmanual`, que ejecuta el build.
- **Madurez de las piezas en uso (2.3.0):** `ds-prevnext`, `ds-carousel` y `ds-section-nav` (con `--index`) están en beta; `ds-term`, `ds-code-block`, `ds-code--scroll`, `ds-annotated`, `ds-stats` y `ds-card--fluid` son experimentales. `ds-card--fluid` se usa en todo el portal, porque la tarjeta base limita el ancho a 24rem; las demás, solo en `/aprende` (`ds-carousel` y `ds-stats` no se usan ahora). `src/aprende/integracion.test.ts` falla si una clase `ds-*` del marcado no existe en la hoja vendida o si otra pieza experimental sale de `/aprende`.

## 3. Tokens

- **Color:** neutro, sin acento. El botón primario es tinta invertida. El color queda para estados (`success`, `warning`, `danger`, `info`).
- **Tipografía:** Geist en todo, con un único preload; Geist Mono solo en código, datos y teclas. Pesos 400, 500 y 600.
- **Titulares:** H1 `xl` en móvil, `2xl` a partir de 40rem y `3xl` a partir de 64rem; H2 `lg` y `xl`; H3 `md`. Se aplican por elemento en la capa base: no hace falta clase.
- **Espacio y radio:** pasos `--ds-space-*`; radio de 8 px (`rounded-ds`).
- **Bordes:** `--ds-separator` divide regiones; `--ds-border` y `--ds-input` delimitan tarjetas y controles.
- **Movimiento:** `--ds-duration-fast`, `--ds-duration-base` y `--ds-ease-out`. Sin animaciones de entrada ni desplazamientos al pasar el puntero.

### Temas

`data-theme` vale `light` o `dark`; sin atributo manda `prefers-color-scheme`. El selector avanza sistema → claro → oscuro y salta los pasos que no cambian el aspecto. Los valores guardados antes de la decisión 0053 (`alexlight`, `alexdark`) se traducen al leerlos. `theme-color` se lee del `tokens.css` vendido.

## 4. Componentes

| Necesidad            | Pieza                                                                                           |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| Botón y CTA          | `Button.astro` → `ds-button`; `variant` primary, secondary, outline o ghost; `size` sm, md o lg |
| Tarjeta, panel       | `ds-card ds-card--fluid`                                                                        |
| Categoría o atributo | `ds-badge` neutra; los modificadores de color solo indican estado                               |
| Campo                | `ds-field` con `ds-input`, `ds-textarea` o `ds-checkbox`; error en `ds-error`                   |
| Aviso                | `ds-alert`                                                                                      |
| Preguntas frecuentes | `ds-details`                                                                                    |
| Menú móvil           | `ds-popover` como aspecto; lo abre `mobileMenu.ts` (foco, `inert`, Escape)                      |

- **Botón:** `href` lo convierte en enlace. `loading` usa `aria-busy` y `ds-spinner`. Los CTAs de Hero y `ContactCta` usan `Button.astro`.
- **Tarjeta enlazable:** el enlace del título se estira con `::after`; dentro no puede haber otro interactivo. Al pasar el puntero solo se subraya el título.
- **Foco:** un único outline de 2 px en `--ds-ring`, global. No crear sistemas de foco por componente.
- **Encabezados:** `SectionHeader.astro` (antetítulo, H2, descripción) en la portada; `PageHead.astro` en las páginas.
- **`Catalogo.astro`:** catálogo de `/servicios/`, sin importes. Con `items` vacío muestra un párrafo de estado.
- **Banner de cookies:** el DOM es de `vanilla-cookieconsent`; `cookieBanner.css` solo le asigna tokens `--ds-*`.

### Extensión propia

Piezas sin equivalente en VisualManual 2.3.0: contenedores (`.page-shell`, `.page-shell-narrow`, `.section-shell`), cabecera y pie, `.eyebrow`, `.steps`, `.flow-line`, `.icon-tile`, `.legal-prose` y el selector de vía del formulario (`ContactForm.module.css`). Si VisualManual incorpora una, se retira de aquí.

La cabecera es fija y plana sobre el lienzo, con un separador inferior y sin desenfoque. La navegación de escritorio entra desde `lg`.

## 5. Imágenes de marca

`pnpm gen:og` genera las imágenes sociales y el icono táctil con los tokens y la fuente de la copia vendida.

## 6. Verificación

- `pnpm check:visualmanual`: integridad de la copia, tokens inexistentes, valores reasignados, colores literales y fuentes propias.
- `pnpm check:contrast`: pares WCAG en claro y oscuro, y coincidencia de las dos variantes oscuras.
- `pnpm check:classes` y `pnpm lint:css`: clases del sistema anterior, sombras, movimiento y color.
- `tests/e2e/visualmanual-bridge.spec.ts`, `visual-system.spec.ts`, `button-ds.spec.ts` y `ds-form-badge-card.spec.ts`: valores computados en Chromium.
- `tests/e2e/ui-matrix.spec.ts` y axe: reflow, objetivos táctiles y accesibilidad.
