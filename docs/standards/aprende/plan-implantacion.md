# Plan de implantación — aprende.alexendros.dev

**Producto:** «Fundamentos de informática digital». Es una ruta formativa de 8 temas con glosario (127 términos), 25 preguntas de repaso y 8 retos prácticos.

**Destino:** `https://aprende.alexendros.dev`. Se sirve desde este repositorio y desde el proyecto Vercel `alexendros-dev`, sin crear un repositorio ni un proyecto nuevos.

**Origen:** artefacto HTML v26 (React, navegación por `#hash`). El código fuente original se perdió, así que el contenido se extrajo del bundle en tiempo de ejecución.

**Ejecución:** Claude Code/Cursor desde la terminal, una fase por PR en borrador desde ramas `cursor/aprende-…`, con commits en español. Una fase no empieza hasta que la anterior pasa su checkpoint.

**Leyenda:** P0 bloquea el lanzamiento · P1 es necesario para el lanzamiento · P2 va después. Esfuerzo: S ≤ 2 h · M ≤ 1 día · L > 1 día.

---

## Decisiones tomadas

| #   | Decisión             | Valor                                                                                                                                                                                                                             |
| --- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A1  | Repositorio          | `Alexendros/alexendros.dev` (este)                                                                                                                                                                                                |
| A2  | DNS                  | Hostinger (zona de `alexendros.dev`)                                                                                                                                                                                              |
| A3  | Licencia             | Textos **CC BY-SA 4.0** y fragmentos de código **MIT**, solo para `/aprende`; el resto del repositorio sigue con su licencia MIT                                                                                                  |
| A4  | Medición             | Desde el lanzamiento, con el CMP y la analítica que ya existen (decisión 0035): Vercel Analytics y Speed Insights **solo tras consentimiento**                                                                                    |
| A5  | Servir el subdominio | Rewrite por host en `vercel.json`, siguiendo el precedente de `designsystem.alexendros.dev`                                                                                                                                       |
| A6  | Contenido            | Módulos TS tipados con Zod en `src/aprende/` (convención de `src/content/*.ts`). Quedan **fuera** de `COPY_TARGETS` de `check:copy`, porque el contenido didáctico usa 2.ª persona y términos técnicos (git, binario) a propósito |
| A7  | Enlaces internos     | **Relativos** (`../3-servicio/`). Así la misma página funciona en `aprende.alexendros.dev/…`, en `alexendros.dev/aprende/…` y en las vistas previas `*.vercel.app` sin reescribir nada                                            |

## Estado (2026-12-16)

La piel visual se resolvió al adoptar el portal VisualManual 2.0.1 con su capa propia: `/aprende` usa el Layout, la paleta y las clases `ds-` del sitio (decisión 0043). Las fases 1 a 5 y 7 están implementadas en la rama `cursor/aprende-contenido`; quedan las acciones fuera del repositorio (fase 6, DNS y dominio) y la verificación manual (fase 8).

| Fase                    | Estado                                                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 · Contenido tipado    | Hecha                                                                                                                                             |
| 2 · Rutas y subdominio  | Hecha. Rutas por host en `.vercel/output/config.json` (`scripts/aprende-host-routes.mjs`), no en `vercel.json`: así ganan a los ficheros del apex |
| 3 · Componentes         | Hecha. JS propio ≈ 3,2 KB gzip (decisión 0044)                                                                                                    |
| 4 · Medición            | Hecha. Eventos `aprende_*`; progreso opcional en `aprende_progreso`                                                                               |
| 5 · Puertas de calidad  | Hecha: tests de contenido y rutas, axe (10 rutas nuevas), Lighthouse (2 URL), `check:ejemplos` en `quality`, `aprende-fuentes.yml` semanal        |
| 6 · Dominio             | Pendiente: acciones en Vercel y Hostinger (abajo)                                                                                                 |
| 7 · Legal y licencia    | Hecha en el repositorio (decisión 0045, `src/aprende/LICENCIA.md`, privacidad, cookies y accesibilidad). Falta la revisión de Ops Jurídico        |
| 8 · Verificación manual | Pendiente (`ejemplos-verificados.md`, móvil real, lector de pantalla)                                                                             |

