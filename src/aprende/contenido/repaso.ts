// Generado desde el artefacto «Fundamentos de informática digital» v26 (2026-12-11).
// A partir de aquí este fichero es la fuente de verdad: edítalo a mano.
import type { Pregunta } from '../tipos';

export const PREGUNTAS: Readonly<Record<number, readonly Pregunta[]>> = {
  '1': [
    {
      pregunta: '¿Qué distingue a un script de otros programas?',
      opciones: [
        'Se ejecuta tal como está escrito, sin compilarlo antes',
        'Solo funciona en Linux',
        'No puede llamar a otros programas'
      ],
      correcta: 0,
      explicacion:
        'Un intérprete lo lee y lo ejecuta directamente, y suele coordinar otros programas. Funciona en muchos sistemas.'
    },
    {
      pregunta: '¿Qué significa que un script sea idempotente?',
      opciones: [
        'Que es muy rápido',
        'Que ejecutarlo varias veces deja el mismo resultado que ejecutarlo una',
        'Que no usa argumentos'
      ],
      correcta: 1,
      explicacion: 'Así, repetir una ejecución por error o por un reintento no causa daños.'
    },
    {
      pregunta: '¿Cuándo conviene pasar de Bash a Python o TypeScript?',
      opciones: [
        'Cuando el script tiene más de diez líneas',
        'Siempre que se use un modelo de IA',
        'Cuando necesitas tests, tipos o que otras personas lo mantengan'
      ],
      correcta: 2,
      explicacion:
        'La longitud no importa: importan los tests, los tipos de datos y el mantenimiento compartido.'
    }
  ],
  '2': [
    {
      pregunta: 'En un framework, ¿quién llama a quién?',
      opciones: [
        'Tu código llama al framework',
        'El framework llama a tu código',
        'Se ejecutan por separado'
      ],
      correcta: 1,
      explicacion:
        'Es la inversión de control: el framework fija la estructura y ejecuta tu código en los puntos que define.'
    },
    {
      pregunta: 'Una dependencia pasa de la versión 1.5.0 a la 2.0.0. ¿Qué indica?',
      opciones: [
        'Que puede romper la compatibilidad',
        'Que solo corrige errores menores',
        'Que añade funciones sin romper nada'
      ],
      correcta: 0,
      explicacion:
        'Un cambio MAYOR avisa de que tu código puede dejar de funcionar y conviene revisarlo.'
    },
    {
      pregunta: '¿Para qué sirve el lockfile?',
      opciones: [
        'Cifrar las dependencias',
        'Bloquear el acceso al repositorio',
        'Fijar la versión exacta de cada dependencia para reproducir la instalación'
      ],
      correcta: 2,
      explicacion: 'Con él, tu equipo y la CI instalan exactamente lo mismo.'
    }
  ],
  '3': [
    {
      pregunta: '¿Qué distingue a un servicio de un programa normal?',
      opciones: [
        'Tiene interfaz gráfica',
        'Sigue en ejecución esperando peticiones o eventos',
        'Solo corre como root'
      ],
      correcta: 1,
      explicacion: 'Un programa termina al acabar su tarea; un servicio permanece activo.'
    },
    {
      pregunta: 'Un servicio escucha en 0.0.0.0. ¿Qué implica?',
      opciones: [
        'Que atiende a cualquier equipo que llegue a tu máquina',
        'Que solo atiende a tu equipo',
        'Que no atiende a nadie'
      ],
      correcta: 0,
      explicacion: 'Por defecto conviene 127.0.0.1, que solo atiende a tu equipo.'
    },
    {
      pregunta: 'Al parar un servicio, ¿qué envía systemd primero?',
      opciones: ['SIGKILL, para forzarlo', 'Nada: lo borra', 'SIGTERM, para pedirle que termine'],
      correcta: 2,
      explicacion: 'Solo si no termina a tiempo envía SIGKILL.'
    }
  ],
  '4': [
    {
      pregunta: '¿Dónde deben ir las comprobaciones de permisos y precios?',
      opciones: ['En el backend', 'En el frontend', 'En el navegador del usuario'],
      correcta: 0,
      explicacion:
        'Lo que corre en el navegador puede modificarse; el servidor es el único lugar fiable.'
    },
    {
      pregunta: 'Para una startup que empieza, ¿qué tipo de aplicación suele ser más razonable?',
      opciones: ['Una app móvil nativa en dos tiendas', 'Una web', 'Una TUI'],
      correcta: 1,
      explicacion: 'La web llega a todo el mundo con un enlace y se actualiza al instante.'
    },
    {
      pregunta: '¿Qué es un monolito?',
      opciones: [
        'Una aplicación en un solo bloque de código y despliegue',
        'Un servidor muy potente',
        'Una app sin base de datos'
      ],
      correcta: 0,
      explicacion: 'Es la opción más sencilla y casi siempre la adecuada para empezar.'
    }
  ],
  '5': [
    {
      pregunta: '¿Qué hace el kernel?',
      opciones: [
        'Dibuja el escritorio',
        'Instala paquetes',
        'Gestiona el hardware y reparte CPU y memoria entre procesos'
      ],
      correcta: 2,
      explicacion: 'Los programas piden recursos al kernel mediante llamadas al sistema.'
    },
    {
      pregunta: 'Un fichero con permisos 750 (rwxr-x---), ¿quién puede ejecutarlo?',
      opciones: ['Todo el mundo', 'El dueño y el grupo', 'Solo root'],
      correcta: 1,
      explicacion: '7 es rwx para el dueño, 5 es r-x para el grupo y 0 no da nada al resto.'
    },
    {
      pregunta: 'Tras cargar el kernel, ¿quién arranca los servicios?',
      opciones: ['systemd (PID 1)', 'El gestor de arranque', 'UEFI'],
      correcta: 0,
      explicacion: 'systemd es el primer proceso y arranca el resto según sus dependencias.'
    }
  ],
  '6': [
    {
      pregunta: '¿Qué hace el DNS?',
      opciones: [
        'Cifra la conexión',
        'Traduce nombres de dominio a direcciones IP',
        'Reparte la carga entre servidores'
      ],
      correcta: 1,
      explicacion: 'Gracias a él escribes un nombre y no una dirección numérica.'
    },
    {
      pregunta: '¿Qué significa un código HTTP 404?',
      opciones: ['El servidor ha fallado', 'Hace falta autenticación', 'El recurso no existe'],
      correcta: 2,
      explicacion: 'Un fallo del servidor es un 5xx, y la falta de credenciales, un 401.'
    },
    {
      pregunta: '¿Qué protege HTTPS?',
      opciones: [
        'Cifra los datos entre cliente y servidor',
        'Acelera la conexión',
        'Oculta tu dirección IP'
      ],
      correcta: 0,
      explicacion: 'Impide que otros en la red lean o alteren lo que envías.'
    }
  ],
  '7': [
    {
      pregunta: '¿Cuál de estos es un disparo por evento?',
      opciones: [
        'Un temporizador de systemd',
        'Un hook pre-commit de git',
        'Una expresión OnCalendar'
      ],
      correcta: 1,
      explicacion: 'El hook reacciona a un commit; las otras dos opciones dependen de la hora.'
    },
    {
      pregunta: '¿Para qué sirve Persistent=true en un temporizador?',
      opciones: [
        'Para repetir la tarea cada segundo',
        'Para ejecutar la tarea al encender si el equipo estaba apagado a la hora prevista',
        'Para impedir que el equipo se apague'
      ],
      correcta: 1,
      explicacion: 'Así no se pierde una copia de seguridad nocturna por tener el portátil apagado.'
    },
    {
      pregunta: '¿Qué debe cumplir una automatización segura?',
      opciones: [
        'Ejecutarse siempre como root',
        'Evitar dejar registros',
        'Ser idempotente, no solaparse y dejar registro'
      ],
      correcta: 2,
      explicacion: 'Y exigir revisión humana en lo irreversible.'
    }
  ],
  '8': [
    {
      pregunta: '¿Qué es una alucinación en un modelo de lenguaje?',
      opciones: [
        'Un error de red',
        'Una respuesta demasiado larga',
        'Una respuesta falsa presentada con seguridad'
      ],
      correcta: 2,
      explicacion: 'Por eso conviene darle fuentes en el contexto y validar lo que responde.'
    },
    {
      pregunta: '¿Qué nivel de autonomía tiene menos riesgo?',
      opciones: [
        'Una llamada: una pregunta, una respuesta',
        'Un agente programado',
        'Un agente con acceso a todo'
      ],
      correcta: 0,
      explicacion: 'Usa siempre el nivel más bajo que resuelva el problema.'
    },
    {
      pregunta: '¿Por qué cada herramienta de un agente es un permiso?',
      opciones: [
        'Porque todas requieren root',
        'Porque el agente puede usarla, por error o por una instrucción maliciosa',
        'Porque cuestan dinero'
      ],
      correcta: 1,
      explicacion:
        'Por eso conviene dar solo las herramientas imprescindibles y, a poder ser, de solo lectura.'
    },
    {
      pregunta: '¿Qué ayuda más a que un modelo siga el estilo que buscas?',
      opciones: [
        'Un ejemplo resuelto',
        'Escribir el prompt en mayúsculas',
        'Hacerlo lo más corto posible'
      ],
      correcta: 0,
      explicacion:
        'Un ejemplo concreto fija el formato y el criterio mejor que una descripción abstracta.'
    }
  ]
};

