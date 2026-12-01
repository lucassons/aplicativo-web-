import { Hono } from 'hono';
import {
  HANDLE_PATTERN,
  influencerInputSchema,
  influencerListQuerySchema,
  setMainImageSchema,
  type InfluencerInput,
} from '@nexus/shared';
import type { AppEnv, Deps } from '../context';
import { HttpError, conflict, notFound } from '../lib/errors';
import { parseOrThrow, readJson } from '../lib/validation';

export function influencerRoutes(deps: Deps) {
  const r = new Hono<AppEnv>();
  const { repos, storage } = deps;

  function assertHandleFree(handle: string, excludeId?: string) {
    if (repos.influencers.handleTaken(handle, excludeId)) {
      throw new HttpError(409, 'HANDLE_TAKEN', `O identificador @${handle} já está em uso.`, [
        { path: 'handle', message: 'Este identificador já está em uso.' },
      ]);
    }
  }

  function uniqueCopyHandle(base: string): string {
    for (let i = 1; i < 1000; i++) {
      const suffix = i === 1 ? '.copia' : `.copia${i}`;
      const candidate = `${base.slice(0, 30 - suffix.length).replace(/[._]+$/, '')}${suffix}`;
      if (HANDLE_PATTERN.test(candidate) && !repos.influencers.handleTaken(candidate)) return candidate;
    }
    throw conflict('Não foi possível gerar um identificador único para a cópia.');
  }

  r.get('/', (c) => {
    const query = parseOrThrow(influencerListQuerySchema, c.req.query());
    return c.json(repos.influencers.list(query));
  });

  r.post('/', async (c) => {
    const input = parseOrThrow(influencerInputSchema, await readJson(c.req));
    assertHandleFree(input.handle);
    return c.json(repos.influencers.create(input), 201);
  });

  r.get('/:id', (c) => {
    const influencer = repos.influencers.get(c.req.param('id'));
    if (!influencer) throw notFound('Influenciador');
    return c.json(influencer);
  });

  r.put('/:id', async (c) => {
    const id = c.req.param('id');
    if (!repos.influencers.exists(id)) throw notFound('Influenciador');
    const input = parseOrThrow(influencerInputSchema, await readJson(c.req));
    assertHandleFree(input.handle, id);
    return c.json(repos.influencers.update(id, input));
  });

  r.post('/:id/duplicate', (c) => {
    const source = repos.influencers.rawInput(c.req.param('id'));
    if (!source) throw notFound('Influenciador');
    const { id: _ignored, ...data } = source;
    const copy: InfluencerInput = {
      ...data,
      name: `${source.name} (cópia)`.slice(0, 60),
      handle: uniqueCopyHandle(source.handle),
    };
    return c.json(repos.influencers.create(copy), 201);
  });

  r.post('/:id/archive', (c) => {
    const influencer = repos.influencers.setStatus(c.req.param('id'), 'archived');
    if (!influencer) throw notFound('Influenciador');
    return c.json(influencer);
  });

  r.post('/:id/restore', (c) => {
    const influencer = repos.influencers.setStatus(c.req.param('id'), 'active');
    if (!influencer) throw notFound('Influenciador');
    return c.json(influencer);
  });

  r.put('/:id/main-image', async (c) => {
    const id = c.req.param('id');
    if (!repos.influencers.exists(id)) throw notFound('Influenciador');
    const { imageId } = parseOrThrow(setMainImageSchema, await readJson(c.req));
    if (imageId) {
      const image = repos.images.get(imageId);
      if (!image) throw notFound('Imagem');
      if (image.influencerId !== id) {
        throw new HttpError(400, 'IMAGE_NOT_LINKED', 'Associe a imagem a este personagem antes de defini-la como principal.');
      }
    }
    repos.influencers.setMainImage(id, imageId);
    return c.json(repos.influencers.get(id));
  });

  r.get('/:id/generations', (c) => {
    const id = c.req.param('id');
    if (!repos.influencers.exists(id)) throw notFound('Influenciador');
    return c.json(repos.generations.list({ influencerId: id, limit: 50 }));
  });

  /** Exclusão definitiva. Com ?deleteImages=true também apaga as imagens do personagem. */
  r.delete('/:id', async (c) => {
    const id = c.req.param('id');
    if (!repos.influencers.exists(id)) throw notFound('Influenciador');
    const deleteImages = c.req.query('deleteImages') === 'true';
    const keys: string[] = [];
    deps.db.transaction(() => {
      if (deleteImages) {
        for (const imageId of repos.images.idsByInfluencer(id)) {
          const key = repos.images.delete(imageId);
          if (key) keys.push(key);
        }
      }
      repos.influencers.delete(id);
    })();
    await Promise.all(keys.map((key) => storage.delete(key).catch(() => undefined)));
    return c.json({ ok: true, deletedImages: keys.length });
  });

  return r;
}
