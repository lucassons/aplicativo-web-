import { nowIso, type Db } from '../db/database';

export interface SessionWithUser {
  id: string;
  user_id: string;
  expires_at: string;
  last_seen_at: string;
  username: string;
}

export class SessionsRepository {
  constructor(private readonly db: Db) {}

  create(tokenHash: string, userId: string, ttlMs: number, userAgent: string): void {
    const now = new Date();
    this.db
      .prepare(
        'INSERT INTO sessions (id, user_id, created_at, expires_at, last_seen_at, user_agent) VALUES (?, ?, ?, ?, ?, ?)',
      )
      .run(tokenHash, userId, now.toISOString(), new Date(now.getTime() + ttlMs).toISOString(), now.toISOString(), userAgent.slice(0, 300));
  }

  findValid(tokenHash: string): SessionWithUser | undefined {
    return this.db
      .prepare(
        `SELECT s.id, s.user_id, s.expires_at, s.last_seen_at, u.username
         FROM sessions s JOIN users u ON u.id = s.user_id
         WHERE s.id = ? AND s.expires_at > ?`,
      )
      .get(tokenHash, nowIso()) as SessionWithUser | undefined;
  }

  /** Renova a validade (expiração deslizante). */
  touch(tokenHash: string, ttlMs: number): void {
    const now = new Date();
    this.db
      .prepare('UPDATE sessions SET last_seen_at = ?, expires_at = ? WHERE id = ?')
      .run(now.toISOString(), new Date(now.getTime() + ttlMs).toISOString(), tokenHash);
  }

  delete(tokenHash: string): void {
    this.db.prepare('DELETE FROM sessions WHERE id = ?').run(tokenHash);
  }

  deleteAllForUser(userId: string, exceptTokenHash?: string): number {
    const res = exceptTokenHash
      ? this.db.prepare('DELETE FROM sessions WHERE user_id = ? AND id <> ?').run(userId, exceptTokenHash)
      : this.db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
    return Number(res.changes);
  }

  deleteExpired(): void {
    this.db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(nowIso());
  }

  countActive(): number {
    const row = this.db.prepare('SELECT COUNT(*) AS n FROM sessions WHERE expires_at > ?').get(nowIso()) as { n: number };
    return Number(row.n);
  }
}
