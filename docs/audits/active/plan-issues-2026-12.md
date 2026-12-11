# Plan de cierre de issues — diciembre de 2026

## Objetivo

Completar las nueve issues abiertas del repositorio sin inventar prueba social,
condiciones comerciales ni resultados de accesibilidad. Cada cierre exige
evidencia enlazada en GitHub.

Base: `origin/main` en `4038743`. Rama de integración:
`cursor/plan-issues-2026-12` (el ruleset `plan/*` exige checks antes incluso de
crear la ref, por lo que se usa el prefijo operativo `cursor/`).
Los PR de fase apuntan a esa rama; el PR final a `main` queda fuera de esta
ejecución hasta revisión del operador.

## Reglas de ejecución

- Una rama y un worktree por fase; no compartir árboles entre agentes.
- Roles: `role-front` para UI y contacto visible; `role-back` para API,
  persistencia y Stripe; `role-linux` para dependencias; `web-owasp` para la
  revisión de seguridad; `plan-testing` para las pruebas.
- No editar `.github/**`, etiquetas de release ni secretos. Las claves se
  declaran solo como nombres en `.env.example`; los valores se configuran fuera
  del repositorio.
- No activar `paquetesPublicados` sin cerrar #240 y confirmar el tratamiento de
  IVA. No activar cobros reales: Stripe se verifica primero en modo test.
- No almacenar datos personales reales hasta verificar copia y restauración.
- Toda prueba no ejecutada queda `blocked` o `not_run`, nunca como superada.

## Oleada 1 — superficies independientes

### F1 · #247 · Ocultar módulos sin referencia

- Rama: `feat/modulos-sin-referencia-247`.
- Archivos: `src/content/portalModules.ts`, `src/content/portalModuleIds.ts`,
  componentes/páginas que listan módulos, `ContactForm.astro` y pruebas.
- Resultado: `tienda` y `usuarios` dejan de aparecer en catálogo y formulario;
  los IDs y la normalización de enlaces antiguos se conservan.
- Prueba: unitarias de visibilidad/compatibilidad y E2E del catálogo/formulario.
- Tamaño: S. Rol: `role-front`.

### F2 · #232 · Matriz WebKit y evidencias manuales

- Rama: `test/accesibilidad-manual-232`.
- Archivos: `scripts/audit/`, pruebas de matriz y documentación de accesibilidad.
- Resultado automatizable: intentar WebKit con dependencias en espacio de
  usuario si el host no las tiene; registrar evidencia o bloqueo exacto.
- Resultado manual: NVDA/VoiceOver y dispositivo táctil real. Si no hay equipo,
  documentar `blocked` con versiones, recorrido pendiente y motivo. No cerrar la
  issue por una ejecución parcial.
- Tamaño: M. Rol: `role-front`.

### F3 · #240 · Costes reales y nombres decididos

- Rama: `content/costes-paquetes-240`.
- Archivos: `src/content/paquetes.ts`, pruebas y
  `docs/audits/2026-12-11/COSTES-PAQUETES.md`.
- Resultado: contrastar con fuentes oficiales el alojamiento y la suscripción de
  IA; proponer renovaciones con fecha y fuente. Aplicar los importes iniciales
  ya decididos (400/700/500) y el nombre «Equipo de agentes IA» sin publicar el
  catálogo. No fijar renovaciones sin una base de plan confirmada.
- Prueba: `paquetes.test.ts`, `check:public-pricing` y `pnpm build`.
- Tamaño: S/M. Rol: investigación + `role-front`.

### F4 · #249-A/B · ADR y núcleo durable

- Rama: `feat/base-datos-249`.
- Archivos: `docs/audits/decisions.json`, ADR/operaciones, `src/db/`,
  `src/lib/`, migraciones, `.env.example`, `package.json`, lockfile y pruebas.
- Decisión técnica a validar con documentación vigente: PostgreSQL gestionado
  en la UE (Neon o Supabase) + Drizzle. Elegir uno y justificar región,
  cifrado, copias, RPO/RTO, autenticación del panel y relación con 0034/0035.
- Resultado: cliente con fallo cerrado, migraciones versionadas,
  `contact_requests` y `audit_log`, cifrado autenticado de campos sensibles,
  repositorio de solicitudes y pruebas deterministas con PostgreSQL embebido.
- Resultado de panel: sesión de administrador firmada, cookie segura, CSRF,
  autorización denegada por defecto y registro de auditoría. Sin credenciales no
  hay acceso.
- Resultado de copias: procedimiento PITR/exportación cifrada y restauración
  local documentada; la restauración gestionada queda `blocked` sin servicio.
