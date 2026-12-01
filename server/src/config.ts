import path from 'node:path';
import { z } from 'zod';

/** Raiz do repositório (funciona tanto em src/ com tsx quanto em dist/ empacotado). */
export const ROOT_DIR = path.resolve(import.meta.dirname, '..', '..');

/**
 * Carrega o arquivo .env da raiz do projeto, se existir.
 * Variáveis já definidas no ambiente têm prioridade.
 */
export function loadDotEnv(file = path.join(ROOT_DIR, '.env')): void {
  try {
    process.loadEnvFile(file);
  } catch {
    // Arquivo ausente: tudo bem, usamos apenas as variáveis do ambiente.
  }
}

const emptyToUndefined = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v);
const optionalString = z.preprocess(emptyToUndefined, z.string().trim().optional());
const bool = (fallback: boolean) =>
  z.preprocess((v) => {
    const value = emptyToUndefined(v);
    if (value === undefined) return fallback;
    return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
  }, z.boolean());

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  HOST: z.preprocess(emptyToUndefined, z.string().default('127.0.0.1')),
  PORT: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(65535).default(8787)),
  DATA_DIR: optionalString,
  /** Origens adicionais aceitas em requisições que alteram dados (separadas por vírgula). */
  APP_ORIGINS: optionalString,
  TRUST_PROXY: bool(false),
  COOKIE_SECURE: z.preprocess(emptyToUndefined, z.enum(['auto', 'true', 'false']).default('auto')),
  SESSION_TTL_DAYS: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(365).default(30)),
  SETUP_TOKEN: optionalString,
  MAX_UPLOAD_MB: z.preprocess(emptyToUndefined, z.coerce.number().min(1).max(50).default(10)),

  IMAGE_PROVIDER: z.preprocess(emptyToUndefined, z.enum(['gemini', 'openai', 'none']).optional()),
  IMAGE_GENERATION_TIMEOUT_MS: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(10_000).max(600_000).default(180_000),
  ),
  GEMINI_API_KEY: optionalString,
  GEMINI_IMAGE_MODEL: optionalString,
  OPENAI_API_KEY: optionalString,
  OPENAI_IMAGE_MODEL: optionalString,
  OPENAI_IMAGE_QUALITY: z.preprocess(emptyToUndefined, z.enum(['low', 'medium', 'high', 'auto']).default('auto')),
});

export interface AppConfig {
  env: 'development' | 'production' | 'test';
  host: string;
  port: number;
  dataDir: string;
  dbFile: string;
  imagesDir: string;
  clientDistDir: string;
  allowedOrigins: string[];
  trustProxy: boolean;
  cookieSecure: boolean;
  sessionTtlMs: number;
  setupToken: string | null;
  maxUploadBytes: number;
  imageProvider: 'gemini' | 'openai' | 'none' | null;
  generationTimeoutMs: number;
  gemini: { apiKey: string | null; model: string | null };
  openai: { apiKey: string | null; model: string | null; quality: 'low' | 'medium' | 'high' | 'auto' };
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Variáveis de ambiente inválidas:\n${problems}`);
  }
  const e = parsed.data;
  const dataDir = path.resolve(ROOT_DIR, e.DATA_DIR ?? 'data');

  if (e.SETUP_TOKEN && e.SETUP_TOKEN.length < 16) {
    throw new Error('SETUP_TOKEN precisa ter pelo menos 16 caracteres (gere com: openssl rand -hex 24).');
  }

  return {
    env: e.NODE_ENV,
    host: e.HOST,
    port: e.PORT,
    dataDir,
    dbFile: path.join(dataDir, 'nexus.db'),
    imagesDir: path.join(dataDir, 'images'),
    clientDistDir: path.join(ROOT_DIR, 'client', 'dist'),
    allowedOrigins: (e.APP_ORIGINS ?? '')
      .split(',')
      .map((o) => o.trim().replace(/\/+$/, ''))
      .filter(Boolean),
    trustProxy: e.TRUST_PROXY,
    cookieSecure: e.COOKIE_SECURE === 'auto' ? e.NODE_ENV === 'production' : e.COOKIE_SECURE === 'true',
    sessionTtlMs: e.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
    setupToken: e.SETUP_TOKEN ?? null,
    maxUploadBytes: Math.round(e.MAX_UPLOAD_MB * 1024 * 1024),
    imageProvider: e.IMAGE_PROVIDER ?? null,
    generationTimeoutMs: e.IMAGE_GENERATION_TIMEOUT_MS,
    gemini: { apiKey: e.GEMINI_API_KEY ?? null, model: e.GEMINI_IMAGE_MODEL ?? null },
    openai: { apiKey: e.OPENAI_API_KEY ?? null, model: e.OPENAI_IMAGE_MODEL ?? null, quality: e.OPENAI_IMAGE_QUALITY },
  };
}
