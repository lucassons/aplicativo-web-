import { Hono } from 'hono';
import { buildIdentitySheet, buildImagePrompt } from '../../shared/prompt';
import { generationRequestSchema } from '../../shared/schemas';
import type { AppContext } from '../context';
import { optionalId, parse, readJson, type AppEnv } from '../http';
import { notFound } from '../lib/errors';

export function generationRoutes(ctx: AppContext) {
  const app = new Hono<AppEnv>();

  /** Gera uma imagem real com o provedor configurado. */
  app.post('/', async (c) => {
    const input = parse(generationRequestSchema, await readJson(c));
    const result = await ctx.generationService.generate(input);
    return c.json(result, 201);
  });

  /** Mostra o prompt que SERIA enviado, sem chamar o provedor (sem custo). */
  app.post('/preview', async (c) => {
    const input = parse(generationRequestSchema, await readJson(c));
    const influencer = ctx.repos.influencers.get(input.influencerId);
    if (!influencer) throw notFound('Personagem');
    const settings = ctx.repos.settings.get();
    const provider = ctx.providers.active(settings);
    const available = ctx.repos.media.referencesFor(influencer.id, influencer.mainImageId, 10).length;
    const referenceCount =
      input.useReferences && provider?.supportsReferences ? Math.min(available, provider.maxReferences) : 0;
    return c.json({
      prompt: buildImagePrompt({ character: influencer, scene: input.scene, aspectRatio: input.aspectRatio, referenceCount }),
      identitySheet: buildIdentitySheet(influencer, available),
      referencesAvailable: available,
      referencesUsed: referenceCount,
      provider: provider ? { id: provider.id, model: provider.model, supportsReferences: provider.supportsReferences } : null,
    });
  });

  app.get('/', (c) => {
    return c.json({ items: ctx.repos.generations.list(optionalId(c.req.query('influencerId')), 50) });
  });

  return app;
}
