import fs from 'node:fs';
import { Hono } from 'hono';
import {
  DEFAULT_PREFERENCES,
  imageProviderSettingsSchema,
  preferencesSchema,
  providerTestSchema,
  type Preferences,
  type SettingsData,
  type SystemInfo,
} from '@nexus/shared';
import type { AppEnv, Deps } from '../context';
import { schemaVersion } from '../db/database';
import { HttpError, badRequest } from '../lib/errors';
import { parseOrThrow, readJson } from '../lib/validation';
import { SETTINGS_PROVIDER_KEY, settingsModelKey } from '../providers/registry';

const PREFERENCES_KEY = 'preferences';
const APP_VERSION = '0.1.0';

export function settingsRoutes(deps: Deps) {
  const r = new Hono<AppEnv>();
  const { repos, providers, config, db, storage } = deps;

  const preferences = (): Preferences => ({
    ...DEFAULT_PREFERENCES,
    ...repos.settings.get<Partial<Preferences>>(PREFERENCES_KEY, {}),
  });

  const settingsData = (): SettingsData => ({
    preferences: preferences(),
    imageProvider: {
      active: providers.active()?.id ?? null,
      selected: providers.selected(),
      providers: providers.status(),
    },
  });

  r.get('/', (c) => c.json(settingsData()));

  r.put('/preferences', async (c) => {
    const input = parseOrThrow(preferencesSchema, await readJson(c.req));
    repos.settings.set(PREFERENCES_KEY, input);
    return c.json(settingsData());
  });

  /** Escolhe o provedor ativo e (opcionalmente) o modelo. Chaves continuam apenas no .env. */
  r.put('/image-provider', async (c) => {
    const input = parseOrThrow(imageProviderSettingsSchema, await readJson(c.req));
    if (input.provider) {
      const provider = providers.get(input.provider);
      if (!provider?.apiKey) {
        throw badRequest(`Defina ${provider?.envVar ?? 'a chave'} no .env do servidor antes de ativar este provedor.`);
      }
      repos.settings.set(SETTINGS_PROVIDER_KEY, input.provider);
      if (input.model !== undefined) {
        if (input.model) repos.settings.set(settingsModelKey(input.provider), input.model);
        else repos.settings.delete(settingsModelKey(input.provider));
      }
    } else {
      repos.settings.delete(SETTINGS_PROVIDER_KEY);
    }
    return c.json(settingsData());
  });

  r.post('/image-provider/test', async (c) => {
    const { provider: id } = parseOrThrow(providerTestSchema, await readJson(c.req));
    const provider = providers.get(id);
    if (!provider) throw new HttpError(404, 'NOT_FOUND', 'Provedor desconhecido.');
    const result = await provider.testConnection(providers.modelFor(provider), AbortSignal.timeout(15_000));
    return c.json(result);
  });

  r.get('/system', async (c) => {
    const count = (table: string) => (db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n;
    let dbSize = 0;
    for (const suffix of ['', '-wal', '-shm']) {
      try {
        dbSize += fs.statSync(config.dbFile + suffix).size;
      } catch {
        /* arquivo pode não existir */
      }
    }
    const usage = await storage.usage();
    const provider = providers.active();
    const info: SystemInfo = {
      version: APP_VERSION,
      nodeVersion: process.version,
      environment: config.env,
      database: { driver: 'SQLite (better-sqlite3)', sizeBytes: dbSize, schemaVersion: schemaVersion(db) },
      storage: { driver: storage.name, files: usage.files, bytes: usage.bytes },
      sessions: repos.auth.listSessions().length,
      counts: {
        influencers: count('influencers'),
        images: count('images'),
        contents: count('contents'),
        campaigns: count('campaigns'),
        generations: count('generations'),
      },
      integrations: [
        {
          id: 'image-provider',
          name: 'Geração de imagens',
          status: provider ? 'connected' : 'not_configured',
          detail: provider
            ? `${provider.name} · modelo ${providers.modelFor(provider)}`
            : providers.disabledByEnv()
              ? 'Desativada (IMAGE_PROVIDER=none)'
              : 'Nenhuma chave de API configurada no servidor',
        },
        {
          id: 'storage',
          name: 'Armazenamento de imagens',
          status: 'connected',
          detail: 'Disco local privado do servidor (DATA_DIR/images)',
        },
        {
          id: 'auth',
          name: 'Autenticação do proprietário',
          status: repos.auth.getOwner() ? 'connected' : 'not_configured',
          detail: 'Sessão por cookie httpOnly · senha com hash scrypt',
        },
        {
          id: 'affiliates',
          name: 'APIs de plataformas de afiliados',
          status: 'planned',
          detail: 'Cadastro manual ativo. Integrações automáticas: próxima etapa.',
        },
        {
          id: 'social',
          name: 'Publicação em redes sociais',
          status: 'planned',
          detail: 'Não implementada nesta etapa (por decisão de escopo).',
        },
      ],
    };
    return c.json(info);
  });

  /** Backup dos dados (sem senhas, sessões ou chaves). Os arquivos de imagem ficam em DATA_DIR/images. */
  r.get('/export', (c) => {
    const all = (table: string) => db.prepare(`SELECT * FROM ${table}`).all();
    const payload = {
      app: 'nexus-ai-influencers',
      version: APP_VERSION,
      schemaVersion: schemaVersion(db),
      exportedAt: new Date().toISOString(),
      note: 'Os arquivos das imagens não estão incluídos; copie a pasta DATA_DIR/images separadamente.',
      influencers: all('influencers'),
      images: db.prepare('SELECT id, storage_key, mime_type, size_bytes, width, height, source, title, is_reference, influencer_id, campaign_id, generation_id, created_at FROM images').all(),
      generations: all('generations'),
      contents: all('contents'),
      campaigns: all('campaigns'),
      settings: all('settings'),
    };
    const stamp = new Date().toISOString().slice(0, 10);
    c.header('content-disposition', `attachment; filename="nexus-backup-${stamp}.json"`);
    return c.json(payload);
  });

  return r;
}
