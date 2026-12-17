// Interface do Forja no celular e telas do app gerado:
// - tela inicial curta (passos manuais guardados em "Montar passo a passo")
// - "Gerar" sem nada escrito abre os passos e mostra o campo do nicho
// - aviso fecha com um toque e não fica por cima da barra de criar
// - app gerado: sem botão flutuante repetido (WhatsApp/Compartilhar) e abas da conta sem corte
// - só sistema: atalhos em 2 colunas, sem buraco
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const OUT = require('os').tmpdir() + '/forja-testes/';
fs.mkdirSync(OUT, { recursive: true });
const FORJA = 'file://' + path.resolve(__dirname, '..', 'dist', 'forja.html');
let fails = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fails++; };
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };

async function forja(b, errs) {
  const p = await b.newPage(PHONE);
  p.on('pageerror', (e) => errs.push('forja: ' + e.message));
  await p.route(/^https?:\/\//, (r) => r.abort());
  await p.goto(FORJA);
  await p.waitForTimeout(300);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForTimeout(500);
  return p;
}

// cria pela tela do Forja (partes marcadas + prompts) e devolve o HTML publicado
async function criar(b, errs, parts, main, extra) {
  const p = await forja(b, errs);
  await p.evaluate((want) => {
    const on = (k) => document.querySelector(`[data-part=${k}]`).classList.contains('on');
    for (let i = 0; i < 2; i++) ['site', 'app', 'sys', 'db'].forEach((k) => { if (want.includes(k) !== on(k)) document.querySelector(`[data-part=${k}]`).click(); });
  }, parts);
  await p.fill('#quick-cmd', main || '');
  for (const k of Object.keys(extra || {})) await p.fill('#q-p-' + k, extra[k]);
  await p.evaluate(() => document.getElementById('quick-go').click());
  await p.waitForSelector('#view-studio.on', { timeout: 90000 });
  await p.waitForTimeout(800);
  const html = await p.evaluate(() => F.render(F.editor.site, { mode: 'export', noPreloader: true, pwa: true }));
  // mesma criação com a tela inicial marcada “só no computador” (no celular ela some)
  const soPc = await p.evaluate(() => {
    const s = JSON.parse(JSON.stringify(F.editor.site));
    const h = s.sections.find((x) => x.type === 'apphome');
    if (h) h.only = 'd';
    return F.render(s, { mode: 'export', noPreloader: true, pwa: true });
  });
  await p.close();
  return Object.assign(new String(html), { soPc });
}

(async () => {
  const b = await chromium.launch();
  const errs = [];

  /* ---------- 1) Forja: tela inicial ---------- */
  const p = await forja(b, errs);
  const st = await p.evaluate(() => ({ open: document.querySelector('#manual').open, h: document.documentElement.scrollHeight, niche: document.querySelector('#in-niche').checkVisibility(), quick: document.querySelector('#quick-cmd').checkVisibility(), ai: document.querySelector('#x-ai > summary').checkVisibility(), xt: [...document.querySelectorAll('#st-quick .xopt > summary')].filter((x) => x.checkVisibility()).length, xBefore: !!(document.querySelector('#q-extras').compareDocumentPosition(document.querySelector('#quick-go')) & 4) }));
  ok(!st.open && !st.niche, 'passos manuais começam guardados');
  ok(st.quick, 'caixa do prompt aparece logo de cara');
  ok(st.ai, 'Escrever com IA continua fora do “passo a passo” (nos Extras)');
  ok(st.xt === 3 && st.xBefore, 'Extras (referência, imagens, IA) juntos e antes do botão Criar');
  ok(st.h < 5200, 'tela inicial curta no celular (' + st.h + 'px de altura)');
  await p.evaluate(() => { document.getElementById('quick-cmd').value = ''; });
  await p.click('#btn-generate');
  await p.waitForTimeout(400);
  const af = await p.evaluate(() => ({ open: document.querySelector('#manual').open, focus: document.activeElement && document.activeElement.id, studio: !!document.querySelector('#view-studio.on') }));
  ok(af.open && af.focus === 'in-niche' && !af.studio, '“Gerar” sem nada escrito abre os passos e põe o cursor no nicho');
  await p.evaluate(() => { document.querySelector('#manual').open = false; });
  await p.waitForTimeout(100);
  await p.reload();
  await p.waitForTimeout(500);
  ok(!(await p.evaluate(() => document.querySelector('#manual').open)), 'lembra que a pessoa fechou');
  await p.evaluate(() => { document.querySelector('#manual').open = true; });
  await p.waitForTimeout(100);
  await p.reload();
  await p.waitForTimeout(500);
  ok(await p.evaluate(() => document.querySelector('#manual').open), 'lembra que a pessoa abriu');
  // “Só preencher os campos” abre os passos para mostrar o que foi preenchido
  await p.evaluate(() => { document.querySelector('#manual').open = false; });
  await p.fill('#quick-cmd', 'Site básico para padaria Pão Bom em Natal');
  await p.evaluate(() => document.getElementById('quick-fill').click());
  await p.waitForTimeout(500);
  ok(await p.evaluate(() => document.querySelector('#manual').open && /padaria/i.test(document.getElementById('in-niche').value)), '“Só preencher os campos” abre os passos com o nicho preenchido');
  // nicho preenchido, mas e-mail incompleto num passo guardado: o Gerar abre os passos e mostra o campo
  await p.evaluate(() => {
    document.getElementById('quick-cmd').value = '';
    document.getElementById('in-niche').value = 'barbearia';
    document.querySelector('#wizard [name=email]').value = 'joao@';
    document.querySelector('#manual').open = false;
  });
  await p.click('#btn-generate');
  await p.waitForTimeout(500);
  const inv = await p.evaluate(() => ({ open: document.querySelector('#manual').open, focus: document.activeElement && document.activeElement.name, studio: !!document.querySelector('#view-studio.on') }));
  ok(inv.open && inv.focus === 'email' && !inv.studio, 'e-mail incompleto num passo guardado: “Gerar” abre os passos e mostra o campo (não fica mudo)');
  await p.evaluate(() => { document.querySelector('#wizard [name=email]').value = ''; document.getElementById('in-niche').value = ''; });
  // aviso
  await p.evaluate(() => F.u.toast('Aviso de teste bem comprido para o celular', 'warn', 9000));
  await p.waitForTimeout(500);
  const pos = await p.evaluate(() => { const t = document.querySelector('#toasts .toast').getBoundingClientRect(); const g = document.querySelector('.gen-bar').getBoundingClientRect(); return { tb: t.bottom, gt: g.top }; });
  ok(pos.tb <= pos.gt + 1, 'aviso fica acima da barra de criar (não tapa o botão)');
  await p.click('#toasts .toast');
  await p.waitForTimeout(600);
  ok(!(await p.$('#toasts .toast')), 'um toque fecha o aviso');
  await p.close();

  /* ---------- 2) app gerado: botões flutuantes e abas da conta ---------- */
  const app = await criar(b, errs, ['app'], 'Escola Horizonte em Recife, WhatsApp (81) 98888-7777, endereço Rua das Flores 100', { app: 'App para os pais: receber os avisos da escola, agendar visita e falar no WhatsApp. Com login.' });
  fs.writeFileSync(OUT + 'interface-app.html', String(app));
  fs.writeFileSync(OUT + 'interface-app-pc.html', app.soPc);
  const q = await b.newPage(PHONE);
  q.on('pageerror', (e) => errs.push('app: ' + e.message));
  await q.route(/^https?:\/\//, (r) => r.abort());
  await q.goto('file://' + OUT + 'interface-app.html');
  await q.waitForTimeout(900);
  const fl = await q.evaluate(() => {
    const vis = (s) => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0; };
    return { tabs: vis('.app-tabs'), waTab: !!document.querySelector('.app-tabs a[href*="wa.me"]'), waFloat: vis('.wa'), shTile: !!document.querySelector('[data-app-share]'), shFloat: vis('.shr-b') };
  });
  ok(fl.tabs && fl.waTab, 'app tem barra de abas com WhatsApp');
  ok(!fl.waFloat, 'botão flutuante do WhatsApp some (já está na barra de abas)');
  ok(fl.shTile && !fl.shFloat, 'botão flutuante de compartilhar some (já tem o atalho “Compartilhar”)');
  // o atalho “Compartilhar” continua abrindo o painel
  await q.evaluate(() => document.querySelector('[data-app-share]').click());
  await q.waitForTimeout(300);
  ok(await q.evaluate(() => { const s = document.querySelector('.shr'); return !!s && !s.hidden; }), 'atalho “Compartilhar” abre o painel de link e QR Code');
  ok(/este app/.test(await q.evaluate(() => document.querySelector('.shr-t').textContent)), 'painel do app diz “Compartilhe este app”');
  await q.screenshot({ path: OUT + 'interface-app.png' });
  // abas da conta (as 3 da administração): nenhuma cortada
  const cut = await q.evaluate(() => {
    const box = document.createElement('div');
    box.className = 'au';
    box.innerHTML = '<div class="au-in" style="max-width:100%"><div class="au-tabs au-scroll"><button type="button" class="on">Minhas solicitações</button><button type="button">Comunicados</button><button type="button">Cadastros</button></div></div>';
    box.style.cssText = 'position:fixed;left:0;right:0;top:0;padding:16px;z-index:99999';
    document.body.appendChild(box);
    const wrap = box.querySelector('.au-tabs').getBoundingClientRect();
    const out = [...box.querySelectorAll('button')].filter((x) => { const r = x.getBoundingClientRect(); return r.right > wrap.right + 1 || r.left < wrap.left - 1 || x.scrollWidth > x.clientWidth + 1; }).map((x) => x.textContent);
    box.remove();
    return out;
  });
  ok(!cut.length, 'abas da conta cabem na tela (nenhuma cortada)' + (cut.length ? ': ' + cut.join(', ') : ''));
  await q.close();
  // tela inicial “só no computador”: no celular o atalho some, então o botão flutuante de compartilhar volta
  for (const [w, want, lb] of [[390, true, 'celular'], [1280, false, 'computador']]) {
    const v = await b.newPage({ viewport: { width: w, height: 844 } });
    v.on('pageerror', (e) => errs.push('app-pc: ' + e.message));
    await v.route(/^https?:\/\//, (r) => r.abort());
    await v.goto('file://' + OUT + 'interface-app-pc.html');
    await v.waitForTimeout(700);
    const r = await v.evaluate(() => { const vis = (s) => { const e = document.querySelector(s); return !!e && e.checkVisibility(); }; return { tile: vis('[data-app-share]'), float: vis('.shr-b') }; });
    ok(r.tile !== r.float && r.float === want, 'tela inicial “só no computador” — ' + lb + ': ' + (r.tile ? 'atalho Compartilhar' : 'botão flutuante de compartilhar') + ' (sempre há um jeito de compartilhar)');
    await v.close();
  }

  /* ---------- 3) só sistema: atalhos em 2 colunas ---------- */
  const sys = await criar(b, errs, ['sys'], '', { sys: 'Barbearia Navalha de Ouro em Fortaleza. Agendamento de segunda a sábado das 9h às 19h, a cada 30 minutos. Serviços: corte (R$ 40), barba (R$ 30).' });
  fs.writeFileSync(OUT + 'interface-sys.html', String(sys));
  const s = await b.newPage(PHONE);
  s.on('pageerror', (e) => errs.push('sistema: ' + e.message));
  await s.route(/^https?:\/\//, (r) => r.abort());
  await s.goto('file://' + OUT + 'interface-sys.html');
  await s.waitForTimeout(900);
  const g = await s.evaluate(() => {
    const t = [...document.querySelectorAll('.ah-g .ah-t')].map((x) => x.getBoundingClientRect());
    const grid = document.querySelector('.ah-g').getBoundingClientRect();
    const used = t.length ? Math.max(...t.map((r) => r.right)) - grid.left : 0;
    const sb = document.querySelector('.shr-b');
    return { n: t.length, fill: used / grid.width, shFloat: !!sb && getComputedStyle(sb).display !== 'none' };
  });
  ok(g.n === 2 && g.fill > 0.95, 'só sistema: os 2 atalhos ocupam a largura toda (' + g.n + ' atalhos, ' + Math.round(g.fill * 100) + '%)');
  ok(!g.shFloat, 'só sistema: sem botão flutuante de compartilhar repetido');
  await s.screenshot({ path: OUT + 'interface-sys.png' });
  await s.close();

  ok(!errs.length, 'sem erros no console' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log(fails ? '\nTEST FAIL (' + fails + ')' : '\nTudo certo.');
  process.exit(fails ? 1 : 0);
})();
