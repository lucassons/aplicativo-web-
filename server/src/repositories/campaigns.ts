import type { CampaignInput, CampaignRecord, CampaignStatus } from '@nexus/shared';
import type { DB } from '../db/database';
import { newId, nowIso } from '../lib/util';

interface CampaignRow {
  id: string;
  product_name: string;
  brand: string;
  category: string;
  affiliate_url: string;
  influencer_id: string | null;
  description: string;
  status: CampaignStatus;
  created_at: string;
  updated_at: string;
  influencer_name: string | null;
  content_count: number;
  image_count: number;
}

const SELECT = /* sql */ `
  SELECT c.*, inf.name AS influencer_name,
         (SELECT COUNT(*) FROM contents ct WHERE ct.campaign_id = c.id) AS content_count,
         (SELECT COUNT(*) FROM images i WHERE i.campaign_id = c.id) AS image_count
  FROM campaigns c
  LEFT JOIN influencers inf ON inf.id = c.influencer_id
`;

function toRecord(row: CampaignRow): CampaignRecord {
  return {
    id: row.id,
    productName: row.product_name,
    brand: row.brand,
    category: row.category,
    affiliateUrl: row.affiliate_url,
    influencerId: row.influencer_id,
    influencerName: row.influencer_name,
    description: row.description,
    status: row.status,
    contentCount: row.content_count,
    imageCount: row.image_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function createCampaignRepo(db: DB) {
  return {
    list(filter: { influencerId?: string; status?: CampaignStatus }): CampaignRecord[] {
      const where: string[] = [];
      const params: Record<string, unknown> = {};
      if (filter.influencerId) {
        where.push('c.influencer_id = @influencerId');
        params.influencerId = filter.influencerId;
      }
      if (filter.status) {
        where.push('c.status = @status');
        params.status = filter.status;
      }
      const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
      return (db.prepare(`${SELECT} ${clause} ORDER BY c.updated_at DESC`).all(params) as CampaignRow[]).map(toRecord);
    },

    recent(limit: number): CampaignRecord[] {
      return (
        db.prepare(`${SELECT} WHERE c.status != 'ended' ORDER BY c.updated_at DESC LIMIT ?`).all(limit) as CampaignRow[]
      ).map(toRecord);
    },

    get(id: string): CampaignRecord | null {
      const row = db.prepare(`${SELECT} WHERE c.id = ?`).get(id) as CampaignRow | undefined;
      return row ? toRecord(row) : null;
    },

    exists(id: string): boolean {
      return !!db.prepare('SELECT 1 FROM campaigns WHERE id = ?').get(id);
    },

    create(input: CampaignInput): CampaignRecord {
      const id = newId();
      const now = nowIso();
      db.prepare(
        /* sql */ `INSERT INTO campaigns
          (id, product_name, brand, category, affiliate_url, influencer_id, description, status, created_at, updated_at)
         VALUES (@id, @productName, @brand, @category, @affiliateUrl, @influencerId, @description, @status, @now, @now)`,
      ).run({ id, ...input, now });
      return this.get(id)!;
    },

    update(id: string, input: CampaignInput): CampaignRecord | null {
      const result = db
        .prepare(
          /* sql */ `UPDATE campaigns SET
            product_name = @productName, brand = @brand, category = @category, affiliate_url = @affiliateUrl,
            influencer_id = @influencerId, description = @description, status = @status, updated_at = @now
           WHERE id = @id`,
        )
        .run({ id, ...input, now: nowIso() });
      return result.changes ? this.get(id) : null;
    },

    delete(id: string): boolean {
      return db.prepare('DELETE FROM campaigns WHERE id = ?').run(id).changes > 0;
    },

    countByStatus(): Record<CampaignStatus, number> {
      const base: Record<CampaignStatus, number> = { planned: 0, in_production: 0, published: 0, ended: 0 };
      for (const row of db.prepare('SELECT status, COUNT(*) AS n FROM campaigns GROUP BY status').all() as {
        status: CampaignStatus;
        n: number;
      }[]) {
        base[row.status] = row.n;
      }
      return base;
    },
  };
}

export type CampaignRepo = ReturnType<typeof createCampaignRepo>;
