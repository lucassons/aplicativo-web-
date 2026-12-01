import { afterEach, describe, expect, it } from 'vitest';
import type { GenerationResult, Influencer, ProviderStatus, SettingsData } from '@nexus/shared';
import { PNG_1PX, SETUP_TOKEN, createTestServer, imageForm, influencerPayload, setupOwner, type TestServer } from './helpers';

let server: TestServer;
afterEach(() => server?.cleanup());

interface Call {
  url: string;
  init: RequestInit;
}

function mockFetch(responder: (call: Call) => Response) {
  const calls: Call[] = [];
  const impl = (async (input: string | URL | Request, init?: RequestInit) => {
    const call = { url: String(input), init: init ?? {} };
    calls.push(call);
    return responder(call);
  }) as typeof fetch;
  return { impl, calls };
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

const geminiImage = () =>
  json({
    candidates: [
      { content: { parts: [{ text: 'Aqui está.' }, { inlineData: { mimeType: 'image/png', data: PNG_1PX.toString('base64') } }] } },
    ],
    modelVersion: 'gemini-2.5-flash-image',
  });

async function prepare(env: Record<string, string>, responder: (call: Call) => Response) {
  const mock = mockFetch(responder);
  server = createTestServer({ SETUP_TOKEN, ...env }, mock.impl);
  await setupOwner(server);
  const inf = (await (await server.post('/api/influencers', influencerPayload())).json()) as Influencer;
  return { mock, inf };
}

describe('geração de imagens', () => {
  it('sem provedor configurado: não simula geração e explica como configurar', async () => {
    const { mock, inf } = await prepare({}, () => geminiImage());
    const res = await server.post('/api/generations', { influencerId: inf.id });
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.error.code).toBe('PROVIDER_NOT_CONFIGURED');
    expect(body.error.message).toContain('GEMINI_API_KEY');
    expect(mock.calls).toHaveLength(0);
    const images = await (await server.get('/api/images')).json();
    expect(images.total).toBe(0);

    const preview = await (await server.post('/api/generations/preview', { influencerId: inf.id, scene: 'praia' })).json();
    expect(preview.configured).toBe(false);
    expect(preview.prompt).toContain('praia.');
  });

  it('Gemini: envia prompt + referências pelo backend, salva e associa a imagem', async () => {
    const { mock, inf } = await prepare({ GEMINI_API_KEY: 'AIzaFAKEKEY-1234567890-abcd' }, () => geminiImage());
    const upload = await server.post(
      '/api/images/upload',
      imageForm({ authorized: 'true', influencerId: inf.id, isReference: 'true' }),
    );
    expect(upload.status).toBe(201);

    const res = await server.post('/api/generations', {
      influencerId: inf.id,
      scene: 'café em Lisboa',
      aspectRatio: '9:16',
      setAsMain: true,
    });
    expect(res.status).toBe(201);
    const result = (await res.json()) as GenerationResult;
    expect(result.generation).toMatchObject({ status: 'succeeded', provider: 'gemini', referenceCount: 1, aspectRatio: '9:16' });
    expect(result.image).toMatchObject({ source: 'generated', influencerId: inf.id, generationId: result.generation.id });

    expect(mock.calls).toHaveLength(1);
    const call = mock.calls[0]!;
    expect(call.url).toBe(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent',
    );
    expect((call.init.headers as Record<string, string>)['x-goog-api-key']).toBe('AIzaFAKEKEY-1234567890-abcd');
    const sent = JSON.parse(String(call.init.body));
    expect(sent.generationConfig).toEqual({ responseModalities: ['TEXT', 'IMAGE'], imageConfig: { aspectRatio: '9:16' } });
    expect(sent.contents[0].parts[0].inlineData.mimeType).toBe('image/png');
    expect(sent.contents[0].parts[1].text).toContain('café em Lisboa');
    expect(sent.contents[0].parts[1].text).toContain('REFERENCE IMAGES');

    const updated = (await (await server.get(`/api/influencers/${inf.id}`)).json()) as Influencer;
    expect(updated.mainImageId).toBe(result.image.id);

    const detail = await (await server.get(`/api/images/${result.image.id}`)).json();
    expect(detail.generation.prompt).toContain('Luna Vega');
    expect((await server.get(result.image.url)).status).toBe(200);
  });

  it('registra falhas do provedor (ex.: bloqueio de segurança) sem salvar imagem', async () => {
    const { inf } = await prepare({ GEMINI_API_KEY: 'AIzaFAKEKEY-1234567890-abcd' }, () =>
      json({ candidates: [{ finishReason: 'IMAGE_SAFETY', content: { parts: [] } }] }),
    );
    const res = await server.post('/api/generations', { influencerId: inf.id });
    expect(res.status).toBe(422);
    expect((await res.json()).error.code).toBe('PROVIDER_SAFETY');
    const history = await (await server.get(`/api/influencers/${inf.id}/generations`)).json();
    expect(history[0]).toMatchObject({ status: 'failed' });
    expect((await (await server.get('/api/images')).json()).total).toBe(0);
  });

  it('trata chave inválida e resposta sem imagem', async () => {
    let mode: 'auth' | 'text' = 'auth';
    const { inf } = await prepare({ GEMINI_API_KEY: 'AIzaFAKEKEY-1234567890-abcd' }, () =>
      mode === 'auth'
        ? json({ error: { message: 'API key not valid', status: 'INVALID_ARGUMENT' } }, 403)
        : json({ candidates: [{ content: { parts: [{ text: 'Não consigo.' }] } }] }),
    );
    const auth = await server.post('/api/generations', { influencerId: inf.id });
    expect(auth.status).toBe(502);
    expect((await auth.json()).error.code).toBe('PROVIDER_AUTH');
    mode = 'text';
    const text = await server.post('/api/generations', { influencerId: inf.id });
    expect((await text.json()).error.message).toContain('Não consigo.');
  });

  it('OpenAI: usa /images/generations sem referências e /images/edits com image[]', async () => {
    const { mock, inf } = await prepare({ OPENAI_API_KEY: 'sk-test-FAKE-1234567890abcd' }, () =>
      json({ data: [{ b64_json: PNG_1PX.toString('base64') }], output_format: 'png' }),
    );
    const first = await server.post('/api/generations', { influencerId: inf.id, aspectRatio: '1:1' });
    expect(first.status).toBe(201);
    expect(mock.calls[0]!.url).toBe('https://api.openai.com/v1/images/generations');
    expect(JSON.parse(String(mock.calls[0]!.init.body))).toMatchObject({ model: 'gpt-image-1', size: '1024x1024', n: 1 });
    expect((mock.calls[0]!.init.headers as Record<string, string>).authorization).toBe('Bearer sk-test-FAKE-1234567890abcd');

    const { image } = (await first.json()) as GenerationResult;
    await server.patch(`/api/images/${image.id}`, { isReference: true });
    const second = await server.post('/api/generations', { influencerId: inf.id, aspectRatio: '4:5' });
    expect(second.status).toBe(201);
    const call = mock.calls[1]!;
    expect(call.url).toBe('https://api.openai.com/v1/images/edits');
    const form = call.init.body as FormData;
    expect(form.getAll('image[]')).toHaveLength(1);
    expect(form.get('size')).toBe('1024x1536');
  });

  it('nunca expõe a chave completa nas configurações e permite escolher o provedor', async () => {
    const key = 'AIzaFAKEKEY-1234567890-abcd';
    await prepare({ GEMINI_API_KEY: key, OPENAI_API_KEY: 'sk-test-FAKE-1234567890abcd' }, () => json({}));
    const res = await server.get('/api/settings');
    const text = await res.text();
    expect(text).not.toContain(key);
    expect(text).not.toContain('sk-test-FAKE');
    const data = JSON.parse(text) as SettingsData;
    const gemini = data.imageProvider.providers.find((p: ProviderStatus) => p.id === 'gemini')!;
    expect(gemini.keyHint).toBe('••••abcd');
    expect(data.imageProvider.active).toBe('gemini');

    const switched = (await (
      await server.put('/api/settings/image-provider', { provider: 'openai', model: 'gpt-image-1-mini' })
    ).json()) as SettingsData;
    expect(switched.imageProvider.active).toBe('openai');
    expect(switched.imageProvider.providers.find((p) => p.id === 'openai')!.model).toBe('gpt-image-1-mini');
  });

  it('não permite ativar provedor sem chave', async () => {
    await prepare({}, () => json({}));
    const res = await server.put('/api/settings/image-provider', { provider: 'openai' });
    expect(res.status).toBe(400);
  });

  it('testa a conexão com o provedor', async () => {
    await prepare({ GEMINI_API_KEY: 'AIzaFAKEKEY-1234567890-abcd' }, (call) =>
      call.url.endsWith('/models/gemini-2.5-flash-image') ? json({ name: 'models/gemini-2.5-flash-image' }) : json({}, 500),
    );
    const res = await (await server.post('/api/settings/image-provider/test', { provider: 'gemini' })).json();
    expect(res.ok).toBe(true);
    const missing = await (await server.post('/api/settings/image-provider/test', { provider: 'openai' })).json();
    expect(missing.ok).toBe(false);
  });
});
