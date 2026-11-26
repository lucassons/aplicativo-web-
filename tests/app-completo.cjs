// App com as 4 partes conversando com a planilha simulada (código v3):
// cadastros, avisos para todos, aviso no e-mail, convidar equipe, só equipe e sem internet.
const { chromium } = require('playwright');
const { makeGas } = require('./planilha-simulada.cjs');
const gasSrc = require('./codigo-planilha.cjs');
const OUT = require('os').tmpdir() + '/forja-testes/';
require('fs').mkdirSync(OUT, { recursive: true });
const DB = 'https://script.google.com/macros/s/TESTE/exec';
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const g = makeGas(gasSrc('K', 'dono@negocio.com'));
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => {
    window.open = () => ({});
    window.confirm = () => true;
  });
  await ctx.route(/^https?:\/\//, async (r) => {
    const u = r.request().url();
    if (u.startsWith(DB)) {
      const req = r.request();
      const res = req.method() === 'POST' ? g.post(JSON.parse(req.postData())) : g.get(Object.fromEntries(new URL(u).searchParams));
      return r.fulfill({ status: 200, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' }, body: JSON.stringify(res) });
    }
    return r.abort();
  });
  const q = await ctx.newPage();
  q.on('pageerror', (e) => errs.push('app: ' + e.message));
  await q.goto('file://' + OUT + 'combo-F-all4.html');
  await q.waitForTimeout(800);
  const click = (sel) => q.evaluate((s) => document.querySelector(s).click(), sel);
  const txt = (sel) => q.$eval(sel, (x) => x.innerText.replace(/\s+/g, ' ').trim().slice(0, 160));
  const tabs = () => q.$$eval('.au [data-au-t]', (a) => a.map((x) => x.textContent).join(' | '));
  console.log('avisos sem ler (antes):', await q.$$eval('[data-av-badge]', (a) => a.filter((x) => !x.hidden).length));
  // 1) administração cria a conta
  await click('.app-tabs [data-auth-open]');
  await q.waitForTimeout(250);
  await click('[data-au-v=up]');
  await q.waitForTimeout(100);
  await q.fill('.au input[name=nome]', 'Direção Horizonte');
  await q.fill('.au input[name=email]', 'dono@negocio.com');
  await q.fill('.au input[name=senha]', 'segredo123');
  await q.evaluate(() => { const c = document.querySelector('.au input[name=chave]'); if (c) c.value = 'K'; });
  await click('.au .au-go');
  await q.waitForTimeout(500);
  console.log('admin → abas:', await tabs(), '| aberta:', await q.$eval('.au [data-au-t].on', (x) => x.textContent));
  // 2) cadastros: novo aluno, editar, outro cadastro, apagar
  await click('[data-au-new]');
  await q.waitForTimeout(150);
  const n = await q.$$eval('[data-au-tf] [name^=c]', (a) => a.map((x) => x.tagName + (x.tagName === 'SELECT' ? '(' + x.options.length + ')' : ':' + x.type)).join(' '));
  console.log('formulário de Alunos:', n);
  await q.fill('[data-au-tf] [name=c0]', 'Pedro Souza');
  await q.fill('[data-au-tf] [name=c1]', '5º ano');
  await q.selectOption('[data-au-tf] [name=c2]', 'Manhã');
  await q.fill('[data-au-tf] [name=c3]', 'Ana Souza');
  await q.fill('[data-au-tf] [name=c4]', '81999990000');
  await click('[data-au-tf] .au-go');
  await q.waitForTimeout(500);
  console.log('lista de alunos:', await txt('[data-au-list]'));
  await q.screenshot({ path: OUT + 'all4-cad.png' });
  await click('[data-au-rec="0"]');
  await q.waitForTimeout(150);
  await q.fill('[data-au-tf] [name=c1]', '6º ano');
  await click('[data-au-tf] .au-go');
  await q.waitForTimeout(500);
  console.log('depois de editar:', await txt('[data-au-list]'));
  await q.selectOption('[data-au-tb]', '1');
  await q.waitForTimeout(400);
  await click('[data-au-new]');
  await q.waitForTimeout(100);
  await q.fill('[data-au-tf] [name=c0]', 'Carla Lima');
  await q.fill('[data-au-tf] [name=c1]', 'Matemática');
  await q.fill('[data-au-tf] [name=c2]', 'carla@escola.com');
  await click('[data-au-tf] .au-go');
  await q.waitForTimeout(500);
  console.log('professores:', await txt('[data-au-list]'));
  await click('[data-au-rec="0"]');
  await q.waitForTimeout(150);
  await click('[data-au-tdel]');
  await q.waitForTimeout(500);
  console.log('depois de apagar:', await txt('[data-au-list]'));
  // 3) aviso para todo mundo que abre o app
  await click('[data-au-t=post]');
  await q.waitForTimeout(300);
  console.log('opções do aviso:', await q.$$eval('[data-au-post] select[name=para] option', (a) => a.map((x) => x.textContent).join(' | ')));
  await q.fill('[data-au-post] input[name=titulo]', 'Reunião de pais');
  await q.fill('[data-au-post] textarea[name=texto]', 'Sexta-feira, às 19h, no auditório.');
  await click('[data-au-post] .au-go');
  await q.waitForTimeout(400);
  // 4) convidar alguém da equipe
  await click('[data-au-t=users]');
  await q.waitForTimeout(400);
  await q.evaluate(() => (document.querySelector('.au-inv').open = true));
  await q.fill('[data-au-inv] input[name=nome]', 'Carla Lima');
  await q.fill('[data-au-inv] input[name=email]', 'carla@escola.com');
  await click('[data-au-inv] .au-go');
  await q.waitForTimeout(400);
  const pass = await q.$eval('.au-pass b', (x) => x.textContent);
  console.log('equipe convidada, senha gerada:', pass.length, 'caracteres');
  await click('[data-au-out]');
  await q.waitForTimeout(250);
  await click('[data-au-x]');
  // 5) visitante: número de avisos não lidos, abre e some
  await q.reload();
  await q.waitForTimeout(800);
  console.log('avisos sem ler (visitante):', await q.$$eval('[data-av-badge]', (a) => a.filter((x) => !x.hidden).map((x) => x.textContent).join(',')));
  await click('.app-tabs [data-av-open]');
  await q.waitForTimeout(250);
  console.log('avisos:', await txt('.au:not([hidden]) .au-body'));
  await q.screenshot({ path: OUT + 'all4-avisos.png' });
  await click('.au:not([hidden]) [data-av-x]');
  console.log('depois de ler:', await q.$$eval('[data-av-badge]', (a) => a.filter((x) => !x.hidden).length));
  // 6) visitante manda a pré-matrícula → aviso no e-mail do administrador
  await q.evaluate(() => {
    const f = document.querySelector('form.ff');
    f.querySelectorAll('input:not([name=website]),select,textarea').forEach((el) => {
      if (el.tagName === 'SELECT') el.selectedIndex = 1;
      else if (el.type === 'tel') el.value = '81999990000';
      else if (el.type === 'date') el.value = '2015-03-10';
      else el.value = 'Lucas Teste';
    });
  });
  await q.waitForTimeout(2700);
  await q.evaluate(() => document.querySelector('form.ff button[type=submit]').click());
  await q.waitForTimeout(700);
  console.log('e-mails enviados:', g.mails.length, g.mails[0] ? '→ ' + g.mails[0].to + ' · ' + g.mails[0].subject : '');
  // 7) a pessoa da equipe entra: vê cadastros e solicitações, sem usuários
  await click('.app-tabs [data-auth-open]');
  await q.waitForTimeout(250);
  await q.fill('.au input[name=email]', 'carla@escola.com');
  await q.fill('.au input[name=senha]', pass);
  await q.evaluate(() => { const c = document.querySelector('.au input[name=chave]'); if (c) c.value = 'K'; });
  await click('.au .au-go');
  await q.waitForTimeout(500);
  console.log('equipe → abas:', await tabs(), '| pode apagar cadastro:', await q.evaluate(() => { document.querySelector('[data-au-rec="0"]').click(); return !!document.querySelector('[data-au-tdel]'); }));
  console.log('planilha:', Object.keys(g.sheets).join(' | '));
  const al = Object.keys(g.sheets).find((k) => /^Alunos/.test(k));
  console.log('aba de alunos:', JSON.stringify(g.sheets[al].rows.map((r) => r.slice(4))));
  // 8) sem internet
  await ctx.setOffline(true);
  await q.waitForTimeout(500);
  console.log('aviso sem internet:', await q.evaluate(() => { const x = document.querySelector('.net-off'); return x ? x.classList.contains('on') + ' · ' + x.textContent : 'nenhum'; }));
  await ctx.setOffline(false);
  await q.waitForTimeout(400);
  console.log('internet voltou:', await q.evaluate(() => !document.querySelector('.net-off.on')));

  // 9) painel só da equipe (banco de dados sozinho): quem pede acesso espera liberação
  const g2 = makeGas(gasSrc('K', 'dono@negocio.com'));
  const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
  await c2.route(/^https?:\/\//, async (r) => {
    const u = r.request().url();
    if (u.startsWith(DB)) {
      const req = r.request();
      const res = req.method() === 'POST' ? g2.post(JSON.parse(req.postData())) : g2.get(Object.fromEntries(new URL(u).searchParams));
      return r.fulfill({ status: 200, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' }, body: JSON.stringify(res) });
    }
    return r.abort();
  });
  const z = await c2.newPage();
  z.on('pageerror', (e) => errs.push('painel: ' + e.message));
  await z.goto('file://' + OUT + 'combo-E-db.html');
  await z.waitForTimeout(700);
  console.log('painel: botões de entrar:', await z.$$eval('[data-auth-open]', (a) => a.map((x) => x.textContent.trim()).join(' | ')));
  await z.evaluate(() => document.querySelector('.ah [data-auth-open]').click());
  await z.waitForTimeout(250);
  console.log('painel: abas de entrada:', await z.$$eval('.au [data-au-v]', (a) => a.map((x) => x.textContent).join(' | ')));
  await z.evaluate(() => document.querySelector('[data-au-v=up]').click());
  await z.fill('.au input[name=nome]', 'Recepção');
  await z.fill('.au input[name=email]', 'recepcao@clinica.com');
  await z.fill('.au input[name=senha]', 'recep123');
  await z.evaluate(() => { const c = document.querySelector('.au input[name=chave]'); if (c) c.value = 'K'; });
  await z.evaluate(() => document.querySelector('.au .au-go').click());
  await z.waitForTimeout(500);
  console.log('painel: quem pediu acesso vê:', await z.$eval('.au [data-au-body]', (x) => x.innerText.slice(0, 90)));
  await z.screenshot({ path: OUT + 'all4-painel.png' });
  console.log(errs.length ? errs : 'no errors');
  await b.close();
})().catch((e) => {
  console.error('TEST FAIL', e);
  process.exit(1);
});
