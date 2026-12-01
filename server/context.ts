import type { AppSettings } from '../shared/types';
import type { AppConfig } from './config';
import type { Db } from './db/database';
import { createProviderRegistry, defaultProviderId, type ProviderRegistry } from './providers';
import type { FetchLike } from './providers/types';
import { CampaignsRepository } from './repositories/campaigns';
import { ContentsRepository } from './repositories/contents';
import { GenerationsRepository } from './repositories/generations';
import { InfluencersRepository } from './repositories/influencers';
import { MediaRepository } from './repositories/media';
import { SessionsRepository } from './repositories/sessions';
import { SettingsRepository } from './repositories/settings';
import { UsersRepository } from './repositories/users';
import { AuthService } from './services/auth';
import { GenerationService } from './services/generation';
import { MediaService } from './services/media';
import type { StorageDriver } from './storage/local';

export interface ContextDeps {
  config: AppConfig;
  db: Db;
  storage: StorageDriver;
  /** Permite injetar provedores falsos nos testes. */
  providers?: ProviderRegistry;
  fetchImpl?: FetchLike;
  /** Caminho do arquivo do banco (para exibir tamanho em Configurações). */
  dbFile?: string;
}

export type AppContext = ReturnType<typeof createContext>;

/** Monta repositórios e serviços (injeção de dependências simples). */
export function createContext(deps: ContextDeps) {
  const { config, db, storage } = deps;
  const defaults: AppSettings = {
    theme: 'dark',
    accent: 'blue',
    imageProvider: defaultProviderId(config, config.imageProviderExplicit),
    geminiModel: config.gemini.model,
    openaiModel: config.openai.model,
    defaultAspectRatio: '3:4',
  };

  const repos = {
    users: new UsersRepository(db),
    sessions: new SessionsRepository(db),
    influencers: new InfluencersRepository(db),
    media: new MediaRepository(db),
    contents: new ContentsRepository(db),
    campaigns: new CampaignsRepository(db),
    generations: new GenerationsRepository(db),
    settings: new SettingsRepository(db, defaults),
  };
  const providers = deps.providers ?? createProviderRegistry(config, deps.fetchImpl);
  const mediaService = new MediaService(repos.media, repos.influencers, repos.campaigns, storage, config.maxUploadBytes);
  const generationService = new GenerationService({
    influencers: repos.influencers,
    media: repos.media,
    contents: repos.contents,
    generations: repos.generations,
    settings: repos.settings,
    providers,
    mediaService,
    storage,
    timeoutMs: config.generationTimeoutMs,
  });
  const auth = new AuthService(repos.users, repos.sessions, config);

  return { config, db, storage, dbFile: deps.dbFile, providers, repos, auth, mediaService, generationService };
}
