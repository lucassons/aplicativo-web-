require('fs').mkdirSync(require('os').tmpdir() + '/forja-testes', { recursive: true });
// Perguntas para entender a criação: objetivo, público, serviços, diferenciais e jeito de falar entram no site
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/^https?:\/\//, (r) => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '..', 'dist', 'forja.html'));
  await p.waitForTimeout(300);
  await p.evaluate(() => (localStorage.clear(), localStorage.setItem('forja:askFirst', 'true')));
  await p.reload();
  await p.waitForTimeout(400);
  await p.fill('#quick-cmd', 'Site avançado para academia Fit Power em Natal, WhatsApp (84) 99111-2222');
  await p.evaluate(() => document.getElementById('quick-go').click());
  await p.waitForSelector('#dlg-perguntas[open]', { timeout: 10000 });
  console.log('perguntas:', (await p.$$eval('#dlg-perguntas .ask-q > b', (a) => a.map((x) => x.textContent))).join(' | '));
  const pick = (q, label) => p.evaluate(([q, label]) => { const card = [...document.querySelectorAll('#dlg-perguntas .ask-q')].find((c) => c.querySelector('b').textContent.includes(q)); [...card.querySelectorAll('.ask-op')].find((o) => o.textContent.includes(label)).click(); }, [q, label]);
  const type = (q, v) => p.evaluate(([q, v]) => { const card = [...document.querySelectorAll('#dlg-perguntas .ask-q')].find((c) => c.querySelector('b').textContent.includes(q)); card.querySelector('input,textarea').value = v; }, [q, v]);
  await pick('objetivo', 'Agendamentos');
  await type('Para quem', 'quem quer começar a treinar sem vergonha');
  await type('serviços ou produtos', 'musculação, funcional, pilates e avaliação física');
  await type('especial', 'aberto 24 horas, estacionamento grátis, professores em todos os horários');
  await pick('jeito de falar', 'Próximo');
  await p.screenshot({ path: require('os').tmpdir() + '/forja-testes/entender.png' });
  await p.evaluate(() => document.querySelector('#dlg-perguntas [data-ok]').click());
  await p.waitForSelector('#view-studio.on', { timeout: 90000 });
  await p.waitForTimeout(1000);
  const r = await p.evaluate(() => {
    const s = F.editor.site, S = (t) => s.sections.find((x) => x.type === t);
    const bk = S('booking');
    return { botao: S('hero').data.cta1, menu: S('nav').data.cta, estilo: s.theme.style, sobre: (S('about') || { data: {} }).data.text, servicos: (S('services') || { data: { items: [] } }).data.items.map((x) => x.title).join(', '), destaques: (S('marquee') || { data: {} }).data.words, agenda: bk ? bk.data.services.map((x) => x.name).join(', ') : 'sem agenda' };
  });
  for (const [k, v] of Object.entries(r)) console.log('  ' + k + ':', typeof v === 'string' ? v : JSON.stringify(v));
  console.log(errs.length ? errs : 'no errors');
  await b.close();
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
