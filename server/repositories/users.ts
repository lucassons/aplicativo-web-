import { randomUUID } from 'node:crypto';
import { nowIso, type Db } from '../db/database';

export interface UserRow {
  id: string;
  username: string;
  password_hash: string;
  role: 'owner';
  created_at: string;
  updated_at: string;
}

export class UsersRepository {
  constructor(private readonly db: Db) {}

  countOwners(): number {
    const row = this.db.prepare(`SELECT COUNT(*) AS n FROM users WHERE role = 'owner'`).get() as { n: number };
    return Number(row.n);
  }

  getOwner(): UserRow | undefined {
    return this.db.prepare(`SELECT * FROM users WHERE role = 'owner' LIMIT 1`).get() as UserRow | undefined;
  }

  findByUsername(username: string): UserRow | undefined {
    return this.db.prepare('SELECT * FROM users WHERE username = ?').get(username) as UserRow | undefined;
  }

  findById(id: string): UserRow | undefined {
    return this.db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
  }

  createOwner(username: string, passwordHash: string): UserRow {
    const now = nowIso();
    const id = randomUUID();
    this.db
      .prepare(`INSERT INTO users (id, username, password_hash, role, created_at, updated_at) VALUES (?, ?, ?, 'owner', ?, ?)`)
      .run(id, username, passwordHash, now, now);
    return this.findById(id)!;
  }

  updateCredentials(id: string, username: string, passwordHash: string): void {
    this.db
      .prepare('UPDATE users SET username = ?, password_hash = ?, updated_at = ? WHERE id = ?')
      .run(username, passwordHash, nowIso(), id);
  }
}
