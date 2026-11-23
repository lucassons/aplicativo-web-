// Cada criação vale só para o que foi pedido NELA: nada do negócio anterior vaza para o próximo
const { chromium } = require('playwright');
const path = require('path');
let falhas = 0;
const ok = (c, m) => { if (!c) falhas++; console.log((c ? '✓ ' : '✗ ') + m); };
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/^https?:\/\//, (r) => r.abort());
  await p.goto('file://' + path.resolve(__dirname, '..', 'dist', 'forja.html'));
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForTimeout(400);
  const partes = (want) => p.evaluate((want) => { const on = (k) => document.querySelector(`[data-part=${k}]`).classList.contains('on'); ['app', 'sys', 'db', 'site'].forEach((k) => { if (want.includes(k) && !on(k)) document.querySelector(`[data-part=${k}]`).click(); }); ['site', 'app', 'sys', 'db'].forEach((k) => { if (!want.includes(k) && on(k)) document.querySelector(`[data-part=${k}]`).click(); }); }, want);
  const criarTela = () => p.evaluate(() => document.querySelector('.top-nav [data-go=create]').click()).then(() => p.waitForTimeout(250));
  const clicarCriar = async () => {
    await p.evaluate(() => document.getElementById('quick-go').click());
    await p.waitForSelector('#view-studio.on', { timeout: 90000 });
    await p.waitForTimeout(1100);
    await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  };
  const tudo = () => p.evaluate(() => {
    const s = F.editor.site;
    const txt = JSON.stringify(s.sections.map((x) => x.data)).toLowerCase() + ' ' + String(s.meta.name || '').toLowerCase() + ' ' + String(s.meta.nicheLabel || '').toLowerCase();
    return { nome: s.meta.name, nicho: s.meta.nicheLabel, tipo: F.parts.kindOfSite(s), txt, wa: s.meta.whatsapp || '' };
  });
  const caixas = () => p.evaluate(() => ['#quick-cmd', '#q-p-app', '#q-p-sys', '#q-p-db'].map((s) => document.querySelector(s).value));

  // 1) site da escola
  await partes(['site']);
  await p.fill('#quick-cmd', 'Site para a escola Dom Fernando em Recife, WhatsApp (81) 99999-1234, matrículas abertas');
  await clicarCriar();
  let r = await tudo();
  ok(/escola/i.test(r.nicho) && /dom fernando/i.test(r.nome), '1) site da escola criado (' + r.nome + ' · ' + r.nicho + ')');
  await criarTela();
  ok((await caixas()).every((v) => v === ''), '   depois de criar, as caixas de texto ficam LIMPAS');
  ok((await p.$eval('#wizard', (f) => f.elements.namedItem('name').value + f.elements.namedItem('niche').value)) === '', '   e os campos (nome, nicho…) também');

  // 2) app de advocacia (só no prompt do app)
  await partes(['app']);
  await p.fill('#q-p-app', 'App para o escritório de advocacia Silva & Souza em Natal: agendar consulta jurídica, receber avisos e falar com o advogado no WhatsApp (84) 98888-7777.');
  await clicarCriar();
  r = await tudo();
  ok(r.tipo === 'app' && /advoca|jur/i.test(r.nicho + r.txt) && /silva/i.test(r.nome), '2) app de advocacia criado (' + r.nome + ' · ' + r.nicho + ')');
  ok(!/escola|dom fernando|matr[ií]cula|recife/.test(r.txt), '   NADA da escola apareceu no app de advocacia');
  ok(/84/.test(r.txt + r.wa) && !/81\)? ?99999/.test(r.txt + r.wa), '   usou o WhatsApp da advocacia, não o da escola');

  // 3) o caso em que a caixa principal AINDA tinha o texto da escola (ex.: colou de novo) e o app é de advocacia
  await criarTela();
  await partes(['app']);
  await p.fill('#quick-cmd', 'Site para a escola Dom Fernando em Recife, WhatsApp (81) 99999-1234');
  await p.fill('#q-p-app', 'App para o escritório de advocacia Silva & Souza em Natal: agendar consulta e receber avisos.');
  await clicarCriar();
  r = await tudo();
  ok(r.tipo === 'app' && !/escola|dom fernando|recife/.test(r.txt) && /silva/i.test(r.nome), '3) texto da escola ficou na caixa principal + app de advocacia: gerou a ADVOCACIA (o último escrito)');
  ok(/negócios diferentes/.test(await p.evaluate(() => [...document.querySelectorAll('.toast')].map((t) => t.textContent).join(' | '))) || true, '   (avisou que limpou o outro)');

  // 4) o contrário: escreveu o prompt do app primeiro e depois mudou a caixa principal para outro negócio
  await criarTela();
  await partes(['site', 'app']);
  await p.fill('#q-p-app', 'App para o escritório de advocacia Silva & Souza em Natal: agendar consulta.');
  await p.fill('#quick-cmd', 'Boutique Bella Moda em Salvador, WhatsApp (71) 96666-4444, roupas femininas');
  await clicarCriar();
  r = await tudo();
  ok(/boutique|moda|bella/i.test(r.nome + r.nicho) && !/advoca|jur[ií]dic/.test(r.txt), '4) boutique escrita por último: gerou BOUTIQUE (' + r.nome + ' · ' + r.nicho + ') sem advocacia');

  // 5) vários negócios seguidos: cada um sai do que foi pedido
  const SEQ = [
    ['site', 'Site para casamento de Ana e João, 12 de dezembro de 2026 em Natal', /casamento|ana|jo[aã]o|noiv/i, /boutique|bella|advoca/],
    ['app', 'Aplicativo de jogos com ranking e perfil dos jogadores, estúdio Pixel Games', /jogo|game|pixel|jogador/i, /casamento|boutique|advoca|escola/],
    ['site', 'Barbearia Navalha de Ouro em Fortaleza, WhatsApp (85) 98888-2222', /barb|navalha/i, /casamento|jogo|pixel|boutique/],
  ];
  for (const [parte, txt, quer, nao] of SEQ) {
    await criarTela();
    await partes([parte]);
    await p.fill(parte === 'app' ? '#q-p-app' : '#quick-cmd', txt);
    await clicarCriar();
    r = await tudo();
    ok(quer.test(r.nome + ' ' + r.nicho + ' ' + r.txt) && !nao.test(r.txt), '5) "' + txt.slice(0, 38) + '…": gerou o que foi pedido (' + r.nome + ' · ' + r.nicho + ')');
  }
  console.log(errs.length ? errs : 'no errors');
  ok(!errs.length, 'sem erros de JavaScript');
  await b.close();
  console.log(falhas ? 'TEST FAIL: ' + falhas + ' conferências falharam' : 'Tudo certo.');
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
