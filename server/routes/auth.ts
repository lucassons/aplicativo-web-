import { Hono, type Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { changePasswordSchema, loginSchema, setupSchema } from '../../shared/schemas';
import type { AuthStatus } from '../../shared/types';
import type { AppContext } from '../context';
import { clientIp, isSecureRequest, parse, readJson, SESSION_COOKIE, type AppEnv } from '../http';
import { requireAuth } from '../middleware';

export function authRoutes(ctx: AppContext) {
  const app = new Hono<AppEnv>();

  const setSession = (c: Context, token: string) =>
    setCookie(c, SESSION_COOKIE, token, {
      httpOnly: true,
      secure: isSecureRequest(c, ctx),
      sameSite: 'Strict',
      path: '/',
      maxAge: Math.floor(ctx.auth.ttlMs / 1000),
    });

  app.get('/status', (c) => {
    const user = ctx.auth.authenticate(getCookie(c, SESSION_COOKIE));
    const body: AuthStatus = {
      authenticated: Boolean(user),
      setupRequired: ctx.auth.setupRequired(),
      setupTokenConfigured: Boolean(ctx.config.ownerSetupToken),
      user: user ? { username: user.username } : null,
    };
    return c.json(body);
  });

  app.post('/setup', async (c) => {
    const input = parse(setupSchema, await readJson(c));
    const { token } = await ctx.auth.setup(input, clientIp(c, ctx), c.req.header('user-agent') ?? '');
    setSession(c, token);
    return c.json({ ok: true }, 201);
  });

  app.post('/login', async (c) => {
    const input = parse(loginSchema, await readJson(c));
    const { token } = await ctx.auth.login(input, clientIp(c, ctx), c.req.header('user-agent') ?? '');
    setSession(c, token);
    return c.json({ ok: true });
  });

  app.post('/logout', (c) => {
    ctx.auth.logout(getCookie(c, SESSION_COOKIE));
    deleteCookie(c, SESSION_COOKIE, { path: '/', secure: isSecureRequest(c, ctx) });
    return c.json({ ok: true });
  });

  app.post('/change-password', requireAuth(ctx), async (c) => {
    const input = parse(changePasswordSchema, await readJson(c));
    await ctx.auth.changePassword(c.get('user'), input.currentPassword, input.newPassword);
    return c.json({ ok: true });
  });

  app.post('/logout-others', requireAuth(ctx), (c) => {
    const removed = ctx.auth.logoutOthers(c.get('user'));
    return c.json({ ok: true, removed });
  });

  return app;
}
