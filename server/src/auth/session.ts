import { createHash, randomBytes } from 'node:crypto';
import type { Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { getConnInfo } from '@hono/node-server/conninfo';
import type { Deps } from '../context';

const TOUCH_INTERVAL_MS = 5 * 60 * 1000;

export const cookieName = (secure: boolean) => (secure ? '__Host-nexus_session' : 'nexus_session');
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export function clientIp(c: Context, trustProxy: boolean): string {
  if (trustProxy) {
    const forwarded = c.req.header('x-forwarded-for')?.split(',')[0]?.trim();
    if (forwarded) return forwarded;
  }
  try {
    return getConnInfo(c).remote.address ?? 'unknown';
  } catch {
    return 'unknown';
  }
}

/** Cria uma sessão nova e grava o cookie httpOnly. O token só existe no cookie. */
export function startSession(c: Context, deps: Deps): string {
  const token = randomBytes(32).toString('base64url');
  const id = hashToken(token);
  const now = new Date();
  deps.repos.auth.createSession({
    id,
    created_at: now.toISOString(),
    last_seen_at: now.toISOString(),
    expires_at: new Date(now.getTime() + deps.config.sessionTtlMs).toISOString(),
    user_agent: c.req.header('user-agent')?.slice(0, 300) ?? null,
    ip: clientIp(c, deps.config.trustProxy),
  });
  setCookie(c, cookieName(deps.config.cookieSecure), token, {
    httpOnly: true,
    secure: deps.config.cookieSecure,
    sameSite: 'Strict',
    path: '/',
    maxAge: Math.floor(deps.config.sessionTtlMs / 1000),
  });
  deps.repos.auth.deleteExpiredSessions();
  return id;
}

/** Retorna o id da sessão válida (e renova a expiração), ou null. */
export function readSession(c: Context, deps: Deps): string | null {
  const token = getCookie(c, cookieName(deps.config.cookieSecure));
  if (!token || token.length > 200) return null;
  const id = hashToken(token);
  const session = deps.repos.auth.getSession(id);
  if (!session) return null;
  const now = Date.now();
  if (Date.parse(session.expires_at) <= now) {
    deps.repos.auth.deleteSession(id);
    return null;
  }
  if (now - Date.parse(session.last_seen_at) > TOUCH_INTERVAL_MS) {
    deps.repos.auth.touchSession(id, new Date(now).toISOString(), new Date(now + deps.config.sessionTtlMs).toISOString());
  }
  return id;
}

export function endSession(c: Context, deps: Deps): void {
  const id = readSession(c, deps);
  if (id) deps.repos.auth.deleteSession(id);
  deleteCookie(c, cookieName(deps.config.cookieSecure), { path: '/', secure: deps.config.cookieSecure });
}
