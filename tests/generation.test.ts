import { afterEach, describe, expect, it } from 'vitest';
import { ProviderError } from '../server/providers/types';
import { createInfluencer, createTestApp, FakeProvider, fakeRegistry, uploadForm } from './helpers';

let t: ReturnType<typeof createTestApp>;
afterEach(() => t.cleanup());

describe('geração de imagens', () => {
  it('sem provedor configurado: não simula nada e explica como configurar', async () => {
    t = createTestApp();
    await t.setupOwner();
    const inf = await createInfluencer(t);
    const res = await t.json('POST', '/api/generations', { influencerId: inf.id, scene: 'café em Lisboa' });
    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('PROVIDER_NOT_CONFIGURED');
    expect((await t.json('GET', '/api/media')).body.total).toBe(0);
    expect((await t.json('GET', '/api/dashboard')).body.generationReady).toBe(false);
  });

  it('com provedor: usa a ficha de identidade, referências autorizadas e salva na biblioteca', async () => {
    const provider = new FakeProvider();
    t = createTestApp({ providers: fakeRegistry(provider), env: { IMAGE_PROVIDER: 'gemini' } });
    await t.setupOwner();
    const inf = await createInfluencer(t);
    await t.request('POST', '/api/media', uploadForm({ influencerId: inf.id, isReference: 'true', referenceAuthorized: 'true' }));
    const camp = await t.json('POST', '/api/campaigns', { productName: 'Bolsa Y', influencerId: inf.id });
    const content = await t.json('POST', '/api/contents', { title: 'Post da bolsa', influencerId: inf.id });

    const res = await t.json('POST', '/api/generations', {
      influencerId: inf.id,
      scene: 'segurando uma bolsa em um café',
      aspectRatio: '4:5',
      campaignId: camp.body.campaign.id,
      contentId: content.body.content.id,
    });
    expect(res.status).toBe(201);
    expect(res.body.referencesUsed).toBe(1);

    const call = provider.calls[0]!;
    expect(call.aspectRatio).toBe('4:5');
    expect(call.references).toHaveLength(1);
    expect(call.prompt).toContain('Luna Vale');
    expect(call.prompt).toContain('26-year-old adult woman');
    expect(call.prompt).toContain('green eyes');
    expect(call.prompt).toContain('segurando uma bolsa em um café');
    expect(call.prompt).toContain('never depict a minor');

    const media = res.body.media;
    expect(media).toMatchObject({ kind: 'generated', influencerId: inf.id, campaignId: camp.body.campaign.id });
    expect(media.generation).toMatchObject({ provider: 'gemini', model: 'fake-image-model', referenceCount: 1 });

    const detail = await t.json('GET', `/api/influencers/${inf.id}`);
    expect(detail.body.influencer.mainImageId).toBe(media.id); // primeira imagem vira a principal
    expect(detail.body.generations[0].status).toBe('succeeded');

    const updatedContent = await t.json('GET', `/api/contents/${content.body.content.id}`);
    expect(updatedContent.body.content.mediaId).toBe(media.id);
  });

  it('registra falhas do provedor sem criar imagem', async () => {
    const provider = new FakeProvider();
    provider.failWith = new ProviderError('PROVIDER_BLOCKED', 'bloqueado pela política');
    t = createTestApp({ providers: fakeRegistry(provider), env: { IMAGE_PROVIDER: 'gemini' } });
    await t.setupOwner();
    const inf = await createInfluencer(t);
    const res = await t.json('POST', '/api/generations', { influencerId: inf.id });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('PROVIDER_BLOCKED');
    expect((await t.json('GET', '/api/media')).body.total).toBe(0);
    const gens = await t.json('GET', `/api/generations?influencerId=${inf.id}`);
    expect(gens.body.items[0]).toMatchObject({ status: 'failed', error: 'bloqueado pela política' });
    expect((await t.json('GET', '/api/dashboard')).body.totals.generationsFailed).toBe(1);
  });

  it('bloqueia cenas com termos de menores de idade antes de chamar o provedor', async () => {
    const provider = new FakeProvider();
    t = createTestApp({ providers: fakeRegistry(provider), env: { IMAGE_PROVIDER: 'gemini' } });
    await t.setupOwner();
    const inf = await createInfluencer(t);
    const res = await t.json('POST', '/api/generations', { influencerId: inf.id, scene: 'vestida de colegial' });
    expect(res.status).toBe(422);
    expect(provider.calls).toHaveLength(0);
  });

  it('prévia do prompt não chama o provedor', async () => {
    const provider = new FakeProvider();
    t = createTestApp({ providers: fakeRegistry(provider), env: { IMAGE_PROVIDER: 'gemini' } });
    await t.setupOwner();
    const inf = await createInfluencer(t);
    const res = await t.json('POST', '/api/generations/preview', { influencerId: inf.id, scene: 'praia' });
    expect(res.status).toBe(200);
    expect(res.body.prompt).toContain('Scene: praia');
    expect(provider.calls).toHaveLength(0);
  });
});
