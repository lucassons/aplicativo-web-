/**
 * Migrações do banco SQLite. A versão atual fica em `PRAGMA user_version`.
 * Para evoluir o schema: adicione um novo item ao final do array (nunca edite
 * migrações já aplicadas em produção).
 */
export interface Migration {
  version: number;
  description: string;
  sql: string;
}

export const migrations: Migration[] = [
  {
    version: 1,
    description: 'Schema inicial',
    sql: /* sql */ `
      CREATE TABLE owner (
        id            INTEGER PRIMARY KEY CHECK (id = 1),
        username      TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        created_at    TEXT NOT NULL,
        updated_at    TEXT NOT NULL
      );

      CREATE TABLE sessions (
        id           TEXT PRIMARY KEY,           -- SHA-256 do token (o token em si nunca é salvo)
        created_at   TEXT NOT NULL,
        last_seen_at TEXT NOT NULL,
        expires_at   TEXT NOT NULL,
        user_agent   TEXT,
        ip           TEXT
      );
      CREATE INDEX idx_sessions_expires ON sessions(expires_at);

      CREATE TABLE influencers (
        id             TEXT PRIMARY KEY,
        name           TEXT NOT NULL,
        handle         TEXT NOT NULL UNIQUE COLLATE NOCASE,
        bio            TEXT NOT NULL DEFAULT '',
        age            INTEGER NOT NULL CHECK (age >= 18 AND age <= 99),
        niche          TEXT NOT NULL,
        niche_details  TEXT NOT NULL DEFAULT '',
        personality    TEXT NOT NULL,            -- JSON
        appearance     TEXT NOT NULL,            -- JSON
        identity_notes TEXT NOT NULL DEFAULT '',
        status         TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
        main_image_id  TEXT REFERENCES images(id) ON DELETE SET NULL,
        created_at     TEXT NOT NULL,
        updated_at     TEXT NOT NULL
      );
      CREATE INDEX idx_influencers_updated ON influencers(updated_at);

      CREATE TABLE campaigns (
        id            TEXT PRIMARY KEY,
        product_name  TEXT NOT NULL,
        brand         TEXT NOT NULL,
        category      TEXT NOT NULL,
        affiliate_url TEXT NOT NULL,
        influencer_id TEXT REFERENCES influencers(id) ON DELETE SET NULL,
        description   TEXT NOT NULL DEFAULT '',
        status        TEXT NOT NULL CHECK (status IN ('planned', 'in_production', 'published', 'ended')),
        created_at    TEXT NOT NULL,
        updated_at    TEXT NOT NULL
      );
      CREATE INDEX idx_campaigns_influencer ON campaigns(influencer_id);

      CREATE TABLE images (
        id            TEXT PRIMARY KEY,
        storage_key   TEXT NOT NULL UNIQUE,
        mime_type     TEXT NOT NULL,
        size_bytes    INTEGER NOT NULL,
        width         INTEGER,
        height        INTEGER,
        source        TEXT NOT NULL CHECK (source IN ('generated', 'upload')),
        title         TEXT NOT NULL DEFAULT '',
        is_reference  INTEGER NOT NULL DEFAULT 0 CHECK (is_reference IN (0, 1)),
        influencer_id TEXT REFERENCES influencers(id) ON DELETE SET NULL,
        campaign_id   TEXT REFERENCES campaigns(id) ON DELETE SET NULL,
        generation_id TEXT,
        created_at    TEXT NOT NULL
      );
      CREATE INDEX idx_images_influencer ON images(influencer_id);
      CREATE INDEX idx_images_campaign ON images(campaign_id);
      CREATE INDEX idx_images_created ON images(created_at);

      CREATE TABLE contents (
        id            TEXT PRIMARY KEY,
        title         TEXT NOT NULL,
        influencer_id TEXT REFERENCES influencers(id) ON DELETE SET NULL,
        campaign_id   TEXT REFERENCES campaigns(id) ON DELETE SET NULL,
        description   TEXT NOT NULL DEFAULT '',
        prompt        TEXT NOT NULL DEFAULT '',
        image_id      TEXT REFERENCES images(id) ON DELETE SET NULL,
        category      TEXT NOT NULL,
        status        TEXT NOT NULL CHECK (status IN ('draft', 'in_production', 'done', 'archived')),
        created_at    TEXT NOT NULL,
        updated_at    TEXT NOT NULL
      );
      CREATE INDEX idx_contents_influencer ON contents(influencer_id);
      CREATE INDEX idx_contents_campaign ON contents(campaign_id);

      CREATE TABLE generations (
        id              TEXT PRIMARY KEY,
        status          TEXT NOT NULL CHECK (status IN ('running', 'succeeded', 'failed')),
        influencer_id   TEXT REFERENCES influencers(id) ON DELETE SET NULL,
        campaign_id     TEXT REFERENCES campaigns(id) ON DELETE SET NULL,
        content_id      TEXT REFERENCES contents(id) ON DELETE SET NULL,
        provider        TEXT NOT NULL,
        model           TEXT NOT NULL,
        prompt          TEXT NOT NULL,
        scene           TEXT NOT NULL DEFAULT '',
        shot            TEXT,
        aspect_ratio    TEXT NOT NULL,
        reference_count INTEGER NOT NULL DEFAULT 0,
        image_id        TEXT REFERENCES images(id) ON DELETE SET NULL,
        error           TEXT,
        duration_ms     INTEGER,
        created_at      TEXT NOT NULL
      );
      CREATE INDEX idx_generations_influencer ON generations(influencer_id);
      CREATE INDEX idx_generations_created ON generations(created_at);

      CREATE TABLE settings (
        key        TEXT PRIMARY KEY,
        value      TEXT NOT NULL,              -- JSON
        updated_at TEXT NOT NULL
      );
    `,
  },
];

export const LATEST_SCHEMA_VERSION = migrations[migrations.length - 1]!.version;
