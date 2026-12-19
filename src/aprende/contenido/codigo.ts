// Generado desde el artefacto «Fundamentos de informática digital» v26 (2026-12-11).
// A partir de aquí este fichero es la fuente de verdad: edítalo a mano.
/** Explicaciones emergentes de fragmentos de código: [fragmento, explicación]. */
export const TOKENS_CODIGO: readonly (readonly [string, string])[] = [
  [
    'set -Eeuo pipefail',
    'Modo estricto de Bash: -E extiende el aviso de error a las funciones, -e para ante el primer error, -u falla con variables sin definir y pipefail hace fallar una tubería si falla cualquiera de sus pasos.'
  ],
  ['IFS=', 'Separador de campos: define por qué caracteres parte Bash el texto en palabras.'],
  ['getopts', 'Lee las opciones de la línea de órdenes (como -n) una a una.'],
  [
    'flock -n',
    'Pide un bloqueo exclusivo sobre un fichero; con -n falla enseguida si otro proceso ya lo tiene.'
  ],
  ['mktemp -d', 'Crea una carpeta temporal con nombre único e imprevisible.'],
  [
    'trap',
    'Ejecuta una orden cuando ocurre una señal o un evento, como salir (EXIT) o fallar (ERR).'
  ],
  ['logger -t', 'Envía una línea al registro del sistema (journald) con una etiqueta.'],
  ['exit 64', 'Código de salida 64 (EX_USAGE): el programa se invocó mal.'],
  ['exit 75', 'Código de salida 75 (EX_TEMPFAIL): fallo temporal; se puede reintentar.'],
  ['$LINENO', 'Número de la línea del script que se está ejecutando.'],
  ['"$@"', 'Todos los argumentos recibidos, cada uno como una palabra intacta.'],
  ['Type=simple', 'El proceso lanzado es el propio servicio y no se bifurca.'],
  ['ExecStart=', 'Orden que arranca el servicio; usa siempre rutas absolutas.'],
  ['Restart=on-failure', 'Reinicia el servicio si termina con error, pero no si lo paras tú.'],
  ['RestartSec=', 'Segundos de espera antes de reiniciar.'],
  ['NoNewPrivileges=yes', 'Impide que el proceso y sus hijos ganen más privilegios.'],
  ['WantedBy=', 'Con qué objetivo del sistema se activa esta unit al hacer enable.'],
  ['OnCalendar=', 'Cuándo se dispara el temporizador, con formato año-mes-día hora.'],
  ['RandomizedDelaySec=', 'Retraso aleatorio para que varias tareas no coincidan.'],
  [
    'Persistent=true',
    'Si el equipo estaba apagado a la hora prevista, ejecuta la tarea al encender.'
  ],
  ['runs-on', 'Tipo de máquina en la que corre el trabajo.'],
  ['uses:', 'Reutiliza una acción ya hecha, como descargar el repositorio.'],
  ['schedule', 'Disparador por tiempo, con sintaxis cron y hora UTC.'],
  [
    'stop_reason',
    'Motivo por el que el modelo dejó de responder; tool_use indica que pide una herramienta.'
  ],
  ['tool_result', 'Mensaje con el resultado de una herramienta, enlazado por su identificador.'],
  ['input_schema', 'Esquema JSON que describe los parámetros de la herramienta.'],
  ['max_tokens', 'Máximo de tokens que puede generar el modelo en esa respuesta.'],
  [
    'Authorization: Bearer',
    'Cabecera con la credencial de quien hace la petición; nunca va en la URL.'
  ],
  ['Content-Type', 'Formato del cuerpo de la petición o de la respuesta.'],
  ['Cache-Control', 'Reglas sobre si y cuánto tiempo puede guardarse la respuesta en caché.'],
  ['"exports"', 'Lo único que otros pueden importar de este paquete: su API pública.'],
  ['"devDependencies"', 'Paquetes solo para desarrollar y probar; no viajan con la librería.'],
  ['"dependencies"', 'Paquetes que la librería necesita para funcionar.']
];
