import type { AppSettings } from '../../shared/types';
import type { SettingsUpdate } from '../../shared/schemas';
import type { Db } from '../db/database';

export class SettingsRepository {
  constructor(
    private readonly db: Db,
    private readonly defaults: AppSettings,
  ) {}

  get(): AppSettings {
    const rows = this.db.prepare('SELECT key, value FROM settings').all() as Array<{ key: string; value: string }>;
    const stored: Record<string, unknown> = {};
    for (const row of rows) {
      try {
        stored[row.key] = JSON.parse(row.value);
      } catch {
        /* ignora valores corrompidos */
      }
    }
    return { ...this.defaults, ...(stored as Partial<AppSettings>) };
  }

  update(patch: SettingsUpdate): AppSettings {
    const stmt = this.db.prepare(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    );
    for (const [key, value] of Object.entries(patch)) {
      if (value !== undefined) stmt.run(key, JSON.stringify(value));
    }
    return this.get();
  }
}
