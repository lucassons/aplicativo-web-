import type { MiddlewareHandler } from 'hono';
import { getCookie } from 'hono/cookie';
import type { AppContext } from './context';
import { SESSION_COOKIE, type AppEnv } from './http';
import { AppError } from './lib/errors';

/** Exige sessão válida do proprietário. */
export function requireAuth(ctx: AppContext): MiddlewareHandler<AppEnv> {
  return async (c, next) => {
    const user = ctx.auth.authenticate(getCookie(c, SESSION_COOKIE));
    if (!user) throw new AppError(401, 'UNAUTHENTICATED', 'Sessão expirada ou inválida. Entre novamente.');
    c.set('user', user);
    await next();
  };
}

/**
 * Proteção CSRF para métodos que alteram dados:
 *  1. exige o cabeçalho X-Nexus-Request (formulários de outros sites não conseguem enviá-lo
 *     sem um preflight CORS, que este servidor não autoriza);
 *  2. se o navegador enviar Origin, ele precisa ser o mesmo host.
 * Somado ao cookie SameSite=Strict.
 */
export function csrfGuard(): MiddlewareHandler {
  return async (c, next) => {
    const method = c.req.method;
    if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
      if (c.req.header('x-nexus-request') !== '1') {
        throw new AppError(403, 'CSRF_REJECTED', 'Requisição bloqueada (cabeçalho de segurança ausente).');
      }
      const origin = c.req.header('origin');
      if (origin) {
        const host = c.req.header('x-forwarded-host') ?? c.req.header('host');
        let originHost = '';
        try {
          originHost = new URL(origin).host;
        } catch {
          /* origin inválido */
        }
        if (!host || originHost !== host) {
          throw new AppError(403, 'CSRF_REJECTED', 'Requisição bloqueada (origem diferente).');
        }
      }
    }
    await next();
  };
}

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

/** Cabeçalhos de segurança aplicados a todas as respostas. */
export function securityHeaders(): MiddlewareHandler {
  return async (c, next) => {
    await next();
    c.header('Content-Security-Policy', CSP);
    c.header('X-Content-Type-Options', 'nosniff');
    c.header('X-Frame-Options', 'DENY');
    c.header('Referrer-Policy', 'no-referrer');
    c.header('Cross-Origin-Opener-Policy', 'same-origin');
    c.header('Cross-Origin-Resource-Policy', 'same-origin');
    c.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    c.header('X-Robots-Tag', 'noindex, nofollow, noarchive');
    if (new URL(c.req.url).protocol === 'https:') {
      c.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
  };
}
