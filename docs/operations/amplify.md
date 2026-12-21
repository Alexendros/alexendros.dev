# Migración a AWS Amplify (decisión 0051)

Runbook para pasar alexendros.dev de Vercel Hobby a AWS Amplify (plan **Basic**, gratuito) y
activar la medición del embudo con Umami Cloud. Para delegar los pasos 1 a 5 en un agente de
navegador, usa el [guion para GrokBot](amplify-grokbot.md). No contiene secretos: los valores se copian de
Proton, Upstash y Umami directamente a la consola de AWS, nunca a un chat ni al repositorio.

## Estado

- El repo construye para los dos destinos. Sin variables, `pnpm build` sigue siendo el de
  Vercel (producción actual). `pnpm build:amplify` (lo que ejecuta Amplify según
  `amplify.jsonc`) fija `DEPLOY_TARGET=amplify` y escribe `.amplify/`.
- Cabeceras de seguridad, CSP, redirecciones y subdominios salen de `vercel.json` y de
  `src/lib/csp.ts`: `scripts/amplify-manifest.mjs` los añade al manifiesto del CDN. No hay
  middleware, así que una visita a una página estática no gasta cómputo.
- El job `amplify` de CI construye esa salida y la prueba en el emulador oficial
  (`pnpm smoke:amplify`): cabeceras, redirecciones, subdominios, `/_image` y la API.
- **Vercel y el DNS no se tocan** hasta que Amplify esté verificado (paso 6).

## Plan Basic: qué incluye y qué pasa al pasarse (diciembre de 2026)

Fuente: [Pricing and spend limits](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html).

| Al mes                  | Basic (0 $)                  |
| ----------------------- | ---------------------------- |
| Cómputo (builds + API)  | 5 vCPU-hora, 400 GB-hora     |
| Peticiones al CDN       | 1 millón                     |
| Transferencia           | 100 GB                       |
| Apps / entornos por app | 25 / 2 (production, preview) |

- Sin tarjeta cargada por uso: Basic no tiene excedentes. Si se pasa de **cómputo**, se pausan
  la API y los builds hasta el mes siguiente (el formulario devolvería 503). Si se pasa de
  **peticiones o transferencia**, Amplify **deja de servir la web** hasta el día 1.
- Cada página vista hace varias peticiones (HTML, CSS, JS, fuentes). Con un sitio pequeño, 1
  millón da para decenas de miles de visitas al mes; vigila el uso en
  [Amplify › Plan › Usage](https://console.aws.amazon.com/amplifygen3/plan/usage).
- Cada build de PR consume cómputo. Si Renovate abre muchos PR y el uso sube, desactiva las
  vistas previas automáticas del entorno `preview` (las de Vercel siguen hasta el corte).
- Pro (20 $/mes) sube a 100 vCPU-hora y 1 TB, con tope de gasto configurable.
- Route 53 (si se usa) y CloudWatch Logs por encima de 5 GB se facturan aparte.

## Paso 1 · Cuenta de AWS

1. Crea la cuenta en <https://aws.amazon.com/> (pide tarjeta para verificar; Basic no cobra).
2. Activa MFA en el usuario raíz y crea un usuario administrador en IAM Identity Center para el
   día a día; no uses el raíz.
3. Opcional y recomendable: en **Billing › Budgets** crea un presupuesto de 1 $ con aviso por
   correo, por si algo fuera del plan (Route 53, logs) empezara a cobrar.

## Paso 2 · Umami Cloud

1. Regístrate en <https://cloud.umami.is/signup> con el plan **Hobby** (gratis: 100.000 eventos
   al mes, 1 sitio, 6 meses de retención, eventos personalizados, UTM y embudos). Elige la
   **región UE** al registrarte: la política de privacidad lo afirma.
2. **Add website** → dominio `alexendros.dev`. Copia el **Website ID** (un UUID; no es secreto).
3. Cada visita y cada evento cuentan como un evento, y cada propiedad de un evento cuenta como
   otro (un `cta_click` con `label` y `location` = 3). Al llegar a 100.000, Umami deja de
   recoger hasta el mes siguiente; la web no se ve afectada.
