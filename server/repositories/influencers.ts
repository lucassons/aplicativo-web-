import { randomUUID } from 'node:crypto';
import type { InfluencerStatus } from '../../shared/options';
import { appearanceSchema, DEFAULT_APPEARANCE, type InfluencerInput, type InfluencerUpdate } from '../../shared/schemas';
import type { Influencer, InfluencerSummary } from '../../shared/types';
import { nowIso, type Db } from '../db/database';

interface InfluencerRow {
  id: string;
  stage_name: string;
  handle: string;
  bio: string;
  age: number;
  niche: string;
  niche_detail: string;
  personality_traits: string;
  personality_notes: string;
  appearance: string;
  free_description: string;
  identity_notes: string;
  status: InfluencerStatus;
  main_image_id: string | null;
  created_at: string;
  updated_at: string;
  image_count?: number;
  reference_count?: number;
  content_count?: number;
  campaign_count?: number;
}

function parseJson<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function toInfluencer(row: InfluencerRow): Influencer {
  const appearance = appearanceSchema.safeParse(parseJson(row.appearance, {}));
  return {
    id: row.id,
    stageName: row.stage_name,
    handle: row.handle,
    bio: row.bio,
    age: Number(row.age),
    niche: row.niche as Influencer['niche'],
    nicheDetail: row.niche_detail,
    personalityTraits: parseJson(row.personality_traits, []),
    personalityNotes: row.personality_notes,
    appearance: appearance.success ? appearance.data : { ...DEFAULT_APPEARANCE },
    freeDescription: row.free_description,
    identityNotes: row.identity_notes,
    status: row.status,
    mainImageId: row.main_image_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toSummary(row: InfluencerRow): InfluencerSummary {
  return {
    ...toInfluencer(row),
    imageCount: Number(row.image_count ?? 0),
    referenceCount: Number(row.reference_count ?? 0),
    contentCount: Number(row.content_count ?? 0),
    campaignCount: Number(row.campaign_count ?? 0),
  };
}

const SUMMARY_SELECT = `
  SELECT i.*,
    (SELECT COUNT(*) FROM media m WHERE m.influencer_id = i.id) AS image_count,
    (SELECT COUNT(*) FROM media m WHERE m.influencer_id = i.id AND m.is_reference = 1) AS reference_count,
    (SELECT COUNT(*) FROM contents c WHERE c.influencer_id = i.id) AS content_count,
    (SELECT COUNT(*) FROM campaigns g WHERE g.influencer_id = i.id) AS campaign_count
  FROM influencers i`;

export interface InfluencerListFilter {
  status?: InfluencerStatus | 'all';
  q?: string;
  limit?: number;
}

export class InfluencersRepository {
  constructor(private readonly db: Db) {}

  list(filter: InfluencerListFilter = {}): InfluencerSummary[] {
    const where: string[] = [];
    const params: Record<string, string | number> = {};
    if (filter.status && filter.status !== 'all') {
      where.push('i.status = $status');
      params.status = filter.status;
    }
    if (filter.q?.trim()) {
      where.push(`(i.stage_name LIKE $q ESCAPE '\\' OR i.handle LIKE $q ESCAPE '\\' OR i.niche_detail LIKE $q ESCAPE '\\')`);
      params.q = `%${filter.q.trim().replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
    }
    params.limit = Math.min(Math.max(filter.limit ?? 500, 1), 500);
    const sql = `${SUMMARY_SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY i.updated_at DESC LIMIT $limit`;
    return (this.db.prepare(sql).all(params) as unknown as InfluencerRow[]).map(toSummary);
  }

  get(id: string): Influencer | undefined {
    const row = this.db.prepare('SELECT * FROM influencers WHERE id = ?').get(id) as InfluencerRow | undefined;
    return row ? toInfluencer(row) : undefined;
  }

  getSummary(id: string): InfluencerSummary | undefined {
    const row = this.db.prepare(`${SUMMARY_SELECT} WHERE i.id = ?`).get(id) as InfluencerRow | undefined;
    return row ? toSummary(row) : undefined;
  }

  handleExists(handle: string, excludeId?: string): boolean {
    const row = excludeId
      ? this.db.prepare('SELECT 1 AS x FROM influencers WHERE handle = ? AND id <> ?').get(handle, excludeId)
      : this.db.prepare('SELECT 1 AS x FROM influencers WHERE handle = ?').get(handle);
    return Boolean(row);
  }

  /** Gera um identificador único derivado de `base` (ex.: luna.vale → luna.vale_2). */
  uniqueHandle(base: string): string {
    const clean = base.replace(/[^a-z0-9._]/g, '').slice(0, 26).replace(/[._]+$/, '') || 'personagem';
    if (!this.handleExists(clean)) return clean;
    for (let i = 2; i < 1000; i += 1) {
      const candidate = `${clean}_${i}`;
      if (!this.handleExists(candidate)) return candidate;
    }
    return `${clean}_${randomUUID().slice(0, 4)}`;
  }

  create(input: InfluencerInput): Influencer {
    const id = randomUUID();
    const now = nowIso();
    this.db
      .prepare(
        `INSERT INTO influencers (id, stage_name, handle, bio, age, niche, niche_detail, personality_traits, personality_notes,
          appearance, free_description, identity_notes, status, main_image_id, created_at, updated_at)
         VALUES ($id, $stage_name, $handle, $bio, $age, $niche, $niche_detail, $personality_traits, $personality_notes,
          $appearance, $free_description, $identity_notes, 'active', NULL, $now, $now)`,
      )
      .run({
        id,
        stage_name: input.stageName,
        handle: input.handle,
        bio: input.bio,
        age: input.age,
        niche: input.niche,
        niche_detail: input.nicheDetail,
        personality_traits: JSON.stringify(input.personalityTraits),
        personality_notes: input.personalityNotes,
        appearance: JSON.stringify(input.appearance),
        free_description: input.freeDescription,
        identity_notes: input.identityNotes,
        now,
      });
    return this.get(id)!;
  }

  update(id: string, patch: InfluencerUpdate): Influencer | undefined {
    const current = this.get(id);
    if (!current) return undefined;
    const next = { ...current, ...stripUndefined(patch) };
    this.db
      .prepare(
        `UPDATE influencers SET stage_name = $stage_name, handle = $handle, bio = $bio, age = $age, niche = $niche,
          niche_detail = $niche_detail, personality_traits = $personality_traits, personality_notes = $personality_notes,
          appearance = $appearance, free_description = $free_description, identity_notes = $identity_notes,
          status = $status, main_image_id = $main_image_id, updated_at = $now
         WHERE id = $id`,
      )
      .run({
        id,
        stage_name: next.stageName,
        handle: next.handle,
        bio: next.bio,
        age: next.age,
        niche: next.niche,
        niche_detail: next.nicheDetail,
        personality_traits: JSON.stringify(next.personalityTraits),
        personality_notes: next.personalityNotes,
        appearance: JSON.stringify(next.appearance),
        free_description: next.freeDescription,
        identity_notes: next.identityNotes,
        status: next.status,
        main_image_id: next.mainImageId,
        now: nowIso(),
      });
    return this.get(id);
  }

  setMainImage(id: string, mediaId: string | null): void {
    this.db.prepare('UPDATE influencers SET main_image_id = ?, updated_at = ? WHERE id = ?').run(mediaId, nowIso(), id);
  }

  /** Remove a referência à imagem principal quando a mídia é excluída. */
  clearMainImage(mediaId: string): void {
    this.db.prepare('UPDATE influencers SET main_image_id = NULL WHERE main_image_id = ?').run(mediaId);
  }

  delete(id: string): boolean {
    return Number(this.db.prepare('DELETE FROM influencers WHERE id = ?').run(id).changes) > 0;
  }

  counts(): { total: number; active: number; archived: number } {
    const row = this.db
      .prepare(
        `SELECT COUNT(*) AS total,
           SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active,
           SUM(CASE WHEN status = 'archived' THEN 1 ELSE 0 END) AS archived
         FROM influencers`,
      )
      .get() as { total: number; active: number | null; archived: number | null };
    return { total: Number(row.total), active: Number(row.active ?? 0), archived: Number(row.archived ?? 0) };
  }
}

function stripUndefined<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as Partial<T>;
}
