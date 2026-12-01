import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CampaignRecord, ContentRecord, DashboardData, ImageRecord, Influencer } from '@nexus/shared';
import { PNG_1PX, SETUP_TOKEN, createTestServer, imageForm, influencerPayload, setupOwner, type TestServer } from './helpers';

let server: TestServer;
beforeEach(async () => {
  server = createTestServer({ SETUP_TOKEN });
  await setupOwner(server);
});
afterEach(() => server.cleanup());

async function createInfluencer(overrides = {}) {
  const res = await server.post('/api/influencers', influencerPayload(overrides));
  expect(res.status).toBe(201);
  return (await res.json()) as Influencer;
}

describe('influenciadores', () => {
  it('cria, lê, edita, duplica, arquiva e exclui', async () => {
    const created = await createInfluencer();
    expect(created.handle).toBe('luna.vega');
    expect(created.identity.appearance).toContain('27-year-old adult woman');
    expect(created.status).toBe('active');

    const dup = await server.post('/api/influencers', influencerPayload({ name: 'Outra' }));
    expect(dup.status).toBe(409);

    const updated = await server.put(`/api/influencers/${created.id}`, influencerPayload({ name: 'Luna V.', age: 30 }));
    const updatedBody = (await updated.json()) as Influencer;
    expect(updatedBody.name).toBe('Luna V.');
    expect(updatedBody.age).toBe(30);

    const copyRes = await server.post(`/api/influencers/${created.id}/duplicate`);
    const copy = (await copyRes.json()) as Influencer;
    expect(copyRes.status).toBe(201);
    expect(copy.handle).toBe('luna.vega.copia');
    expect(copy.name).toBe('Luna V. (cópia)');

    const archived = (await (await server.post(`/api/influencers/${copy.id}/archive`)).json()) as Influencer;
    expect(archived.status).toBe('archived');
    const active = (await (await server.get('/api/influencers')).json()) as Influencer[];
    expect(active.map((i) => i.id)).toEqual([created.id]);
    const archivedList = (await (await server.get('/api/influencers?status=archived')).json()) as Influencer[];
    expect(archivedList.map((i) => i.id)).toEqual([copy.id]);

    expect((await server.del(`/api/influencers/${copy.id}`)).status).toBe(200);
    expect((await server.get(`/api/influencers/${copy.id}`)).status).toBe(404);
  });

  it('valida idade mínima e campos obrigatórios', async () => {
    const res = await server.post('/api/influencers', influencerPayload({ age: 16 }));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.details[0].path).toBe('age');
    const noName = await server.post('/api/influencers', influencerPayload({ name: '' }));
    expect(noName.status).toBe(400);
  });

  it('busca por nome', async () => {
    await createInfluencer();
    await createInfluencer({ name: 'Theo Martins', handle: 'theo.martins' });
    const res = (await (await server.get('/api/influencers?q=theo')).json()) as Influencer[];
    expect(res.map((i) => i.handle)).toEqual(['theo.martins']);
  });
});

describe('imagens e galeria privada', () => {
  it('faz upload autorizado, serve o arquivo apenas com sessão e exclui', async () => {
    const inf = await createInfluencer();
    const missingAuth = await server.post('/api/images/upload', imageForm({ influencerId: inf.id }));
    expect(missingAuth.status).toBe(400);

    const notImage = await server.post(
      '/api/images/upload',
      imageForm({ authorized: 'true' }, Buffer.from('<html>nao sou imagem</html>'), 'x.png'),
    );
    expect(notImage.status).toBe(415);

    const res = await server.post(
      '/api/images/upload',
      imageForm({ authorized: 'true', influencerId: inf.id, isReference: 'true' }),
    );
    expect(res.status).toBe(201);
    const image = (await res.json()) as ImageRecord;
    expect(image).toMatchObject({ width: 1, height: 1, mimeType: 'image/png', isReference: true, influencerName: 'Luna Vega' });

    const file = await server.get(image.url);
    expect(file.status).toBe(200);
    expect(file.headers.get('content-type')).toBe('image/png');
    expect(file.headers.get('cache-control')).toContain('private');
    expect(Buffer.from(await file.arrayBuffer()).equals(PNG_1PX)).toBe(true);

    const detail = await (await server.get(`/api/influencers/${inf.id}`)).json();
    expect(detail.identity.referenceImageIds).toEqual([image.id]);

    const main = await server.put(`/api/influencers/${inf.id}/main-image`, { imageId: image.id });
    expect(((await main.json()) as Influencer).mainImageId).toBe(image.id);

    const list = await (await server.get(`/api/images?influencerId=${inf.id}`)).json();
    expect(list.total).toBe(1);

    expect((await server.del(`/api/images/${image.id}`)).status).toBe(200);
    expect((await server.get(image.url)).status).toBe(404);
    const after = (await (await server.get(`/api/influencers/${inf.id}`)).json()) as Influencer;
    expect(after.mainImageId).toBeNull();
  });

  it('associa imagem a personagem e campanha e desmarca referência ao desassociar', async () => {
    const inf = await createInfluencer();
    const campaign = (await (
      await server.post('/api/campaigns', {
        productName: 'Mochila',
        brand: 'Marca X',
        category: 'travel',
        affiliateUrl: 'https://exemplo.com/afiliado?id=1',
        status: 'planned',
      })
    ).json()) as CampaignRecord;
    const image = (await (await server.post('/api/images/upload', imageForm({ authorized: 'true' }))).json()) as ImageRecord;
    expect(image.influencerId).toBeNull();

    const refWithout = await server.patch(`/api/images/${image.id}`, { isReference: true });
    expect(refWithout.status).toBe(400);

    const linked = (await (
      await server.patch(`/api/images/${image.id}`, { influencerId: inf.id, campaignId: campaign.id, isReference: true })
    ).json()) as ImageRecord;
    expect(linked).toMatchObject({ influencerId: inf.id, campaignId: campaign.id, isReference: true, campaignName: 'Mochila' });

    const byCampaign = await (await server.get(`/api/images?campaignId=${campaign.id}`)).json();
    expect(byCampaign.total).toBe(1);

    const unlinked = (await (await server.patch(`/api/images/${image.id}`, { influencerId: null })).json()) as ImageRecord;
    expect(unlinked.isReference).toBe(false);
  });

  it('exclui o personagem junto com as imagens quando solicitado', async () => {
    const inf = await createInfluencer();
    await server.post('/api/images/upload', imageForm({ authorized: 'true', influencerId: inf.id }));
    const res = await server.del(`/api/influencers/${inf.id}?deleteImages=true`);
    expect(await res.json()).toEqual({ ok: true, deletedImages: 1 });
    const list = await (await server.get('/api/images')).json();
    expect(list.total).toBe(0);
  });
});

