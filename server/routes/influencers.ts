import { Hono } from 'hono';
import { z } from 'zod';
import { INFLUENCER_STATUSES } from '../../shared/options';
import { buildIdentitySheet } from '../../shared/prompt';
import { checkTextSafety } from '../../shared/safety';
import { influencerInputSchema, influencerUpdateSchema, type InfluencerInput } from '../../shared/schemas';
import type { AppContext } from '../context';
import { isUniqueViolation, transaction } from '../db/database';
import { idParam, parsePatch, parse, readJson, type AppEnv } from '../http';
import { AppError, notFound } from '../lib/errors';
import { publicMedia } from '../repositories/media';

function assertSafe(input: Partial<InfluencerInput>) {
  const res = checkTextSafety(
    input.stageName,
    input.bio,
    input.personalityNotes,
    input.freeDescription,
    input.identityNotes,
    input.nicheDetail,
    input.appearance?.clothingNotes,
    input.appearance?.visualNotes,
  );
  if (!res.ok) throw new AppError(422, 'UNSAFE_CONTENT', res.reason!);
}

export function influencerRoutes(ctx: AppContext) {
  const app = new Hono<AppEnv>();
  const { influencers, media, generations } = ctx.repos;

  const detail = (id: string) => {
    const influencer = influencers.getSummary(id);
    if (!influencer) throw notFound('Personagem');
    const references = media.list({ influencerId: id, reference: true, limit: 24 }).items.map(publicMedia);
    const images = media.list({ influencerId: id, limit: 24 }).items.map(publicMedia);
    return {
      influencer,
      identitySheet: buildIdentitySheet(influencer, influencer.referenceCount),
      references,
      images,
      generations: generations.list(id, 10),
    };
  };

  app.get('/', (c) => {
    const status = z.enum([...INFLUENCER_STATUSES, 'all']).catch('active').parse(c.req.query('status') ?? 'active');
    return c.json({ items: influencers.list({ status, q: c.req.query('q') }) });
  });

  app.post('/', async (c) => {
    const input = parse(influencerInputSchema, await readJson(c));
    assertSafe(input);
    if (influencers.handleExists(input.handle)) {
      throw new AppError(409, 'HANDLE_TAKEN', `O identificador @${input.handle} já está em uso.`, { fields: { handle: 'Já está em uso.' } });
    }
    try {
      const created = influencers.create(input);
      return c.json({ influencer: influencers.getSummary(created.id) }, 201);
    } catch (err) {
      if (isUniqueViolation(err)) throw new AppError(409, 'HANDLE_TAKEN', 'Identificador já está em uso.');
      throw err;
    }
  });

  app.get('/:id', (c) => c.json(detail(idParam(c))));

  app.patch('/:id', async (c) => {
    const id = idParam(c);
    const patch = parsePatch(influencerUpdateSchema, await readJson(c));
    assertSafe(patch);
    if (!influencers.get(id)) throw notFound('Personagem');
    if (patch.handle && influencers.handleExists(patch.handle, id)) {
      throw new AppError(409, 'HANDLE_TAKEN', `O identificador @${patch.handle} já está em uso.`, { fields: { handle: 'Já está em uso.' } });
    }
    if (patch.mainImageId) {
      const m = media.get(patch.mainImageId);
      if (!m || m.influencerId !== id) throw new AppError(400, 'INVALID_MAIN_IMAGE', 'A imagem principal precisa pertencer a este personagem.');
    }
    influencers.update(id, patch);
    return c.json({ influencer: influencers.getSummary(id) });
  });

  app.post('/:id/duplicate', (c) => {
    const source = influencers.get(idParam(c));
    if (!source) throw notFound('Personagem');
    const copy = influencers.create({
      stageName: `${source.stageName} (cópia)`.slice(0, 60),
      handle: influencers.uniqueHandle(`${source.handle}_copia`),
      bio: source.bio,
      age: source.age,
      niche: source.niche,
      nicheDetail: source.nicheDetail,
      personalityTraits: source.personalityTraits,
      personalityNotes: source.personalityNotes,
      appearance: source.appearance,
      freeDescription: source.freeDescription,
      identityNotes: source.identityNotes,
    });
    return c.json({ influencer: influencers.getSummary(copy.id) }, 201);
  });

  app.post('/:id/archive', (c) => {
    const id = idParam(c);
    if (!influencers.update(id, { status: 'archived' })) throw notFound('Personagem');
    return c.json({ influencer: influencers.getSummary(id) });
  });

  app.post('/:id/restore', (c) => {
    const id = idParam(c);
    if (!influencers.update(id, { status: 'active' })) throw notFound('Personagem');
    return c.json({ influencer: influencers.getSummary(id) });
  });

  app.put('/:id/main-image', async (c) => {
    const id = idParam(c);
    const { mediaId } = parse(z.object({ mediaId: z.uuid().nullable() }), await readJson(c));
    if (!influencers.get(id)) throw notFound('Personagem');
    if (mediaId) {
      const m = media.get(mediaId);
      if (!m) throw notFound('Imagem');
      if (m.influencerId !== id) media.update(mediaId, { influencerId: id });
    }
    influencers.setMainImage(id, mediaId);
    return c.json({ influencer: influencers.getSummary(id) });
  });

  app.delete('/:id', async (c) => {
    const id = idParam(c);
    const influencer = influencers.get(id);
    if (!influencer) throw notFound('Personagem');
    const deleteMedia = c.req.query('deleteMedia') === '1';
    const owned = deleteMedia ? media.idsForInfluencer(id) : [];
    transaction(ctx.db, () => {
      for (const m of owned) media.delete(m.id);
      influencers.delete(id);
    });
    // Arquivos são removidos depois do commit no banco.
    await Promise.all(owned.map((m) => ctx.storage.delete(m.storageKey).catch(() => undefined)));
    return c.json({ ok: true, deletedImages: owned.length });
  });

  return app;
}
