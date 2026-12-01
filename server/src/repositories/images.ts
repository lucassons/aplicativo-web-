import type { ImageRecord, ImageSource } from '@nexus/shared';
import type { DB } from '../db/database';
import { newId, nowIso } from '../lib/util';

interface ImageRow {
  id: string;
  storage_key: string;
  mime_type: string;
  size_bytes: number;
  width: number | null;
  height: number | null;
  source: ImageSource;
  title: string;
  is_reference: number;
  influencer_id: string | null;
  campaign_id: string | null;
  generation_id: string | null;
  created_at: string;
  influencer_name: string | null;
  campaign_name: string | null;
}

const SELECT = /* sql */ `
  SELECT i.*, inf.name AS influencer_name, c.product_name AS campaign_name
  FROM images i
  LEFT JOIN influencers inf ON inf.id = i.influencer_id
  LEFT JOIN campaigns c ON c.id = i.campaign_id
`;

export const imageUrl = (id: string) => `/api/images/${id}/file`;

function toRecord(row: ImageRow): ImageRecord {
  return {
    id: row.id,
    url: imageUrl(row.id),
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    width: row.width,
    height: row.height,
    source: row.source,
    title: row.title,
    isReference: row.is_reference === 1,
    influencerId: row.influencer_id,
    influencerName: row.influencer_name,
    campaignId: row.campaign_id,
    campaignName: row.campaign_name,
    generationId: row.generation_id,
    createdAt: row.created_at,
  };
}

export interface NewImage {
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  source: ImageSource;
  title?: string;
  isReference?: boolean;
  influencerId?: string | null;
  campaignId?: string | null;
  generationId?: string | null;
}

export interface ImageListFilter {
  influencerId?: string;
  campaignId?: string;
  source?: ImageSource;
  reference?: boolean;
  unassigned?: boolean;
  limit: number;
  offset: number;
}

