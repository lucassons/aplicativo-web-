import { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { mediaUpdateSchema } from '../../shared/schemas';
import type { AppContext } from '../context';
import { idParam, optionalId, parse, readJson, type AppEnv } from '../http';
import { AppError, notFound } from '../lib/errors';
import { publicMedia } from '../repositories/media';

export function mediaRoutes(ctx: AppContext) {
  const app = new Hono<AppEnv>();
  const { media } = ctx.repos;

  app.get('/', (c) => {
    const q = c.req.query();
    const influencerId = q.influencerId === 'none' ? 'none' : optionalId(q.influencerId);
    const campaignId = q.campaignId === 'none' ? 'none' : optionalId(q.campaignId);
    const kind = q.kind === 'generated' || q.kind === 'upload' ? q.kind : undefined;
    const reference = q.reference === '1' ? true : undefined;
    const limit = Number.parseInt(q.limit ?? '60', 10) || 60;
    const offset = Number.parseInt(q.offset ?? '0', 10) || 0;
    const { items, total } = media.list({ influencerId, campaignId, kind, reference, limit, offset });
    return c.json({ items: items.map(publicMedia), total, offset, limit });
  });

  app.post(
    '/',
    bodyLimit({
      maxSize: ctx.config.maxUploadBytes + 512 * 1024,
      onError: () => {
        throw new AppError(413, 'FILE_TOO_LARGE', `Arquivo maior que ${Math.round(ctx.config.maxUploadBytes / 1024 / 1024)} MB.`);
      },
    }),
    async (c) => {
      let body: Record<string, string | File>;
      try {
        body = (await c.req.parseBody()) as Record<string, string | File>;
      } catch {
        throw new AppError(400, 'INVALID_UPLOAD', 'Envio inválido (multipart/form-data esperado).');
      }
      const file = body.file;
      if (!(file instanceof File)) throw new AppError(400, 'FILE_REQUIRED', 'Selecione uma imagem para enviar.');

      const isReference = body.isReference === 'true';
      if (isReference && body.referenceAuthorized !== 'true') {
        throw new AppError(400, 'REFERENCE_NOT_AUTHORIZED', 'Confirme que você tem autorização para usar esta imagem como referência.');
      }
      const influencerId = optionalId(typeof body.influencerId === 'string' ? body.influencerId : undefined) ?? null;
      if (isReference && !influencerId) {
        throw new AppError(400, 'REFERENCE_NEEDS_INFLUENCER', 'Escolha o personagem ao qual esta referência pertence.');
      }
      const record = await ctx.mediaService.store(new Uint8Array(await file.arrayBuffer()), {
        kind: 'upload',
        influencerId,
        campaignId: optionalId(typeof body.campaignId === 'string' ? body.campaignId : undefined) ?? null,
        caption: typeof body.caption === 'string' ? body.caption.trim().slice(0, 300) : '',
        isReference,
      });
      return c.json({ media: publicMedia(record) }, 201);
    },
  );

  app.get('/:id', (c) => {
    const record = media.get(idParam(c));
    if (!record) throw notFound('Imagem');
    return c.json({ media: publicMedia(record) });
  });

  /** Entrega o arquivo da imagem — somente com sessão válida (rota sob /api, protegida). */
  app.get('/:id/file', async (c) => {
    const { record, bytes } = await ctx.mediaService.read(idParam(c));
    const ext = record.mimeType.split('/')[1] ?? 'bin';
    const download = c.req.query('download') === '1';
    return c.body(bytes as Uint8Array<ArrayBuffer>, 200, {
      'Content-Type': record.mimeType,
      'Content-Length': String(bytes.byteLength),
      'Cache-Control': 'private, max-age=86400',
      'Content-Disposition': `${download ? 'attachment' : 'inline'}; filename="nexus-${record.id.slice(0, 8)}.${ext}"`,
    });
  });

  app.patch('/:id', async (c) => {
    const id = idParam(c);
    const patch = parse(mediaUpdateSchema, await readJson(c));
    const current = media.get(id);
    if (!current) throw notFound('Imagem');
    ctx.mediaService.assertLinks(patch.influencerId, patch.campaignId);
    const nextInfluencer = patch.influencerId !== undefined ? patch.influencerId : current.influencerId;
    if (patch.isReference && !nextInfluencer) {
      throw new AppError(400, 'REFERENCE_NEEDS_INFLUENCER', 'Associe a imagem a um personagem antes de marcá-la como referência.');
    }
    // Se a imagem deixar de pertencer ao personagem, ela também deixa de ser a principal dele.
    if (current.influencerId && patch.influencerId !== undefined && patch.influencerId !== current.influencerId) {
      ctx.repos.influencers.clearMainImage(id);
    }
    const updated = media.update(id, {
      influencerId: patch.influencerId,
      campaignId: patch.campaignId,
      caption: patch.caption,
      isReference: nextInfluencer ? patch.isReference : false,
    });
    return c.json({ media: publicMedia(updated!) });
  });

  app.delete('/:id', async (c) => {
    await ctx.mediaService.remove(idParam(c));
    return c.json({ ok: true });
  });

  return app;
}
