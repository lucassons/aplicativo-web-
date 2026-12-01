import { afterEach, describe, expect, it } from 'vitest';
import { PASSWORD, SETUP_TOKEN, createTestServer, setupOwner, type TestServer } from './helpers';

let server: TestServer;
afterEach(() => server?.cleanup());

describe('autenticação do proprietário', () => {
  it('bloqueia a configuração pelo navegador quando SETUP_TOKEN não existe', async () => {
    server = createTestServer();
    const status = await (await server.get('/api/auth/status')).json();
    expect(status).toEqual({ ownerConfigured: false, authenticated: false, setupEnabled: false, username: null });
    const res = await server.post('/api/auth/setup', { token: 'x'.repeat(20), username: 'dono', password: PASSWORD });
    expect(res.status).toBe(403);
  });

  it('configura o proprietário com o token correto e só uma vez', async () => {
    server = createTestServer({ SETUP_TOKEN });
    const wrong = await server.post('/api/auth/setup', { token: 'token-errado-123456', username: 'dono', password: PASSWORD });
    expect(wrong.status).toBe(401);
    await setupOwner(server);
    const status = await (await server.get('/api/auth/status')).json();
    expect(status).toMatchObject({ ownerConfigured: true, authenticated: true, setupEnabled: false, username: 'dono' });
    const again = await server.post('/api/auth/setup', { token: SETUP_TOKEN, username: 'outro', password: PASSWORD });
    expect(again.status).toBe(409);
  });

  it('protege todas as rotas privadas e os arquivos de imagem', async () => {
    server = createTestServer({ SETUP_TOKEN });
    await setupOwner(server);
    await server.post('/api/auth/logout');
    for (const url of ['/api/influencers', '/api/dashboard', '/api/images', '/api/settings', '/api/images/abc/file', '/api/settings/export']) {
      const res = await server.get(url);
      expect(res.status, url).toBe(401);
    }
  });

  it('faz login, rejeita senha errada e limita tentativas', async () => {
    server = createTestServer({ SETUP_TOKEN });
    await setupOwner(server);
    await server.post('/api/auth/logout');
    const bad = await server.post('/api/auth/login', { username: 'dono', password: 'errada-errada' });
    expect(bad.status).toBe(401);
    const ok = await server.post('/api/auth/login', { username: 'DONO', password: PASSWORD });
    expect(ok.status).toBe(200);
    expect(server.getCookie()).toMatch(/^nexus_session=/);
    expect((await server.get('/api/influencers')).status).toBe(200);

    await server.post('/api/auth/logout');
    for (let i = 0; i < 8; i++) await server.post('/api/auth/login', { username: 'dono', password: 'errada-errada' });
    const blocked = await server.post('/api/auth/login', { username: 'dono', password: PASSWORD });
    expect(blocked.status).toBe(429);
  });

  it('o cookie de sessão é httpOnly e SameSite=Strict, e o token não fica salvo no banco', async () => {
    server = createTestServer({ SETUP_TOKEN });
    const res = await server.post('/api/auth/setup', { token: SETUP_TOKEN, username: 'dono', password: PASSWORD });
    const header = res.headers.get('set-cookie') ?? '';
    expect(header).toContain('HttpOnly');
    expect(header).toContain('SameSite=Strict');
    const token = server.getCookie().split('=')[1]!;
    const rows = server.deps.db.prepare('SELECT id FROM sessions').all() as { id: string }[];
    expect(rows).toHaveLength(1);
    expect(rows[0]!.id).not.toBe(token);
  });

  it('rejeita requisições de outra origem (CSRF)', async () => {
    server = createTestServer({ SETUP_TOKEN });
    await setupOwner(server);
    const res = await server.post('/api/auth/logout', undefined, { origin: 'https://site-malicioso.example' });
    expect(res.status).toBe(403);
  });

  it('troca a senha e encerra as outras sessões', async () => {
    server = createTestServer({ SETUP_TOKEN });
    await setupOwner(server);
    const first = server.getCookie();
    await server.post('/api/auth/login', { username: 'dono', password: PASSWORD });
    const second = server.getCookie();
    expect(second).not.toBe(first);
    const wrong = await server.post('/api/auth/change-password', { currentPassword: 'nada-disso-123', newPassword: 'nova-senha-segura-1' });
    expect(wrong.status).toBe(400);
    const ok = await server.post('/api/auth/change-password', { currentPassword: PASSWORD, newPassword: 'nova-senha-segura-1' });
    expect(await ok.json()).toEqual({ ok: true, revokedSessions: 1 });
    server.setCookie(first);
    expect((await server.get('/api/influencers')).status).toBe(401);
  });

  it('envia cabeçalhos de segurança', async () => {
    server = createTestServer();
    const res = await server.get('/api/health');
    expect(res.headers.get('content-security-policy')).toContain("default-src 'self'");
    expect(res.headers.get('x-frame-options')).toBe('SAMEORIGIN');
    expect(res.headers.get('x-robots-tag')).toBe('noindex, nofollow');
    expect(res.headers.get('cache-control')).toBe('no-store');
  });
});
