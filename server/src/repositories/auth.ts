import type { DB } from '../db/database';
import { nowIso } from '../lib/util';

export interface OwnerRow {
  id: number;
  username: string;
  password_hash: string;
  created_at: string;
  updated_at: string;
}

export interface SessionRow {
  id: string;
  created_at: string;
  last_seen_at: string;
  expires_at: string;
  user_agent: string | null;
  ip: string | null;
}

export function createAuthRepo(db: DB) {
  return {
    getOwner(): OwnerRow | null {
      return (db.prepare('SELECT * FROM owner WHERE id = 1').get() as OwnerRow | undefined) ?? null;
    },
    /** Cria ou substitui o proprietário (único usuário da plataforma). */
    upsertOwner(username: string, passwordHash: string): void {
      const now = nowIso();
      db.prepare(
        `INSERT INTO owner (id, username, password_hash, created_at, updated_at) VALUES (1, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET username = excluded.username, password_hash = excluded.password_hash, updated_at = excluded.updated_at`,
      ).run(username, passwordHash, now, now);
    },
    /** Cria o proprietário apenas se ainda não existir. Retorna false se já existia. */
    createOwnerIfMissing(username: string, passwordHash: string): boolean {
      const now = nowIso();
      return (
        db
          .prepare(
            'INSERT INTO owner (id, username, password_hash, created_at, updated_at) VALUES (1, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING',
          )
          .run(username, passwordHash, now, now).changes > 0
      );
    },
    updatePassword(passwordHash: string): void {
      db.prepare('UPDATE owner SET password_hash = ?, updated_at = ? WHERE id = 1').run(passwordHash, nowIso());
    },

    createSession(row: SessionRow): void {
      db.prepare(
        'INSERT INTO sessions (id, created_at, last_seen_at, expires_at, user_agent, ip) VALUES (@id, @created_at, @last_seen_at, @expires_at, @user_agent, @ip)',
      ).run(row);
    },
    getSession(id: string): SessionRow | null {
      return (db.prepare('SELECT * FROM sessions WHERE id = ?').get(id) as SessionRow | undefined) ?? null;
    },
    touchSession(id: string, lastSeenAt: string, expiresAt: string): void {
      db.prepare('UPDATE sessions SET last_seen_at = ?, expires_at = ? WHERE id = ?').run(lastSeenAt, expiresAt, id);
    },
    listSessions(): SessionRow[] {
      return db.prepare('SELECT * FROM sessions WHERE expires_at > ? ORDER BY last_seen_at DESC').all(nowIso()) as SessionRow[];
    },
    deleteSession(id: string): void {
      db.prepare('DELETE FROM sessions WHERE id = ?').run(id);
    },
    deleteOtherSessions(keepId: string | null): number {
      return db.prepare('DELETE FROM sessions WHERE id IS NOT ?').run(keepId).changes;
    },
    deleteExpiredSessions(): number {
      return db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(nowIso()).changes;
    },
  };
}

export type AuthRepo = ReturnType<typeof createAuthRepo>;
