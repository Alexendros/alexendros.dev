// Generado desde el artefacto «Fundamentos de informática digital» v26 (2026-12-11).
// A partir de aquí este fichero es la fuente de verdad: edítalo a mano.
import type { EntradaGlosario } from '../tipos';

export const GLOSARIO: readonly EntradaGlosario[] = [
  {
    claves: ['daemon', 'demonio'],
    def: 'Programa que funciona en segundo plano, sin ventana ni terminal, esperando a que alguien le pida algo.',
    fuente: 'https://es.wikipedia.org/wiki/Demonio_(inform%C3%A1tica)',
    ejemplo: 'sshd, el servicio que atiende las conexiones SSH.'
  },
  {
    claves: ['systemd'],
    def: 'El programa que arranca el sistema y después vigila los servicios: los inicia, los para y los reinicia si fallan.',
    fuente: 'https://es.wikipedia.org/wiki/Systemd',
    ejemplo: 'systemctl status sshd'
  },
  {
    claves: ['PID'],
    def: 'Número que identifica a cada proceso en ejecución, igual que un DNI identifica a una persona.',
    fuente: 'https://es.wikipedia.org/wiki/Identificador_de_proceso'
  },
  {
    claves: ['proceso', 'procesos'],
    def: 'Un programa mientras se ejecuta, con su propia memoria y su estado. El mismo programa abierto dos veces son dos procesos.',
    fuente: 'https://es.wikipedia.org/wiki/Proceso_(inform%C3%A1tica)'
  },
  {
    claves: ['API', 'APIs'],
    def: 'Conjunto de peticiones que un programa ofrece para que otros lo usen sin saber cómo funciona por dentro, como el menú de un restaurante.',
    fuente: 'https://es.wikipedia.org/wiki/Interfaz_de_programaci%C3%B3n_de_aplicaciones'
  },
  {
    claves: ['HTTP'],
    def: 'El idioma de la web: define cómo un cliente pide una página o un dato y cómo responde el servidor.',
    fuente: 'https://es.wikipedia.org/wiki/Protocolo_de_transferencia_de_hipertexto'
  },
  {
    claves: ['JSON'],
    def: 'Formato de texto para guardar datos ordenados en pares nombre-valor y listas; lo leen igual personas y programas.',
    fuente: 'https://es.wikipedia.org/wiki/JSON',
    ejemplo: '{"nombre": "Ana", "edad": 30}'
  },
  {
    claves: ['POSIX'],
    def: 'Norma que fija órdenes y comportamientos comunes a los sistemas tipo UNIX, para que un programa funcione en todos.',
    fuente: 'https://es.wikipedia.org/wiki/POSIX'
  },
  {
    claves: ['CLI', 'CLIs'],
    def: 'Programa que se maneja escribiendo órdenes en una terminal en lugar de pulsar botones.',
    fuente: 'https://es.wikipedia.org/wiki/Interfaz_de_l%C3%ADnea_de_comandos',
    ejemplo: 'git status'
  },
  {
    claves: ['CI', 'CI/CD'],
    def: 'Integración continua: un servicio prueba tu código automáticamente cada vez que subes un cambio. CD, entrega continua, además lo publica.',
    fuente: 'https://es.wikipedia.org/wiki/Integraci%C3%B3n_continua'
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
    fuente: 'https://es.wikipedia.org/wiki/Socket_de_Internet'
  },
  {
    claves: ['puerto', 'puertos'],
    def: 'Número que indica a qué servicio de un equipo va dirigida una conexión, como el número de un apartamento dentro de un edificio.',
    fuente: 'https://es.wikipedia.org/wiki/Puerto_de_red',
    ejemplo: '443 para HTTPS, 22 para SSH.'
  },
  {
    claves: ['webhook', 'webhooks'],
    def: 'Aviso automático que un servicio envía a una dirección tuya cuando ocurre algo, en vez de que tengas que preguntar cada poco.',
    fuente: 'https://en.wikipedia.org/wiki/Webhook'
  },
  {
    claves: ['cron'],
    def: 'Planificador clásico de UNIX: ejecuta órdenes a horas fijas definidas en una tabla.',
    fuente: 'https://es.wikipedia.org/wiki/Cron_(Unix)',
    ejemplo: '0 3 * * * significa cada día a las 03:00.'
  },
  {
    claves: ['SIGTERM', 'SIGKILL', 'señal', 'señales'],
    def: 'Aviso corto que el sistema envía a un programa. SIGTERM le pide que termine ordenadamente; SIGKILL lo detiene a la fuerza.',
    fuente: 'https://es.wikipedia.org/wiki/Se%C3%B1al_(inform%C3%A1tica)'
  },
  {
    claves: ['D-Bus'],
    def: 'Canal de mensajes por el que se hablan los servicios y aplicaciones de un escritorio Linux.',
    fuente: 'https://es.wikipedia.org/wiki/D-Bus'
  },
  {
    claves: ['Bash'],
    def: 'El intérprete de órdenes más usado en Linux: lee lo que escribes en la terminal, o lo que hay en un script, y lo ejecuta.',
    fuente: 'https://es.wikipedia.org/wiki/Bash'
  },
  {
    claves: ['idempotente', 'idempotencia'],
    def: 'Que repetirlo no cambia el resultado: ejecutarlo una vez o diez deja todo igual.',
    fuente: 'https://es.wikipedia.org/wiki/Idempotencia',
    ejemplo: 'Crear una carpeta solo si no existe, en vez de fallar al repetir.'
  },
  {
    claves: ['serverless'],
    def: 'Forma de publicar código sin mantener un servidor encendido: la plataforma lo arranca cuando llega una petición y pagas por uso.',
    fuente: 'https://en.wikipedia.org/wiki/Serverless_computing'
  },
  {
    claves: ['VPS'],
    def: 'Máquina virtual que alquilas en la nube y administras tú, como un ordenador pequeño siempre encendido.',
    fuente: 'https://en.wikipedia.org/wiki/Virtual_private_server'
  },
  {
    claves: ['unit', 'units'],
    def: 'Fichero de configuración de systemd que describe algo que debe gestionar: un servicio, un temporizador, un socket…',
    fuente: 'https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html'
  },
  {
    claves: ['sshd', 'SSH'],
    def: 'SSH permite entrar en otro equipo de forma cifrada y manejarlo desde tu terminal. sshd es el servicio que recibe esas entradas.',
    fuente: 'https://es.wikipedia.org/wiki/Secure_Shell'
  },
  {
    claves: ['stdin', 'stdout', 'stderr'],
    def: 'Los tres canales de todo programa: por stdin entra información, por stdout sale el resultado y por stderr salen los errores.',
    fuente: 'https://en.wikipedia.org/wiki/Standard_streams'
  },
  {
    claves: ['HMAC'],
    def: 'Firma calculada con una clave secreta compartida; sirve para comprobar que un mensaje viene de quien dice y no se ha modificado.',
    fuente: 'https://es.wikipedia.org/wiki/HMAC'
  },
  {
    claves: ['shebang'],
    def: 'Primera línea de un script que indica qué intérprete debe ejecutarlo.',
    fuente: 'https://es.wikipedia.org/wiki/Shebang',
    ejemplo: '#!/usr/bin/env bash'
  },
  {
    claves: ['intérprete'],
    def: 'Programa que lee el código fuente y lo ejecuta directamente, sin crear antes un ejecutable aparte.',
    fuente: 'https://es.wikipedia.org/wiki/Int%C3%A9rprete_(inform%C3%A1tica)'
  },
  {
    claves: ['repositorio', 'repositorios', 'repo'],
    def: 'Carpeta de proyecto controlada con Git que guarda tu código y todo su historial de cambios.',
    fuente: 'https://es.wikipedia.org/wiki/Git'
  },
  {
    claves: ['glue'],
    def: 'Código «pegamento»: no calcula nada propio, solo conecta programas que ya existen.',
    fuente: 'https://en.wikipedia.org/wiki/Glue_code'
  },
  {
    claves: ['worker'],
    def: 'Proceso que toma tareas de una cola y las hace en segundo plano, como enviar correos o procesar imágenes.',
    fuente: 'https://en.wikipedia.org/wiki/Job_queue'
  },
  {
    claves: ['proxy'],
    def: 'Intermediario que recibe peticiones y las reenvía a otro servicio. Delante de un servicio suele encargarse del HTTPS.',
    fuente: 'https://es.wikipedia.org/wiki/Servidor_proxy'
  },
  {
    claves: ['temporizador', 'timer'],
    def: 'Unit de systemd que lanza un servicio a una hora fija o cada cierto tiempo; hace lo que cron, pero con registro y recuperación tras un apagado.',
    fuente: 'https://www.freedesktop.org/software/systemd/man/latest/systemd.timer.html'
  },
  {
    claves: ['Hyprland'],
    def: 'Compositor de Wayland en mosaico: dibuja las ventanas y las coloca solas en la pantalla, sin solaparlas. Es el que usa Omarchy.',
    fuente: 'https://wiki.hypr.land/'
  },
  {
    claves: ['ETL'],
    def: 'Extraer, transformar y cargar: copiar datos de un sitio, limpiarlos y guardarlos en otro.',
    fuente: 'https://en.wikipedia.org/wiki/Extract,_transform,_load'
  },
  {
    claves: ['framework'],
    def: 'Estructura ya hecha sobre la que construyes tu aplicación; él decide cuándo se ejecuta tu código.',
    fuente: 'https://es.wikipedia.org/wiki/Framework',
    ejemplo: 'Next.js, Django.'
  },
  {
    claves: ['SDK'],
    def: 'Kit con la librería oficial, ejemplos y herramientas para usar un servicio desde tu lenguaje.',
    fuente: 'https://es.wikipedia.org/wiki/Kit_de_desarrollo_de_software'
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
    fuente: 'https://en.wikipedia.org/wiki/Typosquatting'
  },
  {
    claves: ['PyPI'],
    def: 'Almacén público donde se publican y descargan los paquetes de Python.',
    fuente: 'https://pypi.org/'
  },
  {
    claves: ['frontend', 'backend'],
    def: 'Frontend: lo que ve y toca la persona (pantallas, botones). Backend: lo que corre en el servidor (reglas, datos, permisos).',
    fuente: 'https://es.wikipedia.org/wiki/Front-end_y_back-end'
  },
  {
    claves: ['PWA'],
    def: 'Web que se puede instalar como una app y seguir funcionando sin conexión.',
    fuente: 'https://es.wikipedia.org/wiki/Aplicaci%C3%B3n_web_progresiva'
  },
  {
    claves: ['TUI'],
    def: 'Aplicación que usa toda la terminal con menús y paneles hechos de texto.',
    fuente: 'https://en.wikipedia.org/wiki/Text-based_user_interface',
    ejemplo: 'btop, lazygit.'
  },
  {
    claves: ['RGPD'],
    def: 'Reglamento europeo de protección de datos personales: exige tratar solo los datos necesarios, informar de su uso y permitir borrarlos.',
    fuente: 'https://es.wikipedia.org/wiki/Reglamento_General_de_Protecci%C3%B3n_de_Datos'
  },
  {
    claves: ['WCAG'],
    def: 'Pautas internacionales para que una web la pueda usar todo el mundo, incluidas personas con discapacidad. El nivel AA es el exigido habitualmente.',
    fuente: 'https://www.w3.org/TR/WCAG22/'
  },
  {
    claves: ['microservicios', 'monolito'],
    def: 'Monolito: toda la aplicación en un único bloque. Microservicios: muchas piezas pequeñas e independientes que se comunican por red.',
    fuente: 'https://es.wikipedia.org/wiki/Arquitectura_de_microservicios'
  },
  {
    claves: ['streaming'],
    def: 'Enviar la respuesta por trozos según se genera, sin esperar a tenerla completa.',
    fuente: 'https://es.wikipedia.org/wiki/Streaming'
  },
  {
    claves: ['kernel', 'núcleo'],
    def: 'El corazón del sistema operativo: controla el hardware y reparte procesador y memoria entre los programas.',
    fuente: 'https://es.wikipedia.org/wiki/N%C3%BAcleo_(inform%C3%A1tica)'
  },
  {
    claves: ['UEFI'],
    def: 'Firmware moderno del equipo: lo primero que se ejecuta al encender; comprueba el hardware y carga el gestor de arranque.',
    fuente: 'https://es.wikipedia.org/wiki/Unified_Extensible_Firmware_Interface'
  },
  {
    claves: ['initramfs'],
    def: 'Mini sistema temporal que carga el kernel para poder acceder al disco real.',
    fuente: 'https://en.wikipedia.org/wiki/Initial_ramdisk'
  },
  {
    claves: ['swap', 'Swap'],
    def: 'Zona del disco que el sistema usa como memoria extra cuando se llena la RAM; es más lenta.',
    fuente: 'https://es.wikipedia.org/wiki/Espacio_de_intercambio'
  },
  {
    claves: ['root'],
    def: 'Usuario con permisos totales sobre el sistema.',
    fuente: 'https://es.wikipedia.org/wiki/Superusuario'
  },
  {
    claves: ['sudo'],
    def: 'Orden que ejecuta otra con permisos de administrador, tras pedirte tu contraseña.',
    fuente: 'https://es.wikipedia.org/wiki/Sudo',
    ejemplo: 'sudo pacman -Syu'
  },
  {
    claves: ['LUKS'],
    def: 'Estándar de cifrado de disco en Linux: sin la clave, el contenido es ilegible.',
    fuente: 'https://es.wikipedia.org/wiki/LUKS'
  },
  {
    claves: ['VRAM'],
    def: 'Memoria propia de la tarjeta gráfica; limita el tamaño de los modelos de IA que puedes ejecutar en ella.',
    fuente: 'https://es.wikipedia.org/wiki/VRAM'
  },
  {
    claves: ['CUDA'],
    def: 'Tecnología de NVIDIA que permite usar la tarjeta gráfica para cálculos generales, como ejecutar IA.',
    fuente: 'https://es.wikipedia.org/wiki/CUDA'
  },
  {
    claves: ['driver', 'drivers'],
    def: 'Programa que enseña al sistema operativo a manejar un dispositivo concreto, como una GPU o una tarjeta Wi-Fi.',
    fuente: 'https://es.wikipedia.org/wiki/Controlador_de_dispositivo'
  },
  {
    claves: ['OOM killer'],
    def: 'Mecanismo del kernel que, cuando se acaba la memoria, cierra un proceso para que el sistema siga funcionando.',
    fuente: 'https://en.wikipedia.org/wiki/Out_of_memory'
  },
  {
    claves: ['UKI'],
    def: 'Imagen de kernel unificada: kernel, initramfs y parámetros de arranque empaquetados en un único fichero que arranca el firmware.',
    fuente: 'https://uapi-group.org/specifications/specs/unified_kernel_image/'
  },
  {
    claves: ['IP', 'IPv4', 'IPv6'],
    def: 'Dirección numérica que identifica a un equipo en una red, como la dirección postal de una casa.',
    fuente: 'https://es.wikipedia.org/wiki/Direcci%C3%B3n_IP',
    ejemplo: '192.168.1.20'
  },
  {
    claves: ['DNS'],
    def: 'La agenda de internet: convierte un nombre como example.com en la dirección IP del servidor.',
    fuente: 'https://es.wikipedia.org/wiki/Sistema_de_nombres_de_dominio'
  },
  {
    claves: ['TCP', 'UDP'],
    def: 'Reglas para enviar datos. TCP asegura que llegan completos y en orden; UDP es más rápido, pero no lo garantiza.',
    fuente: 'https://es.wikipedia.org/wiki/Protocolo_de_control_de_transmisi%C3%B3n'
  },
  {
    claves: ['TLS', 'HTTPS'],
    def: 'TLS cifra la conexión para que nadie en medio pueda leerla; HTTPS es HTTP protegido con TLS, el candado del navegador.',
    fuente: 'https://es.wikipedia.org/wiki/Seguridad_de_la_capa_de_transporte'
  },
  {
    claves: ['localhost'],
    def: 'El nombre de tu propio equipo en la red: 127.0.0.1 (o ::1 en IPv6). Lo que escucha ahí solo es accesible desde tu máquina.',
    fuente: 'https://es.wikipedia.org/wiki/Localhost'
  },
  {
    claves: ['CDN'],
    def: 'Red de servidores repartidos por el mundo que guardan copias de tu web y la sirven desde el más cercano al usuario.',
    fuente: 'https://es.wikipedia.org/wiki/Red_de_entrega_de_contenidos'
  },
  {
    claves: ['VPN'],
    def: 'Túnel cifrado que une tu equipo a otra red como si estuvieras allí; útil en Wi-Fi públicas.',
    fuente: 'https://es.wikipedia.org/wiki/Red_privada_virtual'
  },
  {
    claves: ['REST'],
    def: 'Estilo para diseñar APIs web: cada recurso tiene una dirección y se manipula con los métodos HTTP (GET, POST, PUT, PATCH, DELETE).',
    fuente: 'https://es.wikipedia.org/wiki/Transferencia_de_Estado_Representacional'
  },
  {
    claves: ['hook', 'hooks'],
    def: 'Punto de enganche: cuando ocurre algo (un commit, una instalación), el sistema ejecuta automáticamente tu programa.',
    fuente: 'https://git-scm.com/docs/githooks'
  },
  {
    claves: ['udev'],
    def: 'Servicio de Linux que detecta cuándo conectas o quitas un dispositivo y ejecuta reglas en respuesta.',
    fuente: 'https://es.wikipedia.org/wiki/Udev'
  },
  {
    claves: ['UTC'],
    def: 'Hora de referencia mundial, sin horario de verano. España está en UTC+1 en invierno y UTC+2 en verano.',
    fuente: 'https://es.wikipedia.org/wiki/Tiempo_universal_coordinado'
  },
  {
    claves: ['GitHub Actions'],
    def: 'Servicio de GitHub que ejecuta tareas automáticas (tests, despliegues) cuando ocurre algo en tu repositorio o a una hora fija.',
    fuente: 'https://docs.github.com/es/actions'
  },
  {
    claves: ['modelo de lenguaje'],
    def: 'Programa entrenado con grandes cantidades de texto que predice qué texto viene a continuación; así redacta, resume o programa.',
    fuente: 'https://en.wikipedia.org/wiki/Large_language_model'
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
    fuente: 'https://es.wikipedia.org/wiki/Ingenier%C3%ADa_de_instrucciones'
  },
  {
    claves: ['alucinación'],
    def: 'Respuesta falsa que el modelo presenta con total seguridad.',
    fuente: 'https://es.wikipedia.org/wiki/Alucinaci%C3%B3n_(inteligencia_artificial)'
  },
  {
    claves: ['Embeddings'],
    def: 'Lista de números que representa el significado de un texto; los textos parecidos quedan cerca.',
    fuente: 'https://en.wikipedia.org/wiki/Word_embedding'
  },
  {
    claves: ['RAG'],
    def: 'Técnica que busca primero documentos relevantes y se los da al modelo, para que responda con tus datos y no solo con su memoria.',
    fuente: 'https://en.wikipedia.org/wiki/Retrieval-augmented_generation'
  },
  {
    claves: ['inyección de instrucciones'],
    def: 'Ataque en el que un texto externo (una web, un correo) intenta dar órdenes al modelo para que ignore las tuyas.',
    fuente: 'https://en.wikipedia.org/wiki/Prompt_injection'
  },
  {
    claves: ['IA'],
    def: 'Programas capaces de realizar tareas que normalmente requieren inteligencia humana, como entender lenguaje o reconocer imágenes.',
    fuente: 'https://es.wikipedia.org/wiki/Inteligencia_artificial'
  },
  {
    claves: ['GPU'],
    def: 'Procesador con miles de núcleos pequeños, pensado para gráficos y muy útil para ejecutar IA.',
    fuente: 'https://es.wikipedia.org/wiki/Unidad_de_procesamiento_gr%C3%A1fico'
  },
  {
    claves: ['CPU'],
    def: 'El procesador principal del equipo: ejecuta las instrucciones de los programas.',
    fuente: 'https://es.wikipedia.org/wiki/Unidad_central_de_procesamiento'
  },
  {
    claves: ['RAM'],
    def: 'Memoria rápida y temporal donde viven los programas mientras se ejecutan; se vacía al apagar.',
    fuente: 'https://es.wikipedia.org/wiki/Memoria_de_acceso_aleatorio'
  },
  {
    claves: ['URL'],
    def: 'Dirección completa de algo en internet: protocolo, dominio y ruta.',
    fuente: 'https://es.wikipedia.org/wiki/Localizador_de_recursos_uniforme',
    ejemplo: 'https://example.com/pagina'
  },
  {
    claves: ['UNIX'],
    def: 'Familia de sistemas operativos de la que descienden Linux y macOS; comparten órdenes y filosofía.',
    fuente: 'https://es.wikipedia.org/wiki/Unix'
  },
  {
    claves: ['AUR'],
    def: 'Repositorio comunitario de Arch Linux con recetas para instalar programas que no están en los repositorios oficiales.',
    fuente: 'https://aur.archlinux.org/'
  },
  {
    claves: ['AAAA', 'CNAME'],
    def: 'Tipos de registro DNS: AAAA apunta un nombre a una dirección IPv6; CNAME lo convierte en alias de otro nombre.',
    fuente: 'https://en.wikipedia.org/wiki/List_of_DNS_record_types'
  },
  {
    claves: ['Git', 'git'],
    def: 'Sistema que guarda el historial de cambios de un proyecto y permite volver atrás y colaborar sin pisarse.',
    fuente: 'https://es.wikipedia.org/wiki/Git'
  },
  {
    claves: ['contenedor', 'contenedores'],
    def: 'Paquete aislado con un programa y todo lo que necesita, que funciona igual en cualquier equipo.',
    fuente: 'https://es.wikipedia.org/wiki/Virtualizaci%C3%B3n_a_nivel_de_sistema_operativo'
  },
  {
    claves: ['shell', 'terminal'],
    def: 'La terminal es la ventana donde escribes órdenes; la shell es el programa que las interpreta (Bash, Zsh…).',
    fuente: 'https://es.wikipedia.org/wiki/Int%C3%A9rprete_de_comandos'
  },
  {
    claves: ['dependencia', 'dependencias'],
    def: 'Librería o paquete que tu proyecto necesita para funcionar; al instalarla se instalan también las suyas.',
    fuente: 'https://es.wikipedia.org/wiki/Sistema_de_gesti%C3%B3n_de_paquetes'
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
    fuente: 'https://es.wikipedia.org/wiki/Archivo_binario'
  },
  {
    claves: ['compilado', 'compilada', 'compilar'],
    def: 'Traducido de antemano a código que entiende directamente el procesador, en vez de interpretarlo línea a línea.',
    fuente: 'https://es.wikipedia.org/wiki/Compilador'
  },
  {
    claves: ['log', 'logs'],
    def: 'Registro con fecha de lo que hace un programa: qué ocurrió, cuándo y si falló.',
    fuente: 'https://en.wikipedia.org/wiki/Logging_(computing)'
  },
  {
    claves: ['variable de entorno', 'variables de entorno'],
    def: 'Valor con nombre que el sistema entrega a cada programa; sirve para claves y ajustes que no deben ir dentro del código.',
    fuente: 'https://es.wikipedia.org/wiki/Variable_de_entorno',
    ejemplo: 'ANTHROPIC_API_KEY'
  },
  {
    claves: ['argumento', 'argumentos'],
    def: 'Dato que le pasas a un programa al lanzarlo, por ejemplo el nombre de un fichero.',
    fuente: 'https://es.wikipedia.org/wiki/Argumento_(inform%C3%A1tica)',
    ejemplo: 'cp origen destino'
  },
  {
    claves: ['código de salida'],
    def: 'Número con el que un programa avisa de cómo terminó: 0 significa éxito y cualquier otro valor, un error.',
    fuente: 'https://en.wikipedia.org/wiki/Exit_status'
  },
  {
    claves: ['tubería', 'tuberías'],
    def: 'Forma de conectar programas: la salida de uno entra en el siguiente con el símbolo |.',
    fuente: 'https://es.wikipedia.org/wiki/Tuber%C3%ADa_(inform%C3%A1tica)',
    ejemplo: 'ps aux | grep ssh'
  },
  {
    claves: ['caché'],
    def: 'Copia guardada para no repetir un trabajo costoso, como volver a descargar o calcular algo.',
    fuente: 'https://es.wikipedia.org/wiki/Cach%C3%A9'
  },
  {
    claves: ['cortafuegos', 'Cortafuegos'],
    def: 'Filtro que decide qué conexiones pueden entrar o salir de un equipo y cuáles se bloquean.',
    fuente: 'https://es.wikipedia.org/wiki/Cortafuegos_(inform%C3%A1tica)'
  },
  {
    claves: ['base de datos', 'bases de datos'],
    def: 'Almacén organizado de información que permite guardarla, buscarla y modificarla de forma fiable.',
    fuente: 'https://es.wikipedia.org/wiki/Base_de_datos'
  },
  {
    claves: ['Docker', 'Podman'],
    def: 'Herramientas para crear y ejecutar contenedores.',
    fuente: 'https://es.wikipedia.org/wiki/Docker_(software)'
  },
  {
    claves: ['Python'],
    def: 'Lenguaje de programación muy legible, popular en automatización, datos e IA.',
    fuente: 'https://es.wikipedia.org/wiki/Python'
  },
  {
    claves: ['TypeScript'],
    def: 'JavaScript con tipos: detecta errores en los datos antes de ejecutar el programa.',
    fuente: 'https://es.wikipedia.org/wiki/TypeScript'
  },
  {
    claves: ['Node.js'],
    def: 'Entorno que permite ejecutar JavaScript fuera del navegador, por ejemplo en servidores o scripts.',
    fuente: 'https://es.wikipedia.org/wiki/Node.js'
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
    fuente: 'https://es.wikipedia.org/wiki/Ansible'
  },
  {
    claves: ['Nushell'],
    def: 'Shell moderna que trabaja con tablas y datos estructurados en lugar de texto plano.',
    fuente: 'https://www.nushell.sh/'
  },
  {
    claves: ['Rust'],
    def: 'Lenguaje compilado, rápido y seguro con la memoria; muy usado en herramientas de sistema.',
    fuente: 'https://es.wikipedia.org/wiki/Rust_(lenguaje_de_programaci%C3%B3n)'
  },
  {
    claves: ['MIT', 'GPL', 'AGPL'],
    def: 'Licencias de software. MIT permite casi todo con solo mantener el aviso. GPL obliga a publicar con la misma licencia lo que distribuyas. AGPL lo exige también si ofreces el programa como servicio.',
    fuente: 'https://es.wikipedia.org/wiki/Licencia_de_software'
  },
  {
    claves: ["Let's Encrypt"],
    def: 'Entidad que emite certificados HTTPS gratuitos y automáticos.',
    fuente: 'https://es.wikipedia.org/wiki/Let%27s_Encrypt'
  },
  {
    claves: ['nginx', 'Caddy'],
    def: 'Servidores web que también actúan como proxy; Caddy obtiene certificados HTTPS automáticamente.',
    fuente: 'https://es.wikipedia.org/wiki/Nginx'
  },
  {
    claves: ['Secure Boot'],
    def: 'Función de UEFI que solo deja arrancar software firmado y de confianza.',
    fuente: 'https://en.wikipedia.org/wiki/UEFI#Secure_Boot'
  },
  {
    claves: ['gestor de arranque', 'GRUB', 'Limine'],
    def: 'Programa que el firmware carga primero para elegir y arrancar el sistema operativo (Limine, GRUB, systemd-boot).',
    fuente: 'https://es.wikipedia.org/wiki/Cargador_de_arranque'
  },
  {
    claves: ['agente', 'agentes'],
    def: 'Programa que usa un modelo para decidir qué herramientas emplear y en qué orden hasta completar una tarea.',
    fuente: 'https://es.wikipedia.org/wiki/Agente_inteligente'
  },
  {
    claves: ['CSV'],
    def: 'Fichero de texto con una tabla: cada línea es una fila y los valores van separados por comas.',
    fuente: 'https://es.wikipedia.org/wiki/Valores_separados_por_comas',
    ejemplo: 'nombre,edad\nAna,30'
  },
  {
    claves: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    def: 'Métodos HTTP, los verbos de una petición: GET lee, POST crea, PUT y PATCH modifican y DELETE borra.',
    fuente: 'https://en.wikipedia.org/wiki/HTTP#Request_methods'
  },
  {
    claves: ['PR', 'pull request'],
    def: 'Propuesta de cambios en un repositorio: otras personas la revisan y, si está bien, se fusiona.',
    fuente: 'https://en.wikipedia.org/wiki/Distributed_version_control#Pull_requests'
  },
  {
    claves: ['HID'],
    def: 'Estándar para dispositivos de entrada como teclados y ratones; también lo usan las luces RGB del teclado.',
    fuente: 'https://en.wikipedia.org/wiki/Human_interface_device'
  },
  {
    claves: ['MUX'],
    def: 'Conmutador de gráficos: decide si la pantalla la maneja la GPU integrada o la dedicada.',
    fuente: 'https://en.wikipedia.org/wiki/Multiplexer'
  },
  {
    claves: ['JS', 'JavaScript'],
    def: 'Lenguaje de programación de la web; con Node.js también se usa fuera del navegador.',
    fuente: 'https://es.wikipedia.org/wiki/JavaScript'
  },
  {
    claves: ['FHS'],
    def: 'Estándar que fija qué carpeta guarda qué en un sistema Linux.',
    fuente: 'https://es.wikipedia.org/wiki/Filesystem_Hierarchy_Standard'
  },
  {
    claves: ['OOM'],
    def: 'Situación en la que el sistema se queda sin memoria y el núcleo cierra un proceso para recuperarla (Out Of Memory).',
    fuente: 'https://en.wikipedia.org/wiki/Out_of_memory'
  },
  {
    claves: ['UID'],
    def: 'Número que identifica a cada usuario dentro del sistema; el de root es 0.',
    fuente: 'https://en.wikipedia.org/wiki/User_identifier'
  },
  {
    claves: ['RGB'],
    def: 'Modelo de color que mezcla rojo, verde y azul; así se definen los colores de pantallas y luces del teclado.',
    fuente: 'https://es.wikipedia.org/wiki/RGB'
  }
];
