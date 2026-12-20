import { hasConsent } from './consent';

/** Clave de sessionStorage con el origen de la visita (solo con consentimiento de analítica). */
export const ATTRIBUTION_STORAGE_KEY = 'attribution_v1';

const MAX_LENGTH = 60;

function clean(value: string | null | undefined): string {
  return (value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._\-/ ]/g, '')
    .slice(0, MAX_LENGTH);
}

/**
 * Resume el origen de una visita en una cadena corta:
 * `utm_source/utm_medium[/utm_campaign]`, el dominio del referente externo o `direct`.
 */
export function attributionFrom(search: string, referrer: string, ownHost: string): string {
  const params = new URLSearchParams(search);
  const source = clean(params.get('utm_source'));
  if (source) {
    const parts = [source, clean(params.get('utm_medium')) || 'none'];
    const campaign = clean(params.get('utm_campaign'));
    if (campaign) parts.push(campaign);
    return parts.join('/').slice(0, MAX_LENGTH);
  }
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, '');
    if (host && host !== ownHost.replace(/^www\./, '')) return clean(host) || 'direct';
  } catch {
    // Sin referente válido.
  }
  return 'direct';
}

function storage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null;
  } catch {
    return null;
  }
}

/**
 * Origen de la visita (primer toque de la sesión). Solo se guarda en sessionStorage
 * si hay consentimiento de analítica; sin él se calcula sobre la página actual y no
 * se guarda nada.
 */
export function currentAttribution(): string {
  if (typeof window === 'undefined') return 'direct';
  const live = attributionFrom(window.location.search, document.referrer, window.location.hostname);
  if (!hasConsent('analytics')) return live;
  const store = storage();
  if (!store) return live;
  try {
    const saved = store.getItem(ATTRIBUTION_STORAGE_KEY);
    if (saved) return saved;
    store.setItem(ATTRIBUTION_STORAGE_KEY, live);
  } catch {
    // Almacenamiento no disponible: se usa el valor en vivo.
  }
  return live;
}
