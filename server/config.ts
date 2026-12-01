import path from 'node:path';
import { IMAGE_PROVIDERS, type ImageProviderId } from '../shared/options';

export type CookieSecureMode = 'auto' | 'always' | 'never';

export interface AppConfig {
  env: 'development' | 'production' | 'test';
  port: number;
  host: string;
  /** Pasta com o banco SQLite e as imagens privadas. Nunca deve ficar dentro de uma pasta pública. */
  dataDir: string;
  /** Token exigido para criar a conta do proprietário pela interface web (primeiro acesso). */
  ownerSetupToken: string | null;
  sessionTtlDays: number;
  cookieSecure: CookieSecureMode;
  /** Confiar em X-Forwarded-For / X-Forwarded-Proto (ative apenas atrás de um proxy reverso seu). */
  trustProxy: boolean;
  maxUploadBytes: number;
  /** Pasta do frontend compilado (servido pelo backend em produção). null = não servir. */
  clientDistDir: string | null;
  defaultImageProvider: ImageProviderId;
  /** true quando IMAGE_PROVIDER foi definido explicitamente no ambiente. */
  imageProviderExplicit: boolean;
  generationTimeoutMs: number;
  gemini: { apiKey: string | null; model: string; baseUrl: string };
  openai: { apiKey: string | null; model: string; baseUrl: string };
}

function str(v: string | undefined): string | null {
  const t = v?.trim();
  return t ? t : null;
}

function int(v: string | undefined, fallback: number, min: number, max: number): number {
  const n = Number.parseInt(v ?? '', 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function bool(v: string | undefined, fallback: boolean): boolean {
  if (v === undefined || v.trim() === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(v.trim().toLowerCase());
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const nodeEnv = env.NODE_ENV === 'production' ? 'production' : env.NODE_ENV === 'test' ? 'test' : 'development';
  const provider = (str(env.IMAGE_PROVIDER) ?? 'none').toLowerCase();
  const cookieSecure = (str(env.COOKIE_SECURE) ?? 'auto').toLowerCase();

  const setupToken = str(env.OWNER_SETUP_TOKEN);
  if (setupToken && setupToken.length < 16) {
    throw new Error('OWNER_SETUP_TOKEN deve ter pelo menos 16 caracteres. Gere um com: node -e "console.log(require(\'crypto\').randomBytes(24).toString(\'base64url\'))"');
  }

  return {
    env: nodeEnv,
    port: int(env.PORT, 8787, 1, 65535),
    host: str(env.HOST) ?? '127.0.0.1',
    dataDir: path.resolve(str(env.DATA_DIR) ?? './data'),
    ownerSetupToken: setupToken,
    sessionTtlDays: int(env.SESSION_TTL_DAYS, 30, 1, 365),
    cookieSecure: (['auto', 'always', 'never'] as const).includes(cookieSecure as CookieSecureMode)
      ? (cookieSecure as CookieSecureMode)
      : 'auto',
    trustProxy: bool(env.TRUST_PROXY, false),
    maxUploadBytes: int(env.MAX_UPLOAD_MB, 10, 1, 50) * 1024 * 1024,
    clientDistDir: str(env.CLIENT_DIST_DIR) ? path.resolve(env.CLIENT_DIST_DIR!) : null,
    defaultImageProvider: (IMAGE_PROVIDERS as readonly string[]).includes(provider)
      ? (provider as ImageProviderId)
      : 'none',
    imageProviderExplicit: Boolean(str(env.IMAGE_PROVIDER)),
    generationTimeoutMs: int(env.GENERATION_TIMEOUT_MS, 120_000, 5_000, 600_000),
    gemini: {
      apiKey: str(env.GEMINI_API_KEY),
      model: str(env.GEMINI_IMAGE_MODEL) ?? 'gemini-2.5-flash-image',
      baseUrl: str(env.GEMINI_BASE_URL) ?? 'https://generativelanguage.googleapis.com/v1beta',
    },
    openai: {
      apiKey: str(env.OPENAI_API_KEY),
      model: str(env.OPENAI_IMAGE_MODEL) ?? 'gpt-image-1',
      baseUrl: str(env.OPENAI_BASE_URL) ?? 'https://api.openai.com/v1',
    },
  };
}
