// Generado desde el artefacto «Fundamentos de informática digital» v26 (2026-12-11).
// A partir de aquí este fichero es la fuente de verdad: edítalo a mano.
import type { Tema } from '../../tipos';

export const tema: Tema = {
  eyebrow: 'Tema 6 · cómo hablan las máquinas',
  h1: 'Red | Protocolo',
  lead: 'Qué ocurre cuando un programa habla con otro equipo: direcciones, nombres, puertos, protocolos y cifrado, con las órdenes para verlo en tu equipo.',
  obj: [
    'Explicar el viaje de una petición desde tu equipo hasta un servidor.',
    'Entender IP, DNS, puertos y la diferencia entre localhost y 0.0.0.0.',
    'Leer una petición y una respuesta HTTP y saber qué protege HTTPS.',
    'Diagnosticar problemas de conexión con órdenes básicas.'
  ],
  res: [
    'Cada equipo tiene una dirección IP, y el DNS traduce nombres a direcciones.',
    'El puerto indica a qué servicio va una petición dentro de la máquina.',
    'HTTP es el idioma de la web y de las APIs; HTTPS lo cifra con TLS.',
    'Expón lo mínimo: escucha en local, abre pocos puertos y entra por SSH con clave.'
  ],
  secs: [
    {
      id: 't6-que',
      nav: 'Qué es',
      t: 'Qué es una red',
      s: 'Equipos que intercambian datos siguiendo reglas comunes.',
      b: [
        {
          k: 'cards',
          items: [
            [
              'Definición',
              'Un conjunto de equipos que intercambian datos siguiendo reglas comunes llamadas protocolos. Internet es una red de redes.'
            ],
            [
              'Paquetes',
              'Los datos viajan troceados en paquetes, cada uno con dirección de origen y de destino. Pueden tomar caminos distintos y se recomponen al llegar.'
            ],
            [
              'Capas',
              'Cada protocolo resuelve una parte: la Wi-Fi mueve bits, IP lleva paquetes entre equipos, TCP garantiza el orden y HTTP define la conversación.'
            ],
            [
              'Cliente y servidor',
              'El cliente pide (tu navegador, curl) y el servidor responde (un servicio del tema 3). Un mismo equipo puede ser las dos cosas.'
            ]
          ]
        },
        {
          k: 'h3',
          t: 'Las capas, de abajo arriba'
        },
        {
          k: 'tabla',
          h: ['Capa', 'Protocolos', 'Qué resuelve'],
          rows: [
            ['Enlace', 'Ethernet, Wi-Fi', 'Mover bits dentro de la red local'],
            ['Red', 'IP (IPv4, IPv6)', 'Llevar paquetes entre equipos de redes distintas'],
            ['Transporte', 'TCP, UDP', 'Orden y fiabilidad (TCP) o rapidez sin garantías (UDP)'],
            ['Aplicación', 'HTTP, DNS, SSH', 'La conversación concreta entre programas']
          ]
        }
      ]
    },
    {
      id: 't6-direcciones',
      nav: 'Direcciones',
      t: 'Direcciones, nombres y puertos',
      s: 'Cómo encuentra una petición su destino.',
      b: [
        {
          k: 'tabla',
          h: ['Concepto', 'Qué es', 'Ejemplo'],
          rows: [
            [
              'Dirección IP',
              'Identifica un equipo dentro de una red',
              '192.168.1.20 (IPv4), 2001:db8::1 (IPv6)'
            ],
            [
              'Privada y pública',
              'La privada vale dentro de tu casa u oficina; el router sale a internet con una pública',
              'ip -br addr muestra la privada'
            ],
            [
              'localhost',
              'Tu propio equipo: 127.0.0.1 en IPv4, ::1 en IPv6',
              'curl http://127.0.0.1:8000'
            ],
            ['DNS', 'Traduce nombres a direcciones IP', 'getent hosts example.com'],
            [
              'Dominio',
              'Nombre registrado que apunta a tus servidores',
              'Registros A, AAAA y CNAME en tu proveedor'
            ],
            [
              'Puerto',
              'Número que indica a qué servicio va la petición',
              '22 SSH, 80 HTTP, 443 HTTPS, 5432 PostgreSQL'
            ]
          ]
        },
        {
          k: 'rule',
          t: 'Un servicio que escucha en 127.0.0.1 solo atiende a tu equipo. Si escucha en 0.0.0.0 atiende a cualquiera que llegue a tu máquina, incluida la Wi-Fi del café (tema 3).'
        }
      ]
    },
    {
      id: 't6-http',
      nav: 'HTTP',
      t: 'Estructura de una petición HTTP',
      s: 'Lo que envía tu programa y lo que recibe, línea a línea.',
      b: [
        {
          k: 'anat',
          nota: 'Petición arriba, respuesta debajo. curl -v te enseña ambas.',
          lines: [
            ['GET /api/hola HTTP/1.1', 'Método, ruta y versión: qué quieres y dónde.'],
            ['Host: example.com', 'A qué dominio va; un servidor puede alojar muchos.'],
            ['Accept: application/json', 'Qué formato prefieres en la respuesta.'],
            ['Authorization: Bearer eyJ…', 'La credencial: quién eres. Nunca en la URL.'],
            ['', 'Línea vacía: fin de las cabeceras.'],
            ['HTTP/1.1 200 OK', 'Respuesta: código de estado.'],
            ['Content-Type: application/json', 'Formato de lo que llega.'],
            ['Cache-Control: no-store', 'Si puede guardarse en caché.'],
            ['', ''],
            ['{"mensaje": "Hola"}', 'Cuerpo: los datos.']
          ]
        },
        {
          k: 'tabla',
          h: ['Código', 'Familia', 'Ejemplos'],
          rows: [
            ['2xx', 'Éxito', '200 OK, 201 creado, 204 sin contenido'],
            ['3xx', 'Redirección', '301 movido, 304 sin cambios'],
            [
              '4xx',
              'Error del cliente',
              '400 mal formada, 401 sin credenciales, 403 sin permiso, 404 no existe, 429 demasiadas peticiones'
            ],
            [
              '5xx',
              'Error del servidor',
              '500 fallo interno, 502 el proxy no llega al servicio, 503 no disponible'
            ]
          ]
        },
        {
          k: 'rule',
          t: 'Métodos: GET lee, POST crea, PUT y PATCH modifican, DELETE borra. Una API REST organiza sus recursos con estas palabras.'
        }
      ]
    },
    {
      id: 't6-cifrado',
      nav: 'Cifrado',
      t: 'Cifrado y acceso remoto',
      s: 'Cómo viajan los datos sin que otros los lean.',
      b: [
        {
          k: 'tabla',
          h: ['Protocolo', 'Para qué', 'Clave del asunto'],
          rows: [
            [
              'HTTPS (TLS)',
              'Cifrar la web y las APIs',
              "Certificado del servidor; gratuito con Let's Encrypt"
            ],
            [
              'SSH',
              'Terminal y ficheros en otra máquina',
              'Par de claves: la privada nunca sale de tu equipo'
            ],
            [
              'VPN (WireGuard)',
              'Unir equipos como si estuvieran en la misma red',
              'Claves por equipo; servicios como Tailscale lo simplifican'
            ]
          ]
        },
        {
          k: 'rule',
          t: 'Sin HTTPS, cualquiera en la misma red puede leer o alterar lo que envías, incluidas contraseñas y claves de API.'
        }
      ]
    },
    {
      id: 't6-nube',
      nav: 'En la nube',
      t: 'Cómo llega tu web a internet',
      s: 'Las piezas entre el usuario y tu servicio.',
      b: [
        {
          k: 'tabla',
          filtro: true,
          h: ['Pieza', 'Qué hace', 'Ejemplo'],
          rows: [
            [
              'Dominio y DNS',
              'Nombre que apunta a tu servicio',
              'Registrador y registros A, AAAA o CNAME'
            ],
            [
              'CDN',
              'Copias cerca del usuario; absorbe picos y ataques',
              'Cloudflare, red de Vercel'
            ],
            [
              'Proxy inverso',
              'Recibe HTTPS y reenvía al servicio interno',
              'Caddy (certificados automáticos), nginx'
            ],
            [
              'Balanceador',
              'Reparte peticiones entre varias copias del servicio',
              'La plataforma o nginx'
            ],
            ['Cortafuegos', 'Bloquea todo lo no permitido', 'ufw, nftables, reglas del proveedor']
          ]
        }
      ]
    },
    {
      id: 't6-operar',
      nav: 'Operar',
      t: 'Órdenes de diagnóstico',
      s: 'De «no conecta» a saber por qué.',
      b: [
        {
          k: 'code',
          nota: 'Disponibles en Arch sin instalar nada extra.',
          t: 'ip -br addr                        # tus direcciones IP\nip route                           # por dónde sale el tráfico\ngetent hosts example.com           # qué IP tiene un nombre\nping -c 3 example.com              # ¿llega y cuánto tarda?\ntracepath example.com              # saltos hasta el destino\ncurl -I https://example.com        # cabeceras de la respuesta\ncurl -v https://example.com -o /dev/null   # saludo TLS y petición completa\nss -tlnp                           # qué escucha y en qué puerto'
        }
      ]
    },
    {
      id: 't6-ejemplos',
      nav: 'Ejemplos',
      t: 'Implementaciones de ejemplo',
      s: 'Linux, repositorios e IA. Pruébalos antes de usarlos en serio.',
      b: [
        {
          k: 'ej',
          items: [
            {
              t: 'Linux · ¿qué tengo abierto a la red?',
              d: 'Distingue lo que solo ve tu equipo de lo que ve cualquiera.',
              c: "ss -tlnp | awk 'NR>1 {print $4}' | sort -u\n# 127.0.0.1:… o [::1]:…  → solo tu equipo\n# 0.0.0.0:… o [::]:…    → cualquiera que llegue a tu máquina\nsudo ufw status verbose   # reglas del cortafuegos, si usas ufw"
            },
            {
              t: 'Repositorios · probar una API',
              d: 'Petición completa con credencial en cabecera, código de estado y tiempo de respuesta.',
              c: 'curl -sS -X POST https://api.example.com/v1/items \\\n  -H "Authorization: Bearer $API_TOKEN" \\\n  -H "Content-Type: application/json" \\\n  -d \'{"nombre":"prueba"}\' \\\n  -w \'\\nHTTP %{http_code} en %{time_total}s\\n\''
            },
            {
              t: 'IA · usar un modelo local desde otro equipo',
              d: 'Un túnel SSH evita abrir el puerto de Ollama a la red.',
              c: 'ss -tlnp | grep 11434            # Ollama escucha en 127.0.0.1 por defecto\n# desde el otro equipo:\nssh -N -L 11434:127.0.0.1:11434 usuario@equipo-con-gpu\ncurl http://127.0.0.1:11434/api/tags   # responde el equipo remoto'
            }
          ]
        }
      ]
    },
    {
      id: 't6-calidad',
      nav: 'Calidad',
      t: 'Calidad y seguridad',
      s: 'Lo mínimo para exponer servicios sin sustos.',
      b: [
        {
          k: 'tabla',
          filtro: true,
          h: ['Práctica', 'Cómo', 'Por qué'],
          rows: [
            [
              'Escuchar en local',
              '127.0.0.1 por defecto',
              'Lo que no está expuesto no se puede atacar'
            ],
            [
              'Cortafuegos cerrado',
              'Abrir solo los puertos necesarios',
              'Un descuido no queda a la vista'
            ],
            [
              'HTTPS siempre',
              "Certificados automáticos (Caddy, Let's Encrypt, la plataforma)",
              'Datos y credenciales cifrados'
            ],
            [
              'SSH con claves',
              'PasswordAuthentication no en el servidor',
              'Frena ataques de fuerza bruta'
            ],
            [
              'Límite de peticiones',
              'Rate limiting en APIs y formularios (código 429)',
              'Frena abusos y costes inesperados'
            ],
            [
              'Credenciales fuera de la URL',
              'Cabecera Authorization',
              'Las URL quedan en logs e historiales'
            ],
            ['Wi-Fi pública', 'VPN o solo HTTPS', 'La red no es tuya']
          ]
        }
      ]
    },
    {
      id: 't6-ia',
      regla:
        'Regla práctica: envía a un modelo remoto solo lo que enviarías a un tercero de confianza; lo sensible, en local.',
      nav: 'IA',
      t: 'Inteligencia artificial',
      s: 'Los modelos remotos son servicios de red como cualquier otro.',
      b: [
        {
          k: 'cards',
          num: true,
          items: [
            [
              'Una API de IA es HTTP',
              'Cada llamada a un modelo es un POST con JSON y una clave en cabecera: todo lo de este tema aplica.'
            ],
            [
              'Latencia',
              'Un modelo remoto tarda segundos en responder; el streaming y la región del servidor marcan la diferencia percibida.'
            ],
            [
              'Límites de uso',
              'Los proveedores devuelven 429 cuando superas tu cuota: reintenta con esperas crecientes, no en bucle.'
            ],
            [
              'Datos que salen',
              'Lo que envías a un modelo remoto viaja por la red y lo procesa un tercero. Para datos sensibles, valora un modelo local o un proveedor con garantías contractuales.'
            ]
          ]
        }
      ]
    }
  ]
};
