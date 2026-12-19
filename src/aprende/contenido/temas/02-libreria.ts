// Generado desde el artefacto «Fundamentos de informática digital» v26 (2026-12-11).
// A partir de aquí este fichero es la fuente de verdad: edítalo a mano.
import type { Tema } from '../../tipos';

export const tema: Tema = {
  eyebrow: 'Tema 2 · código que no se ejecuta solo',
  h1: 'Librería | Paquete',
  lead: 'Qué es una librería, cómo llega a tu proyecto en forma de paquete y qué obligaciones y riesgos trae cada dependencia.',
  obj: [
    'Distinguir programa, librería y framework.',
    'Entender cómo un gestor de paquetes instala dependencias.',
    'Leer un número de versión y saber para qué sirve un lockfile.',
    'Evaluar licencia y riesgo de una dependencia antes de añadirla.'
  ],
  res: [
    'Una librería ofrece funciones; tu programa decide cuándo usarlas.',
    'Llega como paquete con versión semántica, y el lockfile fija lo instalado.',
    'Cada dependencia trae licencia y riesgo: evalúalas antes de añadirla.',
    'El gestor del lenguaje y el del sistema conviven, cada uno en su terreno.'
  ],
  secs: [
    {
      id: 't2l-que',
      nav: 'Qué es',
      t: 'Qué es una librería',
      s: 'Código hecho para que lo usen otros programas.',
      b: [
        {
          k: 'cards',
          items: [
            [
              'Definición',
              'Código escrito para que otros programas lo usen. No hace nada por sí sola: ofrece funciones que tu programa llama cuando las necesita.'
            ],
            [
              'Por qué existe',
              'Para no reescribir lo ya resuelto. Leer JSON, cifrar una contraseña o hablar con una API ya lo hizo alguien, y lo han probado miles de usuarios.'
            ],
            [
              'Librería frente a framework',
              'Tú llamas a una librería cuando quieres. Un framework te llama a ti: fija la estructura y ejecuta tu código en los puntos que define. Next.js es un framework; date-fns, una librería.'
            ],
            [
              'Paquete',
              'La forma en que viaja una librería: código, metadatos (nombre, versión, dependencias) y licencia, publicados en un registro como npm o PyPI.'
            ]
          ]
        },
        {
          k: 'h3',
          t: 'Programa, librería y framework'
        },
        {
          k: 'tabla',
          h: ['Dimensión', 'Programa', 'Librería', 'Framework'],
          rows: [
            ['Se ejecuta solo', 'Sí', 'No', 'No: necesita tu código'],
            ['Quién llama a quién', 'Tú lo lanzas', 'Tu código la llama', 'Él llama a tu código'],
            ['Ejemplo', 'git, ffmpeg', 'httpx, date-fns', 'Next.js, Django']
          ]
        }
      ]
    },
    {
      id: 't2l-anatomia',
      nav: 'Estructura',
      t: 'Estructura de un paquete',
      s: 'El fichero package.json de una librería, explicado línea a línea.',
      b: [
        {
          k: 'anat',
          nota: 'En Python, el equivalente es pyproject.toml; en Rust, Cargo.toml.',
          lines: [
            ['{', 'Objeto JSON con los metadatos del paquete.'],
            [
              '  "name": "@iniciativas/fechas",',
              'Nombre único en el registro; @ agrupa los paquetes de una organización.'
            ],
            ['  "version": "1.4.2",', 'Versión semántica: MAYOR.MENOR.PARCHE.'],
            ['  "type": "module",', 'Usa import y export modernos.'],
            [
              '  "exports": "./dist/index.js",',
              'Lo único que otros pueden importar: tu API pública.'
            ],
            [
              '  "dependencies": { "date-fns": "^4.1.0" },',
              'Lo que necesita para funcionar; ^ acepta mejoras compatibles (4.x).'
            ],
            [
              '  "devDependencies": { "vitest": "^4.0.0" },',
              'Solo para desarrollar y probar; no llega a quien la instala.'
            ],
            ['  "license": "MIT"', 'Qué pueden hacer otros con tu código.'],
            ['}', '']
          ]
        }
      ]
    },
    {
      id: 't2l-versiones',
      nav: 'Versiones',
      t: 'Versiones y lockfile',
      s: 'Cómo leer un número de versión y por qué fijarlo.',
      b: [
        {
          k: 'tabla',
          h: ['Cambio', 'Ejemplo', 'Significa'],
          rows: [
            ['PARCHE', '1.4.2 → 1.4.3', 'Corrige errores; nada de lo que usas cambia'],
            ['MENOR', '1.4.3 → 1.5.0', 'Añade funciones; lo anterior sigue funcionando'],
            ['MAYOR', '1.5.0 → 2.0.0', 'Rompe compatibilidad: revisa tu código'],
            ['^1.4.2', 'Acepta 1.x.x a partir de 1.4.2', 'Rango por defecto en npm'],
            ['~1.4.2', 'Acepta 1.4.x', 'Solo parches']
          ]
        },
        {
          k: 'rule',
          t: 'El lockfile (pnpm-lock.yaml, uv.lock, Cargo.lock) anota la versión exacta de cada dependencia, también de las indirectas. Súbelo al repositorio: así tu equipo y la CI instalan exactamente lo mismo.'
        }
      ]
    },
    {
      id: 't2l-tipos',
      nav: 'Tipos',
      t: 'Tipos de librería',
      s: 'Cómo llega el código ajeno a tu programa y quién lo instala.',
      b: [
        {
          k: 'sub',
          t: 'Por forma',
          s: 'Cómo se incorpora la librería a tu programa.'
        },
        {
          k: 'tabla',
          h: ['Forma', 'Cómo se usa', 'Ejemplo'],
          rows: [
            [
              'Código fuente',
              'Se importa y la ejecuta el intérprete',
              'Python, JavaScript, TypeScript'
            ],
            [
              'Compilada estática',
              'Se copia dentro del binario al compilar',
              'Rust y Go, por defecto'
            ],
            [
              'Compilada dinámica',
              'Se carga al ejecutar y la comparten varios programas',
              '.so en Linux, .dll en Windows'
            ],
            [
              'Del sistema',
              'La instala el gestor del sistema operativo',
              'glibc u openssl, vía pacman'
            ],
            ['SDK', 'Librería que envuelve una API remota', 'SDK de Anthropic, Stripe o Supabase']
          ]
        },
        {
          k: 'sub',
          t: 'Por gestor de paquetes',
          s: 'Quién descarga, instala y actualiza las dependencias.'
        },
        {
          k: 'tabla',
          filtro: true,
          h: ['Ecosistema', 'Gestor', 'Registro', 'Lockfile'],
          rows: [
            ['Python', 'uv, pip', 'PyPI', 'uv.lock'],
            ['JavaScript / TypeScript', 'pnpm, npm', 'npm', 'pnpm-lock.yaml'],
            ['Rust', 'cargo', 'crates.io', 'Cargo.lock'],
            ['Go', 'go modules', 'proxy.golang.org', 'go.sum'],
            ['Sistema (Arch)', 'pacman, AUR', 'Repositorios de Arch', '—']
          ]
        },
        {
          k: 'rule',
          t: 'El gestor del lenguaje y el del sistema conviven. No instales librerías de Python con sudo pip (Arch lo bloquea): usa uv dentro del proyecto y deja pacman para el sistema.'
        }
      ]
    },
    {
      id: 't2l-operar',
      nav: 'Operar',
      t: 'Operar dependencias',
      s: 'Las órdenes básicas para añadir, revisar y entender dependencias.',
      b: [
        {
          k: 'code',
          nota: 'Ejecútalas dentro de la carpeta del proyecto.',
          t: 'uv add httpx               # añade una dependencia y actualiza uv.lock\npnpm add date-fns          # lo mismo en JavaScript\npnpm outdated              # qué tiene versión nueva\npnpm why date-fns          # quién pide esta dependencia\nuv tree                    # árbol completo de dependencias\nldd /usr/bin/curl          # librerías dinámicas que carga un binario\npacman -Qi openssl         # ficha de una librería del sistema'
        }
      ]
    },
    {
      id: 't2l-ejemplos',
      nav: 'Ejemplos',
      t: 'Implementaciones de ejemplo',
      s: 'Repositorios, IA y Linux. Pruébalos antes de usarlos en serio.',
      b: [
        {
          k: 'ej',
          items: [
            {
              t: 'Repositorios · tu primera librería Python',
              d: 'Crea una librería mínima con uv y empaquétala para compartirla.',
              c: 'uv init --lib fechas && cd fechas\ncat > src/fechas/__init__.py <<\'EOF\'\nfrom datetime import date\n\ndef dias_hasta(fin: date, hoy: date | None = None) -> int:\n    """Días que faltan hasta una fecha."""\n    return (fin - (hoy or date.today())).days\nEOF\nuv build                   # genera dist/*.whl para publicar o compartir'
            },
            {
              t: 'IA · usar el SDK de un modelo',
              d: 'El SDK gestiona autenticación, reintentos y formato. La clave se lee de la variable de entorno ANTHROPIC_API_KEY.',
              c: '#!/usr/bin/env -S uv run --script\n# /// script\n# dependencies = ["anthropic"]\n# ///\nimport anthropic\ncliente = anthropic.Anthropic()\nr = cliente.messages.create(model="claude-sonnet-5-5", max_tokens=200,\n    messages=[{"role": "user", "content": "Explica qué es una librería en una frase."}])\nprint(r.content[0].text)'
            },
            {
              t: 'Linux · qué librerías usa un programa',
              d: 'Sigue la pista de una librería dinámica hasta el paquete que la instaló.',
              c: 'ldd /usr/bin/curl | head          # .so que carga curl\npacman -Qo /usr/lib/libssl.so.3   # paquete propietario de esa librería\npactree -r openssl | head         # quién depende de openssl (pacman-contrib)'
            }
          ]
        }
      ]
    },
    {
      id: 't2l-licencias',
      nav: 'Licencias',
      t: 'Licencias',
      s: 'Lo que un emprendedor debe mirar antes de vender software con dependencias.',
      b: [
        {
          k: 'tabla',
          h: ['Licencia', 'Qué permite', 'Qué te obliga'],
          rows: [
            ['MIT / BSD', 'Usar, modificar y vender', 'Conservar el aviso de copyright'],
            [
              'Apache 2.0',
              'Lo mismo, con permiso explícito de patentes',
              'Aviso y constancia de los cambios'
            ],
            [
              'GPL v3',
              'Usar y modificar',
              'Si distribuyes tu programa, publicarlo también bajo GPL con su código'
            ],
            ['AGPL v3', 'Lo mismo que GPL', 'También si lo ofreces como servicio por red']
          ]
        },
        {
          k: 'rule',
          t: 'Orientativo, no asesoría legal. Para un producto comercial, revisa las licencias de todas las dependencias, también las indirectas, con herramientas como pip-licenses o license-checker.'
        }
      ]
    },
    {
      id: 't2l-calidad',
      nav: 'Calidad',
      t: 'Calidad y seguridad',
      s: 'Cada dependencia es código ajeno que ejecutas con tus permisos.',
      b: [
        {
          k: 'tabla',
          filtro: true,
          h: ['Práctica', 'Cómo', 'Por qué'],
          rows: [
            [
              'Evaluar antes de añadir',
              'Actividad reciente, uso, issues abiertas y licencia',
              'Lo que añades lo mantienes tú'
            ],
            [
              'Menos es más',
              'Usa la librería estándar si basta',
              'Menos superficie de ataque y menos actualizaciones'
            ],
            ['Fijar versiones', 'Lockfile en el repositorio', 'Instalaciones reproducibles'],
            ['Auditar', 'pnpm audit, pip-audit, cargo audit', 'Detecta vulnerabilidades conocidas'],
            [
              'Nombre exacto',
              'Compruébalo en el registro antes de instalar',
              'Typosquatting: paquetes maliciosos con nombres casi iguales'
            ],
            [
              'Scripts de instalación',
              'pnpm los bloquea hasta que los apruebas',
              'Un paquete puede ejecutar código al instalarse'
            ],
            [
              'Actualizar con red de seguridad',
              'Dependabot o Renovate más tests en CI',
              'Parches de seguridad sin esfuerzo manual'
            ]
          ]
        }
      ]
    },
    {
      id: 't2l-ia',
      regla:
        'Regla práctica: comprueba en el registro que cada paquete existe, es el correcto y tiene licencia antes de instalarlo, lo sugiera quien lo sugiera.',
      nav: 'IA',
      t: 'Inteligencia artificial',
      s: 'Librerías que dan acceso a modelos y riesgos nuevos.',
      b: [
        {
          k: 'cards',
          num: true,
          items: [
            [
              'El SDK es la puerta',
              'Las APIs de IA se usan casi siempre a través de su SDK, una librería que gestiona autenticación, reintentos y formato de mensajes.'
            ],
            [
              'Librerías de agentes',
              'Hay librerías para orquestar agentes y conectarlos a herramientas MCP. Añaden capacidad y también dependencias: evalúalas como cualquier otra.'
            ],
            [
              'Paquetes inventados',
              'Un asistente puede recomendar un paquete que no existe o con un nombre casi idéntico a uno real. Compruébalo siempre en el registro antes de instalar.'
            ],
            [
              'Modelos como paquetes',
              'Los modelos locales se descargan como artefactos versionados (Ollama, Hugging Face): mismas preguntas de licencia y procedencia.'
            ]
          ]
        }
      ]
    }
  ]
};
