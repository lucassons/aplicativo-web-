// Cria pela tela do Forja cada combinação das 4 partes e confere o resultado.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = require('os').tmpdir() + '/forja-testes/';
require('fs').mkdirSync(OUT, { recursive: true });
const DB = 'https://script.google.com/macros/s/TESTE/exec';
const COMBOS = [
  { id: 'A-site', parts: ['site'], main: 'Site intermediário para padaria Pão Bom em Natal, WhatsApp (84) 98888-1111' },
  { id: 'B-site-sys', parts: ['site', 'sys'], main: 'Site intermediário para barbearia Navalha de Ouro em Fortaleza, WhatsApp (85) 98888-2222' },
  { id: 'C-app', parts: ['app'], main: 'Escola Horizonte em Recife, WhatsApp (81) 98888-7777, endereço Rua das Flores 100', app: 'App para os pais: acompanhar a pré-matrícula, receber os avisos da escola, agendar visita e falar com a secretaria no WhatsApp. Com login para os responsáveis.' },
  { id: 'D-sys', parts: ['sys'], main: '', sys: 'Barbearia Navalha de Ouro em Fortaleza. Agendamento de segunda a sábado das 9h às 19h, a cada 30 minutos. Serviços: corte (R$ 40), barba (R$ 30), sobrancelha. 2 clientes por horário.' },
  { id: 'E-db', parts: ['db'], main: 'Clínica Vida em Natal', db: 'Cadastro de pacientes e de convênios (nome, telefone, desconto). Avisar no meu e-mail quando chegar agendamento.' },
  { id: 'F-all4', parts: ['site', 'app', 'sys', 'db'], main: 'Site avançado para escola Horizonte em Recife, WhatsApp (81) 98888-7777, endereço Rua das Flores 100', app: 'App para os pais receberem os avisos, acompanharem a matrícula e falarem no WhatsApp. Com login.', sys: 'Pré-matrícula com nome do aluno, data de nascimento, série (Infantil, Fundamental I, Fundamental II, Médio), turno (Manhã, Tarde) e telefone do responsável. Agendamento de visitas de segunda a sexta das 8h às 17h.', db: 'Guardar as matrículas e as visitas. Cadastro de alunos (nome, série, turno, responsável, telefone) e de professores (nome, disciplina, e-mail). Avisar no meu e-mail quando chegar matrícula.' },
  { id: 'G-app-db', parts: ['app', 'db'], main: 'Hamburgueria Brasa em Natal, WhatsApp (84) 97777-1234', app: 'App para fazer pedido, ver o cardápio e receber as promoções. Sem login.', db: 'Guardar os pedidos. Avisar no e-mail a cada pedido.' },
];
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const results = {};
  for (const C of COMBOS) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    p.on('pageerror', (e) => errs.push(C.id + ' forja: ' + e.message));
    await p.route(/^https?:\/\//, (r) => r.abort());
    await p.goto('file://' + require('path').resolve(__dirname, '..', 'dist', 'forja.html'));
    await p.waitForTimeout(300);
    await p.evaluate((DB) => {
      localStorage.clear();
      localStorage.setItem('forja:dbDefault', JSON.stringify({ url: DB, key: 'K', admin: 'dono@negocio.com' }));
    }, DB);
    await p.reload();
    await p.waitForTimeout(400);
    // marca as partes
    await p.evaluate((want) => {
      const on = (k) => document.querySelector(`[data-part=${k}]`).classList.contains('on');
      ['app', 'sys', 'db', 'site'].forEach((k) => {
        if (want.includes(k) !== on(k)) document.querySelector(`[data-part=${k}]`).click();
      });
      ['site', 'app', 'sys', 'db'].forEach((k) => {
        if (want.includes(k) !== on(k)) document.querySelector(`[data-part=${k}]`).click();
      });
    }, C.parts);
    const ui = await p.evaluate(() => ({ on: [...document.querySelectorAll('[data-part].on')].map((x) => x.dataset.part).join('+'), boxes: [...document.querySelectorAll('[data-pbox]')].filter((x) => !x.hidden).map((x) => x.dataset.pbox).join('+'), btn: document.getElementById('quick-go-lb').textContent, mainLb: document.getElementById('q-main-lb').textContent }));
    await p.fill('#quick-cmd', C.main || '');
    for (const k of ['app', 'sys', 'db']) if (C[k]) await p.fill('#q-p-' + k, C[k]);
    if (C.id === 'F-all4') {
      await p.evaluate(() => document.getElementById('quick-lv').scrollIntoView());
      await p.screenshot({ path: OUT + 'parts-ui.png', fullPage: false });
    }
    await p.evaluate(() => document.getElementById('quick-go').click());
    await p.waitForSelector('#view-studio.on', { timeout: 90000 });
    await p.waitForTimeout(1200);
    const r = await p.evaluate(() => {
      const s = F.editor.site;
      const m = s.meta;
      const sys = s.sections.filter((x) => F.sys.TYPES.includes(x.type)).map((x) => F.sys.kindOf(x));
      const home = s.sections.find((x) => x.type === 'apphome');
      const bk = s.sections.find((x) => x.type === 'booking');
      const fm = s.sections.find((x) => x.type === 'form');
      return {
        types: s.sections.filter((x) => !x.hidden).map((x) => x.type).join(','),
        sys: sys.join(','),
        app: m.app, appStyle: m.appStyle, login: m.login, mode: m.loginMode, notices: m.notices, notify: m.notify,
        tables: (m.tables || []).map((t) => t.name + '(' + t.fields.length + ')').join(','),
        home: home ? home.variant + (home.only ? '/' + home.only : '') + ': ' + home.data.tiles.map((t) => t.label).join(' | ') : '',
        booking: bk ? `${bk.data.open}-${bk.data.close} step ${bk.data.step} cap ${bk.data.capacity} ${Object.keys(bk.data.days || {}).filter((d) => bk.data.days[d]).join(' ')} · ${(bk.data.services || []).map((x) => x.name + (x.price ? ' ' + x.price : '')).join(', ')}` : '',
        form: fm ? fm.variant + ': ' + fm.data.fields.map((f) => f.label + (f.options ? '[' + f.options + ']' : '')).join(', ') : '',
        db: !!(s.db && s.db.url), dialog: !!document.querySelector('dialog[open]'),
      };
    });
    const html = await p.evaluate(() => F.render(F.editor.site, { mode: 'export', noPreloader: true, pwa: true }));
    fs.writeFileSync(OUT + 'combo-' + C.id + '.html', html);
    results[C.id] = { ui, r };
    await p.close();
  }
  for (const [k, v] of Object.entries(results)) {
    console.log('\n## ' + k);
    console.log('  tela:', JSON.stringify(v.ui));
    for (const [kk, vv] of Object.entries(v.r)) if (vv !== '' && vv !== undefined) console.log('  ' + kk + ':', typeof vv === 'string' ? vv : JSON.stringify(vv));
  }
  // cada resultado abre sem erro no celular
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  for (const C of COMBOS) {
    const q = await ctx.newPage();
    q.on('pageerror', (e) => errs.push(C.id + ' app: ' + e.message));
    await q.route(/^https?:\/\//, (r) => r.abort());
    await q.goto('file://' + OUT + 'combo-' + C.id + '.html');
    await q.waitForTimeout(700);
    const v = await q.evaluate(() => ({ tiles: [...document.querySelectorAll('.ah-t')].filter((x) => x.offsetParent).length, tabs: document.querySelectorAll('.app-tabs a,.app-tabs button').length, w: document.documentElement.scrollWidth }));
    console.log(C.id, 'no celular →', JSON.stringify(v));
    if (['C-app', 'D-sys', 'E-db', 'F-all4'].includes(C.id)) await q.screenshot({ path: OUT + 'combo-' + C.id + '.png' });
    await q.close();
  }
  console.log(errs.length ? errs : 'no errors');
  await b.close();
})().catch((e) => {
  console.error('TEST FAIL', e);
  process.exit(1);
});
