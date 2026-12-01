import { describe, expect, it } from 'vitest';
import { GeminiProvider } from '../server/providers/gemini';
import { OpenAIProvider } from '../server/providers/openai';
import { ProviderError, type FetchLike } from '../server/providers/types';
import { PNG_1X1 } from './helpers';

const PNG_B64 = Buffer.from(PNG_1X1).toString('base64');

function mockFetch(handler: (url: string, init: RequestInit) => Response | Promise<Response>) {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const fn: FetchLike = async (input, init = {}) => {
    calls.push({ url: String(input), init });
    return handler(String(input), init);
  };
  return { fn, calls };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

describe('GeminiProvider (contrato da API REST, com fetch simulado)', () => {
  it('monta generateContent com referências e lê a imagem inline', async () => {
    const { fn, calls } = mockFetch(() =>
      json({ candidates: [{ content: { parts: [{ text: 'ok' }, { inlineData: { mimeType: 'image/png', data: PNG_B64 } }] } }] }),
    );
    const p = new GeminiProvider('KEY123', 'gemini-2.5-flash-image', 'https://g.test/v1beta', fn);
    const out = await p.generate({ prompt: 'retrato', aspectRatio: '3:4', references: [{ mimeType: 'image/png', data: PNG_1X1 }] });

    expect(calls[0]!.url).toBe('https://g.test/v1beta/models/gemini-2.5-flash-image:generateContent');
    expect((calls[0]!.init.headers as Record<string, string>)['x-goog-api-key']).toBe('KEY123');
    const body = JSON.parse(String(calls[0]!.init.body));
    expect(body.contents[0].parts[0].text).toBe('retrato');
    expect(body.contents[0].parts[1].inline_data.mime_type).toBe('image/png');
    expect(body.generationConfig.imageConfig.aspectRatio).toBe('3:4');
    expect(out.data).toEqual(PNG_1X1);
    expect(p.supportsReferences).toBe(true);
  });

  it('identifica bloqueio de segurança', async () => {
    const { fn } = mockFetch(() => json({ promptFeedback: { blockReason: 'SAFETY' } }));
    const p = new GeminiProvider('k', 'gemini-2.5-flash-image', 'https://g.test', fn);
    await expect(p.generate({ prompt: 'x', aspectRatio: '1:1', references: [] })).rejects.toMatchObject({ code: 'PROVIDER_BLOCKED' });
  });

  it('converte erros HTTP (chave inválida, cota)', async () => {
    const p401 = new GeminiProvider('k', 'gemini-2.5-flash-image', 'https://g.test', mockFetch(() => json({ error: { message: 'API key not valid' } }, 403)).fn);
    await expect(p401.generate({ prompt: 'x', aspectRatio: '1:1', references: [] })).rejects.toMatchObject({ code: 'PROVIDER_AUTH' });
    const p429 = new GeminiProvider('k', 'gemini-2.5-flash-image', 'https://g.test', mockFetch(() => json({}, 429)).fn);
    await expect(p429.generate({ prompt: 'x', aspectRatio: '1:1', references: [] })).rejects.toBeInstanceOf(ProviderError);
  });

  it('usa o endpoint predict para modelos Imagen (sem referências)', async () => {
    const { fn, calls } = mockFetch(() => json({ predictions: [{ bytesBase64Encoded: PNG_B64, mimeType: 'image/png' }] }));
    const p = new GeminiProvider('k', 'imagen-4.0-generate-001', 'https://g.test', fn);
    expect(p.supportsReferences).toBe(false);
    await p.generate({ prompt: 'x', aspectRatio: '4:5', references: [{ mimeType: 'image/png', data: PNG_1X1 }] });
    expect(calls[0]!.url).toBe('https://g.test/models/imagen-4.0-generate-001:predict');
    const body = JSON.parse(String(calls[0]!.init.body));
    expect(body.parameters.aspectRatio).toBe('3:4');
    expect(body.parameters.personGeneration).toBe('allow_adult');
  });
});

describe('OpenAIProvider (contrato da API REST, com fetch simulado)', () => {
  it('usa /images/generations sem referências', async () => {
    const { fn, calls } = mockFetch(() => json({ data: [{ b64_json: PNG_B64 }] }));
    const p = new OpenAIProvider('sk-test', 'gpt-image-1', 'https://o.test/v1', fn);
    const out = await p.generate({ prompt: 'retrato', aspectRatio: '9:16', references: [] });
    expect(calls[0]!.url).toBe('https://o.test/v1/images/generations');
    const body = JSON.parse(String(calls[0]!.init.body));
    expect(body).toMatchObject({ model: 'gpt-image-1', size: '1024x1536', n: 1 });
    expect(out.data).toEqual(PNG_1X1);
  });

  it('usa /images/edits (multipart) com referências', async () => {
    const { fn, calls } = mockFetch(() => json({ data: [{ b64_json: PNG_B64 }] }));
    const p = new OpenAIProvider('sk-test', 'gpt-image-1', 'https://o.test/v1', fn);
    await p.generate({ prompt: 'retrato', aspectRatio: '1:1', references: [{ mimeType: 'image/png', data: PNG_1X1 }] });
    expect(calls[0]!.url).toBe('https://o.test/v1/images/edits');
    const form = calls[0]!.init.body as FormData;
    expect(form.get('model')).toBe('gpt-image-1');
    expect(form.getAll('image[]')).toHaveLength(1);
  });

  it('identifica recusa por moderação', async () => {
    const { fn } = mockFetch(() => json({ error: { message: 'Your request was rejected by the safety system (moderation_blocked)' } }, 400));
    const p = new OpenAIProvider('sk', 'gpt-image-1', 'https://o.test/v1', fn);
    await expect(p.generate({ prompt: 'x', aspectRatio: '1:1', references: [] })).rejects.toMatchObject({ code: 'PROVIDER_BLOCKED' });
  });
});
