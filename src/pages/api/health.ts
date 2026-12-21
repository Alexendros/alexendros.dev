// Comprobación de vida del almacén. En Amplify toca la base del backend: el plan
// Basic pausa un backend que lleva 7 días sin uso, y una petición no lo reanuda
// (decisión 0052). El flujo `amplify-keepalive.yml` la llama a diario.
import type { APIRoute } from 'astro';
import { deployPlatform } from '../../lib/contactHandler';
import { amplifyRpc } from '../../lib/amplifyStore';

export const prerender = false;

const NO_STORE = { 'Cache-Control': 'no-store' } as const;

export const GET: APIRoute = async () => {
  if (deployPlatform() !== 'amplify') return new Response(null, { status: 204, headers: NO_STORE });
  try {
    const rpc = await amplifyRpc();
    if (!rpc) throw new Error('amplify_backend_misconfigured');
    const { error } = await rpc('store_health', {});
    if (error) throw new Error('amplify_store_error');
    return new Response(null, { status: 204, headers: NO_STORE });
  } catch {
    console.error(JSON.stringify({ event: 'store_health_failed', ok: false }));
    return new Response(null, { status: 503, headers: NO_STORE });
  }
};
