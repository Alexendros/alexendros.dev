import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ContactDeps } from './contactHandler';
import type { CspReportDeps } from './cspReportHandler';

/** Composición de las rutas de API: qué almacén y qué transporte usa cada plataforma. */

const h = vi.hoisted(() => ({
  sendMail: vi.fn(async (_mail: unknown): Promise<unknown> => ({})),
  createTransport: vi.fn(),
  limit: vi.fn(async () => ({ success: true, reset: 123, reason: undefined })),
  redis: {
    get: vi.fn(async () => null),
    set: vi.fn(async () => 'OK'),
    eval: vi.fn(async () => 1)
  },
  redisCtor: vi.fn(),
  ratelimitCtor: vi.fn(),
  rpc: vi.fn(async (_fn: string, _args: unknown): Promise<{ data: unknown; error: unknown }> => ({
    data: true,
    error: null
  })),
  amplifyRpc: vi.fn(),
  handleContactPost: vi.fn(
    async (_req: Request, _deps: unknown) => new Response('ok', { status: 200 })
  ),
  handleCspReportPost: vi.fn(
    async (_req: Request, _log: unknown, _deps: unknown) => new Response(null, { status: 204 })
  )
}));

vi.mock('nodemailer', () => ({
  default: {
    createTransport: h.createTransport.mockImplementation(() => ({ sendMail: h.sendMail }))
  }
}));
vi.mock('@upstash/redis', () => ({
  Redis: class {
    get = h.redis.get;
    set = h.redis.set;
    eval = h.redis.eval;
    constructor(opts: unknown) {
      h.redisCtor(opts);
    }
  }
}));
vi.mock('@upstash/ratelimit', () => ({
  Ratelimit: Object.assign(
    class {
      limit = h.limit;
      constructor(opts: unknown) {
        h.ratelimitCtor(opts);
      }
    },
    { slidingWindow: vi.fn(() => 'ventana') }
  )
}));
vi.mock('./amplifyStore', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./amplifyStore')>()),
  amplifyRpc: h.amplifyRpc
}));
vi.mock('./contactHandler', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./contactHandler')>()),
  handleContactPost: h.handleContactPost
}));
vi.mock('./cspReportHandler', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./cspReportHandler')>()),
  handleCspReportPost: h.handleCspReportPost
}));

const SMTP = {
  SMTP_HOST: 'smtp.test',
  SMTP_PORT: '587',
  SMTP_USER: 'operaciones@alexendros.dev',
  SMTP_PASS: 'secreto'
};

async function route<T>(path: string): Promise<T> {
  vi.resetModules();
  return (await import(path)) as T;
}

const ctx = (request: Request) => ({ request }) as never;

function lastContactDeps(): ContactDeps {
  return h.handleContactPost.mock.calls.at(-1)![1] as ContactDeps;
}

function lastCspDeps(): CspReportDeps {
  return h.handleCspReportPost.mock.calls.at(-1)![2] as CspReportDeps;
}

