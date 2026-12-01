import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type {
  AuthStatus,
  CampaignInput,
  CampaignRecord,
  ContentInput,
  ContentRecord,
  DashboardData,
  GenerationRecord,
  GenerationRequestInput,
  GenerationResult,
  ImageDetail,
  ImageRecord,
  ImageUpdate,
  Influencer,
  InfluencerInput,
  InfluencerSummary,
  Preferences,
  PromptPreview,
  ProviderId,
  SessionInfo,
  SettingsData,
  SystemInfo,
} from '@nexus/shared';
import { api, toQuery } from './api';

export const keys = {
  auth: ['auth'] as const,
  dashboard: ['dashboard'] as const,
  influencers: (filter?: object) => ['influencers', filter ?? {}] as const,
  influencer: (id: string) => ['influencer', id] as const,
  images: (filter?: object) => ['images', filter ?? {}] as const,
  image: (id: string) => ['image', id] as const,
  generations: (influencerId?: string) => ['generations', influencerId ?? 'all'] as const,
  contents: (filter?: object) => ['contents', filter ?? {}] as const,
  campaigns: (filter?: object) => ['campaigns', filter ?? {}] as const,
  settings: ['settings'] as const,
  system: ['system'] as const,
  sessions: ['sessions'] as const,
};

/** Dados de domínio mudam juntos (contagens, vínculos...). Invalidamos tudo, exceto auth/config. */
function useInvalidateData() {
  const qc = useQueryClient();
  return () =>
    qc.invalidateQueries({
      predicate: (q) => !['auth', 'settings', 'sessions'].includes(String(q.queryKey[0])),
    });
}

// ---------------------------------------------------------------------------
// Autenticação
// ---------------------------------------------------------------------------

export const useAuthStatus = () =>
  useQuery({ queryKey: keys.auth, queryFn: () => api<AuthStatus>('/auth/status'), staleTime: 60_000, retry: 1 });

function useAuthMutation<T>(fn: (input: T) => Promise<AuthStatus>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (status) => {
      qc.removeQueries({ predicate: (q) => q.queryKey[0] !== 'auth' });
      qc.setQueryData(keys.auth, status);
    },
  });
}

export const useLogin = () =>
  useAuthMutation((input: { username: string; password: string }) =>
    api<AuthStatus>('/auth/login', { method: 'POST', body: input }),
  );
export const useSetup = () =>
  useAuthMutation((input: { token: string; username: string; password: string }) =>
    api<AuthStatus>('/auth/setup', { method: 'POST', body: input }),
  );
export const useLogout = () => useAuthMutation(() => api<AuthStatus>('/auth/logout', { method: 'POST' }));

export const useSessions = () => useQuery({ queryKey: keys.sessions, queryFn: () => api<SessionInfo[]>('/auth/sessions') });

export function useChangePassword() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { currentPassword: string; newPassword: string }) =>
      api<{ ok: true; revokedSessions: number }>('/auth/change-password', { method: 'POST', body: input }),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.sessions }),
  });
}

export function useRevokeOtherSessions() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api<{ ok: true; revokedSessions: number }>('/auth/sessions/revoke-others', { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.sessions }),
  });
}

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------

export const useDashboard = () => useQuery({ queryKey: keys.dashboard, queryFn: () => api<DashboardData>('/dashboard') });

// ---------------------------------------------------------------------------
// Influenciadores
// ---------------------------------------------------------------------------

export interface InfluencerFilter {
  status?: 'active' | 'archived' | 'all';
  q?: string;
  niche?: string;
}

export const useInfluencers = (filter: InfluencerFilter = {}) =>
  useQuery({
    queryKey: keys.influencers(filter),
    queryFn: () => api<InfluencerSummary[]>(`/influencers${toQuery({ ...filter })}`),
    placeholderData: keepPreviousData,
  });

/** Lista enxuta (todos os status) para selects. */
export const useInfluencerOptions = () => useInfluencers({ status: 'all' });

export const useInfluencer = (id: string | undefined) =>
  useQuery({
    queryKey: keys.influencer(id ?? ''),
    queryFn: () => api<Influencer>(`/influencers/${id}`),
    enabled: !!id,
  });

export function useSaveInfluencer() {
  const invalidate = useInvalidateData();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: InfluencerInput }) =>
      id
        ? api<Influencer>(`/influencers/${id}`, { method: 'PUT', body: input })
        : api<Influencer>('/influencers', { method: 'POST', body: input }),
    onSuccess: () => invalidate(),
  });
}

export function useInfluencerAction() {
  const invalidate = useInvalidateData();
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'duplicate' | 'archive' | 'restore' }) =>
      api<Influencer>(`/influencers/${id}/${action}`, { method: 'POST' }),
    onSuccess: () => invalidate(),
  });
}

export function useDeleteInfluencer() {
  const invalidate = useInvalidateData();
  return useMutation({
    mutationFn: ({ id, deleteImages }: { id: string; deleteImages: boolean }) =>
      api<{ ok: true; deletedImages: number }>(`/influencers/${id}${toQuery({ deleteImages })}`, { method: 'DELETE' }),
    onSuccess: () => invalidate(),
  });
}

export function useSetMainImage() {
  const invalidate = useInvalidateData();
  return useMutation({
    mutationFn: ({ influencerId, imageId }: { influencerId: string; imageId: string | null }) =>
      api<Influencer>(`/influencers/${influencerId}/main-image`, { method: 'PUT', body: { imageId } }),
    onSuccess: () => invalidate(),
  });
}

// ---------------------------------------------------------------------------
// Imagens
// ---------------------------------------------------------------------------