## Fase 1 — Contenido tipado (P0 · M) · ✅ hecha en `cursor/aprende-contenido`

```
src/aprende/
├── tipos.ts                 # Zod: Bloque, Seccion, Tema, EntradaTema, EntradaGlosario, Pregunta, PreguntaSelector
├── contenido.test.ts        # 11 tests: estructura, glosario, repaso, selector, términos vetados
└── contenido/
    ├── index.ts             # TEMAS: num, slug, nav, título, pregunta guía, capa, tema
    ├── temas/01-programa.ts … 08-ia.ts
    ├── glosario.ts          # 127 entradas {claves, def, fuente, ejemplo?}
    ├── repaso.ts            # PREGUNTAS (25) y RETOS (8)
    ├── selector.ts          # 4 preguntas + decidir() tipada
    ├── codigo.ts            # 33 explicaciones de fragmentos de código
    └── equipo.ts            # equipo de referencia (AERO X16)
```

- [x] Extracción en tiempo de ejecución del bundle v26 (`window.__D` inyectado y volcado con Playwright). La paridad de texto es total por construcción.
- [x] `decidir()` reescrita en TS legible. Corrección incluida: «Glue de comandos en un host conocido» → «Pegamento de comandos en un equipo conocido».
- [x] Verificación: `tsc --noEmit`, `eslint`, `prettier --check`, `vitest` (47 ficheros y 247 tests en verde), `check:copy`, `check:classes`, `check:records` y `check:leaks`.

**Checkpoint 1:** PR en borrador con CI en verde.

---

## Fase 2 — Rutas y subdominio (P0 · S) · depende de D1

- [ ] **2.1** Crear `src/pages/aprende/index.astro` (ruta), `src/pages/aprende/[slug].astro` (con `getStaticPaths` desde `TEMAS`) y `src/pages/aprende/glosario.astro`.
- [ ] **2.2** Añadir a `vercel.json`, **antes** de los rewrites de `designsystem`:
  ```json
  {
    "source": "/:path((?!_astro/|_vercel/|api/|aprende/|og/|favicon|apple-touch).*)",
    "has": [{ "type": "host", "value": "aprende.alexendros.dev" }],
    "destination": "/aprende/:path"
  }
  ```
  y una redirección permanente de `alexendros.dev/aprende/:path*` a `https://aprende.alexendros.dev/:path*`, para evitar contenido duplicado. Esa redirección se aplica solo al host apex, no a las vistas previas.
- [ ] **2.3** `robots.txt` y sitemap propios del subdominio:
  - endpoints `src/pages/aprende/robots.txt.ts` y `src/pages/aprende/sitemap.xml.ts` con URLs `https://aprende.alexendros.dev/…`, que llegan desde la raíz del subdominio por el rewrite de 2.2;
  - `astro.config.mjs` excluye `/aprende` del sitemap del apex.
- [ ] **2.4** Helper `src/aprende/ruta.ts` (`rel(desde, hasta)`) y test que falla si alguna página de `/aprende` contiene `href="/aprende`.
- [ ] **2.5** `canonical` absoluto a `https://aprende.alexendros.dev/<slug>/`, y Open Graph y JSON-LD (`Course` en la ruta, `LearningResource` por tema) añadidos al registro SEO de `src/content/seo.ts` (decisión 0033).

**Checkpoint 2:**

- La vista previa de Vercel sirve `/aprende/`, `/aprende/3-servicio/` y `/aprende/glosario/`.
- Con `curl -H 'Host: aprende.alexendros.dev'` contra la vista previa responden `/`, `/3-servicio/`, `/robots.txt` y `/sitemap.xml`.
- Los assets `/_astro/*` cargan en ambos hosts.

---

## Fase 3 — Componentes (P0 · L)

