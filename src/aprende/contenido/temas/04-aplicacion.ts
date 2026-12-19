// Generado desde el artefacto «Fundamentos de informática digital» v26 (2026-12-11).
// A partir de aquí este fichero es la fuente de verdad: edítalo a mano.
import type { Tema } from '../../tipos';

export const tema: Tema = {
  eyebrow: 'Tema 4 · software pensado para personas',
  h1: 'Aplicación | Interfaz',
  lead: 'Cómo se unen programas, librerías y servicios detrás de una interfaz, qué tipos de aplicación existen y cómo llega una aplicación a quien la usa.',
  obj: [
    'Explicar qué añade una aplicación a las piezas de los temas 1 a 3.',
    'Elegir el tipo de interfaz adecuado para tu público y tu presupuesto.',
    'Entender la separación entre frontend, backend y datos.',
    'Saber cómo se distribuye y actualiza una aplicación.'
  ],
  res: [
    'Una aplicación es software completo con una interfaz para personas.',
    'Dentro hay programas, librerías y servicios de los temas anteriores.',
    'La interfaz es una capa: la misma lógica puede tener CLI, escritorio y web.',
    'Empieza con un monolito web y divide solo cuando haga falta de verdad.'
  ],
  secs: [
    {
      id: 't4-que',
      nav: 'Qué es',
      t: 'Qué es una aplicación',
      s: 'La primera pieza pensada para una persona, no para otro programa.',
      b: [
        {
          k: 'cards',
          items: [
            [
              'Definición',
              'Software completo para que lo use una persona: tiene interfaz, guarda datos y resuelve una necesidad de principio a fin.'
            ],
            [
              'Qué la compone',
              'Programas que ejecutan la lógica, librerías que aportan funciones, servicios que atienden peticiones y una interfaz que lo hace usable.'
            ],
            [
              'La interfaz es una capa',
              'La misma lógica puede tener varias caras. Una herramienta de iluminación del teclado puede ofrecer una CLI para scripts y una ventana gráfica para el día a día: cambia la cara, no el motor.'
            ],
            [
              'Para un emprendedor',
              'La aplicación es el producto: lo que el cliente ve, instala o paga. Todo lo demás existe para sostenerla.'
            ]
          ]
        },
        {
          k: 'h3',
          t: 'Las piezas, tema a tema'
        },
        {
          k: 'tabla',
          h: ['Pieza', 'Tema', 'Papel en la aplicación'],
          rows: [
            ['Programa', '1', 'Ejecuta la lógica'],
            ['Librería', '2', 'Aporta funciones ya resueltas'],
            ['Servicio', '3', 'Atiende peticiones y guarda estado'],
            ['Interfaz', '4', 'Convierte todo lo anterior en acciones humanas']
          ]
        }
      ]
    },
    {
      id: 't4-tipos',
      nav: 'Tipos',
      t: 'Tipos',
      s: 'Cada tipo llega a un público distinto con un coste distinto.',
      b: [
        {
          k: 'tabla',
          filtro: true,
          h: ['Tipo', 'Cómo se usa', 'Ejemplos', 'Encaja en'],
          rows: [
            [
              'CLI',
              'Órdenes escritas en una terminal',
              'git, gh, uv',
              'Herramientas técnicas y automatización'
            ],
            [
              'TUI',
              'Interfaz de texto a pantalla completa',
              'btop, lazygit',
              'Uso técnico pero visual; servidores sin escritorio'
            ],
            [
              'Escritorio',
              'Ventana del sistema operativo',
              'Obsidian, Zed',
              'Trabajo intensivo, acceso a ficheros y hardware'
            ],
            [
              'Web',
              'En el navegador, sin instalar',
              'Notion, Figma',
              'Llegar a cualquiera con un enlace'
            ],
            [
              'PWA',
              'Web instalable que funciona sin conexión',
              'Apps web con icono propio',
              'Sensación de app sin pasar por tiendas'
            ],
            [
              'Móvil',
              'App nativa en iOS o Android',
              'WhatsApp',
              'Uso diario, notificaciones, cámara y GPS'
            ]
          ]
        },
        {
          k: 'rule',
          t: 'Para una startup, empieza por web: llega a todo el mundo con un enlace, se actualiza al instante y no depende de tiendas. Añade móvil o escritorio cuando un cliente lo necesite de verdad.'
        }
      ]
    },
    {
      id: 't4-arquitectura',
      nav: 'Arquitectura',
      t: 'Arquitectura',
      s: 'Qué corre dónde y quién es responsable de qué.',
      b: [
        {
          k: 'tabla',
          h: ['Capa', 'Dónde corre', 'Responsabilidad', 'Ejemplo'],
          rows: [
            [
              'Frontend',
              'Navegador o dispositivo',
              'Mostrar datos y recoger acciones',
              'React, Next.js'
            ],
            [
              'Backend',
              'Servidor',
              'Reglas de negocio, permisos y validación',
              'API en Node o Python, funciones serverless'
            ],
            [
              'Datos',
              'Base de datos o almacenamiento',
              'Guardar y consultar información',
              'PostgreSQL, Supabase'
            ],
            [
              'Servicios externos',
              'Proveedor',
              'Pagos, correo, IA, mapas',
              'Stripe, Resend, Anthropic'
            ]
          ]
        },
        {
          k: 'rule',
          t: 'Nunca confíes en el frontend: lo que corre en el navegador del usuario se puede modificar. Permisos, precios y validaciones van en el backend.'
        },
        {
          k: 'h3',
          t: 'Monolito o microservicios'
        },
        {
          k: 'tabla',
          h: ['Enfoque', 'Ventaja', 'Coste', 'Cuándo'],
          rows: [
            [
              'Monolito',
              'Un solo código y un solo despliegue; fácil de depurar',
              'Escala como un bloque',
              'Casi siempre al empezar'
            ],
            [
              'Microservicios',
              'Partes y equipos que escalan por separado',
              'Red, coordinación y observabilidad',
              'Muchos equipos o cargas muy distintas'
            ]
          ]
        }
      ]
    },
    {
      id: 't4-anatomia',
      nav: 'Estructura',
      t: 'Estructura de un proyecto web',
      s: 'Las carpetas de una aplicación web completa, explicadas una a una.',
      b: [
        {
          k: 'anat',
          nota: 'Estructura típica de Next.js; otros frameworks usan nombres parecidos.',
          lines: [
            ['mi-app/', 'Raíz del repositorio.'],
            ['├── app/', 'Frontend: páginas y componentes.'],
            ['│   └── api/', 'Backend ligero: rutas que responden peticiones HTTP.'],
            ['├── lib/', 'Lógica propia reutilizable: tu librería interna (tema 2).'],
            ['├── db/migrations/', 'Cambios versionados en la estructura de la base de datos.'],
            ['├── tests/', 'Pruebas automáticas.'],
            ['├── .env.example', 'Variables necesarias, sin valores secretos.'],
            ['├── package.json', 'Metadatos y dependencias (tema 2).'],
            ['└── pnpm-lock.yaml', 'Versiones exactas instaladas.']
          ]
        }
      ]
    },
    {
      id: 't4-datos',
      nav: 'Datos',
      t: 'Datos y estado',
      s: 'Dónde guarda una aplicación la información y qué cuidar en cada sitio.',
      b: [
        {
          k: 'tabla',
          h: ['Dónde', 'Qué guarda', 'Cuidado'],
          rows: [
            ['Memoria', 'Estado mientras la app está abierta', 'Se pierde al cerrar'],
            [
              'Navegador (localStorage, IndexedDB)',
              'Preferencias y borradores',
              'Solo en ese dispositivo; el usuario puede borrarlo'
            ],
            [
              'Base de datos',
              'Datos del negocio y de los usuarios',
              'Copias de seguridad y permisos por usuario'
            ],
            ['Almacenamiento de objetos', 'Ficheros e imágenes', 'Enlaces privados con caducidad']
          ]
        },
        {
          k: 'rule',
          t: 'Si guardas datos personales de personas en la UE, aplica el RGPD: guarda solo lo necesario, explica para qué y permite borrarlos.'
        }
      ]
    },
    {
      id: 't4-distribucion',
      nav: 'Distribución',
      t: 'Distribución y actualizaciones',
      s: 'Cómo llega la aplicación a quien la usa.',
      b: [
        {
          k: 'tabla',
          filtro: true,
          h: ['Plataforma', 'Cómo llega', 'Actualizaciones'],
          rows: [
            ['Web', 'Despliegue en un hosting (Vercel, VPS)', 'Inmediatas: basta recargar'],
            ['Linux', 'Repositorios, AUR, Flatpak, AppImage', 'Gestor de paquetes o la propia app'],
            ['Windows / macOS', 'Instalador o tienda', 'Actualizador integrado o tienda'],
            [
              'Móvil',
              'App Store y Google Play, con revisión',
              'Por la tienda, tras su revisión (de horas a días)'
            ],
            [
              'CLI',
              'Registro del lenguaje (npm, PyPI, crates.io) o binario',
              'El gestor del lenguaje'
            ]
          ]
        }
      ]
    },
    {
      id: 't4-operar',
      nav: 'Operar',
      t: 'Ciclo de una app web',
      s: 'De crear el proyecto a publicarlo.',
      b: [
        {
          k: 'code',
          nota: 'Requiere Node.js, pnpm y la CLI de Vercel.',
          t: 'pnpm create next-app mi-app   # crear el esqueleto\npnpm dev                      # desarrollo con recarga automática\npnpm build                    # versión optimizada para producción\npnpm start                    # ejecutar esa versión en local\nvercel                        # desplegar una vista previa\nvercel --prod                 # publicar en producción'
        }
      ]
    },
    {
      id: 't4-ejemplos',
      nav: 'Ejemplos',
      t: 'Implementaciones de ejemplo',
      s: 'Repositorios, IA y Linux. Pruébalos antes de usarlos en serio.',
      b: [
        {
          k: 'ej',
          items: [
            {
              t: 'Repositorios · tu primer backend',
              d: 'Una ruta de API dentro de una app Next.js: el frontend la llama igual que a cualquier servicio.',
              c: '// app/api/hola/route.ts\nexport async function GET() {\n  return Response.json({ mensaje: "Hola desde el servidor", hora: new Date().toISOString() })\n}\n\n// en otra terminal, con pnpm dev en marcha:\n// curl http://localhost:3000/api/hola'
            },
            {
              t: 'IA · chat sobre un modelo',
              d: 'La llamada al modelo vive en el backend: la clave nunca llega al navegador y la entrada se acota.',
              c: '// app/api/chat/route.ts\nimport Anthropic from "@anthropic-ai/sdk"\nconst ia = new Anthropic()   // lee ANTHROPIC_API_KEY del entorno\n\nexport async function POST(req: Request) {\n  const { pregunta } = await req.json()\n  const r = await ia.messages.create({ model: "claude-sonnet-5-5", max_tokens: 400,\n    messages: [{ role: "user", content: String(pregunta).slice(0, 4000) }] })\n  const b = r.content[0]\n  return Response.json({ respuesta: b.type === "text" ? b.text : "" })\n}'
            },
            {
              t: 'Linux · del servicio a la aplicación',
              d: 'Un fichero .desktop convierte el servicio docs del tema 3 en una aplicación del lanzador.',
              c: '# ~/.local/share/applications/docs.desktop\n[Desktop Entry]\nType=Application\nName=Documentación local\nExec=xdg-open http://127.0.0.1:8000\nIcon=text-html\nCategories=Utility;'
            }
          ]
        }
      ]
    },
    {
      id: 't4-calidad',
      nav: 'Calidad',
      t: 'Calidad y seguridad',
      s: 'Lo mínimo antes de poner una aplicación en manos de clientes.',
      b: [
        {
          k: 'tabla',
          filtro: true,
          h: ['Práctica', 'Cómo', 'Por qué'],
          rows: [
            [
              'Accesibilidad',
              'Contraste, uso con teclado y etiquetas, según WCAG 2.2 AA',
              'Más usuarios y, en muchos servicios, obligación legal (Acta Europea de Accesibilidad)'
            ],
            [
              'Validar en el servidor',
              'Repetir en el backend toda comprobación del frontend',
              'El navegador es territorio del usuario'
            ],
            [
              'Autenticación',
              'Un proveedor probado (Supabase Auth, Auth.js)',
              'No inventes tu propio sistema de contraseñas'
            ],
            [
              'Secretos',
              'Solo en el servidor, en variables de entorno',
              'Todo lo que llega al navegador es público'
            ],
            [
              'Errores claros',
              'Mensajes útiles al usuario y registro en el servidor',
              'El usuario sabe qué hacer y tú sabes qué pasó'
            ],
            [
              'Rendimiento',
              'Medir con Lighthouse o Web Vitals',
              'La lentitud se percibe como fallo'
            ],
            [
              'Copias de seguridad',
              'De la base de datos, restauradas al menos una vez',
              'Una copia sin probar no es una copia'
            ]
          ]
        }
      ]
    },
    {
      id: 't4-ia',
      regla:
        'Regla práctica: la llamada al modelo vive en el backend, y la persona siempre puede corregir o rechazar lo que se genere.',
      nav: 'IA',
      t: 'Inteligencia artificial',
      s: 'Funciones con IA dentro de una aplicación.',
      b: [
        {
          k: 'cards',
          num: true,
          items: [
            [
              'IA como funcionalidad',
              'Resumir, buscar en lenguaje natural o clasificar: la llamada al modelo va en el backend, nunca con la clave en el frontend.'
            ],
            [
              'Respuestas progresivas',
              'Mostrar el texto a medida que llega (streaming) reduce la espera percibida; los SDK lo permiten.'
            ],
            [
              'Diseñar para el error',
              'El modelo puede equivocarse: muestra fuentes, permite corregir y deja claro qué ha generado una IA. En la UE, el Reglamento de IA exige en muchos casos informar de ello.'
            ],
            [
              'Coste por uso',
              'Cada consulta cuesta dinero: limita la longitud, reutiliza respuestas repetidas y pon cuotas por usuario.'
            ]
          ]
        }
      ]
    }
  ]
};
