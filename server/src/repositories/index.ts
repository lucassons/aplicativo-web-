import type { DB } from '../db/database';
import { createAuthRepo } from './auth';
import { createCampaignRepo } from './campaigns';
import { createContentRepo } from './contents';
import { createGenerationRepo } from './generations';
import { createImageRepo } from './images';
import { createInfluencerRepo } from './influencers';
import { createSettingsRepo } from './settings';

export function createRepositories(db: DB) {
  return {
    auth: createAuthRepo(db),
    influencers: createInfluencerRepo(db),
    images: createImageRepo(db),
    generations: createGenerationRepo(db),
    contents: createContentRepo(db),
    campaigns: createCampaignRepo(db),
    settings: createSettingsRepo(db),
  };
}

export type Repositories = ReturnType<typeof createRepositories>;
