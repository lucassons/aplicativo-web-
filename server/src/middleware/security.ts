import type { MiddlewareHandler } from 'hono';
import type { AppEnv, Deps } from '../context';
import { HttpError } from '../lib/errors';
import { readSession } from '../auth/session';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Proteção contra CSRF (defesa em profundidade, além do cookie SameSite=Strict):
 * requisições que alteram dados precisam vir da mesma origem do servidor
 * (ou de uma origem listada em APP_ORIGINS).
 */
export function originGuard(deps: Deps): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    if (SAFE_METHODS.has(c.req.method)) return next();
    const origin = c.req.header('origin');
    const fetchSite = c.req.header('sec-fetch-site');
    if (origin) {
      let originHost: string | null = null;
      try {
        originHost = origin === 'null' ? null : new URL(origin).host;
      } catch {
        originHost = null;
      }
      const host = c.req.header('x-forwarded-host') && deps.config.trustProxy ? c.req.header('x-forwarded-host') : c.req.header('host');
      const allowed = (originHost && originHost === host) || deps.config.allowedOrigins.includes(origin.replace(/\/+$/, ''));
      if (!allowed) throw new HttpError(403, 'ORIGIN_REJECTED', 'Origem da requisição não permitida.');
    } else if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
      throw new HttpError(403, 'ORIGIN_REJECTED', 'Origem da requisição não permitida.');
    }
    return next();
  };
}

/** Exige uma sessão válida do proprietário. */
export function requireAuth(deps: Deps): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const sessionId = readSession(c, deps);
    if (!sessionId) throw new HttpError(401, 'UNAUTHENTICATED', 'Faça login para continuar.');
    c.set('sessionId', sessionId);
    return next();
  };
}

/** Respostas da API nunca devem ser armazenadas em caches compartilhados. */
export const noStore: MiddlewareHandler = async (c, next) => {
  await next();
  if (!c.res.headers.has('cache-control')) c.header('cache-control', 'no-store');
};
