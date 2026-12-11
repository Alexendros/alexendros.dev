// Generado desde el artefacto «Fundamentos de informática digital» v26 (2026-12-11).
// A partir de aquí este fichero es la fuente de verdad: edítalo a mano.
import type { PreguntaSelector } from '../tipos';

export const PREGUNTAS_SELECTOR: readonly PreguntaSelector[] = [
  {
    id: 'datos',
    pregunta: '¿Con qué tipo de datos trabajas?',
    ayuda: 'Es el factor que más pesa en la elección.',
    opciones: [
      {
        id: 'texto',
        texto: 'Texto y comandos',
        detalle: 'Salidas de programas, logs, ficheros de texto'
      },
      {
        id: 'estructurados',
        texto: 'Datos estructurados',
        detalle: 'JSON, tablas o CSV'
      },
      {
        id: 'apis',
        texto: 'Lógica y APIs',
        detalle: 'Peticiones web, cálculos, varios servicios'
      }
    ]
  },
  {
    id: 'porta',
    pregunta: '¿Dónde se va a ejecutar?',
    ayuda: 'Define si puedes usar funciones propias de un sistema.',
    opciones: [
      {
        id: 'host',
        texto: 'Solo en mi equipo',
        detalle: 'Un Linux conocido, como el tuyo'
      },
      {
        id: 'unix',
        texto: 'Cualquier sistema UNIX',
        detalle: 'Linux, macOS, servidores variados'
      },
      {
        id: 'varios',
        texto: 'También en Windows',
        detalle: 'Equipos de personas con otros sistemas'
      }
    ]
  },
  {
    id: 'mant',
    pregunta: '¿Quién lo va a mantener?',
    ayuda: 'Cuanta más gente, más importan los tests y los tipos.',
    opciones: [
      {
        id: 'yo',
        texto: 'Solo yo',
        detalle: 'Uso personal o prototipo'
      },
      {
        id: 'equipo',
        texto: 'Un equipo',
        detalle: 'Varias personas, con revisiones y tests'
      },
      {
        id: 'binario',
        texto: 'Lo distribuiré como programa',
        detalle: 'Un ejecutable que otros instalan sin dependencias'
      }
    ]
  },
  {
    id: 'disparo',
    pregunta: '¿Cómo se va a lanzar?',
    ayuda: 'Decide el tipo de solución, no el lenguaje.',
    opciones: [
      {
        id: 'manual',
        texto: 'A mano',
        detalle: 'Cuando yo lo pida'
      },
      {
        id: 'periodico',
        texto: 'Cada cierto tiempo',
        detalle: 'Cada noche, cada lunes…'
      },
      {
        id: 'repo',
        texto: 'Ante un evento del repositorio',
        detalle: 'Commit, push o pull request'
      },
      {
        id: 'externo',
        texto: 'Ante un aviso externo',
        detalle: 'Un webhook de otro servicio'
      },
      {
        id: 'ambiguo',
        texto: 'Con decisiones poco claras',
        detalle: 'Hay que interpretar, no solo ejecutar'
      }
    ]
  }
];

export type Respuestas = Partial<Record<'datos' | 'porta' | 'mant' | 'disparo', string>>;

export interface Recomendacion {
  lenguaje: string;
  solucion: string;
  motivo: string;
}

/** Recomienda lenguaje y tipo de solución a partir de las cuatro respuestas. */
export function decidir(r: Respuestas): Recomendacion {
  let lenguaje: string;
  let motivo: string;
  if (r.mant === 'binario') {
    [lenguaje, motivo] = [
      'Go o Rust',
      'El entregable es un binario estático que no necesita instalar nada más.'
    ];
  } else if (r.mant === 'equipo') {
    [lenguaje, motivo] = [
      'Python o TypeScript (el del repo)',
      'Tipos, tests y mantenimiento compartido superan lo que ofrece un script sencillo.'
    ];
  } else if (r.datos === 'apis') {
    [lenguaje, motivo] = ['Python (uv run --script)', 'Lógica y HTTP serio: librerías y tipos.'];
  } else if (r.datos === 'estructurados') {
    [lenguaje, motivo] =
      r.porta === 'host'
        ? ['Nushell o Python', 'Datos tabulares sin awk frágil.']
        : ['Python', 'Datos estructurados portables.'];
  } else if (r.porta === 'unix') {
    [lenguaje, motivo] = ['POSIX sh', 'Solo texto y portabilidad a cualquier UNIX.'];
  } else if (r.porta === 'varios') {
    [lenguaje, motivo] = ['Python o PowerShell 7', 'Bash no es portable fuera de UNIX.'];
  } else {
    [lenguaje, motivo] = ['Bash', 'Pegamento de comandos en un equipo conocido.'];
  }
  const soluciones: Record<string, string> = {
    manual: 'Script local',
    periodico: 'Script + temporizador de systemd (tema 7)',
    repo: 'Hook o CI (tema 7)',
    externo: 'Servicio: webhook o worker (tema 3)',
    ambiguo: 'Agente con permisos acotados y revisión humana (tema 8)'
  };
  return { lenguaje, solucion: soluciones[r.disparo ?? ''] ?? '', motivo };
}
