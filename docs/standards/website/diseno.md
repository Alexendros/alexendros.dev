# Design system

### Propósito de este documento

- **Objetivo:** contrato vigente de tokens, tipografía, componentes y accesibilidad del portal.
- **Fuentes de verdad:** `src/styles/global.css` y los componentes de `src/components/`.
- **Alcance:** documenta el sistema real. La vitrina viva es `/design-system` (noindex) en este repositorio. El subdominio `designsystem.alexendros.dev` (mismo proyecto Hobby `alexendros-dev`) reescribe `/` e `/index.html` hacia esa vitrina; en el host del subdominio, `/design-system` redirige a `/`. El 308 apex → subdominio solo se reactivará cuando el body del subdominio muestre `data-ds-vitrina` en producción (hoy el apex sirve la vitrina localmente).

## 1. Principios

1. **Fuente única.** La paleta iris y melocotón, en claro y en oscuro, vive en `src/styles/global.css` (`@theme`, `@layer theme` y `@layer components`). El selector sigue ciclando sistema, `alexlight` y `alexdark`.
2. **Tokens en una capa.** La paleta iris y melocotón, en claro y en oscuro, vive en `@layer theme` de `src/styles/global.css`. Tailwind solo referencia semánticos (`--bg`, `--fg`, `--fg-muted`, `--brand`, `--brand-hover`, `--brand-fg`, `--brand-soft`, `--peach`, `--border-color`, `--border-card`, `--border-strong`, `--card`, `--danger`, `--success`, `--bg-subtle`, `--scrim`, `--focus-ring`, `--shadow-*`). `--border` es el grosor (`1px`); `--color-border` referencia `--border-color`, `--color-border-card` referencia `--border-card` y `--color-border-strong` referencia `--border-strong`. `--color-accent` es el melocotón y solo se usa en subrayados decorativos.
3. **Reglas duras.** Sin `!important` fuera de la excepción de impresión, `transition: all`, colores literales fuera de las capas autorizadas, sombras Tailwind prohibidas por `check:classes` ni `font-size` literal donde exista `--step-*`.
4. **Temas coherentes.** El selector avanza sistema → `alexlight` → `alexdark` y salta cualquier paso que no cambie el aspecto (p. ej. `alexdark` → sistema con OS oscuro), para que ningún clic sea nulo. Persiste en `localStorage` y el script inline de `src/scripts/theme-init.js` (inyectado en `Layout.astro`) evita el parpadeo. Las variantes oscuras por media query y `data-theme` deben contener los mismos valores; `check:contrast` las compara.
5. **Accesibilidad medible.** Contraste ≥4.5:1 para texto y ≥3:1 para foco e indicadores no textuales necesarios, objetivos táctiles ≥44px en acciones de contenido y reduced motion en todo movimiento.
6. **Movimiento acotado.** Solo `transform`/`opacity`; hover de cards únicamente con `(hover: hover)` y `prefers-reduced-motion: no-preference`. Las sombras y bordes cambian sin animación. Con reduced motion, `html` usa `scroll-behavior: auto`. Todas las duraciones y curvas salen de VisualManual: `--ds-duration-fast` (150 ms), `--ds-duration-base` (250 ms) y `--ds-ease-out`; con reduced motion los tokens bajan a 0.01 ms. Los escalonados y el periodo de `.flow-pulse` se derivan con `calc()` de esos tokens. Única excepción: el spinner del botón (700 ms `linear`, rotación continua).
7. **Frontera global/módulo.** `global.css` contiene tokens y patrones con varios consumidores (p. ej. `.title-accent`, `.surface-panel`, `.surface-inset`, `.heading-2`, `.steps-column`, `.section-more-link`, `.cards a`). Las reglas específicas viven en `Component.module.css` (p. ej. `PageHead.module.css`) y se importan como `import styles from './Component.module.css'`, usando `styles.clase` o `styles['clase-kebab']`. Los tests usan IDs/`data-*`, nunca los nombres hash generados. No se usan `@apply` ni estilos inline. No se inventan módulos de página que solo dupliquen un patrón global.

## 2. Tokens

### Tipografía

