// Nada de avaliações, perguntas, números ou equipe INVENTADOS: só dado real (Google Maps, o que a pessoa escreveu, o que ela preenche).
// E dois sites do mesmo nicho, um depois do outro, não repetem as mesmas fotos.
const { chromium } = require('playwright');
const path = require('path');
let falhas = 0;
const ok = (c, m) => { if (!c) falhas++; console.log((c ? '✓ ' : '✗ ') + m); };
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const p = await b.newPage({ viewport: { width: 1366, height: 800 } });
  p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/^https?:\/\//, async (r) => {
    const url = r.request().url();
    if (!/generativelanguage/.test(url)) return r.abort();
    if (/\/models\?/.test(url)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ models: [{ name: 'models/gemini-9-flash', supportedGenerationMethods: ['generateContent'] }] }) });
    // uma IA "mal-comportada": tenta empurrar depoimentos, números, equipe e perguntas inventados
    const o = {
      brandName: 'Hotel Sol', order: ['hero', 'about', 'stats', 'services', 'testimonials', 'team', 'faq', 'cta', 'contact'],
      sections: {
        stats: { items: [{ value: 99, suffix: '%', label: 'de clientes satisfeitos' }] },
        testimonials: { items: [{ text: 'Melhor hotel da vida!', name: 'Maria Inventada', role: 'Hóspede' }] },
        team: { items: [{ name: 'João Inventado', role: 'Gerente' }] },
        faq: { items: [{ q: 'Aceitam pets?', a: 'Sim, todos os pets.' }] },
        hero: { title: 'Seu refúgio' },
      },
    };
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(o) }] }, finishReason: 'STOP' }] }) });
  });
  await p.goto('file://' + path.resolve(__dirname, '..', 'dist', 'forja.html'));
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('forja:settings', JSON.stringify({ ai: { keys: { gemini: 'AIzaSyFAKEFAKEFAKEFAKEFAKEFAKEFAKE12345' } } })); });
  await p.reload();
  await p.waitForTimeout(400);

  // 1) sem dado real, nada inventado em nenhum nível
  const lv = await p.evaluate(async () => {
    const out = {};
    for (const l of ['basico', 'intermediario', 'avancado', 'personalizado']) {
      const s = await F.gen.generate({ niche: 'Hotel boutique', level: l, name: 'Hotel Sol', city: 'Natal', whatsapp: '(84) 98888-1234', skipImages: true });
      const html = F.render(s, { edit: false, noPreloader: true });
      out[l] = { tipos: s.sections.map((x) => x.type), depo: /class="test"/.test(html), faq: /class="sec faq"/.test(html), stat: /class="stat"/.test(html), equipe: /class="member"/.test(html), horario: /Seg a sex|9h–18h/.test(html), nomes: /Patr[ií]cia Gomes|Fernanda Dias|Thiago Ribeiro|Lucas Ferreira/.test(html) };
    }
    return out;
  });
  for (const [l, r] of Object.entries(lv)) ok(!r.depo && !r.faq && !r.stat && !r.equipe && !r.horario && !r.nomes && !['testimonials', 'faq', 'stats', 'team'].some((t) => r.tipos.includes(t)), `nível ${l}: sem depoimentos, perguntas, números, equipe nem horário inventados`);

  // 2) varredura: nenhum dos 94 nichos recebe isso
  const sweep = await p.evaluate(async () => {
    const bad = [];
    for (const n of F.niches.LIST) for (const level of ['intermediario', 'avancado', 'personalizado']) {
      const s = await F.gen.generate({ niche: n.label, level, name: 'Casa Teste', skipImages: true });
      const t = s.sections.filter((x) => ['testimonials', 'faq', 'stats', 'team'].includes(x.type) && (x.data.items || []).length);
      if (t.length) bad.push(n.label + '/' + level + ': ' + t.map((x) => x.type).join(','));
    }
    return { total: F.niches.LIST.length, bad };
  });
  ok(sweep.bad.length === 0, `varredura em ${sweep.total} nichos × 3 níveis: nenhum conteúdo inventado` + (sweep.bad.length ? ' → ' + sweep.bad.slice(0, 5).join(' | ') : ''));

  // 3) dados reais do Google Maps entram: nota + total, comentários e perguntas só com fatos
  const mp = await p.evaluate(async () => {
    const s = await F.gen.generate({ niche: 'Hotel boutique', level: 'intermediario', name: 'Hotel Sol', city: 'Natal', whatsapp: '(84) 98888-1234', address: 'Rua das Dunas 100, Natal - RN', skipImages: true, systems: ['estadia'] });
    F.maps.apply(s, { isMaps: true, address: 'Rua das Dunas 100, Natal - RN', hours: 'Todos os dias, 24 horas', rating: '4,7', count: '312', reviews: ['Quarto limpo e café da manhã ótimo.', 'Atendimento muito bom, voltarei.', 'Vista linda para o mar.'] });
    const T = (t) => s.sections.find((x) => x.type === t);
    return { stats: T('stats').data.items.map((i) => i.value + (i.suffix || '') + ' ' + i.label), depo: T('testimonials').data.items.map((i) => i.text + '|' + i.name + '|' + (i.image || '')), faq: T('faq').data.items.map((i) => i.q + ' → ' + i.a) };
  });
  ok(mp.stats.length === 2 && /4\.7★ nota no Google/.test(mp.stats[0]) && /312 avaliações no Google/.test(mp.stats[1]), 'Maps: a nota (4,7) e o total (312) viram os números → ' + mp.stats.join(' · '));
  ok(mp.depo.length === 3 && mp.depo.every((x) => /Cliente no Google/.test(x) && x.endsWith('|')), 'Maps: os 3 comentários reais viram depoimentos, sem foto de desconhecido');
  ok(mp.faq.length >= 3 && mp.faq.some((x) => /Rua das Dunas/.test(x)) && mp.faq.some((x) => /24 horas/.test(x)), 'Maps: perguntas feitas só com fatos (endereço, horário, como reservar, contato)');

  // 4) editor: seção vazia aparece com aviso; no site publicado não aparece; com conteúdo real, aparece
  const ed = await p.evaluate(async () => {
    const s = await F.gen.generate({ niche: 'Hotel boutique', level: 'basico', name: 'Hotel Sol', skipImages: true });
    const t = F.gen.newSection(s, 'testimonials');
    s.sections.splice(-2, 0, t);
    const r = { novaVazia: t.data.items.length === 0, editor: /class="empty-note"/.test(F.render(s, { edit: true })), publicado: /class="empty-note"|class="test"/.test(F.render(s, { edit: false, noPreloader: true })) };
    t.data.items = [{ text: 'Adorei a estadia.', name: 'Cliente real', role: 'Hóspede', image: '' }];
    r.comConteudo = /Adorei a estadia/.test(F.render(s, { edit: false, noPreloader: true }));
    F.gen.rewriteTexts(s, 123);
    r.sobrevive = (s.sections.find((x) => x.type === 'testimonials').data.items[0] || {}).name === 'Cliente real';
    return r;
  });
  ok(ed.novaVazia && ed.editor && !ed.publicado, 'seção adicionada nasce vazia: aparece com aviso no editor e NÃO vai para o site publicado');
  ok(ed.comConteudo && ed.sobrevive, 'com depoimento real preenchido ela aparece, e "reescrever textos" não apaga o que é real');

  // 4b) "Adicionar" no editor: o primeiro item já vem com os campos certos; item deixado em branco não vai para o site
  const add = await p.evaluate(async () => {
    const s = await F.gen.generate({ niche: 'Hotel boutique', level: 'basico', name: 'Hotel Sol', skipImages: true });
    const out = {};
    for (const [t, filled, main] of [['testimonials', { text: 'Ótima estadia.', name: 'Ana', role: 'Hóspede', image: '' }, 'text'], ['faq', { q: 'Tem estacionamento?', a: 'Sim.' }, 'q'], ['stats', { value: 12, suffix: '', label: 'anos de mercado' }, 'label'], ['team', { name: 'Ana Souza', role: 'Gerente', image: '' }, 'name']]) {
      const x = F.gen.newSection(s, t);
      x.data.items = [filled, Object.fromEntries(Object.keys(filled).map((k) => [k, typeof filled[k] === 'number' ? 0 : '']))];
      s.sections.splice(-2, 0, x);
    }
    const d = document.createElement('div');
    d.innerHTML = F.render(s, { edit: false, noPreloader: true }).replace(/<script[\s\S]*?<\/script>/g, '');
    return { test: d.querySelectorAll('.test').length, faq: d.querySelectorAll('.faq details').length, stat: d.querySelectorAll('.stat').length, team: d.querySelectorAll('.member').length, lixo: /undefined|\bNovo\b/.test(d.textContent) };
  });
  ok(add.test === 1 && add.faq === 1 && add.stat === 1 && add.team === 1 && !add.lixo, 'item em branco não aparece no site publicado (só o preenchido: depoimento, pergunta, número e pessoa da equipe)');

  // 4c) Google Maps num APP/SISTEMA/BANCO sem a parte Site: não enfia nota e avaliações dentro deles
  const mApp = await p.evaluate(async () => {
    const s = await F.gen.generate({ niche: 'Hotel boutique', level: 'basico', name: 'Hotel Sol', skipImages: true });
    s.meta.parts = { site: false, app: false, sys: false, db: true };
    F.maps.apply(s, { isMaps: true, address: 'Rua das Dunas 100', hours: '24 horas', rating: '4,7', count: '312', reviews: ['Ótimo.', 'Muito bom.', 'Voltarei.'] });
    return s.sections.map((x) => x.type);
  });
  ok(!mApp.includes('stats') && !mApp.includes('testimonials') && !mApp.includes('faq'), 'Maps num banco de dados sem a parte Site: não cria nota, depoimentos nem perguntas dentro dele');

  // 5) escolha explícita: se a pessoa marca "Depoimentos" na lista de seções, a seção existe (vazia, esperando o dado real)
  const ex = await p.evaluate(async () => {
    const s = await F.gen.generate({ niche: 'Hotel boutique', level: 'personalizado', name: 'Hotel Sol', skipImages: true, custom: { sections: ['hero', 'manifesto', 'testimonials', 'faq'], sectionsDefault: false } });
    return { tipos: s.sections.map((x) => x.type), publicado: /class="test"|class="sec faq"/.test(F.render(s, { edit: false, noPreloader: true })) };
  });
  ok(ex.tipos.includes('testimonials') && ex.tipos.includes('faq') && !ex.publicado, 'se a pessoa escolhe as seções, elas existem mas só aparecem no site quando tiverem conteúdo real');

  // 6) a IA não consegue inventar nada, nem quando tenta
  const ai = await p.evaluate(async () => {
    const s = await F.gen.generate({ niche: 'Hotel boutique', level: 'avancado', name: 'Hotel Sol', skipImages: true });
    await F.ai.editSite(s, 'melhore os textos do site');
    const html = F.render(s, { edit: false, noPreloader: true });
    return { tipos: s.sections.map((x) => x.type), inventou: /Maria Inventada|Jo[aã]o Inventado|Melhor hotel da vida|Aceitam pets|de clientes satisfeitos/.test(html), hero: s.sections.find((x) => x.type === 'hero').data.title };
  });
  ok(!ai.inventou && !['testimonials', 'faq', 'stats', 'team'].some((t) => ai.tipos.includes(t)), 'IA que tenta empurrar depoimento, números, equipe e perguntas inventados: nada disso entra (ela só reescreveu o texto da capa: "' + ai.hero + '")');

  // 7) fotos: dois hotéis em sequência não saem com as mesmas fotos
  const ph = await p.evaluate(async () => {
    localStorage.removeItem('forja:photosUsed');
    const ids = (site) => { const out = new Set(); const walk = (o) => { if (typeof o === 'string') { const m = o.match(/photo-([0-9a-z-]+)/); if (m) out.add(m[1]); } else if (o && typeof o === 'object') Object.values(o).forEach(walk); }; walk(site.sections); return out; };
    const capa = (s) => (String(s.sections.find((x) => x.type === 'hero').data.image).match(/photo-([0-9a-z-]+)/) || [])[1];
    const sa = await F.gen.generate({ niche: 'Hotel boutique', level: 'avancado', name: 'Hotel Um', city: 'Natal' });
    const sc = await F.gen.generate({ niche: 'Hotel boutique', level: 'avancado', name: 'Hotel Dois', city: 'Recife' });
    const a = ids(sa), c = ids(sc);
    return { a: a.size, c: c.size, iguais: [...a].filter((x) => c.has(x)).length, capaIgual: capa(sa) === capa(sc) };
  });
  // cada foto com legenda vem SÓ do assunto (suíte = quarto de hotel); o banco curado tem 9 fotos de quarto,
  // então dois hotéis podem dividir algumas fotos de quarto. A capa nunca repete. Com a chave do Pixabay, cada site busca as suas.
  ok(ph.a >= 10 && ph.c >= 10 && !ph.capaIgual && ph.iguais <= 5, `dois hotéis seguidos: ${ph.a} e ${ph.c} fotos, capa diferente, ${ph.iguais} em comum (só fotos de quarto; antes quase todas)`);

  ok(errs.length === 0, 'sem erros no console' + (errs.length ? ': ' + errs.join(' | ') : ''));
  console.log(falhas ? falhas + ' FALHA(S)' : 'Tudo certo.');
  await b.close();
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
