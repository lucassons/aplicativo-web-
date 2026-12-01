import fs from 'node:fs';
import type { AppConfig } from './config';
import type { Deps } from './context';
import { FailureLimiter } from './auth/rate-limit';
import { openDatabase } from './db/database';
import { createProviderRegistry } from './providers/registry';
import type { FetchLike } from './providers/types';
import { createRepositories } from './repositories';
import { createGenerationService } from './services/generation';
import { LocalStorageDriver } from './storage/local';
import type { StorageDriver } from './storage/types';

/** Monta todas as dependências do servidor. Usado pelo index.ts e pelos testes. */
export function createDeps(config: AppConfig, options: { fetchImpl?: FetchLike; storage?: StorageDriver } = {}): Deps {
  fs.mkdirSync(config.dataDir, { recursive: true, mode: 0o700 });
  const db = openDatabase(config.dbFile);
  const repos = createRepositories(db);
  const storage = options.storage ?? new LocalStorageDriver(config.imagesDir);
  const providers = createProviderRegistry(config, repos.settings, options.fetchImpl);
  const generation = createGenerationService({ config, repos, storage, providers });
  repos.generations.failStale();
  return {
    config,
    db,
    repos,
    storage,
    providers,
    generation,
    loginLimiter: new FailureLimiter(8, 15 * 60 * 1000),
    globalLoginLimiter: new FailureLimiter(60, 60 * 60 * 1000),
  };
}
