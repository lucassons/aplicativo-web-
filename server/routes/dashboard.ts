import { Hono } from 'hono';
import type { DashboardData } from '../../shared/types';
import type { AppContext } from '../context';
import type { AppEnv } from '../http';
import { publicMedia } from '../repositories/media';

/** Indicadores do painel — sempre calculados a partir dos dados reais do banco. */
export function dashboardRoutes(ctx: AppContext) {
  const app = new Hono<AppEnv>();
  const { influencers, media, contents, campaigns, generations, settings } = ctx.repos;

  app.get('/', (c) => {
    const inf = influencers.counts();
    const img = media.counts();
    const contentByStatus = contents.countsByStatus();
    const campaignByStatus = campaigns.countsByStatus();

    const recentContents = contents.list().slice(0, 6).map((x) => ({
      type: 'content' as const,
      id: x.id,
      title: x.title,
      status: x.status,
      influencerId: x.influencerId,
      mediaId: x.mediaId,
      updatedAt: x.updatedAt,
    }));
    const recentCampaigns = campaigns.list().slice(0, 6).map((x) => ({
      type: 'campaign' as const,
      id: x.id,
      title: x.productName,
      status: x.status,
      influencerId: x.influencerId,
      mediaId: null,
      updatedAt: x.updatedAt,
    }));

    const body: DashboardData = {
      totals: {
        influencers: inf.total,
        activeInfluencers: inf.active,
        archivedInfluencers: inf.archived,
        images: img.total,
        generatedImages: img.generated,
        uploadedImages: img.uploaded,
        contents: Object.values(contentByStatus).reduce((a, b) => a + b, 0),
        campaigns: Object.values(campaignByStatus).reduce((a, b) => a + b, 0),
        generationsFailed: generations.countFailed(),
      },
      contentByStatus,
      campaignByStatus,
      recentInfluencers: influencers.list({ status: 'all', limit: 6 }),
      recentProjects: [...recentContents, ...recentCampaigns]
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .slice(0, 6),
      recentImages: media.list({ limit: 8 }).items.map(publicMedia),
      generationReady: Boolean(ctx.providers.active(settings.get())),
    };
    return c.json(body);
  });

  return app;
}
