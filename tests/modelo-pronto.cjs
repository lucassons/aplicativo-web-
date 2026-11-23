// Sem descrever nada: app, sistema e banco de dados saem completos pelo tipo de negócio, direto (sem perguntas) e sem avisos velhos
const { chromium } = require('playwright');
const path = require('path');
let falhas = 0;
const ok = (c, m) => { if (!c) falhas++; console.log((c ? '✓ ' : '✗ ') + m); };
const NEGOCIOS = [
  ['Escola Dom Fernando em Recife, WhatsApp (81) 99999-1234', ['form', 'booking'], 'Avisos'],
  ['Pizzaria Forno Bom em Natal, WhatsApp (84) 98888-1111', ['order'], 'Pedido'],
  ['Barbearia Navalha de Ouro em Fortaleza, WhatsApp (85) 98888-2222', ['booking'], 'Agendar'],
  ['Clínica Vida em Natal, WhatsApp (84) 97777-3333', ['booking'], 'Agendar'],
  ['Loja de roupas Bella Moda em Salvador, WhatsApp (71) 96666-4444', ['shop', 'order'], ''],
  ['Construtora Alicerce em Goiânia, WhatsApp (62) 95555-5555', ['quote'], 'Orçamento'],
  ['Criação de abelhas Mel Dourado em Lavras, WhatsApp (35) 94444-6666', [], 'Avisos'], // nicho que o Forja não conhece
];
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const nova = async () => {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    p.on('pageerror', (e) => errs.push(e.message));
    await p.route(/^https?:\/\//, (r) => r.abort());
    await p.goto('file://' + path.resolve(__dirname, '..', 'dist', 'forja.html'));
    await p.evaluate(() => localStorage.clear());
    await p.reload();
    await p.waitForTimeout(300);
    return p;
  };
  const partes = (p, want) => p.evaluate((want) => { const on = (k) => document.querySelector(`[data-part=${k}]`).classList.contains('on'); ['app', 'sys', 'db', 'site'].forEach((k) => { if (want.includes(k) && !on(k)) document.querySelector(`[data-part=${k}]`).click(); }); ['site', 'app', 'sys', 'db'].forEach((k) => { if (!want.includes(k) && on(k)) document.querySelector(`[data-part=${k}]`).click(); }); }, want);
  const criar = async (p, texto) => {
    await p.fill('#quick-cmd', texto);
    await p.evaluate(() => document.getElementById('quick-go').click());
    await p.waitForTimeout(500);
    const perguntou = !!(await p.$('#dlg-perguntas[open]'));
    await p.waitForSelector('#view-studio.on', { timeout: 90000 });
    await p.waitForTimeout(1000);
    await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
    const r = await p.evaluate(() => { const s = F.editor.site; const home = s.sections.find((x) => x.type === 'apphome'); return { tipo: F.parts.kindOfSite(s), tipos: s.sections.filter((x) => !x.hidden).map((x) => x.type), tiles: home ? home.data.tiles.map((t) => t.label) : [], tabelas: (s.meta.tables || []).map((t) => t.name), toasts: [...document.querySelectorAll('.toast')].map((t) => t.textContent) }; });
    return Object.assign(r, { perguntou });
  };
  // ---- APP em branco, para vários negócios ----
  for (const [txt, tipos, tile] of NEGOCIOS) {
    const p = await nova();
    await partes(p, ['app']);
    const campo = await p.$eval('#q-p-app', (x) => x.value);
    const r = await criar(p, txt);
    const nome = txt.split(',')[0];
    ok(campo === '' && r.tipo === 'app', nome + ': app criado com o prompt do app EM BRANCO');
    ok(r.tiles.length >= 4, nome + ': tela inicial com ' + r.tiles.length + ' atalhos (' + r.tiles.join(', ') + ')');
    ok(tipos.every((t) => r.tipos.includes(t)), nome + ': tem ' + (tipos.join(' + ') || 'o básico') + ' (' + r.tipos.join(',') + ')');
    if (tile) ok(r.tiles.some((x) => x.includes(tile) || /Visita|Matr|Pedido|Agendar|Or[cç]amento|Avisos/.test(x)), nome + ': atalho certo para o negócio');
    ok(!r.perguntou, nome + ': criou direto, sem perguntas');
    ok(!r.toasts.some((t) => /Site criado/.test(t)), nome + ': nenhum "Site criado!" aparece');
    await p.close();
  }
  // ---- site primeiro, app depois (o caso da escola) ----
  {
    const p = await nova();
    await partes(p, ['site']);
    await criar(p, 'Escola Dom Fernando em Recife, WhatsApp (81) 99999-1234');
    await p.evaluate(() => document.querySelector('.top-nav [data-go=create]').click());
    await p.waitForTimeout(300);
    await partes(p, ['app']);
    // depois de criar, a caixa vem limpa (nada do site vai para o app): escreve o nome de novo
    ok((await p.$eval('#quick-cmd', (x) => x.value)) === '', 'escola: a caixa principal veio limpa depois de criar o site');
    const r = await criar(p, 'Escola Dom Fernando em Recife, WhatsApp (81) 99999-1234');
    ok(r.tipo === 'app' && r.tiles.length >= 4, 'escola: site primeiro e depois o app (sem descrever): o app sai completo (' + r.tiles.join(', ') + ')');
    ok(!r.toasts.some((t) => /Site criado/.test(t)), 'escola: o aviso do site anterior não aparece em cima do app');
    await p.evaluate(() => document.querySelector('.top-nav [data-go=sites]').click());
    await p.waitForTimeout(500);
    ok((await p.$$eval('.site-card', (a) => a.length)) === 2, 'escola: os dois ficam em Minhas criações (site e app)');
    await p.close();
  }
  // ---- SISTEMA em branco e BANCO DE DADOS em branco ----
  for (const [parte, txt, esperar] of [['sys', 'Barbearia Navalha de Ouro em Fortaleza, WhatsApp (85) 98888-2222', (r) => r.tipos.includes('booking')], ['sys', 'Pizzaria Forno Bom em Natal, WhatsApp (84) 98888-1111', (r) => r.tipos.some((t) => ['order', 'booking'].includes(t))], ['db', 'Escola Dom Fernando em Recife', (r) => r.tabelas.some((t) => /Alunos/.test(t)) && r.tabelas.some((t) => /Professores/.test(t))], ['db', 'Clínica Vida em Natal', (r) => r.tabelas.some((t) => /Pacientes/.test(t))]]) {
    const p = await nova();
    await partes(p, [parte]);
    const r = await criar(p, txt);
    ok(esperar(r) && !r.perguntou, txt.split(' em ')[0] + ': ' + parte + ' em branco já sai pronto (' + (parte === 'db' ? r.tabelas.join(', ') : r.tipos.join(',')) + ')');
    await p.close();
  }
  // ---- o botão "Perguntar antes de criar" liga as perguntas de novo ----
  {
    const p = await nova();
    await partes(p, ['site']);
    ok(!(await p.$eval('#ask-first', (x) => x.checked)), 'perguntas vêm desligadas (cria direto)');
    await p.evaluate(() => document.getElementById('ask-first').click());
    await p.fill('#quick-cmd', 'Site para academia Fit Power em Natal');
    await p.evaluate(() => document.getElementById('quick-go').click());
    await p.waitForTimeout(900);
    ok(!!(await p.$('#dlg-perguntas[open]')), 'ligando "Perguntar antes de criar", as perguntas aparecem');
    await p.close();
  }
  console.log(errs.length ? errs : 'no errors');
  ok(!errs.length, 'sem erros de JavaScript');
  await b.close();
  console.log(falhas ? 'TEST FAIL: ' + falhas + ' conferências falharam' : 'Tudo certo.');
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