export const RETOS: Readonly<Record<number, string>> = {
  '1': 'Escribe un script que liste las units de systemd en fallo y guarde un informe con la fecha. Pásalo por shellcheck y ejecútalo dos veces: ¿cambia el resultado?',
  '2': 'Crea una librería mínima con uv init --lib, añade una función con tipos y construye el paquete con uv build. Instálalo después en otro proyecto.',
  '3': 'Crea el servicio docs de la sección de estructura, actívalo con systemctl --user y comprueba con curl y journalctl que responde y deja registro.',
  '4': 'Crea una app Next.js con una ruta /api/hola, llámala con curl y despliega una vista previa con vercel.',
  '5': 'Averigua qué proceso usa más memoria en tu equipo y qué permisos tiene tu clave privada de SSH. ¿Son los correctos?',
  '6': 'Con ss -tlnp lista lo que escucha tu equipo y clasifica cada línea como local o accesible desde la red. Cierra o limita una.',
  '7': 'Programa una copia de seguridad nocturna con un temporizador de usuario, pruébala con --dry-run y comprueba el próximo disparo con systemctl --user list-timers.',
  '8': 'Convierte el diagnóstico de arranque en un agente de solo lectura y comprueba que no puede ejecutar nada fuera de su lista de permisos.'
};
