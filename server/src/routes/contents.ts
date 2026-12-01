import { Hono } from 'hono';
import { contentInputSchema, contentListQuerySchema, type ContentInput } from '@nexus/shared';
import type { AppEnv, Deps } from '../context';
import { notFound } from '../lib/errors';
import { parseOrThrow, readJson } from '../lib/validation';

export function contentRoutes(deps: Deps) {
  const r = new Hono<AppEnv>();
  const { repos } = deps;

  function assertRefs(input: ContentInput) {
    if (input.influencerId && !repos.influencers.exists(input.influencerId)) throw notFound('Influenciador');
    if (input.campaignId && !repos.campaigns.exists(input.campaignId)) throw notFound('Campanha');
    if (input.imageId && !repos.images.exists(input.imageId)) throw notFound('Imagem');
  }

  r.get('/', (c) => c.json(repos.contents.list(parseOrThrow(contentListQuerySchema, c.req.query()))));

  r.post('/', async (c) => {
    const input = parseOrThrow(contentInputSchema, await readJson(c.req));
    assertRefs(input);
    return c.json(repos.contents.create(input), 201);
  });

  r.get('/:id', (c) => {
    const content = repos.contents.get(c.req.param('id'));
    if (!content) throw notFound('Conteúdo');
    return c.json(content);
  });

  r.put('/:id', async (c) => {
    const id = c.req.param('id');
    if (!repos.contents.exists(id)) throw notFound('Conteúdo');
    const input = parseOrThrow(contentInputSchema, await readJson(c.req));
    assertRefs(input);
    return c.json(repos.contents.update(id, input));
  });

  r.delete('/:id', (c) => {
    if (!repos.contents.delete(c.req.param('id'))) throw notFound('Conteúdo');
    return c.json({ ok: true });
  });

  return r;
}
