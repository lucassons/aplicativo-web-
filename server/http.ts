import type { Context } from 'hono';
import { getConnInfo } from '@hono/node-server/conninfo';
import type { z } from 'zod';
import type { AppContext } from './context';
import { AppError, validationError } from './lib/errors';
import type { AuthenticatedUser } from './services/auth';

export type AppEnv = { Variables: { user: AuthenticatedUser } };

export const SESSION_COOKIE = 'nexus_session';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Valida dados com zod e lança erro 400 padronizado. */
export function parse<S extends z.ZodType>(schema: S, data: unknown): z.infer<S> {
  const result = schema.safeParse(data);
  if (!result.success) throw validationError(result.error);
  return result.data;
}

/**
 * Valida uma atualização parcial (PATCH) e devolve SOMENTE os campos enviados.
 * Necessário porque o zod 4 aplica valores padrão mesmo em schemas `.partial()`,
 * o que apagaria campos que o usuário não enviou.
 */
export function parsePatch<S extends z.ZodType>(schema: S, data: unknown): Partial<z.infer<S>> {
  const parsed = parse(schema, data) as Record<string, unknown>;
  const sent = data && typeof data === 'object' ? new Set(Object.keys(data)) : new Set<string>();
  return Object.fromEntries(Object.entries(parsed).filter(([k]) => sent.has(k))) as Partial<z.infer<S>>;
}

export async function readJson(c: Context): Promise<unknown> {
  try {
    return await c.req.json();
  } catch {
    throw new AppError(400, 'INVALID_JSON', 'Corpo da requisição inválido (JSON esperado).');
  }
}

/** Lê e valida o parâmetro :id da rota (UUID). */
export function idParam(c: Context, name = 'id'): string {
  const value = c.req.param(name);
  if (!value || !UUID_RE.test(value)) throw new AppError(404, 'NOT_FOUND', 'Registro não encontrado.');
  return value;
}

export function optionalId(value: string | undefined): string | undefined {
  return value && UUID_RE.test(value) ? value : undefined;
}

export function clientIp(c: Context, ctx: AppContext): string {
  if (ctx.config.trustProxy) {
    const forwarded = c.req.header('x-forwarded-for')?.split(',')[0]?.trim();
    if (forwarded) return forwarded;
  }
  try {
    return getConnInfo(c).remote.address ?? 'unknown';
  } catch {
    return 'unknown';
  }
}

export function isSecureRequest(c: Context, ctx: AppContext): boolean {
  if (ctx.config.cookieSecure === 'always') return true;
  if (ctx.config.cookieSecure === 'never') return false;
  if (ctx.config.trustProxy && c.req.header('x-forwarded-proto') === 'https') return true;
  return new URL(c.req.url).protocol === 'https:';
}