- **Plus Jakarta Sans Variable** (`--font-sans`): cuerpo y controles. Se autoaloja con `@fontsource-variable/plus-jakarta-sans`; el archivo latin variable tiene preload en `Layout.astro`.
- **Space Grotesk** (`--font-display`): titulares y marca. Se autoaloja con `@fontsource/space-grotesk`, solo peso 700, con preload en `Layout.astro` (elemento LCP de texto).
- **Mono de sistema** (`--font-mono`): cejas, código y metadatos (`ui-monospace` + respaldo). Sin descarga de fuente mono para no competir con el LCP. La ceja va en minúsculas y en color de marca.
- **Escala:** `--step--1…--step-4` fluida mediante `clamp`; Tailwind la expone como `text-step--1…4`. Roles: H1 de página `text-step-3`; H2 de sección `text-step-2`; título de card/H3 `text-step-1`; cuerpo `text-step-0`; secundario/help/meta `text-step--1`. El H1 del hero usa la familia de titulares, `text-balance` y peso 700, con `text-4xl`, `sm:text-5xl` y `lg:text-6xl`.
- **Lectura:** `--leading-body`, `--leading-tight`, `--tracking-eyebrow` y `--measure` (66ch). La prosa legal usa `.legal-prose`.
- **Licencias:** Plus Jakarta y Space Grotesk usan SIL OFL 1.1; se conservan los avisos Fontsource. No se cargan Google Fonts.

### Espaciado y radios

- `--space-page-x` (1rem), `--space-section-y` (`clamp(4rem, 6vw, 6rem)`), `--space-block` (2.5rem), `--space-stack` (2rem), `--space-card` (1.5rem), `--space-gap` (1.5rem).
- Shells: `.page-shell` (índices `max-w-6xl`), `.page-shell-narrow` (fichas/contacto `max-w-3xl`), `.section-shell` (secciones de home). Sustituyen `py-16 md:py-24` / `py-20` ad hoc en el portal comercial.
- Radios: `--radius-control` (superficie menos 2px), `--radius-surface` (0.75rem → cards, diálogo y menú; clase `.radius-surface`), `--radius-panel` (1.5rem → cierre de contacto; clase `.radius-panel`).
- **Anti-patrones:** no `py-16 md:py-24` en páginas comerciales; no `text-sm`/`text-xs` donde exista `text-step--1`; no `rounded-2xl` en cards; no un modificador `/N` sobre un color que es `var()`.

### Superficie, elevación y color

- `--shadow-1` y `--shadow-2`: elevación. El hover de una ficha pasa a `--shadow-2` sin animar la sombra ni mover la ficha.
- `--surface-chrome` y `--surface-chrome-glass`: velo de la cabecera. El vidrio mezcla `--bg` al 92 % para que el titular no se lea detrás, con `backdrop-filter: blur(8px)`.
- `--surface-header` / `--surface-header-glass`: alias del velo.
- `--gradient-section`: gradiente del cierre de contacto, derivado de `bg`, `bg-subtle` y `card`.
- `--scrim`: overlay del diálogo y del aviso de cookies.

### Bordes

Jerarquía de tres niveles, con un token por función; no se reutiliza el mismo borde para todo.

