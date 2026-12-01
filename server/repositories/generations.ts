import { randomUUID } from 'node:crypto';
import type { GenerationRecord } from '../../shared/types';
import { nowIso, type Db } from '../db/database';

interface GenerationRow {
  id: string;
  influencer_id: string | null;
  status: GenerationRecord['status'];
  provider: string;
  model: string;
  prompt: string;
  error: string | null;
  media_id: string | null;
  created_at: string;
  completed_at: string | null;
}

const toRecord = (r: GenerationRow): GenerationRecord => ({
  id: r.id,
  influencerId: r.influencer_id,
  status: r.status,
  provider: r.provider,
  model: r.model,
  prompt: r.prompt,
  error: r.error,
  mediaId: r.media_id,
  createdAt: r.created_at,
  completedAt: r.completed_at,
});

/** Histórico de tentativas de geração (sucesso e falha), útil para auditoria e custos. */
export class GenerationsRepository {
  constructor(private readonly db: Db) {}

  start(influencerId: string | null, provider: string, model: string, prompt: string): string {
    const id = randomUUID();
    this.db
      .prepare(
        `INSERT INTO generations (id, influencer_id, status, provider, model, prompt, created_at) VALUES (?, ?, 'pending', ?, ?, ?, ?)`,
      )
      .run(id, influencerId, provider, model, prompt, nowIso());
    return id;
  }

  succeed(id: string, mediaId: string): void {
    this.db
      .prepare(`UPDATE generations SET status = 'succeeded', media_id = ?, completed_at = ? WHERE id = ?`)
      .run(mediaId, nowIso(), id);
  }

  fail(id: string, error: string): void {
    this.db
      .prepare(`UPDATE generations SET status = 'failed', error = ?, completed_at = ? WHERE id = ?`)
      .run(error.slice(0, 1000), nowIso(), id);
  }

  get(id: string): GenerationRecord | undefined {
    const row = this.db.prepare('SELECT * FROM generations WHERE id = ?').get(id) as GenerationRow | undefined;
    return row ? toRecord(row) : undefined;
  }

  list(influencerId?: string, limit = 30): GenerationRecord[] {
    const rows = influencerId
      ? this.db.prepare('SELECT * FROM generations WHERE influencer_id = ? ORDER BY created_at DESC LIMIT ?').all(influencerId, limit)
      : this.db.prepare('SELECT * FROM generations ORDER BY created_at DESC LIMIT ?').all(limit);
    return (rows as unknown as GenerationRow[]).map(toRecord);
  }

  countFailed(): number {
    const row = this.db.prepare(`SELECT COUNT(*) AS n FROM generations WHERE status = 'failed'`).get() as { n: number };
    return Number(row.n);
  }
}
