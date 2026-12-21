# Encargados del tratamiento

Fuente canónica en código: [`src/content/processors.ts`](../../src/content/processors.ts)
(decisión 0035). La página `/privacidad/` y la allowlist CSP se generan desde ahí.

La privacidad publicada en producción (build Amplify) nombra estos encargados:

| Encargado                                       | Función                                                        | Estado                        |
| ----------------------------------------------- | -------------------------------------------------------------- | ----------------------------- |
| Amazon Web Services (AWS Amplify)               | Alojamiento, función del formulario y límite de abuso en la UE | Activo en el build Amplify    |
| Proton Mail                                     | Buzón de contacto                                              | Activo                        |
| Umami Cloud                                     | Medición de visitas y del embudo tras consentimiento           | Activo                        |
| Vercel Analytics                                | Medición agregada tras consentimiento                          | Solo en despliegues de Vercel |
| Vercel Speed Insights                           | Core Web Vitals tras consentimiento                            | Solo en despliegues de Vercel |
| Notion                                          | CRM de leads                                                   | Retirado (0034/0035)          |
| Cloudflare Turnstile                            | Captcha                                                        | Retirado (0034/0035)          |
| GA4 / GTM / Meta / Clarity / PostHog / LinkedIn | Medición comercial                                             | Retirado (0035)               |

El repositorio sigue construyendo también para Vercel (`pnpm build` sin `DEPLOY_TARGET`).
En ese build, `processors.ts` nombra Vercel como alojamiento y Upstash (Frankfurt) como
control de abuso e idempotencia. Este índice no retira Vercel ni afirma un corte de DNS.

No reintroducir variables `PUBLIC_GA4_*`, `META_*` ni similares sin una decisión nueva.
