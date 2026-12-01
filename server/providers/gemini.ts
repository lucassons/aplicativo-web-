import type { AspectRatio } from '../../shared/options';
import {
  ProviderError,
  fromBase64,
  httpError,
  readErrorMessage,
  safeFetch,
  toBase64,
  type FetchLike,
  type GeneratedImage,
  type ImageGenerationRequest,
  type ImageProvider,
} from './types';

/**
 * Provedor Google (Gemini API / Google AI Studio).
 *
 * - Modelos "gemini-*-image*" (ex.: gemini-2.5-flash-image) usam o endpoint
 *   generateContent e ACEITAM imagens de referência → melhor consistência.
 * - Modelos "imagen-*" (ex.: imagen-4.0-generate-001) usam o endpoint predict
 *   e NÃO aceitam referências → apenas a ficha textual é usada.
 *
 * Chave: GEMINI_API_KEY (crie em https://aistudio.google.com/apikey).
 */
export class GeminiProvider implements ImageProvider {
  readonly id = 'gemini' as const;
  readonly name = 'Google Gemini';
  readonly supportsReferences: boolean;
  readonly maxReferences: number;

  constructor(
    private readonly apiKey: string,
    readonly model: string,
    private readonly baseUrl: string,
    private readonly fetchImpl: FetchLike = fetch,
  ) {
    this.supportsReferences = !this.isImagen;
    this.maxReferences = this.isImagen ? 0 : 3;
  }

  private get isImagen(): boolean {
    return this.model.startsWith('imagen');
  }

  private headers(): Record<string, string> {
    return { 'Content-Type': 'application/json', 'x-goog-api-key': this.apiKey };
  }

  async generate(req: ImageGenerationRequest): Promise<GeneratedImage> {
    return this.isImagen ? this.generateImagen(req) : this.generateGemini(req);
  }

  private async generateGemini(req: ImageGenerationRequest): Promise<GeneratedImage> {
    const references = req.references.slice(0, this.maxReferences);
    const body = {
      contents: [
        {
          role: 'user',
          parts: [
            { text: req.prompt },
            ...references.map((r) => ({ inline_data: { mime_type: r.mimeType, data: toBase64(r.data) } })),
          ],
        },
      ],
      generationConfig: {
        responseModalities: ['TEXT', 'IMAGE'],
        imageConfig: { aspectRatio: req.aspectRatio },
      },
    };

    const res = await safeFetch(this.fetchImpl, this.name, `${this.baseUrl}/models/${encodeURIComponent(this.model)}:generateContent`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify(body),
      signal: req.signal,
    });
    if (!res.ok) throw httpError(this.name, res.status, await readErrorMessage(res));

    const json = (await res.json().catch(() => null)) as GeminiResponse | null;
    if (!json) throw new ProviderError('PROVIDER_BAD_RESPONSE', 'Resposta inválida do Gemini.');

    if (json.promptFeedback?.blockReason) {
      throw new ProviderError('PROVIDER_BLOCKED', `O Gemini bloqueou o prompt por política de segurança (${json.promptFeedback.blockReason}). Ajuste a descrição.`);
    }
    const candidate = json.candidates?.[0];
    const parts = candidate?.content?.parts ?? [];
    const imagePart = parts.find((p) => p.inlineData?.data || p.inline_data?.data);
    const inline = imagePart?.inlineData ?? imagePart?.inline_data;
    const note = parts.map((p) => p.text).filter(Boolean).join(' ').trim() || undefined;

    if (!inline?.data) {
      const reason = candidate?.finishReason;
      if (reason && /SAFETY|PROHIBITED|BLOCKLIST|RECITATION|SPII/i.test(reason)) {
        throw new ProviderError('PROVIDER_BLOCKED', `O Gemini recusou gerar a imagem por política de segurança (${reason}). Ajuste a descrição.`);
      }
      throw new ProviderError(
        'PROVIDER_BAD_RESPONSE',
        `O Gemini não retornou imagem${reason ? ` (${reason})` : ''}.${note ? ` Resposta do modelo: ${note.slice(0, 300)}` : ''}`,
      );
    }
    return {
      data: fromBase64(inline.data),
      mimeType: inline.mimeType ?? inline.mime_type ?? 'image/png',
      model: this.model,
      note,
    };
  }

  private async generateImagen(req: ImageGenerationRequest): Promise<GeneratedImage> {
    const body = {
      instances: [{ prompt: req.prompt }],
      parameters: {
        sampleCount: 1,
        aspectRatio: imagenAspect(req.aspectRatio),
        personGeneration: 'allow_adult',
        includeRaiReason: true,
      },
    };
    const res = await safeFetch(this.fetchImpl, this.name, `${this.baseUrl}/models/${encodeURIComponent(this.model)}:predict`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify(body),
      signal: req.signal,
    });
    if (!res.ok) throw httpError(this.name, res.status, await readErrorMessage(res));

    const json = (await res.json().catch(() => null)) as ImagenResponse | null;
    const prediction = json?.predictions?.find((p) => p.bytesBase64Encoded);
    if (!prediction?.bytesBase64Encoded) {
      const reason = json?.predictions?.find((p) => p.raiFilteredReason)?.raiFilteredReason;
      if (reason || (json && (!json.predictions || json.predictions.length === 0))) {
        throw new ProviderError('PROVIDER_BLOCKED', `O Imagen filtrou a imagem por política de segurança${reason ? `: ${reason}` : ''}.`);
      }
      throw new ProviderError('PROVIDER_BAD_RESPONSE', 'O Imagen não retornou imagem.');
    }
    return { data: fromBase64(prediction.bytesBase64Encoded), mimeType: prediction.mimeType ?? 'image/png', model: this.model };
  }

  async testConnection(signal?: AbortSignal): Promise<string> {
    const res = await safeFetch(this.fetchImpl, this.name, `${this.baseUrl}/models/${encodeURIComponent(this.model)}`, {
      method: 'GET',
      headers: { 'x-goog-api-key': this.apiKey },
      signal,
    });
    if (!res.ok) throw httpError(this.name, res.status, await readErrorMessage(res));
    const json = (await res.json().catch(() => ({}))) as { displayName?: string; name?: string };
    return `Conexão OK — modelo ${json.displayName ?? json.name ?? this.model} disponível.`;
  }
}

/** O Imagen aceita apenas 1:1, 3:4, 4:3, 9:16 e 16:9. */
function imagenAspect(ar: AspectRatio): string {
  return ar === '4:5' ? '3:4' : ar;
}

interface InlineData {
  data?: string;
  mimeType?: string;
  mime_type?: string;
}
interface GeminiResponse {
  candidates?: Array<{
    finishReason?: string;
    content?: { parts?: Array<{ text?: string; inlineData?: InlineData; inline_data?: InlineData }> };
  }>;
  promptFeedback?: { blockReason?: string };
}
interface ImagenResponse {
  predictions?: Array<{ bytesBase64Encoded?: string; mimeType?: string; raiFilteredReason?: string }>;
}