4. En Umami, crea un **Funnel** con los pasos `page_view /servicios/` → `cta_click` →
   `form_submit` → `contact_form_success`, y un informe de **UTM** para las campañas.

Umami puede activarse ya en Vercel (añade `PUBLIC_UMAMI_WEBSITE_ID` y sube
`PUBLIC_COOKIE_CONSENT_VERSION` a `4` en Vercel y redepliega): no depende de Amplify.

## Paso 3 · Crear la app en Amplify

1. Entra en la [consola de Amplify](https://console.aws.amazon.com/amplify/) con la región en una
   ubicación de la UE. La app está en **Estocolmo `eu-north-1`** (21-12-2026): Amplify Gen 3 no
   existe en París ni en Fráncfort, y la cuenta bloquea Irlanda y Londres. Con la CLI:
   `aws amplifygen3 create --name alexendros-dev --region eu-north-1` (AWS CLI ≥ 2.44; la de
   Arch se quedó en 2.37, que no trae `amplifygen3`).
2. **Create app** → **GitHub** → autoriza la app de AWS Amplify en GitHub solo para el
   repositorio `Alexendros/alexendros.dev`.
3. Rama de producción: `main`. Amplify lee `amplify.jsonc` del repo (nombre `alexendros-dev`,
   install y build con pnpm 9.15.9, salida `.amplify`). No cambies esos valores en la consola.
4. Antes del primer deploy, da de alta las variables del paso 4; si el primer build ya arrancó,
   vuelve a desplegar después de añadirlas.

Al conectar el repo, `production` despliega `main` y `preview` despliega el resto de ramas y los
PR (Amplify comenta en el PR con su URL).

## Paso 4 · Variables de entorno

Consola de la app → **Environment variables** → **Add** → **Manual**. Marca **Secret** donde se
indica y aplícalas a `production` y `preview`.

| Variable                        | Valor                                            | Secret |
| ------------------------------- | ------------------------------------------------ | ------ |
| `SMTP_HOST`                     | `smtp.protonmail.ch`                             | No     |
| `SMTP_PORT`                     | `587`                                            | No     |
| `SMTP_USER`                     | `operaciones@alexendros.dev`                     | No     |
| `SMTP_PASS`                     | contraseña de aplicación SMTP de Proton          | **Sí** |
| `PUBLIC_COOKIE_CONSENT_VERSION` | `4` (encargado de analítica nuevo: Umami)        | No     |
| `PUBLIC_UMAMI_WEBSITE_ID`       | Website ID del paso 2                            | No     |
| `APRENDE_SUBDOMINIO`            | el mismo valor que en Vercel (`1` o sin definir) | No     |

- Los secretos marcados como _Sensitive_ en Vercel no se pueden leer de vuelta: cópialos de
  Proton (Settings › IMAP/SMTP › SMTP tokens) y de la consola de Upstash, o genera unos nuevos.
- `CLIENT_IP_HEADER` solo hace falta si el paso 5 falla con `contact_ip_missing`.
- No añadas `DEPLOY_TARGET`: lo fija `scripts/build-amplify.sh`.
- Upstash no hace falta en Amplify (decisión 0052): el límite de envíos, la idempotencia y los
  contadores CSP van en la base Postgres del backend de la app. Amplify inyecta
  `AMPLIFY_BACKEND_URL` y la función firma con el rol IAM del entorno; no hay secreto que dar
  de alta. Las tablas y funciones están en `migrations/` y se aplican en cada despliegue.

### Backend: pausa por inactividad

En el plan Basic, un backend sin uso durante 7 días se pausa y una petición **no** lo reanuda;
también se pausa si agota las 100 BCU-hora del mes. Mientras está pausado el formulario
responde 503. Para reanudarlo:

```bash
aws amplifygen3 backend resume --app alexendros-dev --region eu-north-1
aws amplifygen3 app get --app alexendros-dev --region eu-north-1   # hasta ver READY
```

## Paso 5 · Verificar en la URL de Amplify

Tras el build de `main`, abre la URL de producción (`https://alexendros-dev.amplify.app` o la que
muestre la consola) y comprueba:

```bash
U=https://alexendros-dev.amplify.app   # la URL real de tu app
curl -sI "$U/" | grep -iE 'content-security-policy|strict-transport|x-frame|cache-control'
curl -sI "$U/aviso-legal" | grep -iE '^HTTP|^location'      # 308 → /identidad
curl -sI "$U/proyectos/zedazo/" | grep -iE '^HTTP|^location' # 308 → /referencias/zedazo/
curl -s -o /dev/null -w '%{http_code}\n' -X POST "$U/api/contact/" \
  -H 'Content-Type: application/json' -d '{}'               # 400 = la API responde
```

1. **Formulario real**: envía una consulta desde `/contacto/` y confirma que llega a
   `operaciones@alexendros.dev`.
   - Si responde «inténtalo de nuevo» (503): en la consola, **Logs** (CloudWatch) busca
     `contact_ip_missing`; el log lista los nombres de cabecera recibidos (sin valores). Si no
     aparece `cloudfront-viewer-address`, da de alta `CLIENT_IP_HEADER` con la cabecera de IP
     que sí llegue (nunca `x-forwarded-for`) y redepliega.
   - Si el log dice `contact_redis_misconfigured`, la función no recibió `AMPLIFY_BACKEND_URL`
     (¿está activo el bloque `backend` de `amplify.jsonc`?); con `contact_redis_error`, el backend
     está pausado o la migración no se aplicó (`aws amplifygen3 migration list --env production`).
     Si falla el SMTP, revisa las variables del paso 4.
2. **Consentimiento y medición**: abre la web en una ventana privada, acepta la analítica y
   comprueba en Umami › Realtime que aparecen la visita y un `cta_click`. Si rechazas, no debe
   salir ninguna petición a `gateway.umami.is` (DevTools › Network).
3. **Consola del navegador** sin errores de CSP en `/`, `/contacto/` y `/servicios/`.

## Paso 6 · Dominios y corte de DNS

Haz esto solo cuando el paso 5 esté verde. Vercel sigue sirviendo hasta que cambien los registros.

1. **Antes**: anota todos los registros DNS actuales de `alexendros.dev` (sobre todo MX, SPF,
   DKIM y DMARC de Proton, y verificaciones TXT). Si puedes, baja el TTL de los registros web a
   300 s un día antes.
2. Consola de Amplify → **Domains** → **Add custom domain**:
   - `alexendros.dev` → **Connect to an environment** → `production`, con **Also create www.
     subdomain** (www redirige al apex, como hoy).
   - `designsystem.alexendros.dev` → `production`.
   - `aprende.alexendros.dev` → `production` (si está en uso).
3. Modo de DNS:
   - **Manually managed** si el DNS se queda donde está: Amplify muestra un CNAME de validación
     del certificado, el registro de tráfico y, como el dominio ya está en Vercel, un TXT de
     propiedad. Añade primero el CNAME de validación y el TXT; cuando el certificado esté listo,
     cambia los registros de tráfico de cada nombre. Si tu proveedor no admite CNAME/ALIAS en el
     apex, usa la opción siguiente.
   - **Amplify managed** (delegación a Route 53, ~0,50 $/mes): recrea antes en Amplify todos los
     registros de correo anotados y solo entonces cambia los nameservers en el registrador. Si
     no, el correo de Proton deja de llegar.
4. Comprueba `https://alexendros.dev/`, `https://www.alexendros.dev/` (→ apex), los
   subdominios, el formulario y los encabezados del paso 5 sobre el dominio real.
5. Deja el proyecto de Vercel intacto 48 horas como vuelta atrás (basta con devolver los
   registros). Después, quita los dominios del proyecto de Vercel.

## Paso 7 · Después del corte (PR de limpieza)

- Mover cabeceras y redirecciones de `vercel.json` a un módulo propio y borrar `vercel.json`.
- Retirar `@astrojs/vercel`, `@vercel/analytics`, `@vercel/speed-insights`, los scripts de
  `.vercel/output` (`fix-vercel-runtime`, `strip-function-image`, `aprende-host-routes`,
  `check-function-budget`) y dejar `build:amplify` como `build`.
- Actualizar `main-watch.yml`, AGENTS.md y el resto de docs que nombran Vercel; en
  `/privacidad`, el encargado de alojamiento ya cambia solo con `DEPLOY_TARGET=amplify`.
- Las vistas previas por PR pasan a ser las de Amplify.