export interface ImageFilter {
  influencerId?: string;
  campaignId?: string;
  source?: 'generated' | 'upload';
  reference?: boolean;
  unassigned?: boolean;
  limit?: number;
}

export const useImages = (filter: ImageFilter = {}, enabled = true) =>
  useQuery({
    queryKey: keys.images(filter),
    queryFn: () => api<{ items: ImageRecord[]; total: number }>(`/images${toQuery({ ...filter })}`),
    placeholderData: keepPreviousData,
    enabled,
  });

export const useImageDetail = (id: string | null) =>
  useQuery({ queryKey: keys.image(id ?? ''), queryFn: () => api<ImageDetail>(`/images/${id}`), enabled: !!id });

export function useUpdateImage() {
  const invalidate = useInvalidateData();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: ImageUpdate }) =>
      api<ImageRecord>(`/images/${id}`, { method: 'PATCH', body: patch }),
    onSuccess: () => invalidate(),
  });
}

export function useDeleteImage() {
  const invalidate = useInvalidateData();
  return useMutation({
    mutationFn: (id: string) => api<{ ok: true }>(`/images/${id}`, { method: 'DELETE' }),
    onSuccess: () => invalidate(),
  });
}

export function useUploadImage() {
  const invalidate = useInvalidateData();
  return useMutation({
    mutationFn: (form: FormData) => api<ImageRecord>('/images/upload', { method: 'POST', body: form }),
    onSuccess: () => invalidate(),
  });
}

// ---------------------------------------------------------------------------
// Geração
// ---------------------------------------------------------------------------

export const usePromptPreview = () =>
  useMutation({
    mutationFn: (input: GenerationRequestInput) =>
      api<PromptPreview>('/generations/preview', { method: 'POST', body: input }),
  });

export function useGenerate() {
  const invalidate = useInvalidateData();
  return useMutation({
    mutationFn: (input: GenerationRequestInput) =>
      api<GenerationResult>('/generations', { method: 'POST', body: input }),
    onSettled: () => invalidate(),
  });
}

export const useGenerations = (influencerId?: string) =>
  useQuery({
    queryKey: keys.generations(influencerId),
    queryFn: () => api<GenerationRecord[]>(`/generations${toQuery({ influencerId })}`),
  });

// ---------------------------------------------------------------------------
// Conteúdo
// ---------------------------------------------------------------------------

export interface ContentFilter {
  influencerId?: string;
  campaignId?: string;
  status?: string;
  category?: string;
}

export const useContents = (filter: ContentFilter = {}) =>
  useQuery({
    queryKey: keys.contents(filter),
    queryFn: () => api<ContentRecord[]>(`/contents${toQuery({ ...filter })}`),
    placeholderData: keepPreviousData,
  });

export function useSaveContent() {
  const invalidate = useInvalidateData();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: ContentInput }) =>
      id
        ? api<ContentRecord>(`/contents/${id}`, { method: 'PUT', body: input })
        : api<ContentRecord>('/contents', { method: 'POST', body: input }),
    onSuccess: () => invalidate(),
  });
}

export function useDeleteContent() {
  const invalidate = useInvalidateData();
  return useMutation({
    mutationFn: (id: string) => api<{ ok: true }>(`/contents/${id}`, { method: 'DELETE' }),
    onSuccess: () => invalidate(),
  });
}

// ---------------------------------------------------------------------------
// Afiliados
// ---------------------------------------------------------------------------

export const useCampaigns = (filter: { influencerId?: string; status?: string } = {}) =>
  useQuery({
    queryKey: keys.campaigns(filter),
    queryFn: () => api<CampaignRecord[]>(`/campaigns${toQuery({ ...filter })}`),
    placeholderData: keepPreviousData,
  });

export function useSaveCampaign() {
  const invalidate = useInvalidateData();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: CampaignInput }) =>
      id
        ? api<CampaignRecord>(`/campaigns/${id}`, { method: 'PUT', body: input })
        : api<CampaignRecord>('/campaigns', { method: 'POST', body: input }),
    onSuccess: () => invalidate(),
  });
}

export function useDeleteCampaign() {
  const invalidate = useInvalidateData();
  return useMutation({
    mutationFn: (id: string) => api<{ ok: true }>(`/campaigns/${id}`, { method: 'DELETE' }),
    onSuccess: () => invalidate(),
  });
}

// ---------------------------------------------------------------------------
// Configurações
// ---------------------------------------------------------------------------

export const useSettings = () => useQuery({ queryKey: keys.settings, queryFn: () => api<SettingsData>('/settings') });

export const useSystemInfo = () =>
  useQuery({ queryKey: keys.system, queryFn: () => api<SystemInfo>('/settings/system') });

export function useSavePreferences() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (prefs: Preferences) => api<SettingsData>('/settings/preferences', { method: 'PUT', body: prefs }),
    onSuccess: (data) => qc.setQueryData(keys.settings, data),
  });
}

export function useSaveProvider() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { provider: ProviderId | null; model?: string }) =>
      api<SettingsData>('/settings/image-provider', { method: 'PUT', body: input }),
    onSuccess: (data) => {
      qc.setQueryData(keys.settings, data);
      qc.invalidateQueries({ queryKey: keys.dashboard });
      qc.invalidateQueries({ queryKey: keys.system });
    },
  });
}

export const useTestProvider = () =>
  useMutation({
    mutationFn: (provider: ProviderId) =>
      api<{ ok: boolean; message: string }>('/settings/image-provider/test', { method: 'POST', body: { provider } }),
  });