beforeEach(() => {
  vi.clearAllMocks();
  h.amplifyRpc.mockResolvedValue(h.rpc);
  for (const [k, v] of Object.entries(SMTP)) vi.stubEnv(k, v);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('/api/contact', () => {
  type ContactRoute = typeof import('../pages/api/contact');

  it('cualquier método que no sea POST responde 405 con Allow: POST', async () => {
    const { ALL } = await route<ContactRoute>('../pages/api/contact');
    const res = await ALL(ctx(new Request('https://x.test/api/contact')));
    expect(res.status).toBe(405);
    expect(res.headers.get('Allow')).toBe('POST');
  });

  it('en Vercel usa Upstash para el límite y la idempotencia', async () => {
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://redis.test');
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'tok');
    const { POST } = await route<ContactRoute>('../pages/api/contact');
    await POST(ctx(new Request('https://x.test/api/contact', { method: 'POST' })));
    const deps = lastContactDeps();
    expect(deps.getEnv()).toMatchObject({ ...SMTP, UPSTASH_REDIS_REST_URL: 'https://redis.test' });
    await expect(deps.rateLimit('1.2.3.4')).resolves.toEqual({
      success: true,
      reset: 123,
      reason: undefined
    });
    expect(h.limit).toHaveBeenCalledWith('1.2.3.4');
    await deps.rateLimit('1.2.3.4');
    expect(h.ratelimitCtor).toHaveBeenCalledTimes(1);
    expect(h.ratelimitCtor.mock.calls[0]![0]).toMatchObject({ prefix: 'alexendros:contact' });

    const store = deps.idempotencyStore!;
    await store.get('k');
    expect(h.redis.get).toHaveBeenCalledWith('k');
    await store.tryCreate('k', { status: 'processing' } as never, 30);
    expect(h.redis.set).toHaveBeenCalledWith('k', expect.any(String), { nx: true, ex: 30 });
    expect(h.amplifyRpc).not.toHaveBeenCalled();
  });

  it('en Vercel sin credenciales de Redis el límite falla cerrado', async () => {
    vi.stubEnv('UPSTASH_REDIS_REST_URL', '');
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '');
    const { POST } = await route<ContactRoute>('../pages/api/contact');
    await POST(ctx(new Request('https://x.test/api/contact', { method: 'POST' })));
    await expect(lastContactDeps().rateLimit('1.2.3.4')).rejects.toThrow('redis_misconfigured');
  });

  it('en Amplify usa la base del backend y no toca Upstash', async () => {
    vi.stubGlobal('__DEPLOY_TARGET__', 'amplify');
    vi.stubEnv('AMPLIFY_BACKEND_URL', 'https://backend.test');
    const { POST } = await route<ContactRoute>('../pages/api/contact');
    await POST(ctx(new Request('https://x.test/api/contact', { method: 'POST' })));
    const deps = lastContactDeps();
    expect(deps.getEnv()).toMatchObject({ AMPLIFY_BACKEND_URL: 'https://backend.test' });
    h.rpc.mockResolvedValueOnce({ data: { success: true, reset: 9 }, error: null });
    await expect(deps.rateLimit('1.2.3.4')).resolves.toEqual({ success: true, reset: 9 });
    expect(h.rpc).toHaveBeenCalledWith(
      'rate_limit_hit',
      expect.objectContaining({ p_bucket: 'contact', p_window_seconds: 60 })
    );
    expect(h.redisCtor).not.toHaveBeenCalled();
  });

  it('en Amplify sin backend configurado, el límite lanza (el handler responde 503)', async () => {
    vi.stubGlobal('__DEPLOY_TARGET__', 'amplify');
    h.amplifyRpc.mockResolvedValue(null);
    const { POST } = await route<ContactRoute>('../pages/api/contact');
    await POST(ctx(new Request('https://x.test/api/contact', { method: 'POST' })));
    await expect(lastContactDeps().rateLimit('1.2.3.4')).rejects.toThrow(
      'amplify_backend_misconfigured'
    );
  });

  it('envía el correo al buzón propio con Reply-To del interesado', async () => {
    const { POST } = await route<ContactRoute>('../pages/api/contact');
    await POST(ctx(new Request('https://x.test/api/contact', { method: 'POST' })));
    await lastContactDeps().sendMail({
      name: 'Ana',
      email: 'ana@example.com',
      subject: 'Propuesta',
      message: 'Hola',
      replyTo: 'ana@example.com',
      smtp: { host: 'smtp.test', port: 587, user: 'u', pass: 'p' }
    } as never);
    expect(h.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        from: 'operaciones@alexendros.dev',
        to: 'operaciones@alexendros.dev',
        replyTo: 'ana@example.com'
      })
    );
    const sent = h.sendMail.mock.calls[0]![0] as { subject: string; html: string; text: string };
    expect(sent.html).toContain('Ana');
    expect(sent.text).toContain('Hola');
  });
});

