import { randomUUID } from 'node:crypto';
import type { ContentStatus } from '../../shared/options';
import type { ContentInput } from '../../shared/schemas';
import type { ContentItem } from '../../shared/types';
import { nowIso, type Db } from '../db/database';

interface ContentRow {
  id: string;
  title: string;
  influencer_id: string | null;
  campaign_id: string | null;
  description: string;
  prompt: string;
  media_id: string | null;
  category: string;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
}

const toContent = (r: ContentRow): ContentItem => ({
  id: r.id,
  title: r.title,
  influencerId: r.influencer_id,
  campaignId: r.campaign_id,
  description: r.description,
  prompt: r.prompt,
  mediaId: r.media_id,
  category: r.category as ContentItem['category'],
  status: r.status,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

export interface ContentFilter {
  influencerId?: string;
  campaignId?: string;
  status?: ContentStatus;
  category?: string;
  q?: string;
}

export class ContentsRepository {
  constructor(private readonly db: Db) {}

  list(filter: ContentFilter = {}): ContentItem[] {
    const where: string[] = [];
    const params: Record<string, string> = {};
    if (filter.influencerId) {
      where.push('influencer_id = $inf');
      params.inf = filter.influencerId;
    }
    if (filter.campaignId) {
      where.push('campaign_id = $camp');
      params.camp = filter.campaignId;
    }
    if (filter.status) {
      where.push('status = $status');
      params.status = filter.status;
    }
    if (filter.category) {
      where.push('category = $category');
      params.category = filter.category;
    }
    if (filter.q?.trim()) {
      where.push(`(title LIKE $q ESCAPE '\\' OR description LIKE $q ESCAPE '\\')`);
      params.q = `%${filter.q.trim().replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
    }
    const sql = `SELECT * FROM contents ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY updated_at DESC LIMIT 500`;
    return (this.db.prepare(sql).all(params) as unknown as ContentRow[]).map(toContent);
  }

  get(id: string): ContentItem | undefined {
    const row = this.db.prepare('SELECT * FROM contents WHERE id = ?').get(id) as ContentRow | undefined;
    return row ? toContent(row) : undefined;
  }

  create(input: ContentInput): ContentItem {
    const id = randomUUID();
    const now = nowIso();
    this.db
      .prepare(
        `INSERT INTO contents (id, title, influencer_id, campaign_id, description, prompt, media_id, category, status, created_at, updated_at)
         VALUES ($id, $title, $inf, $camp, $desc, $prompt, $media, $category, $status, $now, $now)`,
      )
      .run({
        id,
        title: input.title,
        inf: input.influencerId,
        camp: input.campaignId,
        desc: input.description,
        prompt: input.prompt,
        media: input.mediaId,
        category: input.category,
        status: input.status,
        now,
      });
    return this.get(id)!;
  }

  update(id: string, patch: Partial<ContentInput>): ContentItem | undefined {
    const current = this.get(id);
    if (!current) return undefined;
    const next = { ...current };
    for (const [k, v] of Object.entries(patch)) if (v !== undefined) (next as Record<string, unknown>)[k] = v;
    this.db
      .prepare(
        `UPDATE contents SET title = $title, influencer_id = $inf, campaign_id = $camp, description = $desc, prompt = $prompt,
          media_id = $media, category = $category, status = $status, updated_at = $now WHERE id = $id`,
      )
      .run({
        id,
        title: next.title,
        inf: next.influencerId,
        camp: next.campaignId,
        desc: next.description,
        prompt: next.prompt,
        media: next.mediaId,
        category: next.category,
        status: next.status,
        now: nowIso(),
      });
    return this.get(id);
  }

  delete(id: string): boolean {
    return Number(this.db.prepare('DELETE FROM contents WHERE id = ?').run(id).changes) > 0;
  }

  countsByStatus(): Record<ContentStatus, number> {
    const rows = this.db.prepare('SELECT status, COUNT(*) AS n FROM contents GROUP BY status').all() as Array<{ status: ContentStatus; n: number }>;
    const out: Record<ContentStatus, number> = { draft: 0, in_production: 0, done: 0, archived: 0 };
    for (const r of rows) out[r.status] = Number(r.n);
    return out;
  }
}
