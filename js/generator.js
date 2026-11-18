/* Forja — gerador: transforma (nicho + nível + estilo + dados do negócio) em um modelo de site editável */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;

  const EFFECTS = {
    reveal: { name: 'Animações ao rolar', desc: 'Elementos surgem suavemente conforme a rolagem.' },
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
    story: { name: 'História cinematográfica (scroll)', icon: 'film', adv: true },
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
    cta: { name: 'Chamada final', icon: 'zap' },
    contact: { name: 'Contato', icon: 'phone', fixed: true },
  };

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
      desc: 'Site completo com números, galeria, depoimentos, perguntas e preços.',
      features: ['9 a 11 seções', 'Contadores e parallax', 'Galeria e depoimentos', 'Cardápio, planos ou etapas'],
      sections: ['hero', 'about', 'services', 'stats', '$extra1', 'gallery', 'testimonials', 'faq', 'cta', 'contact'],
      effects: ['reveal', 'counters', 'parallax', 'heroZoom', 'whatsappFloat', 'splitText'],
    },
    avancado: {
      name: 'Avançado',
      tag: 'Nível agência',
      desc: 'Experiência cinematográfica: história no scroll, seletor interativo, 3D, cursor e mais.',
      features: ['Scroll cinematográfico', 'Seletor interativo / HUD 3D', 'Galeria 3D curva', 'Tela de abertura e cursor'],
      sections: ['hero', 'marquee', 'about', 'story', 'services', '$special', 'stats', 'gallery3d', '$extra1', 'testimonials', 'faq', 'cta', 'contact'],
      effects: ['reveal', 'splitText', 'heroZoom', 'parallax', 'counters', 'preloader', 'cursor', 'magnetic', 'tilt', 'whatsappFloat', '$styleFx'],
    },
    personalizado: {
      name: 'Personalizado',
      tag: 'Do seu jeito',
      desc: 'Você escolhe cada seção, efeito, cor e fonte. Com IA, descreva o que quiser.',
      features: ['Escolha seções e efeitos', 'Cores e fontes próprias', 'Descrição livre p/ IA', 'Edite tudo depois'],
      sections: null,
      effects: null,
    },
  };

  const NAV = { about: 'Sobre', services: 'Serviços', story: 'Experiência', selector: 'Explorar', product: 'Destaque', gallery: 'Galeria', gallery3d: 'Galeria', catalog: 'Preços', pricing: 'Planos', process: 'Como funciona', testimonials: 'Depoimentos', team: 'Equipe', faq: 'Dúvidas', contact: 'Contato' };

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
      const list = custom.sections.slice();
      if (!list.includes('hero')) list.unshift('hero');
      if (!list.includes('contact')) list.push('contact');
      return list;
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
    // no avançado, se o nicho tem catálogo e processo, inclui os dois
    if (level === 'avancado') {
      const second = ex.find((x) => ['catalog', 'pricing', 'process'].includes(x) && x !== extra1);
      if (second) out.splice(out.indexOf('testimonials'), 0, second);
      if (ex.includes('product') && ex.includes('selector') && special !== 'selector') out.splice(out.indexOf('stats'), 0, 'selector');
    }
    return out.filter((v, i, a) => a.indexOf(v) === i);
  }

  function resolveEffects(level, style, custom) {
    const fx = {};
    Object.keys(EFFECTS).forEach((k) => (fx[k] = false));
    if (level === 'personalizado' && custom && custom.effects) {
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

  // gera o conteúdo de uma seção a partir do pacote do nicho
  function buildSection(type, pack, ctx, r, opts) {
    const f = (v) => u.fill(v, ctx);
    const nav = NAV[type];
    const d = {};
    switch (type) {
      case 'hero': {
        Object.assign(d, {
          eyebrow: f(ctx.city ? '{Niche} · {city}' : '{Niche}'),
          title: f(u.pick(r, pack.hero.titles)),
          subtitle: f(u.pick(r, pack.hero.subs)),
          cta1: pack.hero.cta1,
          cta2: pack.hero.cta2,
          image: '',
          q: pack.q || ctx.q,
          hint: 'Role para explorar',
        });
        break;
      }
      case 'about':
        Object.assign(d, { label: 'Sobre', title: f(pack.about.title), text: f(pack.about.text), highlights: f(pack.about.hl), image: '', q: (pack.q || ctx.q) + ' team people' });
        break;
      case 'services':
        Object.assign(d, { label: pack.services.title, title: f(pack.services.title), subtitle: f(pack.services.sub), items: pack.services.items.map((it) => ({ icon: it[0], title: f(it[1]), text: f(it[2]) })) });
        break;
      case 'stats':
        Object.assign(d, { items: pack.stats.map((s) => ({ value: s[0], suffix: s[1], label: f(s[2]) })) });
        break;
      case 'story':
        Object.assign(d, { label: 'A experiência', scenes: pack.story.map((s) => ({ title: f(s[0]), text: f(s[1]), image: '', q: f(s[2]) })) });
        break;
      case 'selector': {
        const s = pack.selector;
        Object.assign(d, { label: 'Explore', title: f(s.title), subtitle: f(s.sub), unit: s.unit, numeric: !!s.numeric, options: s.options.map((o) => ({ label: f(o[0]), title: f(o[1]), text: f(o[2]), image: '', q: f(o[3]) })) });
        break;
      }
      case 'product': {
        const p = pack.product;
        Object.assign(d, { label: 'Destaque', title: f(p.title), subtitle: f(p.sub), image: '', q: (pack.q || ctx.q) + ' product', features: p.features.map((x) => ({ title: f(x[0]), text: f(x[1]) })) });
        break;
      }
      case 'marquee':
        Object.assign(d, { words: f(pack.marquee) });
        break;
      case 'gallery':
      case 'gallery3d': {
        const caps = pack.services.items.map((it) => f(it[1]));
        Object.assign(d, { label: 'Galeria', title: f((pack.gallery && pack.gallery.title) || 'Galeria'), items: u.shuffle(r, caps).slice(0, type === 'gallery3d' ? 8 : 6).concat(caps).slice(0, type === 'gallery3d' ? 8 : 6).map((c, i) => ({ caption: c, image: '', q: (pack.q || ctx.q) + ' ' + (i % 2 ? 'detail' : 'ambience') })) });
        break;
      }
      case 'catalog': {
        const c = pack.catalog || A().generic.catalog || { title: 'Preços', sub: '', items: [] };
        const items = c.items && c.items.length ? c.items : pack.pricing.plans.map((p) => [p[0], p[3].join(' · '), p[1]]);
        Object.assign(d, { label: f(c.title || 'Preços'), title: f(c.title || 'Preços'), subtitle: f(c.sub || ''), items: items.map((it) => ({ name: f(it[0]), desc: f(it[1]), price: f(it[2]) })) });
        break;
      }
      case 'pricing':
        Object.assign(d, { label: 'Planos', title: f(pack.pricing.title), subtitle: 'Escolha o plano ideal para você.', plans: pack.pricing.plans.map((p) => ({ name: f(p[0]), price: f(p[1]), period: f(p[2]), features: f(p[3]), highlight: !!p[4] })) });
        break;
      case 'process':
        Object.assign(d, { label: 'Processo', title: f(pack.process.title), steps: pack.process.steps.map((s) => ({ title: f(s[0]), text: f(s[1]) })) });
        break;
      case 'testimonials': {
        const names = u.shuffle(r, F.niches.NAMES);
        Object.assign(d, { label: 'Depoimentos', title: 'Quem conhece, recomenda', items: pack.testimonials.map((t, i) => ({ text: f(t[0]), name: names[i], role: f(t[1]), image: '' })) });
        break;
      }
      case 'team': {
        const names = u.shuffle(r, F.niches.NAMES);
        Object.assign(d, { label: 'Equipe', title: 'Quem faz acontecer', items: F.niches.ROLES.slice(0, 4).map((role, i) => ({ name: names[i], role, image: '' })) });
        break;
      }
      case 'faq':
        Object.assign(d, { label: 'Dúvidas', title: 'Perguntas frequentes', items: f(pack.faq).concat(f(A().generic.faq).slice(2)).slice(0, 5).map((x) => ({ q: x[0], a: x[1] })) });
        break;
      case 'cta':
        Object.assign(d, { title: f(pack.cta.title), text: f(pack.cta.text), button: f(pack.cta.button), image: '', q: pack.q || ctx.q });
        break;
      case 'contact':
        Object.assign(d, { label: 'Contato', title: 'Vamos conversar?', text: 'Fale com a gente pelo canal que preferir. Respondemos rápido.', hours: 'Seg a sex, 9h–18h · Sáb, 9h–13h' });
        break;
    }
    if (nav) d.nav = nav;
    return { id: u.uid('s'), type, hidden: false, data: d };
  }
  const A = () => F.niches.ARCH;

  // lista de "vagas" de imagem do site
  function imageSlots(site, pack) {
    const sets = pack ? pack.images : site.meta.imageSets || ['abstract'];
    const slots = [];
    site.sections.forEach((s) => {
      const d = s.data;
      const add = (path, q, extra) => slots.push(Object.assign({ key: s.id + '|' + path, query: q || site.meta.q || site.meta.nicheLabel, sets }, extra || {}));
      if ('image' in d) add('image', d.q);
      ['scenes', 'options', 'items'].forEach((arr) => {
        if (Array.isArray(d[arr])) d[arr].forEach((it, i) => it && 'image' in it && add(arr + '.' + i + '.image', it.q, s.type === 'testimonials' || s.type === 'team' ? { sets: ['portraits'], query: 'portrait person smiling', w: 400 } : null));
      });
    });
    return slots;
  }

  async function fillImages(site, opts) {
    const pack = opts && opts.pack;
    const slots = imageSlots(site, pack).filter((sl) => (opts && opts.force) || !u.getPath(site.sections.find((s) => s.id === sl.key.split('|')[0]).data, sl.key.split('|')[1]));
    const map = await F.images.resolve(slots, { seed: (opts && opts.seed) || site.seed, tone: site.meta.tone });
    Object.keys(map).forEach((k) => {
      const [sid, path] = k.split('|');
      const sec = site.sections.find((s) => s.id === sid);
      if (sec) u.setPath(sec.data, path, map[k]);
    });
    return site;
  }

  /* Ponto de entrada: gera um site completo */
  async function generate(input) {
    const seed = input.seed || Math.floor(Math.random() * 1e9);
    const r = u.rng(seed);
    const det = F.niches.detect(input.niche || 'negócio');
    const pack = F.niches.packFor(det);
    const level = LEVELS[input.level] ? input.level : 'intermediario';
    const style = input.style && input.style !== 'auto' && F.styles.STYLES[input.style] ? input.style : pack.style;
    const name = (input.name || '').trim() || F.niches.suggestName(det, seed);
    const city = (input.city || '').trim();
    const label = det.label || 'Negócio';
    const ctx = { name, niche: label.toLowerCase(), Niche: label, city, em_city: city ? ' em ' + city : '', q: pack.q || label };

    const theme = F.styles.themeFromStyle(style, input.palette != null ? input.palette : Math.floor(r() * 2));
    if (level === 'personalizado' && input.custom) {
      const c = input.custom;
      if (c.colors) Object.assign(theme.colors, c.colors);
      if (c.fontDisplay) theme.fonts.display = c.fontDisplay;
      if (c.fontBody) theme.fonts.body = c.fontBody;
    }
    const heroVariant = level === 'basico' ? (F.styles.STYLES[style].heroVariant === 'cinematic' ? 'cinematic' : 'split') : F.styles.STYLES[style].heroVariant;

    const types = resolveSections(level, pack, input.custom);
    const sections = [buildSection('nav', pack, ctx, r)];
    sections[0].data = { brand: name, cta: pack.hero.cta1 };
    types.forEach((t) => sections.push(buildSection(t, pack, ctx, r)));
    sections.push({ id: u.uid('s'), type: 'footer', hidden: false, data: { text: input.tagline || u.fill(u.pick(r, pack.hero.titles), ctx) } });
    const hero = sections.find((s) => s.type === 'hero');
    if (hero) {
      hero.variant = heroVariant;
      if (input.tagline) hero.data.subtitle = input.tagline;
    }
    const gal = sections.find((s) => s.type === 'gallery');
    if (gal) gal.variant = level === 'avancado' ? 'horizontal' : 'grid';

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
      },
      theme,
      effects: resolveEffects(level, style, input.custom),
      sections,
    };
    if (!input.skipImages) await fillImages(site, { pack, seed });
    return site;
  }

  // cria uma seção nova (biblioteca do editor) usando o nicho do site
  function newSection(site, type) {
    const det = F.niches.detect(site.meta.niche);
    const pack = F.niches.packFor(det);
    const ctx = { name: site.meta.name, niche: site.meta.nicheLabel.toLowerCase(), Niche: site.meta.nicheLabel, city: site.meta.city, em_city: site.meta.city ? ' em ' + site.meta.city : '', q: site.meta.q };
    const s = buildSection(type, pack, ctx, u.rng(Date.now()));
    if (type === 'gallery') s.variant = 'grid';
    return s;
  }

  // regenera apenas os textos com outra semente (mantém imagens e estrutura)
  function rewriteTexts(site, seed) {
    const det = F.niches.detect(site.meta.niche);
    const pack = F.niches.packFor(det);
    const r = u.rng(seed);
    const ctx = { name: site.meta.name, niche: site.meta.nicheLabel.toLowerCase(), Niche: site.meta.nicheLabel, city: site.meta.city, em_city: site.meta.city ? ' em ' + site.meta.city : '', q: site.meta.q };
    site.sections.forEach((s) => {
      if (['nav', 'footer'].includes(s.type)) return;
      const fresh = buildSection(s.type, pack, ctx, r).data;
      // preserva imagens existentes
      const keepImg = (from, to) => {
        if (!from || !to) return;
        if ('image' in from && from.image) to.image = from.image;
        ['scenes', 'options', 'items'].forEach((k) => {
          if (Array.isArray(from[k]) && Array.isArray(to[k])) to[k].forEach((it, i) => from[k][i] && from[k][i].image && (it.image = from[k][i].image));
        });
      };
      keepImg(s.data, fresh);
      s.data = fresh;
    });
    return site;
  }

  F.gen = { EFFECTS, SECTIONS, LEVELS, NAV, generate, fillImages, imageSlots, newSection, rewriteTexts, resolveSections, resolveEffects, styleFx };
})();
