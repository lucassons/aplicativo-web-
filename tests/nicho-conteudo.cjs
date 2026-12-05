// Qualidade do que o cliente vê: números grandes nas estatísticas, nada genérico fora do lugar (planos de R$ 99 num hotel),
// hotel/pousada reserva ESTADIA (datas) no app e no sistema, preços com "a noite" no fim, e uma varredura nos 94 nichos × 3 níveis.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
let falhas = 0;
const ok = (c, m) => { if (!c) falhas++; console.log((c ? '✓ ' : '✗ ') + m); };
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const p = await b.newPage({ viewport: { width: 1366, height: 800 } });
  p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/^https?:\/\//, (r) => r.abort());
  await p.goto('file://' + path.resolve(__dirname, '..', 'dist', 'forja.html'));
  await p.waitForTimeout(500);

  // 1) estatísticas: o número é GRANDE (antes uma regra de estilo do rótulo encolhia o número para 15px)
  const html = await p.evaluate(async () => { const s = await F.gen.generate({ niche: 'Hotel boutique', level: 'avancado', name: 'Hotel Aurora', skipImages: true }); F.maps.apply(s, { isMaps: true, rating: '4,7', count: '312', reviews: [] }); return F.render(s, { edit: false, noPreloader: true }); });
  const OUT = require('os').tmpdir() + '/forja-testes/';
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(OUT + 'nicho-stats.html', html);
  const q = await b.newPage({ viewport: { width: 1366, height: 800 } });
  await q.route(/^https?:\/\//, (r) => r.abort());
  await q.goto('file://' + OUT + 'nicho-stats.html');
  await q.waitForTimeout(1500);
  await q.evaluate(() => document.querySelector('.stat').scrollIntoView({ block: 'center' }));
  await q.waitForTimeout(3500);
  const st = await q.evaluate(() => [...document.querySelectorAll('.stat')].map((s) => { const n = s.querySelector('b span'); const l = s.querySelector(':scope > span'); return { num: parseFloat(getComputedStyle(n).fontSize), lab: parseFloat(getComputedStyle(l).fontSize), txt: n.textContent }; }));
  ok(st.length >= 2 && st.every((x) => x.num >= 36 && x.lab <= 18 && x.txt && x.txt !== '0'), 'estatísticas: número grande (' + st.map((x) => x.txt + ' ' + Math.round(x.num) + 'px').join(', ') + ') e rótulo pequeno');
  await q.close();

  // 2) Personalizado de hotel não leva "Planos R$ 99/mês" genérico: leva as tarifas do hotel
  const lv = await p.evaluate(async () => { const out = {}; for (const l of ['intermediario', 'avancado', 'personalizado']) { const s = await F.gen.generate({ niche: 'Hotel boutique', level: l, name: 'Hotel Aurora', skipImages: true, custom: l === 'personalizado' ? { sections: ['hero', 'pages', 'manifesto', 'services', 'stats', 'gallery', 'marquee', 'testimonials', 'faq', 'cta', 'selector', 'pricing'], sectionsDefault: true } : undefined }); out[l] = { tipos: s.sections.map((x) => x.type), txt: JSON.stringify(s.sections.map((x) => x.data)) }; } return out; });
  ok(lv.personalizado.tipos.includes('catalog') && !lv.personalizado.tipos.includes('pricing') && /Tarifas de refer/.test(lv.personalizado.txt) && !/R\$ 99/.test(lv.personalizado.txt), 'Personalizado de hotel: tarifas do hotel, sem "Planos R$ 99/mês" genérico (mesmo com a lista padrão marcada)');
  // quando o usuário MEXE na lista de seções, o que ele escolheu vale
  const mexeu = await p.evaluate(async () => { const s = await F.gen.generate({ niche: 'Hotel boutique', level: 'personalizado', name: 'Hotel Aurora', skipImages: true, custom: { sections: ['hero', 'manifesto', 'pricing'], sectionsDefault: false } }); return s.sections.map((x) => x.type); });
  ok(mexeu.includes('pricing') && mexeu.includes('manifesto') && !mexeu.includes('stats'), 'se o usuário escolhe as seções, o Forja respeita a escolha');

  // 3) hotel/pousada: "reservar a estadia" vira reserva de ESTADIA (datas), não horário de 60 minutos
  const kinds = await p.evaluate(() => ({
    app: F.parts.sysKinds('App para os hóspedes: reservar a estadia, ver as acomodações, receber os avisos'),
    suite: F.parts.sysKinds('Reserva de suítes: Superior R$ 690'),
    quarto: F.parts.sysKinds('quero reservar um quarto'),
    mesa: F.parts.sysKinds('quero reservar uma mesa'),
    dentista: F.parts.sysKinds('reservar horário com o dentista'),
    quadra: F.parts.sysKinds('reserva de quadra'),
  }));
  ok(kinds.app[0] === 'estadia' && kinds.suite[0] === 'estadia' && kinds.quarto[0] === 'estadia', 'reservar estadia / suíte / quarto → reserva de estadia');
  ok(kinds.mesa[0] === 'mesa' && kinds.dentista[0] === 'agenda' && kinds.quadra[0] === 'agenda', 'mesa continua mesa; dentista e quadra continuam agenda');

  // 4) preço com unidade no fim não vira parte do nome
  const sv = await p.evaluate(() => ({
    a: F.parts.parseSys('Reserva de suítes: Superior R$ 690, Deluxe R$ 940, Master R$ 1.380 a noite.').cfg.services,
    b: F.parts.parseSys('Serviços: corte R$ 40 por sessão, barba (R$ 30), sobrancelha R$ 20/hora').cfg.services,
  }));
  ok(sv.a.length === 3 && sv.a[2].name === 'Master' && sv.a[2].price === 'R$ 1.380', 'suíte Master: nome "Master" e preço R$ 1.380 (e não "Master R$ 1.380 a noite")');
  ok(sv.b.length === 3 && sv.b.every((x) => x.price && !/R\$/.test(x.name)), 'preços com "por sessão", "(R$ 30)" e "/hora" lidos certo');

  // 5) o app de hotel sai com reserva de estadia
  const app = await p.evaluate(async () => {
    const site = await F.gen.generate({ niche: 'Hotel boutique', level: 'basico', name: 'Hotel Aurora', skipImages: true });
    return F.parts.parseApp('App para os hóspedes: reservar a estadia, ver as acomodações, receber os avisos do hotel e falar com a recepção. Com login.');
  });
  ok(app.sys && app.sys.includes('estadia'), 'parseApp do hotel indica "estadia"');

  // 6) varredura: nenhum nicho recebe o bloco "Planos" ou "Como funciona" genérico em nível algum
  const sweep = await p.evaluate(async () => {
    const G = F.niches.ARCH.generic, bad = [];
    const gp = JSON.stringify(G.pricing.plans.map((x) => [x[0], x[1]]));
    const gsteps = JSON.stringify(G.process.steps.map((x) => x[0]));
    for (const n of F.niches.LIST) for (const level of ['intermediario', 'avancado', 'personalizado']) {
      const site = await F.gen.generate({ niche: n.label, level, name: 'Teste', skipImages: true });
      for (const s of site.sections) {
        if (s.hidden) continue;
        if (s.type === 'pricing' && JSON.stringify((s.data.plans || []).map((x) => [x.name, x.price])) === gp) bad.push(n.label + '/' + level + ': planos genéricos');
        if (s.type === 'process' && JSON.stringify((s.data.steps || []).map((x) => x.title || x[0])) === gsteps) bad.push(n.label + '/' + level + ': processo genérico');
      }
    }
    return { total: F.niches.LIST.length, bad };
  });
  ok(sweep.bad.length === 0, `varredura em ${sweep.total} nichos × 3 níveis: nada genérico fora do lugar` + (sweep.bad.length ? ' → ' + sweep.bad.slice(0, 6).join(' | ') : ''));

  ok(errs.length === 0, 'sem erros no console' + (errs.length ? ': ' + errs.join(' | ') : ''));
  console.log(falhas ? falhas + ' FALHA(S)' : 'Tudo certo.');
  await b.close();
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