- [ ] **3.1** Componentes en `src/aprende/componentes/`:
  - estructura: `Cards`, `Tabla` (con filtro), `Anat` (línea + copiar), `Code`, `Ejemplo` (`<details>`), `Sub`, `Regla`;
  - apertura y cierre de tema: `Objetivos`, `PreguntaGuia`, `Resumen`, `Repaso`, `Reto`, `PrevNext`;
  - navegación: `SubnavSecciones`, `Carrusel` y `Termino`.
- [ ] **3.2** `Rich` en el build: marca **todas** las apariciones de cada término (decisión vigente del producto). Lleva una lista `noMarcar` para los falsos sentidos («MIT» institución, «demonio de Maxwell», «agente» fuera de la IA).
- [ ] **3.3** Scripts de cliente en `src/aprende/scripts/` (módulos externos, sin inline: gate `check-no-inline-modules`):
  - `terminos.ts`: tooltip con posición fija y recolocación en los bordes; la lógica viene de la v26;
  - `selector.ts`, `repaso.ts`, `carrusel.ts`, `glosario.ts` y `copiar.ts`.
- [ ] **3.4** Presupuesto de JS propio de `/aprende`: **≤ 8 KB gzip** en total. Requiere la decisión 0044, que exime a `/aprende` del límite de ~2 KB de interacción del portal, solo en esas rutas.
- [ ] **3.5** CSS de origen con las correcciones móviles de la v26:
  - `details` y `pre` con `min-width: 0`;
  - tablas con ancho mínimo de 32/40/46 rem según el número de columnas;
  - la primera columna de las tablas parte las líneas.
- [ ] **3.6** Todo el contenido es legible sin JS: el quiz muestra las respuestas en `<details>` y el selector, una tabla de recomendaciones.

**Checkpoint 3:**

- Paridad funcional con la v26, comprobada con capturas de Playwright a 390, 768 y 1280 px en claro y oscuro.
- Requisitos de chrome de AGENTS: menú hamburguesa, conmutador de tema, CMP legible.
- 0 errores de consola.

---

## Fase 4 — Medición con consentimiento (P1 · S)

- [ ] **4.1** Analítica:
  - Vercel Analytics y Speed Insights se cargan con el mismo `Layout` y el mismo CMP (`vanilla-cookieconsent`, categorías `necessary` y `analytics`), solo tras consentimiento;
  - el consentimiento del subdominio es **independiente** del apex, porque la cookie `consent_v1` no fija `domain`; se mantiene así salvo que se decida compartirlo con `domain=.alexendros.dev`, lo que obligaría a actualizar `cookies-inventory.json` y `/cookies/`.
- [ ] **4.2** Eventos nuevos en `FunnelEvent` (`src/lib/tracking/events.ts`): `aprende_tema_visto`, `aprende_repaso_completado` (con aciertos y total), `aprende_selector_resuelto` (con lenguaje y solución) y `aprende_glosario_busqueda` (con el número de resultados, nunca el texto buscado).
      **Verificar el plan de Vercel:** los eventos personalizados de Web Analytics pueden no estar incluidos en Hobby. Si no lo están, se lanza solo con páginas vistas.
- [ ] **4.3** Progreso del alumno en `localStorage` (`aprende_progreso`) **solo si lo activa con el botón «Guardar mi progreso»**. Así es un servicio solicitado expresamente y queda exento de consentimiento. Se documenta en `/privacidad/` y se lista en `audit:cookies` si el gate cubre el almacenamiento.
- [ ] **4.4** Regenerar `pnpm audit:cookies` y actualizar la fecha en `legal.ts` si cambia el texto legal.

**Checkpoint 4:** `e2e-critical` de consentimiento en verde también para `/aprende/`. Sin consentimiento no sale ninguna petición a `/_vercel/insights`.

---

## Fase 5 — Puertas de calidad (P0 · M)

