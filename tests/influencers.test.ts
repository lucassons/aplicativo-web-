import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createInfluencer, createTestApp, sampleInfluencer, uploadForm } from './helpers';

let t: ReturnType<typeof createTestApp>;
beforeEach(async () => {
  t = createTestApp();
  await t.setupOwner();
});
afterEach(() => t.cleanup());

describe('influenciadores', () => {
  it('cria, lista e mostra o perfil com a ficha de identidade', async () => {
    const created = await createInfluencer(t);
    const list = await t.json('GET', '/api/influencers');
    expect(list.body.items).toHaveLength(1);

    const detail = await t.json('GET', `/api/influencers/${created.id}`);
    expect(detail.status).toBe(200);
    expect(detail.body.influencer.stageName).toBe('Luna Vale');
    expect(detail.body.identitySheet.eyes).toBe('Verde');
    expect(detail.body.identitySheet.facialFeatures).toContain('sardas');
  });

  it('recusa idade menor que 18', async () => {
    const res = await t.json('POST', '/api/influencers', sampleInfluencer({ age: 17 }));
    expect(res.status).toBe(400);
    expect(res.body.error.details.fields.age).toMatch(/18/);
  });

  it('recusa descrições que remetem a menores de idade', async () => {
    const res = await t.json('POST', '/api/influencers', sampleInfluencer({ freeDescription: 'aparência de adolescente' }));
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('UNSAFE_CONTENT');
  });

  it('recusa opções de aparência inexistentes', async () => {
    const base = sampleInfluencer();
    const res = await t.json('POST', '/api/influencers', { ...base, appearance: { ...base.appearance, eyeColor: 'arco-iris' } });
    expect(res.status).toBe(400);
  });

  it('exige identificador único', async () => {
    await createInfluencer(t);
    const res = await t.json('POST', '/api/influencers', sampleInfluencer({ stageName: 'Outra' }));
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('HANDLE_TAKEN');
  });

  it('edita, duplica, arquiva e restaura', async () => {
    const created = await createInfluencer(t);
    const edited = await t.json('PATCH', `/api/influencers/${created.id}`, { bio: 'Nova bio', age: 30 });
    expect(edited.status).toBe(200);
    expect(edited.body.influencer).toMatchObject({ bio: 'Nova bio', age: 30 });
    // campos não enviados no PATCH permanecem intactos
    expect(edited.body.influencer).toMatchObject({ nicheDetail: 'moda sustentável', personalityTraits: ['charismatic', 'warm'] });

    const dup = await t.json('POST', `/api/influencers/${created.id}/duplicate`);
    expect(dup.status).toBe(201);
    expect(dup.body.influencer.handle).toBe('luna.vale_copia');
    expect(dup.body.influencer.stageName).toBe('Luna Vale (cópia)');

    const archived = await t.json('POST', `/api/influencers/${created.id}/archive`);
    expect(archived.body.influencer.status).toBe('archived');
    expect((await t.json('GET', '/api/influencers')).body.items).toHaveLength(1);
    expect((await t.json('GET', '/api/influencers?status=archived')).body.items).toHaveLength(1);

    const restored = await t.json('POST', `/api/influencers/${created.id}/restore`);
    expect(restored.body.influencer.status).toBe('active');
  });

  it('exclui mantendo ou removendo as imagens associadas', async () => {
    const a = await createInfluencer(t);
    const b = await createInfluencer(t, { handle: 'segundo', stageName: 'Segundo' });
    await t.request('POST', '/api/media', uploadForm({ influencerId: a.id }));
    await t.request('POST', '/api/media', uploadForm({ influencerId: b.id }));

    const keep = await t.json('DELETE', `/api/influencers/${a.id}`);
    expect(keep.body.deletedImages).toBe(0);
    const orphan = await t.json('GET', '/api/media?influencerId=none');
    expect(orphan.body.items).toHaveLength(1);

    const remove = await t.json('DELETE', `/api/influencers/${b.id}?deleteMedia=1`);
    expect(remove.body.deletedImages).toBe(1);
    expect((await t.json('GET', '/api/media')).body.total).toBe(1);
    expect((await t.request('GET', `/api/influencers/${b.id}`)).status).toBe(404);
  });

  it('retorna 404 para ids inválidos', async () => {
    expect((await t.request('GET', '/api/influencers/nao-existe')).status).toBe(404);
    expect((await t.request('GET', '/api/influencers/00000000-0000-4000-8000-000000000000')).status).toBe(404);
  });
});
