import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createInfluencer, createTestApp } from './helpers';

let t: ReturnType<typeof createTestApp>;
beforeEach(async () => {
  t = createTestApp();
  await t.setupOwner();
});
afterEach(() => t.cleanup());

describe('central de afiliados', () => {
  it('cadastra campanha com link válido e filtra por status', async () => {
    const inf = await createInfluencer(t);
    const ok = await t.json('POST', '/api/campaigns', {
      productName: 'Fone Bluetooth',
      brand: 'Marca Z',
      category: 'Eletrônicos',
      affiliateUrl: 'https://exemplo.com/afiliado?id=1',
      influencerId: inf.id,
      status: 'in_production',
    });
    expect(ok.status).toBe(201);
    expect(ok.body.campaign).toMatchObject({ status: 'in_production', influencerId: inf.id });
    expect((await t.json('GET', '/api/campaigns?status=in_production')).body.items).toHaveLength(1);
    expect((await t.json('GET', '/api/campaigns?status=published')).body.items).toHaveLength(0);
  });

  it('recusa links que não são http(s)', async () => {
    const res = await t.json('POST', '/api/campaigns', { productName: 'X', affiliateUrl: 'javascript:alert(1)' });
    expect(res.status).toBe(400);
  });

  it('não aceita status inexistente', async () => {
    const res = await t.json('POST', '/api/campaigns', { productName: 'X', status: 'vendida' });
    expect(res.status).toBe(400);
  });
});

describe('estúdio de conteúdo', () => {
  it('cria, atualiza status e exclui', async () => {
    const inf = await createInfluencer(t);
    const created = await t.json('POST', '/api/contents', { title: 'Look da semana', influencerId: inf.id, category: 'carousel' });
    expect(created.status).toBe(201);
    expect(created.body.content.status).toBe('draft');

    const updated = await t.json('PATCH', `/api/contents/${created.body.content.id}`, { status: 'done' });
    expect(updated.body.content.status).toBe('done');
    expect(updated.body.content).toMatchObject({ influencerId: inf.id, category: 'carousel' });
    expect((await t.json('GET', `/api/contents?influencerId=${inf.id}`)).body.items).toHaveLength(1);

    const dash = await t.json('GET', '/api/dashboard');
    expect(dash.body.contentByStatus.done).toBe(1);
    expect(dash.body.recentProjects[0].title).toBe('Look da semana');

    expect((await t.request('DELETE', `/api/contents/${created.body.content.id}`)).status).toBe(200);
  });

  it('valida associação com personagem inexistente', async () => {
    const res = await t.json('POST', '/api/contents', { title: 'Teste', influencerId: '00000000-0000-4000-8000-000000000000' });
    expect(res.status).toBe(404);
  });
});

describe('painel e configurações', () => {
  it('indicadores refletem os dados reais', async () => {
    let dash = await t.json('GET', '/api/dashboard');
    expect(dash.body.totals).toMatchObject({ influencers: 0, images: 0, contents: 0, campaigns: 0 });
    await createInfluencer(t);
    dash = await t.json('GET', '/api/dashboard');
    expect(dash.body.totals.influencers).toBe(1);
    expect(dash.body.recentInfluencers).toHaveLength(1);
  });

  it('nunca expõe chaves completas', async () => {
    t.cleanup();
    t = createTestApp({ env: { GEMINI_API_KEY: 'AIzaSyFAKE-chave-secreta-9876' } });
    await t.setupOwner();
    const res = await t.request('GET', '/api/integrations');
    const text = await res.text();
    expect(text).not.toContain('AIzaSyFAKE');
    const body = JSON.parse(text);
    expect(body.providers[0]).toMatchObject({ id: 'gemini', configured: true, keyHint: '••••9876' });
    expect(body.activeProvider).toBe('gemini');
  });

  it('salva preferências e valida valores', async () => {
    const ok = await t.json('PATCH', '/api/settings', { theme: 'light', accent: 'violet', imageProvider: 'openai' });
    expect(ok.body.settings).toMatchObject({ theme: 'light', accent: 'violet', imageProvider: 'openai' });
    const bad = await t.json('PATCH', '/api/settings', { geminiModel: '../../etc' });
    expect(bad.status).toBe(400);
  });

  it('exporta os metadados em JSON', async () => {
    await createInfluencer(t);
    const res = await t.request('GET', '/api/data/export');
    expect(res.headers.get('content-disposition')).toContain('attachment');
    const body = (await res.json()) as { influencers: unknown[] };
    expect(body.influencers).toHaveLength(1);
  });
});
