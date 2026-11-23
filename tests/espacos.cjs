// Cada criação no seu espaço: título da tela de espera, abas da lista, cartões e o jeito do editor
const { chromium } = require('playwright');
const OUT = require('os').tmpdir() + '/forja-testes/';
require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/^https?:\/\//, (r) => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '..', 'dist', 'forja.html'));
  await p.waitForTimeout(300);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForTimeout(400);
  const C = [
    [['site', 'sys'], 'Site avançado para barbearia Navalha em Natal', {}],
    [['app'], 'Comunidade Vila Verde em Natal', { app: 'App nível WhatsApp com conversas e grupos' }],
    [['sys'], 'Clínica Sorriso em Natal', { sys: 'Agendamento de segunda a sexta das 8h às 18h' }],
    [['db'], 'Escola Horizonte em Recife', { db: 'Cadastro de alunos (nome, turma, telefone)' }],
  ];
  for (const [parts, main, side] of C) {
    await p.evaluate(() => document.querySelector('.top-nav [data-go=create]').click());
    await p.waitForTimeout(200);
    await p.evaluate((parts) => {
      const all = ['site', 'app', 'sys', 'db'];
      all.forEach((k) => { const x = document.querySelector('[data-part=' + k + ']'); if (parts.includes(k) && !x.classList.contains('on')) x.click(); });
      all.forEach((k) => { const x = document.querySelector('[data-part=' + k + ']'); if (!parts.includes(k) && x.classList.contains('on')) x.click(); });
    }, parts);
    await p.fill('#quick-cmd', main);
    for (const k of Object.keys(side)) await p.fill('#q-p-' + k, side[k]);
    await p.evaluate(() => document.getElementById('quick-go').click());
    await p.waitForTimeout(600);
    if (await p.$('#dlg-perguntas[open]')) await p.evaluate(() => document.querySelector('#dlg-perguntas [data-skip]').click());
    await p.waitForTimeout(150);
    const title = await p.$eval('#ov-title', (x) => x.textContent);
    const steps = await p.$$eval('#ov-steps li', (a) => a.map((x) => x.textContent).join(' / '));
    await p.waitForSelector('#view-studio.on', { timeout: 90000 });
    await p.waitForTimeout(1500);
    await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
    const st = await p.evaluate(() => ({ selo: document.getElementById('st-kind').textContent, aparelho: F.editor.device, aba: F.editor.tab }));
    console.log(parts.join('+').padEnd(9), '| espera:', title, '|', steps.slice(0, 60), '| editor:', JSON.stringify(st));
  }
  await p.evaluate(() => document.querySelector('.top-nav [data-go=sites]').click());
  await p.waitForTimeout(500);
  console.log('abas:', await p.$$eval('#kind-tabs button', (a) => a.map((x) => x.innerText.replace(/\s+/g, ' ')).join(' | ')));
  await p.screenshot({ path: OUT + 'kinds-all.png' });
  await p.evaluate(() => document.querySelector('[data-kind-tab=app]').click());
  await p.waitForTimeout(300);
  console.log('aba Apps:', await p.$$eval('.site-card', (a) => a.map((x) => x.querySelector('.sc-kind').innerText.replace(/\s+/g, ' ') + ' — ' + x.querySelector('.sc-in').innerText).join(' | ')));
  await p.screenshot({ path: OUT + 'kinds-apps.png' });
  await p.evaluate(() => document.querySelector('[data-kind-tab=db]').click());
  await p.waitForTimeout(300);
  console.log('aba Bancos:', await p.$$eval('.site-card', (a) => a.map((x) => x.querySelector('.sc-kind').innerText.replace(/\s+/g, ' ') + ' — ' + x.querySelector('.sc-in').innerText).join(' | ')));
  // aba vazia → criar já marcado
  await p.evaluate(() => { F.db.all().then(() => {}); });
  console.log(errs.length ? errs : 'no errors');
  await b.close();
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
