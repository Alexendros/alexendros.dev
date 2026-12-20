export const site = {
  name: 'Alexendros',
  url: 'https://alexendros.dev',
  titleDefault: 'Alexendros — Tecnologías y servicios para negocios',
  descriptionDefault:
    'Auditoría, diseño y construcción de páginas web, tiendas y herramientas para negocios locales y equipos. Desde Valencia y en remoto, con alcance por escrito.',
  locale: 'es',
  ogLocale: 'es_ES',
  nav: [
    { label: 'Servicios', href: '/servicios/' },
    { label: 'Referencias', href: '/referencias/' },
    { label: 'Metodología', href: '/metodologia/' }
  ],
  footerNav: [
    { label: 'Aviso legal', href: '/identidad/' },
    { label: 'Privacidad', href: '/privacidad/' },
    { label: 'Cookies', href: '/cookies/' },
    { label: 'Accesibilidad', href: '/accesibilidad/' }
  ],
  footerExtraNav: [
    { label: 'Experiencia', href: '/experiencia/' },
    { label: 'Contacto', href: '/contacto/?motivo=propuestaComercial' },
    // Ruta formativa en su propio subdominio (src/aprende, decisión 0045).
    { label: 'Aprende informática', href: 'https://aprende.alexendros.dev/' }
  ],
  social: {
    github: 'https://github.com/alexendros',
    linkedin: 'https://linkedin.com/in/alexendros',
    telegram: 'https://t.me/xAlexendros',
    email: 'mailto:contratacion@alexendros.dev'
  }
} as const;
