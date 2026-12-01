import fs from 'node:fs';
import { Hono } from 'hono';
import { z } from 'zod';
import { settingsUpdateSchema } from '../../shared/schemas';
import type { IntegrationStatus } from '../../shared/types';
import type { AppContext } from '../context';
import { parse, readJson, type AppEnv } from '../http';
import { AppError } from '../lib/errors';
import { publicMedia } from '../repositories/media';
import { ProviderError } from '../providers/types';
import { AFFILIATE_CONNECTORS } from '../integrations/affiliates';

export function settingsRoutes(ctx: AppContext) {
  const app = new Hono<AppEnv>();
  const { settings } = ctx.repos;

  app.get('/settings', (c) => c.json({ settings: settings.get() }));

  app.patch('/settings', async (c) => {
    const patch = parse(settingsUpdateSchema, await readJson(c));
    return c.json({ settings: settings.update(patch) });
  });

  /** Status das integrações. Nunca devolve chaves completas — apenas os 4 últimos caracteres. */
  app.get('/integrations', async (c) => {
    const s = settings.get();
    const usage = await ctx.storage.usage();
    let dbSize = 0;
    if (ctx.dbFile) {
      for (const suffix of ['', '-wal']) {
        try {
          dbSize += fs.statSync(ctx.dbFile + suffix).size;
        } catch {
          /* arquivo inexistente */
        }
      }
    }
    const owner = ctx.repos.users.getOwner();
    const body: IntegrationStatus = {
      activeProvider: s.imageProvider,
      generationReady: Boolean(ctx.providers.active(s)),
      providers: ctx.providers.status(s),
      storage: { driver: 'local', files: usage.files, usedBytes: usage.bytes },
      database: { driver: 'sqlite', sizeBytes: dbSize },
      auth: {
        owner: owner?.username ?? '',
        activeSessions: ctx.auth.activeSessions(),
        setupTokenConfigured: Boolean(ctx.config.ownerSetupToken),
      },
      affiliates: { connectedNetworks: AFFILIATE_CONNECTORS.filter((x) => x.isConfigured()).length },
    };
    return c.json(body);
  });

  /** Testa a chave/modelo do provedor (consulta o modelo, não gera imagem). */
  app.post('/integrations/:provider/test', async (c) => {
    const id = z.enum(['gemini', 'openai']).safeParse(c.req.param('provider'));
    if (!id.success) throw new AppError(404, 'NOT_FOUND', 'Provedor desconhecido.');
    const provider = ctx.providers.get(id.data, settings.get());
    if (!provider) {
      throw new AppError(400, 'PROVIDER_NOT_CONFIGURED', `A chave ${id.data === 'gemini' ? 'GEMINI_API_KEY' : 'OPENAI_API_KEY'} não está definida no servidor.`);
    }
    try {
      const message = await provider.testConnection(AbortSignal.timeout(15_000));
      return c.json({ ok: true, message });
    } catch (err) {
      const message = err instanceof ProviderError ? err.message : 'Falha inesperada ao testar o provedor.';
      return c.json({ ok: false, message }, 200);
    }
  });

  /** Exporta todos os metadados (sem os arquivos de imagem) em JSON. */
  app.get('/data/export', (c) => {
    const { influencers, media, contents, campaigns, generations } = ctx.repos;
    const allMedia = () => {
      const out = [];
      for (let offset = 0; ; offset += 200) {
        const page = media.list({ limit: 200, offset });
        out.push(...page.items);
        if (page.items.length < 200) return out;
      }
    };
    const data = {
      exportedAt: new Date().toISOString(),
      app: 'nexus-ai-influencers',
      version: 1,
      note: 'Metadados apenas. Os arquivos de imagem ficam em DATA_DIR/media no servidor.',
      settings: settings.get(),
      influencers: influencers.list({ status: 'all' }),
      campaigns: campaigns.list(),
      contents: contents.list(),
      media: allMedia().map(publicMedia),
      generations: generations.list(undefined, 500),
    };
    c.header('Content-Disposition', `attachment; filename="nexus-export-${new Date().toISOString().slice(0, 10)}.json"`);
    return c.json(data);
  });

  return app;
}
