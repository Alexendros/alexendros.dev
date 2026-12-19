// Generado desde el artefacto «Fundamentos de informática digital» v26 (2026-12-11).
// A partir de aquí este fichero es la fuente de verdad: edítalo a mano.
import type { Tema } from '../../tipos';

export const tema: Tema = {
  eyebrow: 'Tema 8 · delegar en un modelo, con límites',
  h1: 'Inteligencia artificial | Agente',
  lead: 'Qué es un modelo de IA, cómo se usa desde tus programas, cuándo se convierte en un agente y qué límites ponerle para que trabaje para ti sin riesgos.',
  obj: [
    'Explicar qué es un modelo de lenguaje y qué son los tokens y el contexto.',
    'Elegir entre modelo remoto o local y entre tamaños de modelo.',
    'Distinguir una llamada, un flujo con IA y un agente.',
    'Escribir un prompt claro y decidir cuándo conviene usar IA.',
    'Diseñar el uso de IA con permisos, revisión humana, evaluación y control de coste.'
  ],
  res: [
    'Un modelo genera texto a partir de lo que le das: tu contexto decide la calidad.',
    'Llamada, flujo y agente: a más autonomía, más límites.',
    'Un buen prompt tiene rol, contexto, tarea, formato, restricciones y un ejemplo.',
    'Permisos mínimos, revisión humana en lo irreversible y evaluación con casos reales.',
    'La IA se apoya en todo lo anterior: programas, librerías, servicios, aplicaciones, sistema, red y automatización.'
  ],
  secs: [
    {
      id: 't8-que',
      nav: 'Qué es',
      t: 'Qué es un modelo de IA',
      s: 'Lo que hace un modelo de lenguaje y lo que no.',
      b: [
        {
          k: 'cards',
          items: [
            [
              'Modelo de lenguaje',
              'Un programa entrenado con enormes cantidades de texto que, dada una entrada, genera la continuación más probable. Así puede redactar, resumir, traducir, programar o razonar sobre un problema.'
            ],
            [
              'Tokens',
              'El modelo no lee palabras sino tokens: trozos de texto de pocas letras. Los límites y el precio se miden en tokens de entrada y de salida.'
            ],
            [
              'Contexto',
              'Todo lo que el modelo tiene en cuenta a la vez: instrucciones, documentos, conversación y su propia respuesta. Lo que no está en su ventana de contexto, no lo sabe.'
            ],
            [
              'No es una base de datos',
              'Puede afirmar con seguridad algo falso: una alucinación. Para hechos, dale las fuentes en el contexto o una herramienta para buscarlas.'
            ]
          ]
        },
        {
          k: 'h3',
          t: 'Conceptos que verás a menudo'
        },
        {
          k: 'tabla',
          filtro: true,
          h: ['Concepto', 'Qué es', 'Por qué importa'],
          rows: [
            [
              'Prompt',
              'Instrucciones y datos que envías al modelo',
              'Es tu principal palanca de calidad'
            ],
            [
              'Mensaje de sistema',
              'Instrucciones de fondo que fijan papel y reglas',
              'Mantiene estable el comportamiento'
            ],
            [
              'Temperatura',
              'Cuánta variación admite la respuesta',
              'Baja para tareas exactas, más alta para generar ideas'
            ],
            [
              'Embeddings',
              'Números que representan el significado de un texto',
              'Base de la búsqueda por significado'
            ],
            [
              'RAG',
              'Buscar documentos relevantes y añadirlos al contexto',
              'Respuestas basadas en tus datos, no en la memoria del modelo'
            ],
            [
              'Multimodal',
              'Entiende imágenes y documentos, además de texto',
              'Leer capturas, facturas o diagramas'
            ]
          ]
        }
      ]
    },
    {
      id: 't8-prompt',
      nav: 'Prompts',
      t: 'Cómo escribir un buen prompt',
      s: 'Seis ingredientes que convierten una petición vaga en una instrucción clara.',
      b: [
        {
          k: 'anat',
          nota: 'Ejemplo de prompt para revisar código; sustituye cada parte por la tuya.',
          lines: [
            [
              'Eres un revisor de código senior de TypeScript.',
              'Rol: quién debe ser el modelo; orienta el tono y el nivel.'
            ],
            [
              'Contexto: es una API en Node; usamos pnpm y tests con vitest.',
              'Contexto: lo que el modelo no puede adivinar.'
            ],
            [
              'Tarea: revisa el diff de abajo y señala errores, riesgos de seguridad y tests que faltan.',
              'Tarea: una acción clara y concreta.'
            ],
            [
              'Formato: responde en Markdown, con una lista por severidad y un máximo de 10 puntos.',
              'Formato: cómo quieres la respuesta, para poder usarla después.'
            ],
            [
              'Restricciones: no propongas cambiar la arquitectura. Si no estás seguro, dilo.',
              'Restricciones: límites y permiso para dudar, que reduce las alucinaciones.'
            ],
            [
              'Ejemplo: SQL sin parametrizar → riesgo: inyección SQL → arreglo: consulta parametrizada.',
              'Ejemplo: un caso resuelto; es la forma más eficaz de fijar el estilo.'
            ],
            [
              '<diff> … </diff>',
              'Datos: el material de trabajo, separado de las instrucciones con etiquetas para evitar confusiones e inyecciones.'
            ]
          ]
        },
        {
          k: 'rule',
          t: 'Un prompt es como un encargo a una persona nueva en el equipo: cuanto más contexto, ejemplos y criterios de éxito le des, menos tendrá que adivinar.'
        }
      ]
    },
    {
      id: 't8-elegir',
      nav: 'Elegir modelo',
      t: 'Elegir modelo',
      s: 'Cinco decisiones antes de escribir una línea de código.',
      b: [
        {
          k: 'tabla',
          h: ['Decisión', 'Opciones', 'Criterio'],
          rows: [
            [
              'Remoto o local',
              'API de un proveedor u Ollama en tu equipo',
              'Capacidad y comodidad frente a privacidad y coste fijo'
            ],
            [
              'Tamaño',
              'Grande, mediano o pequeño (en Claude: Opus, Sonnet, Haiku)',
              'Más capacidad cuesta más y tarda más'
            ],
            [
              'Coste',
              'Precio por millón de tokens de entrada y de salida',
              'Calcula volumen por precio antes de lanzar'
            ],
            [
              'Latencia',
              'Tiempo hasta la primera palabra',
              'Las interfaces interactivas necesitan rapidez o streaming'
            ],
            [
              'Datos',
              'Qué sale de tu equipo y con qué garantías',
              'Datos personales o confidenciales: contrato y RGPD'
            ]
          ]
        },
        {
          k: 'rule',
          t: 'Empieza con un modelo capaz para comprobar que la tarea es posible. Después prueba uno más pequeño y quédate con el más barato que mantenga la calidad.'
        }
      ]
    },
    {
      id: 't8-cuando',
      nav: 'Cuándo usar IA',
      t: '¿Cuándo usar IA?',
      s: 'Un modelo no siempre es la mejor herramienta: elige según la tarea.',
      b: [
        {
          k: 'tabla',
          filtro: true,
          h: ['Tarea', 'Mejor opción', 'Por qué'],
          rows: [
            [
              'Renombrar 500 ficheros con un patrón',
              'Script',
              'Reglas exactas: el resultado debe ser idéntico cada vez'
            ],
            [
              'Calcular el IVA de una factura',
              'Código',
              'Un modelo puede equivocarse con las cuentas; el código no'
            ],
            [
              'Resumir un hilo de 200 mensajes',
              'Modelo (una llamada)',
              'Exige interpretar lenguaje natural'
            ],
            [
              'Clasificar tickets de soporte por tema',
              'Flujo con IA',
              'Pasos fijos con un paso de interpretación'
            ],
            [
              'Investigar por qué falla un despliegue',
              'Agente de solo lectura',
              'Hay que explorar logs y decidir qué mirar'
            ],
            [
              'Aprobar un pago o responder a un cliente',
              'Persona, con la IA como borrador',
              'Es irreversible o de cara al cliente: decide un humano'
            ]
          ]
        }
      ]
    },
    {
      id: 't8-autonomia',
      nav: 'Autonomía',
      t: 'Niveles de autonomía',
      s: 'De una pregunta suelta a un agente que trabaja solo.',
      b: [
        {
          k: 'tabla',
          h: ['Nivel', 'Qué hace', 'Ejemplo', 'Riesgo'],
          rows: [
            [
              'Llamada',
              'Una pregunta, una respuesta',
              'Resumir un texto',
              'Bajo: tú decides qué hacer con la salida'
            ],
            [
              'Flujo con IA',
              'Pasos fijos, alguno resuelto por un modelo',
              'Clasificar correos y archivarlos',
              'Medio: el código decide el camino'
            ],
            [
              'Agente',
              'El modelo elige qué herramientas usar y en qué orden hasta terminar',
              'Investigar un fallo y proponer un parche',
              'Alto: puede tomar acciones no previstas'
            ],
            [
              'Agente programado',
              'Un agente lanzado por un disparador sin nadie delante (tema 7)',
              'Revisión nocturna de dependencias',
              'El más alto: permisos mínimos y salida revisable'
            ]
          ]
        },
        {
          k: 'rule',
          t: 'Usa el nivel más bajo que resuelva el problema. Cada escalón añade capacidad y también nuevas formas de fallar.'
        }
      ]
    },
    {
      id: 't8-anatomia',
      nav: 'Estructura',
      t: 'Estructura de un agente',
      s: 'El bucle mínimo de un agente con una herramienta de solo lectura.',
      b: [
        {
          k: 'anat',
          nota: 'Python con el paquete anthropic y la variable ANTHROPIC_API_KEY.',
          lines: [
            [
              'import anthropic, subprocess',
              'SDK del proveedor (tema 2) y ejecución de órdenes (tema 1).'
            ],
            ['ia = anthropic.Anthropic()', 'Cliente; lee la clave del entorno.'],
            [
              'tools = [{"name": "listar_fallos", "description": "Lista las units de systemd en fallo",',
              'Herramientas que el modelo puede pedir: nombre y descripción.'
            ],
            [
              '          "input_schema": {"type": "object", "properties": {}}}]',
              'Esquema de sus parámetros; aquí, ninguno.'
            ],
            [
              'msgs = [{"role": "user", "content": "¿Hay servicios caídos? Explica la causa probable."}]',
              'La conversación empieza con la tarea.'
            ],
            ['while True:', 'El bucle del agente: pensar, pedir herramienta, recibir resultado.'],
            [
              '    r = ia.messages.create(model="claude-sonnet-5-5", max_tokens=1000, tools=tools, messages=msgs)',
              'El modelo responde con texto o pidiendo una herramienta.'
            ],
            [
              '    msgs.append({"role": "assistant", "content": r.content})',
              'Guardar su respuesta en el historial.'
            ],
            ['    if r.stop_reason != "tool_use":', 'Si no pide herramientas, ha terminado.'],
            ['        break', ''],
            ['    resultados = []', ''],
            ['    for b in r.content:', 'Recorrer los bloques de la respuesta.'],
            [
              '        if b.type == "tool_use":',
              'Tu código decide qué se ejecuta: solo herramientas declaradas y de solo lectura.'
            ],
            [
              '            out = subprocess.run(["systemctl", "--failed", "--no-legend"], capture_output=True, text=True).stdout',
              'Ejecutar la herramienta de verdad (tema 5).'
            ],
            [
              '            resultados.append({"type": "tool_result", "tool_use_id": b.id, "content": out or "Ninguna"})',
              'Devolver el resultado enlazado con su petición.'
            ],
            [
              '    msgs.append({"role": "user", "content": resultados})',
              'Los resultados vuelven como mensaje del usuario.'
            ],
            ['print(r.content[-1].text)', 'Respuesta final en texto.']
          ]
        }
      ]
    },
    {
      id: 't8-herramientas',
      nav: 'Herramientas',
      t: 'Herramientas y MCP',
      s: 'Cómo un modelo pasa de hablar a actuar.',
      b: [
        {
          k: 'tabla',
          h: ['Pieza', 'Qué es', 'Ejemplo'],
          rows: [
            [
              'Herramienta',
              'Función que el modelo puede pedir y tu código ejecuta',
              'Buscar en la web, leer un fichero, consultar una base de datos'
            ],
            [
              'MCP',
              'Estándar abierto para ofrecer herramientas y datos a cualquier agente compatible',
              'Servidores MCP de GitHub, de Notion o propios'
            ],
            [
              'Servidor MCP',
              'Programa o servicio que expone herramientas por MCP (temas 1 y 3)',
              'Local por stdin y stdout, o remoto por HTTP'
            ],
            [
              'Cliente MCP',
              'La aplicación del agente que se conecta a servidores',
              'Claude Code, Claude Desktop'
            ]
          ]
        },
        {
          k: 'rule',
          t: 'Cada herramienta es un permiso. Un agente que puede borrar, pagar o enviar correos puede hacerlo por error o porque un texto malicioso se lo pida: es la inyección de instrucciones.'
        }
      ]
    },
    {
      id: 't8-operar',
      nav: 'Operar',
      t: 'Usar IA desde la terminal',
      s: 'Las formas más directas de empezar.',
      b: [
        {
          k: 'code',
          nota: 'claude es la CLI de Claude Code; ollama, el servicio local del tema 3.',
          t: 'claude -p "Resume este fichero en cinco puntos" < notas.md   # una llamada\ngit diff | claude -p "Escribe un mensaje de commit"          # el modelo como eslabón\nclaude                                                       # sesión interactiva en el repositorio\nollama run llama3.2 "Hola"                                   # modelo local\nollama list                                                  # modelos descargados'
        }
      ]
    },
    {
      id: 't8-ejemplos',
      nav: 'Ejemplos',
      t: 'Implementaciones de ejemplo',
      s: 'Repositorios, datos y Linux. Pruébalos antes de usarlos en serio.',
      b: [
        {
          k: 'ej',
          items: [
            {
              t: 'Repositorios · revisión de una pull request',
              d: 'El modelo comenta; no aprueba ni fusiona. Una persona decide.',
              c: '#!/usr/bin/env bash\nset -euo pipefail\npr=${1:?uso: $0 número-de-PR}\nreview=$(mktemp); trap \'rm -f -- "$review"\' EXIT\ngh pr diff "$pr" | head -c 100000 |\n  claude -p "Revisa este diff: errores, seguridad y tests que faltan. Sé concreto y breve." > "$review"\ngh pr comment "$pr" --body-file "$review"'
            },
            {
              t: 'Datos · preguntar a tus notas (RAG mínimo)',
              d: 'Busca primero con ripgrep y envía solo lo encontrado como contexto.',
              c: '#!/usr/bin/env bash\n# uso: preguntar.sh "¿Qué acordamos con el proveedor?" proveedor\nset -euo pipefail\ncontexto=$(rg -i -C 3 --max-count 5 -- "$2" ~/notas | head -c 40000)\nprintf \'Notas:\\n%s\\n\\nPregunta: %s\\nResponde solo con lo que digan las notas; si no aparece, dilo.\\n\' "$contexto" "$1" |\n  claude -p'
            },
            {
              t: 'Linux · diagnóstico con permisos acotados',
              d: 'El agente solo puede leer logs y estados. Comprueba la sintaxis de permisos con claude --help.',
              c: 'claude -p "Analiza los errores de este arranque y propone causas. No cambies nada." \\\n  --allowedTools "Bash(journalctl:*)" "Bash(systemctl status:*)"'
            }
          ]
        }
      ]
    },
    {
      id: 't8-evaluar',
      nav: 'Evaluar',
      t: 'Evaluar y controlar',
      s: 'Cómo saber si la IA funciona y cuánto cuesta.',
      b: [
        {
          k: 'tabla',
          filtro: true,
          h: ['Práctica', 'Cómo', 'Por qué'],
          rows: [
            [
              'Casos de prueba',
              'Entre 20 y 50 ejemplos reales con la respuesta esperada',
              'Saber si un cambio de prompt o de modelo mejora o empeora'
            ],
            [
              'Salida estructurada',
              'Pedir JSON y validarlo con un esquema',
              'El paso siguiente no se rompe'
            ],
            ['Fuentes', 'Exigir citas o datos del contexto', 'Detectar alucinaciones'],
            ['Registro', 'Guardar entradas, salidas, coste y latencia', 'Auditar y optimizar'],
            [
              'Límite de gasto',
              'Presupuesto y alertas en la consola del proveedor',
              'Evitar facturas sorpresa'
            ],
            [
              'Revisión humana',
              'Obligatoria en lo irreversible o de cara al cliente',
              'Responsabilidad clara'
            ]
          ]
        }
      ]
    },
    {
      id: 't8-riesgos',
      nav: 'Riesgos',
      t: 'Seguridad y responsabilidad',
      s: 'Los riesgos propios de la IA y cómo contenerlos.',
      b: [
        {
          k: 'tabla',
          filtro: true,
          h: ['Riesgo', 'Qué ocurre', 'Cómo contenerlo'],
          rows: [
            [
              'Inyección de instrucciones',
              'Un documento o una web le ordena al modelo otra cosa',
              'Tratar el contenido externo como datos y limitar herramientas'
            ],
            [
              'Fuga de datos',
              'Secretos o datos personales acaban en el contexto',
              'Filtrar antes de enviar; modelo local para lo sensible'
            ],
            [
              'Permisos excesivos',
              'El agente puede borrar, pagar o publicar',
              'Solo lectura por defecto y confirmación para actuar'
            ],
            [
              'Sesgos y errores',
              'Respuestas injustas o falsas con apariencia segura',
              'Evaluar con casos diversos y revisar'
            ],
            [
              'Transparencia',
              'La persona no sabe que habla con una IA',
              'En la UE, el Reglamento de IA exige en muchos casos informarlo'
            ],
            [
              'Propiedad intelectual',
              'Texto o código generado parecido a obras protegidas',
              'Revisar licencias y origen antes de publicar'
            ]
          ]
        }
      ]
    },
    {
      id: 't8-cierre',
      nav: 'Cierre',
      t: 'Cierre de la ruta',
      s: 'Cómo encaja la IA en todo lo anterior.',
      b: [
        {
          k: 'cards',
          items: [
            [
              'Programa y librería',
              'El modelo se usa desde un programa (tema 1) a través de un SDK (tema 2).'
            ],
            [
              'Servicio y aplicación',
              'Los modelos locales son servicios (tema 3); las funciones de IA viven en el backend de una aplicación (tema 4).'
            ],
            [
              'Sistema y red',
              'La GPU y la memoria deciden qué corre en local (tema 5); los modelos remotos son peticiones HTTP (tema 6).'
            ],
            [
              'Automatización',
              'Los disparadores lanzan agentes (tema 7); la revisión humana decide lo irreversible.'
            ]
          ]
        },
        {
          k: 'h3',
          t: 'Siguientes pasos'
        },
        {
          k: 'cards',
          items: [
            [
              'Repite los retos',
              'Vuelve a los retos prácticos de los temas 1 a 7: ahora los verás con otros ojos.'
            ],
            [
              'Construye algo tuyo',
              'Elige una tarea real de tu trabajo y recórrela con los ocho temas: script, servicio, disparador y, si encaja, un modelo.'
            ],
            [
              'Consulta el glosario',
              'Repasa los términos que aún no tengas claros; cada uno enlaza con su fuente.'
            ]
          ]
        }
      ]
    }
  ]
};
