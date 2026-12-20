# Migración a AWS Amplify: guion para GrokBot

Versión del [runbook de Amplify](amplify.md) preparada para que la ejecute un agente de
navegador (GrokBot) con Alexendros supervisando. El runbook sigue siendo la fuente de verdad:
si este guion y el runbook discrepan, manda el runbook y el agente se detiene a preguntar.

## Supuestos sobre el agente

- GrokBot trabaja en un ordenador en la nube con navegador propio. Las sesiones iniciadas se
  conservan entre tareas y las comparten **todos** los bots de la cuenta.
- La persona puede ver la pantalla del agente y tomar el control (inicios de sesión, MFA,
  pegar secretos) y luego devolvérselo.
- Puede que tenga terminal con `curl`. Si no, hace las comprobaciones del paso V con las
  herramientas de desarrollo del navegador (pestaña **Network** › cabeceras de respuesta).
- No tiene acceso al repositorio ni lo necesita: todo lo de código ya está en `main`.

## Reglas que el agente no puede saltarse

1. **Secretos**: nunca escribe, lee en voz alta, resume ni copia a un chat, a un archivo ni a
   una captura un valor secreto (`SMTP_PASS`, `UPSTASH_REDIS_REST_URL`,
   `UPSTASH_REDIS_REST_TOKEN`, contraseñas, códigos MFA, claves de recuperación). En los pasos
   marcados 🔑, se detiene en el campo vacío y pide a Alexendros que tome el control y lo pegue.
2. **Puntos de control humanos** (🛑): se detiene, describe en una frase lo que va a pasar y
   espera un «sí» explícito de Alexendros en ese momento. Un sí anterior no vale para el
   siguiente 🛑.
3. **Nada fuera del guion**: no toca DNS, nameservers, dominios de Vercel, facturación ni
   permisos de GitHub más allá de lo escrito. Si una pantalla no coincide con lo descrito
   (la consola de AWS cambia a menudo), se detiene y describe lo que ve en vez de improvisar.
