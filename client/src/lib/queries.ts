import { QueryClient, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import type {
  AppSettings,
  AuthStatus,
  Campaign,
  ContentItem,
  DashboardData,
  GenerationRecord,
  InfluencerSummary,
  IntegrationStatus,
  MediaItem,
} from '../../../shared/types';
import type { IdentitySheet } from '../../../shared/prompt';
import { api, qs } from './api';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      retry: (count, err) => count < 1 && !(err as { status?: number })?.status,
      refetchOnWindowFocus: false,
    },
  },
});

/** Invalida tudo que pode ter mudado após uma alteração de dados. */
export function invalidateData() {
  return queryClient.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'auth' });
}

export const useAuthStatus = () => useQuery({ queryKey: ['auth'], queryFn: () => api.get<AuthStatus>('/api/auth/status'), staleTime: 60_000 });

export const useDashboard = () => useQuery({ queryKey: ['dashboard'], queryFn: () => api.get<DashboardData>('/api/dashboard') });

export const useInfluencers = (status: 'active' | 'archived' | 'all' = 'active', q = '') =>
  useQuery({
    queryKey: ['influencers', status, q],
    queryFn: () => api.get<{ items: InfluencerSummary[] }>(`/api/influencers${qs({ status, q })}`).then((r) => r.items),
  });

export interface InfluencerDetail {
  influencer: InfluencerSummary;
  identitySheet: IdentitySheet;
  references: MediaItem[];
  images: MediaItem[];
  generations: GenerationRecord[];
}
export const useInfluencer = (id: string | undefined) =>
  useQuery({
    queryKey: ['influencer', id],
    queryFn: () => api.get<InfluencerDetail>(`/api/influencers/${id}`),
    enabled: Boolean(id),
  });

export interface MediaFilters {
  influencerId?: string;
  campaignId?: string;
  kind?: string;
  reference?: boolean;
}
export const useMedia = (filters: MediaFilters, limit = 60) =>
  useQuery({
    queryKey: ['media', filters, limit],
    queryFn: () =>
      api.get<{ items: MediaItem[]; total: number }>(
        `/api/media${qs({ ...filters, reference: filters.reference ? 1 : undefined, limit })}`,
      ),
  });

/** Galeria paginada (60 por página) — "Carregar mais" busca a próxima página. */
export const useMediaPages = (filters: MediaFilters) =>
  useInfiniteQuery({
    queryKey: ['media', 'pages', filters],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      api.get<{ items: MediaItem[]; total: number; offset: number; limit: number }>(
        `/api/media${qs({ ...filters, reference: filters.reference ? 1 : undefined, limit: 60, offset: pageParam })}`,
      ),
    getNextPageParam: (last) => (last.offset + last.items.length < last.total ? last.offset + last.items.length : undefined),
  });

export const useContents = (filters: { influencerId?: string; campaignId?: string; status?: string; category?: string; q?: string } = {}) =>
  useQuery({
    queryKey: ['contents', filters],
    queryFn: () => api.get<{ items: ContentItem[] }>(`/api/contents${qs(filters)}`).then((r) => r.items),
  });

export const useCampaigns = (filters: { status?: string; influencerId?: string; q?: string } = {}) =>
  useQuery({
    queryKey: ['campaigns', filters],
    queryFn: () => api.get<{ items: Campaign[] }>(`/api/campaigns${qs(filters)}`).then((r) => r.items),
  });

export const useSettings = () =>
  useQuery({ queryKey: ['settings'], queryFn: () => api.get<{ settings: AppSettings }>('/api/settings').then((r) => r.settings) });

export const useIntegrations = () =>
  useQuery({ queryKey: ['integrations'], queryFn: () => api.get<IntegrationStatus>('/api/integrations') });
