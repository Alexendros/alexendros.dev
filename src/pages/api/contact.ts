import type { APIRoute } from 'astro';
import nodemailer from 'nodemailer';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import {
  buildContactEmailHtml,
  CONTACT_RATE_LIMIT_PER_MINUTE,
  deployPlatform,
  handleContactPost,
  methodNotAllowed,
  type ContactDeps,
  type ContactMailPayload
} from '../../lib/contactHandler';
import { createRedisContactIdempotencyStore } from '../../lib/contactIdempotency';
import { smtpTransportOptions } from '../../lib/smtpConfig';
import {
  amplifyBackendUrl,
  amplifyRpc,
  createAmplifyContactIdempotencyStore,
  createAmplifyRateLimiter,
  type RpcCaller
} from '../../lib/amplifyStore';

export const prerender = false;

/** From y To: buzón Proton autenticado (SMTP); no usar noreply@. */
const MAIL_FROM = 'operaciones@alexendros.dev';
const MAIL_TO = 'operaciones@alexendros.dev';

let cachedRatelimit: Ratelimit | null = null;
let cachedRedis: Redis | null = null;

function getContactRedis(): Redis {
  if (cachedRedis) return cachedRedis;
  const url = process.env.UPSTASH_REDIS_REST_URL ?? import.meta.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? import.meta.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('redis_misconfigured');
  cachedRedis = new Redis({ url, token });
  return cachedRedis;
}

function getContactRatelimit(): Ratelimit {
  if (cachedRatelimit) return cachedRatelimit;
  const url = process.env.UPSTASH_REDIS_REST_URL ?? import.meta.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? import.meta.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error('redis_misconfigured');
  cachedRatelimit = new Ratelimit({
    redis: new Redis({ url, token }),
    limiter: Ratelimit.slidingWindow(CONTACT_RATE_LIMIT_PER_MINUTE, '1 m'),
    prefix: 'alexendros:contact'
  });
  return cachedRatelimit;
}

function smtpEnv() {
  return {
    SMTP_HOST: process.env.SMTP_HOST ?? import.meta.env.SMTP_HOST,
    SMTP_PORT: process.env.SMTP_PORT ?? import.meta.env.SMTP_PORT,
    SMTP_USER: process.env.SMTP_USER ?? import.meta.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS ?? import.meta.env.SMTP_PASS
  };
}

/** Vercel: Upstash (decisión 0035). */
function createVercelDeps(): ContactDeps {
  return {
    getEnv: () => ({
      ...smtpEnv(),
      UPSTASH_REDIS_REST_URL:
        process.env.UPSTASH_REDIS_REST_URL ?? import.meta.env.UPSTASH_REDIS_REST_URL,
      UPSTASH_REDIS_REST_TOKEN:
        process.env.UPSTASH_REDIS_REST_TOKEN ?? import.meta.env.UPSTASH_REDIS_REST_TOKEN
    }),
    rateLimit: async (ip) => {
      const result = await getContactRatelimit().limit(ip);
      return { success: result.success, reset: result.reset, reason: result.reason };
    },
    idempotencyStore: createRedisContactIdempotencyStore({
      get: async (key) => getContactRedis().get(key),
      eval: (script, keys, args) => getContactRedis().eval<string[], number>(script, keys, args),
      set: async (key, value, opts) => {
        const redis = getContactRedis();
        if (opts.nx) {
          return redis.set(key, value, { nx: true, ex: opts.ex });
        }
        return redis.set(key, value, { ex: opts.ex });
      }
    }),
    sendMail: async (payload) => sendContactMail(payload)
  };
}

/** Amplify: base Postgres del backend (decisión 0052). */
function createAmplifyDeps(): ContactDeps {
  const rpc: RpcCaller = async (fn, args) => {
    const caller = await amplifyRpc();
    if (!caller) throw new Error('amplify_backend_misconfigured');
    return caller(fn, args);
  };
  return {
    getEnv: () => ({ ...smtpEnv(), AMPLIFY_BACKEND_URL: amplifyBackendUrl() }),
    rateLimit: createAmplifyRateLimiter(rpc, {
      bucket: 'contact',
      limit: CONTACT_RATE_LIMIT_PER_MINUTE,
      windowSeconds: 60
    }),
    idempotencyStore: createAmplifyContactIdempotencyStore(rpc),
    sendMail: async (payload) => sendContactMail(payload)
  };
}

function createProductionDeps(): ContactDeps {
  return deployPlatform() === 'amplify' ? createAmplifyDeps() : createVercelDeps();
}

async function sendContactMail({
  name,
  email,
  subject,
  message,
  replyTo,
  smtp
}: ContactMailPayload): Promise<void> {
  const { html, text, mailSubject } = buildContactEmailHtml({
    name,
    email,
    subject,
    message
  });
  const transporter = nodemailer.createTransport(smtpTransportOptions(smtp));
  await transporter.sendMail({
    from: MAIL_FROM,
    to: MAIL_TO,
    ...(replyTo ? { replyTo } : {}),
    subject: mailSubject,
    html,
    text
  });
}

export const POST: APIRoute = async ({ request }) =>
  handleContactPost(request, createProductionDeps());

/** Métodos distintos de POST → 405 Allow: POST */
export const ALL: APIRoute = async () => methodNotAllowed();
