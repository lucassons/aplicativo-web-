import {
  DEFAULT_APPEARANCE,
  buildIdentitySheet,
  type Appearance,
  type Influencer,
  type InfluencerInput,
  type InfluencerStatus,
  type InfluencerSummary,
  type Personality,
} from '@nexus/shared';
import type { DB } from '../db/database';
import { newId, nowIso, safeJsonParse } from '../lib/util';

interface InfluencerRow {
  id: string;
  name: string;
  handle: string;
  bio: string;
  age: number;
  niche: string;
  niche_details: string;
  personality: string;
  appearance: string;
  identity_notes: string;
  status: InfluencerStatus;
  main_image_id: string | null;
  created_at: string;
  updated_at: string;
  image_count: number;
}

const SELECT = /* sql */ `
  SELECT inf.*,
         (SELECT COUNT(*) FROM images i WHERE i.influencer_id = inf.id) AS image_count
  FROM influencers inf
`;

function parseAppearance(json: string): Appearance {
  // Mescla com os padrões para tolerar registros antigos sem campos novos.
  return { ...DEFAULT_APPEARANCE, ...safeJsonParse<Partial<Appearance>>(json, {}) };
}

function parsePersonality(json: string): Personality {
  return { traits: [], description: '', ...safeJsonParse<Partial<Personality>>(json, {}) };
}

function toSummary(row: InfluencerRow): InfluencerSummary {
  return {
    id: row.id,
    name: row.name,
    handle: row.handle,
    age: row.age,
    niche: row.niche,
    status: row.status,
    mainImageId: row.main_image_id,
    appearance: parseAppearance(row.appearance),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    imageCount: row.image_count,
  };
}

export interface InfluencerListFilter {
  status: 'active' | 'archived' | 'all';
  q?: string;
  niche?: string;
}