export function createImageRepo(db: DB) {
  return {
    create(input: NewImage): ImageRecord {
      const id = newId();
      db.prepare(
        /* sql */ `INSERT INTO images
          (id, storage_key, mime_type, size_bytes, width, height, source, title, is_reference, influencer_id, campaign_id, generation_id, created_at)
         VALUES (@id, @storageKey, @mimeType, @sizeBytes, @width, @height, @source, @title, @isReference, @influencerId, @campaignId, @generationId, @createdAt)`,
      ).run({
        id,
        storageKey: input.storageKey,
        mimeType: input.mimeType,
        sizeBytes: input.sizeBytes,
        width: input.width,
        height: input.height,
        source: input.source,
        title: input.title ?? '',
        isReference: input.isReference ? 1 : 0,
        influencerId: input.influencerId ?? null,
        campaignId: input.campaignId ?? null,
        generationId: input.generationId ?? null,
        createdAt: nowIso(),
      });
      return this.get(id)!;
    },

    get(id: string): ImageRecord | null {
      const row = db.prepare(`${SELECT} WHERE i.id = ?`).get(id) as ImageRow | undefined;
      return row ? toRecord(row) : null;
    },

    storageInfo(id: string): { storageKey: string; mimeType: string; sizeBytes: number } | null {
      const row = db.prepare('SELECT storage_key, mime_type, size_bytes FROM images WHERE id = ?').get(id) as
        | { storage_key: string; mime_type: string; size_bytes: number }
        | undefined;
      return row ? { storageKey: row.storage_key, mimeType: row.mime_type, sizeBytes: row.size_bytes } : null;
    },

    list(filter: ImageListFilter): { items: ImageRecord[]; total: number } {
      const where: string[] = [];
      const params: Record<string, unknown> = {};
      if (filter.influencerId) {
        where.push('i.influencer_id = @influencerId');
        params.influencerId = filter.influencerId;
      }
      if (filter.campaignId) {
        where.push('i.campaign_id = @campaignId');
        params.campaignId = filter.campaignId;
      }
      if (filter.source) {
        where.push('i.source = @source');
        params.source = filter.source;
      }
      if (filter.reference !== undefined) {
        where.push('i.is_reference = @reference');
        params.reference = filter.reference ? 1 : 0;
      }
      if (filter.unassigned) where.push('i.influencer_id IS NULL');
      const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
      const total = (db.prepare(`SELECT COUNT(*) AS n FROM images i ${clause}`).get(params) as { n: number }).n;
      const rows = db
        .prepare(`${SELECT} ${clause} ORDER BY i.created_at DESC, i.rowid DESC LIMIT @limit OFFSET @offset`)
        .all({ ...params, limit: filter.limit, offset: filter.offset }) as ImageRow[];
      return { items: rows.map(toRecord), total };
    },

    recent(limit: number): ImageRecord[] {
      return (db.prepare(`${SELECT} ORDER BY i.created_at DESC, i.rowid DESC LIMIT ?`).all(limit) as ImageRow[]).map(
        toRecord,
      );
    },

    update(
      id: string,
      patch: { influencerId?: string | null; campaignId?: string | null; isReference?: boolean; title?: string },
    ): ImageRecord | null {
      const sets: string[] = [];
      const params: Record<string, unknown> = { id };
      if (patch.influencerId !== undefined) {
        sets.push('influencer_id = @influencerId');
        params.influencerId = patch.influencerId;
        // Uma imagem sem personagem não pode ser referência de identidade.
        if (patch.influencerId === null) sets.push('is_reference = 0');
      }
      if (patch.campaignId !== undefined) {
        sets.push('campaign_id = @campaignId');
        params.campaignId = patch.campaignId;
      }
      if (patch.isReference !== undefined && !(patch.influencerId === null)) {
        sets.push('is_reference = @isReference');
        params.isReference = patch.isReference ? 1 : 0;
      }
      if (patch.title !== undefined) {
        sets.push('title = @title');
        params.title = patch.title;
      }
      if (sets.length) db.prepare(`UPDATE images SET ${sets.join(', ')} WHERE id = @id`).run(params);
      return this.get(id);
    },

    /** Remove o registro e devolve a chave do arquivo para exclusão no storage. */
    delete(id: string): string | null {
      const info = this.storageInfo(id);
      if (!info) return null;
      db.prepare('DELETE FROM images WHERE id = ?').run(id);
      return info.storageKey;
    },

    /** Referências de identidade de um personagem (mais recentes primeiro). */
    references(influencerId: string, limit: number): { id: string; storageKey: string; mimeType: string }[] {
      return (
        db
          .prepare(
            'SELECT id, storage_key, mime_type FROM images WHERE influencer_id = ? AND is_reference = 1 ORDER BY created_at DESC LIMIT ?',
          )
          .all(influencerId, limit) as { id: string; storage_key: string; mime_type: string }[]
      ).map((r) => ({ id: r.id, storageKey: r.storage_key, mimeType: r.mime_type }));
    },

    countReferences(influencerId: string): number {
      return (
        db.prepare('SELECT COUNT(*) AS n FROM images WHERE influencer_id = ? AND is_reference = 1').get(influencerId) as {
          n: number;
        }
      ).n;
    },

    idsByInfluencer(influencerId: string): string[] {
      return (db.prepare('SELECT id FROM images WHERE influencer_id = ?').all(influencerId) as { id: string }[]).map(
        (r) => r.id,
      );
    },

    usage(id: string): { contents: { id: string; title: string }[]; mainOf: { id: string; name: string }[] } {
      return {
        contents: db.prepare('SELECT id, title FROM contents WHERE image_id = ?').all(id) as { id: string; title: string }[],
        mainOf: db.prepare('SELECT id, name FROM influencers WHERE main_image_id = ?').all(id) as { id: string; name: string }[],
      };
    },

    counts(): { total: number; generated: number; uploaded: number } {
      return db
        .prepare(
          "SELECT COUNT(*) AS total, COALESCE(SUM(source = 'generated'), 0) AS generated, COALESCE(SUM(source = 'upload'), 0) AS uploaded FROM images",
        )
        .get() as { total: number; generated: number; uploaded: number };
    },

    exists(id: string): boolean {
      return !!db.prepare('SELECT 1 FROM images WHERE id = ?').get(id);
    },
  };
}

export type ImageRepo = ReturnType<typeof createImageRepo>;
