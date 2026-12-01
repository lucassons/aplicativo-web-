import { Hono } from 'hono';
import { changePasswordSchema, loginSchema, setupSchema, type AuthStatus, type SessionInfo } from '@nexus/shared';
import type { AppEnv, Deps } from '../context';
import { getDummyHash, hashPassword, safeEqual, verifyPassword } from '../auth/password';
import { clientIp, endSession, readSession, startSession } from '../auth/session';
import { HttpError } from '../lib/errors';
import { parseOrThrow, readJson } from '../lib/validation';

export function authRoutes(deps: Deps) {
  const r = new Hono<AppEnv>();
  const { repos, config } = deps;

  function status(authenticated: boolean): AuthStatus {
    const owner = repos.auth.getOwner();
    return {
      ownerConfigured: !!owner,
      authenticated: authenticated && !!owner,
      setupEnabled: !owner && !!config.setupToken,
      username: authenticated && owner ? owner.username : null,
    };
  }

  function assertNotBlocked(ip: string) {
    const wait = Math.max(deps.loginLimiter.blockedFor(ip), deps.globalLoginLimiter.blockedFor('global'));
    if (wait > 0) {
      throw new HttpError(
        429,
        'TOO_MANY_ATTEMPTS',
        `Muitas tentativas. Aguarde ${Math.ceil(wait / 60)} minuto(s) e tente novamente.`,
      );
    }
  }

  function registerFailure(ip: string) {
    deps.loginLimiter.fail(ip);
    deps.globalLoginLimiter.fail('global');
  }

  r.get('/status', (c) => c.json(status(!!readSession(c, deps))));

  /** Configuração inicial pelo navegador — só funciona com SETUP_TOKEN definido e sem proprietário. */
  r.post('/setup', async (c) => {
    if (repos.auth.getOwner()) throw new HttpError(409, 'OWNER_EXISTS', 'O proprietário já foi configurado.');
    if (!config.setupToken) {
      throw new HttpError(
        403,
        'SETUP_DISABLED',
        'Configuração pelo navegador desativada. Use "npm run owner:setup" no servidor ou defina SETUP_TOKEN.',
      );
    }
    const ip = clientIp(c, config.trustProxy);
    assertNotBlocked(ip);
    const input = parseOrThrow(setupSchema, await readJson(c.req));
    if (!safeEqual(input.token, config.setupToken)) {
      registerFailure(ip);
      throw new HttpError(401, 'INVALID_SETUP_TOKEN', 'Token de configuração inválido.');
    }
    const created = repos.auth.createOwnerIfMissing(input.username, await hashPassword(input.password));
    if (!created) throw new HttpError(409, 'OWNER_EXISTS', 'O proprietário já foi configurado.');
    deps.loginLimiter.reset(ip);
    startSession(c, deps);
    return c.json(status(true), 201);
  });

  r.post('/login', async (c) => {
    const ip = clientIp(c, config.trustProxy);
    assertNotBlocked(ip);
    const input = parseOrThrow(loginSchema, await readJson(c.req));
    const owner = repos.auth.getOwner();
    if (!owner) {
      throw new HttpError(409, 'OWNER_NOT_CONFIGURED', 'Nenhum proprietário configurado ainda.');
    }
    const userOk = safeEqual(input.username, owner.username);
    // Sempre verificamos uma senha para que o tempo de resposta não revele se o usuário existe.
    const passOk = await verifyPassword(input.password, userOk ? owner.password_hash : await getDummyHash());
    if (!userOk || !passOk) {
      registerFailure(ip);
      throw new HttpError(401, 'INVALID_CREDENTIALS', 'Usuário ou senha incorretos.');
    }
    deps.loginLimiter.reset(ip);
    startSession(c, deps);
    return c.json(status(true));
  });

  r.post('/logout', (c) => {
    endSession(c, deps);
    return c.json(status(false));
  });

  // --- Rotas abaixo exigem sessão (o middleware global de autenticação garante isso) ---

  r.post('/change-password', async (c) => {
    const input = parseOrThrow(changePasswordSchema, await readJson(c.req));
    const owner = repos.auth.getOwner();
    if (!owner) throw new HttpError(409, 'OWNER_NOT_CONFIGURED', 'Nenhum proprietário configurado.');
    const ip = clientIp(c, config.trustProxy);
    assertNotBlocked(ip);
    if (!(await verifyPassword(input.currentPassword, owner.password_hash))) {
      registerFailure(ip);
      throw new HttpError(400, 'INVALID_PASSWORD', 'A senha atual está incorreta.', [
        { path: 'currentPassword', message: 'Senha atual incorreta.' },
      ]);
    }
    repos.auth.updatePassword(await hashPassword(input.newPassword));
    const revoked = repos.auth.deleteOtherSessions(c.get('sessionId'));
    return c.json({ ok: true, revokedSessions: revoked });
  });

  r.get('/sessions', (c) => {
    const current = c.get('sessionId');
    const sessions: SessionInfo[] = repos.auth.listSessions().map((s) => ({
      id: s.id.slice(0, 12),
      current: s.id === current,
      createdAt: s.created_at,
      lastSeenAt: s.last_seen_at,
      expiresAt: s.expires_at,
      userAgent: s.user_agent,
    }));
    return c.json(sessions);
  });

  r.post('/sessions/revoke-others', (c) => {
    const revoked = repos.auth.deleteOtherSessions(c.get('sessionId'));
    return c.json({ ok: true, revokedSessions: revoked });
  });

  return r;
}
