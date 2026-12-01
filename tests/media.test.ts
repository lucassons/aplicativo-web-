import fs from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createInfluencer, createTestApp, PNG_1X1, uploadForm } from './helpers';

let t: ReturnType<typeof createTestApp>;
beforeEach(async () => {
  t = createTestApp();
  await t.setupOwner();
});
afterEach(() => t.cleanup());

describe('galeria privada', () => {
  it('envia uma imagem, detecta o formato e serve somente com sessão', async () => {
    const up = await t.json('POST', '/api/media', uploadForm({ caption: 'teste' }));
    expect(up.status).toBe(201);
    expect(up.body.media).toMatchObject({ kind: 'upload', mimeType: 'image/png', width: 1, height: 1, caption: 'teste' });
    expect(up.body.media.storageKey).toBeUndefined();

    const file = await t.request('GET', up.body.media.url);
    expect(file.status).toBe(200);
    expect(file.headers.get('content-type')).toBe('image/png');
    expect(file.headers.get('cache-control')).toContain('private');
    expect(new Uint8Array(await file.arrayBuffer())).toEqual(PNG_1X1);

    const anonymous = await t.request('GET', up.body.media.url, undefined, { auth: false });
    expect(anonymous.status).toBe(401);
  });

  it('rejeita arquivos que não são imagem (mesmo com extensão .png)', async () => {
    const fake = new TextEncoder().encode('<script>alert(1)</script> isto não é imagem');
    const res = await t.json('POST', '/api/media', uploadForm({}, fake, 'malicioso.png'));
    expect(res.status).toBe(415);
  });

  it('exige autorização explícita para imagens de referência', async () => {
    const inf = await createInfluencer(t);
    const denied = await t.json('POST', '/api/media', uploadForm({ influencerId: inf.id, isReference: 'true' }));
    expect(denied.status).toBe(400);
    const ok = await t.json('POST', '/api/media', uploadForm({ influencerId: inf.id, isReference: 'true', referenceAuthorized: 'true' }));
    expect(ok.status).toBe(201);
    expect(ok.body.media.isReference).toBe(true);
    expect(ok.body.media.referenceAuthorizedAt).toBeTruthy();
  });

  it('associa a personagem/campanha, filtra e exclui o arquivo', async () => {
    const inf = await createInfluencer(t);
    const camp = await t.json('POST', '/api/campaigns', { productName: 'Tênis X' });
    const up = await t.json('POST', '/api/media', uploadForm());
    const id = up.body.media.id;

    const patched = await t.json('PATCH', `/api/media/${id}`, { influencerId: inf.id, campaignId: camp.body.campaign.id });
    expect(patched.body.media).toMatchObject({ influencerId: inf.id, campaignId: camp.body.campaign.id });
    expect((await t.json('GET', `/api/media?influencerId=${inf.id}`)).body.total).toBe(1);
    expect((await t.json('GET', `/api/media?campaignId=${camp.body.campaign.id}`)).body.total).toBe(1);

    const refWithoutAuth = await t.json('PATCH', `/api/media/${id}`, { isReference: true });
    expect(refWithoutAuth.status).toBe(400);

    const main = await t.json('PUT', `/api/influencers/${inf.id}/main-image`, { mediaId: id });
    expect(main.body.influencer.mainImageId).toBe(id);

    const files = () => fs.readdirSync(path.join(t.dir, 'media'), { recursive: true }).filter((f) => String(f).endsWith('.png'));
    expect(files()).toHaveLength(1);
    expect((await t.request('DELETE', `/api/media/${id}`)).status).toBe(200);
    expect(files()).toHaveLength(0);
    const after = await t.json('GET', `/api/influencers/${inf.id}`);
    expect(after.body.influencer.mainImageId).toBeNull();
  });
});
