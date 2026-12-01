import type { AspectRatio, GenerationRecord, GenerationStatus, ShotType } from '@nexus/shared';
import type { DB } from '../db/database';
import { newId, nowIso } from '../lib/util';

interface GenerationRow {
  id: string;
  status: GenerationStatus;
  influencer_id: string | null;
  campaign_id: string | null;
  content_id: string | null;
  provider: string;
  model: string;
  prompt: string;
  scene: string;
  shot: string | null;
  aspect_ratio: string;
  reference_count: number;
  image_id: string | null;
  error: string | null;
  duration_ms: number | null;
  created_at: string;
}

function toRecord(row: GenerationRow): GenerationRecord {
  return {
    id: row.id,
    status: row.status,
    influencerId: row.influencer_id,
    campaignId: row.campaign_id,
    contentId: row.content_id,
    provider: row.provider,
    model: row.model,
    prompt: row.prompt,
    scene: row.scene,
    shot: row.shot as ShotType | null,
    aspectRatio: row.aspect_ratio as AspectRatio,
    referenceCount: row.reference_count,
    imageId: row.image_id,
    error: row.error,
    durationMs: row.duration_ms,
    createdAt: row.created_at,
  };
}

export interface NewGeneration {
  influencerId: string | null;
  campaignId: string | null;
  contentId: string | null;
  provider: string;
  model: string;
  prompt: string;
  scene: string;
  shot: ShotType | null;
  aspectRatio: AspectRatio;
  referenceCount: number;
}

export function createGenerationRepo(db: DB) {
  return {
    create(input: NewGeneration): GenerationRecord {
      const id = newId();
      db.prepare(
        /* sql */ `INSERT INTO generations
          (id, status, influencer_id, campaign_id, content_id, provider, model, prompt, scene, shot, aspect_ratio, reference_count, created_at)
         VALUES (@id, 'running', @influencerId, @campaignId, @contentId, @provider, @model, @prompt, @scene, @shot, @aspectRatio, @referenceCount, @createdAt)`,
      ).run({ id, ...input, createdAt: nowIso() });
      return this.get(id)!;
    },

    markSucceeded(id: string, imageId: string, durationMs: number, model?: string): GenerationRecord {
      db.prepare(
        "UPDATE generations SET status = 'succeeded', image_id = ?, duration_ms = ?, model = COALESCE(?, model) WHERE id = ?",
      ).run(imageId, durationMs, model ?? null, id);
      return this.get(id)!;
    },

    markFailed(id: string, error: string, durationMs: number): GenerationRecord {
      db.prepare("UPDATE generations SET status = 'failed', error = ?, duration_ms = ? WHERE id = ?").run(
        error.slice(0, 2000),
        durationMs,
        id,
      );
      return this.get(id)!;
    },

    /** Gerações que ficaram "running" após uma queda do servidor. */
    failStale(): number {
      return db
        .prepare("UPDATE generations SET status = 'failed', error = 'Interrompida (o servidor foi reiniciado).' WHERE status = 'running'")
        .run().changes;
    },

    get(id: string): GenerationRecord | null {
      const row = db.prepare('SELECT * FROM generations WHERE id = ?').get(id) as GenerationRow | undefined;
      return row ? toRecord(row) : null;
    },

    list(filter: { influencerId?: string; limit: number }): GenerationRecord[] {
      const rows = filter.influencerId
        ? db
            .prepare('SELECT * FROM generations WHERE influencer_id = ? ORDER BY created_at DESC, rowid DESC LIMIT ?')
            .all(filter.influencerId, filter.limit)
        : db.prepare('SELECT * FROM generations ORDER BY created_at DESC, rowid DESC LIMIT ?').all(filter.limit);
      return (rows as GenerationRow[]).map(toRecord);
    },

    counts(): { total: number; failed: number } {
      return db
        .prepare("SELECT COUNT(*) AS total, COALESCE(SUM(status = 'failed'), 0) AS failed FROM generations")
        .get() as { total: number; failed: number };
    },
  };
}

export type GenerationRepo = ReturnType<typeof createGenerationRepo>;
