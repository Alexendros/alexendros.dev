# Protocolo — Variables de entorno

Objetivo: lista canónica de variables del sitio tras la decisión 0035 (medición mínima).

## 1. Reglas

- Inventario: `.env.example` y `src/env.d.ts`.
- Nunca commitear valores. `PUBLIC_*` es build-time; el resto, runtime.
- Alta en Production, Preview y Development salvo indicación contraria.

## 2. Tabla maestra

| Variable                                              | Obligatoria                  | Ámbito  | Secreto        |
| ----------------------------------------------------- | ---------------------------- | ------- | -------------- |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | Sí (contacto)                | runtime | Sí (USER/PASS) |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Sí (rate limit fail-closed)  | runtime | Sí             |
| `PUBLIC_COOKIE_CONSENT_VERSION`                       | Sí (CMP)                     | build   | No             |
| `PUBLIC_UMAMI_WEBSITE_ID`                             | No (sin ella, sin Umami)     | build   | No             |
| `CLIENT_IP_HEADER`                                    | No (solo Amplify)            | runtime | No             |
| `APRENDE_SUBDOMINIO`                                  | No (`1` = apex → subdominio) | build   | No             |

Valor actual de consentimiento: `3` (categorías `necessary` + `analytics`). Donde se active
Umami (`PUBLIC_UMAMI_WEBSITE_ID`), `4`: hay un encargado de analítica nuevo (decisión 0051).

En AWS Amplify los secretos se leen con `process.env` en tiempo de ejecución (alta como
**Secret** en la consola); `DEPLOY_TARGET=amplify` lo fija `scripts/build-amplify.sh`. Guía
completa: [Migración a AWS Amplify](../../operations/amplify.md).

## 3. Contacto

- SMTP Proton: `smtp.protonmail.ch:587`, usuario `operaciones@alexendros.dev`.
- Upstash: rate limit 10/min por IP e idempotencia. Sin estas vars → 503.
- IP de plataforma: en Vercel `x-real-ip`; en Amplify `CloudFront-Viewer-Address` (o la cabecera
  de `CLIENT_IP_HEADER`). Nunca `x-forwarded-for`. Sin ella → 503 fail-closed y el log
  `contact_ip_missing` lista los nombres de cabecera recibidos (nunca valores).

## 4. Medición

Vercel Analytics y Speed Insights no requieren variables propias: se activan con `__IS_VERCEL__`
(build en Vercel) y consentimiento de analítica. Umami Cloud (decisión 0051) envía visitas y
eventos del embudo con `PUBLIC_UMAMI_WEBSITE_ID`, también solo con consentimiento y sin script de
terceros. No hay `PUBLIC_GA4_*`, Meta, Clarity, PostHog ni LinkedIn (decisión 0035).

## 5. Retiradas

Decisión 0034/0035: `NOTION_*`, `TURNSTILE_*`, `ALERT_WEBHOOK_*`, `CAL_WEBHOOK_SECRET`,
`EMAIL_FROM*`, `UNSUBSCRIBE_SECRET`, `PUBLIC_SITE_URL`, `PUBLIC_GTM_SS_DOMAIN`, `PUBLIC_GA4_ID`,
`PUBLIC_GTM_ID`, `PUBLIC_META_*`, `META_*`, `PUBLIC_CLARITY_ID`, `PUBLIC_POSTHOG_*`,
`PUBLIC_LINKEDIN_PARTNER_ID`.

## 6. Verificación

```bash
curl -sS -o /dev/null -w '%{http_code}\n' -X POST https://alexendros.dev/api/contact \
  -H 'Content-Type: application/json' -d '{}'
```

- 400 = valida body; 503 = falta SMTP/Upstash.