describe('conteúdo e afiliados', () => {
  it('gerencia conteúdos com status e vínculos', async () => {
    const inf = await createInfluencer();
    const bad = await server.post('/api/contents', { title: 'X', category: 'story', status: 'draft' });
    expect(bad.status).toBe(400);
    const res = await server.post('/api/contents', {
      title: 'Post de viagem',
      influencerId: inf.id,
      category: 'feed-post',
      status: 'draft',
      description: 'Lisboa',
    });
    expect(res.status).toBe(201);
    const content = (await res.json()) as ContentRecord;
    expect(content.influencerName).toBe('Luna Vega');

    const updated = (await (
      await server.put(`/api/contents/${content.id}`, { ...content, status: 'in_production' })
    ).json()) as ContentRecord;
    expect(updated.status).toBe('in_production');

    const filtered = (await (await server.get('/api/contents?status=in_production')).json()) as ContentRecord[];
    expect(filtered).toHaveLength(1);
    const missingRef = await server.post('/api/contents', { title: 'Yy', category: 'story', status: 'draft', influencerId: 'nao-existe' });
    expect(missingRef.status).toBe(404);

    expect((await server.del(`/api/contents/${content.id}`)).status).toBe(200);
  });

  it('valida links de afiliado e status das campanhas', async () => {
    const invalid = await server.post('/api/campaigns', {
      productName: 'Fone',
      brand: 'Marca',
      category: 'tech',
      affiliateUrl: 'javascript:alert(1)',
      status: 'planned',
    });
    expect(invalid.status).toBe(400);
    const badStatus = await server.post('/api/campaigns', {
      productName: 'Fone',
      brand: 'Marca',
      category: 'tech',
      affiliateUrl: 'https://loja.exemplo/fone',
      status: 'vendida',
    });
    expect(badStatus.status).toBe(400);
    const ok = await server.post('/api/campaigns', {
      productName: 'Fone',
      brand: 'Marca',
      category: 'tech',
      affiliateUrl: 'https://loja.exemplo/fone',
      status: 'published',
    });
    expect(ok.status).toBe(201);
    const campaign = (await ok.json()) as CampaignRecord;
    expect(campaign).not.toHaveProperty('sales');
    expect(campaign).not.toHaveProperty('commission');
  });
});

describe('dashboard e configurações', () => {
  it('mostra contagens reais do banco', async () => {
    const empty = (await (await server.get('/api/dashboard')).json()) as DashboardData;
    expect(empty.totals).toMatchObject({ influencers: 0, images: 0, contents: 0, campaigns: 0 });
    expect(empty.provider.configured).toBe(false);

    const inf = await createInfluencer();
    await server.post('/api/images/upload', imageForm({ authorized: 'true', influencerId: inf.id }));
    await server.post('/api/contents', { title: 'Post', influencerId: inf.id, category: 'story', status: 'done' });
    const data = (await (await server.get('/api/dashboard')).json()) as DashboardData;
    expect(data.totals).toMatchObject({ influencers: 1, images: 1, uploadedImages: 1, generatedImages: 0, contents: 1 });
    expect(data.contentByStatus.done).toBe(1);
    expect(data.recentInfluencers[0]?.id).toBe(inf.id);
  });

  it('salva preferências visuais', async () => {
    const res = await server.put('/api/settings/preferences', { theme: 'light', accent: 'violet', reduceMotion: true });
    expect((await res.json()).preferences).toEqual({ theme: 'light', accent: 'violet', reduceMotion: true });
    const invalid = await server.put('/api/settings/preferences', { theme: 'rosa', accent: 'violet', reduceMotion: true });
    expect(invalid.status).toBe(400);
  });

  it('exporta backup sem senha, sessões ou chaves', async () => {
    await createInfluencer();
    const res = await server.get('/api/settings/export');
    expect(res.headers.get('content-disposition')).toContain('attachment');
    const text = await res.text();
    expect(text).toContain('luna.vega');
    expect(text).not.toContain('password');
    expect(text).not.toContain('scrypt$');
    expect(text).not.toContain('sessions');
  });

  it('informa o estado do sistema e das integrações', async () => {
    const info = await (await server.get('/api/settings/system')).json();
    expect(info.database.schemaVersion).toBe(1);
    expect(info.integrations.find((i: { id: string }) => i.id === 'image-provider').status).toBe('not_configured');
    expect(info.integrations.find((i: { id: string }) => i.id === 'affiliates').status).toBe('planned');
  });
});
