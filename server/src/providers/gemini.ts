import { ProviderError, kindFromStatus, wrapNetworkError, type FetchLike, type ImageProvider } from './types';

/**
 * Google Gemini — geração nativa de imagens via generateContent (REST v1beta).
 * Suporta imagens de referência enviadas como `inlineData` junto com o texto,
 * o que ajuda a manter a identidade visual do personagem.
 *
 * Docs: https://ai.google.dev/gemini-api/docs/image-generation
 */
const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

const SAFETY_REASONS = new Set([
  'SAFETY',
  'IMAGE_SAFETY',
  'PROHIBITED_CONTENT',
  'IMAGE_PROHIBITED_CONTENT',
  'BLOCKLIST',
  'SPII',
  'RECITATION',
  'IMAGE_RECITATION',
]);

interface GeminiPart {
  text?: string;
  inlineData?: { mimeType?: string; data?: string };
  inline_data?: { mime_type?: string; data?: string };
}

interface GeminiResponse {
  candidates?: { content?: { parts?: GeminiPart[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
  modelVersion?: string;
  error?: { message?: string; status?: string };
}

export function createGeminiProvider(apiKey: string | null, fetchImpl: FetchLike = fetch): ImageProvider {
  return {
    id: 'gemini',
    name: 'Google Gemini',
    envVar: 'GEMINI_API_KEY',
    modelEnvVar: 'GEMINI_IMAGE_MODEL',
    defaultModel: 'gemini-2.5-flash-image',
    docsUrl: 'https://ai.google.dev/gemini-api/docs/image-generation',
    supportsReferences: true,
    maxReferences: 3,
    apiKey,

    async generate({ prompt, aspectRatio, references, signal }, model) {
      if (!apiKey) throw new ProviderError('GEMINI_API_KEY não configurada.', 'auth');
      const parts: GeminiPart[] = [
        ...references.map((ref) => ({ inlineData: { mimeType: ref.mimeType, data: ref.data.toString('base64') } })),
        { text: prompt },
      ];
      const body = {
        contents: [{ role: 'user', parts }],
        generationConfig: {
          responseModalities: ['TEXT', 'IMAGE'],
          imageConfig: { aspectRatio },
        },
      };

      let res: Response;
      try {
        res = await fetchImpl(`${BASE_URL}/models/${encodeURIComponent(model)}:generateContent`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify(body),
          signal,
        });
      } catch (err) {
        wrapNetworkError(err, 'Google Gemini');
      }

      const json = (await res.json().catch(() => ({}))) as GeminiResponse;
      if (!res.ok) {
        const message = json.error?.message ?? `HTTP ${res.status}`;
        throw new ProviderError(`Gemini recusou a requisição: ${message}`, kindFromStatus(res.status), res.status);
      }

      const blockReason = json.promptFeedback?.blockReason;
      if (blockReason) {
        throw new ProviderError(
          `O Gemini bloqueou o pedido (${blockReason}). Ajuste a descrição e tente novamente.`,
          'safety',
        );
      }

      const candidate = json.candidates?.[0];
      const responseParts = candidate?.content?.parts ?? [];
      const imagePart = responseParts.find((p) => p.inlineData?.data || p.inline_data?.data);
      const data = imagePart?.inlineData?.data ?? imagePart?.inline_data?.data;
      const mimeType = imagePart?.inlineData?.mimeType ?? imagePart?.inline_data?.mime_type ?? 'image/png';
      const text = responseParts
        .map((p) => p.text)
        .filter(Boolean)
        .join('\n')
        .trim();

      if (!data) {
        if (candidate?.finishReason && SAFETY_REASONS.has(candidate.finishReason)) {
          throw new ProviderError(
            `O Gemini não gerou a imagem por política de segurança (${candidate.finishReason}). Ajuste a descrição.`,
            'safety',
          );
        }
        throw new ProviderError(
          `O Gemini não retornou uma imagem${text ? `: "${text.slice(0, 300)}"` : '.'}`,
          'invalid_response',
        );
      }

      return { data: Buffer.from(data, 'base64'), mimeType, model: json.modelVersion ?? model, text: text || undefined };
    },

    async testConnection(model, signal) {
      if (!apiKey) return { ok: false, message: 'GEMINI_API_KEY não configurada no servidor.' };
      try {
        const res = await fetchImpl(`${BASE_URL}/models/${encodeURIComponent(model)}`, {
          headers: { 'x-goog-api-key': apiKey },
          signal,
        });
        if (res.ok) return { ok: true, message: `Conexão OK. Modelo "${model}" disponível para esta chave.` };
        const json = (await res.json().catch(() => ({}))) as GeminiResponse;
        if (res.status === 404) return { ok: false, message: `Chave aceita, mas o modelo "${model}" não foi encontrado.` };
        return { ok: false, message: `Falha (${res.status}): ${json.error?.message ?? 'erro desconhecido'}` };
      } catch (err) {
        return { ok: false, message: `Não foi possível conectar: ${(err as Error).message}` };
      }
    },
  };
}