- Prueba: unitarias, integración, acceso denegado, cifrado, retención y build.
- Tamaño: L dividido en commits revisables. Roles: `role-linux`, `role-back`,
  `web-owasp`.

## Oleada 2 — depende del núcleo durable

### F5 · #250 · Bandeja durable de contacto

- Rama: `feat/bandeja-contacto-250`, creada desde la base de F4 integrada.
- Archivos: `contactHandler.ts`, adaptador `/api/contact`, repositorio DB,
  panel, privacidad/encargados y pruebas de contrato/propiedad/mutación.
- Resultado: guardar antes de enviar; idempotencia durable; estados
  `nuevo/en_curso/convertido/descartado`; notificación
  `pendiente/enviada/fallida`; SMTP fallido no pierde la solicitud; reintento no
  duplica; bandeja visible y retención de 12 meses.
- Contrato HTTP: conservar los estados actuales salvo decisión expresa. Un
  fallo SMTP se refleja según el contrato vigente aunque el registro durable
  exista.
- Prueba: handler con repositorio falso, integración DB, E2E con fallo SMTP,
  `pnpm test:contract` y `pnpm test:mutate`.
- Tamaño: M/L. Roles: `role-back` + `role-front`.

### F6 · #249-C · Esquema de facturación

- Rama: `feat/esquema-facturacion-249`.
- Archivos: `src/db/`, migraciones y pruebas.
- Resultado: `clients`, `projects`, `invoices`, `payments` y
  `maintenance_subscriptions`, con claves, estados, importes en céntimos,
  moneda, referencias externas únicas y auditoría. Sin datos de tarjeta.
- Prueba: migraciones e invariantes de importes/estados/idempotencia.
- Tamaño: M. Rol: `role-back`.

## Oleada 3 — depende de #239 y F6

### F7 · #248 · Stripe Checkout en modo test

- Rama: `feat/stripe-checkout-248`.
- Archivos: `src/pages/api/checkout.ts`,
  `src/pages/api/stripe-webhook.ts`, páginas `/pago/`, `src/lib/stripe/`,
  repositorios DB, encargados/privacidad, `.env.example` y pruebas.
- Resultado: importes resueltos en servidor; pago único y suscripción;
  webhook con cuerpo crudo y firma verificada; idempotencia por evento;
  facturas/pagos registrados; páginas de resultado y correo por el transporte
  existente. Ningún dato de tarjeta atraviesa el sitio.
- Secretos: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` y los identificadores
  de precio se documentan sin valores. Sin ellos, las rutas fallan cerradas.
- Prueba: firmas válidas/ inválidas, replay, eventos desconocidos, importes
  manipulados, fallo DB, contrato de factura pagada y E2E test cuando existan
  credenciales. Sin credenciales, E2E queda `blocked`.
- Tamaño: L. Roles: `role-linux`, `role-back`, `web-owasp`.

### F8 · #249-D · Cierre de facturación

- Rama: `test/cierre-facturacion-249`.
- Resultado: evidencia integrada de que un pago Stripe de prueba actualiza una
  única factura a `pagada`; restauración de la copia con datos de facturación.
- Prueba: integración y E2E del flujo completo. Sin Stripe/DB reales, no cerrar
  #249.
- Tamaño: S/M. Rol: `role-back`.

## Trabajo condicionado a insumos externos

### #237 · Testimonios y métricas

- Bloqueo: autorización escrita, cita, autor, rol y métrica de cada cliente
  destacado. Preparar validación para exigir esos campos en `featured`, sin
  rellenarlos con datos inventados.

### #238 · Canal directo

- Bloqueo: canal, número y horario aprobados. La implementación reutilizará
  `contact_click`, conservará el consentimiento y actualizará privacidad.

### #239 · Publicación de precios

- Bloqueo: #240 y confirmación de «+ IVA». La rama de publicación se creará
  después; no se activa el catálogo en F3.

## Verificación integrada

```bash
pnpm typecheck && pnpm lint && pnpm lint:css && pnpm format:check &&
pnpm check:records && pnpm audit:cookies && pnpm check:copy &&
pnpm check:classes && pnpm check:contrast && pnpm test &&
pnpm test:contract && pnpm build && pnpm check:links && pnpm smoke
```

Además: `pnpm test:mutate` para contacto; matrices Firefox/WebKit para
accesibilidad; revisión OWASP para DB/Stripe; restauración DB y Stripe test
para cerrar #248/#249. Node 24 según `.nvmrc` y `package.json`.
