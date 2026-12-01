import type { AspectRatio } from '../../shared/options';

export interface ReferenceImage {
  mimeType: string;
  data: Uint8Array;
}

export interface ImageGenerationRequest {
  prompt: string;
  aspectRatio: AspectRatio;
  references: ReferenceImage[];
  signal?: AbortSignal;
}

export interface GeneratedImage {
  data: Uint8Array;
  mimeType: string;
  model: string;
  /** Texto opcional devolvido pelo modelo junto da imagem. */
  note?: string;
}

/**
 * Contrato de um provedor de geração de imagens.
 * Para adicionar um novo provedor: implemente esta interface em
 * server/providers/<nome>.ts e registre-o em server/providers/index.ts.
 */
export interface ImageProvider {
  readonly id: 'gemini' | 'openai';
  readonly name: string;
  readonly model: string;
  /** true quando o modelo aceita imagens de referência para manter a identidade. */
  readonly supportsReferences: boolean;
  readonly maxReferences: number;
  generate(req: ImageGenerationRequest): Promise<GeneratedImage>;
  /** Valida a chave e o modelo sem gerar imagem (sem custo de geração). */
  testConnection(signal?: AbortSignal): Promise<string>;
}

export type ProviderErrorCode =
  | 'PROVIDER_AUTH'
  | 'PROVIDER_BLOCKED'
  | 'PROVIDER_RATE_LIMIT'
  | 'PROVIDER_BAD_REQUEST'
  | 'PROVIDER_BAD_RESPONSE'
  | 'PROVIDER_UNAVAILABLE'
  | 'PROVIDER_TIMEOUT';

export class ProviderError extends Error {
  constructor(
    public readonly code: ProviderErrorCode,
    message: string,
    public readonly httpStatus?: number,
  ) {
    super(message);
    this.name = 'ProviderError';
  }
}

export type FetchLike = (input: string | URL, init?: RequestInit) => Promise<Response>;

/** Converte erros HTTP genéricos em ProviderError com mensagem em português. */
export function httpError(provider: string, status: number, message: string): ProviderError {
  const detail = message ? `: ${message.slice(0, 300)}` : '';
  if (status === 401 || status === 403) return new ProviderError('PROVIDER_AUTH', `${provider} recusou a chave de API (HTTP ${status})${detail}`, status);
  if (status === 429) return new ProviderError('PROVIDER_RATE_LIMIT', `${provider} atingiu o limite de uso/cota (HTTP 429)${detail}`, status);
  if (status === 404) return new ProviderError('PROVIDER_BAD_REQUEST', `${provider}: modelo ou endpoint não encontrado (HTTP 404)${detail}`, status);
  if (status >= 500) return new ProviderError('PROVIDER_UNAVAILABLE', `${provider} está indisponível no momento (HTTP ${status})${detail}`, status);
  return new ProviderError('PROVIDER_BAD_REQUEST', `${provider} rejeitou a solicitação (HTTP ${status})${detail}`, status);
}

/** Envolve fetch tratando timeout/abort e falhas de rede. */
export async function safeFetch(fetchImpl: FetchLike, provider: string, url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetchImpl(url, init);
  } catch (err) {
    const name = (err as { name?: string })?.name;
    if (name === 'TimeoutError' || name === 'AbortError') {
      throw new ProviderError('PROVIDER_TIMEOUT', `${provider} demorou demais para responder.`);
    }
    throw new ProviderError('PROVIDER_UNAVAILABLE', `Não foi possível conectar a ${provider}: ${(err as Error)?.message ?? 'erro de rede'}`);
  }
}

export async function readErrorMessage(res: Response): Promise<string> {
  const text = await res.text().catch(() => '');
  try {
    const json = JSON.parse(text) as { error?: { message?: string } | string };
    if (typeof json.error === 'string') return json.error;
    if (json.error?.message) return json.error.message;
  } catch {
    /* corpo não é JSON */
  }
  return text.slice(0, 300);
}

export const toBase64 = (data: Uint8Array) => Buffer.from(data.buffer, data.byteOffset, data.byteLength).toString('base64');
export const fromBase64 = (b64: string) => new Uint8Array(Buffer.from(b64, 'base64'));
