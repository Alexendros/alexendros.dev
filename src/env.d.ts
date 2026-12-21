/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly SMTP_HOST?: string;
  readonly SMTP_PORT?: string;
  readonly SMTP_USER?: string;
  readonly SMTP_PASS?: string;
  readonly UPSTASH_REDIS_REST_URL?: string;
  readonly UPSTASH_REDIS_REST_TOKEN?: string;
  /** Inyectada por Amplify en el build y la ejecución (decisión 0052). */
  readonly AMPLIFY_BACKEND_URL?: string;
  readonly PUBLIC_COOKIE_CONSENT_VERSION?: string;
  readonly PUBLIC_UMAMI_WEBSITE_ID?: string;
  readonly VERCEL_GIT_COMMIT_SHA?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** Inyectado por vite.define en astro.config.mjs: true solo en builds de Vercel. */
declare const __IS_VERCEL__: boolean;

/** Inyectado por vite.define en astro.config.mjs: 'vercel' o 'amplify'. */
declare const __DEPLOY_TARGET__: 'vercel' | 'amplify';
