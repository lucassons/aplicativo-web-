/* Forja — integração com a Claude (Anthropic) direto do navegador.
   Usa o SDK oficial @anthropic-ai/sdk (empacotado em vendor/anthropic-sdk.min.js).
   A chave é do próprio usuário e fica só no navegador dele. */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;

  const DEFAULT_MODEL = 'claude-opus-5-5';
  let sdkPromise = null;

  function settings() {
    return u.store.get('settings', {}) || {};
  }
  // dentro do link (Artifact do claude.ai) a IA usa a conta Claude de quem está vendo, sem chave
  let linkSample = null;
  async function initLink() {
    if (!window.FORJA_ARTIFACT || !window.claude || typeof window.claude.use !== 'function') return false;
    try {
      linkSample = await window.claude.use('sample');
    } catch (e) {
      linkSample = null;
    }
    return !!linkSample;
  }
  const viaLink = () => !!(window.FORJA_ARTIFACT && linkSample);
  const LINK_ERR = {
    not_granted: 'Você não permitiu o uso da Claude neste link. Recarregue a página para permitir.',
    rate_limited: 'Limite de uso da Claude atingido. Aguarde um pouco e tente de novo.',
    invalid_json: 'A IA respondeu num formato inesperado. Tente de novo ou peça menos de uma vez.',
    prompt_too_large: 'O site ficou grande demais para a IA. Tente com menos seções.',
    cancelled: 'Pedido cancelado.',
  };
  function hasKey() {
    if (window.FORJA_ARTIFACT) return viaLink();
    return !!(settings().apiKey || '').trim();
  }

  // carrega o SDK só quando a IA é usada
  function loadSDK() {
    if (window.AnthropicSDK) return Promise.resolve(window.AnthropicSDK);
    // versão de arquivo único (dist/forja.html): o SDK vem embutido na própria página
    const emb = document.getElementById('forja-sdk');
    if (emb) {
      const s = document.createElement('script');
      s.textContent = emb.textContent;
      document.head.appendChild(s);
      if (window.AnthropicSDK) return Promise.resolve(window.AnthropicSDK);
    }
    if (sdkPromise) return sdkPromise;
    sdkPromise = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'vendor/anthropic-sdk.min.js';
      s.onload = () => (window.AnthropicSDK ? res(window.AnthropicSDK) : rej(new Error('SDK não carregou')));
      s.onerror = () => {
        sdkPromise = null;
        rej(new Error('Não foi possível carregar vendor/anthropic-sdk.min.js'));
      };
      document.head.appendChild(s);
    });
    return sdkPromise;
  }

  async function client() {
    const mod = await loadSDK();
    const Anthropic = mod.default || mod.Anthropic;
    const key = (settings().apiKey || '').trim();
    if (!key) throw new Error('Configure sua chave da API da Claude em Configurações.');
    return { Anthropic, c: new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true, maxRetries: 2 }) };
  }

  // ---------- esquema JSON da resposta (saída estruturada) ----------
  const str = { type: 'string' };
  const num = { type: 'number' };
  const bool = { type: 'boolean' };
  const obj = (p) => ({ type: 'object', properties: p, required: Object.keys(p), additionalProperties: false });
  const arr = (i) => ({ type: 'array', items: i });

  function sectionSchemas() {
    const icon = { type: 'string', enum: F.iconNames };
    const gal = obj({ label: str, title: str, items: arr(obj({ caption: str, imageQuery: str })) });
    return {
      hero: obj({ eyebrow: str, title: str, subtitle: str, cta1: str, cta2: str, imageQuery: str }),
      about: obj({ label: str, title: str, text: str, highlights: arr(str), imageQuery: str }),
      services: obj({ label: str, title: str, subtitle: str, items: arr(obj({ icon, title: str, text: str })) }),
      stats: obj({ items: arr(obj({ value: num, suffix: str, label: str })) }),
      story: obj({ label: str, scenes: arr(obj({ title: str, text: str, imageQuery: str })) }),
      selector: obj({ title: str, subtitle: str, unit: str, options: arr(obj({ label: str, title: str, text: str, imageQuery: str })) }),
      product: obj({ label: str, title: str, subtitle: str, imageQuery: str, features: arr(obj({ title: str, text: str })) }),
      marquee: obj({ words: arr(str) }),
      gallery: gal,
      gallery3d: gal,
      catalog: obj({ label: str, title: str, subtitle: str, items: arr(obj({ name: str, desc: str, price: str })) }),
      pricing: obj({ label: str, title: str, subtitle: str, plans: arr(obj({ name: str, price: str, period: str, features: arr(str), highlight: bool })) }),
      process: obj({ label: str, title: str, steps: arr(obj({ title: str, text: str })) }),
      testimonials: obj({ label: str, title: str, items: arr(obj({ text: str, name: str, role: str })) }),
      team: obj({ label: str, title: str, items: arr(obj({ name: str, role: str })) }),
      faq: obj({ label: str, title: str, items: arr(obj({ q: str, a: str })) }),
      cta: obj({ title: str, text: str, button: str, imageQuery: str }),
      manifesto: obj({ label: str, text: str }),
      pages: obj({ label: str, pages: arr(obj({ title: str, text: str, imageQuery: str })) }),
      scrub: obj({ label: str, imageQuery: str, captions: arr(obj({ title: str, text: str })) }),
      contact: obj({ label: str, title: str, text: str, hours: str }),
    };
  }
  const ALL_TYPES = () => Object.keys(sectionSchemas());

  function buildSchema(types, withOrder) {
    const S = sectionSchemas();
    const secProps = {};
    types.forEach((t) => S[t] && (secProps[t] = S[t]));
    const props = {
      brandName: str,
      tagline: str,
      nicheLabel: str,
      style: { type: 'string', enum: Object.keys(F.styles.STYLES) },
      palette: obj({ bg: str, surface: str, text: str, muted: str, primary: str, accent: str, border: str }),
      fonts: obj({ display: { type: 'string', enum: F.styles.FONT_CHOICES.display }, body: { type: 'string', enum: F.styles.FONT_CHOICES.body } }),
      imageStyle: str,
      sections: obj(secProps),
    };
    if (withOrder) props.order = arr({ type: 'string', enum: ALL_TYPES() });
    return obj(props);
  }

  const LANG = { 'pt-BR': 'Brazilian Portuguese', 'pt-PT': 'European Portuguese', en: 'English', es: 'Spanish', fr: 'French', it: 'Italian', de: 'German', ja: 'Japanese', zh: 'Simplified Chinese', ar: 'Arabic' };

  const SYSTEM = `You are the copywriter and art director of a world-class web design studio (the kind that wins Awwwards). You write the complete content for a one-page website for ANY business niche in the world and return it as JSON that a renderer turns into the site.

Writing rules:
- Write ALL visible text in the requested site language. Keep "imageQuery" and "imageStyle" in English (they feed stock-photo search and image generation).
- Be specific to the niche, the location and the business description: real services, real vocabulary, concrete benefits. Never use lorem ipsum, never mention that the site was generated.
- Premium, confident, concise. Hero titles: 2–6 words, memorable (e.g. "Built to last.", "Where time slows."). Subtitles: 1–2 sentences. Card texts: max ~18 words.
- Stats, prices, testimonials and team names are realistic placeholders the owner will edit; prices use the local currency of the language/location.
- Button labels are short calls to action (2–3 words).
- "label" fields are short section eyebrows (1–3 words). "unit" is what the selector chooses (e.g. "Floor", "Suite", "Flavor").
- "imageQuery": a short English photo-search phrase describing the exact image for that slot (e.g. "luxury ski chalet interior fireplace night"). Each slot should be different.
- "imageStyle": an English phrase describing the overall photographic mood (e.g. "cinematic night photography, warm interior light, snowy mountains").
- Pick the visual "style" that best fits the niche and the brief; "palette" must be valid #rrggbb hex colors with strong contrast between bg and text; muted must be readable on bg.
Style ids: ${'${STYLES}'}`;

  function systemPrompt() {
    const st = Object.entries(F.styles.STYLES)
      .map(([k, v]) => `${k} = ${v.name}: ${v.desc}`)
      .join('; ');
    return SYSTEM.replace('${STYLES}', st);
  }

  // ---------- chamada principal (streaming + saída estruturada + fallback) ----------
  async function call({ user, schema, onProgress, signal }) {
    if (viaLink()) {
      const prompt = systemPrompt() + '\n\n' + user + '\n\nReply with ONLY one JSON object (no markdown fences, no comments) that matches this JSON Schema exactly, with every property present:\n' + JSON.stringify(schema);
      try {
        const res = await linkSample.json(prompt, { modelTier: 'default', cache: false, signal, onText: ({ text }) => onProgress && onProgress(text.length) });
        if (!res || typeof res !== 'object' || Array.isArray(res)) throw { code: 'invalid_json' };
        return res;
      } catch (e) {
        throw new Error(LINK_ERR[e && e.code] || (e && e.message) || 'A IA não respondeu. Tente de novo.');
      }
    }
    const { Anthropic, c } = await client();
    const s = settings();
    const model = s.model || DEFAULT_MODEL;
    const base = {
      model,
      max_tokens: 64000,
      system: systemPrompt(),
      messages: [{ role: 'user', content: user }],
    };
    const fallbackable = ['claude-opus-5-5', 'claude-sonnet-5-5'].includes(model);
    const params = Object.assign({}, base, {
      output_config: { effort: s.effort || 'medium', format: { type: 'json_schema', schema } },
    });
    if (fallbackable) {
      params.betas = ['server-side-fallback-2026-07-01'];
      params.fallbacks = 'default';
    }
    let msg;
    try {
      msg = await runStream(c, params, onProgress, signal);
    } catch (e) {
      // se o esquema for recusado pela API, tenta de novo pedindo JSON no texto
      if (e instanceof Anthropic.BadRequestError && /schema|format|output_config/i.test(e.message || '')) {
        console.warn('[Forja] esquema recusado, tentando sem saída estruturada:', e.message);
        const p2 = Object.assign({}, base, { output_config: { effort: s.effort || 'medium' } });
        if (fallbackable) {
          p2.betas = params.betas;
          p2.fallbacks = 'default';
        }
        p2.messages = [{ role: 'user', content: user + '\n\nReturn ONLY a JSON object matching this JSON Schema, with no markdown fences:\n' + JSON.stringify(schema) }];
        msg = await runStream(c, p2, onProgress, signal);
      } else throw friendly(e, Anthropic);
    }
    if (msg.stop_reason === 'refusal') {
      const cat = msg.stop_details && msg.stop_details.category;
      throw new Error('A IA recusou este pedido' + (cat ? ` (${cat})` : '') + '. Tente reformular a descrição do negócio.');
    }
    if (msg.stop_reason === 'max_tokens') throw new Error('A resposta da IA ficou longa demais. Tente com menos seções.');
    const text = (msg.content || [])
      .filter((b) => b.type === 'text')
      .map((b) => b.text)
      .join('');
    return parseJSON(text);
  }

  async function runStream(c, params, onProgress, signal) {
    const stream = c.beta.messages.stream(params, signal ? { signal } : undefined);
    let n = 0;
    stream.on('text', (delta) => {
      n += delta.length;
      onProgress && onProgress(n);
    });
    return stream.finalMessage();
  }

  function friendly(e, Anthropic) {
    if (e instanceof Anthropic.AuthenticationError) return new Error('Chave da API inválida. Confira em Configurações.');
    if (e instanceof Anthropic.PermissionDeniedError) return new Error('Sua chave não tem permissão para este modelo.');
    if (e instanceof Anthropic.NotFoundError) return new Error('Modelo não encontrado para esta chave. Escolha outro em Configurações.');
    if (e instanceof Anthropic.RateLimitError) return new Error('Limite de uso atingido. Aguarde um pouco e tente de novo.');
    if (e instanceof Anthropic.APIConnectionError) return new Error('Sem conexão com a API da Anthropic. Verifique sua internet.');
    if (e instanceof Anthropic.APIError) return new Error(`Erro da API (${e.status || '?'}): ${e.message}`);
    return e;
  }

  function parseJSON(text) {
    const t = String(text || '').trim();
    try {
      return JSON.parse(t);
    } catch (e) {
      const a = t.indexOf('{'),
        b = t.lastIndexOf('}');
      if (a >= 0 && b > a) return JSON.parse(t.slice(a, b + 1));
      throw new Error('A IA retornou um formato inesperado. Tente novamente.');
    }
  }

  // ---------- aplicar o conteúdo da IA ao site ----------
  const HEX = /^#[0-9a-f]{6}$/i;
  function applyTheme(site, res, opts) {
    if (!res) return;
    if (opts.applyStyle && res.style && F.styles.STYLES[res.style]) {
      const keepColors = site.theme.colors;
      site.theme = F.styles.themeFromStyle(res.style, 0);
      if (opts.keepColors) site.theme.colors = keepColors;
    }
    if (opts.applyPalette && res.palette && Object.values(res.palette).every((v) => HEX.test(v))) {
      const p = res.palette;
      if (Math.abs(u.luminance(p.bg) - u.luminance(p.text)) > 0.35) Object.assign(site.theme.colors, p);
    }
    if (opts.applyFonts && res.fonts) {
      if (res.fonts.display) site.theme.fonts.display = res.fonts.display;
      if (res.fonts.body) site.theme.fonts.body = res.fonts.body;
    }
  }

  // copia os dados da IA para a seção, preservando imagens quando a busca não mudou
  function mergeSection(sec, data) {
    const old = sec.data;
    const conv = (v) => {
      if (Array.isArray(v)) return v.map(conv);
      if (v && typeof v === 'object') {
        const o = {};
        for (const k in v) {
          if (k === 'imageQuery') {
            o.q = v[k];
            o.image = '';
          } else o[k] = conv(v[k]);
        }
        return o;
      }
      return v;
    };
    const nd = conv(data);
    // preserva imagens antigas quando a consulta é igual
    const keep = (from, to) => {
      if (!from || !to || typeof to !== 'object') return;
      if ('image' in to && from.image && (!to.q || to.q === from.q)) to.image = from.image;
      if (from.video && to.video == null) to.video = from.video;
      ['scenes', 'options', 'items'].forEach((k) => {
        if (Array.isArray(to[k]) && Array.isArray(from[k])) to[k].forEach((it, i) => keep(from[k][i], it));
      });
    };
    keep(old, nd);
    // mantém campos que a IA não controla
    ['nav', 'hint', 'numeric', 'video'].forEach((k) => old[k] != null && nd[k] == null && (nd[k] = old[k]));
    if (sec.type === 'testimonials' || sec.type === 'team') (nd.items || []).forEach((it, i) => (it.image = (old.items && old.items[i] && old.items[i].image) || ''));
    if (sec.type === 'pages')
      (nd.pages || []).forEach((pg, i) => {
        delete pg.image;
        pg.images = (old.pages && old.pages[i] && old.pages[i].images) || [];
      });
    sec.data = nd;
  }

  function compact(site) {
    const out = {};
    site.sections.forEach((s) => {
      if (['nav', 'footer'].includes(s.type) || s.hidden) return;
      const strip = (v) => {
        if (Array.isArray(v)) return v.map(strip);
        if (v && typeof v === 'object') {
          const o = {};
          for (const k in v) {
            if (k === 'image' || k === 'images' || k === 'video' || k === 'nav' || k === 'hint' || k === 'numeric') continue;
            if (k === 'q') o.imageQuery = v[k];
            else o[k] = strip(v[k]);
          }
          return o;
        }
        return v;
      };
      if (!out[s.type]) out[s.type] = strip(s.data);
    });
    return out;
  }

  /* Gera os textos de um site recém-criado (estrutura já definida pelo gerador) */
  async function writeSite(site, input, onProgress) {
    const types = Array.from(new Set(site.sections.map((s) => s.type).filter((t) => !['nav', 'footer'].includes(t))));
    const schema = buildSchema(types, false);
    const lang = LANG[input.lang] || LANG['pt-BR'];
    const user = [
      `Niche: ${input.niche}`,
      `Business name: ${input.name || '(invent a short, elegant brand name that fits the niche)'}`,
      input.tagline ? `Tagline: ${input.tagline}` : '',
      input.city ? `Location: ${input.city}` : '',
      input.description ? `Business description / brief: ${input.description}` : '',
      `Site level: ${site.meta.level} (${F.gen.LEVELS[site.meta.level].desc})`,
      `Preferred visual style: ${input.style && input.style !== 'auto' ? input.style : 'choose the best one'}`,
      `Site language: ${lang}`,
      `Sections to write (keep this exact set): ${types.join(', ')}`,
      `Counts: pages = keep the same number of pages (each page: a 2–5 word title and one sentence), manifesto 1 paragraph of 35–55 words, scrub 3 captions, services 6 items, stats 4, story 3 scenes, selector 3–4 options, product 4 features, marquee 4 words, gallery 6 items, gallery3d 8 items, catalog 4–6 items, pricing 3 plans (one highlight), process 4 steps, testimonials 3, team 4, faq 4–5.`,
    ]
      .filter(Boolean)
      .join('\n');
    const res = await call({ user, schema, onProgress });
    const auto = !input.style || input.style === 'auto';
    applyTheme(site, res, { applyStyle: auto && res.style !== site.theme.style, applyPalette: auto, applyFonts: auto });
    if (res.brandName && !input.name) site.meta.name = res.brandName;
    if (res.nicheLabel) site.meta.nicheLabel = res.nicheLabel;
    if (res.imageStyle) site.meta.tone = res.imageStyle;
    site.meta.lang = input.lang || site.meta.lang;
    site.sections.forEach((s) => {
      if (s.type === 'nav') s.data.brand = site.meta.name;
      else if (s.type === 'footer') s.data.text = res.tagline || s.data.text;
      else if (res.sections && res.sections[s.type]) mergeSection(s, res.sections[s.type]);
    });
    const hero = site.sections.find((s) => s.type === 'hero');
    const nav = site.sections.find((s) => s.type === 'nav');
    if (hero && nav) nav.data.cta = hero.data.cta1;
    if (input.tagline && hero) hero.data.subtitle = input.tagline;
    return site;
  }

  /* Edita o site inteiro a partir de uma instrução livre */
  async function editSite(site, instruction, onProgress) {
    const schema = buildSchema(ALL_TYPES(), true);
    const current = {
      brandName: site.meta.name,
      nicheLabel: site.meta.nicheLabel,
      style: site.theme.style,
      palette: (({ bg, surface, text, muted, primary, accent, border }) => ({ bg, surface, text, muted, primary, accent, border }))(site.theme.colors),
      fonts: { display: site.theme.fonts.display, body: site.theme.fonts.body },
      order: site.sections.filter((s) => !['nav', 'footer'].includes(s.type) && !s.hidden).map((s) => s.type),
      sections: compact(site),
    };
    const user = `Here is the current website content as JSON:\n${JSON.stringify(current)}\n\nThe owner asks for this change (it may be in any language):\n"""${instruction}"""\n\nApply the change and return the COMPLETE updated website JSON. Keep everything the owner did not ask to change exactly as it is (same texts, same imageQuery). "order" lists the visible sections from top to bottom: add, remove or reorder section types only if asked; "hero" must stay first and "contact" last. Fill "sections" for every type in "order" (types not in "order" can be minimal). Keep the site language unless asked to translate. If the owner asks for new images, change the relevant imageQuery values.`;
    const res = await call({ user, schema, onProgress });
    // tema
    const styleChanged = res.style && res.style !== site.theme.style;
    applyTheme(site, res, { applyStyle: styleChanged, applyPalette: true, applyFonts: true });
    if (res.brandName) site.meta.name = res.brandName;
    if (res.nicheLabel) site.meta.nicheLabel = res.nicheLabel;
    if (res.imageStyle) site.meta.tone = res.imageStyle;
    // estrutura
    const order = (res.order || current.order).filter((t, i, a) => sectionSchemas()[t]);
    if (!order.includes('hero')) order.unshift('hero');
    if (!order.includes('contact')) order.push('contact');
    const pool = site.sections.filter((s) => !['nav', 'footer'].includes(s.type));
    const used = new Set();
    const next = [site.sections.find((s) => s.type === 'nav')];
    order.forEach((t) => {
      let sec = pool.find((s) => s.type === t && !used.has(s));
      if (!sec) sec = F.gen.newSection(site, t);
      sec.hidden = false;
      used.add(sec);
      if (res.sections && res.sections[t]) mergeSection(sec, res.sections[t]);
      next.push(sec);
    });
    next.push(site.sections.find((s) => s.type === 'footer'));
    site.sections = next.filter(Boolean);
    site.sections.forEach((s) => {
      if (s.type === 'nav') s.data.brand = site.meta.name;
      if (s.type === 'footer' && res.tagline) s.data.text = res.tagline;
    });
    return site;
  }

  async function test() {
    if (viaLink()) {
      try {
        await linkSample('Responda apenas: OK', { modelTier: 'quick' });
        return 'Claude da sua conta';
      } catch (e) {
        throw new Error(LINK_ERR[e && e.code] || (e && e.message) || 'Falha');
      }
    }
    const { Anthropic, c } = await client();
    const s = settings();
    try {
      const r = await c.messages.create({ model: s.model || DEFAULT_MODEL, max_tokens: 256, output_config: { effort: 'low' }, messages: [{ role: 'user', content: 'Responda apenas: OK' }] });
      return r.model || s.model;
    } catch (e) {
      throw friendly(e, Anthropic);
    }
  }

  F.ai = { hasKey, writeSite, editSite, test, loadSDK, buildSchema, initLink, viaLink };
})();