- `--border-color`: separador sutil. Dibuja divisiones de cabecera, pie, FAQ y bordes de imágenes. Deliberadamente por debajo de 3:1, porque no delimita un control ni una superficie enfocable.
- `--border-card`: borde de tarjeta, ≥3:1 contra `--card` y contra `--bg` (regla de VisualManual, issue #252). Lo consumen `.ds-card`, `.surface-raised`, `.surface-panel` y `.surface-inset`; `check:contrast` valida los dos pares.
- `--border-strong`: borde de control (inputs, checkbox, variante secondary), ≥3:1 contra `--card` y `--bg`.

Valores: claro `--border-card: oklch(66% 0.012 280)` (3,10:1 sobre card, 3,01:1 sobre fondo); oscuro `--border-card: oklch(52% 0.02 280)` (3,28:1 sobre card, 3,53:1 sobre fondo). Las dos variantes oscuras (`@media (prefers-color-scheme: dark)` y `:root[data-theme='alexdark']`) llevan el mismo valor.

### Sistema base: VisualManual (copia vendida)

- **Versión:** 2.3.0, licencia MIT. Copia byte a byte en `src/styles/vendor/visualmanual/` (`tokens.css`, `components.css`, fuentes Geist, `LICENSE`, `sri.json` y `manifest.json` con versión y `sha256`).
- **Carga:** `Layout.astro` importa `tokens.css` **antes** de `global.css`, de modo que los tokens `--ds-*` existen y la paleta propia puede mapearlos. `components.css` entra por `src/styles/vendor-components.css` con `@import … layer(vendor)`, también antes de `global.css`: la capa `vendor` se declara en `src/lib/cspInline.ts` después de `base` y antes de `components`/`utilities`, de modo que el reset de Tailwind no anula los componentes y lo propio y las utilidades ganan sin `!important`.
- **Alcance:** el sitio no adopta la identidad de VisualManual. Geist y el acento violeta no se usan: `--ds-font-sans`, `--ds-accent` y el resto se puentean a la paleta y tipografía propias en la capa de personalización.
- **Capa propia:** `src/styles/alexendros.css` se importa **después** de `global.css` y mapea los `--ds-*` a los tokens del sitio: superficies y texto (`--bg`, `--bg-subtle`, `--fg`, `--fg-muted`, `--card`, `--border-card`, `--border-strong`, `--focus-color`), marca (`--brand`, `--brand-hover`, `--brand-fg`, `--bg-subtle`, `--fg`), escala tipográfica (`--step-*`) y radios (`--radius-surface`, `--radius-control`). En VisualManual `--ds-muted` es una superficie, no un color de texto: se mapea a `--bg-subtle`, y el texto secundario queda en `--ds-muted-foreground` → `--fg-muted`. Las fases 2-4 añaden `--ds-card-foreground` → `--fg`, `--ds-shadow` → `--shadow-1` y `--ds-destructive` → `--danger`. Los estados completan el mapa con tokens propios (contraste AA en `check:contrast`): `--ds-warning`/`--ds-info` y sus `*-soft` → `--warning`, `--info`, `--warning-soft`, `--info-soft`; `--ds-success-soft`/`--ds-danger-soft` → `--success-soft`/`--danger-soft`; `--ds-destructive-hover`/`-foreground` → `--danger-hover`/`--danger-fg`; `--ds-scrim` → `--scrim`, velo siempre oscuro basado en `--bg-night`. `check:visualmanual` exige que todo `--ds-*` que el vendor oscurece esté en `:root` y, con el mismo valor, en el bloque `@media (prefers-color-scheme: dark)`. No edita los ficheros de `vendor/visualmanual/`, que siguen intactos byte a byte, y conserva la regla dura de objetivos táctiles en 44px (`--ds-control-height: 2.75rem`).
- **Actualización:** subir de versión exige sustituir los ficheros, recalcular `sha256` y `sri` del `manifest.json` y pasar `pnpm check:visualmanual`, que ejecuta el build. Nunca se enlaza la raíz del CDN ni se sirve la hoja externa: la CSP solo admite `style-src 'self'`.
- **Piezas de /aprende (madurez en VisualManual 2.3.0):** `ds-prevnext` (anterior y siguiente, nacida en /aprende) y `ds-carousel` y `ds-section-nav` (con `--index`) están en beta; `ds-term`, `ds-code-block`, `ds-code--scroll`, `ds-annotated`, `ds-stats` y `ds-card--fluid` son experimentales. Desde diciembre de 2026 la portada de `/aprende` es un índice en lista y ya no usa `ds-carousel` ni `ds-stats`. Solo `/aprende` usa las demás; cualquier otra página que las adopte debe registrarlo aquí. La prueba `src/aprende/integracion.test.ts` falla si una clase `ds-*` del marcado no existe en la hoja vendida.

## 3. Componentes y patrones

### Foco

`.focus-ring:focus-visible` y los botones aplican un solo outline de 2px en `--focus-color`. No hay un segundo anillo de sombra. No crear sistemas de foco por componente.

### Button

- **Migración (issue #254):** `Button.astro` emite `ds-button`, `ds-button--outline` para secondary y `ds-button--ghost` para ghost, más `data-size`. La capa `vendor` aporta la base; un bloque de **paridad sin capa** en `alexendros.css` reproduce el aspecto previo de `.btn*` sin `!important` ni colores literales.
- **API:** `href?` renderiza `<a>` o `<button>`; `variant: 'primary'|'secondary'|'ghost'`; `size: 'sm'|'md'|'lg'`; `type?`, `disabled?`, `loading?` y atributos nativos.
- **Variantes:** primary pinta fondo `--brand` y texto `--brand-fg`, y en hover `--brand-hover`. Secondary (`ds-button--outline`) usa borde `--border-strong`, fondo `--bg` y texto `--fg`; en hover, fondo `--brand-soft` y texto `--accent-fg`. Ghost usa texto `--fg-muted` y hover `--primary-ghost`/`--fg`. El hover solo se aplica con puntero (`@media (hover: hover)`), como antes.
- **Paridad conservada:** altura mínima 44px, `max-width: 100%`, padding `0.5rem 1rem` (md `0.75rem 1.5rem`, lg `0.875rem 2rem`), radio `--radius-control` (10px), tipografía `1rem` / `--step--1` / `--step-1`, interlineado 1.2 y separación de 8px. `sm` también mide 44px: la regla dura de objetivos táctiles manda sobre la densidad visual de VisualManual (su `--ds-control-height-sm` propio era 2rem; aquí se mapea a 2.75rem). Divergencias asumidas: `sm` crece de 36px a 44px y el radio se queda en 10px aunque `--ds-radius` sea 12px, para no alterar la geometría existente.
- **Estados:** disabled usa el atributo nativo o `aria-disabled` en enlaces, con opacidad 0.5 y sin eventos de puntero; loading usa `aria-busy`, deshabilita el botón, recupera la opacidad plena y muestra `styles.spinner` desde `Button.module.css`, con animación solo si el movimiento está permitido. El foco sigue siendo un único `outline` de 2px con `--focus-color` (clase `.focus-ring`), sin segundo anillo de sombra.
- **Uso:** no anidar interactivos ni duplicar manualmente una variante cuando se puede usar `Button.astro`.

#### Gobernanza de CTAs

- **Obligatorio:** el Hero y los CTAs de conversión de página usan `Button.astro` (API canónica). En home, `ContactCta` se incluye por coherencia de conversión.
- **Prohibido** en el markup fuente de esas superficies: clases `btn`, `btn-primary`, `btn-outline`, `btn-ghost`, `btn-lg` (u otras `btn-*`) sin pasar por el componente.
- **Gate:** `pnpm check:classes` escanea solo el markup fuente de `Hero.astro` y `ContactCta.astro`. No escanea `Button.astro` ni la vitrina `/design-system` (el componente emite `btn*` internamente).
- **Lista blanca (sin gate; idéntica a `BTN_WHITELIST_EXCEPTIONS` en `check-classes.mjs`):** `Header.astro` (CTA Contacto de chrome), `SkipLink.astro`, submit de `ContactForm.astro`, `Paquetes.astro`, enlaces «más» de listados en home (`Servicios.astro`, `Referencias.astro`, `Metodo.astro`).

### Inputs y textarea (issue #254, fase 2)

`ContactForm.astro` emite `ds-input` y `ds-textarea` conservando `validator`, `w-full` y `h-32`. La base la aporta la capa `vendor`; el bloque de paridad sin capa de `alexendros.css` recupera el aspecto de `.input`/`.textarea`.

| Propiedad        | Antes (`.input` / `.textarea`)          | Después (`ds-input` / `ds-textarea`)   |
| ---------------- | --------------------------------------- | -------------------------------------- |
| `width`          | `100%`                                  | `100%`                                 |
| `min-height`     | input `2.75rem`; textarea sin tope      | igual (`min-height: auto` en textarea) |
| `padding`        | `0.5rem 0.75rem`                        | igual                                  |
| `border`         | `1px solid --border-strong`             | igual                                  |
| `border-radius`  | `--radius-control` (10px)               | igual                                  |
| `background`     | `--card`                                | igual                                  |
| `color`          | `--fg`                                  | igual                                  |
| `font-size`      | heredado (16px)                         | heredado (`inherit`)                   |
| `line-height`    | heredado (25,6px)                       | heredado (`inherit`)                   |
| `::placeholder`  | `currentColor` al 50 %                  | igual                                  |
| `:focus-visible` | outline 2px `--focus-color`, offset 2px | igual                                  |
| `:user-invalid`  | outline 2px `--danger`, offset 1px      | igual                                  |

Divergencias conservadas (y por qué):

- El vendor pinta el fondo con `--ds-background` y el radio con `--ds-radius` (12px), y su textarea fija `min-height: 6.5rem`: el alto del mensaje sigue viniendo de `h-32`.
- El vendor tiñe el borde con `--ds-danger` cuando el script marca `aria-invalid`; el aviso previo era solo el contorno de `:user-invalid`, así que el borde se devuelve a `--border-strong`. Con el campo inválido **enfocado** gana `:focus-visible` (marca el color de foco), igual que antes.
- El vendor pinta el placeholder opaco con `--ds-muted-foreground`; se conserva el 50 % de `currentColor` de Tailwind.
- El vendor añade una transición de 180ms a `background-color`, `color` y `border-color`. Al cambiar de tema esos tres valores ahora se funden en vez de saltar; es la única diferencia perceptible y solo dura la transición.
- El checkbox de consentimiento se migra aparte, en la fase 5 (abajo).

### Badges (issue #254, fase 3)

La base pasa de `badge` a `ds-badge` en `Hero.astro`, `ContactCta.astro`, `Servicios.astro` y `ProjectCard.astro`. Los modificadores (`badge-brand`, `badge-ghost`, `badge-outline`, `badge-peach`, `badge-sm`, `badge-xs`) se mantienen en el markup y viven con la base en el bloque de paridad.

| Propiedad       | Antes (`.badge`)                                   | Después (`ds-badge`) |
| --------------- | -------------------------------------------------- | -------------------- |
| `display`       | `inline-flex`                                      | igual                |
| `align-items`   | `center`                                           | igual                |
| `border`        | `1px solid transparent`                            | igual                |
| `border-radius` | `999px`                                            | igual                |
| `padding`       | `0.125rem 0.75rem`                                 | igual                |
| `font-size`     | `0.75rem`                                          | igual                |
| `font-weight`   | `500` (utilidad `font-normal` puede bajarlo a 400) | igual                |
| `line-height`   | `1.4`                                              | igual                |
| `min-height`    | `auto`                                             | igual                |
| `background`    | transparente salvo modificador                     | igual                |

El vendor mide 24px de alto, usa `--ds-text-sm` (hasta 16px), interlineado 1 y fondo `--ds-secondary`; todo eso se revierte. `badge-sm` y `badge-xs` no tienen reglas propias: nunca las tuvieron y se conservan como marcadores inertes. No se reescriben `color` ni `font-weight` en la base para que `text-muted` y `font-normal` sigan ganando como antes.

### Cards (issue #254, fase 4)

`ProjectCard.astro`, `ServiceCard.astro` y la cuadrícula de `Servicios.astro` pasan de `surface-card` a `ds-card`, conservando `group relative flex h-full flex-col radius-surface` y (`p-6` / `min-w-0`). `.surface-raised`, `.surface-panel` y `.surface-inset` no se migran: tienen sombras, padding o radios propios.

| Propiedad                           | Antes (`.surface-card`)                 | Después (`ds-card`)   |
| ----------------------------------- | --------------------------------------- | --------------------- |
| `border`                            | `1px solid --border-card`               | igual                 |
| `background`                        | `--card`                                | igual                 |
| `box-shadow`                        | `--shadow-1`                            | igual                 |
| `hover` (puntero)                   | `--shadow-2`                            | igual                 |
| `border-radius`                     | del consumidor (`radius-surface`, 12px) | igual                 |
| `padding`                           | del consumidor (`p-6`)                  | igual                 |
| `max-width`                         | sin límite                              | sin límite (`none`)   |
| `color`, `font-size`, `line-height` | heredados                               | heredados (`inherit`) |

El vendor limita el ancho a 24rem, añade `padding: 1.5rem`, usa `--ds-shadow` (literal de `tokens.css`) y fija `--ds-card-foreground`. Por eso la ficha se declara en `@layer components` —el mismo sitio que tenía `.surface-card`— y no sin capa: así `p-6` y `radius-surface` de las utilidades siguen ganando y la capa `components` ya está por encima de `vendor` en el orden declarado, sin `!important`. Es la única pieza que no va en el bloque sin capa, y es deliberado.

### Piezas heredadas (fase 5)

Se retiran las últimas clases heredadas de DaisyUI y sus reglas en `global.css`:

| Componente          | Antes                                             | Después                                                                                                         |
| ------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `Faq.astro`         | `details.faq-item` (filete inferior)              | `details.ds-details` en rejilla `gap-3`; `Faq.module.css` añade el indicador +/- y quita el tope `--ds-measure` |
| `Paquetes.astro`    | `card surface-raised` + `card-body/title/actions` | `ds-card flex h-full flex-col gap-4 radius-surface p-6`                                                         |
| `Header.astro`      | `ul.menu.surface-raised` (menú móvil)             | `ul.ds-popover` con utilidades de lista; el foco y el 44 px apuntan a `#mobile-nav a`                           |
| `ContactForm.astro` | `input.checkbox` dibujado (1,25rem)               | `label.ds-checkbox` con la casilla nativa de 1,5rem; relleno `--brand` y `:user-invalid` en el módulo           |

- El menú móvil usa `ds-popover` solo como aspecto: sigue abriéndose con `hidden` y `mobileMenu.ts` (foco, `inert`, Escape), sin el atributo `popover`, para conservar el contrato de los e2e.
- El vendor pinta `ds-details` y `ds-popover` con `--ds-card`/`--ds-popover` y `--ds-border`, ya puenteados a `--card` y `--border-card`; la sombra es `--ds-shadow` → `--shadow-1`, igual que `.surface-raised`.
- `Paquetes` hereda el hover `--shadow-2` del bloque de paridad de `.ds-card`. Sigue oculto mientras `paquetesPublicados` es falso.
- **Gate:** `check:classes` falla si el markup de `src/` vuelve a usar `faq-item`, `card`, `card-body`, `card-title`, `card-actions`, `menu`, `menu-horizontal` o `checkbox`, y si `global.css` vuelve a definir esos selectores.

### Fuera de alcance

El diálogo del banner de cookies no se migra: su DOM y su CSS los genera `vanilla-cookieconsent` (`cookieBanner.css`), no expone clases `ds-*` y la CSP solo admite estilos propios. Se mantiene tal cual.

### Link

- **API:** `href`, `variant: 'inline'|'nav'|'arrow'`, `current?` y atributos nativos.
- `current` emite `aria-current="page"`; `arrow` añade icono oculto al nombre accesible.
- Los enlaces en prosa mantienen subrayado. El foco usa `.focus-ring`.

### Badges y eyebrows

- La base es `ds-badge` y los modificadores siguen en `alexendros.css` (bloque de paridad). Categoría de home: `badge-brand`. Atributos y condiciones: `badge-ghost` con `text-muted`. Tipología de referencias: `badge-outline`.
- No usar badges como enlaces.
- `.eyebrow` es mono, en minúsculas y en color de marca. El texto ya trae el prefijo; la clase no añade otro. No existe un componente `Eyebrow.astro`.

### Composición y encabezados

Énfasis melocotón: no se usa como color de texto. El texto queda en `--fg` y el subrayado decorativo usa `var(--color-accent)` vía `.title-accent` en titulares de página (`/servicios/`, `/referencias/`, `/metodologia/`).

`SectionHeader.astro` encapsula eyebrow + H2 + descripción opcional para Servicios, Referencias, Método y Contacto de home. Recibe `id`, `eyebrow`, `title` y `description?`; sus reglas específicas se importan desde `SectionHeader.module.css`. Cada sección conserva `aria-labelledby`.

`PageHead` permanece separado porque usa H1. `Section`, `Container`, `Stack` y `Grid` no son componentes vigentes; no reintroducir wrappers sin consumidores reales.

### SkipLink

Primer foco de la página, salta a `#main`, visible con teclado y por encima de la cabecera. No reordenar en `Layout.astro`.

### Hero y cierre de contacto

- H1 y copy fijos, sin rotación. Los CTAs del Hero y de `ContactCta` usan `Button.astro`.
- El hero es de dos columnas: el texto y el diagrama del método real (los cuatro pasos), con un pulso de `transform` y `opacity`.
- El fondo de página es liso (`--bg`). No hay rejilla. La cabecera es un velo fijo. El cierre de contacto conserva `--gradient-section` y un resplandor `.glow`. El pie usa `.footer-veil`.
- La entrada `.rise-1…4` (solo hero) usa `transform`/`opacity` con `--ds-duration-base` (250 ms). Las secciones usan `data-reveal` y `.is-in`. Con reduced motion no hay animación y el contenido sigue visible. Sin View Transitions ni librerías de motion.

### Cards y elevación

- `.surface-raised`: borde, `--card` y `--shadow-1` para bloques informativos. Los bloques no interactivos no simulan un hover de enlace.
- `.ds-card`: la misma superficie en fichas enlazables (antes `.surface-card`). El hover solo cambia la sombra. La imagen de una referencia no se escala.
- **Card-link:** el `<article>` no es un enlace; el enlace del título se estira con `::after`. El nombre accesible es el título y el CTA visual es `aria-hidden`.
- Dentro de card-link no puede haber otro interactivo. Si hace falta un segundo enlace o texto seleccionable, usar enlaces explícitos en vez de este patrón.
- Las imágenes mantienen dimensiones, `srcset`, lazy/eager y prioridad LCP según posición.

### Catalogo

`Catalogo.astro` presenta el catálogo promocional de `/servicios/`. Props: `items` (`readonly CatalogoItem[]`, datos estáticos de `src/content/catalogo.ts`) y `headingLevel` (`h2` | `h3`). Cada ítem muestra título, descripción y, si existe, un solo CTA con `Button.astro`. `precioOpcional` existe en el tipo para el contrato de datos, pero el módulo falla al cargar si algún ítem lo define y el componente no lo renderiza.

La sección vive dentro del `.page-shell` de la página y no anida `.section-shell`, para no duplicar padding ni max-width. Las tarjetas usan `.surface-raised`, `.radius-surface` y tokens de texto (`text-step-*`, `text-muted`). El ámbar no se usa como color de texto. No hay hover que simule un enlace. Si `items` llega vacío, se muestra un párrafo de estado vacío y el build no se rompe.

`ServiceCard` no cubre este catálogo: es la ficha enlazable de un solo producto publicado (`ds-card` y card-link), y el índice conserva exactamente esa ficha. `Paquetes` tampoco: permanece oculto mientras `paquetesPublicados` es falso y su marcado incluye importes. El catálogo promocional es una composición aparte.

### Proceso

La home usa `.steps` y `.step`: una secuencia estática con la marca numerada en color de marca. No se añade `aria-current`, progreso completado ni interacción ficticia. En móvil va en columna. En pantallas de 80rem o más, en fila. El diagrama del hero usa los mismos cuatro pasos. `/metodologia/` mantiene su composición editorial propia: `row-gap` con `--space-section-y` entre bloques principales, `--space-block` entre PageHead y pasos, `--space-gap` en los grids y cierre `max-w-2xl` centrado.

### Cabecera y pie (chrome)

- La cabecera es fija, con velo (`--surface-chrome-glass` al 92 % y desenfoque). El pie usa `.footer-veil`. `.header-bar` y `.footer-inner` limitan el contenido a 72rem.
- La navegación de escritorio entra desde `lg`, en una línea: Servicios, Referencias, Metodología. El botón de cabecera dice «Contacto».
- Enlaces del pie en sentence case. Los sociales (GitHub, LinkedIn, Correo) tienen área de 44×44 vía `.footer-social::before`.
- El botón de tema mide 44×44; cada clic cambia el aspecto (claro ↔ oscuro), partiendo de sistema.
- CMP (`cookieBanner.css`): barra sólida con tokens de card, borde y `--radius-surface`; compacta en escritorio y en móvil (`max-height: min(40vh, 12rem)`); sin `backdrop-filter`. Queda por encima de la cabecera.

### Fichas en índices

Las tarjetas de `/referencias/` enlazan directamente a `/referencias/[slug]/`. No hay dialog intermedio ni soft-nav.

## 4. Excepciones de color fijo

| Elemento             | Valor                                | Motivo                                                                                                               |
| -------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `theme-color` (meta) | literal de `--bg-day` y `--bg-night` | `<meta>` no resuelve `var()`; esos dos tokens no cambian con el tema y Layout lee el valor declarado en `global.css` |

No introducir nuevas excepciones sin justificarlas aquí.

## 5. Verificación

- `pnpm check:contrast`: pares WCAG en claro/oscuro, consistencia de variantes y guardrails de fuente única.
- `pnpm lint:css` + `pnpm check:classes`: prohibiciones de color, movimiento, sombras y markup.
- `tests/e2e/visual-system.spec.ts`: fuentes, preload, tokens, hero, cards, reduced motion, glass, foco, proceso y CTA.
- `tests/e2e/ds-form-badge-card.spec.ts`: paridad medida en Chromium de campos, insignias y fichas migrados (borde, radio, fondo, altura, foco y sombras).
- `tests/e2e/ui-matrix.spec.ts` y axe: reflow, objetivos, CMP y accesibilidad automática.
- `pnpm audit:css` y LHCI sobre el build final: consumo de tokens, regresiones CSS y rendimiento.