export function createInfluencerRepo(db: DB) {
  const getRow = (id: string) => db.prepare(`${SELECT} WHERE inf.id = ?`).get(id) as InfluencerRow | undefined;

  function toDetail(row: InfluencerRow): Influencer {
    const summary = toSummary(row);
    const personality = parsePersonality(row.personality);
    const referenceIds = (
      db
        .prepare('SELECT id FROM images WHERE influencer_id = ? AND is_reference = 1 ORDER BY created_at DESC')
        .all(row.id) as { id: string }[]
    ).map((r) => r.id);
    const stats = db
      .prepare(
        /* sql */ `SELECT
          (SELECT COUNT(*) FROM images WHERE influencer_id = @id) AS images,
          (SELECT COUNT(*) FROM images WHERE influencer_id = @id AND is_reference = 1) AS refs,
          (SELECT COUNT(*) FROM contents WHERE influencer_id = @id) AS contents,
          (SELECT COUNT(*) FROM campaigns WHERE influencer_id = @id) AS campaigns,
          (SELECT COUNT(*) FROM generations WHERE influencer_id = @id) AS generations`,
      )
      .get({ id: row.id }) as { images: number; refs: number; contents: number; campaigns: number; generations: number };

    return {
      ...summary,
      bio: row.bio,
      nicheDetails: row.niche_details,
      personality,
      identityNotes: row.identity_notes,
      identity: buildIdentitySheet(
        {
          name: row.name,
          age: row.age,
          niche: row.niche,
          nicheDetails: row.niche_details,
          appearance: summary.appearance,
          personality,
          identityNotes: row.identity_notes,
        },
        referenceIds,
      ),
      stats: {
        images: stats.images,
        references: stats.refs,
        contents: stats.contents,
        campaigns: stats.campaigns,
        generations: stats.generations,
      },
    };
  }

  return {
    list(filter: InfluencerListFilter): InfluencerSummary[] {
      const where: string[] = [];
      const params: Record<string, unknown> = {};
      if (filter.status !== 'all') {
        where.push('inf.status = @status');
        params.status = filter.status;
      }
      if (filter.niche) {
        where.push('inf.niche = @niche');
        params.niche = filter.niche;
      }
      if (filter.q) {
        where.push("(inf.name LIKE @q ESCAPE '\\' OR inf.handle LIKE @q ESCAPE '\\' OR inf.bio LIKE @q ESCAPE '\\')");
        params.q = `%${filter.q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
      }
      const sql = `${SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY inf.updated_at DESC`;
      return (db.prepare(sql).all(params) as InfluencerRow[]).map(toSummary);
    },

    recent(limit: number): InfluencerSummary[] {
      return (
        db.prepare(`${SELECT} WHERE inf.status = 'active' ORDER BY inf.updated_at DESC LIMIT ?`).all(limit) as InfluencerRow[]
      ).map(toSummary);
    },

    get(id: string): Influencer | null {
      const row = getRow(id);
      return row ? toDetail(row) : null;
    },

    exists(id: string): boolean {
      return !!db.prepare('SELECT 1 FROM influencers WHERE id = ?').get(id);
    },

    handleTaken(handle: string, excludeId?: string): boolean {
      return !!db
        .prepare('SELECT 1 FROM influencers WHERE handle = ? COLLATE NOCASE AND id IS NOT ?')
        .get(handle, excludeId ?? null);
    },

    create(input: InfluencerInput): Influencer {
      const id = newId();
      const now = nowIso();
      db.prepare(
        /* sql */ `INSERT INTO influencers
          (id, name, handle, bio, age, niche, niche_details, personality, appearance, identity_notes, status, created_at, updated_at)
         VALUES (@id, @name, @handle, @bio, @age, @niche, @nicheDetails, @personality, @appearance, @identityNotes, 'active', @now, @now)`,
      ).run({
        id,
        name: input.name,
        handle: input.handle,
        bio: input.bio,
        age: input.age,
        niche: input.niche,
        nicheDetails: input.nicheDetails,
        personality: JSON.stringify(input.personality),
        appearance: JSON.stringify(input.appearance),
        identityNotes: input.identityNotes,
        now,
      });
      return this.get(id)!;
    },

    update(id: string, input: InfluencerInput): Influencer | null {
      const result = db
        .prepare(
          /* sql */ `UPDATE influencers SET
            name = @name, handle = @handle, bio = @bio, age = @age, niche = @niche, niche_details = @nicheDetails,
            personality = @personality, appearance = @appearance, identity_notes = @identityNotes, updated_at = @now
           WHERE id = @id`,
        )
        .run({
          id,
          name: input.name,
          handle: input.handle,
          bio: input.bio,
          age: input.age,
          niche: input.niche,
          nicheDetails: input.nicheDetails,
          personality: JSON.stringify(input.personality),
          appearance: JSON.stringify(input.appearance),
          identityNotes: input.identityNotes,
          now: nowIso(),
        });
      return result.changes ? this.get(id) : null;
    },

    setStatus(id: string, status: InfluencerStatus): Influencer | null {
      const result = db.prepare('UPDATE influencers SET status = ?, updated_at = ? WHERE id = ?').run(status, nowIso(), id);
      return result.changes ? this.get(id) : null;
    },

    setMainImage(id: string, imageId: string | null): void {
      db.prepare('UPDATE influencers SET main_image_id = ?, updated_at = ? WHERE id = ?').run(imageId, nowIso(), id);
    },

    touch(id: string): void {
      db.prepare('UPDATE influencers SET updated_at = ? WHERE id = ?').run(nowIso(), id);
    },

    delete(id: string): boolean {
      return db.prepare('DELETE FROM influencers WHERE id = ?').run(id).changes > 0;
    },

    counts(): { active: number; archived: number } {
      return db
        .prepare(
          "SELECT COALESCE(SUM(status = 'active'), 0) AS active, COALESCE(SUM(status = 'archived'), 0) AS archived FROM influencers",
        )
        .get() as { active: number; archived: number };
    },

    /** Dados mínimos para montar prompts (inclui arquivados). */
    rawInput(id: string): (InfluencerInput & { id: string }) | null {
      const row = getRow(id);
      if (!row) return null;
      return {
        id: row.id,
        name: row.name,
        handle: row.handle,
        bio: row.bio,
        age: row.age,
        niche: row.niche as InfluencerInput['niche'],
        nicheDetails: row.niche_details,
        personality: parsePersonality(row.personality),
        appearance: parseAppearance(row.appearance),
        identityNotes: row.identity_notes,
      };
    },
  };
}

export type InfluencerRepo = ReturnType<typeof createInfluencerRepo>;
