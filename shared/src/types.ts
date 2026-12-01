/**
 * Tipos dos objetos trafegados pela API (DTOs).
 * O backend é a fonte da verdade; o frontend apenas consome estes formatos.
 */
import type {
  Appearance,
  AspectRatio,
  CampaignStatus,
  ContentStatus,
  InfluencerStatus,
  Personality,
  Preferences,
  ProviderId,
  ShotType,
} from './schemas';

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: { path: string; message: string }[];
  };
}

// ---------------------------------------------------------------------------
// Autenticação
// ---------------------------------------------------------------------------

export interface AuthStatus {
  ownerConfigured: boolean;
  authenticated: boolean;
  /** Configuração via navegador habilitada (SETUP_TOKEN definido no servidor). */
  setupEnabled: boolean;
  username: string | null;
}

export interface SessionInfo {
  id: string;
  current: boolean;
  createdAt: string;
  lastSeenAt: string;
  expiresAt: string;
  userAgent: string | null;
}

// ---------------------------------------------------------------------------
// Influenciadores
// ---------------------------------------------------------------------------

export interface IdentitySheet {
  face: string;
  appearance: string;
  hair: string;
  eyes: string;
  style: string;
  photography: string;
  identity: string;
  referenceImageIds: string[];
}

export interface InfluencerSummary {
  id: string;
  name: string;
  handle: string;
  age: number;
  niche: string;
  status: InfluencerStatus;
  mainImageId: string | null;
  appearance: Appearance;
  createdAt: string;
  updatedAt: string;
  imageCount: number;
}

export interface Influencer extends InfluencerSummary {
  bio: string;
  nicheDetails: string;
  personality: Personality;
  identityNotes: string;
  identity: IdentitySheet;
  stats: {
    images: number;
    references: number;
    contents: number;
    campaigns: number;
    generations: number;
  };
}

// ---------------------------------------------------------------------------
// Imagens e geração
// ---------------------------------------------------------------------------

export type ImageSource = 'generated' | 'upload';

export interface ImageRecord {
  id: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  source: ImageSource;
  title: string;
  isReference: boolean;
  influencerId: string | null;
  influencerName: string | null;
  campaignId: string | null;
  campaignName: string | null;
  generationId: string | null;
  createdAt: string;
}

export type GenerationStatus = 'running' | 'succeeded' | 'failed';

export interface GenerationRecord {
  id: string;
  status: GenerationStatus;
  influencerId: string | null;
  campaignId: string | null;
  contentId: string | null;
  provider: string;
  model: string;
  prompt: string;
  scene: string;
  shot: ShotType | null;
  aspectRatio: AspectRatio;
  referenceCount: number;
  imageId: string | null;
  error: string | null;
  durationMs: number | null;
  createdAt: string;
}

export interface ImageDetail extends ImageRecord {
  generation: GenerationRecord | null;
  usedInContents: { id: string; title: string }[];
  isMainImageOf: { id: string; name: string }[];
}

export interface PromptPreview {
  prompt: string;
  provider: ProviderId | null;
  model: string | null;
  referenceCount: number;
  supportsReferences: boolean;
  configured: boolean;
}

export interface GenerationResult {
  generation: GenerationRecord;
  image: ImageRecord;
}

// ---------------------------------------------------------------------------
// Conteúdo e afiliados
// ---------------------------------------------------------------------------

export interface ContentRecord {
  id: string;
  title: string;
  influencerId: string | null;
  influencerName: string | null;
  campaignId: string | null;
  campaignName: string | null;
  description: string;
  prompt: string;
  imageId: string | null;
  category: string;
  status: ContentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignRecord {
  id: string;
  productName: string;
  brand: string;
  category: string;
  affiliateUrl: string;
  influencerId: string | null;
  influencerName: string | null;
  description: string;
  status: CampaignStatus;
  contentCount: number;
  imageCount: number;
  createdAt: string;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------

export interface DashboardData {
  totals: {
    influencers: number;
    archivedInfluencers: number;
    images: number;
    generatedImages: number;
    uploadedImages: number;
    contents: number;
    campaigns: number;
    failedGenerations: number;
  };
  contentByStatus: Record<ContentStatus, number>;
  campaignByStatus: Record<CampaignStatus, number>;
  recentInfluencers: InfluencerSummary[];
  recentContents: ContentRecord[];
  recentCampaigns: CampaignRecord[];
  recentImages: ImageRecord[];
  provider: { configured: boolean; name: string | null };
}

// ---------------------------------------------------------------------------
// Configurações
// ---------------------------------------------------------------------------

export interface ProviderStatus {
  id: ProviderId;
  name: string;
  configured: boolean;
  /** Apenas os últimos caracteres da chave (ex.: "••••3fQk"). Nunca a chave completa. */
  keyHint: string | null;
  envVar: string;
  modelEnvVar: string;
  model: string;
  defaultModel: string;
  supportsReferences: boolean;
  maxReferences: number;
  docsUrl: string;
  active: boolean;
}

export interface SystemInfo {
  version: string;
  nodeVersion: string;
  environment: string;
  database: { driver: string; sizeBytes: number; schemaVersion: number };
  storage: { driver: string; files: number; bytes: number };
  sessions: number;
  counts: {
    influencers: number;
    images: number;
    contents: number;
    campaigns: number;
    generations: number;
  };
  integrations: {
    id: string;
    name: string;
    status: 'connected' | 'not_configured' | 'planned';
    detail: string;
  }[];
}

export interface SettingsData {
  preferences: Preferences;
  imageProvider: {
    active: ProviderId | null;
    selected: ProviderId | null;
    providers: ProviderStatus[];
  };
}
