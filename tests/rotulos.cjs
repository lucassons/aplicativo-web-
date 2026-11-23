// Cada tipo de criação fala a sua palavra: botão de criar, janela de publicar e botão do estúdio
const { chromium } = require('playwright');
const path = require('path');
let falhas = 0;
const ok = (c, m) => { if (!c) falhas++; console.log((c ? '✓ ' : '✗ ') + m); };
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const CASOS = [
    [['site'], 'Criar site', 'site', 'Site oficial'],
    [['app'], 'Criar app', 'app', 'App oficial'],
    [['sys'], 'Criar sistema', 'sistema', 'Sistema oficial'],
    [['db'], 'Criar o banco de dados', 'banco de dados', 'Banco de dados oficial'],
  ];
  for (const [parts, botao, palavra, oficial] of CASOS) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    p.on('pageerror', (e) => errs.push(e.message));
    await p.route(/^https?:\/\//, (r) => r.abort());
    await p.goto('file://' + path.resolve(__dirname, '..', 'dist', 'forja.html'));
    await p.evaluate(() => localStorage.clear());
    await p.reload();
    await p.waitForTimeout(300);
    await p.evaluate((want) => { const on = (k) => document.querySelector(`[data-part=${k}]`).classList.contains('on'); ['app', 'sys', 'db', 'site'].forEach((k) => { if (want.includes(k) && !on(k)) document.querySelector(`[data-part=${k}]`).click(); }); ['site', 'app', 'sys', 'db'].forEach((k) => { if (!want.includes(k) && on(k)) document.querySelector(`[data-part=${k}]`).click(); }); }, parts);
    ok((await p.$eval('#quick-go-lb', (x) => x.textContent)) === botao, parts[0] + ': o botão diz "' + botao + '"');
    await p.fill('#quick-cmd', 'Escola Horizonte em Recife');
    const ex = { app: '#q-p-app', sys: '#q-p-sys', db: '#q-p-db' }[parts[0]];
    if (ex) await p.fill(ex, parts[0] === 'app' ? 'App para os pais receberem avisos' : parts[0] === 'sys' ? 'Agendamento de segunda a sexta das 8h às 18h' : 'Cadastro de alunos (nome, turma)');
    await p.evaluate(() => document.getElementById('quick-go').click());
    await p.waitForSelector('#view-studio.on', { timeout: 90000 });
    await p.waitForTimeout(1000);
    await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
    await p.evaluate(() => F.publish.open());
    await p.waitForSelector('#dlg-pub[open]');
    await p.evaluate(() => document.querySelector('[name=pb-kind][value=live]').click());
    await p.evaluate(() => { const c = document.getElementById('pb-lock'); if (c && c.checked) c.click(); });
    await p.waitForTimeout(150);
    const t = await p.$eval('#dlg-pub', (x) => ({ h: x.querySelector('h2').textContent, cards: [...x.querySelectorAll('.pb-card b')].map((e) => e.textContent).join('|'), go: x.querySelector('#pb-go').textContent }));
    ok(t.h.trim() === 'Publicar ' + palavra, palavra + ': a janela diz "Publicar ' + palavra + '"');
    ok(t.cards.includes(oficial) && !(palavra !== 'site' && /Site oficial/.test(t.cards)), palavra + ': a opção diz "' + oficial + '"');
    ok(t.go.includes('Publicar ' + palavra + ' oficial'), palavra + ': botão de publicar certo (' + t.go.trim() + ')');
    await p.close();
  }
  console.log(errs.length ? errs : 'no errors');
  ok(!errs.length, 'sem erros de JavaScript');
  await b.close();
  console.log(falhas ? 'TEST FAIL: ' + falhas + ' conferências falharam' : 'Tudo certo.');
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