| Puerta                 | Cambio                                                                                                                                                                                                                 | Cierra                    |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| Contenido (job `test`) | `src/aprende/contenido.test.ts` ya incluido; añadir frases ≤ 35 palabras, siglas con entrada en el glosario y entradas sin uso como aviso                                                                              | DoD contenido/pedagogía   |
| Accesibilidad          | Rutas de `/aprende` en `tests/e2e/a11y.spec.ts` (axe, claro y oscuro)                                                                                                                                                  | WCAG 2.2 AA automatizable |
| Lighthouse             | `/aprende/`, `/aprende/3-servicio/` y `/aprende/glosario/` en `lighthouserc.json` (≥ 95)                                                                                                                               | Rendimiento               |
| Fuentes del glosario   | Workflow semanal `aprende-enlaces.yml` con `linkinator` (ya instalado) sobre las 127 fuentes; abre un issue `alerta:aprende` si alguna cae                                                                             | Enlaces del glosario      |
| Ejemplos de código     | `scripts/aprende/lint-ejemplos.mjs`: extrae los bloques `ej`, `code` y `anat` y pasa `shellcheck`, `shfmt -d`, `ruff check` y `tsc --noEmit` según el lenguaje; las units, con `systemd-analyze verify` en el AERO X16 | Sintaxis de ejemplos      |
| Capturas               | Playwright de las 10 vistas como línea base visual                                                                                                                                                                     | Regresión visual          |

**Checkpoint 5:** un PR de prueba con un enlace roto, una frase de 40 palabras y un `if` sin `fi` falla en el job correcto.

---

## Fase 6 — Dominio en Hostinger y Vercel (P0 · S)

- [ ] **6.1** Vercel → proyecto `alexendros-dev` → Settings → Domains → añadir `aprende.alexendros.dev`. Anotar el valor CNAME que indique Vercel: puede ser `cname.vercel-dns.com` o un destino propio del proyecto.
- [ ] **6.2** Hostinger → hPanel → Dominios → `alexendros.dev` → **Zona DNS** → añadir un registro `CNAME` con nombre `aprende`, el destino del paso 6.1 y TTL 3600. No crear registros A para `aprende`.
- [ ] **6.3** Si la zona tiene registros **CAA**, añadir `0 issue "letsencrypt.org"`, que es la autoridad que usa Vercel; si no los tiene, no hace falta.
- [ ] **6.4** Comprobaciones:
  - `dig +short CNAME aprende.alexendros.dev` devuelve el destino de Vercel;
  - Vercel muestra el dominio como «Valid Configuration» con certificado emitido;
  - `curl -sI https://aprende.alexendros.dev/` devuelve 200 con las cabeceras de seguridad del sitio (CSP con hashes inyectados, HSTS y demás).
- [ ] **6.5** Comprobar la redirección de `alexendros.dev/aprende/` a `aprende.alexendros.dev/`, que `www` sigue yendo al apex y que `designsystem.alexendros.dev` no se ha roto.

---

## Fase 7 — Legal y licencia (P0 · S + revisión externa)

- [ ] **7.1** Pie de `/aprende` con «Textos bajo CC BY-SA 4.0 · Código de ejemplo bajo MIT», más `src/aprende/LICENCIA.md` con ambos textos y el alcance. El `LICENSE` raíz no se toca.
- [ ] **7.2** `/privacidad/`, `/cookies/` y `/accesibilidad/` del sitio cubren el subdominio: añadir menciones a `aprende.alexendros.dev`, a la medición con consentimiento y al progreso opcional en el navegador.
- [ ] **7.3** **Revisión de Ops Jurídico** antes de publicar el dominio. Alcance:
  - las menciones orientativas del contenido (licencias de software, RGPD, Acta Europea de Accesibilidad, Reglamento de IA);
  - la exención de consentimiento del progreso local;
  - la licencia CC BY-SA.
- [ ] **7.4** Registrar las decisiones 0043 (piel visual), 0044 (presupuesto de JS de `/aprende`) y 0045 (subdominio, licencia y medición), con estado `aceptada`.

---

## Fase 8 — Verificación manual y lanzamiento (P0 · S)

