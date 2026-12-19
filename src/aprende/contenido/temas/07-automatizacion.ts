// Generado desde el artefacto «Fundamentos de informática digital» v26 (2026-12-11).
// A partir de aquí este fichero es la fuente de verdad: edítalo a mano.
import type { Tema } from '../../tipos';

export const tema: Tema = {
  eyebrow: 'Tema 7 · programas que se lanzan solos',
  h1: 'Automatización | Disparador',
  lead: 'Cómo hacer que un programa se ejecute sin que lo lances tú: ante un evento (hooks) o en un momento concreto (temporizadores), en tu equipo, en tu repositorio y en la nube.',
  obj: [
    'Distinguir el disparo por evento del disparo por tiempo.',
    'Crear un hook de git y un temporizador de systemd.',
    'Elegir dónde automatizar: equipo, repositorio o nube.',
    'Hacer automatizaciones seguras: idempotentes, sin solapes y con registro.'
  ],
  res: [
    'Automatizar es disparador más acción: el disparador decide cuándo y el programa, qué.',
    'Los hooks reaccionan a eventos; los temporizadores, a la hora.',
    'Toda automatización debe ser idempotente, no solaparse y dejar registro.',
    'Lo que toca dinero, datos de clientes o borrados necesita revisión humana.'
  ],
  secs: [
    {
      id: 't7-que',
      nav: 'Qué es',
      t: 'Qué es automatizar',
      s: 'Un disparador decide cuándo; un programa decide qué.',
      b: [
        {
          k: 'cards',
          items: [
            [
              'Definición',
              'Dejar que un programa se ejecute solo cuando se cumple una condición. Tiene dos partes: el disparador (cuándo) y la acción (qué).'
            ],
            [
              'Por evento: hooks',
              'Un hook es un punto de enganche: cuando ocurre algo (un commit, una actualización, conectar un disco), el sistema ejecuta tu programa.'
            ],
            [
              'Por tiempo: temporizadores',
              'Un temporizador lanza el programa a una hora fija o cada cierto intervalo: cada noche, cada lunes, cada 15 minutos.'
            ],
            [
              'Las piezas de antes',
              'La acción es un programa (tema 1) que usa librerías (tema 2). El disparador lo aporta un servicio (tema 3), el sistema operativo (tema 5) o la red (tema 6).'
            ]
          ]
        },
        {
          k: 'h3',
          t: 'Disparadores habituales'
        },
        {
          k: 'tabla',
          filtro: true,
          h: ['Disparador', 'Tipo', 'Ejemplo'],
          rows: [
            ['git hook', 'Evento del repositorio', 'Revisar el código antes de cada commit'],
            ['Hook de pacman', 'Evento del sistema', 'Avisar o limpiar tras actualizar paquetes'],
            ['Regla udev', 'Evento de hardware', 'Copia de seguridad al conectar un disco'],
            ['Path unit', 'Cambio en un fichero', 'Procesar lo que cae en una carpeta'],
            ['Webhook', 'Evento en otro servicio', 'Desplegar al fusionar una pull request'],
            ['CI (GitHub Actions)', 'Evento en la nube', 'Tests en cada push'],
            [
              'Temporizador de systemd o cron',
              'Tiempo en tu equipo',
              'Copia de seguridad nocturna'
            ],
            [
              'Programación en la nube',
              'Tiempo en una plataforma',
              'Informe semanal con GitHub Actions o el cron de Vercel'
            ]
          ]
        }
      ]
    },
    {
      id: 't7-temporizador',
      nav: 'Temporizador',
      t: 'Estructura de un temporizador',
      s: 'Un temporizador de systemd explicado línea a línea.',
      b: [
        {
          k: 'anat',
          nota: 'Acompaña a un backup.service con el mismo nombre, que contiene la acción.',
          lines: [
            [
              '# ~/.config/systemd/user/backup.timer',
              'Temporizador de usuario: lanza backup.service.'
            ],
            ['[Unit]', ''],
            ['Description=Copia de seguridad diaria', 'Texto para systemctl list-timers.'],
            ['[Timer]', 'Cuándo se dispara.'],
            ['OnCalendar=*-*-* 03:00:00', 'Cada día a las 03:00. Formato: año-mes-día hora.'],
            ['RandomizedDelaySec=15min', 'Retraso aleatorio para no coincidir con otras tareas.'],
            ['Persistent=true', 'Si el equipo estaba apagado, se ejecuta al encender.'],
            ['[Install]', ''],
            ['WantedBy=timers.target', 'Se activa con systemctl --user enable --now backup.timer.']
          ]
        },
        {
          k: 'tabla',
          h: ['Expresión OnCalendar', 'Significa'],
          rows: [
            ['hourly', 'Cada hora en punto'],
            ['daily', 'Cada día a medianoche'],
            ['Mon *-*-* 09:00', 'Los lunes a las 9:00'],
            ['*-*-* *:00/15', 'Cada 15 minutos'],
            ['*-*-01 08:00', 'El día 1 de cada mes a las 8:00']
          ]
        },
        {
          k: 'rule',
          t: 'Comprueba cualquier expresión con systemd-analyze calendar: te dice cuándo será la próxima ejecución. En cron, 0 3 * * * equivale a las 03:00 diarias; systemd añade registro en journald, recuperación tras un apagado y dependencias.'
        }
      ]
    },
    {
      id: 't7-hooks',
      nav: 'Hooks',
      t: 'Hooks en tu equipo',
      s: 'Dónde se enganchan los programas a los eventos locales.',
      b: [
        {
          k: 'tabla',
          filtro: true,
          h: ['Hook', 'Dónde vive', 'Se dispara'],
          rows: [
            [
              'pre-commit (git)',
              '.git/hooks/ o un gestor como lefthook',
              'Antes de crear un commit; si falla, no hay commit'
            ],
            ['commit-msg (git)', '.git/hooks/', 'Al escribir el mensaje; valida su formato'],
            ['pre-push (git)', '.git/hooks/', 'Antes de subir; buen sitio para tests largos'],
            [
              'Hook de pacman',
              '/etc/pacman.d/hooks/*.hook',
              'Antes o después de instalar, actualizar o borrar paquetes'
            ],
            ['Regla udev', '/etc/udev/rules.d/', 'Al conectar o quitar hardware'],
            ['Path unit', '~/.config/systemd/user/*.path', 'Al cambiar un fichero o una carpeta']
          ]
        },
        {
          k: 'rule',
          t: 'Los hooks de git no se suben con el repositorio. Para compartirlos con tu equipo, guárdalos en una carpeta versionada y apunta a ella con git config core.hooksPath.'
        }
      ]
    },
    {
      id: 't7-ci',
      nav: 'CI',
      t: 'Automatizar en la nube',
      s: 'Un workflow de GitHub Actions con disparos por evento y por tiempo.',
      b: [
        {
          k: 'anat',
          nota: 'Fichero .github/workflows/ci.yml del repositorio.',
          lines: [
            ['name: ci', 'Nombre visible en la pestaña Actions.'],
            ['on:', 'Disparadores.'],
            ['  push: { branches: [main] }', 'Evento: cada push a main.'],
            ['  pull_request:', 'Evento: cada pull request.'],
            ['  schedule: [{ cron: "0 6 * * 1" }]', 'Tiempo: los lunes a las 06:00 UTC.'],
            ['jobs:', ''],
            ['  test:', 'Un trabajo llamado test.'],
            ['    runs-on: ubuntu-latest', 'Máquina limpia que presta GitHub.'],
            ['    steps:', ''],
            ['      - uses: actions/checkout@v5', 'Descarga el repositorio.'],
            ['      - run: npm ci', 'Instala exactamente lo que fija el lockfile (tema 2).'],
            ['      - run: npm test', 'Si falla, la pull request queda marcada en rojo.']
          ]
        }
      ]
    },
    {
      id: 't7-donde',
      nav: 'Dónde',
      t: 'Dónde automatizar',
      s: 'Cada situación tiene un sitio natural.',
      b: [
        {
          k: 'tabla',
          h: ['Situación', 'Dónde', 'Por qué'],
          rows: [
            [
              'Tarea de tu equipo (copias, limpieza)',
              'Temporizador de systemd de usuario',
              'Funciona sin red y deja registro en journald'
            ],
            [
              'Revisión antes de compartir código',
              'git hook local',
              'Respuesta inmediata, antes de que llegue al equipo'
            ],
            [
              'Comprobación que todo el equipo debe pasar',
              'CI en la nube',
              'Nadie puede saltársela y corre en una máquina limpia'
            ],
            [
              'Tarea periódica de un producto web',
              'Cron de la plataforma (Vercel, Supabase)',
              'Vive junto a la aplicación, sin servidor propio'
            ],
            [
              'Reaccionar a otro servicio',
              'Webhook hacia un servicio (tema 3)',
              'Inmediato, sin preguntar cada minuto'
            ]
          ]
        }
      ]
    },
    {
      id: 't7-operar',
      nav: 'Operar',
      t: 'Órdenes básicas',
      s: 'Ver, probar y revisar automatizaciones.',
      b: [
        {
          k: 'code',
          nota: 'gh requiere la CLI de GitHub autenticada.',
          t: "systemctl --user list-timers                 # temporizadores y próxima ejecución\nsystemd-analyze calendar 'Mon *-*-* 09:00'   # comprobar una expresión\nsystemctl --user start backup.service        # ejecutar la acción ya, sin esperar\njournalctl --user -u backup -n 50            # qué pasó en las últimas ejecuciones\ngit config core.hooksPath .githooks          # usar hooks versionados\nls /etc/pacman.d/hooks/                      # hooks de pacman instalados\ngh run list --limit 5                        # últimas ejecuciones de CI"
        }
      ]
    },
    {
      id: 't7-ejemplos',
      nav: 'Ejemplos',
      t: 'Implementaciones de ejemplo',
      s: 'Linux, repositorios e IA. Pruébalos antes de usarlos en serio.',
      b: [
        {
          k: 'ej',
          items: [
            {
              t: 'Linux · copia de seguridad nocturna',
              d: 'La acción que dispara el temporizador de la estructura. --delete replica también los borrados: pruébalo antes con --dry-run.',
              c: '# ~/.config/systemd/user/backup.service\n[Unit]\nDescription=Copia de Work al disco externo\nConditionPathIsMountPoint=/run/media/%u/backup\n\n[Service]\nType=oneshot\nExecStart=/usr/bin/rsync -a --delete %h/Work/ /run/media/%u/backup/Work/\n\n# activar:\nsystemctl --user daemon-reload\nsystemctl --user enable --now backup.timer'
            },
            {
              t: 'Repositorios · tests antes de cada push',
              d: 'Hook versionado: cada persona del equipo lo activa una vez con core.hooksPath.',
              c: 'mkdir -p .githooks\ncat > .githooks/pre-push <<\'EOF\'\n#!/bin/sh\nset -eu\necho "Ejecutando tests antes de subir…"\nnpm test\nEOF\nchmod +x .githooks/pre-push\ngit config core.hooksPath .githooks'
            },
            {
              t: 'IA · resumen semanal de issues',
              d: 'Un temporizador semanal lanza este script. El modelo solo escribe un informe; una persona decide qué hacer.',
              c: '#!/usr/bin/env bash\n# ~/bin/resumen-issues.sh\nset -euo pipefail\nmkdir -p "$HOME/informes"\ngh issue list -R OWNER/REPO --state open --json number,title,labels,updatedAt |\n  claude -p "Agrupa estos issues por prioridad y propone tres próximos pasos. Responde en Markdown." \\\n  > "$HOME/informes/issues-$(date +%F).md"'
            }
          ]
        }
      ]
    },
    {
      id: 't7-calidad',
      nav: 'Calidad',
      t: 'Calidad y seguridad',
      s: 'Una automatización que falla en silencio es peor que ninguna.',
      b: [
        {
          k: 'tabla',
          filtro: true,
          h: ['Práctica', 'Cómo', 'Por qué'],
          rows: [
            [
              'Idempotente',
              'Comprobar antes de actuar; mismo resultado si se repite',
              'Un disparo doble no causa daños'
            ],
            [
              'Sin solapes',
              'flock, o dejar que systemd no arranque una unit que ya corre',
              'Dos ejecuciones a la vez pueden corromper datos'
            ],
            [
              'Registro',
              'journald o un log con fecha',
              'Saber qué se ejecutó, cuándo y con qué resultado'
            ],
            [
              'Aviso de fallo',
              'OnFailure= en la unit o una notificación',
              'Enterarte cuando algo deja de funcionar'
            ],
            [
              'Probar a mano primero',
              'systemctl --user start, rsync --dry-run',
              'Ver el efecto antes de dejarla sola'
            ],
            [
              'Hora y zona',
              'Los timers usan hora local; GitHub Actions, UTC',
              'Evitar ejecuciones a horas inesperadas'
            ],
            [
              'Revisión humana',
              'Para pagos, borrados y mensajes a clientes',
              'Lo irreversible no se automatiza sin control'
            ]
          ]
        }
      ]
    },
    {
      id: 't7-ia',
      regla:
        'Regla práctica: automatiza con scripts lo determinista y deja que el modelo proponga mientras una persona decide.',
      nav: 'IA',
      t: 'Inteligencia artificial',
      s: 'Cuándo un disparador debe lanzar un modelo y cuándo no.',
      b: [
        {
          k: 'cards',
          num: true,
          items: [
            [
              'Un agente como acción',
              'El disparador puede lanzar un agente en lugar de un script: revisar una pull request al abrirse o resumir incidencias cada lunes.'
            ],
            [
              'Determinista primero',
              'Si la tarea tiene reglas claras, un script es más barato, rápido y predecible. Reserva la IA para lo que exige interpretar.'
            ],
            [
              'Salida revisable',
              'Que el agente proponga (un comentario, un borrador, un informe) y una persona decida. Nada de acciones irreversibles automáticas.'
            ],
            [
              'Coste programado',
              'Un temporizador que llama a un modelo cada 5 minutos multiplica la factura. Calcula llamadas por precio antes de activarlo.'
            ]
          ]
        }
      ]
    }
  ]
};
