import type { ContentInput, ContentRecord, ContentStatus } from '@nexus/shared';
import type { DB } from '../db/database';
import { newId, nowIso } from '../lib/util';

interface ContentRow {
  id: string;
  title: string;
  influencer_id: string | null;
  campaign_id: string | null;
  description: string;
  prompt: string;
  image_id: string | null;
  category: string;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
  influencer_name: string | null;
  campaign_name: string | null;
}

const SELECT = /* sql */ `
  SELECT ct.*, inf.name AS influencer_name, c.product_name AS campaign_name
  FROM contents ct
  LEFT JOIN influencers inf ON inf.id = ct.influencer_id
  LEFT JOIN campaigns c ON c.id = ct.campaign_id
`;

function toRecord(row: ContentRow): ContentRecord {
  return {
    id: row.id,
    title: row.title,
    influencerId: row.influencer_id,
    influencerName: row.influencer_name,
    campaignId: row.campaign_id,
    campaignName: row.campaign_name,
    description: row.description,
    prompt: row.prompt,
    imageId: row.image_id,
    category: row.category,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface ContentListFilter {
  influencerId?: string;
  campaignId?: string;
  status?: ContentStatus;
  category?: string;
}

export function createContentRepo(db: DB) {
  return {
    list(filter: ContentListFilter): ContentRecord[] {
      const where: string[] = [];
      const params: Record<string, unknown> = {};
      for (const [key, column] of [
        ['influencerId', 'ct.influencer_id'],
        ['campaignId', 'ct.campaign_id'],
        ['status', 'ct.status'],
        ['category', 'ct.category'],
      ] as const) {
        if (filter[key]) {
          where.push(`${column} = @${key}`);
          params[key] = filter[key];
        }
      }
      const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
      return (db.prepare(`${SELECT} ${clause} ORDER BY ct.updated_at DESC`).all(params) as ContentRow[]).map(toRecord);
    },

    recent(limit: number): ContentRecord[] {
      return (
        db.prepare(`${SELECT} WHERE ct.status != 'archived' ORDER BY ct.updated_at DESC LIMIT ?`).all(limit) as ContentRow[]
      ).map(toRecord);
    },

    get(id: string): ContentRecord | null {
      const row = db.prepare(`${SELECT} WHERE ct.id = ?`).get(id) as ContentRow | undefined;
      return row ? toRecord(row) : null;
    },

    exists(id: string): boolean {
      return !!db.prepare('SELECT 1 FROM contents WHERE id = ?').get(id);
    },

    create(input: ContentInput): ContentRecord {
      const id = newId();
      const now = nowIso();
      db.prepare(
        /* sql */ `INSERT INTO contents
          (id, title, influencer_id, campaign_id, description, prompt, image_id, category, status, created_at, updated_at)
         VALUES (@id, @title, @influencerId, @campaignId, @description, @prompt, @imageId, @category, @status, @now, @now)`,
      ).run({ id, ...input, now });
      return this.get(id)!;
    },

    update(id: string, input: ContentInput): ContentRecord | null {
      const result = db
        .prepare(
          /* sql */ `UPDATE contents SET
            title = @title, influencer_id = @influencerId, campaign_id = @campaignId, description = @description,
            prompt = @prompt, image_id = @imageId, category = @category, status = @status, updated_at = @now
           WHERE id = @id`,
        )
        .run({ id, ...input, now: nowIso() });
      return result.changes ? this.get(id) : null;
    },

    attachGeneratedImage(id: string, imageId: string, prompt: string): void {
      db.prepare(
        "UPDATE contents SET image_id = ?, prompt = CASE WHEN prompt = '' THEN ? ELSE prompt END, updated_at = ? WHERE id = ?",
      ).run(imageId, prompt, nowIso(), id);
    },

    delete(id: string): boolean {
      return db.prepare('DELETE FROM contents WHERE id = ?').run(id).changes > 0;
    },

    countByStatus(): Record<ContentStatus, number> {
      const base: Record<ContentStatus, number> = { draft: 0, in_production: 0, done: 0, archived: 0 };
      for (const row of db.prepare('SELECT status, COUNT(*) AS n FROM contents GROUP BY status').all() as {
        status: ContentStatus;
        n: number;
      }[]) {
        base[row.status] = row.n;
      }
      return base;
    },
  };
}

export type ContentRepo = ReturnType<typeof createContentRepo>;