- [ ] **8.1** En el AERO X16, ejecutar los ejemplos clave y anotarlos con fecha y versión en `docs/standards/aprende/ejemplos-verificados.md`:
  - `systemctl --failed -o json`: no está documentado; si falla, usar `systemctl list-units --failed --output=json`;
  - `claude -p … --allowedTools`;
  - `pacman -S ollama-cuda`;
  - `rsync --dry-run` del temporizador;
  - el receptor de webhooks.
- [ ] **8.2** Prueba en móvil real (Android e iOS): carrusel, tooltips en tablas, copiar código, repaso y banner de consentimiento.
- [ ] **8.3** Lector de pantalla: Orca y VoiceOver en la ruta y en un tema.
- [ ] **8.4** Merge → promote a Production. La versión la marca semantic-release (`feat` → minor).
- [ ] **8.5** Enlaces de entrada: pie de alexendros.dev y ficha en `/referencias`. El copy comercial va en tercera persona y pasa `check:copy`.

**Checkpoint final:** el dominio responde con certificado válido, CI en verde en `main` y la Definition of Done de `/aprende` en verde o con excepción registrada.

---

## Integración con VisualManual 2.2.0 (2026-12-19)

- [x] Copia vendida 2.0.1 → 2.2.0 con `manifest.json` (SHA-256 y SRI) y `check:visualmanual` fijado.
- [x] `/aprende` migrada a `ds-term`, `ds-code-block`, `ds-annotated`, `ds-carousel`, `ds-section-nav`, `ds-stats` y `ds-card--fluid`; `aprende.css` baja de 871 a 720 líneas.
- [x] Pruebas: `src/aprende/integracion.test.ts` (copia vendida, clases `ds-*` huérfanas, madurez documentada, taxonomía de términos y páginas) y cuatro E2E nuevos en `tests/e2e/aprende.spec.ts`.
- [ ] Orden de fusión: VisualManual 2.2.0 publicada primero (release y despliegue de `/v2.2.0/`), después la PR de integración sobre #278.
- [ ] Tras publicar, repetir `pnpm check:visualmanual` contra `https://visualmanual.alexendros.dev/v2.2.0/` para confirmar que los bytes del CDN coinciden con la copia vendida.
- [ ] Promover Carrusel e Índice a estable en VisualManual cuando exista una segunda adopción; hasta entonces `/aprende` asume el riesgo de beta.

## Fase 9 — Después del lanzamiento (P2)

- Progreso visible en la ruta (temas vistos y puntuación del repaso).
- Búsqueda global estática con Pagefind.
- «Última revisión» por tema y registro de cambios del contenido.
- PDF por tema; versión en inglés (`/en/`).

## Riesgos

| Riesgo                                       | Mitigación                                                                                            |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| El rewrite por host captura assets o la API  | Exclusiones explícitas en el patrón (2.2) y test con `curl -H Host` en la vista previa                |
| `check:copy` alcanza el contenido didáctico  | El contenido vive en `src/aprende/`, fuera de `COPY_TARGETS`; las páginas de `/aprende` solo importan |
| Presupuesto de JS del portal                 | La decisión 0044 limita la excepción a `/aprende` y a 8 KB gzip, con medición en el build             |
| Eventos personalizados no incluidos en Hobby | Lanzar con páginas vistas; los eventos son mejora                                                     |
| Ejemplos obsoletos (CLIs de IA, versiones)   | Lint en CI y revisión trimestral fechada                                                              |

## VisualManual 2.3.0: anterior y siguiente (2026-12-19)

- [x] La navegación entre temas de `/aprende` pasa a la pieza `ds-prevnext` (beta, añadida en la versión 2.3.0); `aprende.css` solo conserva el hueco de sección.
- [x] Copia vendida 2.2.0 → 2.3.0 con `manifest.json` y `check:visualmanual` fijado.
- [ ] Tras publicar `v2.3.0`, repetir `node scripts/verify-production-release.mjs v2.3.0` en visualmanual y confirmar paridad con el CDN.
