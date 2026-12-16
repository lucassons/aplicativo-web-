// Agenda em horários difíceis, com o fuso de Brasília:
// - prompt “das 18h às 2h” e “até meia-noite” (antes virava 9h às 18h)
// - negócio que fecha depois da meia-noite mostra “Hoje” e os horários da madrugada
// - horário da madrugada marcado fica ocupado (também o que atravessa a meia-noite)
// - o lembrete de agenda (.ics) cai no dia certo
// - 23h50 e 21h30 em Brasília (já é outro dia em UTC), domingo fechado, virada do ano
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { makeGas } = require('./planilha-simulada.cjs');
const gasSrc = require('./codigo-planilha.cjs');
const OUT = require('os').tmpdir() + '/forja-testes/';
fs.mkdirSync(OUT, { recursive: true });
const DB = 'https://script.google.com/macros/s/HORARIOS/exec';
let fails = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fails++; };
const TZ = 'America/Sao_Paulo';

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const f = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  f.on('pageerror', (e) => errs.push('forja: ' + e.message));
  await f.route(/^https?:\/\//, (r) => r.abort());
  await f.goto('file://' + path.resolve(__dirname, '..', 'dist', 'forja.html'));
  await f.waitForTimeout(300);

  /* ---------- 1) o prompt entende horários que passam da meia-noite ---------- */
  const hs = await f.evaluate(() => ['Reserva de mesa de terça a sábado das 18h às 2h, a cada 30 minutos.', 'Reservas das 19h até meia-noite.', 'Agendamento das 9h às 18h.', 'Atendimento das 8h às 24h.', 'Atendimento das 14h às 10h.'].map((t) => { const r = F.parts.parseSys(t) || {}; const c = r.cfg || {}; return (c.open || '-') + '–' + (c.close || '-'); }));
  ok(hs[0] === '18:00–02:00', '“das 18h às 2h” vira 18:00–02:00 (' + hs[0] + ')');
  ok(hs[1] === '19:00–00:00', '“até meia-noite” vira 19:00–00:00 (' + hs[1] + ')');
  ok(hs[2] === '09:00–18:00', '“das 9h às 18h” continua 09:00–18:00 (' + hs[2] + ')');
  ok(hs[3] === '08:00–00:00', '“às 24h” vira 08:00–00:00, sem perder o horário das 23h30 (' + hs[3] + ')');
  ok(hs[4] === '-–-', '“das 14h às 10h” (não faz sentido) é ignorado (' + hs[4] + ')');

  // outros jeitos de escrever o horário
  const mais = await f.evaluate(() => [
    ['Atendimento 24 horas.', '00:00–00:00'], ['Plantão 24h.', '00:00–00:00'], ['Abre meio-dia e fecha 22h.', '12:00–22:00'], ['Agendamento das 9 às 17.', '09:00–17:00'],
    ['Das 8h às 12h e das 14h às 18h.', '08:00–18:00 pausa 12:00-14:00'], ['Manhã das 7h às 11h, tarde das 13h às 17h.', '07:00–17:00 pausa 11:00-13:00'],
    ['Grupos de 2 a 5 pessoas.', '-–-'], ['Turmas das 9 às 17 alunos.', '-–-'], ['Aberto até 24h.', '-–-'],
  ].map(([t, want]) => { const c = F.parts.parseSys(t).cfg || {}; const got = (c.open || '-') + '–' + (c.close || '-') + (c.pause ? ' pausa ' + c.pause : ''); return [t, want, got]; }));
  mais.forEach(([t, want, got]) => ok(got === want, `“${t}” → ${want} (${got})`));

  /* ---------- 2) monta dois sites: madrugada (18h–2h) e normal (9h–18h, seg a sáb) ---------- */
  await f.evaluate((DB) => { localStorage.clear(); localStorage.setItem('forja:dbDefault', JSON.stringify({ url: DB, key: 'K', admin: 'a@x.com' })); }, DB);
  const make = async (cmd, sys) => {
    await f.reload();
    await f.waitForTimeout(400);
    await f.evaluate(() => { ['sys', 'db'].forEach((k) => { const x = document.querySelector(`[data-part=${k}]`); if (!x.classList.contains('on')) x.click(); }); });
    await f.fill('#quick-cmd', cmd);
    await f.fill('#q-p-sys', sys);
    await f.fill('#q-p-db', 'Guardar os agendamentos.');
    await f.evaluate(() => document.getElementById('quick-go').click());
    await f.waitForSelector('#view-studio.on', { timeout: 90000 });
    await f.waitForTimeout(800);
    const bk = await f.evaluate(() => { const s = F.editor.site.sections.find((x) => x.type === 'booking'); return s ? s.data.open + '–' + s.data.close : 'sem agenda'; });
    const html = await f.evaluate(() => F.render(F.editor.site, { mode: 'export', noPreloader: true }));
    await f.evaluate(() => F.app && document.querySelector('.top-nav [data-go=create]').click());
    return { bk, html };
  };
  const noite = await make('Site básico para estúdio de tatuagem Tinta Viva em Recife, WhatsApp (81) 98888-3333', 'Agendamento todos os dias das 18h às 2h, a cada 30 minutos. Serviços: tatuagem pequena, retoque.');
  ok(noite.bk === '18:00–02:00', 'site criado com a agenda 18:00–02:00 (' + noite.bk + ')');
  fs.writeFileSync(OUT + 'horarios-noite.html', noite.html);
  const dia = await make('Site básico para barbearia Navalha em Recife, WhatsApp (81) 98888-4444', 'Agendamento de segunda a sábado das 9h às 18h, a cada 30 minutos. Serviços: corte, barba.');
  ok(dia.bk === '09:00–18:00', 'site criado com a agenda 09:00–18:00 (' + dia.bk + ')');
  fs.writeFileSync(OUT + 'horarios-dia.html', dia.html);

  const hotel = await make('Site básico para pousada Mar Azul em Porto de Galinhas, WhatsApp (81) 98888-5555', 'Reservas de hospedagem: o hóspede escolhe a data de entrada e de saída e quantas pessoas.');
  ok(hotel.bk !== 'sem agenda', 'site da pousada criado com reserva de hospedagem');
  fs.writeFileSync(OUT + 'horarios-hotel.html', hotel.html);

  // só o prompt do site (sem o prompt do sistema): o horário e os dias escritos nele valem para a agenda
  const makeMain = async (cmd) => {
    await f.reload();
    await f.waitForTimeout(400);
    await f.evaluate(() => { ['app', 'sys', 'db'].forEach((k) => { const x = document.querySelector(`[data-part=${k}]`); if (x.classList.contains('on')) x.click(); }); });
    await f.fill('#quick-cmd', cmd);
    await f.evaluate(() => document.getElementById('quick-go').click());
    await f.waitForSelector('#view-studio.on', { timeout: 90000 });
    await f.waitForTimeout(800);
    const bk = await f.evaluate(() => { const s = F.editor.site.sections.find((x) => x.type === 'booking'); return s ? s.data.open + '–' + s.data.close + (s.data.pause ? ' pausa ' + s.data.pause : '') + ' ' + ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'].filter((k) => s.data.days[k]).join(',') : 'sem agenda'; });
    const html = await f.evaluate(() => F.render(F.editor.site, { mode: 'export', noPreloader: true }));
    await f.evaluate(() => document.querySelector('.top-nav [data-go=create]').click());
    return { bk, html };
  };
  const rest = await makeMain('Site básico para restaurante Sabor da Terra em Olinda, WhatsApp (81) 98888-2222, reservas de mesa de terça a domingo das 11h30 às 15h e das 18h às 23h');
  ok(rest.bk === '11:30–23:00 pausa 15:00-18:00 ter,qua,qui,sex,sab,dom', 'restaurante (só prompt do site, sem “com”): tem reserva de mesa 11:30–23:00 com pausa 15h–18h, terça a domingo (' + rest.bk + ')');
  fs.writeFileSync(OUT + 'horarios-restaurante.html', rest.html);
  const barb = await makeMain('Site básico para barbearia Corte Fino em Recife, WhatsApp (81) 98888-6666, agendamento online das 10h às 20h de terça a sábado');
  ok(/^10:00–20:00 ter,qua,qui,sex,sab$/.test(barb.bk), 'barbearia (só prompt do site): agenda 10:00–20:00 de terça a sábado (' + barb.bk + ')');
  const vet = await makeMain('Site básico para clínica veterinária Patas em Natal, WhatsApp (84) 98888-1111, atendimento 24 horas com agendamento de consultas');
  ok(/^00:00–00:00 /.test(vet.bk), 'veterinária “24 horas”: agenda o dia inteiro (' + vet.bk + ')');
  fs.writeFileSync(OUT + 'horarios-vet.html', vet.html);
  const sem = await makeMain('Site básico para barbearia Navalha Fina em Recife, WhatsApp (81) 98888-6767, atendimento por ordem de chegada, não precisa de agendamento');
  ok(sem.bk === 'sem agenda', '“não precisa de agendamento” não liga agenda à toa (' + sem.bk + ')');

  // planilha simulada (o mesmo código que a pessoa cola no Google)
  const g = makeGas(gasSrc('K', 'a@x.com'));
  const posts = [];
  const abrir = async (file, quando) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, timezoneId: TZ, locale: 'pt-BR' });
    await ctx.clock.install({ time: new Date(quando) });
    await ctx.clock.resume();
    await ctx.addInitScript(() => { window.open = () => ({}); });
    await ctx.route(/^https?:\/\//, async (r) => {
      const u = r.request().url();
      if (!u.startsWith(DB)) return r.abort();
      const req = r.request();
      let res;
      if (req.method() === 'POST') { const body = JSON.parse(req.postData()); posts.push(body); res = g.post(body); } else res = g.get(Object.fromEntries(new URL(u).searchParams));
      return r.fulfill({ status: 200, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' }, body: JSON.stringify(res) });
    });
    const q = await ctx.newPage();
    q.on('pageerror', (e) => errs.push(file + ': ' + e.message));
    await q.goto('file://' + OUT + file);
    await q.waitForTimeout(700);
    return q;
  };
  const dias = (q) => q.$$eval('form.sys-card [data-day]', (a) => a.map((x) => x.getAttribute('data-day') + ' ' + x.querySelector('span').textContent));
  const abreDia = async (q, i) => { await q.evaluate((i) => document.querySelectorAll('form.sys-card [data-day]')[i].click(), i); await q.waitForTimeout(700); };
  const livres = (q) => q.$$eval('form.sys-card [data-time]', (a) => a.filter((x) => !x.disabled).map((x) => x.getAttribute('data-time')));
  const marcar = async (q, hora, nome) => {
    await q.evaluate((h) => document.querySelector(`form.sys-card [data-time="${h}"]`).click(), hora);
    await q.evaluate((nome) => { const fm = document.querySelector('form.sys-card'); fm.elements.nome.value = nome; fm.elements.tel.value = '81999990000'; }, nome);
    await q.waitForTimeout(2600);
    await q.evaluate(() => document.querySelector('form.sys-card .sys-go').click());
    await q.waitForTimeout(900);
  };

  /* ---------- 3) madrugada: sexta 18/12/2026 às 19h em Brasília ---------- */
  let q = await abrir('horarios-noite.html', '2026-12-18T19:00:00-03:00');
  let d = await dias(q);
  ok(/^2026-12-18 Hoje/.test(d[0] || ''), 'fecha às 2h: às 19h o “Hoje” aparece (' + (d[0] || 'nenhum dia') + ')');
  await abreDia(q, 0);
  let l = await livres(q);
  // serviço de 1 hora e fecha às 2h: o último começa à 01:00
  ok(l[0] === '19:30' && l.includes('23:30') && l.includes('00:00') && l[l.length - 1] === '01:00', 'horários de hoje (serviço de 1 hora): 19:30 até 01:00 (' + l[0] + ' … ' + l[l.length - 1] + ', ' + l.length + ' horários)');
  await marcar(q, '00:30', 'Ana');
  ok(posts.length === 1 && posts[0].data.hora === '00:30', 'Ana marcou 00:30 (foi para a planilha)');
  const ics = await q.evaluate(() => { const a = document.querySelector('a[download="agenda.ics"]'); return a ? decodeURIComponent(a.getAttribute('href')) : ''; });
  ok(/DTSTART:20261219T003000/.test(ics), 'lembrete da agenda cai no sábado 19/12 às 00:30 (' + ((ics.match(/DTSTART:\w+/) || ['sem lembrete'])[0]) + ')');
  await q.context().close();
  q = await abrir('horarios-noite.html', '2026-12-18T19:05:00-03:00');
  await abreDia(q, 0);
  l = await livres(q);
  // 00:30 por 1 hora ocupa 00:00 (iria até 01:00), 00:30 e 01:00 (começa antes de 01:30)
  ok(!l.includes('00:00') && !l.includes('00:30') && !l.includes('01:00') && l.includes('23:30') && l.includes('19:30'), 'outra pessoa vê 00:00, 00:30 e 01:00 ocupados e 23:30 livre (livres: ' + l.slice(-3).join(', ') + ')');
  // tatuagem pequena de 60 min às 23:30 ocuparia até 00:30: a planilha recusa marcar 00:00 por cima
  const base = JSON.parse(JSON.stringify(posts[0]));
  const add = (hora, dur) => g.post(Object.assign({}, base, { data: Object.assign({}, base.data, { hora, dur, nome: 'Teste ' + hora }) }));
  const r1 = add('23:30', 60), r2 = add('00:00', 30);
  ok(r1.ok === true && r2.ok === false && r2.erro === 'ocupado', 'planilha: 23:30 (1 hora) e depois 00:00 → o segundo é recusado como ocupado (' + JSON.stringify(r2) + ')');
  ok(base.data.ab === 18 * 60, 'site manda a hora de abrir para a planilha entender a madrugada (ab=' + base.data.ab + ')');
  await q.context().close();

  /* ---------- 4) fim de noite: 23h50 em Brasília (02h50 do dia seguinte em UTC) ---------- */
  q = await abrir('horarios-dia.html', '2026-12-17T23:50:00-03:00');
  d = await dias(q);
  ok(/^2026-12-18 Amanhã/.test(d[0] || ''), 'quinta 23h50: o primeiro dia é sexta 18 “Amanhã” (' + (d[0] || 'nenhum') + ')');
  await abreDia(q, 0);
  l = await livres(q);
  ok(l[0] === '09:00' && l[l.length - 1] === '17:30', 'amanhã com todos os horários: 09:00 até 17:30 (' + l[0] + ' … ' + l[l.length - 1] + ')');
  await q.context().close();
  q = await abrir('horarios-dia.html', '2026-12-17T21:30:00-03:00');
  d = await dias(q);
  ok(/^2026-12-18 Amanhã/.test(d[0] || ''), 'quinta 21h30 (já é sexta em UTC): “Amanhã” continua sendo sexta 18 (' + (d[0] || 'nenhum') + ')');
  await q.context().close();

  /* ---------- 5) domingo fechado e virada do ano ---------- */
  q = await abrir('horarios-dia.html', '2026-12-20T10:00:00-03:00');
  d = await dias(q);
  ok(/^2026-12-21 Amanhã/.test(d[0] || '') && !d.some((x) => x.startsWith('2026-12-27')), 'domingo: não aparece nenhum domingo; o primeiro dia é segunda 21 (' + (d[0] || 'nenhum') + ')');
  await q.context().close();
  q = await abrir('horarios-dia.html', '2026-12-31T22:00:00-03:00');
  d = await dias(q);
  ok(/^2027-01-01 Amanhã/.test(d[0] || '') && d.some((x) => x.startsWith('2027-01-02')), 'virada do ano: 31/12 às 22h → 01/01/2027 “Amanhã”, depois 02/01 (' + d.slice(0, 2).join(', ') + ')');
  await abreDia(q, 0);
  l = await livres(q);
  ok(l.length === 18, 'dia 01/01 com os 18 horários (' + l.length + ')');
  await q.context().close();

  /* ---------- 6) hospedagem: entrada e saída ---------- */
  q = await abrir('horarios-hotel.html', '2026-12-18T10:00:00-03:00');
  const est = await q.evaluate(() => !!document.querySelector('form.sys-card [name=in]'));
  ok(est, 'pousada: o formulário tem entrada e saída');
  if (est) {
    const set = (n, v) => q.evaluate(([n, v]) => { const el = document.querySelector('form.sys-card [name=' + n + ']'); el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); }, [n, v]);
    await set('out', '2026-12-19');
    await set('in', '2026-12-20');
    const h = await q.evaluate(() => { const f = document.querySelector('form.sys-card'); return { min: f.elements.out.min, out: f.elements.out.value }; });
    ok(h.min === '2026-12-21' && h.out === '2026-12-21', 'entrada 20/12 depois da saída 19/12: a saída vai para 21/12 sozinha (' + h.out + ')');
    const antes = posts.length;
    await set('in', '2026-12-10');
    await set('out', '2026-12-12');
    await q.evaluate(() => { const f = document.querySelector('form.sys-card'); f.elements.nome.value = 'Bia'; f.elements.tel.value = '81999990000'; });
    await q.waitForTimeout(2600);
    await q.evaluate(() => document.querySelector('form.sys-card .sys-go').click());
    await q.waitForTimeout(700);
    const msg = await q.evaluate(() => (document.querySelector('form.sys-card [data-err], form.sys-card .sys-err') || {}).textContent || document.querySelector('form.sys-card').innerText);
    ok(posts.length === antes && /já passou/.test(msg), 'entrada no passado (10/12) não é enviada e aparece o aviso');
  }
  await q.context().close();

  /* ---------- 6) restaurante com pausa e veterinária 24 horas ---------- */
  q = await abrir('horarios-restaurante.html', '2026-12-18T09:00:00-03:00');
  await abreDia(q, 0);
  l = await livres(q);
  ok(l[0] === '11:30' && l.includes('14:30') && l.includes('18:00') && !l.some((h) => h >= '15:00' && h < '18:00') && l[l.length - 1] === '22:30', 'restaurante: horários 11:30–14:30 e 18:00–22:30, nada entre 15h e 18h (' + l.join(' ') + ')');
  await q.context().close();
  q = await abrir('horarios-vet.html', '2026-12-18T09:00:00-03:00');
  d = await dias(q);
  await abreDia(q, 1);
  l = await livres(q);
  ok(l[0] === '00:00' && l.includes('12:00') && l.includes('23:00'), 'veterinária 24 horas: amanhã tem horários da 00:00 até a noite (' + l[0] + ' … ' + l[l.length - 1] + ', ' + l.length + ')');
  await q.context().close();

  ok(!errs.length, 'sem erros no console' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
  console.log(fails ? '\nTEST FAIL (' + fails + ')' : '\nTudo certo.');
  process.exit(fails ? 1 : 0);
})().catch((e) => {
  console.error('TEST FAIL', e);
  process.exit(1);
});
