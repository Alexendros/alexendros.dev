// Generado desde el artefacto «Fundamentos de informática digital» v26 (2026-12-11).
// A partir de aquí este fichero es la fuente de verdad: edítalo a mano.
import type { Tema } from '../../tipos';

export const tema: Tema = {
  eyebrow: 'Tema 1 · la unidad',
  h1: 'Script | Programa',
  lead: 'Aprende qué es un programa, qué es un script y cómo usarlos para automatizar tu trabajo. Los ejemplos están pensados para el equipo de referencia de la ruta; en otros equipos Linux funcionan con cambios mínimos.',
  obj: [
    'Explicar con tus palabras qué es un programa y qué es un script.',
    'Reconocer tipos de script por su propósito, su lenguaje y su contexto.',
    'Leer y adaptar un script Bash con buenas prácticas.',
    'Elegir el lenguaje adecuado para una tarea concreta.'
  ],
  res: [
    'Un script es un programa corto que coordina otros programas.',
    'La forma de los datos (texto o estructurados) decide el lenguaje más que la sintaxis.',
    'Un buen script falla de forma visible y se puede repetir sin daños.',
    'Si necesitas tests, tipos o mantenimiento en equipo, has superado el script.'
  ],
  secs: [
    {
      id: 'que',
      nav: 'Qué es',
      t: 'Qué es el scripting',
      s: 'La idea básica, antes de ver código.',
      b: [
        {
          k: 'cards',
          items: [
            [
              'Qué es un programa',
              'Una lista de órdenes que el ordenador ejecuta en un orden concreto. Puede tener una línea o miles: la idea es la misma.'
            ],
            [
              'Qué es un script',
              'Un programa corto que se ejecuta tal como está escrito, sin compilarlo antes; lo lee un intérprete. Suele coordinar otros programas: copia ficheros, lanza comandos y avisa si algo falla.'
            ],
            [
              'Para qué sirve',
              'Para automatizar tareas repetitivas. Si haces algo a mano más de dos veces, un script puede hacerlo por ti, siempre igual y sin olvidos.'
            ],
            [
              'Cuándo está bien hecho',
              'Recibe los datos de forma explícita (argumentos), avisa cuando falla, devuelve un código de salida correcto (0 si todo fue bien) y puede ejecutarse varias veces sin estropear nada: es idempotente.'
            ]
          ]
        },
        {
          k: 'rule',
          t: 'Cuándo dejar el script: cuando necesitas tests, comprobar tipos de datos, guardar información entre ejecuciones o que otras personas lo mantengan. Entonces conviene Python o TypeScript, o pasar a un servicio (tema 3).'
        }
      ]
    },
    {
      id: 'anatomia',
      nav: 'Estructura',
      t: 'Estructura de un script',
      s: 'Un script real explicado línea a línea. Lee primero la columna de la derecha.',
      b: [
        {
          k: 'anat',
          nota: 'Copia la plantilla completa y sustituye main().',
          lines: [
            [
              '#!/usr/bin/env bash',
              'Shebang: indica qué intérprete ejecuta el script; env lo busca en el PATH.'
            ],
            [
              'set -Eeuo pipefail',
              'Falla ante error, variable sin definir o tubería rota. -e no actúa dentro de if, && ni ||.'
            ],
            ["IFS=$'\\n\\t'", 'Parte palabras solo por salto de línea y tabulador.'],
            ['readonly SCRIPT=${0##*/}', 'Nombre propio para logs y bloqueo.'],
            [
              'usage() { echo "uso: $SCRIPT [-n] destino" >&2; exit 64; }',
              'Ayuda a stderr; 64 = EX_USAGE (sysexits.h).'
            ],
            [
              'log() { logger -t "$SCRIPT" -- "$*"; echo "$*" >&2; }',
              'A journald; se consulta con journalctl -t nombre.'
            ],
            [
              'dry=0; while getopts n o; do case $o in n) dry=1;; *) usage;; esac; done; shift $((OPTIND-1))',
              'Argumentos declarados, no posicionales sueltos.'
            ],
            ['[[ $# -eq 1 ]] || usage', 'Valida la entrada antes de tocar nada.'],
            [
              'exec 9>"$XDG_RUNTIME_DIR/$SCRIPT.lock"; flock -n 9 || { log \'ya en ejecución\'; exit 75; }',
              'Una sola instancia; 75 = EX_TEMPFAIL.'
            ],
            [
              'tmp=$(mktemp -d); trap \'rm -rf -- "$tmp"\' EXIT',
              'Temporal propio y limpieza garantizada.'
            ],
            ['trap \'log "fallo en línea $LINENO"\' ERR', 'Con -E el trap se hereda en funciones.'],
            [
              'main() { if (( dry )); then log "simulación: $1"; return; fi; log "hecho: $1"; }',
              'La lógica vive en funciones.'
            ],
            ['main "$@"', 'Llamada al final: un fichero cortado a medias no ejecuta nada.']
          ]
        }
      ]
    },
    {
      id: 'tipos',
      nav: 'Tipos',
      t: 'Tipos de script',
      s: 'Tres formas de clasificar un script: para qué sirve, en qué lenguaje se escribe y con qué se conecta.',
      b: [
        {
          k: 'sub',
          t: 'Propósito',
          s: 'Siete tipos, del más simple al más elaborado.'
        },
        {
          k: 'tabla',
          h: ['Tipo', 'Para qué', 'Estructura'],
          rows: [
            [
              'Una línea (one-liner) o alias',
              'Ahorrar tecleo interactivo',
              'Una tubería, sin control de errores'
            ],
            [
              'Pegamento (glue)',
              'Encadenar comandos existentes',
              'Pasos en secuencia, pocos datos de entrada'
            ],
            [
              'Tarea programada',
              'Mantenimiento periódico',
              'Idempotente y con registro; lo lanza un temporizador'
            ],
            [
              'Hook',
              'Reaccionar a un evento (commit, deploy, udev)',
              'Rápido; su código de salida aprueba o bloquea la acción'
            ],
            ['CLI de proyecto', 'Interfaz interna del repo', 'Subcomandos, ayuda y tests'],
            [
              'Bootstrap / provisión',
              'Dejar una máquina lista',
              'Secuencial, comprobaciones de estado'
            ],
            [
              'Flujo de datos (ETL)',
              'Transformar y mover datos',
              'Entrada → transformación → salida'
            ]
          ]
        },
        {
          k: 'sub',
          t: 'Lenguaje',
          s: 'Cada lenguaje maneja los datos a su manera; eso pesa más que su sintaxis.'
        },
        {
          k: 'tabla',
          filtro: true,
          h: ['Lenguaje', 'Cómo maneja los datos', 'Cuándo elegirlo'],
          rows: [
            ['POSIX sh', 'Texto', 'Portable a cualquier UNIX; base para hooks e init'],
            ['Bash', 'Texto', 'Por defecto en Linux; arrays y [[ ]], no portable'],
            ['Nushell', 'Tablas tipadas', 'Datos estructurados nativos; poca adopción en equipos'],
            ['PowerShell 7', 'Objetos .NET', 'Multiplataforma; fuerte en Windows/Azure'],
            [
              'Python',
              'Tipos dinámicos',
              'Lógica, APIs, datos; uv run con dependencias inline (PEP 723)'
            ],
            [
              'TypeScript (Node.js, Deno, Bun, zx)',
              'Tipos estáticos',
              'Automatización en repos JS; Deno/Bun ejecutan .ts directamente'
            ],
            [
              'Go / Rust',
              'Tipos estáticos, compilado',
              'Cuando el entregable es un binario único distribuible'
            ],
            [
              'Lua / Perl / awk',
              'Texto/tablas',
              'Embebido (Neovim, nginx) o legado; awk sigue siendo el rey de columnas'
            ]
          ]
        },
        {
          k: 'sub',
          t: 'Contexto',
          s: 'Con qué partes del sistema o de tu trabajo se conecta un script.'
        },
        {
          k: 'tabla',
          filtro: true,
          h: ['Contexto', 'Interactúa con', 'Lenguajes habituales'],
          rows: [
            [
              'Sistema operativo',
              'systemd, journald, pacman/AUR, usuarios, red, GPU híbrida',
              'Bash, Python'
            ],
            ['Repositorio', 'git, gh, package.json, Makefile/justfile', 'sh, Bash, TS, Python'],
            ['Contenedores', 'Docker/Podman, compose, imágenes', 'Bash, Dockerfile RUN'],
            [
              'Nube / plataforma',
              'CLIs (gh, supabase, vercel), APIs REST',
              'Bash + jq, Python, TS'
            ],
            ['Aplicaciones de escritorio', 'D-Bus, notify-send, portapapeles, HID', 'Bash, Python'],
            ['IA', 'APIs de modelos, CLIs de agentes, servidores MCP', 'Python, TS, Bash + curl'],
            ['Datos', 'CSV/JSON, SQLite/Postgres, ficheros', 'Python, Nushell, awk, jq']
          ]
        }
      ]
    },
    {
      id: 'elegir',
      nav: 'Elegir',
      t: 'Elegir lenguaje y tipo de solución',
      s: 'Responde cuatro preguntas sobre tu tarea y obtén una recomendación razonada: qué lenguaje usar y qué tipo de solución necesitas.',
      b: [
        {
          k: 'selector'
        }
      ]
    },
    {
      id: 'calidad',
      nav: 'Calidad',
      t: 'Calidad y seguridad',
      s: 'Comprobaciones mínimas antes de que un script se ejecute sin supervisión.',
      b: [
        {
          k: 'tabla',
          filtro: true,
          h: ['Práctica', 'Cómo', 'Por qué'],
          rows: [
            [
              'Lint estático',
              'shellcheck script.sh',
              'Comillas, globbing y expansiones erróneas antes de ejecutar'
            ],
            ['Formato', 'shfmt -i 2 -w script.sh', 'Diffs limpios y estilo único'],
            ['Tests', 'bats-core', 'Prueba funciones, salidas y códigos de salida'],
            [
              'Puerta en el repo',
              'pre-commit o job de CI con shellcheck',
              'Nada sin revisar llega a main'
            ],
            [
              'Secretos',
              'systemd-creds, pass o fichero 0600 leído en ejecución',
              'Nunca en el script, el historial ni argv (visible en ps)'
            ],
            [
              'Mínimo privilegio',
              'sudo solo en el paso que lo exige; units con ProtectSystem= y DynamicUser=',
              'Un fallo no hereda root'
            ],
            [
              'Entradas',
              '"$var" siempre, -- antes de rutas, validación con case',
              'Evita inyección por nombres de fichero'
            ],
            ['Temporales', 'mktemp + trap EXIT', 'Sin rutas fijas predecibles en /tmp'],
            [
              'Código remoto',
              'Descargar, verificar hash o firma, leer; nunca curl | bash',
              'Ejecutas lo que revisaste, no lo que sirve el servidor'
            ]
          ]
        }
      ]
    },
    {
      id: 'ejemplos',
      nav: 'Ejemplos',
      t: 'Implementaciones de ejemplo',
      s: 'Código listo para copiar. Pruébalo en tu equipo antes de usarlo en serio.',
      b: [
        {
          k: 'h3',
          t: 'Repositorios'
        },
        {
          k: 'ej',
          items: [
            {
              t: 'Hook pre-commit',
              d: 'Bloquea el commit si fallan formato o tipos. POSIX sh: corre en cualquier clon.',
              c: '#!/bin/sh\n# .git/hooks/pre-commit  (chmod +x)\nset -eu\nfiles=$(git diff --cached --name-only --diff-filter=ACM -- "*.ts" "*.tsx")\n[ -z "$files" ] && exit 0\nnpx prettier --check $files\nnpx tsc --noEmit'
            },
            {
              t: 'justfile como interfaz del repo',
              d: 'Una receta por tarea; el script queda documentado y descubrible con just --list.',
              c: 'set shell := ["bash", "-euo", "pipefail", "-c"]\n\ndev:\n    pnpm dev\n\ncheck:\n    pnpm lint && pnpm typecheck && pnpm test\n\nrelease version:\n    git tag -a v{{version}} -m "v{{version}}"\n    git push origin v{{version}}'
            },
            {
              t: 'Auditar PRs abiertos con gh + jq',
              d: 'Lista PRs con más de 7 días sin actualizar en todos los repos de una organización.',
              c: '#!/usr/bin/env bash\nset -euo pipefail\norg=${1:?uso: $0 organización}\ngh repo list "$org" --limit 200 --json name -q ".[].name" | while read -r r; do\n  gh pr list -R "$org/$r" --json number,title,updatedAt \\\n    -q ".[] | select((now - (.updatedAt|fromdate)) > 604800) | \\"$r #\\(.number) \\(.title)\\""\ndone'
            }
          ]
        },
        {
          k: 'h3',
          t: 'Inteligencia artificial'
        },
        {
          k: 'ej',
          items: [
            {
              t: 'Llamada directa a la API desde Bash',
              d: 'Resume el diff staged. Sin SDK: curl + jq. La clave vive en el entorno, nunca en el script.',
              c: '#!/usr/bin/env bash\nset -euo pipefail\n: "$ANTHROPIC_API_KEY"\ndiff=$(git diff --cached | head -c 50000)\njq -n --arg d "$diff" \'{model:"claude-sonnet-5-5",max_tokens:400,\n  messages:[{role:"user",content:("Mensaje de commit convencional para:\\n"+$d)}]}\' |\ncurl -s https://api.anthropic.com/v1/messages \\\n  -H "x-api-key: $ANTHROPIC_API_KEY" -H "anthropic-version: 2023-06-01" \\\n  -H "content-type: application/json" -d @- | jq -r ".content[0].text"'
            },
            {
              t: 'Agente en modo headless',
              d: 'Un CLI de agente invocado como un comando más (claude -p). El script fija la tarea y los permisos; el modelo decide los pasos.',
              c: '#!/usr/bin/env bash\nset -euo pipefail\nclaude -p "Revisa src/ y lista funciones sin tests. Solo lectura." \\\n  --allowedTools "Read,Grep,Glob" > informe-tests.md'
            },
            {
              t: 'Script Python autocontenido con uv',
              d: 'Dependencias declaradas en el propio fichero (PEP 723): sin venv manual.',
              c: '#!/usr/bin/env -S uv run --script\n# /// script\n# dependencies = ["anthropic"]\n# ///\nimport sys, anthropic\nmsg = anthropic.Anthropic().messages.create(\n    model="claude-sonnet-5-5", max_tokens=300,\n    messages=[{"role": "user", "content": "Clasifica este log:\\n" + sys.stdin.read()}])\nprint(msg.content[0].text)'
            }
          ]
        },
        {
          k: 'h3',
          t: 'UNIX y Linux'
        },
        {
          k: 'ej',
          items: [
            {
              t: 'Units de systemd en fallo (texto)',
              d: 'Laboratorio, versión Bash. Frágil si cambia el formato de columnas.',
              c: '#!/usr/bin/env bash\nset -euo pipefail\nsystemctl --failed --no-legend --plain | awk \'{print $1}\' | while read -r u; do\n  echo "## $u"\n  journalctl -u "$u" -n 20 --no-pager\ndone > "$HOME/failed-$(date +%F).md"'
            },
            {
              t: 'La misma tarea con datos estructurados',
              d: 'Laboratorio, versión Python: systemctl emite JSON, sin parsear columnas.',
              c: '#!/usr/bin/env python3\nimport json, subprocess as sp\nunits = json.loads(sp.run(["systemctl", "--failed", "-o", "json"],\n                    capture_output=True, text=True, check=True).stdout)\nfor u in units:\n    print("##", u["unit"], u["sub"])'
            },
            {
              t: 'Timer de systemd en lugar de cron',
              d: 'Script + unit + timer de usuario: logs en journald, Persistent recupera ejecuciones perdidas.',
              c: '# ~/.config/systemd/user/backup.service\n[Service]\nType=oneshot\nExecStart=%h/bin/backup.sh\n\n# ~/.config/systemd/user/backup.timer\n[Timer]\nOnCalendar=daily\nPersistent=true\n[Install]\nWantedBy=timers.target\n\n# systemctl --user enable --now backup.timer'
            }
          ]
        }
      ]
    },
    {
      id: 'potencial',
      nav: 'Potencial',
      t: 'Posibilidades de alto potencial',
      s: 'Hacia dónde crece un script cuando crece tu trabajo.',
      b: [
        {
          k: 'h3',
          t: 'Automatización'
        },
        {
          k: 'cards',
          items: [
            [
              'Agentes headless como paso de pipeline',
              'Revisión de PR, triaje de issues o generación de changelog con permisos de solo lectura y salida revisable.'
            ],
            [
              'Servidores MCP propios',
              'Un script existente se expone como herramienta tipada para cualquier agente compatible: se escribe una vez, lo usan todos.'
            ],
            [
              'Eventos en lugar de polling',
              'Webhooks, path units de systemd o inotify disparan el script cuando ocurre algo, no cada N minutos.'
            ]
          ]
        },
        {
          k: 'h3',
          t: 'Productividad'
        },
        {
          k: 'cards',
          items: [
            [
              'Scripts autocontenidos',
              'uv run --script, Deno y Bun eliminan el paso de instalar dependencias: el fichero es el entregable.'
            ],
            [
              'Runners de tareas como documentación',
              'just o Task convierten el conocimiento tribal del repo en recetas descubribles.'
            ],
            [
              'Shells de datos estructurados',
              'Nushell y la salida JSON nativa (systemctl -o json, gh --json, ip -j) acaban con awk frágil.'
            ]
          ]
        },
        {
          k: 'h3',
          t: 'Escalabilidad / incrementabilidad'
        },
        {
          k: 'cards',
          items: [
            [
              'Script → CLI → servicio',
              'Misma lógica en un módulo; se envuelve como CLI y luego como worker o endpoint sin reescribir.'
            ],
            [
              'Del host a la flota',
              'El script validado en local pasa a Ansible o a un workflow reutilizable de GitHub Actions compartido por la organización.'
            ],
            [
              'Del determinismo al agente, por capas',
              'Script determinista para lo conocido; el agente solo decide donde hay ambigüedad, con revisión humana en la salida.'
            ]
          ]
        }
      ]
    },
    {
      id: 'ia1',
      regla:
        'Regla práctica: el script hace lo exacto y repetible; el modelo, solo lo que exige interpretar. Valida siempre su salida.',
      nav: 'IA',
      t: 'Inteligencia artificial',
      s: 'Qué cambia cuando un script trabaja con un modelo de IA.',
      b: [
        {
          k: 'cards',
          num: true,
          items: [
            [
              'El modelo como un paso más',
              'Un script puede enviar texto a un modelo por su API y usar la respuesta: resumir un log, redactar un mensaje de commit, clasificar ficheros.'
            ],
            [
              'Su salida no es fija',
              'La misma pregunta puede dar respuestas distintas. Valida el formato (por ejemplo, que sea JSON válido) antes de usarla en el siguiente paso.'
            ],
            [
              'Escribir scripts con ayuda',
              'Un asistente redacta el primer borrador en segundos. Tú lo lees, lo pasas por shellcheck y lo pruebas antes de confiar en él.'
            ],
            [
              'Coste y secretos',
              'Cada llamada cuesta dinero y envía datos fuera de tu equipo. La clave de la API va en una variable de entorno, nunca dentro del script.'
            ]
          ]
        }
      ]
    }
  ]
};
