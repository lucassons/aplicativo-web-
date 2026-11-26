// Supabase pela tela do Forja: escolher onde guardar, passos, testar, ligar — e um app gerado usando o Supabase de verdade (simulado).
const { chromium } = require('playwright');
const fs = require('fs');
const { makeGas } = require('./supabase-emu.cjs');
const OUT = require('os').tmpdir() + '/forja-testes/';
fs.mkdirSync(OUT, { recursive: true });
const URL_OK = 'https://abcdefgh.supabase.co/functions/v1/forja';
let falhas = 0;
const ok = (c, m) => { if (!c) falhas++; console.log((c ? '✓ ' : '✗ ') + m); };
(async () => {
  const b = await chromium.launch();
  const errs = [];
  let g = null; // criado com o código EXATO que a tela mostra para copiar
  let modo = 'normal';
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => { window.open = () => ({}); window.confirm = () => true; });
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  await ctx.route(/^https?:\/\//, async (r) => {
    const req = r.request(), u = req.url();
    if (!u.startsWith('https://abcdefgh.supabase.co/functions/v1/')) return r.abort();
    if (req.method() === 'OPTIONS') return r.fulfill({ status: 200, headers: cors, body: 'ok' });
    if (modo === 'jwt') return r.fulfill({ status: 401, headers: Object.assign({ 'content-type': 'application/json' }, cors), body: JSON.stringify({ code: 401, message: 'Missing authorization header' }) });
    if (!g) return r.abort();
    if (modo === 'semtab') g.tabelas(false); else g.tabelas(true);
    const res = req.method() === 'POST' ? g.post(JSON.parse(req.postData())) : g.get(Object.fromEntries(new URL(u).searchParams));
    return r.fulfill({ status: 200, headers: Object.assign({ 'content-type': 'application/json' }, cors), body: JSON.stringify(res) });
  });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push('forja: ' + e.message));
  await p.goto('file://' + require('path').resolve(__dirname, '..', 'dist', 'forja.html'));
  await p.waitForTimeout(300);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForTimeout(400);
  // um app com login criado pela tela
  await p.evaluate(() => { ['app'].forEach((k) => { if (!document.querySelector(`[data-part=${k}]`).classList.contains('on')) document.querySelector(`[data-part=${k}]`).click(); }); ['site', 'sys', 'db'].forEach((k) => { if (document.querySelector(`[data-part=${k}]`).classList.contains('on')) document.querySelector(`[data-part=${k}]`).click(); }); });
  await p.fill('#quick-cmd', 'Escola Horizonte em Recife');
  await p.fill('#q-p-app', 'App para os pais receberem os avisos e falar com a escola. Com login.');
  await p.evaluate(() => document.getElementById('quick-go').click());
  await p.waitForSelector('#view-studio.on', { timeout: 90000 });
  await p.waitForTimeout(1000);
  await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  await p.evaluate(() => F.sysui.openDb());
  await p.waitForSelector('#dlg-db[open]');
  await p.waitForTimeout(200);
  const vis = (sel) => p.evaluate((s) => { const e = document.querySelector(s); return !!e && !e.hidden && e.offsetParent !== null; }, sel);
  ok(await vis('[data-steps=planilha]') && !(await vis('[data-steps=supabase]')), 'abre na planilha do Google (padrão): passos da planilha à vista');
  await p.evaluate(() => document.querySelector('#db-motor [data-motor=supabase]').click());
  await p.waitForTimeout(150);
  ok(!(await vis('[data-steps=planilha]')) && await vis('[data-steps=supabase]'), 'toca em Supabase: aparecem os passos do Supabase');
  const sql = await p.$eval('#db-sql', (x) => x.value), fn = await p.$eval('#db-fn', (x) => x.value);
  ok(/create table if not exists public\.forja_abas/.test(sql) && /forja_salvar/.test(sql) && /service_role/.test(sql), 'passo 2: SQL pronto para copiar (tabelas e função)');
  ok(/Deno\.serve/.test(fn) && /const CHAVE = '[0-9a-f]{24}'/.test(fn) && /function doPost/.test(fn) && /MOTOR_ = 'supabase'/.test(fn), 'passo 3: código da função do Supabase (com a chave secreta deste site)');
  await p.fill('#db-admin', 'dono@negocio.com');
  const fn2 = await p.$eval('#db-fn', (x) => x.value);
  ok(fn2.includes("const ADMIN = 'dono@negocio.com'"), 'o e-mail do administrador entra no código');
  g = makeGas(fn2); // a função do Supabase = o texto copiado na tela
  ok((await p.$eval('#db-url', (x) => x.placeholder)).includes('supabase.co/functions/v1/forja'), 'campo do link mostra o exemplo do Supabase');
  await p.screenshot({ path: OUT + 'supabase-dialog.png' });
  const out = () => p.$eval('#db-out', (x) => x.textContent);
  // link errado
  await p.fill('#db-url', 'https://script.google.com/macros/s/AKfy/exec');
  // (o link da planilha também vale: o motor é pelo link)
  ok(await p.evaluate(() => /macros/.test(document.getElementById('db-url').value)), '(link da planilha continua aceito no mesmo campo)');
  await p.fill('#db-url', 'https://exemplo.com/qualquer');
  await p.click('#db-test');
  ok(/não parece o da função do Supabase/.test(await out()), 'link errado: mensagem clara');
  // Verify JWT ligado
  await p.fill('#db-url', URL_OK);
  modo = 'jwt';
  await p.click('#db-test');
  await p.waitForTimeout(400);
  ok(/Verify JWT/.test(await out()), 'Verify JWT ligado: explica como desligar');
  // sem tabelas
  modo = 'semtab';
  await p.click('#db-test');
  await p.waitForFunction(() => !/Testando/.test(document.getElementById('db-out').textContent), null, { timeout: 8000 });
  ok(/faltam as tabelas/.test(await out()), 'sem tabelas: manda rodar o SQL do passo 2');
  // tudo certo
  modo = 'normal';
  await p.click('#db-test');
  await p.waitForFunction(() => /Funciona|Não consegui|Respondeu|senha/.test(document.getElementById('db-out').textContent), null, { timeout: 8000 });
  ok(/Funcionando ✓ Supabase ligado/.test(await out()), 'testar: "Funcionando ✓ Supabase ligado"');
  await p.click('#db-save');
  await p.waitForTimeout(300);
  const site = await p.evaluate(() => ({ db: F.editor.site.db, lista: F.sysui.dbs().map((x) => x.name + '|' + x.url) }));
  ok(site.db && site.db.url === URL_OK && /^[0-9a-f]{24}$/.test(site.db.key), 'ligado neste app (link e chave guardados)');
  ok(/ligado ao Supabase/.test(await p.$eval('#db-status', (x) => x.textContent)), 'status: "ligado ao Supabase"');
  ok(site.lista.length === 1 && /Banco 1\|https:\/\/abcdefgh/.test(site.lista[0]), 'aparece na lista de bancos salvos');
  ok(/Supabase/.test(await p.$eval('.db-it small', (x) => x.textContent)), 'na lista, o banco aparece como Supabase');
  await p.waitForTimeout(500);
  await p.screenshot({ path: OUT + 'supabase-ligado.png' });
  // a chave do site precisa ser a mesma do código copiado (senão o painel não abre)
  ok(g.get({ action: 'ping', key: site.db.key }).dono === true, 'a chave do site é a mesma do código copiado (o painel abre)');
  // ---- o app gerado usando o Supabase ----
  const html = await p.evaluate(() => F.render(F.editor.site, { mode: 'export', noPreloader: true, pwa: true }));
  fs.writeFileSync(OUT + 'supabase-app.html', html);
  ok(/connect-src[^;]*https:\/\/\*\.supabase\.co/.test(html), 'o site publicado tem permissão para falar com o Supabase (CSP)');
  ok(html.includes(URL_OK), 'o endereço do Supabase está dentro do app');
  const q = await ctx.newPage();
  q.on('pageerror', (e) => errs.push('app: ' + e.message));
  const blocked = [];
  q.on('console', (m) => { if (/Content Security Policy|Refused to connect/i.test(m.text())) blocked.push(m.text()); });
  await q.goto('file://' + OUT + 'supabase-app.html');
  await q.waitForTimeout(800);
  const click = (sel) => q.evaluate((s) => document.querySelector(s).click(), sel);
  await click('.app-tabs [data-auth-open]');
  await q.waitForTimeout(250);
  await click('[data-au-v=up]');
  await q.waitForTimeout(100);
  await q.fill('.au input[name=nome]', 'Direção Horizonte');
  await q.fill('.au input[name=email]', 'dono@negocio.com');
  await q.fill('.au input[name=senha]', 'segredo123');
  // o administrador prova que é o dono com a chave que o Forja mostra na janela do banco de dados
  await q.evaluate((k) => { document.querySelector('.au input[name=chave]').value = k; }, site.db.key);
  await click('.au .au-go');
  await q.waitForTimeout(900);
  const tabs = await q.$$eval('.au [data-au-t]', (a) => a.map((x) => x.textContent).join(' | '));
  ok(tabs.length > 0 && !/Entrar/.test(tabs), 'criar conta pelo app grava no Supabase e entra: ' + tabs);
  ok(g.dump().abas['Usuários'] && g.dump().abas['Usuários'].linhas.length === 2, 'a conta está na tabela do Supabase');
  ok(!blocked.length, 'nenhum bloqueio de segurança do navegador no app' + (blocked.length ? ': ' + blocked[0] : ''));
  await q.screenshot({ path: OUT + 'supabase-app.png' });
  console.log(errs.length ? errs : 'no errors');
  ok(!errs.length, 'sem erros de JavaScript');
  await b.close();
  console.log(falhas ? 'TEST FAIL: ' + falhas + ' conferências falharam' : 'Tudo certo.');
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
