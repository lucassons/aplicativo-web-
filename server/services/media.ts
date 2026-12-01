import { randomUUID } from 'node:crypto';
import type { GenerationInfo, MediaKind } from '../../shared/types';
import { AppError, notFound } from '../lib/errors';
import { detectImage } from '../lib/imageInfo';
import { sha256 } from '../lib/passwords';
import type { CampaignsRepository } from '../repositories/campaigns';
import type { InfluencersRepository } from '../repositories/influencers';
import type { MediaRecord, MediaRepository } from '../repositories/media';
import { mediaKey, type StorageDriver } from '../storage/local';

export interface StoreImageOptions {
  kind: MediaKind;
  influencerId: string | null;
  campaignId: string | null;
  caption?: string;
  isReference?: boolean;
  generation?: GenerationInfo | null;
}

/** Biblioteca privada de imagens: valida, grava no armazenamento e registra no banco. */
export class MediaService {
  constructor(
    private readonly media: MediaRepository,
    private readonly influencers: InfluencersRepository,
    private readonly campaigns: CampaignsRepository,
    private readonly storage: StorageDriver,
    private readonly maxBytes: number,
  ) {}

  async store(bytes: Uint8Array, opts: StoreImageOptions): Promise<MediaRecord> {
    if (bytes.byteLength === 0) throw new AppError(400, 'EMPTY_FILE', 'Arquivo vazio.');
    if (bytes.byteLength > this.maxBytes) {
      throw new AppError(413, 'FILE_TOO_LARGE', `Imagem maior que o limite de ${Math.round(this.maxBytes / 1024 / 1024)} MB.`);
    }
    const info = detectImage(bytes);
    if (!info) throw new AppError(415, 'UNSUPPORTED_IMAGE', 'Formato não suportado. Envie PNG, JPEG ou WEBP.');
    this.assertLinks(opts.influencerId, opts.campaignId);

    const id = randomUUID();
    const key = mediaKey(id, info.ext);
    await this.storage.put(key, bytes);
    try {
      return this.media.create({
        id,
        kind: opts.kind,
        storageKey: key,
        mimeType: info.mime,
        width: info.width,
        height: info.height,
        sizeBytes: bytes.byteLength,
        sha256: sha256(bytes),
        influencerId: opts.influencerId,
        campaignId: opts.campaignId,
        caption: opts.caption,
        isReference: opts.isReference,
        generation: opts.generation ?? null,
      });
    } catch (err) {
      await this.storage.delete(key).catch(() => undefined);
      throw err;
    }
  }

  async read(id: string): Promise<{ record: MediaRecord; bytes: Uint8Array }> {
    const record = this.media.get(id);
    if (!record) throw notFound('Imagem');
    try {
      return { record, bytes: await this.storage.get(record.storageKey) };
    } catch {
      throw new AppError(404, 'FILE_MISSING', 'Arquivo da imagem não encontrado no armazenamento.');
    }
  }

  async remove(id: string): Promise<void> {
    const record = this.media.get(id);
    if (!record) throw notFound('Imagem');
    this.influencers.clearMainImage(id);
    this.media.delete(id);
    await this.storage.delete(record.storageKey).catch(() => undefined);
  }

  assertLinks(influencerId: string | null | undefined, campaignId: string | null | undefined): void {
    if (influencerId && !this.influencers.get(influencerId)) throw notFound('Personagem');
    if (campaignId && !this.campaigns.get(campaignId)) throw notFound('Campanha');
  }
}