4. **No borra nada**: ni en Vercel, ni en AWS, ni en Umami, ni en GitHub.
5. **Informe**: al final de cada paso, escribe una línea con el formato de la sección
   [Informe](#informe). Nunca incluye valores secretos en él.
6. **Cierre**: al terminar (o si se para), cierra sesión en AWS, Umami, Proton y Upstash en su
   navegador, porque las sesiones quedan a disposición de los demás bots de la cuenta.

## Paso A · Cuenta de AWS

| #   | Acción                                                                                                                                                     | Hecho cuando                                      |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| A1  | 🛑 Abre <https://aws.amazon.com/> › **Create an AWS account**. La persona rellena correo, contraseña, **tarjeta** y la verificación por teléfono.          | La consola de AWS carga con la cuenta nueva.      |
| A2  | 🛑 MFA del usuario raíz: el agente abre **Security credentials** › **Assign MFA device** y la persona completa el alta con su móvil o llave.               | El raíz muestra un dispositivo MFA.               |
| A3  | Abre **IAM Identity Center** › **Enable**. Crea el usuario `alexendros-admin` con el correo de la persona y asígnale el conjunto `AdministratorAccess`.    | El usuario aparece con la cuenta asignada.        |
| A4  | 🛑 La persona acepta la invitación del correo, fija la contraseña y su MFA, e inicia sesión con ese usuario en el navegador del agente. El raíz se cierra. | La consola muestra `alexendros-admin`, no `root`. |
| A5  | **Billing and Cost Management** › **Budgets** › **Create budget** › plantilla _Zero spend budget_ (o 1 $) con aviso al correo de la persona.               | El presupuesto aparece en la lista.               |

## Paso B · Umami Cloud

| #   | Acción                                                                                                                                                                                      | Hecho cuando                             |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| B1  | 🛑 Abre <https://cloud.umami.is/signup>. Plan **Hobby**, región **EU** (obligatoria: la política de privacidad lo afirma). La persona pone correo y contraseña.                             | El panel de Umami carga.                 |
| B2  | **Add website** › nombre `alexendros.dev`, dominio `alexendros.dev`.                                                                                                                        | El sitio aparece en la lista.            |
| B3  | Abre el sitio › **Settings** y anota el **Website ID** (UUID). No es secreto: puede ir en el informe.                                                                                       | El informe recoge el UUID.               |
| B4  | **Reports** › **Funnel** con los pasos: URL `/servicios/` → evento `cta_click` → evento `form_submit` → evento `contact_form_success`. Guárdalo como «Embudo de contacto». Ventana: 7 días. | El informe guardado aparece en la lista. |
| B5  | **Reports** › **UTM** › guárdalo como «Campañas».                                                                                                                                           | El informe guardado aparece en la lista. |

## Paso C · Crear la app en Amplify

| #   | Acción                                                                                                                                                                                       | Hecho cuando                                            |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| C1  | Abre <https://console.aws.amazon.com/amplify/>. Cambia la región (arriba a la derecha) a **Europe (Frankfurt) eu-central-1**; si no está, **Europe (Ireland) eu-west-1**. Anota cuál.        | La región elegida aparece arriba.                       |
| C2  | Confirma que el plan es **Basic** (0 $). Si la consola ofrece Pro o una prueba, no la aceptes.                                                                                               | El plan muestra Basic.                                  |
| C3  | **Create app** › **GitHub**.                                                                                                                                                                 | Se abre la autorización de GitHub.                      |
| C4  | 🛑 La persona inicia sesión en GitHub si hace falta. En la instalación de la app de AWS Amplify, elige **Only select repositories** › `Alexendros/alexendros.dev`. Nunca _All repositories_. | Amplify lista el repositorio.                           |
| C5  | Repositorio `Alexendros/alexendros.dev`, rama de producción `main`. Amplify detecta `amplify.jsonc`: no cambies nombre, comandos de install/build ni directorio de salida.                   | La pantalla de revisión muestra `.amplify` como salida. |
| C6  | Si la consola permite añadir variables antes del primer build, salta al paso D y vuelve aquí. Si no, crea la app y deja que el primer build arranque: se repetirá en D8.                     | La app existe.                                          |

## Paso D · Variables de entorno

Consola de la app › **Environment variables** › **Add** › **Manual**. Cada variable se aplica a
`production` **y** `preview`.

| #   | Variable                        | Valor                                     | Secret | Quién escribe el valor |
| --- | ------------------------------- | ----------------------------------------- | ------ | ---------------------- |
| D1  | `SMTP_HOST`                     | `smtp.protonmail.ch`                      | No     | Agente                 |
| D2  | `SMTP_PORT`                     | `587`                                     | No     | Agente                 |
| D3  | `SMTP_USER`                     | `operaciones@alexendros.dev`              | No     | Agente                 |
| D4  | `SMTP_PASS`                     | token SMTP de Proton                      | **Sí** | 🔑 Persona             |
| D5  | `UPSTASH_REDIS_REST_URL`        | URL REST de Upstash                       | **Sí** | 🔑 Persona             |
| D6  | `UPSTASH_REDIS_REST_TOKEN`      | token REST de Upstash                     | **Sí** | 🔑 Persona             |
| D7a | `PUBLIC_COOKIE_CONSENT_VERSION` | `4`                                       | No     | Agente                 |
| D7b | `PUBLIC_UMAMI_WEBSITE_ID`       | el UUID de B3                             | No     | Agente                 |
| D7c | `APRENDE_SUBDOMINIO`            | lo que diga la persona (`1` o no crearla) | No     | Agente, tras preguntar |

- En las filas 🔑 el agente crea la variable con el nombre, marca **Secret**, deja el valor
  vacío y pide a la persona que tome el control. La persona copia el valor desde Proton
  (**Settings › IMAP/SMTP › SMTP tokens**) o Upstash en su propio dispositivo o pestaña, lo
  pega y devuelve el control. El agente no abre esas pestañas ni mira el campo después.
- No crees `DEPLOY_TARGET` ni `CLIENT_IP_HEADER` (esta solo si V4 lo pide).
- **D8**: con todas guardadas, **Redeploy** de `main`. Hecho cuando el build de `main` termina
  en verde. Si falla, copia al informe las últimas 30 líneas del log (no contienen secretos;
  si alguna línea parece un valor secreto, omítela) y para.

## Paso V · Verificar en la URL de Amplify

Usa la URL de producción que muestra la consola (algo como
`https://main.xxxx.amplifyapp.com` o `https://alexendros-dev.amplify.app`). Llámala `U`.

| #   | Comprobación                                                                                                                                              | Esperado                                                                                                                    |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| V1  | Cabeceras de `U/`                                                                                                                                         | Están `content-security-policy`, `strict-transport-security`, `x-frame-options: DENY` y un `cache-control` con `max-age=0`. |
| V2  | `U/aviso-legal` sin seguir redirecciones                                                                                                                  | `308`, `location: /identidad`                                                                                               |
| V3  | `U/proyectos/zedazo/` sin seguir redirecciones                                                                                                            | `308`, `location: /referencias/zedazo/`                                                                                     |
| V4  | 🛑 Formulario real en `U/contacto/` con datos de prueba claros («Prueba Amplify GrokBot»). Pide el sí antes de enviar: llega un correo real a la persona. | Mensaje de éxito en la web, y la persona confirma que el correo llegó.                                                      |
| V5  | Ventana privada en `U/`: acepta la analítica, pulsa un botón de llamada a la acción. Luego Umami › **Realtime**.                                          | Aparecen la visita y un `cta_click`.                                                                                        |
| V6  | Otra ventana privada: rechaza la analítica y navega por 3 páginas con **Network** abierto.                                                                | Ninguna petición a `gateway.umami.is`.                                                                                      |
| V7  | Consola del navegador en `/`, `/contacto/` y `/servicios/`.                                                                                               | Ningún error de _Content Security Policy_.                                                                                  |

Con terminal, V1 a V3 son:

```bash
U=https://...   # la URL de producción de la consola
curl -sI "$U/" | grep -iE 'content-security-policy|strict-transport|x-frame|cache-control'
curl -sI "$U/aviso-legal" | grep -iE '^HTTP|^location'
curl -sI "$U/proyectos/zedazo/" | grep -iE '^HTTP|^location'
```

Si V4 devuelve «inténtalo de nuevo»: consola de la app › **Logs** (CloudWatch), busca
`contact_ip_missing` y copia al informe la lista `headerNames` (solo son nombres). **No** crees
`CLIENT_IP_HEADER` por tu cuenta: para y deja que la persona (o Claude en el hilo del proyecto)
elija la cabecera. Nunca vale `x-forwarded-for`. Si el log dice
`contact_redis_misconfigured` o hay error SMTP, para: hace falta que la persona revise D4 a D6.

## Fin del trabajo del agente

El agente **termina aquí**. El paso 6 del runbook (dominios y DNS) y el paso 7 (retirar
Vercel) no se delegan: el corte de DNS puede tumbar la web y el correo de Proton. La persona
los hace con Claude en el hilo del proyecto, con este informe delante.

Antes de despedirse, el agente cumple la regla 6 (cerrar sesiones) y lo dice en el informe.

## Informe

Una línea por paso, en este orden, sin secretos:

```text
A1 ok · A2 ok · A3 ok (alexendros-admin) · A4 ok · A5 ok (zero spend)
B1 ok (EU) · B2 ok · B3 ok (Website ID: <uuid>) · B4 ok · B5 ok
C1 ok (eu-central-1) · C2 ok (Basic) · C4 ok (solo alexendros.dev) · C5 ok · C6 ok
D1–D7 ok (D4–D6 pegados por la persona) · D8 ok (build <id> verde)
V1 ok · V2 ok · V3 ok · V4 ok · V5 ok · V6 ok · V7 ok
URL de producción: <U>
Sesiones cerradas: AWS, Umami, GitHub
```

Si un paso falla: `<paso> PARADO: <qué se ve en pantalla, en una frase>`.

## Texto para dárselo a GrokBot

```text
Vas a ejecutar el guion docs/operations/amplify-grokbot.md del repositorio
Alexendros/alexendros.dev (rama main):
https://github.com/Alexendros/alexendros.dev/blob/main/docs/operations/amplify-grokbot.md
Léelo entero antes de empezar. Sigue los pasos A, B, C, D y V en orden.
Reglas: nunca escribas, copies ni repitas un secreto; en los pasos 🔑 y 🛑 para y espera
a que yo actúe o diga «sí». No toques DNS, dominios, Vercel ni facturación. No borres
nada. Si la pantalla no coincide con el guion, para y descríbela. Al terminar, cierra
sesión en todos los servicios y dame el informe con el formato de la sección «Informe».
```
