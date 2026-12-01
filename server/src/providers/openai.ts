import type { AspectRatio } from '@nexus/shared';
import { ProviderError, kindFromStatus, wrapNetworkError, type FetchLike, type ImageProvider } from './types';

/**
 * OpenAI Images (modelos gpt-image-*).
 * Sem referências: POST /v1/images/generations (JSON).
 * Com referências: POST /v1/images/edits (multipart, campo `image[]` repetido).
 *
 * Docs: https://platform.openai.com/docs/api-reference/images
 */
const BASE_URL = 'https://api.openai.com/v1';

/** gpt-image-* aceita 1024x1024, 1024x1536 (retrato) e 1536x1024 (paisagem). */
export function openAiSize(aspectRatio: AspectRatio): string {
  if (aspectRatio === '1:1') return '1024x1024';
  if (aspectRatio === '16:9') return '1536x1024';
  return '1024x1536';
}

interface OpenAiImageResponse {
  data?: { b64_json?: string }[];
  output_format?: string;
  error?: { message?: string; code?: string; type?: string };
}

const EXT: Record<string, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };

export function createOpenAiProvider(
  apiKey: string | null,
  quality: 'low' | 'medium' | 'high' | 'auto' = 'auto',
  fetchImpl: FetchLike = fetch,
): ImageProvider {
  return {
    id: 'openai',
    name: 'OpenAI Images',
    envVar: 'OPENAI_API_KEY',
    modelEnvVar: 'OPENAI_IMAGE_MODEL',
    defaultModel: 'gpt-image-1',
    docsUrl: 'https://platform.openai.com/docs/guides/image-generation',
    supportsReferences: true,
    maxReferences: 4,
    apiKey,

    async generate({ prompt, aspectRatio, references, signal }, model) {
      if (!apiKey) throw new ProviderError('OPENAI_API_KEY não configurada.', 'auth');
      const size = openAiSize(aspectRatio);
      let res: Response;
      try {
        if (references.length > 0) {
          const form = new FormData();
          form.append('model', model);
          form.append('prompt', prompt);
          form.append('size', size);
          form.append('quality', quality);
          form.append('n', '1');
          references.forEach((ref, index) => {
            const blob = new Blob([new Uint8Array(ref.data)], { type: ref.mimeType });
            form.append('image[]', blob, `reference-${index + 1}.${EXT[ref.mimeType] ?? 'png'}`);
          });
          res = await fetchImpl(`${BASE_URL}/images/edits`, {
            method: 'POST',
            headers: { authorization: `Bearer ${apiKey}` },
            body: form,
            signal,
          });
        } else {
          res = await fetchImpl(`${BASE_URL}/images/generations`, {
            method: 'POST',
            headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
            body: JSON.stringify({ model, prompt, size, quality, n: 1 }),
            signal,
          });
        }
      } catch (err) {
        wrapNetworkError(err, 'OpenAI');
      }

      const json = (await res.json().catch(() => ({}))) as OpenAiImageResponse;
      if (!res.ok) {
        const message = json.error?.message ?? `HTTP ${res.status}`;
        const kind = json.error?.code === 'moderation_blocked' ? 'safety' : kindFromStatus(res.status);
        throw new ProviderError(`OpenAI recusou a requisição: ${message}`, kind, res.status);
      }
      const b64 = json.data?.[0]?.b64_json;
      if (!b64) throw new ProviderError('A OpenAI não retornou uma imagem.', 'invalid_response');
      const format = json.output_format ?? 'png';
      const mimeType = format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
      return { data: Buffer.from(b64, 'base64'), mimeType, model };
    },

    async testConnection(model, signal) {
      if (!apiKey) return { ok: false, message: 'OPENAI_API_KEY não configurada no servidor.' };
      try {
        const res = await fetchImpl(`${BASE_URL}/models/${encodeURIComponent(model)}`, {
          headers: { authorization: `Bearer ${apiKey}` },
          signal,
        });
        if (res.ok) return { ok: true, message: `Conexão OK. Modelo "${model}" disponível para esta chave.` };
        const json = (await res.json().catch(() => ({}))) as OpenAiImageResponse;
        if (res.status === 404) return { ok: false, message: `Chave aceita, mas o modelo "${model}" não foi encontrado.` };
        return { ok: false, message: `Falha (${res.status}): ${json.error?.message ?? 'erro desconhecido'}` };
      } catch (err) {
        return { ok: false, message: `Não foi possível conectar: ${(err as Error).message}` };
      }
    },
  };
}
