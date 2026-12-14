// Banco reserva: o principal cai → o agendamento vai para o reserva; o horário fica ocupado nos dois
// dia de amanhã nos agendamentos: “hoje” perto da noite quase não tem horário livre (o teste dependia da hora)
const { chromium } = require('playwright');
const fs = require('fs');
const { makeGas } = require('./planilha-simulada.cjs');
const gasSrc = require('./codigo-planilha.cjs');
const OUT = require('os').tmpdir() + '/forja-testes/';
require('fs').mkdirSync(OUT, { recursive: true });
const A = 'https://script.google.com/macros/s/PRINCIPAL/exec', B = 'https://script.google.com/macros/s/RESERVA/exec';
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const f = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  f.on('pageerror', (e) => errs.push('forja: ' + e.message));
  await f.route(/^https?:\/\//, (r) => r.abort());
  await f.goto('file://' + require('path').resolve(__dirname, '..', 'dist', 'forja.html'));
  await f.waitForTimeout(300);
  await f.evaluate(([A, B]) => { localStorage.clear(); localStorage.setItem('forja:dbList', JSON.stringify([{ id: 'dbA', name: 'Banco da escola', url: A, key: 'K', admin: 'a@x.com', def: true }, { id: 'dbB', name: 'Banco 2', url: B, key: 'K', admin: 'a@x.com' }])); }, [A, B]);
  await f.reload();
  await f.waitForTimeout(400);
  await f.evaluate(() => { const x = document.querySelector('[data-part=db]'); if (!x.classList.contains('on')) x.click(); });
  await f.fill('#quick-cmd', 'Site básico para barbearia Navalha em Recife, WhatsApp (81) 98888-1111');
  await f.fill('#q-p-db', 'Guardar os agendamentos e usar os dois bancos.');
  await f.fill('#q-p-sys', 'Agendamento todos os dias das 8h às 22h, a cada 30 minutos. Serviços: corte, barba.');
  await f.evaluate(() => document.getElementById('quick-go').click());
  await f.waitForSelector('#view-studio.on', { timeout: 90000 });
  await f.waitForTimeout(800);
  console.log('banco do app:', await f.evaluate(() => { const d = F.editor.site.db; return d.url.split('/')[5] + ' · reserva: ' + (d.reserva ? d.reserva.url.split('/')[5] : 'nenhum'); }));
  // a janela do banco mostra o reserva
  await f.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); F.sysui.openDb(); });
  await f.waitForTimeout(300);
  console.log('janela: banco reserva =', await f.$eval('#db-res', (x) => x.options[x.selectedIndex].text), '| visível:', await f.isVisible('#db-res'));
  await f.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  const html = await f.evaluate(() => F.render(F.editor.site, { mode: 'export', noPreloader: true }));
  fs.writeFileSync(OUT + 'reserva-app.html', html);
  // duas planilhas simuladas; a principal pode "cair"
  const gA = makeGas(gasSrc('K', 'a@x.com')), gB = makeGas(gasSrc('K', 'a@x.com'));
  let caiu = false;
  const hits = { A: 0, B: 0 };
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
  await ctx.addInitScript(() => { window.open = () => ({}); });
  await ctx.route(/^https?:\/\//, async (r) => {
    const u = r.request().url();
    const g = u.startsWith(A) ? gA : u.startsWith(B) ? gB : null;
    if (!g) return r.abort();
    hits[g === gA ? 'A' : 'B']++;
    if (g === gA && caiu) return r.fulfill({ status: 500, body: '<html>Erro do Google</html>' });
    const req = r.request();
    const res = req.method() === 'POST' ? g.post(JSON.parse(req.postData())) : g.get(Object.fromEntries(new URL(u).searchParams));
    return r.fulfill({ status: 200, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' }, body: JSON.stringify(res) });
  });
  const q = await ctx.newPage();
  q.on('pageerror', (e) => errs.push('app: ' + e.message));
  await q.goto('file://' + OUT + 'reserva-app.html');
  await q.waitForTimeout(700);
  const book = async (nome) => {
    await q.evaluate(() => (document.querySelectorAll('form.sys-card [data-day]')[1] || document.querySelector('form.sys-card [data-day]')).click());
    await q.waitForTimeout(500);
    const t = await q.evaluate(() => { const x = document.querySelector('form.sys-card [data-time]:not([disabled])'); x.click(); return x.getAttribute('data-time'); });
    await q.evaluate((nome) => { const f = document.querySelector('form.sys-card'); f.elements.nome.value = nome; f.elements.tel.value = '81999990000'; }, nome);
    await q.waitForTimeout(2600);
    await q.evaluate(() => document.querySelector('form.sys-card .sys-go').click());
    await q.waitForTimeout(800);
    return t;
  };
  // 1) principal funcionando
  const t1 = await book('Ana');
  console.log('principal no ar → planilha principal:', gA.sheets.Registros.rows.length - 1, '| reserva:', gB.sheets.Registros ? gB.sheets.Registros.rows.length - 1 : 0, '| horário', t1);
  // 2) principal cai: o agendamento vai para o reserva
  caiu = true;
  await q.reload();
  await q.waitForTimeout(700);
  const t2 = await book('Bruno');
  console.log('principal caiu → planilha principal:', gA.sheets.Registros.rows.length - 1, '| reserva:', gB.sheets.Registros ? gB.sheets.Registros.rows.length - 1 : 0, '| horário', t2, '| tela de sucesso:', await q.evaluate(() => !document.querySelector('form.sys-card [data-done]').hidden));
  // 3) principal volta: o horário marcado no reserva continua ocupado
  caiu = false;
  await q.reload();
  await q.waitForTimeout(700);
  await q.evaluate(() => (document.querySelectorAll('form.sys-card [data-day]')[1] || document.querySelector('form.sys-card [data-day]')).click());
  await q.waitForTimeout(600);
  const livres = await q.$$eval('form.sys-card [data-time]', (a) => a.filter((x) => !x.disabled).map((x) => x.getAttribute('data-time')));
  console.log('principal voltou → horários de Ana e Bruno ocupados:', !livres.includes(t1) && !livres.includes(t2));
  console.log('conversas com o reserva:', hits.B > 0 ? 'sim' : 'não');
  console.log(errs.length ? errs : 'no errors');
  await b.close();
})().catch((e) => {
  console.error('TEST FAIL', e);
  process.exit(1);
});