describe('/api/csp-report', () => {
  type CspRoute = typeof import('../pages/api/csp-report');
  const req = () => new Request('https://x.test/api/csp-report', { method: 'POST' });

  it('en Vercel con Redis activa límite y contadores', async () => {
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://redis.test');
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'tok');
    const { POST } = await route<CspRoute>('../pages/api/csp-report');
    const res = await POST(ctx(req()));
    expect(res.status).toBe(204);
    const deps = lastCspDeps();
    expect(deps.rateLimit).toBeTypeOf('function');
    expect(deps.signals?.store).toBeDefined();
    await deps.rateLimit!('1.2.3.4');
    expect(h.ratelimitCtor.mock.calls[0]![0]).toMatchObject({ prefix: 'alexendros:csp-report' });
  });

  it('en Vercel sin Redis sigue recogiendo, sin límite ni contadores', async () => {
    vi.stubEnv('UPSTASH_REDIS_REST_URL', '');
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', '');
    const { POST } = await route<CspRoute>('../pages/api/csp-report');
    await POST(ctx(req()));
    expect(lastCspDeps()).toMatchObject({ rateLimit: undefined, signals: undefined });
  });

  it('en Amplify usa la base; si el backend falla, recoge sin contadores', async () => {
    vi.stubGlobal('__DEPLOY_TARGET__', 'amplify');
    const { POST } = await route<CspRoute>('../pages/api/csp-report');
    await POST(ctx(req()));
    expect(lastCspDeps().signals?.store).toBeDefined();
    h.amplifyRpc.mockRejectedValueOnce(new Error('caído'));
    await POST(ctx(req()));
    expect(lastCspDeps()).toMatchObject({ rateLimit: undefined, signals: undefined });
  });

  it('la alerta por umbral se envía por SMTP y se omite sin SMTP', async () => {
    vi.stubEnv('UPSTASH_REDIS_REST_URL', 'https://redis.test');
    vi.stubEnv('UPSTASH_REDIS_REST_TOKEN', 'tok');
    const { POST } = await route<CspRoute>('../pages/api/csp-report');
    await POST(ctx(req()));
    const alert = {
      disposition: 'enforce',
      directive: 'script-src',
      origin: 'https://x',
      count: 25
    };
    await lastCspDeps().signals!.sendAlert(alert as never);
    expect(h.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'operaciones@alexendros.dev',
        subject: expect.stringContaining('script-src')
      })
    );
    h.sendMail.mockClear();
    vi.stubEnv('SMTP_HOST', '');
    await lastCspDeps().signals!.sendAlert(alert as never);
    expect(h.sendMail).not.toHaveBeenCalled();
  });
});

describe('/api/health', () => {
  type HealthRoute = typeof import('../pages/api/health');

  it('fuera de Amplify responde 204 sin tocar el backend', async () => {
    const { GET } = await route<HealthRoute>('../pages/api/health');
    const res = await GET(ctx(new Request('https://x.test/api/health')));
    expect(res.status).toBe(204);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(h.amplifyRpc).not.toHaveBeenCalled();
  });

  it('en Amplify consulta store_health: 204 si responde, 503 si falla', async () => {
    vi.stubGlobal('__DEPLOY_TARGET__', 'amplify');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { GET } = await route<HealthRoute>('../pages/api/health');
    expect((await GET(ctx(new Request('https://x.test')))).status).toBe(204);
    expect(h.rpc).toHaveBeenCalledWith('store_health', {});
    h.rpc.mockResolvedValueOnce({ data: null, error: { code: 'X' } });
    expect((await GET(ctx(new Request('https://x.test')))).status).toBe(503);
    h.amplifyRpc.mockResolvedValueOnce(null);
    expect((await GET(ctx(new Request('https://x.test')))).status).toBe(503);
  });
});
