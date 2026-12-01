import { Hono } from 'hono';
import { campaignInputSchema, campaignListQuerySchema } from '@nexus/shared';
import type { AppEnv, Deps } from '../context';
import { notFound } from '../lib/errors';
import { parseOrThrow, readJson } from '../lib/validation';

/**
 * Central de afiliados — cadastro manual de campanhas.
 * Não há integração automática com plataformas de afiliados nesta etapa;
 * veja src/integrations/affiliates/README.md para o plano de integração.
 */
export function campaignRoutes(deps: Deps) {
  const r = new Hono<AppEnv>();
  const { repos } = deps;

  r.get('/', (c) => c.json(repos.campaigns.list(parseOrThrow(campaignListQuerySchema, c.req.query()))));

  r.post('/', async (c) => {
    const input = parseOrThrow(campaignInputSchema, await readJson(c.req));
    if (input.influencerId && !repos.influencers.exists(input.influencerId)) throw notFound('Influenciador');
    return c.json(repos.campaigns.create(input), 201);
  });

  r.get('/:id', (c) => {
    const campaign = repos.campaigns.get(c.req.param('id'));
    if (!campaign) throw notFound('Campanha');
    return c.json(campaign);
  });

  r.put('/:id', async (c) => {
    const id = c.req.param('id');
    if (!repos.campaigns.exists(id)) throw notFound('Campanha');
    const input = parseOrThrow(campaignInputSchema, await readJson(c.req));
    if (input.influencerId && !repos.influencers.exists(input.influencerId)) throw notFound('Influenciador');
    return c.json(repos.campaigns.update(id, input));
  });

  r.delete('/:id', (c) => {
    if (!repos.campaigns.delete(c.req.param('id'))) throw notFound('Campanha');
    return c.json({ ok: true });
  });

  return r;
}
