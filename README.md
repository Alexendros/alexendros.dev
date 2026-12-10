# Alexendros — Tecnologías y servicios informáticos

Sitio profesional de [alexendros.dev](https://alexendros.dev): sitios web, integración de catálogo y pagos, auditoría técnica SEO y colaboración en proyectos de software. Desde Valencia.

## Servicios y colaboración técnica

Tres vías para empezar un encargo, según lo que ya exista:

| Vía                            | Para quién                                                                                                         | Enlace                                                           |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| Revisar lo que ya existe       | Negocios con un sitio publicado que necesitan un informe con los fallos ordenados por impacto y un plan de mejoras | [Ver servicios](https://alexendros.dev/servicios/)               |
| Crear una web o una tienda     | Negocios que necesitan un sitio nuevo, con catálogo y cobro cuando el negocio lo necesita                          | [Ver servicios](https://alexendros.dev/servicios/)               |
| Sumar un programador al equipo | Equipos con un encargo en marcha que necesitan refuerzo por fases                                                  | [Ver ficha](https://alexendros.dev/servicios/software-a-medida/) |

«Sitio web profesional» es el módulo base del portal dentro de «Crear una web o una tienda»; no se publica como ficha independiente.

Más detalle y solicitud de propuesta en [Servicios](https://alexendros.dev/servicios/). Metodología en [Metodología](https://alexendros.dev/metodologia/). Referencias en [Referencias](https://alexendros.dev/referencias/).

## Cómo empezar

1. Solicitud de propuesta en [Contacto](https://alexendros.dev/contacto/) o correo a [contratacion@alexendros.dev](mailto:contratacion@alexendros.dev).
2. Alcance, plazos y condiciones se acuerdan por escrito antes de empezar.
3. Entrega y revisión según lo acordado.

Atención a distancia o presencialmente en Valencia. El sitio prioriza claridad, accesibilidad y velocidad; el tracking comercial solo se carga con consentimiento previo y granular.

## Este repositorio

Código fuente **público** del sitio en producción ([`Alexendros/alexendros.dev`](https://github.com/Alexendros/alexendros.dev)). Para contribuir o desplegar, empieza por [CONTRIBUTING](CONTRIBUTING.md). Arquitectura en [ARCHITECTURE.md](ARCHITECTURE.md); estándares, protocolos y registros en [docs/](docs/). Contrato para agentes: [AGENTS.md](AGENTS.md). Avisos de seguridad: [SECURITY.md](SECURITY.md).

```bash
pnpm i
pnpm dev    # http://localhost:4321
```

Node 24 + pnpm 9.15.9 (`packageManager`). Producción en Vercel Hobby (`alexendros-dev`); el merge a `main` publica el sitio.
