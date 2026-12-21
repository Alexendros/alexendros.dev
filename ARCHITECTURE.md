# Arquitectura — alexendros.dev

### Propósito de este documento

- **Objetivos:** Describir las capas del sitio, las fronteras de runtime y dónde vive cada contrato (contenido, API, CI, deploy).
- **Estructura:** Contexto → stack → árbol de runtime → APIs → CI/release → límites.
- **Contenido a integrar según contexto:** Adapta rutas y adapters de este Astro híbrido. No copies la arquitectura de un SaaS, de Next.js archivado ni de la CLI webconfig. No cambies el alcance de servicios ni reintroduzcas importes públicos desde aquí.

Sitio profesional de conversión + contratación. Producción: [https://alexendros.dev](https://alexendros.dev) (`www` → apex). Repo: `Alexendros/alexendros.dev`. Proyecto Vercel **`alexendros-dev`**.

## Stack

Astro 7.4 con `output: 'static'` y rutas on-demand (`prerender = false`) + Tailwind 4 vía `@tailwindcss/vite` + TypeScript estricto + Zod. Sin islas React: formulario y CMP son componentes Astro con scripts vanilla. Diseño: VisualManual vendido (`src/styles/vendor/visualmanual/`) con sus fuentes Geist self-hosted; extensión propia en `src/styles/extension.css` (decisión 0053). Tracking solo con consentimiento previo (CMP `necessary` + `analytics`; decisión 0035). Vercel Analytics y Speed Insights solo en builds de Vercel (`__IS_VERCEL__`) tras consentimiento de analítica.

## Runtime

| Capa                 | Dónde                                                        | Notas                                 |
| -------------------- | ------------------------------------------------------------ | ------------------------------------- |
| Páginas SSG          | `src/pages/*.astro`                                          | Contenido tipado; 0 JS de contenido   |
| Scripts cliente      | `src/scripts/*.ts` (cabecera, tema, CMP, formulario, fichas) | Importados desde Layout y componentes |
| APIs serverless      | `src/pages/api/contact.ts`, `src/pages/api/csp-report.ts`    | Adapter `@astrojs/vercel`             |
| Contenido            | `src/content/*.ts`                                           | Zod en build; no CMS                  |
| Estáticos de preview | `.vercel/output/static`                                      | `pnpm preview` / job `smoke`          |

## APIs

- `POST /api/contact` — Zod, honeypot, rate-limit Upstash, Proton SMTP. Fail-closed (503) sin Redis/SMTP. Idempotencia con estados `processing` | `accepted` | `retryable_failure` | `unknown` (contrato HTTP: 200 accepted/+replay, 202 processing + `Retry-After`, 409 conflict, 503 retryable_failure|unknown). Un claim ocupado no es éxito final. Sin Turnstile (decisión 0035).
- `POST /api/csp-report` — colector de violaciones CSP: la política efectiva reporta sus bloqueos a `?d=enforce` y la Report-Only, solo cuando hay una candidata distinta, observa en `?d=report`; Reporting-Endpoints con un grupo por política activa, contadores y cupo de Upstash por disposición y aviso por umbral; siempre 204 (decisión 0047).

Variables: [`.env.example`](.env.example) y [docs/standards/protocols/env-vars.md](docs/standards/protocols/env-vars.md). Nunca en git.

**Límite (contacto):** Redis (claim/estado) y Proton SMTP no forman una transacción. No se promete exactly-once: el transporte puede aceptar un correo sin persistir `accepted`, o el estado puede quedar `unknown` sin reenvío ciego.

## CI y release

El workflow principal ejecuta `quality`, `test`, `build` (incluido `check:links`, árbol limpio y presupuesto de función), `smoke`, `e2e-critical`, `csp`, `axe`, `mutate` (Stryker del núcleo de contacto) y controles de seguridad; `ci-gate` agrega los obligatorios. CodeQL advanced quedó fuera del gate (conflicto con default setup; decisión 0036). Playwright completo + LHCI son **opt-in** (label `e2e` o `workflow_dispatch`). Release: `release.yml` + semantic-release (versionado ≠ promote a Vercel). Actualizaciones de dependencias: Renovate (`.github/renovate.json`).

## Límites

- No CMS, no Google Fonts, no ampliar servicios ni publicar importes sin decisión explícita.
- Predecesor Next.js `nuevowebsite-alexendrosdev` archivado: no es fuente de verdad.
- Decisiones de plataforma: [`docs/audits/decisions.json`](docs/audits/decisions.json) (schema en `docs/audits/record.schema.json`).
- Alertas y avisos operativos: [`docs/audits/events.json`](docs/audits/events.json).
