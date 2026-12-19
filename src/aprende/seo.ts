/**
 * Snippets SEO de aprende.alexendros.dev. Mismas bandas que src/content/seo.ts
 * (title 50–65, description 150–170), comprobadas en src/aprende/seo.test.ts.
 */
import type { SeoSnippet } from '../content/seo';
import { GLOSARIO } from './contenido/glosario';
import type { Pagina } from './ruta';

export const SEO_APRENDE: Record<Pagina, SeoSnippet> = {
  '': {
    title: 'Fundamentos de informática digital — Aprende con Alexendros',
    description:
      'Ruta de ocho temas para entender programas, librerías, servicios, aplicaciones, sistema, red, automatización e Inteligencia Artificial, con glosario y retos prácticos.'
  },
  '1-programa/': {
    title: 'Qué es un script y un programa: tema 1 — Aprende Alexendros',
    description:
      'Qué ejecuta el ordenador: programas y scripts, tipos por propósito, lenguaje y contexto, cómo elegir lenguaje y una plantilla Bash comentada línea a línea.'
  },
  '2-libreria/': {
    title: 'Librerías y paquetes: reutilizar código — Aprende Alexendros',
    description:
      'Cómo reutilizar código propio o ajeno: librería frente a framework, gestores de paquetes, números de versión, ficheros de bloqueo y seguridad de dependencias.'
  },
  '3-servicio/': {
    title: 'Servicios y daemons en Linux: tema 3 — Aprende Alexendros',
    description:
      'Qué es un servicio, cómo lo arranca y vigila systemd, por qué canales se comunica y dónde alojarlo: tu equipo, un servidor propio o una plataforma bajo demanda.'
  },
  '4-aplicacion/': {
    title: 'Aplicaciones e interfaces: tema 4 — Aprende con Alexendros',
    description:
      'Qué añade una aplicación a las piezas anteriores: tipos de interfaz, separación entre lo que ve la persona, el servidor y los datos, y cómo elegir según el público.'
  },
  '5-sistema/': {
    title: 'Sistema operativo y núcleo: tema 5 — Aprende con Alexendros',
    description:
      'Qué hace el sistema operativo entre el hardware y los programas: núcleo, espacio de usuario, drivers, arranque, ficheros y permisos, con ejemplos en Arch Linux.'
  },
  '6-red/': {
    title: 'Redes y protocolos: cómo viaja una petición — Aprende Alexendros',
    description:
      'El viaje de una petición desde tu equipo hasta un servidor: direcciones IP, DNS, puertos, la diferencia entre localhost y 0.0.0.0, peticiones HTTP y qué protege HTTPS.'
  },
  '7-automatizacion/': {
    title: 'Automatización con hooks y temporizadores — Aprende Alexendros',
    description:
      'Cómo se lanza solo un programa: disparo por evento o por tiempo, hooks de git, temporizadores de systemd, integración continua y dónde automatizar cada tarea.'
  },
  '8-ia/': {
    title: 'Inteligencia Artificial y agentes: tema 8 — Aprende Alexendros',
    description:
      'Qué delegar a un modelo y con qué límites: tokens y contexto, modelos remotos o locales, llamadas, flujos y agentes, cómo escribir instrucciones y cuándo no usar IA.'
  },
  'glosario/': {
    title: `Glosario de informática: ${GLOSARIO.length} términos — Aprende Alexendros`,
    description:
      'Los términos de la ruta en orden alfabético, explicados en lenguaje claro, con un ejemplo cuando ayuda y la fuente donde ampliar cada uno, de la A a la Z.'
  }
};
