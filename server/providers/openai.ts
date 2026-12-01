import type { AspectRatio } from '../../shared/options';
import {
  ProviderError,
  fromBase64,
  httpError,
  readErrorMessage,
  safeFetch,
  type FetchLike,
  type GeneratedImage,
  type ImageGenerationRequest,
  type ImageProvider,
} from './types';

/**
 * Provedor OpenAI Images (ex.: gpt-image-1).
 *
 * - Sem referências: POST /images/generations
 * - Com referências: POST /images/edits (multipart, campo image[]) — o modelo
 *   usa as imagens como base para manter a identidade.
 *
 * Chave: OPENAI_API_KEY (https://platform.openai.com/api-keys).
 */
export class OpenAIProvider implements ImageProvider {
  readonly id = 'openai' as const;
  readonly name = 'OpenAI Images';
  readonly supportsReferences: boolean;
  readonly maxReferences: number;

  constructor(
    private readonly apiKey: string,
    readonly model: string,
    private readonly baseUrl: string,
    private readonly fetchImpl: FetchLike = fetch,
  ) {
    this.supportsReferences = model.startsWith('gpt-image');
    this.maxReferences = this.supportsReferences ? 4 : 0;
  }

  private size(ar: AspectRatio): string {
    if (this.model.startsWith('dall-e-3')) {
      return ar === '1:1' ? '1024x1024' : ar === '16:9' ? '1792x1024' : '1024x1792';
    }
    return ar === '1:1' ? '1024x1024' : ar === '16:9' ? '1536x1024' : '1024x1536';
  }

  async generate(req: ImageGenerationRequest): Promise<GeneratedImage> {
    const references = this.supportsReferences ? req.references.slice(0, this.maxReferences) : [];
    let res: Response;

    if (references.length > 0) {
      const form = new FormData();
      form.append('model', this.model);
      form.append('prompt', req.prompt);
      form.append('size', this.size(req.aspectRatio));
      form.append('n', '1');
      references.forEach((r, i) => {
        const ext = r.mimeType.split('/')[1] ?? 'png';
        form.append('image[]', new Blob([r.data as Uint8Array<ArrayBuffer>], { type: r.mimeType }), `reference-${i + 1}.${ext}`);
      });
      res = await safeFetch(this.fetchImpl, this.name, `${this.baseUrl}/images/edits`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${this.apiKey}` },
        body: form,
        signal: req.signal,
      });
    } else {
      const body: Record<string, unknown> = { model: this.model, prompt: req.prompt, n: 1, size: this.size(req.aspectRatio) };
      if (this.model.startsWith('dall-e')) body.response_format = 'b64_json';
      res = await safeFetch(this.fetchImpl, this.name, `${this.baseUrl}/images/generations`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${this.apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: req.signal,
      });
    }

    if (!res.ok) {
      const message = await readErrorMessage(res);
      if (res.status === 400 && /moderation|safety|content.?policy/i.test(message)) {
        throw new ProviderError('PROVIDER_BLOCKED', `A OpenAI recusou gerar a imagem por política de segurança: ${message.slice(0, 300)}`, 400);
      }
      throw httpError(this.name, res.status, message);
    }

    const json = (await res.json().catch(() => null)) as { data?: Array<{ b64_json?: string; revised_prompt?: string }> } | null;
    const item = json?.data?.[0];
    if (!item?.b64_json) throw new ProviderError('PROVIDER_BAD_RESPONSE', 'A OpenAI não retornou a imagem em base64.');
    return { data: fromBase64(item.b64_json), mimeType: 'image/png', model: this.model, note: item.revised_prompt };
  }

  async testConnection(signal?: AbortSignal): Promise<string> {
    const res = await safeFetch(this.fetchImpl, this.name, `${this.baseUrl}/models/${encodeURIComponent(this.model)}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${this.apiKey}` },
      signal,
    });
    if (!res.ok) throw httpError(this.name, res.status, await readErrorMessage(res));
    return `Conexão OK — modelo ${this.model} disponível.`;
  }
}
