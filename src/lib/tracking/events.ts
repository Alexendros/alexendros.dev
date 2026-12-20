import { track as trackVercel } from '@vercel/analytics';
import { hasConsent } from './consent';
import { currentAttribution } from './attribution';
import { sendUmami } from './umami';

export type FunnelEvent =
  | 'page_view'
  | 'view_servicios'
  | 'cta_click'
  | 'section_view'
  | 'form_start'
  | 'form_step'
  | 'form_submit'
  | 'contact_form_success'
  | 'form_abandon_step'
  | 'contact_click'
  | 'aprende_repaso_completado'
  | 'aprende_selector_resuelto'
  | 'aprende_glosario_busqueda';

type Props = Record<string, string | number | boolean | null | undefined>;

/**
 * Emite un evento del embudo cuando hay consentimiento de analítica: a Umami
 * (si `PUBLIC_UMAMI_WEBSITE_ID` está definido; `page_view` va como visita de
 * página, con UTM y referente) y a Vercel Analytics (solo registra en Vercel).
 * form_submit = intento; contact_form_success = aceptación.
 */
export function track(event: FunnelEvent, props: Props = {}): void {
  if (!hasConsent('analytics')) return;
  sendUmami(event === 'page_view' ? null : event, event === 'page_view' ? {} : props);
  trackVercel(event, props);
}

export type ContactChannel = 'phone' | 'whatsapp' | 'telegram';

/** Clasifica un href de contacto directo (tel:, wa.me, api.whatsapp.com, t.me). */
export function contactChannelFromHref(href: string): ContactChannel | null {
  const value = href.trim().toLowerCase();
  if (value.startsWith('tel:')) return 'phone';
  if (value.startsWith('whatsapp:')) return 'whatsapp';
  if (value.startsWith('tg:')) return 'telegram';
  try {
    const host = new URL(value).hostname;
    if (host === 'wa.me' || host === 'api.whatsapp.com') return 'whatsapp';
    if (host === 't.me' || host === 'telegram.me') return 'telegram';
  } catch {
    return null;
  }
  return null;
}

/** Zona de la página donde está un enlace: la sección con `id`, o cabecera/pie. */
export function ctaLocation(element: Element): string {
  if (element.closest('header')) return 'cabecera';
  if (element.closest('footer')) return 'pie';
  return element.closest('section[id]')?.id ?? 'pagina';
}

/** Emite section_view una vez por sección marcada con `data-track-section`. */
const seenSections = new Set<string>();

function observeSections(): void {
  if (typeof IntersectionObserver === 'undefined') return;
  const seen = seenSections;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const section = (entry.target as HTMLElement).dataset.trackSection ?? '';
        observer.unobserve(entry.target);
        if (!section || seen.has(section)) continue;
        seen.add(section);
        track('section_view', { section, path: window.location.pathname });
      }
    },
    { threshold: 0.4 }
  );
  document.querySelectorAll('[data-track-section]').forEach((node) => observer.observe(node));
}

/**
 * Instala la captura base del embudo: page_view (con origen de la visita),
 * view_servicios, section_view y clicks de CTA con su ubicación. Idempotente.
 */
export function setupFunnelTracking(): void {
  if (typeof window === 'undefined') return;
  const target = window as Window & { __funnelReady?: boolean };
  if (target.__funnelReady) return;
  target.__funnelReady = true;

  const emitPage = () => {
    const path = window.location.pathname;
    track('page_view', { path, source: currentAttribution() });
    if (path.startsWith('/servicios')) track('view_servicios', { path });
  };

  emitPage();
  observeSections();
  document.addEventListener('astro:page-load', () => {
    emitPage();
    observeSections();
  });
  document.addEventListener('click', (event) => {
    const element = event.target as Element | null;
    const anchor = element?.closest?.('a[href]');
    if (!anchor) return;
    const href = anchor.getAttribute('href') ?? '';
    const channel = contactChannelFromHref(href);
    if (channel) {
      track('contact_click', { channel, path: window.location.pathname });
      return;
    }
    const ctaLabel = anchor.getAttribute('data-track-cta')?.trim() ?? '';
    if (ctaLabel) {
      track('cta_click', { label: ctaLabel, location: ctaLocation(anchor) });
      return;
    }
    if (href.startsWith('/contacto')) {
      track('cta_click', {
        label: anchor.textContent?.trim().slice(0, 80) ?? '',
        location: ctaLocation(anchor)
      });
    }
  });
}
