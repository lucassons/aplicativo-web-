import { Hono } from 'hono';
import type { DashboardData } from '@nexus/shared';
import type { AppEnv, Deps } from '../context';

export function dashboardRoutes(deps: Deps) {
  const r = new Hono<AppEnv>();
  const { repos, providers } = deps;

  /** Todos os números vêm do banco — nada é estimado ou inventado. */
  r.get('/', (c) => {
    const influencers = repos.influencers.counts();
    const images = repos.images.counts();
    const generations = repos.generations.counts();
    const contentByStatus = repos.contents.countByStatus();
    const campaignByStatus = repos.campaigns.countByStatus();
    const provider = providers.active();
    const data: DashboardData = {
      totals: {
        influencers: influencers.active,
        archivedInfluencers: influencers.archived,
        images: images.total,
        generatedImages: images.generated,
        uploadedImages: images.uploaded,
        contents: Object.values(contentByStatus).reduce((a, b) => a + b, 0),
        campaigns: Object.values(campaignByStatus).reduce((a, b) => a + b, 0),
        failedGenerations: generations.failed,
      },
      contentByStatus,
      campaignByStatus,
      recentInfluencers: repos.influencers.recent(6),
      recentContents: repos.contents.recent(5),
      recentCampaigns: repos.campaigns.recent(5),
      recentImages: repos.images.recent(8),
      provider: { configured: !!provider, name: provider?.name ?? null },
    };
    return c.json(data);
  });

  return r;
}
