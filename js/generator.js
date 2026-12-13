/* Forja — gerador: transforma (nicho + nível + estilo + dados do negócio) em um modelo de site editável */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;

  const EFFECTS = {
    reveal: { name: 'Animações ao rolar', desc: 'Elementos surgem suavemente conforme a rolagem.' },
    smooth: { name: 'Rolagem suave', desc: 'Rolagem com inércia, macia como nos sites premiados (computador).' },
    imgReveal: { name: 'Imagens que se revelam', desc: 'As fotos abrem como uma cortina quando aparecem na tela.' },
    transitions: { name: 'Transição entre seções', desc: 'Cortina de cinema com o nome do site ao tocar nos links do menu.' },
    splitText: { name: 'Títulos palavra a palavra', desc: 'Títulos se revelam em sequência.' },
    heroZoom: { name: 'Zoom cinematográfico', desc: 'A foto do topo aproxima/afasta com o scroll (ref. hotel Chesney).' },
    parallax: { name: 'Parallax', desc: 'Imagens se movem em velocidades diferentes.' },
    counters: { name: 'Números animados', desc: 'Estatísticas contam de 0 até o valor.' },
    preloader: { name: 'Tela de abertura', desc: 'Contador 0–100 com cortina de entrada.' },
    cursor: { name: 'Cursor personalizado', desc: 'Cursor com anel que reage aos links (desktop).' },
    magnetic: { name: 'Botões magnéticos', desc: 'Botões seguem levemente o mouse.' },
    tilt: { name: 'Cartões 3D', desc: 'Cartões inclinam em 3D ao passar o mouse.' },
    grain: { name: 'Textura de filme', desc: 'Granulado sutil de cinema por cima do site.' },
    colorShift: { name: 'Cores por seção', desc: 'O fundo muda de cor ao rolar (ref. latas CIRO).' },
    particles: { name: 'Fibras de luz', desc: 'Fios/partículas animados no topo (ref. "curious people").' },
    whatsappFloat: { name: 'WhatsApp flutuante', desc: 'Botão fixo para conversar no WhatsApp.' },
  };

  const SECTIONS = {
    hero: { name: 'Capa (hero)', icon: 'star', fixed: true },
    about: { name: 'Sobre', icon: 'user' },
    services: { name: 'Serviços / recursos', icon: 'layers' },
    stats: { name: 'Números', icon: 'chart' },
    story: { name: 'Scroll-telling (cenas com vídeo de fundo)', icon: 'film', adv: true },
    pages: { name: 'Páginas cinematográficas (scroll-telling)', icon: 'film', adv: true },
    manifesto: { name: 'Manifesto (texto que acende no scroll)', icon: 'edit', adv: true },
    scrub: { name: 'Vídeo controlado pelo scroll', icon: 'play', adv: true },
    selector: { name: 'Seletor interativo', icon: 'sliders', adv: true },
    product: { name: 'Produto com anéis HUD', icon: 'target', adv: true },
    marquee: { name: 'Faixa de texto gigante', icon: 'arrow-right', adv: true },
    gallery: { name: 'Galeria', icon: 'image' },
    gallery3d: { name: 'Galeria 3D curva', icon: 'layers', adv: true },
    catalog: { name: 'Cardápio / tabela de preços', icon: 'book' },
    pricing: { name: 'Planos', icon: 'dollar' },
    process: { name: 'Etapas / processo', icon: 'compass' },
    testimonials: { name: 'Depoimentos', icon: 'message' },
    team: { name: 'Equipe', icon: 'users' },
    faq: { name: 'Perguntas frequentes', icon: 'book' },
    choice: { name: 'Caminhos (cartões com botões)', icon: 'compass' },
    video: { name: 'Vídeo (MP4 com play)', icon: 'play' },
    cta: { name: 'Chamada final', icon: 'zap' },
    contact: { name: 'Contato', icon: 'phone', fixed: true },
    booking: { name: 'Sistema: agendamento / reserva', icon: 'calendar', sys: true },
    order: { name: 'Sistema: pedidos online (carrinho)', icon: 'bag', sys: true },
    quote: { name: 'Sistema: pedido de orçamento', icon: 'edit', sys: true },
  };

  // Personalizado: qual referência combina mais com cada tipo de negócio
  //  scroll = vídeo controlado pelo scroll (hotel Chesney, Altana, Amelia, construtora "Built to last",
  //           torre, fones, cabeça que vira fibras); film = vídeos em sequência (hōrai, L'Écrin, Giorgio)
  const RECIPE = {
    construction: { hero: 'scroll', style: 'editorial', q: 'house construction timelapse' },
    realestate: { hero: 'scroll', style: 'luxo', q: 'drone luxury building' },
    hospitality: { hero: 'scroll', style: 'luxo', q: 'hotel room walking' },
    travel: { hero: 'scroll', style: 'cinematico', q: 'drone flight landscape' },
    energy: { hero: 'scroll', style: 'editorial', q: 'solar panels drone' },
    agro: { hero: 'scroll', style: 'organico', q: 'drone farm field' },
    fitness: { hero: 'scroll', style: 'cinematico', q: 'athlete workout slow motion' },
    tech: { hero: 'scroll', style: 'tech', q: 'technology abstract particles' },
    product: { hero: 'scroll', style: 'tech', q: 'product rotating studio' },
    creative: { hero: 'scroll', style: 'minimal', q: 'ink water slow motion' },
    personal: { hero: 'scroll', style: 'minimal', q: 'portrait slow motion' },
    auto: { hero: 'scroll', style: 'cinematico', q: 'car driving road drone' },
    professional: { hero: 'scroll', style: 'corporativo', q: 'city skyline aerial' },
    homeservices: { hero: 'scroll', style: 'corporativo', q: 'house renovation' },
    gaming: { hero: 'scroll', style: 'tech', q: 'neon gaming setup' },
    food: { hero: 'film', style: 'luxo' }, cafe: { hero: 'film', style: 'organico' }, bar: { hero: 'film', style: 'cinematico' },
    beauty: { hero: 'film', style: 'luxo' }, barber: { hero: 'film', style: 'cinematico' }, wellness: { hero: 'film', style: 'organico' },
    health: { hero: 'film', style: 'minimal' }, fashion: { hero: 'film', style: 'editorial' }, retail: { hero: 'film', style: 'editorial' },
    music: { hero: 'film', style: 'cinematico' }, events: { hero: 'film', style: 'luxo' }, pets: { hero: 'film', style: 'vibrante' },
    education: { hero: 'film', style: 'corporativo' }, community: { hero: 'film', style: 'organico' }, generic: { hero: 'film', style: 'cinematico' },
  };
  const recipeOf = (arch) => RECIPE[arch] || RECIPE.generic;

  const LEVELS = {
    basico: {
      name: 'Básico',
      tag: 'Rápido e direto',
      desc: 'Página única, clara e rápida: capa, sobre, serviços e contato.',
      features: ['4 seções essenciais', 'Animações suaves', '100% responsivo', 'Botão de WhatsApp'],
      sections: ['hero', 'about', 'services', 'contact'],
      effects: ['reveal', 'whatsappFloat'],
    },
    intermediario: {
      name: 'Intermediário',
      tag: 'Completo',
      desc: 'Site completo com galeria, preços e muito mais. Depoimentos, perguntas e números aparecem quando você tiver os reais.',
      features: ['7 a 8 seções', 'Parallax e zoom na capa', 'Galeria e cardápio, planos ou etapas', 'Depoimentos e números só os reais'],
      sections: ['hero', 'about', 'services', 'stats', '$extra1', 'gallery', 'testimonials', 'faq', 'cta', 'contact'],
      effects: ['reveal', 'counters', 'parallax', 'heroZoom', 'whatsappFloat', 'splitText', 'imgReveal'],
    },
    avancado: {
      name: 'Avançado',
      tag: 'Bonito e organizado',
      desc: 'Site completo e caprichado: seletor interativo, galeria 3D, faixa de texto gigante e animações elegantes. Sem scroll-telling.',
      features: ['9 a 10 seções organizadas', 'Seletor interativo / HUD 3D', 'Galeria 3D curva', 'Animações elegantes'],
      sections: ['hero', 'marquee', 'about', 'services', '$special', 'stats', 'gallery3d', '$extra1', 'testimonials', 'faq', 'cta', 'contact'],
      effects: ['reveal', 'splitText', 'heroZoom', 'parallax', 'counters', 'magnetic', 'tilt', 'whatsappFloat', 'smooth', 'imgReveal'],
    },
    personalizado: {
      name: 'Personalizado',
      tag: 'Nível Awwwards',
      desc: 'Cinematográfico como nos sites premiados: scroll-telling com vídeo de fundo, cenas que mudam enquanto você rola, vídeo controlado pelo scroll. Você envia suas imagens e vídeos.',
      features: ['5 páginas de scroll-telling (+ quantas quiser)', 'Suas imagens viram “vídeo” ao rolar', 'Plano de fundo fixo com partículas', 'Vídeo controlado pelo scroll'],
      sections: ['hero', 'pages', 'manifesto', 'services', 'scrub', '$special', 'stats', 'gallery', 'marquee', 'testimonials', '$extra1', 'faq', 'cta', 'contact'],
      effects: ['reveal', 'splitText', 'heroZoom', 'parallax', 'counters', 'preloader', 'cursor', 'magnetic', 'tilt', 'grain', 'whatsappFloat', 'smooth', 'imgReveal', 'transitions', '$styleFx'],
    },
  };

  // Só entra o que é REAL: depoimentos, perguntas, números e equipe não são inventados.
  // Eles vêm do Google Maps, do que a pessoa escreveu ou do que ela preenche no editor; sem dado, a seção não aparece.
  const REAL_ONLY = ['testimonials', 'faq', 'stats', 'team'];
  const NAV = { about: 'Sobre', pages: 'Experiência', manifesto: 'Manifesto', scrub: 'Processo', services: 'Serviços', story: 'Experiência', selector: 'Explorar', product: 'Destaque', gallery: 'Galeria', gallery3d: 'Galeria', catalog: 'Preços', pricing: 'Planos', process: 'Como funciona', testimonials: 'Depoimentos', team: 'Equipe', faq: 'Dúvidas', contact: 'Contato' };

  function styleFx(style) {
    return {
      cinematico: ['grain'],
      luxo: ['grain'],
      minimal: [],
      editorial: ['grain'],
      tech: ['particles'],
      vibrante: ['colorShift', 'particles'],
      organico: [],
      corporativo: [],
      artistico: ['particles', 'grain'],
    }[style] || [];
  }

  function resolveSections(level, pack, custom) {
    if (level === 'personalizado' && custom && custom.sections && custom.sections.length) {
      // ordem cinematográfica, não a ordem das caixinhas
      const CANON = ['hero', 'pages', 'manifesto', 'about', 'story', 'services', 'scrub', 'selector', 'product', 'stats', 'gallery', 'gallery3d', 'marquee', 'process', 'catalog', 'pricing', 'testimonials', 'team', 'faq', 'cta', 'contact'];
      const list = custom.sections.filter((v, i, a) => a.indexOf(v) === i);
      if (!list.includes('hero')) list.unshift('hero');
      if (!list.includes('contact')) list.push('contact');
      return list.sort((a, b) => (CANON.indexOf(a) + 1 || 99) - (CANON.indexOf(b) + 1 || 99));
    }
    const L = LEVELS[level] || LEVELS.intermediario;
    const ex = pack.extras || [];
    const extra1 = ex.find((x) => ['catalog', 'pricing', 'process'].includes(x)) || 'process';
    const special = ex.find((x) => ['selector', 'product'].includes(x)) || 'selector';
    const out = [];
    (L.sections || LEVELS.avancado.sections).forEach((s) => {
      if (s === '$extra1') out.push(extra1);
      else if (s === '$special') out.push(special);
      else out.push(s);
    });
    // no avançado/personalizado, se o nicho tem catálogo e processo, inclui os dois
    if (level === 'avancado' || level === 'personalizado') {
      const second = ex.find((x) => ['catalog', 'pricing', 'process'].includes(x) && x !== extra1);
      if (second) out.splice(out.indexOf('testimonials'), 0, second);
      if (ex.includes('product') && ex.includes('selector') && special !== 'selector') out.splice(out.indexOf('stats'), 0, 'selector');
    }
    return out.filter((v, i, a) => a.indexOf(v) === i);
  }

  function resolveEffects(level, style, custom) {
    const fx = {};
    Object.keys(EFFECTS).forEach((k) => (fx[k] = false));
    if (level === 'personalizado' && custom && custom.effects && Object.values(custom.effects).some(Boolean)) {
      Object.keys(custom.effects).forEach((k) => (fx[k] = !!custom.effects[k]));
      return fx;
    }
    const L = LEVELS[level] || LEVELS.intermediario;
    (L.effects || LEVELS.avancado.effects).forEach((k) => {
      if (k === '$styleFx') styleFx(style).forEach((s) => (fx[s] = true));
      else fx[k] = true;
    });
    return fx;
  }

  // conteúdo padrão de uma página do scroll-telling (usa as cenas, os serviços e a chamada do nicho)
  function pageContent(pack, f, i) {
    const st = pack.story || [];
    const sv = (pack.services && pack.services.items) || [];
    let title, text, q;
    if (i < st.length) [title, text, q] = st[i];
    else if (i - st.length < sv.length) {
      const it = sv[i - st.length];
      title = it[1];
      text = it[2];
      q = (pack.q || '') + ' ' + it[1];
    } else if (i === st.length + sv.length) {
      title = pack.cta.title;
      text = pack.cta.text;
      q = pack.q;
    } else {
      title = 'Página ' + (i + 1);
      text = 'Escreva aqui o que esta parte do site deve contar.';
      q = pack.q;
    }
    return { title: f(title), text: f(text), images: [], q: f(q || '') };
  }

  // gera o conteúdo de uma seção a partir do pacote do nicho
  function buildSection(type, pack, ctx, r, opts) {
    const f = (v) => u.fill(v, ctx);
    const lang = ctx.lang || 'pt-BR';
    const g = (k) => F.i18n.g(lang, k);
    const nav = F.i18n.nav(lang, type) || NAV[type];
    const d = {};
    switch (type) {
      case 'hero': {
        Object.assign(d, {
          eyebrow: f((pack.hero.eyebrow && !(opts && opts.exact) ? pack.hero.eyebrow : '{Niche}') + (ctx.city ? ' · {city}' : '')),
          title: f(u.pick(r, pack.hero.titles)),
          subtitle: f(u.pick(r, pack.hero.subs)),
          cta1: pack.hero.cta1,
          cta2: pack.hero.cta2,
          image: '',
          video: '',
          q: pack.q || ctx.q,
          hint: g('scrollHint'),
          captions: ((pack.scrub || SCRUB[pack.archetype]) && lang === 'pt-BR' ? (pack.scrub || SCRUB[pack.archetype]).caps : pack.story.map((x) => [x[0], x[1]])).map((x) => ({ title: f(x[0]), text: f(x[1]) })),
        });
        break;
      }
      case 'pages': {
        const n = Math.max(1, Math.min(30, (opts && opts.pages) || 5));
        Object.assign(d, { label: g('experience'), pages: Array.from({ length: n }, (_, i) => pageContent(pack, f, i)) });
        break;
      }
      case 'manifesto':
        Object.assign(d, { label: g('manifesto'), text: f(pack.about.text) });
        break;
      case 'scrub': {
        const sc = pack.scrub || SCRUB[pack.archetype] || null;
        const caps = sc && lang === 'pt-BR' ? sc.caps : pack.story.map((s) => [s[0], s[1]]);
        Object.assign(d, { label: g('startEnd'), video: '', image: '', q: sc ? sc.q : f(pack.story[1] ? pack.story[1][2] : ctx.q) + ', continuous cinematic sequence', captions: caps.map((c) => ({ title: f(c[0]), text: f(c[1]) })) });
        break;
      }
      case 'about':
        Object.assign(d, { label: g('about'), title: f(pack.about.title), text: f(pack.about.text), highlights: f(pack.about.hl), image: '', q: (pack.q || ctx.q) + ' team people' });
        break;
      case 'services':
        Object.assign(d, { label: pack.services.title, title: f(pack.services.title), subtitle: f(pack.services.sub), items: pack.services.items.map((it) => ({ icon: it[0], title: f(it[1]), text: f(it[2]) })) });
        break;
      case 'stats':
        Object.assign(d, { items: [] });
        break;
      case 'story':
        Object.assign(d, { label: g('experience'), scenes: pack.story.map((s) => ({ title: f(s[0]), text: f(s[1]), image: '', video: '', q: f(s[2]) })) });
        break;
      case 'selector': {
        const s = pack.selector;
        Object.assign(d, { label: g('explore'), title: f(s.title), subtitle: f(s.sub), unit: s.unit, numeric: !!s.numeric, options: s.options.map((o) => ({ label: f(o[0]), title: f(o[1]), text: f(o[2]), image: '', q: f(o[3]) })) });
        break;
      }
      case 'product': {
        const p = pack.product;
        Object.assign(d, { label: g('featured'), title: f(p.title), subtitle: f(p.sub), image: '', q: (pack.q || ctx.q) + ' product', features: p.features.map((x) => ({ title: f(x[0]), text: f(x[1]) })) });
        break;
      }
      case 'marquee':
        Object.assign(d, { words: f(pack.marquee) });
        break;
      case 'gallery':
      case 'gallery3d': {
        const caps = pack.gallery && pack.gallery.items ? pack.gallery.items.map(f) : pack.services.items.map((it) => f(it[1]));
        // uma foto por legenda (a galeria 3D vai até 8): nada de "Suítes" duas vezes na mesma galeria
        const nG = type === 'gallery3d' ? Math.min(8, Math.max(6, caps.length)) : 6;
        Object.assign(d, { label: g('gallery'), title: f((pack.gallery && pack.gallery.title) || g('gallery')), items: u.shuffle(r, caps).slice(0, nG).concat(caps).slice(0, nG).map((c, i) => ({ caption: c, image: '', q: (pack.q || ctx.q) + ' ' + (i % 2 ? 'detail' : 'ambience') })) });
        break;
      }
      case 'catalog': {
        const c = pack.catalog || A().generic.catalog || { title: 'Preços', sub: '', items: [] };
        const items = c.items && c.items.length ? c.items : pack.pricing.plans.map((p) => [p[0], p[3].join(' · '), p[1]]);
        Object.assign(d, { label: f(c.title || g('prices')), title: f(c.title || g('prices')), subtitle: f(c.sub || ''), items: items.map((it) => ({ name: f(it[0]), desc: f(it[1]), price: f(it[2]) })) });
        break;
      }
      case 'pricing':
        Object.assign(d, { label: g('plans'), title: f(pack.pricing.title), subtitle: g('choosePlan'), plans: pack.pricing.plans.map((p) => ({ name: f(p[0]), price: f(p[1]), period: f(p[2]), features: f(p[3]), highlight: !!p[4] })) });
        break;
      case 'process':
        Object.assign(d, { label: g('process'), title: f(pack.process.title), steps: pack.process.steps.map((s) => ({ title: f(s[0]), text: f(s[1]) })) });
        break;
      case 'testimonials': {
        Object.assign(d, { label: g('testimonials'), title: g('testiTitle'), items: [] });
        break;
      }
      case 'team': {
        Object.assign(d, { label: g('team'), title: g('teamTitle'), items: [] });
        break;
      }
      case 'faq':
        Object.assign(d, { label: g('faq'), title: g('faqTitle'), items: [] });
        break;
      case 'cta':
        Object.assign(d, { title: f(pack.cta.title), text: f(pack.cta.text), button: f(pack.cta.button), image: '', video: '', q: pack.q || ctx.q });
        break;
      case 'choice':
        Object.assign(d, { label: 'Comece por aqui', title: 'Como podemos ajudar?', subtitle: '', items: [{ title: 'Fale com a gente', text: 'Tire suas dúvidas com a nossa equipe.', button: 'Falar agora', target: '' }, { title: 'Conheça', text: 'Veja tudo o que oferecemos.', button: 'Ver mais', target: '' }] });
        break;
      case 'contact':
        const pc = lang === 'pt-BR' && pack.contact;
        Object.assign(d, { label: g('contact'), title: pc ? f(pc.title) : g('ctTitle'), text: pc ? f(pc.text) : g('ctText'), hours: '' });
        break;
    }
    if (nav) d.nav = nav;
    return { id: u.uid('s'), type, hidden: false, data: d };
  }
  const A = () => F.niches.ARCH;

  // vídeo controlado pelo scroll: legendas e o que pedir para a IA gerar, por tipo de negócio
  const SCRUB = {
    construction: { q: 'time-lapse of a modern house being built, from empty land to foundation, structure and the finished house at dusk, fixed camera', caps: [['O terreno.', 'Todo grande projeto começa no chão.'], ['A estrutura.', 'Precisão de engenharia em cada viga.'], ['A entrega.', 'Pronto para viver por gerações.']] },
    realestate: { q: 'drone shot slowly rising along a luxury glass residential tower at sunset, ending looking into a penthouse living room', caps: [['A chegada.', 'Uma fachada que impressiona.'], ['O alto.', 'Cada andar, uma nova vista.'], ['O lar.', 'Viva acima do comum.']] },
    hospitality: { q: 'camera slowly moving through a door that opens into a luxury hotel suite with a panoramic sunset view', caps: [['A porta se abre.', 'O mundo fica lá fora.'], ['O quarto.', 'Luz, silêncio e vista.'], ['A pausa.', 'Fique o quanto quiser.']] },
    food: { q: 'top-down slow motion of a chef preparing and plating a gourmet dish, from raw ingredients to the final plate', caps: [['O ingrediente.', 'Fresco, escolhido a dedo.'], ['O preparo.', 'Fogo, técnica e tempo.'], ['O prato.', 'Pronto para virar memória.']] },
    cafe: { q: 'macro slow motion of coffee beans roasting, espresso extraction and latte art being poured', caps: [['O grão.', 'Torra no ponto certo.'], ['A extração.', 'Cada gota no tempo certo.'], ['A xícara.', 'Seu momento do dia.']] },
    bar: { q: 'slow motion cocktail being shaken, poured over ice and garnished in a dark moody bar', caps: [['O gelo.', 'O som que abre a noite.'], ['A mistura.', 'Precisão de bartender.'], ['O brinde.', 'A noite começa aqui.']] },
    fitness: { q: 'athlete performing a heavy lift in slow motion in a dark gym, chalk dust in the air, camera slowly orbiting', caps: [['O primeiro passo.', 'Todo atleta começou aqui.'], ['O esforço.', 'Cada repetição conta.'], ['A conquista.', 'Mais forte a cada treino.']] },
    wellness: { q: 'woman doing a slow flowing yoga sequence at sunrise in a calm studio, camera gliding', caps: [['Respire.', 'Pare um instante.'], ['Mova-se.', 'Com presença.'], ['Sinta.', 'A leveza que fica.']] },
    beauty: { q: 'slow motion beauty close-up, hair flowing and glowing skin, soft studio light', caps: [['O cuidado.', 'Técnica e carinho.'], ['A transformação.', 'Detalhe por detalhe.'], ['O brilho.', 'Sua melhor versão.']] },
    barber: { q: 'close-up slow motion of a barber fading a haircut and shaving with a straight razor, warm moody light', caps: [['A navalha.', 'Precisão de mestre.'], ['O acabamento.', 'Cada linha no lugar.'], ['O estilo.', 'Pronto para o mundo.']] },
    health: { q: 'calm modern clinic, doctor listening to a patient, then a close-up of medical technology, soft daylight', caps: [['A escuta.', 'Tudo começa em você.'], ['A ciência.', 'Diagnóstico preciso.'], ['O cuidado.', 'Saúde de verdade.']] },
    tech: { q: 'abstract glowing particles assembling into a sleek device in a dark space, camera orbiting', caps: [['O sinal.', 'Tudo se conecta.'], ['O núcleo.', 'Engenharia em ação.'], ['A escala.', 'O futuro rodando.']] },
    product: { q: 'product slowly rotating 360 degrees on a dark background, then separating into its components and reassembling', caps: [['A forma.', 'Design em cada curva.'], ['O interior.', 'Engenharia que você sente.'], ['A experiência.', 'Feito para ser lembrado.']] },
    fashion: { q: 'slow motion fashion editorial, fabric flowing in the wind as a model walks toward the camera', caps: [['O tecido.', 'Escolhido à mão.'], ['O corte.', 'Precisão de ateliê.'], ['O olhar.', 'Estilo não se explica.']] },
    creative: { q: 'portrait of a person slowly turning their head while hair and skin dissolve into thousands of glowing fiber optic strands, off-white background', caps: [['A ideia.', 'Tudo começa com curiosidade.'], ['A conexão.', 'Ideias viram fios de luz.'], ['O impacto.', 'E o mundo percebe.']] },
    personal: { q: 'portrait of a person slowly turning their head while hair and skin dissolve into thousands of glowing fiber optic strands, off-white background', caps: [['Prazer.', 'Esta é a minha história.'], ['O caminho.', 'Cada passo me trouxe aqui.'], ['Agora.', 'Vamos fazer acontecer.']] },
    music: { q: 'concert stage lights switching on in slow motion as the crowd raises their hands', caps: [['O silêncio.', 'Antes do primeiro acorde.'], ['O som.', 'A energia sobe.'], ['O show.', 'Todo mundo canta junto.']] },
    travel: { q: 'drone flight over a breathtaking landscape of mountains and sea at golden hour', caps: [['A partida.', 'A melhor parte começa no embarque.'], ['O destino.', 'Paisagens que ficam na alma.'], ['A memória.', 'Você volta diferente.']] },
    events: { q: 'wedding reception venue lighting up at dusk, slow camera glide through tables and warm string lights', caps: [['O preparo.', 'Cada detalhe no lugar.'], ['O momento.', 'O sim que muda tudo.'], ['A festa.', 'Para lembrar para sempre.']] },
    auto: { q: 'sports car in a dark studio as a beam of light sweeps across its body, camera orbiting slowly', caps: [['A forma.', 'Linhas que impressionam.'], ['O motor.', 'Potência sob controle.'], ['A estrada.', 'Feito para ir longe.']] },
    pets: { q: 'slow motion happy dog running toward the camera in golden light', caps: [['O encontro.', 'Amor à primeira vista.'], ['O cuidado.', 'Banho, carinho e atenção.'], ['A alegria.', 'Rabinho abanando.']] },
    agro: { q: 'drone shot over farm fields at sunrise, then a close-up of hands harvesting', caps: [['A terra.', 'Antes do sol nascer.'], ['O cultivo.', 'Paciência e cuidado.'], ['A colheita.', 'Da terra para a mesa.']] },
    energy: { q: 'time-lapse of the sun rising over solar panels on the roof of a modern house', caps: [['O sol.', 'Energia infinita.'], ['O painel.', 'Tecnologia que captura.'], ['A casa.', 'Conta leve, futuro limpo.']] },
    gaming: { q: 'neon gaming setup lighting up in a dark room, slow dolly in, RGB reflections', caps: [['Start.', 'A tela acende.'], ['O jogo.', 'Reflexo e estratégia.'], ['A vitória.', 'Level up.']] },
  };

  const TONE = {
    cinematico: 'cool blue night tones, moody and high contrast',
    luxo: 'warm golden light, luxurious and elegant',
    minimal: 'soft lavender daylight, clean and minimal',
    editorial: 'natural daylight, architectural, documentary feel',
    tech: 'dark background with electric blue rim light, futuristic',
    vibrante: 'bold saturated colors, punchy studio lighting, energetic',
    organico: 'soft natural light, earthy tones, cozy',
    corporativo: 'bright clean light, professional',
    artistico: 'off-white backdrop, artistic and surreal',
  };

  // todas as vagas de mídia do site, com o prompt sugerido para gerar na IA
  function mediaSlots(site) {
    const tone = TONE[site.theme.style] || TONE.cinematico;
    const niche = site.meta.q || site.meta.nicheLabel;
    const vid = (subj, scrub) =>
      scrub
        ? `Cinematic 8–10 second video: ${subj}. One continuous shot with no cuts and a steady progression from start to end (the website plays it forward and backward with the scroll). ${tone}. Smooth camera, film grain, 4K, 16:9, no text, no logos.`
        : `Cinematic 6–8 second video for a website background: ${subj}. ${tone}. Slow, smooth camera movement, shallow depth of field, film grain, 4K, 16:9, seamless loop, no text, no logos.`;
    const img = (subj) => `Cinematic photograph: ${subj}. ${tone}. Shallow depth of field, ultra detailed, 16:9, no text, no logos.`;
    const out = [];
    site.sections.forEach((s) => {
      if (s.hidden) return;
      const d = s.data;
      const subj = (q) => (q && !/^\s*$/.test(q) ? q : niche);
      if (s.type === 'hero') out.push({ sid: s.id, label: 'Capa · fundo', imgPath: 'image', vidPath: 'video', img: d.image, vid: d.video, vprompt: vid(subj(d.q) + ', wide establishing shot'), iprompt: img(subj(d.q)) });
      if (s.type === 'story') (d.scenes || []).forEach((sc, i) => out.push({ sid: s.id, label: `Scroll-telling · cena ${i + 1}: ${sc.title}`, imgPath: `scenes.${i}.image`, vidPath: `scenes.${i}.video`, img: sc.image, vid: sc.video, vprompt: vid(subj(sc.q)), iprompt: img(subj(sc.q)) }));
      if (s.type === 'scrub') out.push({ sid: s.id, label: 'Vídeo controlado pelo scroll', imgPath: 'image', vidPath: 'video', img: d.image, vid: d.video, vprompt: vid(subj(d.q), true), iprompt: img(subj(d.q)) });
      if (s.type === 'video') out.push({ sid: s.id, label: 'Vídeo (MP4 com play)', imgPath: 'image', vidPath: 'video', img: d.image, vid: d.video, vprompt: vid(subj(d.q)), iprompt: img(subj(d.q)) });
      if (s.type === 'cta') out.push({ sid: s.id, label: 'Chamada final · fundo', imgPath: 'image', vidPath: 'video', img: d.image, vid: d.video, vprompt: vid(subj(d.q)), iprompt: img(subj(d.q)) });
      if (s.type === 'about' || s.type === 'product') out.push({ sid: s.id, label: (s.type === 'about' ? 'Sobre' : 'Produto') + ' · imagem', imgPath: 'image', img: d.image, iprompt: img(subj(d.q)) });
      if (s.type === 'selector') (d.options || []).forEach((o, i) => out.push({ sid: s.id, label: `Seletor · ${o.label}`, imgPath: `options.${i}.image`, img: o.image, iprompt: img(subj(o.q)) }));
      if (s.type === 'gallery' || s.type === 'gallery3d') (d.items || []).forEach((it, i) => out.push({ sid: s.id, label: `Galeria · ${it.caption || i + 1}`, imgPath: `items.${i}.image`, img: it.image, iprompt: img(subj(it.q) + (it.caption ? ', ' + it.caption : '')) }));
    });
    return out;
  }

  // preenche os lugares de vídeo vazios com vídeos reais da internet
  async function autoVideos(site, onStep) {
    if (!F.images.hasVideoSource()) return 0;
    const slots = mediaSlots(site).filter((s) => s.vidPath && !s.vid);
    const used = new Set();
    let n = 0;
    for (const sl of slots.slice(0, 10)) {
      const sec = site.sections.find((x) => x.id === sl.sid);
      if (!sec) continue;
      const q = u.getPath(sec.data, sl.imgPath.replace(/image$/, 'q')) || site.meta.q || site.meta.nicheLabel;
      const short = String(q).split(/[,.;]/)[0].split(/\s+/).slice(0, 5).join(' ');
      onStep && onStep(sl.label);
      let list = site.meta.videoQ ? await F.images.searchVideos(site.meta.videoQ, 12, 'pt') : [];
      if (!list.some((v) => !used.has(v.url))) list = await F.images.searchVideos(short, 8);
      const pick = list.find((v) => !used.has(v.url));
      if (pick) {
        used.add(pick.url);
        onStep && onStep('baixando ' + sl.label);
        u.setPath(sec.data, sl.vidPath, await F.images.keepLocal(pick.url));
        n++;
      }
    }
    return n;
  }
  // cenas para a capa cinema (3 vídeos diferentes, como um filme curto)
  const FILMQ = {
    food: ['chef cooking kitchen fire', 'gourmet food plating', 'restaurant dinner table'], cafe: ['barista coffee latte art', 'coffee beans roasting', 'cozy cafe interior'], bar: ['bartender cocktail', 'bar night drinks', 'whiskey glass ice'],
    hospitality: ['luxury hotel room', 'resort swimming pool', 'hotel lobby'], barber: ['barber haircut', 'barber shaving razor', 'barbershop interior'], beauty: ['hair salon styling', 'makeup artist', 'skincare spa'],
    health: ['doctor clinic patient', 'medical laboratory', 'healthy lifestyle'], fitness: ['gym workout', 'weightlifting athlete', 'running training'], wellness: ['yoga meditation', 'spa massage', 'calm nature water'],
    realestate: ['luxury house interior', 'modern architecture house', 'city skyline aerial'], construction: ['construction site building', 'architect blueprint', 'modern house exterior'], professional: ['business meeting office', 'office teamwork', 'city skyline night'],
    tech: ['technology abstract', 'programmer coding', 'data center'], product: ['product studio light', 'design detail', 'hands unboxing'], fashion: ['fashion model walking', 'clothing store', 'fabric textile'],
    creative: ['artist painting', 'photographer camera', 'design studio'], music: ['concert crowd lights', 'musician guitar', 'dj party'], education: ['students classroom', 'university campus', 'books library'],
    events: ['wedding celebration', 'party lights', 'event decoration'], travel: ['beach aerial', 'mountains travel', 'tropical island'], auto: ['car driving road', 'sports car', 'car wash detailing'],
    pets: ['dog running', 'cute cat', 'dog grooming'], community: ['volunteers helping', 'people together', 'hands together'], retail: ['shopping store', 'boutique shop', 'shopping bags'],
    homeservices: ['electrician working', 'plumber repair', 'house cleaning'], agro: ['farm field aerial', 'harvest farm', 'tractor field'], energy: ['solar panels', 'wind turbines', 'sunrise landscape'],
    personal: ['portrait person', 'city walking', 'laptop work'], gaming: ['gaming setup neon', 'esports gamer', 'video game controller'],
  };
  // o nicho do site (para usar o vídeo, as legendas e os prompts PRÓPRIOS dele)
  const nx = (site) => {
    const m = site.meta || {};
    return F.niches.LIST.find((n) => n.label === (m.nicheKey || m.nicheLabel)) || {};
  };
  async function autoFilm(site, onStep, used) {
    if (!F.images.hasVideoSource()) return 0;
    const hero = site.sections.find((s) => s.type === 'hero');
    if (!hero || (hero.data.videos || []).length || hero.data.video) return 0;
    const first = String(site.meta.q || site.meta.nicheLabel).split(/[,.;]/)[0].split(/\s+/).slice(0, 4).join(' ');
    const own = nx(site).vq;
    const qs = (own ? [].concat(own) : [first].concat(FILMQ[site.meta.archetype] || [first + ' people', first + ' detail'])).slice(0, 4);
    used = used || new Set();
    const refs = [];
    if (site.meta.videoQ) qs.unshift('pt:' + site.meta.videoQ, 'pt:' + site.meta.videoQ);
    for (const q of qs) {
      if (refs.length >= 3) break;
      onStep && onStep('vídeo da capa ' + (refs.length + 1) + ' de 3');
      const list = /^pt:/.test(q) ? await F.images.searchVideos(q.slice(3), 12, 'pt') : await F.images.searchVideos(q, 8);
      const pick = list.find((v) => !used.has(v.url));
      if (!pick) continue;
      used.add(pick.url);
      try {
        refs.push(await F.images.keepLocal(refs.length === 0 && pick.hd ? pick.hd : pick.url));
      } catch (e) {
        console.warn(e);
      }
    }
    if (!refs.length) return 0;
    hero.data.videos = refs;
    hero.data.video = refs[0];
    hero.variant = 'film';
    return refs.length;
  }
  async function autoScroll(site, onStep) {
    const hero = site.sections.find((s) => s.type === 'hero');
    if (!hero || hero.variant !== 'scroll' || hero.data.seq || !F.images.hasVideoSource()) return false;
    const rc = recipeOf(site.meta.archetype);
    const own = nx(site).vq;
    const qs = (own ? [].concat(own) : [rc.q, (FILMQ[site.meta.archetype] || [])[0]]).concat(String(site.meta.q || site.meta.nicheLabel).split(/\s+/).slice(0, 3).join(' ')).filter(Boolean);
    let pick = null;
    if (site.meta.videoQ) qs.unshift('pt:' + site.meta.videoQ);
    for (const q of qs) {
      onStep && onStep('vídeo do scroll');
      const list = /^pt:/.test(q) ? await F.images.searchVideos(q.slice(3), 12, 'pt') : await F.images.searchVideos(q, 10);
      pick = list.find((v) => v.w >= v.h && v.dur >= 6 && v.dur <= 40) || list[0];
      if (pick) break;
    }
    if (!pick) return false;
    onStep && onStep('baixando o vídeo do scroll');
    const ref = await F.images.keepLocal(pick.hd || pick.url);
    try {
      await F.seq.attach(site, hero, ref, (x) => onStep && onStep('preparando o vídeo do scroll ' + Math.round(x * 100) + '%'));
    } catch (err) {
      // não deu para transformar em quadros (comum no celular): o site toca o PRÓPRIO vídeo acompanhando a rolagem
      console.warn('[Forja] vídeo do scroll sem quadros, usando o vídeo direto:', err && err.message);
      hero.data.video = ref;
      hero.data.seq = null;
    }
    return true;
  }
  // pedido para a sua IA de vídeo (Kling, Veo, Higgsfield…): um plano contínuo que vira o scroll
  function scrollPrompt(site) {
    const sc = nx(site).scrub || SCRUB[site.meta.archetype];
    const tone = TONE[site.theme.style] || TONE.cinematico;
    const subj = sc ? sc.q : (site.meta.q || site.meta.nicheLabel) + ', slow continuous camera move forward through the space';
    return `Cinematic 8–10 second video: ${subj}. One single continuous shot, no cuts, steady forward progression from the first to the last frame (a website plays it with the scroll). ${tone}. Smooth stabilized camera, realistic, 4K, 16:9, no text, no logos.`;
  }
  const SEQP = {
    construction: ['an empty plot of land at golden hour', 'the same plot with the concrete structure and scaffolding of a modern house under construction', 'the same view with the finished modern house, warm lights on at dusk'],
    realestate: ['a luxury residential tower seen from far away at sunset', 'a closer view of the same tower facade with glass balconies', 'inside the penthouse living room looking at the city view'],
    hospitality: ['a closed wooden door of a luxury hotel suite in a warm corridor', 'the same door half open revealing a bright suite', 'inside the suite facing a panoramic sea view at sunset'],
    travel: ['a winding road through mountains at sunrise', 'the same landscape closer, a lake appears', 'a breathtaking viewpoint over the lake and mountains'],
    fitness: ['a dark gym, an athlete chalking their hands', 'the athlete lifting a heavy barbell, chalk dust in the air', 'the athlete standing strong after the lift, dramatic rim light'],
    food: ['fresh raw ingredients on a dark wooden table', 'a chef cooking the same ingredients with flames', 'the final gourmet plate on the same table'],
    beauty: ['a client sitting in a beauty salon chair, natural look', 'the stylist working on the hair', 'the finished glamorous look, soft studio light'],
    barber: ['a client in a vintage barber chair, messy hair', 'the barber fading the haircut with clippers', 'the finished sharp haircut, warm moody light'],
    tech: ['a sleek device floating in a dark space', 'the same device opening into glowing components', 'the device fully assembled with blue rim light'],
    product: ['the product on a dark pedestal', 'the product rotating, components separating', 'the product reassembled under a spotlight'],
    auto: ['a car covered in the dark studio', 'the cover sliding off the car', 'the car fully revealed with dramatic light'],
    energy: ['a house roof without panels at sunrise', 'workers installing solar panels on the same roof', 'the same house fully covered with solar panels at sunset'],
  };
  function seqPrompt(site) {
    const steps = nx(site).seqp || SEQP[site.meta.archetype] || [`${site.meta.q || site.meta.nicheLabel}, wide establishing shot`, `${site.meta.q || site.meta.nicheLabel}, closer view of the same scene`, `${site.meta.q || site.meta.nicheLabel}, the final result in the same scene`];
    const tone = TONE[site.theme.style] || TONE.cinematico;
    return `Create 3 photos with the EXACT same camera position, lens and framing (only the scene changes), photorealistic, 16:9, ${tone}, no text, no logos: (1) ${steps[0]}; (2) ${steps[1]}; (3) ${steps[2]}.`;
  }
  // plano de fundo em vídeo real (Pixabay/Pexels) quando o usuário não mandou nada
  async function autoBackdrop(site, onStep) {
    if (!F.images.hasVideoSource()) return false;
    const bd = site.backdrop || {};
    if (bd.on && ((bd.images || []).length || bd.video)) return false;
    const q = String(site.meta.q || site.meta.nicheLabel).split(/[,.;]/)[0].split(/\s+/).slice(0, 4).join(' ');
    onStep && onStep('vídeo do plano de fundo');
    const list = await F.images.searchVideos(q, 8);
    const hero = site.sections.find((s) => s.type === 'hero');
    const taken = new Set(((hero && hero.data.videos) || []).map(String));
    const pick = list.find((v) => !taken.has(v.url)) || list[0];
    if (!pick) return false;
    site.backdrop = { on: true, mode: 'video', particles: true, images: [], video: await F.images.keepLocal(pick.url) };
    return true;
  }

  // troca as imagens que não foram enviadas por imagens criadas por IA (pelo prompt de cada lugar)
  function aiImages(site, seed) {
    let n = 0;
    mediaSlots(site).forEach((sl) => {
      if (sl.img && /^data:/.test(sl.img)) return; // imagem enviada pelo usuário: mantém
      const sec = site.sections.find((x) => x.id === sl.sid);
      if (!sec) return;
      u.setPath(sec.data, sl.imgPath, F.images.pollinations(sl.iprompt, (seed || 1) + ':' + sl.sid + sl.imgPath, 1600, 900));
      n++;
    });
    return n;
  }

  // assunto da legenda → foto do assunto certo ("Gastronomia autoral" pega foto de prato, não de mapa de viagem)
  // ordem importa: o primeiro que casar decide (os mais específicos vêm antes)
  const TOPICS = [
    // cômodos e móveis: só em nichos de casa/obra (num hotel "quartos" são suítes; num restaurante, "cozinha" é comida)
    [/cozinha|banheiro|closet|planejad|marcenar|\bmoveis\b|armario|dormitorio|quartos?\b|sala de estar/, ['realestate'], 'modern home interior', ['realestate', 'construction']],
    [/\bpets?\b|cachorr|\bcaes\b|\bcao\b|\bgatos?\b|veterin|\btosa\b|\bracao\b/, ['pets'], 'pets dog cat'],
    [/automotiv|lava.?jato|polimento|funilaria|vitrific|\bpneus?\b/, ['auto'], 'car detailing polishing'],
    [/gastronom|restaurante|cozinha|jantar|almoco|cafe da manha|cardapio|pratos?\b|\bchef|culinar|dining|cuisine|comida|cocina/, ['food'], 'gourmet restaurant dish plating'],
    [/\bcafes?\b|cafeteria|barista|coffee|confeitaria|\bdoces?\b|\bbolos?\b|padaria/, ['coffee'], 'coffee shop latte pastry'],
    [/\bbar\b|bebidas?|drinks?|coquet|cocktail|vinhos?|\bwine|cerveja|beer|adega/, ['drinks'], 'cocktail bar drinks night'],
    [/\bspa\b|massag|sauna|relax|bem-estar|wellness|yoga|medita|pilates|massoterap|aromaterap|ofuro/, ['yoga'], 'spa wellness massage relaxation'],
    [/academia|treino|muscula|fitness|crossfit|\bgym/, ['fitness'], 'gym workout training'],
    [/praia|\bmar\b|natureza|trilha|montanha|cachoeira|\blagos?\b|passeios?|roteiros?|experiencias? loca|aventura|\bbeach|nature|paisage/, ['nature'], 'scenic nature landscape'],
    [/suites?\b|quartos?\b|acomoda|\bcamas?\b|hospedagem|chale|\bvilla|(?<!escape )\brooms?\b|\bsuite/, ['hospitality'], 'luxury hotel suite bedroom'],
    [/piscina|\bpool/, ['hospitality'], 'resort swimming pool'],
    [/transfer|estacionamento|\bcarros?\b|veiculo|parking|motorista|garagem/, ['auto'], 'car driver parking'],
    [/wi.?fi|internet|coworking|escritorio|business|trabalho remoto/, ['office'], 'modern workspace laptop'],
    [/eventos?\b|casamento|festas?\b|celebra|wedding|party/, ['events'], 'elegant event celebration'],
    [/flores|florist|buque/, ['flowers'], 'flower arrangement'],
    [/dentist|odonto|dental|\bdentes?\b|clareamento|ortodont|implante|fisioterap|clinica|medic(?!ao|oes)|exames?\b/, ['health'], 'modern clinic healthcare'],
    [/barba|barbear|barbeiro|navalha/, ['barber'], 'barber shop beard haircut'],
    // cabelo serve a salão e barbearia: fica com o grupo do próprio nicho
    [/cabelo|manicure|maquiagem|estetica|beleza|salao de beleza/, ['beauty', 'barber'], 'beauty salon hair'],
    [/escola|\bcursos?\b|alunos?\b|ensino|matricula|educa/, ['education'], 'students classroom learning'],
    [/\bobras? (civis|residenc|comerc)|constru|reforma|engenharia|arquitet/, ['construction'], 'architecture construction'],
    [/musica|\bshows?\b|\bbanda|\bdj\b|palco/, ['music'], 'live music concert'],
    [/\bmoda\b|roupas?|vestidos?|colecao|\blooks?\b/, ['fashion'], 'fashion clothing boutique'],
  ];
  const nrm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function topicOf(text, own) {
    const t = nrm(text);
    if (!t.trim()) return null;
    for (const [re, sets, q, gate] of TOPICS) {
      if (gate && !(own || []).some((x) => gate.includes(x))) continue;
      if (re.test(t)) return { sets, q };
    }
    return null;
  }

  // lista de "vagas" de imagem do site
  function imageSlots(site, pack) {
    const sets = pack ? pack.images : site.meta.imageSets || ['abstract'];
    const slots = [];
    site.sections.forEach((s) => {
      const d = s.data;
      const add = (path, q, extra) => slots.push(Object.assign({ key: s.id + '|' + path, query: q || site.meta.q || site.meta.nicheLabel, sets }, extra || {}));
      // seção de vídeo: a capa (poster) é o próprio vídeo, sem foto de banco
      if ('image' in d && !(s.type === 'video' && d.video)) add('image', d.q);
      ['scenes', 'options', 'items'].forEach((arr) => {
        if (Array.isArray(d[arr]))
          d[arr].forEach((it, i) => {
            if (!it || typeof it !== 'object' || !('image' in it) || s.type === 'testimonials' || s.type === 'team') return;
            // a legenda manda no assunto da foto
            // foto com legenda: SÓ do grupo do assunto (ou do próprio nicho), sem emprestar fotos de vizinhos
            const cap = arr !== 'scenes' ? it.caption || it.title || it.label || it.name : '';
            const tp = cap ? topicOf(cap, sets) : null;
            // assunto com mais de um grupo (ex.: cabelo → salão ou barbearia): prefere o grupo do próprio nicho
            const own = tp ? tp.sets.filter((x) => sets.includes(x)) : [];
            add(arr + '.' + i + '.image', tp ? tp.q : it.q, cap ? { sets: tp ? (own.length ? own : [tp.sets[0]]) : sets, strict: true } : null);
          });
      });
      if (Array.isArray(d.pages)) d.pages.forEach((pg, i) => pg && Array.isArray(pg.images) && !pg.images.length && add('pages.' + i + '.images.0', pg.q));
    });
    return slots;
  }

  // troca links do Pixabay por cópias guardadas no projeto (regra do Pixabay)
  async function localizeImages(site) {
    const jobs = [];
    const walk = (obj) => {
      if (!obj || typeof obj !== 'object') return;
      Object.keys(obj).forEach((k) => {
        const v = obj[k];
        if (typeof v === 'string' && F.images.isPixabay(v)) jobs.push([obj, k, v]);
        else if (v && typeof v === 'object') walk(v);
      });
    };
    walk(site.sections);
    for (const [o, k, v] of jobs) o[k] = await F.images.keepLocal(v);
    return jobs.length;
  }

  async function fillImages(site, opts) {
    const pack = opts && opts.pack;
    const slots = imageSlots(site, pack).filter((sl) => (opts && opts.force) || !u.getPath(site.sections.find((s) => s.id === sl.key.split('|')[0]).data, sl.key.split('|')[1]));
    // o usuário mandou as fotos dele: o site usa SÓ essas (sem banco de fotos); rostos dos depoimentos ficam com as iniciais
    const own = (site.meta && site.meta.ownRefs) || [];
    if (own.length) {
      let i = Math.abs(((opts && opts.seed) || 0) | 0) % own.length;
      slots.forEach((sl) => {
        if ((sl.sets || []).includes('portraits')) return;
        const [sid, path] = sl.key.split('|');
        const sec = site.sections.find((s) => s.id === sid);
        if (sec) u.setPath(sec.data, path, own[i++ % own.length]);
      });
      return site;
    }
    const map = await F.images.resolve(slots, { seed: (opts && opts.seed) || site.seed, tone: site.meta.tone });
    Object.keys(map).forEach((k) => {
      const [sid, path] = k.split('|');
      const sec = site.sections.find((s) => s.id === sid);
      if (sec) u.setPath(sec.data, path, map[k]);
    });
    if (Object.values(map).some((v) => F.images.isPixabay(v))) await localizeImages(site);
    return site;
  }

  // ---------- briefing longo: usa SÓ o que a pessoa escreveu (séries, turnos, espaços, formulários) ----------
  const ORDER = ['hero', 'pages', 'manifesto', 'about', 'story', 'services', 'scrub', 'selector', 'product', 'stats', 'gallery', 'gallery3d', 'marquee', 'process', 'catalog', 'pricing', 'testimonials', 'team', 'faq', 'choice', 'cta', 'contact'];
  function applyBrief(site, B, pack, ctx, r) {
    const name = site.meta.name;
    const S = (t) => site.sections.find((s) => s.type === t);
    const del = (t) => (site.sections = site.sections.filter((s) => s.type !== t));
    const put = (sec) => {
      const my = ORDER.indexOf(sec.type);
      let at = site.sections.findIndex((x, i) => i > 0 && ORDER.indexOf(x.type) > my);
      if (at < 0) at = site.sections.length - 1;
      site.sections.splice(at, 0, sec);
      return sec;
    };
    const join = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : a[0] || '');
    const fem = /^(escola|faculdade|creche|universidade|academia|cl[ií]nica|igreja|loja|casa|pizzaria|padaria|hamburgueria|cafeteria|barbearia|ag[eê]ncia|construtora|imobili[aá]ria|oficina|farm[aá]cia|pousada|confeitaria|doceria|livraria|lanchonete|cantina|tratoria|trattoria|boutique|marca|empresa)\b/i.test(name);
    const de = fem ? 'da' : 'do';
    const edu = site.meta.archetype === 'education' || B.grades.length > 0;
    const turnos = (B.turnos || []).filter((x) => !(B.noNight && /noturno/i.test(x)));
    const turnTxt = turnos.length ? `Turnos ${join(turnos.map((x) => x.toLowerCase()))}${B.noNight ? ' · não há turno noturno' : ''}` : '';
    const dis = (B.disciplines || []).concat(B.moreDisciplines ? ['demais disciplinas curriculares'] : []);
    const disTxt = dis.length ? `Disciplinas: ${join(dis)}.` : '';
    // capa
    const h = S('hero');
    if (h) {
      if (edu && B.noInvent) h.data.title = 'Educação com excelência, organização e acolhimento.';
      if (B.grades.length) h.data.subtitle = (B.grades.length > 1 ? `Do ${B.grades[0]} ao ${B.grades[B.grades.length - 1]}` : B.grades[0]) + (turnTxt ? ' · ' + turnTxt.charAt(0).toLowerCase() + turnTxt.slice(1) : '') + '.';
      const mat = (B.heroButtons || []).find((x) => /matr[ií]cul|inscri|renova|agend|or[cç]amento|pedido/i.test(x));
      const other = (B.heroButtons || []).find((x) => x !== mat);
      if (mat) h.data.cta1 = mat;
      if (other) h.data.cta2 = other;
    }
    // apresentação sem inventar fatos
    if (B.noInvent) {
      const txt = edu ? `${fem ? 'A' : 'O'} ${name} é uma instituição de ensino comprometida com a excelência acadêmica, a organização e o acolhimento de alunos e famílias.` : '';
      if (txt) ['about', 'manifesto'].forEach((t) => S(t) && (S(t).data.text = txt));
      if (S('about') && edu) S('about').data.highlights = ['Excelência acadêmica', 'Organização e credibilidade', 'Acolhimento para alunos e famílias'];
      del('stats');
      del('testimonials');
      site.meta.noFaces = true;
    }
    // ensino
    const sv = S('services');
    if (sv && B.grades.length) Object.assign(sv.data, { label: 'Nosso ensino', title: 'Nosso ensino', subtitle: disTxt || 'Modalidades e disciplinas.', nav: 'Ensino', items: B.grades.map((g, i) => ({ icon: ['book', 'graduation', 'star', 'sun', 'compass', 'layers'][i % 6], title: g, text: turnTxt ? turnTxt + '.' : '' })) });
    const sel = S('selector');
    if (sel && B.grades.length)
      Object.assign(sel.data, {
        title: 'Encontre o seu ano escolar',
        subtitle: `Toque e veja cada etapa no ${name}.`,
        unit: 'Ano',
        options: B.grades.map((g) => ({ label: g.replace(/\s+do\s+Ensino\s+/i, ' · ').replace(/Fundamental/i, 'Fund.'), title: g, text: disTxt, image: '', q: /m[eé]dio/i.test(g) ? 'high school students studying' : 'middle school students classroom' })),
      });
    else if (sel && B.noInvent && edu) del('selector');
    // estrutura (galeria)
    const gal = S('gallery') || S('gallery3d');
    if (gal && B.spaces.length) Object.assign(gal.data, { label: B.noInvent ? 'Imagens ilustrativas' : 'Estrutura', title: 'Nossa estrutura', nav: 'Estrutura', items: B.spaces.map((sp, i) => ({ caption: sp + (B.noInvent ? ' · imagem ilustrativa' : ''), image: '', q: (pack.q || '') + ' ' + sp })) });
    // páginas do scroll-telling: só títulos do briefing; texto reservado quando não há informação
    if (B.pages && B.pages.length) {
      let ps = S('pages');
      if (!ps) ps = put(buildSection('pages', pack, ctx, r, { pages: 1 }));
      const hold = (title) => {
        const n = u.norm(title);
        if (/historia/.test(n)) return `Espaço reservado para a história ${de} ${name}, contada pela própria instituição.`;
        if (/missao/.test(n)) return `Espaço reservado para a missão ${de} ${name}.`;
        if (/proposta/.test(n)) return `Espaço reservado para a proposta pedagógica ${de} ${name}.`;
        if (/ambiente/.test(n)) return `Espaço reservado para apresentar o ambiente escolar ${de} ${name}.`;
        if (/metodologia/.test(n)) return `Espaço reservado para a metodologia de ensino ${de} ${name}.`;
        return `Espaço reservado: escreva aqui sobre ${title.toLowerCase()}.`;
      };
      ps.data.pages = B.pages.map((pg) => ({ title: pg.title, text: pg.text || hold(pg.title), images: [], q: pg.q || (pack.q || '') + ' ' + pg.title }));
    }
    // professores com dados de demonstração identificados
    if (B.teachers) {
      const tm = S('team') || put(buildSection('team', pack, ctx, r));
      const list = (B.disciplines || []).length ? B.disciplines : ['Disciplina 1', 'Disciplina 2', 'Disciplina 3', 'Disciplina 4'];
      Object.assign(tm.data, { label: 'Professores', title: 'Conheça nossos professores', nav: 'Professores', items: list.slice(0, 8).map((dsc) => ({ name: dsc, role: B.noInvent ? 'Professor(a) · dados de demonstração' : 'Professor(a)', image: '' })) });
    } else if (B.team) {
      const tm = S('team') || put(buildSection('team', pack, ctx, r));
      if (B.noInvent || /demonstra/.test(JSON.stringify(B))) Object.assign(tm.data, { title: 'Nossa equipe', items: [1, 2, 3, 4].map((n) => ({ name: 'Profissional ' + n, role: 'Especialidade · dados de demonstração', image: '' })) });
    }
    // serviços/tratamentos listados no briefing
    if (sv && !B.grades.length && B.services && B.services.length) sv.data.items = B.services.slice(0, 9).map((t, i) => ({ icon: (sv.data.items[i] || {}).icon || ['star', 'check', 'heart', 'sparkles', 'shield', 'sun'][i % 6], title: t, text: (sv.data.items[i] && sv.data.items[i].title === t && sv.data.items[i].text) || '' }));
    // formulários pedidos + cartões "Faça parte"
    if (B.forms && B.forms.length && F.sys) {
      site.sections = site.sections.filter((s) => !(s.type === 'form' && /^(matricula|inscricao)$/.test(s.variant || '')));
      const KIND = { matricula: 'form-matricula', renovacao: 'form-renovacao', transferencia: 'form-transferencia' };
      const made = B.forms.map((f) => {
        const s = F.sys.addTo(site, KIND[f.kind] || 'form-livre');
        Object.assign(s.data, { label: f.title, title: f.title, nav: B.forms.length === 1 ? f.title : '', subtitle: edu ? `Preencha e envie. A equipe ${de} ${name} analisa cada solicitação: nenhuma matrícula é confirmada automaticamente.` : `Preencha e envie. A equipe ${de} ${name} responde pelo contato informado.`, waTitle: (edu ? 'Solicitação: ' : '') + f.title, button: edu ? 'Enviar solicitação' : 'Enviar', fields: f.fields.map((x) => Object.assign({}, x)) });
        return s;
      });
      const desc = { matricula: 'Para novos estudantes.', renovacao: `Para quem já estuda no ${name}.`, transferencia: 'Para quem vem de outra instituição.' };
      // com 2 ou mais formulários: cartões para escolher
      const ch = made.length > 1 ? buildSection('choice', pack, ctx, r) : null;
      if (ch) {
        Object.assign(ch.data, { label: edu ? 'Matrículas' : 'Comece por aqui', nav: edu ? 'Matrículas' : 'Começar', title: B.choiceTitle || (edu ? `Faça parte ${de} ${name}` : 'Como podemos ajudar?'), subtitle: B.comingSoon || 'Escolha uma opção e envie a sua solicitação.', items: made.map((s, i) => ({ title: B.forms[i].title, text: desc[B.forms[i].kind] || '', button: 'Abrir formulário', target: s.id })) });
        site.sections.splice(site.sections.indexOf(made[0]), 0, ch);
      }
      const anchorSec = ch || made[0];
      // dúvidas logo depois dos formulários (e "Matrículas" ganha o lugar no menu)
      const fqs = S('faq');
      if (fqs && site.sections.indexOf(fqs) < site.sections.indexOf(anchorSec)) {
        site.sections.splice(site.sections.indexOf(fqs), 1);
        site.sections.splice(site.sections.indexOf(made[made.length - 1]) + 1, 0, fqs);
      }
      const pr = S('process');
      if (pr && edu) Object.assign(pr.data, { title: 'Como funciona a solicitação', steps: [{ title: 'Escolha a opção', text: join(B.forms.map((f) => f.title.toLowerCase())) + '.' }, { title: 'Envie o formulário', text: 'Leva poucos minutos e não pede documentos nesta etapa.' }, { title: 'Análise da equipe', text: 'A equipe responsável analisa cada solicitação.' }, { title: 'Resposta', text: 'A secretaria entra em contato com o responsável.' }] });
    }
    // perguntas frequentes só com o que foi informado
    const fq = S('faq');
    if (fq && (B.noInvent || turnos.length)) {
      const items = [];
      if (B.comingSoon) items.push({ q: 'Quando abrem as matrículas?', a: B.comingSoon });
      if (B.forms && B.forms.length) items.push(edu ? { q: 'Como faço a solicitação?', a: `Escolha ${join(B.forms.map((f) => f.title.toLowerCase()))} e envie o formulário. A equipe ${de} ${name} analisa cada pedido; nenhuma matrícula é confirmada automaticamente.` } : { q: 'Como faço o meu pedido?', a: `Preencha o formulário de ${join(B.forms.map((f) => f.title.toLowerCase()))} aqui no site. A equipe ${de} ${name} responde pelo contato informado.` });
      if (B.grades.length) items.push({ q: 'Quais anos escolares são atendidos?', a: join(B.grades) + '.' });
      if (turnos.length) items.push({ q: 'Quais são os turnos?', a: `${join(turnos)}.${B.noNight ? ' A instituição não oferece turno noturno.' : ''} Os horários são informados pela secretaria.` });
      if (edu && B.forms && B.forms.length) items.push({ q: 'Preciso enviar documentos agora?', a: 'Não. Nesta primeira etapa não pedimos documentos; a secretaria informa o que for necessário depois da análise.' });
      if (items.length) fq.data.items = items.slice(0, 6);
    }
    // menu: o que importa (Instituição, Ensino, Estrutura, Professores, Matrículas)
    if (S('pages') && B.pages && B.pages.length) S('pages').data.nav = edu ? 'Instituição' : 'Sobre';
    ['manifesto', 'selector', 'process'].forEach((t) => S(t) && (S(t).data.nav = ''));
    if (S('nav') && B.forms && B.forms.length && edu) S('nav').data.cta = 'Matrículas';
    // legendas animadas só com o que foi informado
    if (B.noInvent) {
      del('scrub');
      const caps = [];
      if (B.grades.length) caps.push({ title: 'Ensino.', text: B.grades.length > 1 ? `Do ${B.grades[0]} ao ${B.grades[B.grades.length - 1]}.` : B.grades[0] + '.' });
      if (B.spaces && B.spaces.length) caps.push({ title: 'Estrutura.', text: join(B.spaces.slice(0, 3).map((x, i) => (i ? x.charAt(0).toLowerCase() + x.slice(1) : x))) + '.' });
      if (B.forms && B.forms.length) caps.push({ title: 'Matrículas.', text: B.comingSoon || 'Envie a sua solicitação pelo site.' });
      if (h && caps.length) h.data.captions = caps;
    }
    // chamada final e contato
    const cta = S('cta');
    if (cta && (B.choiceTitle || B.comingSoon)) {
      if (B.choiceTitle) cta.data.title = B.choiceTitle + '.';
      if (B.comingSoon) cta.data.text = B.comingSoon;
      const mat = (B.heroButtons || []).find((x) => /matr[ií]cul/i.test(x));
      if (B.forms && B.forms.length) cta.data.button = mat || 'Matrículas e renovações';
    }
    const ct = S('contact');
    if (ct && turnTxt) ct.data.hours = turnTxt + ' · horários informados pela secretaria';
  }

  /* Ponto de entrada: gera um site completo */
  async function generate(input) {
    const seed = input.seed || Math.floor(Math.random() * 1e9);
    const r = u.rng(seed);
    const det = F.niches.detect(input.niche || 'negócio');
    const lang = F.i18n.code(input.lang || 'pt-BR');
    const pack = F.niches.packFor(det, input.lang);
    const level = LEVELS[input.level] ? input.level : 'intermediario';
    const recipe = recipeOf(det.archetype);
    const style = input.style && input.style !== 'auto' && F.styles.STYLES[input.style] ? input.style : input.level === 'personalizado' && F.styles.STYLES[recipe.style] && !(det.niche && det.niche.style) ? recipe.style : pack.style;
    const name = (input.name || '').trim() || F.niches.suggestName(det, seed);
    const city = (input.city || '').trim();
    const label = F.i18n.label(det.label || 'Negócio', lang);
    const ctx = { name, niche: label.toLowerCase(), Niche: label, city, em_city: city ? F.i18n.t(lang, 'in') + city : '', q: pack.q || label, lang };

    // comida no estilo vibrante: fogo (preto + laranja), nunca verde/rosa neon
    const autoPal = style === 'vibrante' && det.archetype === 'food' ? 2 : Math.floor(r() * 2);
    const theme = F.styles.themeFromStyle(style, input.palette != null ? input.palette : autoPal);
    if (level === 'personalizado' && input.custom) {
      const c = input.custom;
      if (c.colors) Object.assign(theme.colors, c.colors);
      if (c.fontDisplay) theme.fonts.display = c.fontDisplay;
      if (c.fontBody) theme.fonts.body = c.fontBody;
    }
    const heroVariant = level === 'personalizado' ? (['scroll', 'film', 'cinematic'].includes(input.hero) ? input.hero : recipe.hero) : level === 'basico' ? (F.styles.STYLES[style].heroVariant === 'cinematic' ? 'cinematic' : 'split') : F.styles.STYLES[style].heroVariant;

    // só vale a lista de seções do usuário se ele mexeu nela; senão o Forja escolhe pelo nicho (tarifas de hotel, cardápio de restaurante…)
    const chose = input.custom && input.custom.sections && input.custom.sections.length && !input.custom.sectionsDefault;
    let types = resolveSections(level, pack, chose ? input.custom : null);
    // com a capa "vídeo no scroll", não repete outro vídeo controlado pelo scroll (as 5 páginas continuam)
    if (level === 'personalizado' && heroVariant === 'scroll' && !chose) types = types.filter((t) => t !== 'scrub');
    const sections = [buildSection('nav', pack, ctx, r)];
    sections[0].data = { brand: name, cta: pack.hero.cta1 };
    types.forEach((t) => sections.push(buildSection(t, pack, ctx, r, { pages: input.pages, exact: det.exact })));
    sections.push({ id: u.uid('s'), type: 'footer', hidden: false, data: { text: input.tagline || u.fill(u.pick(r, pack.hero.titles), ctx) } });
    const hero = sections.find((s) => s.type === 'hero');
    if (hero) {
      hero.variant = heroVariant;
      if (input.tagline) hero.data.subtitle = input.tagline;
    }
    const gal = sections.find((s) => s.type === 'gallery');
    if (gal) gal.variant = level === 'personalizado' ? 'horizontal' : 'grid';
    const st = sections.find((s) => s.type === 'story');
    if (st && level === 'personalizado') st.variant = 'zoom';

    const site = {
      id: u.uid('site_'),
      v: 1,
      seed,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      meta: {
        name,
        niche: input.niche || label,
        nicheLabel: label,
        nicheKey: det.niche ? det.niche.label : '',
        archetype: det.archetype,
        archetypeLabel: pack.archetypeLabel,
        level,
        city,
        phone: input.phone || '',
        whatsapp: (input.whatsapp || '').trim(),
        email: input.email || '',
        instagram: (input.instagram || '').replace(/^@/, ''),
        address: input.address || '',
        description: input.description || '',
        lang: input.lang || 'pt-BR',
        q: pack.q || label,
        imageSets: pack.images,
        videoQ: (input.videoQ || '').trim(),
      },
      theme,
      effects: resolveEffects(level, style, input.custom),
      backdrop: { on: false, images: [], particles: true },
      sections,
    };
    // sistemas pedidos na criação (agendamento, pedidos, orçamento…)
    // sistemas que o nicho sempre leva (ex.: escola → pré-matrícula), sem repetir
    const autoSys = input.brief && input.brief.forms && input.brief.forms.length ? [] : (det.niche && det.niche.autoSys) || [];
    (input.systems || []).concat(autoSys.filter((k) => !(input.systems || []).includes(k))).forEach((k) => F.sys && F.sys.addTo(site, k));
    // nicho sem preços (escola): nada de planos nem tabela de preços, a não ser que peçam
    // seções que o nicho sempre precisa (ex.: escola → "Como fazer a matrícula"), no lugar natural
    (pack.mustHave || []).forEach((ty) => {
      if (site.sections.some((x) => x.type === ty) || !SECTIONS[ty]) return;
      const ORD = ['hero', 'pages', 'manifesto', 'about', 'story', 'services', 'scrub', 'selector', 'product', 'stats', 'gallery', 'gallery3d', 'marquee', 'process', 'catalog', 'pricing', 'testimonials', 'team', 'faq', 'cta', 'contact'];
      const my = ORD.indexOf(ty);
      let at = site.sections.findIndex((x, i) => i > 0 && ORD.indexOf(x.type) > my);
      if (at < 0) at = site.sections.length - 1;
      site.sections.splice(at, 0, buildSection(ty, pack, ctx, r, { exact: det.exact }));
    });
    if (pack.noPrices && !(input.custom && input.custom.sections && input.custom.sections.length && !input.custom.sectionsDefault)) site.sections = site.sections.filter((s) => !['pricing', 'catalog'].includes(s.type));
    // briefing longo por último: manda no conteúdo (séries, turnos, formulários, menu)
    if (input.brief) applyBrief(site, input.brief, pack, ctx, r);
    // nada inventado: perguntas só com fatos do negócio; depoimentos, números e equipe só com dado real (ou se a pessoa escolheu a seção)
    factsFaq(site);
    const explicit = new Set(chose ? input.custom.sections : []);
    site.sections = site.sections.filter((s) => !(REAL_ONLY.includes(s.type) && !(s.data.items || []).length && !explicit.has(s.type)));
    if (!input.skipImages) await fillImages(site, { pack, seed });
    return site;
  }

  // perguntas frequentes feitas só com FATOS do negócio (endereço, horário, contato, como reservar). Sem 2 fatos, não cria nada.
  function factsFaq(site) {
    const fq = site.sections.find((s) => s.type === 'faq');
    // se a pessoa já escreveu as perguntas dela, não mexe; as que o Forja montou sozinho (auto) são refeitas com os fatos novos (ex.: Google Maps)
    if (!fq || ((fq.data.items || []).length && !fq.data.auto)) return fq;
    const m = site.meta, lang = m.lang === 'en' || m.lang === 'es' ? m.lang : 'pt-BR';
    const ct = site.sections.find((s) => s.type === 'contact');
    const has = (t) => site.sections.some((s) => s.type === t);
    const hours = ct && typeof ct.data.hours === 'string' ? ct.data.hours.trim() : '';
    const tx = {
      'pt-BR': { where: `Onde fica ${m.name}?`, when: 'Qual o horário de atendimento?', talk: 'Como falo com vocês?', wa: (w) => `Pelo WhatsApp ${w}.`, book: 'Como faço a reserva ou o agendamento?', order: 'Como faço um pedido?', quote: 'Como peço um orçamento?', how: (wa) => 'Pelo próprio site: escolha as opções e envie.' + (wa ? ' A equipe confirma pelo WhatsApp.' : '') },
      en: { where: `Where is ${m.name}?`, when: 'What are your opening hours?', talk: 'How can I reach you?', wa: (w) => `On WhatsApp ${w}.`, book: 'How do I book?', order: 'How do I place an order?', quote: 'How do I ask for a quote?', how: (wa) => 'Right on this site: pick your options and send.' + (wa ? ' The team confirms on WhatsApp.' : '') },
      es: { where: `¿Dónde queda ${m.name}?`, when: '¿Cuál es el horario de atención?', talk: '¿Cómo hablo con ustedes?', wa: (w) => `Por WhatsApp ${w}.`, book: '¿Cómo hago la reserva?', order: '¿Cómo hago un pedido?', quote: '¿Cómo pido un presupuesto?', how: (wa) => 'En este mismo sitio: elige las opciones y envía.' + (wa ? ' El equipo confirma por WhatsApp.' : '') },
    }[lang];
    const items = [];
    if (m.address) items.push({ q: tx.where, a: m.address });
    if (hours) items.push({ q: tx.when, a: hours });
    if (has('booking')) items.push({ q: tx.book, a: tx.how(!!m.whatsapp) });
    else if (has('order')) items.push({ q: tx.order, a: tx.how(!!m.whatsapp) });
    else if (has('quote')) items.push({ q: tx.quote, a: tx.how(!!m.whatsapp) });
    if (m.whatsapp) items.push({ q: tx.talk, a: tx.wa(m.whatsapp) + (m.phone ? ' · ' + m.phone : '') + (m.email ? ' · ' + m.email : '') });
    if (items.length >= 2) {
      fq.data.items = items.slice(0, 5);
      fq.data.auto = true;
    } else fq.data.items = [];
    return fq;
  }
  // garante a seção (ex.: o Google Maps trouxe avaliações reais e o site ainda não tinha a seção de depoimentos), no lugar natural da página
  function ensureSection(site, type) {
    let s = site.sections.find((x) => x.type === type);
    if (s) return s;
    s = newSection(site, type);
    const my = ORDER.indexOf(type);
    let at = site.sections.findIndex((x, i) => i > 0 && ORDER.indexOf(x.type) > my);
    if (at < 0) at = site.sections.findIndex((x) => x.type === 'contact');
    if (at < 0) at = site.sections.length - 1;
    site.sections.splice(at, 0, s);
    return s;
  }
  const ctxOf = (site) => ({ name: site.meta.name, niche: site.meta.nicheLabel.toLowerCase(), Niche: site.meta.nicheLabel, city: site.meta.city, em_city: site.meta.city ? F.i18n.t(site.meta.lang, 'in') + site.meta.city : '', q: site.meta.q, lang: F.i18n.code(site.meta.lang) });

  // seção de vídeo: o vídeo MP4 vem de quem cria (Mídia ou tela de criar)
  function videoSection(site, ref) {
    const L = { 'pt-BR': ['Vídeo', 'Veja como é por dentro', 'Dê o play e conheça de perto.'], en: ['Video', 'See it for yourself', 'Press play and take a closer look.'], es: ['Video', 'Míralo por dentro', 'Dale play y conócenos de cerca.'] }[F.i18n.code(site.meta.lang)] || ['Vídeo', 'Veja como é por dentro', 'Dê o play e conheça de perto.'];
    return { id: u.uid('s'), type: 'video', hidden: false, data: { label: L[0], title: L[1], text: L[2], video: ref || '', image: '', autoplay: false, nav: L[0] } };
  }
  // cria uma seção nova (biblioteca do editor) usando o nicho do site
  function newSection(site, type) {
    if (F.sys.TYPES.includes(type)) return F.sys.build(site, F.sys.defaultKind(type));
    if (type === 'apphome' && F.parts) return F.parts.buildHome(site, [], false);
    if (type === 'video') return videoSection(site);
    const det = F.niches.detect(site.meta.niche);
    const pack = F.niches.packFor(det, site.meta.lang);
    const ctx = ctxOf(site);
    const s = buildSection(type, pack, ctx, u.rng(Date.now()));
    if (type === 'gallery') s.variant = 'grid';
    return s;
  }

  // regenera apenas os textos com outra semente (mantém imagens e estrutura)
  function rewriteTexts(site, seed) {
    const det = F.niches.detect(site.meta.niche);
    const pack = F.niches.packFor(det, site.meta.lang);
    const r = u.rng(seed);
    const ctx = ctxOf(site);
    site.sections.forEach((s) => {
      if (['nav', 'footer', 'apphome', 'video'].includes(s.type) || F.sys.TYPES.includes(s.type) || REAL_ONLY.includes(s.type)) return;
      const fresh = buildSection(s.type, pack, ctx, r, { pages: (s.data.pages || []).length || 5 }).data;
      // preserva imagens existentes
      const keepImg = (from, to) => {
        if (!from || !to) return;
        if ('image' in from && from.image) to.image = from.image;
        if (from.video) to.video = from.video;
        if (Array.isArray(from.pages) && Array.isArray(to.pages))
          to.pages.forEach((pg, i) => {
            const old = from.pages[i];
            if (!old) return;
            if (old.images && old.images.length) pg.images = old.images;
            if (old.video) pg.video = old.video;
          });
        ['scenes', 'options', 'items'].forEach((k) => {
          if (Array.isArray(from[k]) && Array.isArray(to[k]))
            to[k].forEach((it, i) => {
              if (from[k][i] && from[k][i].image) it.image = from[k][i].image;
              if (from[k][i] && from[k][i].video) it.video = from[k][i].video;
            });
        });
      };
      keepImg(s.data, fresh);
      s.data = fresh;
    });
    return site;
  }

  F.gen = { nicheOf: nx, videoSection, autoFilm, autoScroll, scrollPrompt, seqPrompt, RECIPE, recipeOf, FILMQ, EFFECTS, SECTIONS, LEVELS, NAV, generate, fillImages, imageSlots, topicOf, newSection, rewriteTexts, REAL_ONLY, factsFaq, ensureSection, resolveSections, resolveEffects, styleFx, mediaSlots, SCRUB, TONE, autoVideos, aiImages, pageContent, autoBackdrop };
})();
