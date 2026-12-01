import type { DB } from '../db/database';
import { nowIso, safeJsonParse } from '../lib/util';

/** Configurações não secretas da plataforma (chave → JSON). Segredos ficam no .env. */
export function createSettingsRepo(db: DB) {
  return {
    get<T>(key: string, fallback: T): T {
      const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key) as { value: string } | undefined;
      return row ? safeJsonParse<T>(row.value, fallback) : fallback;
    },
    set(key: string, value: unknown): void {
      db.prepare(
        'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at',
      ).run(key, JSON.stringify(value), nowIso());
    },
    delete(key: string): void {
      db.prepare('DELETE FROM settings WHERE key = ?').run(key);
    },
  };
}

export type SettingsRepo = ReturnType<typeof createSettingsRepo>;
