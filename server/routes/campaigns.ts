import { Hono } from 'hono';
import { CAMPAIGN_STATUSES, type CampaignStatus } from '../../shared/options';
import { campaignInputSchema, campaignUpdateSchema } from '../../shared/schemas';
import type { AppContext } from '../context';
import { idParam, parsePatch, optionalId, parse, readJson, type AppEnv } from '../http';
import { notFound } from '../lib/errors';

/**
 * Central de Afiliados — cadastro manual de campanhas.
 * Não há métricas de vendas/comissões: elas só existirão quando uma API real
 * de rede de afiliados for conectada (ver server/integrations/affiliates.ts).
 */
export function campaignRoutes(ctx: AppContext) {
  const app = new Hono<AppEnv>();
  const { campaigns } = ctx.repos;

  app.get('/', (c) => {
    const q = c.req.query();
    const status = (CAMPAIGN_STATUSES as readonly string[]).includes(q.status ?? '') ? (q.status as CampaignStatus) : undefined;
    return c.json({ items: campaigns.list({ status, influencerId: optionalId(q.influencerId), q: q.q?.slice(0, 100) }) });
  });

  app.post('/', async (c) => {
    const input = parse(campaignInputSchema, await readJson(c));
    ctx.mediaService.assertLinks(input.influencerId, null);
    return c.json({ campaign: campaigns.create(input) }, 201);
  });

  app.get('/:id', (c) => {
    const item = campaigns.get(idParam(c));
    if (!item) throw notFound('Campanha');
    return c.json({ campaign: item });
  });

  app.patch('/:id', async (c) => {
    const id = idParam(c);
    const patch = parsePatch(campaignUpdateSchema, await readJson(c));
    ctx.mediaService.assertLinks(patch.influencerId, null);
    const updated = campaigns.update(id, patch);
    if (!updated) throw notFound('Campanha');
    return c.json({ campaign: updated });
  });

  app.delete('/:id', (c) => {
    if (!campaigns.delete(idParam(c))) throw notFound('Campanha');
    return c.json({ ok: true });
  });

  return app;
}
