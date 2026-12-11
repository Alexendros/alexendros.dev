// Generado desde el artefacto «Fundamentos de informática digital» v26 (2026-12-11).
// A partir de aquí este fichero es la fuente de verdad: edítalo a mano.
import type { EntradaGlosario } from '../tipos';

export const GLOSARIO: readonly EntradaGlosario[] = [
  {
    claves: ['daemon', 'demonio'],
    def: 'Programa que funciona en segundo plano, sin ventana ni terminal, esperando a que alguien le pida algo.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Demonio+(inform%C3%A1tica)&go=Go',
    ejemplo: 'sshd, el servicio que atiende las conexiones SSH.'
  },
  {
    claves: ['systemd'],
    def: 'El programa que arranca el sistema y después vigila los servicios: los inicia, los para y los reinicia si fallan.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Systemd&go=Go',
    ejemplo: 'systemctl status sshd'
  },
  {
    claves: ['PID'],
    def: 'Número que identifica a cada proceso en ejecución, igual que un DNI identifica a una persona.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Identificador+de+proceso&go=Go'
  },
  {
    claves: ['proceso', 'procesos'],
    def: 'Un programa mientras se ejecuta, con su propia memoria y su estado. El mismo programa abierto dos veces son dos procesos.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Proceso+(inform%C3%A1tica)&go=Go'
  },
  {
    claves: ['API', 'APIs'],
    def: 'Conjunto de peticiones que un programa ofrece para que otros lo usen sin saber cómo funciona por dentro, como el menú de un restaurante.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Interfaz+de+programaci%C3%B3n+de+aplicaciones&go=Go'
  },
  {
    claves: ['HTTP'],
    def: 'El idioma de la web: define cómo un cliente pide una página o un dato y cómo responde el servidor.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Protocolo+de+transferencia+de+hipertexto&go=Go'
  },
  {
    claves: ['JSON'],
    def: 'Formato de texto para guardar datos ordenados en pares nombre-valor y listas; lo leen igual personas y programas.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=JSON&go=Go',
    ejemplo: '{"nombre": "Ana", "edad": 30}'
  },
  {
    claves: ['POSIX'],
    def: 'Norma que fija órdenes y comportamientos comunes a los sistemas tipo UNIX, para que un programa funcione en todos.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=POSIX&go=Go'
  },
  {
    claves: ['CLI', 'CLIs'],
    def: 'Programa que se maneja escribiendo órdenes en una terminal en lugar de pulsar botones.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Interfaz+de+l%C3%ADnea+de+comandos&go=Go',
    ejemplo: 'git status'
  },
  {
    claves: ['CI', 'CI/CD'],
    def: 'Integración continua: un servicio prueba tu código automáticamente cada vez que subes un cambio. CD, entrega continua, además lo publica.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Integraci%C3%B3n+continua&go=Go'
  },
  {
    claves: ['MCP'],
    def: 'Model Context Protocol: estándar abierto para que una IA se conecte a herramientas y datos externos de forma uniforme, como un enchufe universal.',
    fuente: 'https://modelcontextprotocol.io/'
  },
  {
    claves: ['journald', 'journalctl'],
    def: 'El registro central de mensajes de systemd. Con journalctl lo consultas, por ejemplo filtrando por servicio.',
    fuente: 'https://www.freedesktop.org/software/systemd/man/latest/journalctl.html',
    ejemplo: 'journalctl -u sshd -n 20'
  },
  {
    claves: ['socket', 'sockets'],
    def: 'Punto de conexión por el que dos programas se envían datos, en el mismo equipo o por la red.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Socket+de+Internet&go=Go'
  },
  {
    claves: ['puerto', 'puertos'],
    def: 'Número que indica a qué servicio de un equipo va dirigida una conexión, como el número de un apartamento dentro de un edificio.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Puerto+de+red&go=Go',
    ejemplo: '443 para HTTPS, 22 para SSH.'
  },
  {
    claves: ['webhook', 'webhooks'],
    def: 'Aviso automático que un servicio envía a una dirección tuya cuando ocurre algo, en vez de que tengas que preguntar cada poco.',
    fuente: 'https://en.wikipedia.org/wiki/Special:Search?search=Webhook&go=Go'
  },
  {
    claves: ['cron'],
    def: 'Planificador clásico de UNIX: ejecuta órdenes a horas fijas definidas en una tabla.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Cron+(Unix)&go=Go',
    ejemplo: '0 3 * * * significa cada día a las 03:00.'
  },
  {
    claves: ['SIGTERM', 'SIGKILL', 'señal', 'señales'],
    def: 'Aviso corto que el sistema envía a un programa. SIGTERM le pide que termine ordenadamente; SIGKILL lo detiene a la fuerza.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Se%C3%B1al+(inform%C3%A1tica)&go=Go'
  },
  {
    claves: ['D-Bus'],
    def: 'Canal de mensajes por el que se hablan los servicios y aplicaciones de un escritorio Linux.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=D-Bus&go=Go'
  },
  {
    claves: ['Bash'],
    def: 'El intérprete de órdenes más usado en Linux: lee lo que escribes en la terminal, o lo que hay en un script, y lo ejecuta.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Bash&go=Go'
  },
  {
    claves: ['idempotente', 'idempotencia'],
    def: 'Que repetirlo no cambia el resultado: ejecutarlo una vez o diez deja todo igual.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Idempotencia&go=Go',
    ejemplo: 'Crear una carpeta solo si no existe, en vez de fallar al repetir.'
  },
  {
    claves: ['serverless'],
    def: 'Forma de publicar código sin mantener un servidor encendido: la plataforma lo arranca cuando llega una petición y pagas por uso.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Computaci%C3%B3n+sin+servidor&go=Go'
  },
  {
    claves: ['VPS'],
    def: 'Máquina virtual que alquilas en la nube y administras tú, como un ordenador pequeño siempre encendido.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Servidor+privado+virtual&go=Go'
  },
  {
    claves: ['unit', 'units'],
    def: 'Fichero de configuración de systemd que describe algo que debe gestionar: un servicio, un temporizador, un socket…',
    fuente: 'https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html'
  },
  {
    claves: ['sshd', 'SSH'],
    def: 'SSH permite entrar en otro equipo de forma cifrada y manejarlo desde tu terminal. sshd es el servicio que recibe esas entradas.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Secure+Shell&go=Go'
  },
  {
    claves: ['stdin', 'stdout', 'stderr'],
    def: 'Los tres canales de todo programa: por stdin entra información, por stdout sale el resultado y por stderr salen los errores.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Flujos+est%C3%A1ndar&go=Go'
  },
  {
    claves: ['HMAC'],
    def: 'Firma calculada con una clave secreta compartida; sirve para comprobar que un mensaje viene de quien dice y no se ha modificado.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=HMAC&go=Go'
  },
  {
    claves: ['shebang'],
    def: 'Primera línea de un script que indica qué intérprete debe ejecutarlo.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Shebang&go=Go',
    ejemplo: '#!/usr/bin/env bash'
  },
  {
    claves: ['intérprete'],
    def: 'Programa que lee el código fuente y lo ejecuta directamente, sin crear antes un ejecutable aparte.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Int%C3%A9rprete+(inform%C3%A1tica)&go=Go'
  },
  {
    claves: ['repositorio', 'repositorios', 'repo'],
    def: 'Carpeta de proyecto controlada con Git que guarda tu código y todo su historial de cambios.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Git&go=Go'
  },
  {
    claves: ['glue'],
    def: 'Código «pegamento»: no calcula nada propio, solo conecta programas que ya existen.',
    fuente: 'https://en.wikipedia.org/wiki/Special:Search?search=Glue+code&go=Go'
  },
  {
    claves: ['worker'],
    def: 'Proceso que toma tareas de una cola y las hace en segundo plano, como enviar correos o procesar imágenes.',
    fuente: 'https://en.wikipedia.org/wiki/Special:Search?search=Job+queue&go=Go'
  },
  {
    claves: ['proxy'],
    def: 'Intermediario que recibe peticiones y las reenvía a otro servicio. Delante de un servicio suele encargarse del HTTPS.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Servidor+proxy&go=Go'
  },
  {
    claves: ['temporizador', 'timer'],
    def: 'Unit de systemd que lanza un servicio a una hora fija o cada cierto tiempo; hace lo que cron, pero con registro y recuperación tras un apagado.',
    fuente: 'https://www.freedesktop.org/software/systemd/man/latest/systemd.timer.html'
  },
  {
    claves: ['Hyprland'],
    def: 'Compositor de Wayland en mosaico: dibuja las ventanas y las coloca solas en la pantalla, sin solaparlas. Es el que usa Omarchy.',
    fuente: 'https://hyprland.org/'
  },
  {
    claves: ['ETL'],
    def: 'Extraer, transformar y cargar: copiar datos de un sitio, limpiarlos y guardarlos en otro.',
    fuente: 'https://en.wikipedia.org/wiki/Special:Search?search=Extract%2C+transform%2C+load&go=Go'
  },
  {
    claves: ['framework'],
    def: 'Estructura ya hecha sobre la que construyes tu aplicación; él decide cuándo se ejecuta tu código.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Framework&go=Go',
    ejemplo: 'Next.js, Django.'
  },
  {
    claves: ['SDK'],
    def: 'Kit con la librería oficial, ejemplos y herramientas para usar un servicio desde tu lenguaje.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Kit+de+desarrollo+de+software&go=Go'
  },
  {
    claves: ['lockfile'],
    def: 'Fichero que anota la versión exacta de cada dependencia instalada, para que cualquiera reproduzca el mismo entorno.',
    fuente: 'https://pnpm.io/git',
    ejemplo: 'pnpm-lock.yaml, uv.lock, Cargo.lock.'
  },
  {
    claves: ['typosquatting', 'Typosquatting'],
    def: 'Ataque que publica paquetes con nombres casi idénticos a los populares, esperando que alguien se equivoque al instalar.',
    fuente: 'https://en.wikipedia.org/wiki/Special:Search?search=Typosquatting&go=Go'
  },
  {
    claves: ['PyPI'],
    def: 'Almacén público donde se publican y descargan los paquetes de Python.',
    fuente: 'https://pypi.org/'
  },
  {
    claves: ['frontend', 'backend'],
    def: 'Frontend: lo que ve y toca la persona (pantallas, botones). Backend: lo que corre en el servidor (reglas, datos, permisos).',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Front-end+y+back-end&go=Go'
  },
  {
    claves: ['PWA'],
    def: 'Web que se puede instalar como una app y seguir funcionando sin conexión.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Aplicaci%C3%B3n+web+progresiva&go=Go'
  },
  {
    claves: ['TUI'],
    def: 'Aplicación que usa toda la terminal con menús y paneles hechos de texto.',
    fuente: 'https://en.wikipedia.org/wiki/Special:Search?search=Text-based+user+interface&go=Go',
    ejemplo: 'btop, lazygit.'
  },
  {
    claves: ['RGPD'],
    def: 'Reglamento europeo de protección de datos personales: exige tratar solo los datos necesarios, informar de su uso y permitir borrarlos.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Reglamento+General+de+Protecci%C3%B3n+de+Datos&go=Go'
  },
  {
    claves: ['WCAG'],
    def: 'Pautas internacionales para que una web la pueda usar todo el mundo, incluidas personas con discapacidad. El nivel AA es el exigido habitualmente.',
    fuente: 'https://www.w3.org/TR/WCAG22/'
  },
  {
    claves: ['microservicios', 'monolito'],
    def: 'Monolito: toda la aplicación en un único bloque. Microservicios: muchas piezas pequeñas e independientes que se comunican por red.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Arquitectura+de+microservicios&go=Go'
  },
  {
    claves: ['streaming'],
    def: 'Enviar la respuesta por trozos según se genera, sin esperar a tenerla completa.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Streaming&go=Go'
  },
  {
    claves: ['kernel', 'núcleo'],
    def: 'El corazón del sistema operativo: controla el hardware y reparte procesador y memoria entre los programas.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=N%C3%BAcleo+(inform%C3%A1tica)&go=Go'
  },
  {
    claves: ['UEFI'],
    def: 'Firmware moderno del equipo: lo primero que se ejecuta al encender; comprueba el hardware y carga el gestor de arranque.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Unified+Extensible+Firmware+Interface&go=Go'
  },
  {
    claves: ['initramfs'],
    def: 'Mini sistema temporal que carga el kernel para poder acceder al disco real.',
    fuente: 'https://en.wikipedia.org/wiki/Special:Search?search=Initial+ramdisk&go=Go'
  },
  {
    claves: ['swap', 'Swap'],
    def: 'Zona del disco que el sistema usa como memoria extra cuando se llena la RAM; es más lenta.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Espacio+de+intercambio&go=Go'
  },
  {
    claves: ['root'],
    def: 'Usuario con permisos totales sobre el sistema.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Superusuario&go=Go'
  },
  {
    claves: ['sudo'],
    def: 'Orden que ejecuta otra con permisos de administrador, tras pedirte tu contraseña.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Sudo&go=Go',
    ejemplo: 'sudo pacman -Syu'
  },
  {
    claves: ['LUKS'],
    def: 'Estándar de cifrado de disco en Linux: sin la clave, el contenido es ilegible.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=LUKS&go=Go'
  },
  {
    claves: ['VRAM'],
    def: 'Memoria propia de la tarjeta gráfica; limita el tamaño de los modelos de IA que puedes ejecutar en ella.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=VRAM&go=Go'
  },
  {
    claves: ['CUDA'],
    def: 'Tecnología de NVIDIA que permite usar la tarjeta gráfica para cálculos generales, como ejecutar IA.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=CUDA&go=Go'
  },
  {
    claves: ['driver', 'drivers'],
    def: 'Programa que enseña al sistema operativo a manejar un dispositivo concreto, como una GPU o una tarjeta Wi-Fi.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Controlador+de+dispositivo&go=Go'
  },
  {
    claves: ['OOM killer'],
    def: 'Mecanismo del kernel que, cuando se acaba la memoria, cierra un proceso para que el sistema siga funcionando.',
    fuente: 'https://en.wikipedia.org/wiki/Special:Search?search=Out+of+memory&go=Go'
  },
  {
    claves: ['UKI'],
    def: 'Imagen de kernel unificada: kernel, initramfs y parámetros de arranque empaquetados en un único fichero que arranca el firmware.',
    fuente: 'https://uapi-group.org/specifications/specs/unified_kernel_image/'
  },
  {
    claves: ['IP', 'IPv4', 'IPv6'],
    def: 'Dirección numérica que identifica a un equipo en una red, como la dirección postal de una casa.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Direcci%C3%B3n+IP&go=Go',
    ejemplo: '192.168.1.20'
  },
  {
    claves: ['DNS'],
    def: 'La agenda de internet: convierte un nombre como example.com en la dirección IP del servidor.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Sistema+de+nombres+de+dominio&go=Go'
  },
  {
    claves: ['TCP', 'UDP'],
    def: 'Reglas para enviar datos. TCP asegura que llegan completos y en orden; UDP es más rápido, pero no lo garantiza.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Protocolo+de+control+de+transmisi%C3%B3n&go=Go'
  },
  {
    claves: ['TLS', 'HTTPS'],
    def: 'TLS cifra la conexión para que nadie en medio pueda leerla; HTTPS es HTTP protegido con TLS, el candado del navegador.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Seguridad+de+la+capa+de+transporte&go=Go'
  },
  {
    claves: ['localhost'],
    def: 'El nombre de tu propio equipo en la red: 127.0.0.1 (o ::1 en IPv6). Lo que escucha ahí solo es accesible desde tu máquina.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Localhost&go=Go'
  },
  {
    claves: ['CDN'],
    def: 'Red de servidores repartidos por el mundo que guardan copias de tu web y la sirven desde el más cercano al usuario.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Red+de+entrega+de+contenidos&go=Go'
  },
  {
    claves: ['VPN'],
    def: 'Túnel cifrado que une tu equipo a otra red como si estuvieras allí; útil en Wi-Fi públicas.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Red+privada+virtual&go=Go'
  },
  {
    claves: ['REST'],
    def: 'Estilo para diseñar APIs web: cada recurso tiene una dirección y se manipula con los métodos HTTP (GET, POST, PUT, PATCH, DELETE).',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Transferencia+de+Estado+Representacional&go=Go'
  },
  {
    claves: ['hook', 'hooks'],
    def: 'Punto de enganche: cuando ocurre algo (un commit, una instalación), el sistema ejecuta automáticamente tu programa.',
    fuente: 'https://git-scm.com/docs/githooks'
  },
  {
    claves: ['udev'],
    def: 'Servicio de Linux que detecta cuándo conectas o quitas un dispositivo y ejecuta reglas en respuesta.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Udev&go=Go'
  },
  {
    claves: ['UTC'],
    def: 'Hora de referencia mundial, sin horario de verano. España está en UTC+1 en invierno y UTC+2 en verano.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Tiempo+universal+coordinado&go=Go'
  },
  {
    claves: ['GitHub Actions'],
    def: 'Servicio de GitHub que ejecuta tareas automáticas (tests, despliegues) cuando ocurre algo en tu repositorio o a una hora fija.',
    fuente: 'https://docs.github.com/es/actions'
  },
  {
    claves: ['modelo de lenguaje'],
    def: 'Programa entrenado con grandes cantidades de texto que predice qué texto viene a continuación; así redacta, resume o programa.',
    fuente: 'https://en.wikipedia.org/wiki/Special:Search?search=Large+language+model&go=Go'
  },
  {
    claves: ['token', 'tokens'],
    def: 'Trozo de texto, de unas pocas letras, con el que trabaja el modelo; el precio y los límites se miden en tokens.',
    fuente: 'https://docs.claude.com/en/docs/about-claude/glossary'
  },
  {
    claves: ['ventana de contexto'],
    def: 'Todo lo que el modelo puede tener presente a la vez; lo que no cabe o no está en ella, lo ignora.',
    fuente: 'https://docs.claude.com/en/docs/about-claude/glossary'
  },
  {
    claves: ['prompt'],
    def: 'El texto con instrucciones y datos que le das al modelo; cuanto más claro, mejor la respuesta.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Ingenier%C3%ADa+de+instrucciones&go=Go'
  },
  {
    claves: ['alucinación'],
    def: 'Respuesta falsa que el modelo presenta con total seguridad.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Alucinaci%C3%B3n+(inteligencia+artificial)&go=Go'
  },
  {
    claves: ['Embeddings'],
    def: 'Lista de números que representa el significado de un texto; los textos parecidos quedan cerca.',
    fuente: 'https://en.wikipedia.org/wiki/Special:Search?search=Word+embedding&go=Go'
  },
  {
    claves: ['RAG'],
    def: 'Técnica que busca primero documentos relevantes y se los da al modelo, para que responda con tus datos y no solo con su memoria.',
    fuente:
      'https://en.wikipedia.org/wiki/Special:Search?search=Retrieval-augmented+generation&go=Go'
  },
  {
    claves: ['inyección de instrucciones'],
    def: 'Ataque en el que un texto externo (una web, un correo) intenta dar órdenes al modelo para que ignore las tuyas.',
    fuente: 'https://en.wikipedia.org/wiki/Special:Search?search=Prompt+injection&go=Go'
  },
  {
    claves: ['IA'],
    def: 'Programas capaces de realizar tareas que normalmente requieren inteligencia humana, como entender lenguaje o reconocer imágenes.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Inteligencia+artificial&go=Go'
  },
  {
    claves: ['GPU'],
    def: 'Procesador con miles de núcleos pequeños, pensado para gráficos y muy útil para ejecutar IA.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Unidad+de+procesamiento+gr%C3%A1fico&go=Go'
  },
  {
    claves: ['CPU'],
    def: 'El procesador principal del equipo: ejecuta las instrucciones de los programas.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Unidad+central+de+procesamiento&go=Go'
  },
  {
    claves: ['RAM'],
    def: 'Memoria rápida y temporal donde viven los programas mientras se ejecutan; se vacía al apagar.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Memoria+de+acceso+aleatorio&go=Go'
  },
  {
    claves: ['URL'],
    def: 'Dirección completa de algo en internet: protocolo, dominio y ruta.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Localizador+de+recursos+uniforme&go=Go',
    ejemplo: 'https://example.com/pagina'
  },
  {
    claves: ['UNIX'],
    def: 'Familia de sistemas operativos de la que descienden Linux y macOS; comparten órdenes y filosofía.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Unix&go=Go'
  },
  {
    claves: ['AUR'],
    def: 'Repositorio comunitario de Arch Linux con recetas para instalar programas que no están en los repositorios oficiales.',
    fuente: 'https://aur.archlinux.org/'
  },
  {
    claves: ['AAAA', 'CNAME'],
    def: 'Tipos de registro DNS: AAAA apunta un nombre a una dirección IPv6; CNAME lo convierte en alias de otro nombre.',
    fuente: 'https://en.wikipedia.org/wiki/Special:Search?search=List+of+DNS+record+types&go=Go'
  },
  {
    claves: ['Git', 'git'],
    def: 'Sistema que guarda el historial de cambios de un proyecto y permite volver atrás y colaborar sin pisarse.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Git&go=Go'
  },
  {
    claves: ['contenedor', 'contenedores'],
    def: 'Paquete aislado con un programa y todo lo que necesita, que funciona igual en cualquier equipo.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Contenedor+de+software&go=Go'
  },
  {
    claves: ['shell', 'terminal'],
    def: 'La terminal es la ventana donde escribes órdenes; la shell es el programa que las interpreta (Bash, Zsh…).',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Int%C3%A9rprete+de+comandos&go=Go'
  },
  {
    claves: ['dependencia', 'dependencias'],
    def: 'Librería o paquete que tu proyecto necesita para funcionar; al instalarla se instalan también las suyas.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Dependencia+(ingenier%C3%ADa+de+software)&go=Go'
  },
  {
    claves: ['versión semántica', 'versionado semántico'],
    def: 'Forma de numerar versiones como MAYOR.MENOR.PARCHE: el primer número sube cuando se rompe la compatibilidad.',
    fuente: 'https://semver.org/lang/es/',
    ejemplo: '1.4.2 → 2.0.0 puede romper tu código.'
  },
  {
    claves: ['binario', 'binarios'],
    def: 'Programa ya compilado, listo para ejecutarse sin instalar el lenguaje con el que se escribió.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Archivo+binario&go=Go'
  },
  {
    claves: ['compilado', 'compilada', 'compilar'],
    def: 'Traducido de antemano a código que entiende directamente el procesador, en vez de interpretarlo línea a línea.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Compilador&go=Go'
  },
  {
    claves: ['log', 'logs'],
    def: 'Registro con fecha de lo que hace un programa: qué ocurrió, cuándo y si falló.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Registro+de+datos+(inform%C3%A1tica)&go=Go'
  },
  {
    claves: ['variable de entorno', 'variables de entorno'],
    def: 'Valor con nombre que el sistema entrega a cada programa; sirve para claves y ajustes que no deben ir dentro del código.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Variable+de+entorno&go=Go',
    ejemplo: 'ANTHROPIC_API_KEY'
  },
  {
    claves: ['argumento', 'argumentos'],
    def: 'Dato que le pasas a un programa al lanzarlo, por ejemplo el nombre de un fichero.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Argumento+(inform%C3%A1tica)&go=Go',
    ejemplo: 'cp origen destino'
  },
  {
    claves: ['código de salida'],
    def: 'Número con el que un programa avisa de cómo terminó: 0 significa éxito y cualquier otro valor, un error.',
    fuente: 'https://en.wikipedia.org/wiki/Special:Search?search=Exit+status&go=Go'
  },
  {
    claves: ['tubería', 'tuberías'],
    def: 'Forma de conectar programas: la salida de uno entra en el siguiente con el símbolo |.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Tuber%C3%ADa+(inform%C3%A1tica)&go=Go',
    ejemplo: 'ps aux | grep ssh'
  },
  {
    claves: ['caché'],
    def: 'Copia guardada para no repetir un trabajo costoso, como volver a descargar o calcular algo.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Cach%C3%A9&go=Go'
  },
  {
    claves: ['cortafuegos', 'Cortafuegos'],
    def: 'Filtro que decide qué conexiones pueden entrar o salir de un equipo y cuáles se bloquean.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Cortafuegos+(inform%C3%A1tica)&go=Go'
  },
  {
    claves: ['base de datos', 'bases de datos'],
    def: 'Almacén organizado de información que permite guardarla, buscarla y modificarla de forma fiable.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Base+de+datos&go=Go'
  },
  {
    claves: ['Docker', 'Podman'],
    def: 'Herramientas para crear y ejecutar contenedores.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Docker+(software)&go=Go'
  },
  {
    claves: ['Python'],
    def: 'Lenguaje de programación muy legible, popular en automatización, datos e IA.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Python&go=Go'
  },
  {
    claves: ['TypeScript'],
    def: 'JavaScript con tipos: detecta errores en los datos antes de ejecutar el programa.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=TypeScript&go=Go'
  },
  {
    claves: ['Node.js'],
    def: 'Entorno que permite ejecutar JavaScript fuera del navegador, por ejemplo en servidores o scripts.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Node.js&go=Go'
  },
  {
    claves: ['npm', 'pnpm'],
    def: 'Gestores de paquetes de JavaScript: descargan e instalan las librerías de tu proyecto.',
    fuente: 'https://pnpm.io/'
  },
  {
    claves: ['Ollama'],
    def: 'Programa que descarga y ejecuta modelos de IA en tu propio equipo y los ofrece por una API local.',
    fuente: 'https://ollama.com/'
  },
  {
    claves: ['Ansible'],
    def: 'Herramienta que describe en ficheros cómo debe quedar un sistema (paquetes, usuarios, ficheros) y lo configura por ti.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Ansible&go=Go'
  },
  {
    claves: ['Nushell'],
    def: 'Shell moderna que trabaja con tablas y datos estructurados en lugar de texto plano.',
    fuente: 'https://www.nushell.sh/'
  },
  {
    claves: ['Rust'],
    def: 'Lenguaje compilado, rápido y seguro con la memoria; muy usado en herramientas de sistema.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Rust+(lenguaje+de+programaci%C3%B3n)&go=Go'
  },
  {
    claves: ['MIT', 'GPL', 'AGPL'],
    def: 'Licencias de software. MIT permite casi todo con solo mantener el aviso. GPL obliga a publicar con la misma licencia lo que distribuyas. AGPL lo exige también si ofreces el programa como servicio.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Licencia+de+software&go=Go'
  },
  {
    claves: ["Let's Encrypt"],
    def: 'Entidad que emite certificados HTTPS gratuitos y automáticos.',
    fuente: "https://es.wikipedia.org/wiki/Special:Search?search=Let's+Encrypt&go=Go"
  },
  {
    claves: ['nginx', 'Caddy'],
    def: 'Servidores web que también actúan como proxy; Caddy obtiene certificados HTTPS automáticamente.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Nginx&go=Go'
  },
  {
    claves: ['Secure Boot'],
    def: 'Función de UEFI que solo deja arrancar software firmado y de confianza.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Secure+Boot&go=Go'
  },
  {
    claves: ['gestor de arranque', 'GRUB', 'Limine'],
    def: 'Programa que el firmware carga primero para elegir y arrancar el sistema operativo (Limine, GRUB, systemd-boot).',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Cargador+de+arranque&go=Go'
  },
  {
    claves: ['agente', 'agentes'],
    def: 'Programa que usa un modelo para decidir qué herramientas emplear y en qué orden hasta completar una tarea.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Agente+inteligente&go=Go'
  },
  {
    claves: ['CSV'],
    def: 'Fichero de texto con una tabla: cada línea es una fila y los valores van separados por comas.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Valores+separados+por+comas&go=Go',
    ejemplo: 'nombre,edad\nAna,30'
  },
  {
    claves: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    def: 'Métodos HTTP, los verbos de una petición: GET lee, POST crea, PUT y PATCH modifican y DELETE borra.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Anexo%3AM%C3%A9todos+HTTP&go=Go'
  },
  {
    claves: ['PR', 'pull request'],
    def: 'Propuesta de cambios en un repositorio: otras personas la revisan y, si está bien, se fusiona.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=Solicitud+de+extracci%C3%B3n&go=Go'
  },
  {
    claves: ['HID'],
    def: 'Estándar para dispositivos de entrada como teclados y ratones; también lo usan las luces RGB del teclado.',
    fuente: 'https://en.wikipedia.org/wiki/Special:Search?search=Human+interface+device&go=Go'
  },
  {
    claves: ['MUX'],
    def: 'Conmutador de gráficos: decide si la pantalla la maneja la GPU integrada o la dedicada.',
    fuente: 'https://en.wikipedia.org/wiki/Special:Search?search=Multiplexer&go=Go'
  },
  {
    claves: ['JS', 'JavaScript'],
    def: 'Lenguaje de programación de la web; con Node.js también se usa fuera del navegador.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=JavaScript&go=Go'
  },
  {
    claves: ['FHS'],
    def: 'Estándar que fija qué carpeta guarda qué en un sistema Linux.',
    fuente:
      'https://es.wikipedia.org/wiki/Special:Search?search=Filesystem+Hierarchy+Standard&go=Go'
  },
  {
    claves: ['OOM'],
    def: 'Situación en la que el sistema se queda sin memoria y el núcleo cierra un proceso para recuperarla (Out Of Memory).',
    fuente: 'https://en.wikipedia.org/wiki/Special:Search?search=Out+of+memory&go=Go'
  },
  {
    claves: ['UID'],
    def: 'Número que identifica a cada usuario dentro del sistema; el de root es 0.',
    fuente: 'https://en.wikipedia.org/wiki/Special:Search?search=User+identifier&go=Go'
  },
  {
    claves: ['RGB'],
    def: 'Modelo de color que mezcla rojo, verde y azul; así se definen los colores de pantallas y luces del teclado.',
    fuente: 'https://es.wikipedia.org/wiki/Special:Search?search=RGB&go=Go'
  }
];
