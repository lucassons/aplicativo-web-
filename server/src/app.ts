import fs from 'node:fs';
import path from 'node:path';
import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { secureHeaders } from 'hono/secure-headers';
import { serveStatic } from '@hono/node-server/serve-static';
import type { AppEnv, Deps } from './context';
import { HttpError } from './lib/errors';
import { noStore, originGuard, requireAuth } from './middleware/security';
import { authRoutes } from './routes/auth';
import { campaignRoutes } from './routes/campaigns';
import { contentRoutes } from './routes/contents';
import { dashboardRoutes } from './routes/dashboard';
import { generationRoutes } from './routes/generations';
import { imageRoutes } from './routes/images';
import { influencerRoutes } from './routes/influencers';
import { settingsRoutes } from './routes/settings';

/** Rotas acessíveis sem sessão. Todo o resto da API exige login. */
const PUBLIC_API_PATHS = new Set(['/api/health', '/api/auth/status', '/api/auth/login', '/api/auth/setup', '/api/auth/logout']);

export function createApp(deps: Deps) {
  const app = new Hono<AppEnv>();

  app.use(
    '*',
    secureHeaders({
      contentSecurityPolicy: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'blob:'],
        fontSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        manifestSrc: ["'self'"],
        workerSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
      },
      referrerPolicy: 'same-origin',
      crossOriginResourcePolicy: 'same-origin',
      crossOriginOpenerPolicy: 'same-origin',
      permissionsPolicy: { camera: [], microphone: [], geolocation: [], payment: [] },
    }),
  );
  // Plataforma privada: nunca indexar.
  app.use('*', async (c, next) => {
    await next();
    c.header('x-robots-tag', 'noindex, nofollow');
  });

  const api = new Hono<AppEnv>();
  api.use('*', noStore);
  api.use('*', originGuard(deps));
  const jsonLimit = bodyLimit({
    maxSize: 1024 * 1024,
    onError: () => {
      throw new HttpError(413, 'PAYLOAD_TOO_LARGE', 'Requisição grande demais.');
    },
  });
  api.use('*', (c, next) => (c.req.path === '/api/images/upload' ? next() : jsonLimit(c, next)));
  const auth = requireAuth(deps);
  api.use('*', (c, next) => (PUBLIC_API_PATHS.has(c.req.path) ? next() : auth(c, next)));

  api.get('/health', (c) => c.json({ ok: true }));
  api.route('/auth', authRoutes(deps));
  api.route('/dashboard', dashboardRoutes(deps));
  api.route('/influencers', influencerRoutes(deps));
  api.route('/images', imageRoutes(deps));
  api.route('/generations', generationRoutes(deps));
  api.route('/contents', contentRoutes(deps));
  api.route('/campaigns', campaignRoutes(deps));
  api.route('/settings', settingsRoutes(deps));
  api.all('*', (c) => c.json({ error: { code: 'NOT_FOUND', message: 'Rota não encontrada.' } }, 404));

  app.route('/api', api);

  // Frontend compilado (produção). Em desenvolvimento o Vite serve a interface.
  const indexFile = path.join(deps.config.clientDistDir, 'index.html');
  if (fs.existsSync(indexFile)) {
    const root = path.relative(process.cwd(), deps.config.clientDistDir) || '.';
    app.use(
      '/assets/*',
      serveStatic({
        root,
        onFound: (_p, c) => {
          c.header('cache-control', 'public, max-age=31536000, immutable');
        },
      }),
    );
    app.use('*', serveStatic({ root }));
    const html = fs.readFileSync(indexFile, 'utf8');
    app.get('*', (c) => {
      c.header('cache-control', 'no-cache');
      return c.html(html);
    });
  } else {
    app.get('/', (c) =>
      c.text('NEXUS AI INFLUENCERS API. Em desenvolvimento, abra a interface em http://localhost:5173 (npm run dev).'),
    );
  }

  app.onError((err, c) => {
    if (err instanceof HttpError) {
      if (err.status === 429) c.header('retry-after', '60');
      return c.json({ error: { code: err.code, message: err.message, details: err.details } }, err.status);
    }
    console.error('[erro]', err);
    return c.json({ error: { code: 'INTERNAL_ERROR', message: 'Erro interno no servidor.' } }, 500);
  });

  return app;
}
