// Generado desde el artefacto «Fundamentos de informática digital» v26 (2026-12-11).
// A partir de aquí este fichero es la fuente de verdad: edítalo a mano.
import type { EntradaTema } from '../tipos';
import { tema as t1 } from './temas/01-programa';
import { tema as t2 } from './temas/02-libreria';
import { tema as t3 } from './temas/03-servicio';
import { tema as t4 } from './temas/04-aplicacion';
import { tema as t5 } from './temas/05-sistema';
import { tema as t6 } from './temas/06-red';
import { tema as t7 } from './temas/07-automatizacion';
import { tema as t8 } from './temas/08-ia';

export const TEMAS: readonly EntradaTema[] = [
  {
    num: 1,
    slug: '1-programa',
    nav: 'Programa',
    titulo: 'Script | Programa',
    pregunta: '¿Qué ejecuta el ordenador?',
    capa: 'piezas',
    tema: t1
  },
  {
    num: 2,
    slug: '2-libreria',
    nav: 'Librería',
    titulo: 'Librería | Paquete',
    pregunta: '¿Cómo reutilizo código ajeno o propio?',
    capa: 'piezas',
    tema: t2
  },
  {
    num: 3,
    slug: '3-servicio',
    nav: 'Servicio',
    titulo: 'Servicio | Daemon',
    pregunta: '¿Cómo se queda un programa esperando?',
    capa: 'piezas',
    tema: t3
  },
  {
    num: 4,
    slug: '4-aplicacion',
    nav: 'Aplicación',
    titulo: 'Aplicación | Interfaz',
    pregunta: '¿Cómo lo usa una persona?',
    capa: 'piezas',
    tema: t4
  },
  {
    num: 5,
    slug: '5-sistema',
    nav: 'Sistema',
    titulo: 'Sistema operativo | Núcleo',
    pregunta: '¿Sobre qué corre todo lo anterior?',
    capa: 'cimientos',
    tema: t5
  },
  {
    num: 6,
    slug: '6-red',
    nav: 'Red',
    titulo: 'Red | Protocolo',
    pregunta: '¿Cómo se comunican las máquinas?',
    capa: 'cimientos',
    tema: t6
  },
  {
    num: 7,
    slug: '7-automatizacion',
    nav: 'Automatización',
    titulo: 'Automatización | Disparador',
    pregunta: '¿Cómo se lanza solo un programa, ante un evento o a una hora?',
    capa: 'puesta-en-marcha',
    tema: t7
  },
  {
    num: 8,
    slug: '8-ia',
    nav: 'IA',
    titulo: 'Inteligencia artificial | Agente',
    pregunta: '¿Qué delego a un modelo y con qué límites?',
    capa: 'inteligencia',
    tema: t8
  }
];
