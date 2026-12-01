import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { imageListQuerySchema, imageUpdateSchema, type ImageDetail } from '@nexus/shared';
import type { AppEnv, Deps } from '../context';
import { HttpError, badRequest, notFound } from '../lib/errors';
import { detectImage } from '../lib/image-info';
import { newId } from '../lib/util';
import { parseOrThrow, readJson } from '../lib/validation';
import { buildStorageKey } from '../storage/local';

export function imageRoutes(deps: Deps) {
  const r = new Hono<AppEnv>();
  const { repos, storage, config } = deps;

  r.get('/', (c) => {
    const q = parseOrThrow(imageListQuerySchema, c.req.query());
    return c.json(
      repos.images.list({
        influencerId: q.influencerId,
        campaignId: q.campaignId,
        source: q.source,
        reference: q.reference === undefined ? undefined : q.reference === 'true',
        unassigned: q.unassigned === 'true',
        limit: q.limit,
        offset: q.offset,
      }),
    );
  });

  /** Upload de imagem própria (ex.: referência autorizada). Multipart: file, authorized, influencerId?, campaignId?, isReference? */
  r.post(
    '/upload',
    bodyLimit({
      maxSize: config.maxUploadBytes + 512 * 1024,
      onError: () => {
        throw new HttpError(413, 'FILE_TOO_LARGE', `Arquivo maior que o limite de ${Math.round(config.maxUploadBytes / 1024 / 1024)} MB.`);
      },
    }),
    async (c) => {
      let body: Record<string, string | File | (string | File)[]>;
      try {
        body = await c.req.parseBody();
      } catch {
        throw badRequest('Envie o arquivo como multipart/form-data.');
      }
      const file = body.file;
      if (!(file instanceof File)) throw badRequest('Selecione um arquivo de imagem.');
      if (body.authorized !== 'true') {
        throw badRequest('Confirme que você tem autorização para usar esta imagem.', [
          { path: 'authorized', message: 'Confirmação obrigatória.' },
        ]);
      }
      if (file.size > config.maxUploadBytes) {
        throw new HttpError(413, 'FILE_TOO_LARGE', `Arquivo maior que o limite de ${Math.round(config.maxUploadBytes / 1024 / 1024)} MB.`);
      }
      const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null);
      const influencerId = str(body.influencerId);
      const campaignId = str(body.campaignId);
      const isReference = body.isReference === 'true';
      const title = (str(body.title) ?? file.name ?? '').slice(0, 120);
      if (influencerId && !repos.influencers.exists(influencerId)) throw notFound('Influenciador');
      if (campaignId && !repos.campaigns.exists(campaignId)) throw notFound('Campanha');
      if (isReference && !influencerId) throw badRequest('Escolha o personagem ao marcar a imagem como referência.');

      const data = Buffer.from(await file.arrayBuffer());
      const info = detectImage(data);
      if (!info) throw new HttpError(415, 'UNSUPPORTED_IMAGE', 'Formato não suportado. Use PNG, JPEG ou WEBP.');

      const storageKey = buildStorageKey(newId(), info.extension);
      await storage.put(storageKey, data);
      const image = repos.images.create({
        storageKey,
        mimeType: info.mimeType,
        sizeBytes: data.length,
        width: info.width,
        height: info.height,
        source: 'upload',
        title,
        isReference,
        influencerId,
        campaignId,
      });
      if (influencerId) repos.influencers.touch(influencerId);
      return c.json(image, 201);
    },
  );

  r.get('/:id', (c) => {
    const id = c.req.param('id');
    const image = repos.images.get(id);
    if (!image) throw notFound('Imagem');
    const usage = repos.images.usage(id);
    const detail: ImageDetail = {
      ...image,
      generation: image.generationId ? repos.generations.get(image.generationId) : null,
      usedInContents: usage.contents,
      isMainImageOf: usage.mainOf,
    };
    return c.json(detail);
  });

  /** Arquivo da imagem — somente com sessão válida (nunca exposto publicamente). */
  r.get('/:id/file', async (c) => {
    const info = repos.images.storageInfo(c.req.param('id'));
    if (!info) throw notFound('Imagem');
    let data: Buffer;
    try {
      data = await storage.read(info.storageKey);
    } catch {
      throw new HttpError(404, 'FILE_MISSING', 'O arquivo desta imagem não foi encontrado no armazenamento.');
    }
    const download = c.req.query('download') === '1';
    return c.body(new Uint8Array(data), 200, {
      'content-type': info.mimeType,
      'content-length': String(data.length),
      'cache-control': 'private, max-age=86400',
      'x-content-type-options': 'nosniff',
      'content-disposition': `${download ? 'attachment' : 'inline'}; filename="nexus-${c.req.param('id').slice(0, 8)}.${info.mimeType.split('/')[1]?.replace('jpeg', 'jpg')}"`,
    });
  });

  r.patch('/:id', async (c) => {
    const id = c.req.param('id');
    const current = repos.images.get(id);
    if (!current) throw notFound('Imagem');
    const patch = parseOrThrow(imageUpdateSchema, await readJson(c.req));
    if (patch.influencerId && !repos.influencers.exists(patch.influencerId)) throw notFound('Influenciador');
    if (patch.campaignId && !repos.campaigns.exists(patch.campaignId)) throw notFound('Campanha');
    const targetInfluencer = patch.influencerId !== undefined ? patch.influencerId : current.influencerId;
    if (patch.isReference && !targetInfluencer) {
      throw badRequest('Associe a imagem a um personagem antes de marcá-la como referência.');
    }
    // Se a imagem sair do personagem, ela deixa de ser a imagem principal dele.
    if (patch.influencerId !== undefined && current.influencerId && patch.influencerId !== current.influencerId) {
      const influencer = repos.influencers.get(current.influencerId);
      if (influencer?.mainImageId === id) repos.influencers.setMainImage(current.influencerId, null);
    }
    const updated = repos.images.update(id, patch);
    if (updated?.influencerId) repos.influencers.touch(updated.influencerId);
    return c.json(updated);
  });

  r.delete('/:id', async (c) => {
    const key = repos.images.delete(c.req.param('id'));
    if (!key) throw notFound('Imagem');
    await storage.delete(key).catch(() => undefined);
    return c.json({ ok: true });
  });

  return r;
}
