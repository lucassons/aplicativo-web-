import type {
  Accent,
  AspectRatio,
  CampaignStatus,
  ContentCategory,
  ContentStatus,
  ImageProviderId,
  InfluencerStatus,
  Niche,
  PersonalityTrait,
  Theme,
} from './options';
import type { Appearance } from './schemas';

/** Formato padrão de erro devolvido pela API. */
export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface Influencer {
  id: string;
  stageName: string;
  handle: string;
  bio: string;
  age: number;
  niche: Niche;
  nicheDetail: string;
  personalityTraits: PersonalityTrait[];
  personalityNotes: string;
  appearance: Appearance;
  freeDescription: string;
  identityNotes: string;
  status: InfluencerStatus;
  mainImageId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InfluencerSummary extends Influencer {
  imageCount: number;
  referenceCount: number;
  contentCount: number;
  campaignCount: number;
}

export type MediaKind = 'generated' | 'upload';

export interface GenerationInfo {
  provider: string;
  model: string;
  prompt: string;
  aspectRatio: string;
  referenceCount: number;
  identitySnapshot?: unknown;
}

export interface MediaItem {
  id: string;
  kind: MediaKind;
  mimeType: string;
  width: number | null;
  height: number | null;
  sizeBytes: number;
  influencerId: string | null;
  campaignId: string | null;
  caption: string;
  isReference: boolean;
  referenceAuthorizedAt: string | null;
  generation: GenerationInfo | null;
  createdAt: string;
  /** URL privada (exige sessão) para exibir o arquivo. */
  url: string;
}

export interface ContentItem {
  id: string;
  title: string;
  influencerId: string | null;
  campaignId: string | null;
  description: string;
  prompt: string;
  mediaId: string | null;
  category: ContentCategory;
  status: ContentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Campaign {
  id: string;
  productName: string;
  brand: string;
  category: string;
  network: string;
  affiliateUrl: string;
  influencerId: string | null;
  description: string;
  status: CampaignStatus;
  createdAt: string;
  updatedAt: string;
  contentCount?: number;
  imageCount?: number;
}

export interface GenerationRecord {
  id: string;
  influencerId: string | null;
  status: 'pending' | 'succeeded' | 'failed';
  provider: string;
  model: string;
  prompt: string;
  error: string | null;
  mediaId: string | null;
  createdAt: string;
  completedAt: string | null;
}

export interface AppSettings {
  theme: Theme;
  accent: Accent;
  imageProvider: ImageProviderId;
  geminiModel: string;
  openaiModel: string;
  defaultAspectRatio: AspectRatio;
}

export interface ProviderStatus {
  id: Exclude<ImageProviderId, 'none'>;
  name: string;
  /** true quando a variável de ambiente da chave está definida no servidor. */
  configured: boolean;
  /** Apenas os 4 últimos caracteres, nunca a chave completa. */
  keyHint: string | null;
  envVar: string;
  model: string;
  supportsReferences: boolean;
  active: boolean;
}

export interface IntegrationStatus {
  activeProvider: ImageProviderId;
  generationReady: boolean;
  providers: ProviderStatus[];
  storage: { driver: 'local'; files: number; usedBytes: number };
  database: { driver: 'sqlite'; sizeBytes: number };
  auth: { owner: string; activeSessions: number; setupTokenConfigured: boolean };
  affiliates: { connectedNetworks: number };
}

export interface DashboardData {
  totals: {
    influencers: number;
    activeInfluencers: number;
    archivedInfluencers: number;
    images: number;
    generatedImages: number;
    uploadedImages: number;
    contents: number;
    campaigns: number;
    generationsFailed: number;
  };
  contentByStatus: Record<ContentStatus, number>;
  campaignByStatus: Record<CampaignStatus, number>;
  recentInfluencers: InfluencerSummary[];
  recentProjects: Array<
    | { type: 'content'; id: string; title: string; status: ContentStatus; influencerId: string | null; mediaId: string | null; updatedAt: string }
    | { type: 'campaign'; id: string; title: string; status: CampaignStatus; influencerId: string | null; mediaId: null; updatedAt: string }
  >;
  recentImages: MediaItem[];
  generationReady: boolean;
}

export interface AuthStatus {
  authenticated: boolean;
  setupRequired: boolean;
  setupTokenConfigured: boolean;
  user: { username: string } | null;
}
