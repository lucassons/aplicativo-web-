import { afterEach, describe, expect, it } from 'vitest';
import { createTestApp, PASSWORD, SETUP_TOKEN } from './helpers';

let t: ReturnType<typeof createTestApp>;
afterEach(() => t?.cleanup());

describe('autenticação do proprietário', () => {
  it('informa que a configuração inicial é necessária', async () => {
    t = createTestApp();
    const { status, body } = await t.json('GET', '/api/auth/status');
    expect(status).toBe(200);
    expect(body).toMatchObject({ authenticated: false, setupRequired: true, setupTokenConfigured: true });
  });

  it('bloqueia rotas privadas sem sessão', async () => {
    t = createTestApp();
    for (const url of ['/api/dashboard', '/api/influencers', '/api/media', '/api/settings', '/api/integrations', '/api/data/export']) {
      const res = await t.request('GET', url);
      expect(res.status, url).toBe(401);
    }
  });

  it('exige o token correto para criar a conta e só permite uma vez', async () => {
    t = createTestApp();
    const wrong = await t.json('POST', '/api/auth/setup', { setupToken: 'errado', username: 'dono', password: PASSWORD });
    expect(wrong.status).toBe(401);

    const ok = await t.request('POST', '/api/auth/setup', { setupToken: SETUP_TOKEN, username: 'dono', password: PASSWORD });
    expect(ok.status).toBe(201);
    const cookie = ok.headers.get('set-cookie')!;
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Strict');

    const again = await t.json('POST', '/api/auth/setup', { setupToken: SETUP_TOKEN, username: 'outro', password: PASSWORD });
    expect(again.status).toBe(409);
  });

  it('desativa a configuração pela web quando não há OWNER_SETUP_TOKEN', async () => {
    t = createTestApp({ env: { OWNER_SETUP_TOKEN: '' } });
    const res = await t.json('POST', '/api/auth/setup', { setupToken: 'x', username: 'dono', password: PASSWORD });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('SETUP_DISABLED');
  });

  it('valida senha curta', async () => {
    t = createTestApp();
    const res = await t.json('POST', '/api/auth/setup', { setupToken: SETUP_TOKEN, username: 'dono', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('faz login, acessa rotas privadas e sai', async () => {
    t = createTestApp();
    await t.setupOwner();
    t.clearCookie();

    const bad = await t.json('POST', '/api/auth/login', { username: 'dono', password: 'senha-errada!!' });
    expect(bad.status).toBe(401);

    const good = await t.request('POST', '/api/auth/login', { username: 'dono', password: PASSWORD });
    expect(good.status).toBe(200);
    expect((await t.request('GET', '/api/dashboard')).status).toBe(200);

    const status = await t.json('GET', '/api/auth/status');
    expect(status.body).toMatchObject({ authenticated: true, user: { username: 'dono' } });

    expect((await t.request('POST', '/api/auth/logout')).status).toBe(200);
    expect((await t.request('GET', '/api/dashboard')).status).toBe(401);
  });

  it('bloqueia após muitas tentativas de login', async () => {
    t = createTestApp();
    await t.setupOwner();
    t.clearCookie();
    for (let i = 0; i < 5; i += 1) {
      await t.request('POST', '/api/auth/login', { username: 'dono', password: 'errada-' + i });
    }
    const locked = await t.json('POST', '/api/auth/login', { username: 'dono', password: PASSWORD });
    expect(locked.status).toBe(429);
  });

  it('troca a senha e exige a senha atual', async () => {
    t = createTestApp();
    await t.setupOwner();
    const wrong = await t.json('POST', '/api/auth/change-password', { currentPassword: 'nao-e-essa', newPassword: 'nova-senha-123' });
    expect(wrong.status).toBe(401);
    const ok = await t.json('POST', '/api/auth/change-password', { currentPassword: PASSWORD, newPassword: 'nova-senha-123' });
    expect(ok.status).toBe(200);
    t.clearCookie();
    expect((await t.request('POST', '/api/auth/login', { username: 'dono', password: 'nova-senha-123' })).status).toBe(200);
  });
});

describe('proteções HTTP', () => {
  it('rejeita escrita sem o cabeçalho anti-CSRF', async () => {
    t = createTestApp();
    await t.setupOwner();
    const res = await t.app.request('http://localhost/api/influencers', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{}',
    });
    expect(res.status).toBe(403);
  });

  it('rejeita origem diferente', async () => {
    t = createTestApp();
    await t.setupOwner();
    const res = await t.request('POST', '/api/contents', { title: 'x' }, { headers: { origin: 'https://evil.example' } });
    expect(res.status).toBe(403);
  });

  it('envia cabeçalhos de segurança', async () => {
    t = createTestApp();
    const res = await t.request('GET', '/api/health');
    expect(res.headers.get('content-security-policy')).toContain("frame-ancestors 'none'");
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('x-robots-tag')).toContain('noindex');
    expect(res.headers.get('cache-control')).toBe('no-store');
  });
});
