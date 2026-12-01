import type { AppConfig } from './config';
import type { DB } from './db/database';
import type { FailureLimiter } from './auth/rate-limit';
import type { ProviderRegistry } from './providers/registry';
import type { Repositories } from './repositories';
import type { GenerationService } from './services/generation';
import type { StorageDriver } from './storage/types';

export interface Deps {
  config: AppConfig;
  db: DB;
  repos: Repositories;
  storage: StorageDriver;
  providers: ProviderRegistry;
  generation: GenerationService;
  loginLimiter: FailureLimiter;
  globalLoginLimiter: FailureLimiter;
}

export interface AppEnv {
  Variables: {
    sessionId: string;
  };
}
