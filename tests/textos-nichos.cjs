// Cada nicho fala do PRÓPRIO negócio: nada de texto de outro ramo herdado do "pai"
// (tatuagem com corte de cabelo e manicure, marcenaria com fundação e vigas, pizzaria sem pizza no cardápio),
// o seletor mostra os serviços do negócio (não "planos" genéricos), a foto segue a legenda e
// o vídeo, as legendas do vídeo e os prompts de IA são do nicho. Varre os 94 nichos × 3 níveis.
const { chromium } = require('playwright');
const path = require('path');
let falhas = 0;
const ok = (c, m) => { if (!c) falhas++; console.log((c ? '✓ ' : '✗ ') + m); };
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const p = await b.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/^https?:\/\//, (r) => r.abort());
  await p.goto('file://' + path.resolve(__dirname, '..', 'dist', 'forja.html'));
  await p.waitForTimeout(500);

  const r = await p.evaluate(async () => {
    const out = { sites: {}, icons: [], holes: [], plans: [], claims: [], n: 0 };
    const textOf = (o, acc) => {
      if (typeof o === 'string') acc.push(o);
      else if (Array.isArray(o)) o.forEach((x) => textOf(x, acc));
      else if (o && typeof o === 'object') Object.keys(o).forEach((k) => k !== 'q' && k !== 'image' && k !== 'video' && textOf(o[k], acc));
      return acc;
    };
    for (const n of F.niches.LIST) {
      for (const level of ['intermediario', 'avancado', 'personalizado']) {
        const s = await F.gen.generate({ niche: n.label, level, name: 'Casa Teste', skipImages: true });
        out.n++;
        const txt = textOf(s.sections.map((x) => x.data), []).join(' \n ');
        if (level === 'personalizado') out.sites[n.label] = { txt, sets: s.meta.imageSets, a: n.a };
        s.sections.forEach((x) => {
          if (x.type === 'services') (x.data.items || []).forEach((it) => !F.icons[it.icon] && out.icons.push(n.label + ': ' + it.icon));
          if (x.type === 'selector' && (x.data.options || []).some((o) => /^Plano (Essencial|Completo|Premium)$/.test(o.title)) && n.a !== 'generic') out.plans.push(n.label);
          if (x.data.label && /\{/.test(x.data.label)) out.holes.push(n.label + ' (menu): ' + x.data.label);
        });
        const hole = txt.match(/\{[A-Za-z_]+\}/);
        if (hole) out.holes.push(n.label + ': ' + hole[0]);
        const claim = txt.match(/cerveja e café por conta|cerveja gelada|videogame enquanto|Aberto das \d|24 ?h(oras)?\b|à exaustão|resultados comprovados|metodologia comprovada|Impacto comprovado|vagas por turma são limitadas|especialistas experientes|em até 48h|Horários disputados|Peças limitadas|mais escolhido|mais vendido|n[ºo°] ?1 |melhor da cidade|(projetos|bartenders|chefs?|profissionais) premiad|mais vendidos?\b|mais pedid|mais procurad|mais desejad|queridinhos|retorno garantido|performance garantida|certificad[ao]s|14 dias grátis|frete grátis|no mesmo dia|para todo o Brasil|O melhor em|Referência em|Qualidade garantida|Equipe experiente|benefícios exclusivos|por tempo limitado/i);
        if (claim) out.claims.push(n.label + ': ' + claim[0]);
      }
    }
    return out;
  });
  ok(r.n >= 280, `gerou ${r.n} sites (${F_LEN(r)} nichos × 3 níveis)`);
  ok(!r.icons.length, 'todo serviço tem um ícone que existe' + (r.icons.length ? ': ' + r.icons.slice(0, 5).join(', ') : ''));
  ok(!r.holes.length, 'nenhum {marcador} sobrando no texto nem no menu' + (r.holes.length ? ': ' + r.holes.slice(0, 5).join(', ') : ''));
  ok(!r.plans.length, 'seletor mostra os serviços do negócio, não "Plano Essencial/Completo/Premium"' + (r.plans.length ? ': ' + r.plans.slice(0, 5).join(', ') : ''));
  ok(!r.claims.length, 'nenhuma frase inventada de "mais vendido/mais escolhido/premiado"' + (r.claims.length ? ': ' + r.claims.slice(0, 5).join(', ') : ''));

  // texto de outro negócio: [nicho, palavras que NÃO podem aparecer, palavra que PRECISA aparecer]
  const REGRAS = [
    ['Estúdio de tatuagem', /manicure|corte de cabelo|escova|coloração|barba/i, /tatuag/i],
    ['Clínica de estética', /corte de cabelo|barba|manicure/i, /pele|facial|tratamento/i],
    ['Marcenaria & planejados', /funda[cç][aã]o|vigas|alvenaria|concreto/i, /planejad|sob medida|móve/i],
    ['Arquitetura & interiores', /vigas|concretagem/i, /projeto/i],
    ['Pizzaria', /sushi|picanha/i, /pizza/i],
    ['Hamburgueria', /sushi|risoto/i, /burger|hambúrguer|smash/i],
    ['Restaurante japonês', /picanha|pizza/i, /sushi|sashimi|temaki/i],
    ['Churrascaria', /sushi|pizza/i, /picanha|rodízio|brasa/i],
    ['Cervejaria artesanal', /coquetel autoral|drink da casa/i, /cerveja|chope/i],
    ['Tênis & streetwear', /vestido de festa/i, /tênis/i],
    ['Joalheria', /tênis de corrida/i, /aliança|anel|joia/i],
    ['Relógios', /tênis de corrida/i, /relógio/i],
    ['Concessionária & seminovos', /troca de óleo|alinhamento/i, /seminov|financiamento/i],
    ['Estética automotiva', /manicure|corte de cabelo|limpeza de pele/i, /polimento|vitrific|lavagem/i],
    ['Autoescola', /matrícula escolar|ensino fundamental/i, /habilita|CNH|direção/i],
    ['Eletricista', /vazamento|desentup/i, /elétric|tomada|quadro/i],
    ['Encanador', /disjuntor|tomada/i, /vazamento|desentup|hidráulic/i],
    ['Psicólogo(a)', /clareamento|exames de sangue/i, /terapia|psicolog/i],
    ['Clínica veterinária', /manicure|clareamento/i, /vacina|consulta|pet|animal/i],
    ['Floricultura', /troca de óleo/i, /flor|buquê/i],
    ['Ótica', /clareamento/i, /óculos|lente/i],
    ['Igreja', /Plano Premium|E entrega resultado/i, /culto|comunidade/i],
    ['Vinícola', /chope/i, /vinho/i],
    ['Café especial', /pizza/i, /café/i],
  ];
  const ruins = [];
  for (const [nicho, proibido, precisa] of REGRAS) {
    const s = r.sites[nicho];
    if (!s) { ruins.push(nicho + ' (não existe)'); continue; }
    const m = s.txt.match(proibido);
    if (m) ruins.push(nicho + ' fala de "' + m[0] + '"');
    if (!precisa.test(s.txt)) ruins.push(nicho + ' não fala de ' + precisa);
  }
  ok(!ruins.length, `${REGRAS.length} nichos falam do próprio negócio` + (ruins.length ? ': ' + ruins.join('; ') : ''));
  // "Kit Degustação" e afins só em comida/bebida
  const kit = Object.keys(r.sites).filter((k) => /Kit Degusta/i.test(r.sites[k].txt) && !['food', 'cafe', 'drinks', 'agro'].includes(r.sites[k].a) && !/bebida|vin|cervej|caf/i.test(k));
  ok(!kit.length, '"Kit Degustação" só aparece em comida e bebida' + (kit.length ? ': ' + kit.join(', ') : ''));

  // foto segue a legenda: palavras que antes enganavam
  const tp = await p.evaluate(() => {
    const t = (cap, sets) => { const x = F.gen.topicOf(cap, sets); return x ? x.sets.join('/') : '-'; };
    return {
      gastro: t('Gastronomia autoral', ['hospitality']),
      estAuto: t('Estética automotiva', ['auto']),
      cozPlan: t('Cozinhas planejadas', ['realestate']),
      cozRest: t('Cozinha da casa', ['food']),
      quartoHotel: t('Quartos', ['hospitality']),
      escape: t('Escape room', ['gaming']),
      obras: t('Obras originais', ['creative']),
      medicao: t('Medição', ['realestate']),
      terapia: t('Terapia individual', ['health']),
      camarao: t('Camarão na moranga', ['food']),
      camaHotel: t('Cama king size', ['hospitality']),
      dental: t('Clareamento dental', ['health']),
      caes: t('Passeios com cães', ['pets']),
      barba: t('Barba', ['barber']),
    };
  });
  ok(tp.gastro === 'food' && tp.estAuto === 'auto' && tp.dental === 'health' && tp.caes === 'pets' && tp.barba === 'barber', 'legenda → assunto certo (gastronomia→comida, estética automotiva→carro, clareamento→saúde, cães→pets, barba→barbearia)');
  ok(tp.cozPlan === 'realestate' && tp.cozRest === 'food' && tp.quartoHotel === 'hospitality', 'cozinha/quarto depende do negócio (marcenaria→ambiente, restaurante→comida, hotel→suíte)');
  ok([tp.escape, tp.obras, tp.medicao, tp.terapia, tp.camarao].every((x) => x === '-') && tp.camaHotel === 'hospitality', 'palavras que enganavam não puxam foto errada (escape room, obras de arte, medição, terapia, camarão≠cama): ' + JSON.stringify(tp));
  // cabelo: salão pega foto de salão e barbearia pega foto de barbearia
  const hair = await p.evaluate(async () => {
    const one = async (niche) => { const s = await F.gen.generate({ niche, level: 'personalizado', name: 'Casa', skipImages: true }); return F.gen.imageSlots(s).filter((x) => x.strict).map((x) => x.sets.join('/')); };
    return { barb: await one('Barbearia'), salao: await one('Salão de beleza') };
  });
  ok(!hair.barb.includes('beauty') && !hair.salao.includes('barber'), 'barbearia não pega foto de salão e salão não pega foto de barbearia');

  // vídeo, legendas do vídeo e prompts de IA do PRÓPRIO nicho
  const vid = await p.evaluate(async () => {
    const qs = [];
    const keep = { has: F.images.hasVideoSource, search: F.images.searchVideos, local: F.images.keepLocal };
    F.images.hasVideoSource = () => true;
    F.images.searchVideos = async (q) => { qs.push(q); return [{ url: 'https://x.test/' + encodeURIComponent(q) + '.mp4', w: 1920, h: 1080, dur: 10 }]; };
    F.images.keepLocal = async (u) => u;
    const s = await F.gen.generate({ niche: 'Pizzaria', level: 'personalizado', name: 'Bella', skipImages: true });
    const h = s.sections.find((x) => x.type === 'hero');
    h.data.videos = []; h.data.video = '';
    await F.gen.autoFilm(s);
    Object.assign(F.images, { hasVideoSource: keep.has, searchVideos: keep.search, keepLocal: keep.local });
    const t = await F.gen.generate({ niche: 'Estúdio de tatuagem', level: 'personalizado', name: 'Tinta', skipImages: true });
    const sc = s.sections.find((x) => x.type === 'scrub') || s.sections.find((x) => x.type === 'hero');
    return { q: qs[0] || '', caps: (sc.data.captions || []).map((c) => c.title).join(' '), scroll: F.gen.scrollPrompt(s), seq: F.gen.seqPrompt(t), seqPizza: F.gen.seqPrompt(s) };
  });
  ok(/pizza/i.test(vid.q), 'vídeo da capa da pizzaria busca pizza (' + vid.q + ')');
  ok(/forno|massa|pizza/i.test(vid.caps), 'legendas do vídeo da pizzaria falam da pizza (' + vid.caps + ')');
  ok(/pizza/i.test(vid.scroll) && /pizza/i.test(vid.seqPizza) && /tattoo/i.test(vid.seq), 'prompts para IA de vídeo/fotos são do nicho (pizza, tatuagem)');

  ok(!errs.length, 'sem erros no console' + (errs.length ? ': ' + errs[0] : ''));
  await b.close();
  console.log(falhas ? `\n${falhas} FALHA(S)` : '\nTudo certo.');
  process.exit(falhas ? 1 : 0);
})();
function F_LEN(r) { return Math.round(r.n / 3); }
