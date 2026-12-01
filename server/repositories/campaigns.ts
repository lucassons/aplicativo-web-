import { randomUUID } from 'node:crypto';
import type { CampaignStatus } from '../../shared/options';
import type { CampaignInput } from '../../shared/schemas';
import type { Campaign } from '../../shared/types';
import { nowIso, type Db } from '../db/database';

interface CampaignRow {
  id: string;
  product_name: string;
  brand: string;
  category: string;
  network: string;
  affiliate_url: string;
  influencer_id: string | null;
  description: string;
  status: CampaignStatus;
  created_at: string;
  updated_at: string;
  content_count?: number;
  image_count?: number;
}

const toCampaign = (r: CampaignRow): Campaign => ({
  id: r.id,
  productName: r.product_name,
  brand: r.brand,
  category: r.category,
  network: r.network,
  affiliateUrl: r.affiliate_url,
  influencerId: r.influencer_id,
  description: r.description,
  status: r.status,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
  contentCount: Number(r.content_count ?? 0),
  imageCount: Number(r.image_count ?? 0),
});

const SELECT = `
  SELECT g.*,
    (SELECT COUNT(*) FROM contents c WHERE c.campaign_id = g.id) AS content_count,
    (SELECT COUNT(*) FROM media m WHERE m.campaign_id = g.id) AS image_count
  FROM campaigns g`;

export interface CampaignFilter {
  status?: CampaignStatus;
  influencerId?: string;
  q?: string;
}

export class CampaignsRepository {
  constructor(private readonly db: Db) {}

  list(filter: CampaignFilter = {}): Campaign[] {
    const where: string[] = [];
    const params: Record<string, string> = {};
    if (filter.status) {
      where.push('g.status = $status');
      params.status = filter.status;
    }
    if (filter.influencerId) {
      where.push('g.influencer_id = $inf');
      params.inf = filter.influencerId;
    }
    if (filter.q?.trim()) {
      where.push(`(g.product_name LIKE $q ESCAPE '\\' OR g.brand LIKE $q ESCAPE '\\' OR g.category LIKE $q ESCAPE '\\')`);
      params.q = `%${filter.q.trim().replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
    }
    const sql = `${SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY g.updated_at DESC LIMIT 500`;
    return (this.db.prepare(sql).all(params) as unknown as CampaignRow[]).map(toCampaign);
  }

  get(id: string): Campaign | undefined {
    const row = this.db.prepare(`${SELECT} WHERE g.id = ?`).get(id) as CampaignRow | undefined;
    return row ? toCampaign(row) : undefined;
  }

  create(input: CampaignInput): Campaign {
    const id = randomUUID();
    const now = nowIso();
    this.db
      .prepare(
        `INSERT INTO campaigns (id, product_name, brand, category, network, affiliate_url, influencer_id, description, status, created_at, updated_at)
         VALUES ($id, $product, $brand, $category, $network, $url, $inf, $desc, $status, $now, $now)`,
      )
      .run({
        id,
        product: input.productName,
        brand: input.brand,
        category: input.category,
        network: input.network,
        url: input.affiliateUrl,
        inf: input.influencerId,
        desc: input.description,
        status: input.status,
        now,
      });
    return this.get(id)!;
  }

  update(id: string, patch: Partial<CampaignInput>): Campaign | undefined {
    const current = this.get(id);
    if (!current) return undefined;
    const next = { ...current };
    for (const [k, v] of Object.entries(patch)) if (v !== undefined) (next as Record<string, unknown>)[k] = v;
    this.db
      .prepare(
        `UPDATE campaigns SET product_name = $product, brand = $brand, category = $category, network = $network,
          affiliate_url = $url, influencer_id = $inf, description = $desc, status = $status, updated_at = $now WHERE id = $id`,
      )
      .run({
        id,
        product: next.productName,
        brand: next.brand,
        category: next.category,
        network: next.network,
        url: next.affiliateUrl,
        inf: next.influencerId,
        desc: next.description,
        status: next.status,
        now: nowIso(),
      });
    return this.get(id);
  }

  delete(id: string): boolean {
    return Number(this.db.prepare('DELETE FROM campaigns WHERE id = ?').run(id).changes) > 0;
  }

  countsByStatus(): Record<CampaignStatus, number> {
    const rows = this.db.prepare('SELECT status, COUNT(*) AS n FROM campaigns GROUP BY status').all() as Array<{ status: CampaignStatus; n: number }>;
    const out: Record<CampaignStatus, number> = { planned: 0, in_production: 0, published: 0, ended: 0 };
    for (const r of rows) out[r.status] = Number(r.n);
    return out;
  }
}
