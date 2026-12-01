import { Hono } from 'hono';
import { CONTENT_STATUSES, type ContentStatus } from '../../shared/options';
import { contentInputSchema, contentUpdateSchema, type ContentInput } from '../../shared/schemas';
import type { AppContext } from '../context';
import { idParam, parsePatch, optionalId, parse, readJson, type AppEnv } from '../http';
import { notFound } from '../lib/errors';

export function contentRoutes(ctx: AppContext) {
  const app = new Hono<AppEnv>();
  const { contents, media } = ctx.repos;

  const assertLinks = (input: Partial<ContentInput>) => {
    ctx.mediaService.assertLinks(input.influencerId, input.campaignId);
    if (input.mediaId && !media.get(input.mediaId)) throw notFound('Imagem');
  };

  app.get('/', (c) => {
    const q = c.req.query();
    const status = (CONTENT_STATUSES as readonly string[]).includes(q.status ?? '') ? (q.status as ContentStatus) : undefined;
    return c.json({
      items: contents.list({
        influencerId: optionalId(q.influencerId),
        campaignId: optionalId(q.campaignId),
        status,
        category: q.category?.slice(0, 30),
        q: q.q?.slice(0, 100),
      }),
    });
  });

  app.post('/', async (c) => {
    const input = parse(contentInputSchema, await readJson(c));
    assertLinks(input);
    return c.json({ content: contents.create(input) }, 201);
  });

  app.get('/:id', (c) => {
    const item = contents.get(idParam(c));
    if (!item) throw notFound('Conteúdo');
    return c.json({ content: item });
  });

  app.patch('/:id', async (c) => {
    const id = idParam(c);
    const patch = parsePatch(contentUpdateSchema, await readJson(c));
    assertLinks(patch);
    const updated = contents.update(id, patch);
    if (!updated) throw notFound('Conteúdo');
    return c.json({ content: updated });
  });

  app.delete('/:id', (c) => {
    if (!contents.delete(idParam(c))) throw notFound('Conteúdo');
    return c.json({ ok: true });
  });

  return app;
}
