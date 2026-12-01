import fs from 'node:fs';
import path from 'node:path';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { HTTPException } from 'hono/http-exception';
import { serveStatic } from '@hono/node-server/serve-static';
import type { ApiErrorBody } from '../shared/types';
import type { AppContext } from './context';
import type { AppEnv } from './http';
import { AppError } from './lib/errors';
import { csrfGuard, requireAuth, securityHeaders } from './middleware';
import { authRoutes } from './routes/auth';
import { campaignRoutes } from './routes/campaigns';
import { contentRoutes } from './routes/contents';
import { dashboardRoutes } from './routes/dashboard';
import { generationRoutes } from './routes/generations';
import { influencerRoutes } from './routes/influencers';
import { mediaRoutes } from './routes/media';
import { settingsRoutes } from './routes/settings';

export function createApp(ctx: AppContext) {
  const app = new Hono<AppEnv>();

  app.use('*', securityHeaders());

  /* ---------------------------------- API ---------------------------------- */
  const api = new Hono<AppEnv>();
  api.use('*', async (c, next) => {
    await next();
    if (!c.res.headers.has('Cache-Control')) c.header('Cache-Control', 'no-store');
  });
  api.use('*', csrfGuard());
  // Limite de corpo para JSON (uploads têm limite próprio em /media).
  api.use('*', async (c, next) => {
    if (c.req.path.startsWith('/api/media') && c.req.method === 'POST') return next();
    return bodyLimit({
      maxSize: 1024 * 1024,
      onError: () => {
        throw new AppError(413, 'PAYLOAD_TOO_LARGE', 'Requisição muito grande.');
      },
    })(c, next);
  });

  api.get('/health', (c) => c.json({ ok: true }));
  api.route('/auth', authRoutes(ctx));

  // Tudo abaixo exige sessão do proprietário.
  api.use('*', requireAuth(ctx));
  api.route('/dashboard', dashboardRoutes(ctx));
  api.route('/influencers', influencerRoutes(ctx));
  api.route('/media', mediaRoutes(ctx));
  api.route('/generations', generationRoutes(ctx));
  api.route('/contents', contentRoutes(ctx));
  api.route('/campaigns', campaignRoutes(ctx));
  api.route('/', settingsRoutes(ctx));
  api.all('*', () => {
    throw new AppError(404, 'NOT_FOUND', 'Rota da API não encontrada.');
  });

  app.route('/api', api);

  /* ------------------------- Frontend (produção) ---------------------------- */
  const dist = ctx.config.clientDistDir;
  if (dist && fs.existsSync(path.join(dist, 'index.html'))) {
    const root = path.relative(process.cwd(), dist) || '.';
    const indexHtml = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
    app.use(
      '/assets/*',
      async (c, next) => {
        await next();
        if (c.res.status === 200) c.header('Cache-Control', 'public, max-age=31536000, immutable');
      },
      serveStatic({ root }),
    );
    app.use('*', serveStatic({ root }));
    // Fallback da SPA: qualquer rota de página devolve o index.html (o React Router decide).
    app.get('*', (c) => {
      c.header('Cache-Control', 'no-cache');
      return c.html(indexHtml);
    });
  }

  /* ------------------------------- Erros ----------------------------------- */
  app.onError((err, c) => {
    if (err instanceof AppError) {
      const body: ApiErrorBody = { error: { code: err.code, message: err.message, details: err.details } };
      return c.json(body, err.status);
    }
    if (err instanceof HTTPException) {
      const body: ApiErrorBody = { error: { code: 'HTTP_ERROR', message: err.message || 'Erro na requisição.' } };
      return c.json(body, err.status);
    }
    console.error('[nexus] erro inesperado:', err);
    const body: ApiErrorBody = { error: { code: 'INTERNAL_ERROR', message: 'Erro interno no servidor. Consulte os logs.' } };
    return c.json(body, 500);
  });

  app.notFound((c) => {
    const body: ApiErrorBody = { error: { code: 'NOT_FOUND', message: 'Página não encontrada.' } };
    return c.json(body, 404);
  });

  return app;
}
