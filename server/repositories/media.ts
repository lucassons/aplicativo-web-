import type { GenerationInfo, MediaItem, MediaKind } from '../../shared/types';
import { nowIso, type Db } from '../db/database';

interface MediaRow {
  id: string;
  kind: MediaKind;
  storage_key: string;
  mime_type: string;
  width: number | null;
  height: number | null;
  size_bytes: number;
  sha256: string;
  influencer_id: string | null;
  campaign_id: string | null;
  caption: string;
  is_reference: number;
  reference_authorized_at: string | null;
  generation: string | null;
  created_at: string;
}

export interface MediaRecord extends MediaItem {
  storageKey: string;
  sha256: string;
}

function toMedia(row: MediaRow): MediaRecord {
  let generation: GenerationInfo | null = null;
  if (row.generation) {
    try {
      generation = JSON.parse(row.generation) as GenerationInfo;
    } catch {
      generation = null;
    }
  }
  return {
    id: row.id,
    kind: row.kind,
    mimeType: row.mime_type,
    width: row.width === null ? null : Number(row.width),
    height: row.height === null ? null : Number(row.height),
    sizeBytes: Number(row.size_bytes),
    influencerId: row.influencer_id,
    campaignId: row.campaign_id,
    caption: row.caption,
    isReference: Number(row.is_reference) === 1,
    referenceAuthorizedAt: row.reference_authorized_at,
    generation,
    createdAt: row.created_at,
    url: `/api/media/${row.id}/file`,
    storageKey: row.storage_key,
    sha256: row.sha256,
  };
}

/** Remove campos internos antes de enviar ao navegador. */
export function publicMedia(m: MediaRecord): MediaItem {
  const { storageKey: _k, sha256: _s, ...rest } = m;
  return rest;
}

export interface MediaFilter {
  influencerId?: string | 'none';
  campaignId?: string | 'none';
  kind?: MediaKind;
  reference?: boolean;
  limit?: number;
  offset?: number;
}

export interface NewMedia {
  id: string;
  kind: MediaKind;
  storageKey: string;
  mimeType: string;
  width: number | null;
  height: number | null;
  sizeBytes: number;
  sha256: string;
  influencerId: string | null;
  campaignId: string | null;
  caption?: string;
  isReference?: boolean;
  generation?: GenerationInfo | null;
}

export class MediaRepository {
  constructor(private readonly db: Db) {}

  private where(filter: MediaFilter) {
    const where: string[] = [];
    const params: Record<string, string | number> = {};
    if (filter.influencerId === 'none') where.push('influencer_id IS NULL');
    else if (filter.influencerId) {
      where.push('influencer_id = $influencer');
      params.influencer = filter.influencerId;
    }
    if (filter.campaignId === 'none') where.push('campaign_id IS NULL');
    else if (filter.campaignId) {
      where.push('campaign_id = $campaign');
      params.campaign = filter.campaignId;
    }
    if (filter.kind) {
      where.push('kind = $kind');
      params.kind = filter.kind;
    }
    if (filter.reference !== undefined) {
      where.push('is_reference = $ref');
      params.ref = filter.reference ? 1 : 0;
    }
    return { clause: where.length ? `WHERE ${where.join(' AND ')}` : '', params };
  }

  list(filter: MediaFilter = {}): { items: MediaRecord[]; total: number } {
    const { clause, params } = this.where(filter);
    const limit = Math.min(Math.max(filter.limit ?? 60, 1), 200);
    const offset = Math.max(filter.offset ?? 0, 0);
    const rows = this.db
      .prepare(`SELECT * FROM media ${clause} ORDER BY created_at DESC, id DESC LIMIT $limit OFFSET $offset`)
      .all({ ...params, limit, offset }) as unknown as MediaRow[];
    const total = this.db.prepare(`SELECT COUNT(*) AS n FROM media ${clause}`).get(params) as { n: number };
    return { items: rows.map(toMedia), total: Number(total.n) };
  }

  get(id: string): MediaRecord | undefined {
    const row = this.db.prepare('SELECT * FROM media WHERE id = ?').get(id) as MediaRow | undefined;
    return row ? toMedia(row) : undefined;
  }

  /** Imagens que servem de referência visual de um personagem (referências autorizadas primeiro, depois a principal). */
  referencesFor(influencerId: string, mainImageId: string | null, limit: number): MediaRecord[] {
    const rows = this.db
      .prepare(
        `SELECT * FROM media WHERE influencer_id = $inf AND (is_reference = 1 OR id = $main)
         ORDER BY is_reference DESC, created_at DESC LIMIT $limit`,
      )
      .all({ inf: influencerId, main: mainImageId ?? '', limit }) as unknown as MediaRow[];
    return rows.map(toMedia);
  }

  create(m: NewMedia): MediaRecord {
    const now = nowIso();
    this.db
      .prepare(
        `INSERT INTO media (id, kind, storage_key, mime_type, width, height, size_bytes, sha256, influencer_id, campaign_id,
          caption, is_reference, reference_authorized_at, generation, created_at)
         VALUES ($id, $kind, $key, $mime, $w, $h, $size, $sha, $inf, $camp, $caption, $ref, $refAt, $gen, $now)`,
      )
      .run({
        id: m.id,
        kind: m.kind,
        key: m.storageKey,
        mime: m.mimeType,
        w: m.width,
        h: m.height,
        size: m.sizeBytes,
        sha: m.sha256,
        inf: m.influencerId,
        camp: m.campaignId,
        caption: m.caption ?? '',
        ref: m.isReference ? 1 : 0,
        refAt: m.isReference ? now : null,
        gen: m.generation ? JSON.stringify(m.generation) : null,
        now,
      });
    return this.get(m.id)!;
  }

  update(
    id: string,
    patch: { influencerId?: string | null; campaignId?: string | null; caption?: string; isReference?: boolean },
  ): MediaRecord | undefined {
    const current = this.get(id);
    if (!current) return undefined;
    const isReference = patch.isReference ?? current.isReference;
    const refAt = isReference ? (current.referenceAuthorizedAt ?? nowIso()) : null;
    this.db
      .prepare(
        `UPDATE media SET influencer_id = $inf, campaign_id = $camp, caption = $caption, is_reference = $ref,
          reference_authorized_at = $refAt WHERE id = $id`,
      )
      .run({
        id,
        inf: patch.influencerId !== undefined ? patch.influencerId : current.influencerId,
        camp: patch.campaignId !== undefined ? patch.campaignId : current.campaignId,
        caption: patch.caption ?? current.caption,
        ref: isReference ? 1 : 0,
        refAt,
      });
    return this.get(id);
  }

  delete(id: string): boolean {
    return Number(this.db.prepare('DELETE FROM media WHERE id = ?').run(id).changes) > 0;
  }

  idsForInfluencer(influencerId: string): MediaRecord[] {
    return (this.db.prepare('SELECT * FROM media WHERE influencer_id = ?').all(influencerId) as unknown as MediaRow[]).map(toMedia);
  }

  counts(): { total: number; generated: number; uploaded: number } {
    const row = this.db
      .prepare(
        `SELECT COUNT(*) AS total,
          SUM(CASE WHEN kind = 'generated' THEN 1 ELSE 0 END) AS generated,
          SUM(CASE WHEN kind = 'upload' THEN 1 ELSE 0 END) AS uploaded
         FROM media`,
      )
      .get() as { total: number; generated: number | null; uploaded: number | null };
    return { total: Number(row.total), generated: Number(row.generated ?? 0), uploaded: Number(row.uploaded ?? 0) };
  }
}
