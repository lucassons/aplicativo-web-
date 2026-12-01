import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

/**
 * Banco de dados SQLite embutido no Node.js (módulo nativo `node:sqlite`, sem
 * dependências compiladas). Um único arquivo em DATA_DIR/nexus.db.
 *
 * Para migrar para Postgres/Supabase/Firestore no futuro, troque apenas a
 * camada `server/repositories` — rotas e serviços não acessam SQL diretamente.
 */
export type Db = DatabaseSync;
export type Params = Record<string, SQLInputValue>;

const MIGRATIONS: string[] = [
  // 1 — esquema inicial
  `
  CREATE TABLE users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'owner' CHECK (role IN ('owner')),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE sessions (
    id TEXT PRIMARY KEY,               -- SHA-256 do token (o token em si só existe no cookie)
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    last_seen_at TEXT NOT NULL,
    user_agent TEXT NOT NULL DEFAULT ''
  );
  CREATE INDEX idx_sessions_user ON sessions(user_id);

  CREATE TABLE influencers (
    id TEXT PRIMARY KEY,
    stage_name TEXT NOT NULL,
    handle TEXT NOT NULL UNIQUE,
    bio TEXT NOT NULL DEFAULT '',
    age INTEGER NOT NULL CHECK (age >= 18 AND age <= 99),
    niche TEXT NOT NULL,
    niche_detail TEXT NOT NULL DEFAULT '',
    personality_traits TEXT NOT NULL DEFAULT '[]',
    personality_notes TEXT NOT NULL DEFAULT '',
    appearance TEXT NOT NULL,
    free_description TEXT NOT NULL DEFAULT '',
    identity_notes TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    main_image_id TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX idx_influencers_updated ON influencers(updated_at);

  CREATE TABLE campaigns (
    id TEXT PRIMARY KEY,
    product_name TEXT NOT NULL,
    brand TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT '',
    network TEXT NOT NULL DEFAULT '',
    affiliate_url TEXT NOT NULL DEFAULT '',
    influencer_id TEXT REFERENCES influencers(id) ON DELETE SET NULL,
    description TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'in_production', 'published', 'ended')),
    external_id TEXT,                  -- reservado para integrações futuras com redes de afiliados
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX idx_campaigns_influencer ON campaigns(influencer_id);

  CREATE TABLE media (
    id TEXT PRIMARY KEY,
    kind TEXT NOT NULL CHECK (kind IN ('generated', 'upload')),
    storage_key TEXT NOT NULL UNIQUE,
    mime_type TEXT NOT NULL,
    width INTEGER,
    height INTEGER,
    size_bytes INTEGER NOT NULL,
    sha256 TEXT NOT NULL,
    influencer_id TEXT REFERENCES influencers(id) ON DELETE SET NULL,
    campaign_id TEXT REFERENCES campaigns(id) ON DELETE SET NULL,
    caption TEXT NOT NULL DEFAULT '',
    is_reference INTEGER NOT NULL DEFAULT 0,
    reference_authorized_at TEXT,
    generation TEXT,                   -- JSON com provedor, modelo, prompt e snapshot da identidade
    created_at TEXT NOT NULL
  );
  CREATE INDEX idx_media_influencer ON media(influencer_id);
  CREATE INDEX idx_media_campaign ON media(campaign_id);
  CREATE INDEX idx_media_created ON media(created_at);

  CREATE TABLE contents (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    influencer_id TEXT REFERENCES influencers(id) ON DELETE SET NULL,
    campaign_id TEXT REFERENCES campaigns(id) ON DELETE SET NULL,
    description TEXT NOT NULL DEFAULT '',
    prompt TEXT NOT NULL DEFAULT '',
    media_id TEXT REFERENCES media(id) ON DELETE SET NULL,
    category TEXT NOT NULL DEFAULT 'feed',
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'in_production', 'done', 'archived')),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX idx_contents_influencer ON contents(influencer_id);
  CREATE INDEX idx_contents_campaign ON contents(campaign_id);

  CREATE TABLE generations (
    id TEXT PRIMARY KEY,
    influencer_id TEXT REFERENCES influencers(id) ON DELETE SET NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'succeeded', 'failed')),
    provider TEXT NOT NULL,
    model TEXT NOT NULL,
    prompt TEXT NOT NULL,
    error TEXT,
    media_id TEXT REFERENCES media(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL,
    completed_at TEXT
  );
  CREATE INDEX idx_generations_influencer ON generations(influencer_id);

  CREATE TABLE settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  `,
];

export function openDatabase(file: string): Db {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys = ON;');
  if (file !== ':memory:') db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA busy_timeout = 5000;');
  migrate(db);
  return db;
}

export function migrate(db: Db): void {
  const row = db.prepare('PRAGMA user_version').get() as { user_version: number };
  let version = Number(row.user_version);
  while (version < MIGRATIONS.length) {
    const sql = MIGRATIONS[version]!;
    transaction(db, () => {
      db.exec(sql);
      db.exec(`PRAGMA user_version = ${version + 1}`);
    });
    version += 1;
  }
}

/** Executa `fn` dentro de uma transação (com rollback em caso de erro). */
export function transaction<T>(db: Db, fn: () => T): T {
  if (db.isTransaction) return fn();
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function isUniqueViolation(err: unknown): boolean {
  return err instanceof Error && /UNIQUE constraint failed/i.test(err.message);
}

export const nowIso = () => new Date().toISOString();
