// Generado desde el artefacto «Fundamentos de informática digital» v26 (2026-12-11).
// A partir de aquí este fichero es la fuente de verdad: edítalo a mano.
import type { Tema } from '../../tipos';

export const tema: Tema = {
  eyebrow: 'Tema 3 · el programa que no termina',
  h1: 'Servicio | Daemon',
  lead: 'Qué es un servicio, cómo vive, cómo se habla con él y dónde ponerlo cuando trabajas solo o en equipo.',
  obj: [
    'Distinguir un programa que termina de un servicio que sigue en ejecución.',
    'Crear, arrancar y consultar un servicio con systemd.',
    'Saber por qué canales se comunica un programa con un servicio.',
    'Decidir dónde alojar un servicio: tu equipo, un VPS o una plataforma serverless.'
  ],
  res: [
    'Un servicio es un programa que espera y responde; no termina por sí solo.',
    'En Linux, systemd lo arranca, lo vigila y lo reinicia.',
    'Se habla con él por un canal: socket, puerto, D-Bus o señales.',
    'Por defecto debe escuchar solo en local, autenticar peticiones y ejecutarse con el mínimo privilegio.'
  ],
  secs: [
    {
      id: 't3-que',
      nav: 'Qué es',
      t: 'Qué es un servicio',
      s: 'Del programa que termina al proceso que espera.',
      b: [
        {
          k: 'cards',
          items: [
            [
              'Definición',
              'Un servicio o daemon es un programa que no termina al acabar una tarea: arranca, queda a la espera y responde a peticiones o eventos mientras el equipo está encendido. No tiene terminal; se controla a través de un gestor.'
            ],
            [
              'Programa que espera',
              'El tema 1 describía órdenes que se ejecutan y terminan. Un servicio es ese mismo programa convertido en proceso de larga duración. Funciona como un bucle: escucha un socket, un puerto, una cola o un reloj y reacciona cuando algo llega.'
            ],
            [
              'Supervisado',
              'En Linux lo arranca, vigila y reinicia systemd (PID 1). El servicio no se lanza solo: declara cómo debe ejecutarse en un fichero unit.'
            ],
            [
              'Origen del nombre',
              '«Daemon» nació en los años 60 en el Project MAC del Instituto Tecnológico de Massachusetts, inspirado en un ser imaginario del físico Maxwell que trabajaba sin descanso y sin que nadie lo viera. De ahí la d final de muchos servicios: sshd, journald.'
            ]
          ]
        },
        {
          k: 'h3',
          t: 'Programa frente a servicio'
        },
        {
          k: 'tabla',
          h: ['Dimensión', 'Programa (tema 1)', 'Servicio (tema 3)'],
          rows: [
            ['Duración', 'Termina al acabar', 'Permanece en ejecución'],
            ['Quién lo lanza', 'Tú, un script o un temporizador', 'El gestor de servicios'],
            ['Interfaz', 'Argumentos, stdin, stdout', 'Socket, puerto, API, D-Bus, señales'],
            ['Errores', 'Código de salida', 'Estado, logs y reinicio automático'],
            ['Estado', 'Normalmente ninguno', 'Memoria, conexiones, a veces base de datos'],
            ['Ejemplo', 'Script de backup', 'sshd, PostgreSQL, Ollama']
          ]
        }
      ]
    },
    {
      id: 't3-anatomia',
      nav: 'Estructura',
      t: 'Estructura de una unit',
      s: 'La ficha de configuración de un servicio, explicada línea a línea.',
      b: [
        {
          k: 'anat',
          nota: 'Copia la unit y guárdala en la ruta de la primera línea.',
          lines: [
            ['# ~/.config/systemd/user/docs.service', 'Unit de usuario: no necesita root.'],
            ['[Unit]', 'Metadatos y dependencias.'],
            ['Description=Documentación local', 'Texto que verás en systemctl status.'],
            ['[Service]', 'Cómo se ejecuta el proceso.'],
            ['Type=simple', 'El proceso lanzado es el servicio; no se bifurca.'],
            [
              'ExecStart=/usr/bin/python -m http.server 8000 --bind 127.0.0.1 --directory %h/docs',
              'Ruta absoluta; escucha solo en local; %h es tu carpeta personal.'
            ],
            ['Restart=on-failure', 'Reinicia si cae con error, no si lo paras tú.'],
            ['RestartSec=5', 'Espera 5 s entre reinicios.'],
            ['NoNewPrivileges=yes', 'Ni el proceso ni sus hijos pueden ganar privilegios.'],
            ['[Install]', 'Qué hace enable.'],
            ['WantedBy=default.target', 'Arranca con tu sesión.']
          ]
        }
      ]
    },
    {
      id: 't3-ciclo',
      nav: 'Ciclo de vida',
      t: 'Ciclo de vida',
      s: 'Los estados que muestra systemctl status.',
      b: [
        {
          k: 'tabla',
          h: ['Estado', 'Significa', 'Cómo se llega'],
          rows: [
            ['inactive', 'Detenido', 'Nunca arrancó o se paró'],
            [
              'activating',
              'Arrancando',
              'start, arranque del sistema o primera conexión al socket'
            ],
            ['active (running)', 'En ejecución', 'El proceso vive y atiende'],
            ['deactivating', 'Parando', 'stop: recibe SIGTERM y tiene un plazo para cerrar'],
            [
              'failed',
              'Caído',
              'Salió con error o agotó reinicios; systemctl reset-failed lo limpia'
            ]
          ]
        },
        {
          k: 'rule',
          t: 'Al parar, systemd envía SIGTERM; si el proceso no termina en 90 s (TimeoutStopSec), envía SIGKILL. Un servicio bien hecho captura SIGTERM, cierra conexiones y guarda estado.'
        }
      ]
    },
    {
      id: 't3-tipos',
      nav: 'Tipos',
      t: 'Tipos de servicio',
      s: 'Por función y por forma de arrancar.',
      b: [
        {
          k: 'tabla',
          filtro: true,
          h: ['Tipo', 'Ejemplos', 'Cómo se habla con él'],
          rows: [
            ['De sistema', 'journald, NetworkManager, sshd', 'D-Bus, socket, CLI propia'],
            [
              'De usuario',
              'PipeWire (audio), servicios de la sesión Hyprland',
              'D-Bus, socket en $XDG_RUNTIME_DIR'
            ],
            ['Servidor de red', 'nginx, PostgreSQL, Redis', 'Puerto TCP, HTTP'],
            [
              'Worker',
              'Consumidor de cola, procesador de webhooks',
              'Cola de mensajes o tabla de trabajos'
            ],
            [
              'Programado',
              'Unit + temporizador (backup nocturno)',
              'Nadie le habla: lo dispara el reloj'
            ],
            [
              'Activado bajo demanda',
              'cups.socket, path units',
              'La primera conexión o un cambio de fichero lo arranca'
            ],
            ['IA residente', 'Ollama (modelos locales), servidor MCP por HTTP', 'API HTTP local']
          ]
        }
      ]
    },
    {
      id: 't3-canales',
      nav: 'Comunicación',
      t: 'Cómo se comunica',
      s: 'Del canal más simple al más desacoplado.',
      b: [
        {
          k: 'tabla',
          h: ['Canal', 'Alcance', 'Ejemplo'],
          rows: [
            ['Señales', 'Mismo equipo, sin datos', 'kill -HUP suele recargar la configuración'],
            [
              'Socket UNIX',
              'Mismo equipo; permisos de fichero',
              'El audio de PipeWire en /run/user/1000/'
            ],
            ['Puerto TCP / HTTP', 'Local o red', 'curl http://127.0.0.1:11434 (Ollama)'],
            ['D-Bus', 'Escritorio Linux', 'busctl --user list'],
            [
              'Cola o base de datos',
              'Entre máquinas, desacoplado',
              'Redis, tabla jobs en Postgres o Supabase'
            ]
          ]
        }
      ]
    },
    {
      id: 't3-operar',
      nav: 'Operar',
      t: 'Operar servicios',
      s: 'Las órdenes básicas para ver, arrancar, parar y diagnosticar servicios.',
      b: [
        {
          k: 'code',
          nota: 'Sustituye el nombre del servicio por el tuyo.',
          t: 'systemctl status ollama              # estado, PID y últimas líneas de log\nsystemctl --user list-units --type=service\nsudo systemctl enable --now sshd     # arrancar ya y en cada arranque\njournalctl -u ollama -f              # logs en vivo\nsystemctl --failed                   # qué ha caído\nss -tlnp                             # qué escucha en qué puerto\nsystemd-analyze security sshd        # nota de aislamiento (0 mejor, 10 peor)'
        }
      ]
    },
    {
      id: 't3-ejemplos',
      nav: 'Ejemplos',
      t: 'Implementaciones de ejemplo',
      s: 'Linux, IA y repositorios. Pruébalos antes de usarlos en serio.',
      b: [
        {
          k: 'ej',
          items: [
            {
              t: 'Linux · tu primer servicio de usuario',
              d: 'Sirve una carpeta por HTTP solo en tu equipo, con la unit de la estructura.',
              c: 'mkdir -p ~/.config/systemd/user ~/docs\n# guarda la unit anotada como ~/.config/systemd/user/docs.service\nsystemctl --user daemon-reload\nsystemctl --user enable --now docs.service\ncurl -I http://127.0.0.1:8000\njournalctl --user -u docs -f'
            },
            {
              t: 'IA · modelos locales como servicio',
              d: 'Ollama queda residente y expone una API HTTP local. Comprueba el nombre del paquete con pacman -Ss ollama.',
              c: 'sudo pacman -S ollama-cuda          # variante con CUDA para la RTX 5060\nsudo systemctl enable --now ollama\nollama pull llama3.2\ncurl http://127.0.0.1:11434/api/generate \\\n  -d \'{"model":"llama3.2","prompt":"Hola","stream":false}\''
            },
            {
              t: 'Repositorios · receptor de webhooks',
              d: 'Servicio mínimo que verifica la firma HMAC de GitHub y lanza un script del tema 1, con los despliegues en cola. Limita tamaño, conexiones simultáneas (las que sobran reciben 503) y 15 s por conexión. Es didáctico: antes de exponerlo, ponlo detrás de un proxy HTTPS que acumule la petición completa antes de reenviarla y limite conexiones por IP. GitHub no reintenta una entrega rechazada (se reenvía a mano desde el repositorio), y para descartar repeticiones guarda los X-GitHub-Delivery ya procesados; un reenvío manual vuelve a desplegar, así que deploy.sh debe poder repetirse sin daño.',
              c: '#!/usr/bin/env python3\nimport hmac, hashlib, os, socket, subprocess, sys, threading\nfrom http.server import BaseHTTPRequestHandler, ThreadingHTTPServer\nSECRET = os.environ["HOOK_SECRET"].encode()\nif len(SECRET) < 16:\n    raise SystemExit("HOOK_SECRET vacío o demasiado corto")\nMAX_BODY = 25 << 20                     # GitHub limita la carga a 25 MB\nSLOTS = threading.BoundedSemaphore(8)   # conexiones atendidas a la vez\nSCRIPT = os.path.expanduser("~/bin/deploy.sh")\nif not os.access(SCRIPT, os.X_OK):\n    raise SystemExit(f"{SCRIPT} no existe o no es ejecutable")\nDEPLOY = ["flock", "-o", os.path.expanduser("~/.deploy.lock"), SCRIPT]   # en cola; -o: el lock no pasa a los hijos\nclass Hook(BaseHTTPRequestHandler):\n    timeout = 10                        # sin datos durante 10 s, se cierra\n    def setup(self):\n        super().setup()                 # 15 s en total por conexión, cabeceras incluidas\n        self.cortada = self.decidida = False\n        self.cerrojo = threading.Lock()\n        self.plazo = threading.Timer(15, self.cortar); self.plazo.start()\n    def cortar(self):\n        with self.cerrojo:\n            if self.decidida:\n                return                  # ya se va a responder: no se corta\n            self.cortada = True\n        try:\n            self.connection.shutdown(socket.SHUT_RDWR)\n        except OSError:\n            pass\n    def finish(self):\n        self.plazo.cancel(); super().finish()\n    def do_POST(self):\n        if self.cortada:\n            return                      # conexión ya cortada por el plazo\n        valores = self.headers.get_all("Content-Length") or []\n        if len(valores) != 1 or not (valores[0].isascii() and valores[0].isdigit()):\n            self.send_response(411); self.end_headers(); return\n        length = int(valores[0])\n        if length > MAX_BODY:\n            self.send_response(413); self.end_headers(); return\n        body = self.rfile.read(length)\n        if len(body) != length:\n            return                      # plazo agotado o cliente desconectado\n        sig = b"sha256=" + hmac.new(SECRET, body, hashlib.sha256).hexdigest().encode()\n        got = self.headers.get("X-Hub-Signature-256", "").encode("latin-1")\n        if not hmac.compare_digest(sig, got):\n            self.send_response(401); self.end_headers(); return\n        with self.cerrojo:              # o se corta, o se responde: nunca las dos\n            if self.cortada:\n                return\n            self.decidida = True\n        subprocess.Popen(DEPLOY)        # deploy.sh debe poder repetirse sin daño\n        self.send_response(204); self.end_headers()\nclass Server(ThreadingHTTPServer):\n    daemon_threads = True\n    def handle_error(self, request, client_address):\n        if not isinstance(sys.exc_info()[1], (ConnectionError, TimeoutError)):   # cortes: sin traza\n            super().handle_error(request, client_address)\n    def process_request(self, request, client_address):\n        if not SLOTS.acquire(blocking=False):   # lleno: 503 sin abrir otro hilo\n            try:\n                request.settimeout(0.2)\n                request.sendall(b"HTTP/1.0 503 Service Unavailable\\r\\n\\r\\n")\n                request.shutdown(socket.SHUT_WR)\n                request.recv(65536)     # vaciar lo ya recibido evita un RST (una vez, 0,2 s)\n            except OSError:\n                pass\n            self.shutdown_request(request)\n            return\n        try:\n            super().process_request(request, client_address)\n        except Exception:\n            SLOTS.release()\n            raise\n    def process_request_thread(self, request, client_address):\n        try:\n            super().process_request_thread(request, client_address)\n        finally:\n            SLOTS.release()\nServer(("127.0.0.1", 9000), Hook).serve_forever()'
            }
          ]
        }
      ]
    },
    {
      id: 't3-donde',
      nav: 'Dónde vive',
      t: 'Dónde vive un servicio',
      s: 'La decisión de un individuo y la de un equipo.',
      b: [
        {
          k: 'tabla',
          h: ['Dónde', 'Quién lo mantiene', 'Encaja en'],
          rows: [
            ['Tu equipo', 'Tú', 'Herramientas personales, modelos locales, desarrollo'],
            [
              'VPS',
              'Tú: sistema, parches, copias',
              'Servicios propios a bajo coste y con control total'
            ],
            [
              'Contenedor en plataforma',
              'Compartido',
              'Equipos que ya empaquetan en imágenes Docker o Podman'
            ],
            [
              'Serverless (Vercel Functions, Supabase Edge Functions)',
              'El proveedor',
              'APIs y webhooks con tráfico irregular; pagas por uso'
            ]
          ]
        },
        {
          k: 'rule',
          t: 'Serverless no elimina el servicio: la plataforma lo arranca bajo demanda. A cambio pierdes procesos de larga duración y estado en memoria.'
        }
      ]
    },
    {
      id: 't3-calidad',
      nav: 'Calidad',
      t: 'Calidad y seguridad',
      s: 'Lo mínimo antes de dejar un servicio encendido.',
      b: [
        {
          k: 'tabla',
          filtro: true,
          h: ['Práctica', 'Cómo', 'Por qué'],
          rows: [
            [
              'Escuchar en local',
              '--bind 127.0.0.1 salvo que deba ser público',
              'Un puerto en 0.0.0.0 queda expuesto a toda la red, también la Wi-Fi del café'
            ],
            [
              'Mínimo privilegio',
              'Unit de usuario, User= o DynamicUser=, NoNewPrivileges=',
              'Un fallo no compromete el sistema'
            ],
            [
              'Aislamiento',
              'ProtectSystem=strict, ProtectHome=, PrivateTmp=',
              'Limita qué puede tocar el proceso'
            ],
            [
              'Medir exposición',
              'systemd-analyze security nombre.service',
              'Puntúa el aislamiento de la unit'
            ],
            [
              'Reinicio acotado',
              'Restart=on-failure con StartLimitBurst=',
              'Evita bucles de reinicio infinitos'
            ],
            [
              'Secretos',
              'LoadCredential= o EnvironmentFile= con permisos 0600',
              'Fuera del código y de la lista de procesos'
            ],
            [
              'Autenticar peticiones',
              'Firma HMAC en webhooks, tokens en APIs',
              'Cualquiera puede enviar un POST'
            ],
            [
              'Logs',
              'Escribir a stdout y stderr',
              'journald los recoge y rota; sin ficheros propios'
            ],
            [
              'Apagado limpio',
              'Capturar SIGTERM y cerrar conexiones',
              'Sin datos corruptos al parar o actualizar'
            ]
          ]
        }
      ]
    },
    {
      id: 't3-ia',
      regla:
        'Regla práctica: trata un servicio de IA como cualquier otro: local por defecto, autenticado y con permisos mínimos.',
      nav: 'IA',
      t: 'Inteligencia artificial',
      s: 'Servicios que ejecutan modelos o dan herramientas a un agente.',
      b: [
        {
          k: 'cards',
          num: true,
          items: [
            [
              'Modelos locales como servicio',
              'Ollama queda residente y ofrece una API HTTP en tu equipo: privacidad total y sin coste por llamada, a cambio de usar tu GPU y tu RAM.'
            ],
            [
              'Servidores MCP',
              'Un servicio puede exponer herramientas (consultar una base de datos, leer tickets) para que un agente de IA las use con un protocolo estándar: MCP.'
            ],
            [
              'Local o remoto',
              'Un modelo remoto por API es más capaz y no consume tu equipo; uno local no saca datos de tu máquina. Muchos equipos combinan ambos.'
            ],
            [
              'Mismas reglas',
              'Un servicio de IA es un servicio: escucha en local, autentica peticiones, limita permisos y registra lo que hace.'
            ]
          ]
        }
      ]
    }
  ]
};
