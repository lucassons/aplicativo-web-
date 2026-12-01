import type { AspectRatio, ProviderId } from '@nexus/shared';

export interface ReferenceImage {
  mimeType: string;
  data: Buffer;
}

export interface ImageGenerationRequest {
  prompt: string;
  aspectRatio: AspectRatio;
  references: ReferenceImage[];
  signal?: AbortSignal;
}

export interface ImageGenerationResult {
  data: Buffer;
  mimeType: string;
  model: string;
  /** Texto opcional devolvido pelo modelo junto com a imagem. */
  text?: string;
}

/**
 * Contrato de um provedor de geração de imagens.
 * Implementações vivem em src/providers/*.ts e são registradas em registry.ts.
 * Toda chamada acontece no backend: a chave nunca chega ao navegador.
 */
export interface ImageProvider {
  readonly id: ProviderId;
  readonly name: string;
  readonly envVar: string;
  readonly modelEnvVar: string;
  readonly defaultModel: string;
  readonly docsUrl: string;
  readonly supportsReferences: boolean;
  readonly maxReferences: number;
  /** Chave configurada no ambiente (null = não configurado). */
  readonly apiKey: string | null;
  generate(request: ImageGenerationRequest, model: string): Promise<ImageGenerationResult>;
  testConnection(model: string, signal?: AbortSignal): Promise<{ ok: boolean; message: string }>;
}

/** Erro vindo do provedor de IA, com mensagem segura para exibir ao usuário. */
export class ProviderError extends Error {
  constructor(
    message: string,
    public readonly kind: 'auth' | 'safety' | 'quota' | 'bad_request' | 'unavailable' | 'invalid_response' | 'timeout',
    public readonly upstreamStatus?: number,
  ) {
    super(message);
    this.name = 'ProviderError';
  }
}

export type FetchLike = typeof fetch;

/** Converte erros de rede/timeout em ProviderError. */
export function wrapNetworkError(err: unknown, providerName: string): never {
  if (err instanceof ProviderError) throw err;
  const name = (err as { name?: string } | null)?.name;
  if (name === 'TimeoutError' || name === 'AbortError') {
    throw new ProviderError(`${providerName} não respondeu a tempo. Tente novamente.`, 'timeout');
  }
  throw new ProviderError(`Não foi possível conectar ao ${providerName}: ${(err as Error)?.message ?? 'erro de rede'}`, 'unavailable');
}

/** Mapeia status HTTP do provedor para um tipo de erro. */
export function kindFromStatus(status: number): ProviderError['kind'] {
  if (status === 401 || status === 403) return 'auth';
  if (status === 429) return 'quota';
  if (status === 400 || status === 404 || status === 422) return 'bad_request';
  return 'unavailable';
}
