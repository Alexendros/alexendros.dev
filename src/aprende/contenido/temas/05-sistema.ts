// Generado desde el artefacto «Fundamentos de informática digital» v26 (2026-12-11).
// A partir de aquí este fichero es la fuente de verdad: edítalo a mano.
import type { Tema } from '../../tipos';

export const tema: Tema = {
  eyebrow: 'Tema 5 · lo que hay debajo de todo',
  h1: 'Sistema operativo | Núcleo',
  lead: 'Qué hace un sistema operativo, cómo reparte el hardware entre programas y cómo se organizan procesos, ficheros, usuarios y arranque en Linux.',
  obj: [
    'Explicar qué hace el sistema operativo entre el hardware y los programas.',
    'Distinguir kernel, espacio de usuario y drivers.',
    'Moverte por el sistema de ficheros y entender los permisos.',
    'Seguir el arranque del equipo y diagnosticar procesos y memoria.'
  ],
  res: [
    'El sistema operativo reparte CPU, memoria, almacenamiento y dispositivos entre programas.',
    'El kernel manda; los programas piden lo que necesitan con llamadas al sistema.',
    'En Linux casi todo se presenta como un fichero, con dueño y permisos.',
    'Del encendido al escritorio: firmware, gestor de arranque, kernel y systemd.'
  ],
  secs: [
    {
      id: 't5-que',
      nav: 'Qué es',
      t: 'Qué es un sistema operativo',
      s: 'El intermediario entre el hardware y todo lo que viste en los temas 1 a 4.',
      b: [
        {
          k: 'cards',
          items: [
            [
              'Definición',
              'El software que gestiona el hardware y lo ofrece a los programas de forma segura y compartida. Linux, Windows, macOS, Android e iOS son sistemas operativos.'
            ],
            [
              'Árbitro',
              'Decide qué programa usa la CPU en cada instante, cuánta memoria recibe cada uno y quién puede leer cada fichero. Sin él, cada programa tendría que saber manejar cada pieza de hardware.'
            ],
            [
              'Kernel y espacio de usuario',
              'El kernel (núcleo) tiene acceso total al hardware. Tus programas viven en el espacio de usuario y piden lo que necesitan mediante llamadas al sistema.'
            ],
            [
              'Distribución',
              'Linux es solo el kernel. Una distribución como Arch añade gestor de paquetes, systemd, utilidades y escritorio. Omarchy suma sobre Arch una configuración lista con Hyprland.'
            ]
          ]
        },
        {
          k: 'h3',
          t: 'Las capas de tu equipo'
        },
        {
          k: 'tabla',
          h: ['Capa', 'Qué es', 'En el equipo de referencia'],
          rows: [
            [
              'Hardware',
              'CPU, GPU, memoria, almacenamiento y periféricos',
              'Ryzen AI 7 350, RTX 5060 Laptop, 32 GB'
            ],
            [
              'Firmware',
              'UEFI: el primer código que corre al encender',
              'UEFI 2.90 (American Megatrends)'
            ],
            [
              'Kernel',
              'Procesos, memoria, drivers y red',
              'Linux (consulta la versión con uname -r)'
            ],
            [
              'Espacio de usuario',
              'Servicios, librerías y aplicaciones',
              'systemd, glibc, Hyprland y tus programas'
            ]
          ]
        }
      ]
    },
    {
      id: 't5-procesos',
      nav: 'Procesos',
      t: 'Procesos y memoria',
      s: 'Cómo reparte el kernel la CPU y la memoria entre programas.',
      b: [
        {
          k: 'tabla',
          filtro: true,
          h: ['Concepto', 'Qué es', 'Cómo verlo'],
          rows: [
            ['Proceso', 'Programa en ejecución, identificado por su PID', 'ps aux, btop'],
            ['Hilo', 'Parte de un proceso que se ejecuta en paralelo', 'ps -eLf'],
            [
              'Planificador',
              'Reparte la CPU entre procesos muchas veces por segundo',
              'nproc (16 hilos en el equipo de referencia)'
            ],
            [
              'Memoria virtual',
              'Cada proceso cree tener su propia memoria; el kernel la traduce a RAM real',
              'free -h'
            ],
            ['Swap', 'Espacio en disco para la memoria que no cabe en RAM', 'swapon --show'],
            [
              'OOM killer',
              'Si se agota la memoria, el kernel termina un proceso para salvar el sistema',
              'journalctl -k | grep -i oom'
            ],
            ['Prioridad', 'Qué proceso tiene preferencia en la CPU', 'nice, renice']
          ]
        }
      ]
    },
    {
      id: 't5-ficheros',
      nav: 'Ficheros',
      t: 'Sistema de ficheros',
      s: 'Dónde vive cada cosa en Linux, carpeta a carpeta.',
      b: [
        {
          k: 'anat',
          nota: 'Estructura estándar de Linux (FHS), común a casi todas las distribuciones.',
          lines: [
            ['/', 'Raíz: todo cuelga de aquí, incluidos otros discos.'],
            ['├── etc/', 'Configuración del sistema.'],
            ['├── home/tu-usuario/', 'Tus ficheros y tu configuración (~/.config).'],
            ['├── usr/bin/', 'Programas instalados por el gestor de paquetes.'],
            ['├── usr/lib/', 'Librerías del sistema (tema 2).'],
            ['├── var/log/', 'Registros; journald guarda los suyos en var/log/journal.'],
            ['├── tmp/', 'Temporales; se vacía al reiniciar.'],
            ['├── dev/', 'Dispositivos presentados como ficheros.'],
            ['├── proc/', 'Procesos y kernel como ficheros: /proc/PID.'],
            ['├── sys/', 'Hardware y drivers expuestos por el kernel.'],
            ['└── boot/', 'Kernel y ficheros de arranque.']
          ]
        },
        {
          k: 'rule',
          t: '«Todo es un fichero»: en Linux, discos, teclados, procesos y ajustes del kernel aparecen como ficheros. Por eso las mismas herramientas (cat, ls, permisos) sirven para casi todo.'
        }
      ]
    },
    {
      id: 't5-permisos',
      nav: 'Permisos',
      t: 'Usuarios y permisos',
      s: 'Quién puede leer, escribir o ejecutar cada fichero.',
      b: [
        {
          k: 'tabla',
          h: ['Concepto', 'Qué es', 'Ejemplo'],
          rows: [
            ['Usuario', 'Identidad con un número propio (UID)', 'id'],
            ['root', 'Superusuario: puede hacerlo todo', 'sudo orden'],
            ['Grupo', 'Conjunto de usuarios con permisos comunes', 'groups'],
            [
              'Permisos rwx',
              'Leer (r), escribir (w) y ejecutar (x) para dueño, grupo y resto',
              '-rwxr-x--- : dueño todo, grupo leer y ejecutar, resto nada'
            ],
            [
              'Modo numérico',
              'Los mismos permisos en cifras: r=4, w=2, x=1',
              'chmod 750 script.sh'
            ],
            ['Dueño', 'Usuario y grupo que poseen el fichero', 'chown usuario:grupo fichero']
          ]
        },
        {
          k: 'rule',
          t: 'Usa sudo solo para la orden que lo necesita. Un script que corre entero como root convierte cualquier error en un error de todo el sistema.'
        }
      ]
    },
    {
      id: 't5-hardware',
      nav: 'Hardware',
      t: 'Drivers y hardware',
      s: 'Cómo habla el kernel con cada pieza física.',
      b: [
        {
          k: 'tabla',
          filtro: true,
          h: ['Pieza', 'Driver en Linux', 'Cómo comprobarlo'],
          rows: [
            [
              'GPU NVIDIA',
              'nvidia-open (módulos abiertos, obligatorios en la serie RTX 50)',
              'nvidia-smi, lspci -k'
            ],
            ['GPU integrada AMD', 'amdgpu', 'lspci -k'],
            ['Teclado e iluminación', 'HID genérico del kernel', 'ls /dev/hidraw*'],
            ['Wi-Fi y Bluetooth', 'Módulo según el fabricante del chip', 'lspci -k, rfkill list'],
            ['Almacenamiento', 'nvme o ahci según el disco', 'lsblk']
          ]
        },
        {
          k: 'rule',
          t: 'El microcódigo de la CPU (paquete amd-ucode en Arch) corrige fallos del procesador en cada arranque. Mantenlo actualizado como cualquier otro paquete.'
        }
      ]
    },
    {
      id: 't5-arranque',
      nav: 'Arranque',
      t: 'Del encendido al escritorio',
      s: 'Los cinco pasos del arranque y cómo medirlos.',
      b: [
        {
          k: 'tabla',
          h: ['Paso', 'Quién', 'Qué ocurre'],
          rows: [
            ['1', 'Firmware UEFI', 'Comprueba el hardware y busca un gestor de arranque'],
            [
              '2',
              'Gestor de arranque',
              'Limine, systemd-boot o GRUB. En el equipo de referencia, Limine 12.11.3 carga una UKI: kernel, initramfs y parámetros en un solo fichero .efi'
            ],
            [
              '3',
              'Kernel + initramfs',
              'Inicializa el hardware, descifra el disco si está cifrado y monta la raíz'
            ],
            [
              '4',
              'systemd (PID 1)',
              'Arranca los servicios en paralelo según sus dependencias (tema 3)'
            ],
            ['5', 'Sesión', 'Inicio de sesión, Hyprland y tus servicios de usuario']
          ]
        },
        {
          k: 'code',
          nota: 'Para ver cuánto tarda cada paso y qué falló.',
          t: 'bootctl status               # firmware, gestor de arranque y Secure Boot\nsystemd-analyze              # tiempo de firmware, kernel y espacio de usuario\nsystemd-analyze blame | head # servicios más lentos\njournalctl -b -p warning     # avisos y errores de este arranque'
        }
      ]
    },
    {
      id: 't5-operar',
      nav: 'Operar',
      t: 'Órdenes básicas',
      s: 'Para conocer y vigilar tu sistema.',
      b: [
        {
          k: 'code',
          nota: 'pacman -Syu es específico de Arch; el resto funciona en cualquier Linux.',
          t: 'uname -r                      # versión del kernel\nlscpu | head; free -h         # CPU y memoria\nlsblk -f                      # discos, particiones y sistemas de ficheros\ndf -h                         # espacio libre\nps aux --sort=-%mem | head    # procesos que más memoria usan\nbtop                          # monitor interactivo\njournalctl -k -b              # mensajes del kernel en este arranque\nsudo pacman -Syu              # actualizar todo el sistema'
        }
      ]
    },
    {
      id: 't5-ejemplos',
      nav: 'Ejemplos',
      t: 'Implementaciones de ejemplo',
      s: 'Linux, repositorios e IA. Pruébalos antes de usarlos en serio.',
      b: [
        {
          k: 'ej',
          items: [
            {
              t: 'Linux · un proceso visto como ficheros',
              d: 'Lee el estado de un proceso directamente en /proc, sin herramientas extra.',
              c: "pid=$(pgrep -n Hyprland)\ngrep -E 'Name|State|VmRSS|Threads' /proc/$pid/status\nls /proc/$pid/fd | wc -l          # ficheros abiertos\ncat /proc/loadavg                 # carga media de la CPU"
            },
            {
              t: 'Repositorios · permisos correctos',
              d: 'Secretos legibles solo por ti y scripts ejecutables; git guarda el bit de ejecución.',
              c: 'chmod 700 ~/.ssh && chmod 600 ~/.ssh/id_ed25519   # clave privada solo tuya\nchmod 600 .env                                     # secretos del proyecto\nchmod +x scripts/*.sh                              # scripts ejecutables\ngit ls-files -s scripts/ | head                    # 100755 = ejecutable'
            },
            {
              t: 'IA · ¿cabe este modelo en mi equipo?',
              d: 'Compara la memoria de la GPU con el tamaño del modelo antes de descargarlo.',
              c: 'nvidia-smi --query-gpu=name,memory.total,memory.used --format=csv\nfree -h\n# Regla aproximada: un modelo de 8B parámetros cuantizado a 4 bits ocupa unos 5 GB.\n# Si cabe en la VRAM (8 GB en la RTX 5060 Laptop), irá rápido; si no, se reparte con la RAM y se ralentiza.'
            }
          ]
        }
      ]
    },
    {
      id: 't5-calidad',
      nav: 'Calidad',
      t: 'Calidad y seguridad',
      s: 'Hábitos que mantienen un sistema sano y protegido.',
      b: [
        {
          k: 'tabla',
          filtro: true,
          h: ['Práctica', 'Cómo', 'Por qué'],
          rows: [
            [
              'Actualizar completo',
              'sudo pacman -Syu, nunca a medias',
              'Parches de seguridad; en Arch, una actualización parcial puede romper el sistema'
            ],
            [
              'Leer antes de actualizar',
              'Noticias de archlinux.org',
              'Avisan cuando hace falta intervenir a mano'
            ],
            ['Cifrado de disco', 'LUKS', 'Un portátil perdido no expone tus datos'],
            [
              'Instantáneas',
              'Snapper o Timeshift sobre btrfs antes de actualizar',
              'Volver atrás si algo falla'
            ],
            [
              'Mínimo privilegio',
              'Usuario normal para el día a día; sudo puntual',
              'Un error o un programa malicioso no toca el sistema'
            ],
            [
              'Cortafuegos',
              'ufw o nftables con todo cerrado por defecto',
              'Ningún puerto abierto por accidente (tema 6)'
            ],
            [
              'Arranque seguro',
              'Secure Boot con claves propias (sbctl)',
              'Impide arrancar un kernel modificado; en el equipo de referencia está desactivado'
            ],
            ['Vigilar errores', 'journalctl -p err -b', 'Detectar fallos antes de que sean averías']
          ]
        }
      ]
    },
    {
      id: 't5-ia',
      regla:
        'Regla práctica: antes de descargar un modelo, compara su tamaño con la memoria de tu GPU, y a un agente dale solo los permisos que darías a una persona recién incorporada.',
      nav: 'IA',
      t: 'Inteligencia artificial',
      s: 'Lo que el sistema operativo decide sobre la IA que puedes ejecutar.',
      b: [
        {
          k: 'cards',
          num: true,
          items: [
            [
              'La IA local depende del sistema',
              'Drivers de GPU, CUDA y memoria disponibles determinan qué modelos puedes ejecutar y a qué velocidad.'
            ],
            [
              'VRAM frente a RAM',
              'Un modelo que no cabe en la memoria de la GPU se reparte con la RAM y va mucho más lento.'
            ],
            [
              'Agentes con tus permisos',
              'Un agente que ejecuta órdenes en tu terminal tiene tus permisos. Dale un usuario o un contenedor aislado y revisa lo que va a ejecutar.'
            ],
            [
              'Diagnóstico asistido',
              'Pegar la salida de journalctl en un asistente acelera el diagnóstico. Revisa antes que no contenga secretos ni datos personales.'
            ]
          ]
        }
      ]
    }
  ]
};
