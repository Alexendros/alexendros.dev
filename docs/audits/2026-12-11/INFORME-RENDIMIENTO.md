# Rendimiento medido en producción — 2026-12-11

### Propósito de este documento

- **Objetivos:** registrar la medición de campo instrumentada contra producción (issue #245), el elemento LCP real de cada ruta y el efecto del cambio en el titular de portada.
- **Estructura:** método → producción antes → local después → conclusión → datos crudos.
- **Contenido a integrar según contexto:** sustituir por la próxima medición trimestral. No promete puntuaciones futuras ni datos de campo de usuarios reales (CrUX queda fuera de este informe).

## Método

- Herramienta `@lhci/cli` (Lighthouse 12) con emulación móvil: 360×640, `deviceScaleFactor: 2`, 3 pasadas por URL.
- Producción: `https://alexendros.dev` sobre el commit desplegado `a9115b6` (2026-12-11).
- Local: build de la rama `perf/lcp-produccion` servido con `serve` en el puerto 4331, mismas condiciones.
- Categorías: rendimiento, accesibilidad, buenas prácticas y SEO.

## Producción antes del cambio

| Ruta                            | LCP (mediana) | Rendimiento | Elemento LCP                                                |
| ------------------------------- | ------------- | ----------- | ----------------------------------------------------------- |
| `/`                             | 1,25 s        | 100         | `header#site-header … a.inline-flex` (**logo de cabecera**) |
| `/servicios/`                   | 1,24 s        | 100         | `h1` de la página                                           |
| `/referencias/`                 | 1,42 s        | 100         | primera imagen de tarjeta                                   |
| `/metodologia/`                 | 1,22 s        | 99          | `h1` de la página                                           |
| `/contacto/`                    | 1,25 s        | 100         | primer párrafo del formulario                               |
| `/articulos/`                   | 1,24 s        | 100         | `h1` de la página                                           |
| `/servicios/software-a-medida/` | 1,24 s        | 100         | párrafo de la ficha                                         |

El LCP de portada era el logo de la cabecera, no el titular: el `h1` arrancaba con `opacity: 0` por la animación `rise`, así que el navegador no lo contaba como pintado hasta que terminaba la entrada.

## Local después del cambio

Se retira la animación de entrada del `h1` de portada (se conserva el resto del movimiento). Mismas condiciones, build de la rama:

| Ruta                            | LCP (mediana) | Rendimiento | Elemento LCP                                  |
| ------------------------------- | ------------- | ----------- | --------------------------------------------- |
| `/`                             | 1,58 s        | 100         | `section#top … h1.text-balance` (**titular**) |
| `/servicios/`                   | 1,50 s        | 100         | `h1` de la página                             |
| `/referencias/`                 | 1,65 s        | 100         | primera imagen de tarjeta                     |
| `/metodologia/`                 | 1,50 s        | 100         | `h1` de la página                             |
| `/contacto/`                    | 1,51 s        | 100         | primer párrafo del formulario                 |
| `/articulos/`                   | 1,50 s        | 100         | `h1` de la página                             |
| `/servicios/software-a-medida/` | 1,50 s        | 100         | párrafo de la ficha                           |

## Producción después del cambio

Desplegado `018a54c`, mismas condiciones (3 pasadas móviles por ruta):

| Ruta                            | LCP (mediana) | Rendimiento | CLS (mediana / máx.) | Elemento LCP                     |
| ------------------------------- | ------------- | ----------- | -------------------- | -------------------------------- |
| `/`                             | 1,37 s        | 98          | 0 / 0,002            | `section#top … h1` (**titular**) |
| `/servicios/`                   | 1,27 s        | 100         | 0 / 0                | `h1` de la página                |
| `/referencias/`                 | 1,42 s        | 100         | 0 / 0                | primera imagen de tarjeta        |
| `/metodologia/`                 | 1,22 s        | 100         | 0 / 0                | `h1` de la página                |
| `/contacto/`                    | 1,25 s        | 100         | 0 / 0                | primer párrafo del formulario    |
| `/articulos/`                   | 1,22 s        | 100         | 0 / 0,145            | `h1` de la página                |
| `/servicios/software-a-medida/` | 1,23 s        | 100         | 0 / 0                | párrafo de la ficha              |

El LCP de portada ya es el titular. `/articulos/` registró un CLS de 0,145 en una de tres pasadas (mediana 0): sin elemento desplazado identificable en el informe, se atribuye a una carrera de carga y queda bajo observación en la próxima medición; el umbral bloqueante de `lighthouserc.json` usa la mediana.

## Conclusión

- Producción cumple el umbral de LCP < 2,5 s en todas las rutas medidas (máximo 1,42 s en `/referencias/`, la única con imagen grande).
- El defecto real no era el tiempo, sino **qué** elemento se pintaba: en portada competía el logo. Tras el cambio, el LCP es el titular, confirmado en producción.
- El umbral de LCP pasa a ser bloqueante en `lighthouserc.json` (`error`, 2500 ms) para que la suite opt-in lo vigile.
- Pendiente fuera de este informe: datos de campo de usuarios reales (CrUX).

## Datos crudos

- `docs/audits/2026-12-11/lighthouse-prod-before.json` — producción sobre `a9115b6`.
- `docs/audits/2026-12-11/lighthouse-local-after.json` — build con el cambio.
- `docs/audits/2026-12-11/lighthouse-prod-after.json` — producción sobre `018a54c`.
