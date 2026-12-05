/* Forja — inteligência artificial: qualquer IA, grátis ou paga, direto do navegador.
   Claude (SDK oficial em vendor/anthropic-sdk.min.js), Gemini (Google) e todas as que seguem o padrão OpenAI
   (ChatGPT, Groq, OpenRouter, Mistral, DeepSeek, Grok, Together, Cerebras, Ollama…).
   As chaves são do próprio usuário e ficam só no navegador dele. Se uma IA falhar, o Forja usa a próxima. */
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
    return active().length > 0;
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

  // ---------- qualquer IA: grátis ou paga ----------
  // kind: 'anthropic' (SDK oficial), 'gemini' (API do Google) ou o padrão OpenAI (/chat/completions), que quase todas as IAs aceitam.
  // Os modelos mudam o tempo todo: com o campo "Modelo" vazio, o Forja pergunta à IA quais ela tem e escolhe um sozinho.
  const PROV = [
    { id: 'gemini', name: 'Gemini (Google)', free: true, kind: 'gemini', key: /^AIza[\w-]{20,}$/, url: 'aistudio.google.com/apikey', def: 'gemini-2.5-flash', pref: [/^gemini-[\d.]+-flash$/, /^gemini-flash-latest$/, /flash(?!.*(lite|image|tts|live))/, /^gemini-[\d.]+-pro$/, /flash/, /pro/, /gemma/], drop: /embed|tts|image|imagen|veo|live|aqa|transcri|audio|robotics|computer|learnlm|nano|thinking-exp/ },
    { id: 'groq', name: 'Groq', free: true, base: 'https://api.groq.com/openai/v1', key: /^gsk_\w{20,}$/, url: 'console.groq.com/keys', def: 'openai/gpt-oss-120b', pref: [/gpt-oss-120b/, /70b|versatile/, /gpt-oss/, /kimi|qwen|llama|deepseek/], drop: /whisper|guard|tts|playai|distil|safeguard|orpheus|compound|allam/ },
    { id: 'openrouter', name: 'OpenRouter (centenas de IAs)', free: true, base: 'https://openrouter.ai/api/v1', key: /^sk-or-[\w-]{20,}$/, url: 'openrouter.ai/keys', def: 'openrouter/auto', pref: [/gpt-oss-120b:free$/, /deepseek.*(chat|v3|r1).*:free$/, /gemini.*flash.*:free$/, /llama-[\d.]+-70b.*:free$/, /qwen.*:free$/, /:free$/], drop: /vision|image|embed|audio|tts|guard/ },
    { id: 'mistral', name: 'Mistral', free: true, base: 'https://api.mistral.ai/v1', key: /^[A-Za-z0-9]{32}$/, guess: true, url: 'console.mistral.ai/api-keys', def: 'mistral-small-latest', pref: [/^mistral-small-latest$/, /^mistral-medium-latest$/, /^mistral-large-latest$/, /^mistral-(small|medium|large)/], drop: /embed|moderation|ocr|pixtral|voxtral|codestral|devstral|ministral-3b/ },
    { id: 'cerebras', name: 'Cerebras', free: true, base: 'https://api.cerebras.ai/v1', key: /^csk-[\w-]{20,}$/, url: 'cloud.cerebras.ai', def: 'gpt-oss-120b', pref: [/gpt-oss-120b/, /70b|235b|480b/, /qwen|llama|glm/] },
    { id: 'openai', name: 'ChatGPT (OpenAI)', free: false, base: 'https://api.openai.com/v1', key: /^sk-(?:proj-|svcacct-)?[\w-]{30,}$/, url: 'platform.openai.com/api-keys', def: 'gpt-4.1-mini', pref: [/^gpt-[\d.]+-mini$/, /^gpt-[\d.]+o?$/, /^gpt-/, /^o\d/], drop: /audio|realtime|tts|whisper|dall-e|image|embedding|moderation|transcribe|search|instruct|codex|davinci|babbage|nano|-\d{4}-\d\d-\d\d$|chat-latest/ },
    { id: 'anthropic', name: 'Claude (Anthropic)', free: false, kind: 'anthropic', key: /^sk-ant-[\w-]{20,}$/, url: 'console.anthropic.com', def: DEFAULT_MODEL, sugg: ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5'] },
    { id: 'deepseek', name: 'DeepSeek', free: false, base: 'https://api.deepseek.com/v1', key: /^sk-[a-f0-9]{32}$/, url: 'platform.deepseek.com/api_keys', def: 'deepseek-chat', maxOut: 8192, pref: [/^deepseek-chat$/, /deepseek/] },
    { id: 'xai', name: 'Grok (xAI)', free: false, base: 'https://api.x.ai/v1', key: /^xai-[\w-]{20,}$/, url: 'console.x.ai', def: 'grok-3-mini', pref: [/^grok-[\d.]+-(fast|mini)/, /^grok-[\d.]+$/, /grok/], drop: /image|vision|imagine|video/ },
    { id: 'together', name: 'Together AI', free: false, base: 'https://api.together.xyz/v1', key: /^(?:tgp_v\d_[\w-]{20,}|[a-f0-9]{64})$/, url: 'api.together.ai/settings/api-keys', def: 'meta-llama/Llama-3.3-70B-Instruct-Turbo', pref: [/gpt-oss-120b/, /70b.*instruct/i, /deepseek-v3/i, /qwen.*instruct/i, /instruct/i], drop: /vision|image|embed|guard|flux|whisper|rerank|audio|tts/i },
    { id: 'custom', name: 'Outra IA', free: null, url: '', def: '' },
  ];
  const PBY = Object.fromEntries(PROV.map((p) => [p.id, p]));
  const GEM = 'https://generativelanguage.googleapis.com/v1beta';

  // configuração salva: { ai: { keys:{id:chave}, models:{id:modelo}, primary, customBase, customName } } (+ apiKey/model antigos da Claude)
  function conf(s) {
    s = s || settings();
    const a = s.ai || {};
    const keys = Object.assign({}, a.keys || {});
    const models = Object.assign({}, a.models || {});
    if (!keys.anthropic && s.apiKey) keys.anthropic = s.apiKey;
    if (!models.anthropic && s.model && /^claude/.test(s.model)) models.anthropic = s.model;
    return { keys, models, primary: a.primary || 'auto', customBase: a.customBase || '', customName: a.customName || '' };
  }
  // reconhece a IA pela chave
  function detect(key) {
    const k = String(key || '').trim();
    if (!k) return null;
    // DeepSeek (sk- + 32 letras/números) é mais específica que a do ChatGPT: confere primeiro
    const p = (PBY.deepseek.key.test(k) && PBY.deepseek) || PROV.find((x) => x.key && x.key.test(k));
    return p ? { id: p.id, name: p.name, guess: !!p.guess } : null;
  }
  // IAs prontas para usar, na ordem em que o Forja tenta
  function active(s) {
    const c = conf(s);
    const out = [];
    PROV.forEach((p) => {
      const key = String(c.keys[p.id] || '').trim();
      if (p.id === 'custom') {
        const base = String(c.customBase || '').trim().replace(/\/+$/, '');
        if (!/^https?:\/\/\S+/.test(base)) return;
        out.push(Object.assign({}, p, { key, base, model: String(c.models.custom || '').trim(), name: c.customName ? c.customName + ' (sua IA)' : p.name }));
        return;
      }
      if (!key) return;
      out.push(Object.assign({}, p, { key, model: String(c.models[p.id] || '').trim() }));
    });
    const i = out.findIndex((p) => p.id === c.primary);
    if (i > 0) out.unshift(out.splice(i, 1)[0]);
    return out;
  }
  function label() {
    if (viaLink()) return 'Claude da sua conta';
    const A = active();
    if (!A.length) return '';
    const m = A[0].model || (autoCache()[A[0].id] || {}).model || '';
    return A[0].name.replace(/ \(.*\)$/, '') + (m ? ' · ' + m.replace(/^.*\//, '') : '') + (A.length > 1 ? ` + ${A.length - 1} reserva${A.length > 2 ? 's' : ''}` : '');
  }
  let lastUsed = '';

  // modelos descobertos (fica guardado: não pergunta toda vez)
  const autoCache = () => u.store.get('aiAuto', {}) || {};
  function autoSave(id, patch) {
    const all = autoCache();
    all[id] = Object.assign({}, all[id] || {}, patch, { at: Date.now() });
    u.store.set('aiAuto', all);
  }
  const NOT_CHAT = /embed|whisper|tts|moderation|dall-e|rerank|guard|speech|transcri/i;
  function pickModel(p, ids, bad) {
    bad = bad || [];
    let ok = (ids || []).filter((id) => id && !bad.includes(id) && !NOT_CHAT.test(id) && !(p.drop && p.drop.test(id)));
    if (p.id === 'openrouter') {
      const fr = ok.filter((i) => /:free$/.test(i));
      if (fr.length) ok = fr;
    }
    const ver = (id) => {
      const m = String(id).replace(/^[^/]*\//, '').match(/(\d+(?:\.\d+)?)/);
      return m ? parseFloat(m[1]) : 0;
    };
    const pen = (id) => (/preview|-exp|experimental|beta|alpha/i.test(id) ? 1 : 0);
    for (const re of p.pref || []) {
      const c = ok.filter((i) => re.test(i));
      if (c.length) return c.sort((a, b) => pen(a) - pen(b) || ver(b) - ver(a) || a.length - b.length)[0];
    }
    return ok[0] || '';
  }

  // ---------- conversa com a internet (com mensagens claras) ----------
  function tagErr(kind, msg, extra) {
    const e = new Error(msg);
    e.kind = kind;
    return Object.assign(e, extra || {});
  }
  const NET_MSG = 'não consegui conectar (sem internet, ou esta IA não aceita uso direto pelo navegador — Gemini, Groq e OpenRouter aceitam).';
  async function req(url, opt, ms) {
    const ctl = new AbortController();
    const outer = opt && opt.signal;
    const stop = () => ctl.abort();
    if (outer) outer.aborted ? ctl.abort() : outer.addEventListener('abort', stop, { once: true });
    const tm = ms ? setTimeout(() => ctl.abort(), ms) : 0;
    try {
      return await fetch(url, Object.assign({}, opt, { signal: ctl.signal }));
    } catch (e) {
      if (outer && outer.aborted) throw e;
      if (tm && ctl.signal.aborted) throw tagErr('net', 'a IA demorou demais para responder.');
      throw tagErr('net', NET_MSG);
    } finally {
      if (tm) clearTimeout(tm);
      if (outer) outer.removeEventListener('abort', stop);
    }
  }
  function errFrom(status, raw) {
    let m = raw || '';
    try {
      const j = JSON.parse(raw);
      const e = Array.isArray(j) ? j[0] && j[0].error : j.error;
      m = (e && (e.message || (typeof e === 'string' ? e : ''))) || j.message || j.detail || raw;
      if (typeof m !== 'string') m = JSON.stringify(m);
    } catch (x) {}
    const t = String(m).slice(0, 400);
    const short = t.replace(/\s+/g, ' ').slice(0, 140);
    if (status === 401 || status === 403 || /api[_ ]?key[_ ]?invalid|invalid api key|incorrect api key|invalid_api_key|unauthori[sz]ed|authentication/i.test(t)) return tagErr('auth', 'chave inválida ou sem permissão. Confira se copiou a chave inteira.', { status, raw: t });
    if (status === 402 || /insufficient.?(credit|balance|funds|quota)|no credits|billing|payment required|exceeded your current quota/i.test(t)) return tagErr('credit', 'sem créditos ou saldo nesta conta.', { status, raw: t });
    if (status === 413 || /request too large|context.length|maximum context|too many tokens|tokens? per minute|reduce the length/i.test(t)) return tagErr('big', 'o pedido ficou grande demais para esta IA (no plano grátis o limite é menor).', { status, raw: t });
    if (status === 429 || /rate.?limit|resource.?exhausted|quota/i.test(t)) return tagErr('rate', 'limite de uso atingido (no plano grátis, espere 1 minuto).', { status, raw: t });
    if (status === 404 || /model.{0,60}(not found|does not exist|not exist|decommission|deprecat|no longer|unknown|not supported|invalid|unavailable)|no endpoints found|unknown model|invalid model/i.test(t)) return tagErr('model', 'modelo não encontrado.', { status, raw: t });
    if (status >= 500) return tagErr('server', `a IA está com problema agora (${status}).`, { status, raw: t });
    return tagErr('other', `erro ${status || '?'}${short ? ': ' + short : ''}`, { status, raw: t });
  }
  async function httpErr(r) {
    let raw = '';
    try {
      raw = await r.text();
    } catch (e) {}
    return errFrom(r.status, raw);
  }
  // lê "data: {...}" (streaming) linha por linha
  async function readSSE(r, onData) {
    if (!r.body || !r.body.getReader) {
      const t = await r.text();
      t.split('\n').forEach((l) => feed(l));
      return;
    }
    const rd = r.body.getReader();
    const dec = new TextDecoder();
    let buf = '';
    function feed(line) {
      line = line.trim();
      if (!line.startsWith('data:')) return;
      const d = line.slice(5).trim();
      if (!d || d === '[DONE]') return;
      let j;
      try {
        j = JSON.parse(d);
      } catch (e) {
        return;
      }
      if (j && j.error) throw errFrom(j.error.code || j.error.status || 0, JSON.stringify(j));
      onData(j);
    }
    for (;;) {
      const { value, done } = await rd.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i);
        buf = buf.slice(i + 1);
        feed(line);
      }
    }
    if (buf) feed(buf);
  }
  const isSSE = (r) => /event-stream/i.test(r.headers.get('content-type') || '');
  function authHdr(p) {
    const h = { 'content-type': 'application/json' };
    if (p.key) h.authorization = 'Bearer ' + p.key;
    if (p.id === 'openrouter') h['x-title'] = 'Forja';
    return h;
  }

  // ---------- quais modelos a IA tem ----------
  async function listModels(p, signal) {
    const c = autoCache()[p.id];
    if (c && c.ids && c.ids.length && Date.now() - c.at < 864e5 && c.key === keyTag(p)) return c.ids;
    let ids = [];
    if (p.kind === 'anthropic') ids = p.sugg.slice();
    else if (p.kind === 'gemini') {
      const r = await req(`${GEM}/models?pageSize=1000&key=${encodeURIComponent(p.key)}`, { signal }, 15000);
      if (!r.ok) throw await httpErr(r);
      const j = await r.json();
      ids = (j.models || []).filter((m) => !m.supportedGenerationMethods || m.supportedGenerationMethods.includes('generateContent')).map((m) => String(m.name || '').replace(/^models\//, ''));
    } else {
      const r = await req(p.base + '/models', { headers: authHdr(p), signal }, 15000);
      if (!r.ok) throw await httpErr(r);
      const j = await r.json();
      ids = (Array.isArray(j) ? j : j.data || j.models || []).map((m) => (typeof m === 'string' ? m : m.id || m.name)).filter(Boolean);
    }
    autoSave(p.id, { ids: ids.slice(0, 600), key: keyTag(p) });
    return ids;
  }
  const keyTag = (p) => (p.key || p.base || '').slice(-6);
  async function resolveModel(p, signal) {
    if (p.model) return p.model;
    const c = autoCache()[p.id];
    if (c && c.model && c.key === keyTag(p) && Date.now() - c.at < 3 * 864e5) return c.model;
    let m = '';
    try {
      m = pickModel(p, await listModels(p, signal));
    } catch (e) {
      if (e.kind === 'auth') throw e;
    }
    m = m || p.def;
    if (!m) throw tagErr('model', 'escreva o nome do modelo desta IA em Configurações.');
    autoSave(p.id, { model: m, key: keyTag(p) });
    return m;
  }
  async function altModel(p, tried, signal) {
    let ids = [];
    try {
      ids = await listModels(p, signal);
    } catch (e) {}
    const m = pickModel(p, ids, tried) || (!tried.includes(p.def) ? p.def : '');
    return m && !tried.includes(m) ? m : '';
  }

  // ---------- formato da resposta para IAs sem "saída estruturada" ----------
  function shapeText(schema) {
    const lists = [];
    const walk = (s) => {
      if (!s) return '...';
      if (s.enum) {
        if (s.enum.length <= 6) return s.enum.join(' | ');
        const k = s.enum.join(',');
        let i = lists.findIndex((l) => l.k === k);
        if (i < 0) i = lists.push({ k, v: s.enum }) - 1;
        return 'one of LIST' + (i + 1);
      }
      if (s.type === 'object') {
        const o = {};
        for (const k in s.properties) o[k] = walk(s.properties[k]);
        return o;
      }
      if (s.type === 'array') return [walk(s.items)];
      if (s.type === 'number') return 0;
      if (s.type === 'boolean') return false;
      return '...';
    };
    return (
      '\n\nReply with ONLY one valid JSON object (no markdown fences, no comments, no text before or after it) with exactly this shape. Every key must be present; replace "..." and 0 with real content; arrays must have the item counts asked above (the shape shows one item):\n' +
      JSON.stringify(walk(schema)) +
      lists.map((l, i) => `\nLIST${i + 1}: ${l.v.join(', ')}`).join('')
    );
  }
  const JSON_RULE = '\n\nAnswer with a single valid JSON object only.';
  // conserta o que IAs menores erram: número como texto, lista como objeto, opção inventada
  function fit(v, s) {
    if (v == null || !s) return undefined;
    if (s.enum) {
      if (s.enum.includes(v)) return v;
      const f = s.enum.find((x) => String(x).toLowerCase() === String(v).toLowerCase().trim());
      return f;
    }
    if (s.type === 'string') return typeof v === 'string' ? v : typeof v === 'number' || typeof v === 'boolean' ? String(v) : undefined;
    if (s.type === 'number') {
      if (typeof v === 'number' && isFinite(v)) return v;
      const n = parseFloat(String(v).replace(/[^\d.,-]/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'));
      return isFinite(n) ? n : undefined;
    }
    if (s.type === 'boolean') return typeof v === 'boolean' ? v : /^(true|sim|yes|1)$/i.test(String(v)) ? true : /^(false|nao|não|no|0)$/i.test(String(v)) ? false : undefined;
    if (s.type === 'array') {
      const a = Array.isArray(v) ? v : typeof v === 'object' ? [v] : s.items && s.items.type === 'string' && typeof v === 'string' ? v.split(/\s*[,;]\s*/) : null;
      return a ? a.map((x) => fit(x, s.items)).filter((x) => x !== undefined) : undefined;
    }
    if (s.type === 'object') {
      if (typeof v !== 'object' || Array.isArray(v)) return undefined;
      const o = {};
      for (const k in s.properties) {
        const r = fit(v[k], s.properties[k]);
        if (r !== undefined) o[k] = r;
      }
      return o;
    }
    return v;
  }
  function normalize(res, schema) {
    if (!res || typeof res !== 'object') return res;
    if (res.website && typeof res.website === 'object' && !res.sections) res = res.website;
    const secS = schema.properties && schema.properties.sections;
    if (secS && !res.sections) {
      const o = {};
      Object.keys(secS.properties).forEach((t) => res[t] && typeof res[t] === 'object' && (o[t] = res[t]));
      if (Object.keys(o).length) res.sections = o;
    }
    return fit(res, schema) || res;
  }

  // ---------- cada tipo de IA ----------
  async function client(key) {
    const mod = await loadSDK();
    const Anthropic = mod.default || mod.Anthropic;
    if (!key) throw new Error('Configure a chave de uma IA em Configurações.');
    return { Anthropic, c: new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true, maxRetries: 1 }) };
  }
  function claudeErr(e, Anthropic) {
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return tagErr('auth', 'chave inválida ou sem permissão para este modelo.');
    if (e instanceof Anthropic.NotFoundError) return tagErr('model', 'modelo não encontrado para esta chave.');
    if (e instanceof Anthropic.RateLimitError) return tagErr('rate', 'limite de uso atingido. Aguarde um pouco.');
    if (e instanceof Anthropic.APIConnectionError) return tagErr('net', 'sem conexão com a Anthropic. Verifique sua internet.');
    if (e instanceof Anthropic.APIError) return /credit|balance|billing/i.test(e.message || '') ? tagErr('credit', 'sem créditos nesta conta.') : (e.status || 0) >= 500 ? tagErr('server', `a IA está com problema agora (${e.status}).`) : tagErr('other', `erro da API (${e.status || '?'}): ${e.message}`);
    return e;
  }
  async function claudeCall(p, model, user, schema, onProgress, signal) {
    const { Anthropic, c } = await client(p.key);
    const s = settings();
    const base = { model, max_tokens: 64000, system: systemPrompt(), messages: [{ role: 'user', content: user }] };
    const fallbackable = ['claude-opus-5-5', 'claude-sonnet-5-5'].includes(model);
    const params = Object.assign({}, base, { output_config: { effort: s.effort || 'medium', format: { type: 'json_schema', schema } } });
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
        p2.messages = [{ role: 'user', content: user + shapeText(schema) }];
        try {
          msg = await runStream(c, p2, onProgress, signal);
        } catch (e2) {
          throw claudeErr(e2, Anthropic);
        }
      } else throw claudeErr(e, Anthropic);
    }
    if (msg.stop_reason === 'refusal') {
      const cat = msg.stop_details && msg.stop_details.category;
      throw tagErr('refusal', 'A IA recusou este pedido' + (cat ? ` (${cat})` : '') + '. Tente reformular a descrição do negócio.', { final: true });
    }
    if (msg.stop_reason === 'max_tokens') throw tagErr('long', 'a resposta ficou longa demais.');
    return parseJSON((msg.content || []).filter((b) => b.type === 'text').map((b) => b.text).join(''));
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
  // padrão OpenAI: ChatGPT, Groq, OpenRouter, Mistral, DeepSeek, Grok, Together, Cerebras, Ollama, LM Studio…
  async function oaiCall(p, model, sys, user, onProgress, signal, quick) {
    const body = { model, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }], stream: !quick };
    if (!quick) body.response_format = { type: 'json_object' };
    if (p.maxOut && !quick) body.max_tokens = p.maxOut;
    for (let tries = 0; tries < 6; tries++) {
      const r = await req(p.base + '/chat/completions', { method: 'POST', headers: authHdr(p), body: JSON.stringify(body), signal }, quick ? 45000 : 0);
      if (r.ok) {
        let text = '',
          finish = '',
          n = 0;
        const take = (j) => {
          const ch = (j.choices && j.choices[0]) || {};
          const d = ch.delta || ch.message || {};
          const piece = typeof d.content === 'string' ? d.content : Array.isArray(d.content) ? d.content.map((x) => x.text || '').join('') : '';
          text += piece;
          n += piece.length + String(d.reasoning || d.reasoning_content || '').length;
          if (ch.finish_reason) finish = ch.finish_reason;
          if (n && onProgress) onProgress(text.length || n);
        };
        if (isSSE(r)) await readSSE(r, take);
        else take(await r.json());
        if (quick) return text;
        if (finish === 'length') throw tagErr('long', 'a resposta ficou longa demais.');
        if (finish === 'content_filter') throw tagErr('refusal', 'a IA bloqueou a resposta.');
        if (!text.trim()) throw tagErr('format', 'a IA respondeu vazio.');
        return parseJSON(text);
      }
      const e = await httpErr(r);
      const m = e.raw || '';
      if (r.status === 400 || r.status === 422) {
        if (body.response_format && /response_format|json_object|json mode|json_schema|structured|json output/i.test(m)) { delete body.response_format; continue; }
        if (body.max_tokens && /max_tokens/i.test(m)) { body.max_completion_tokens = body.max_tokens; delete body.max_tokens; continue; }
        if (body.max_completion_tokens && /max_completion_tokens/i.test(m)) { delete body.max_completion_tokens; continue; }
        if (body.stream && /stream/i.test(m)) { body.stream = false; continue; }
        if (body.messages.length > 1 && /system|developer|role/i.test(m)) { body.messages = [{ role: 'user', content: sys + '\n\n' + user }]; continue; }
      }
      throw e;
    }
    throw tagErr('other', 'a IA não aceitou o pedido.');
  }
  // Gemini (Google): tem plano grátis
  async function gemCall(p, model, sys, user, onProgress, signal, quick) {
    const m = String(model).replace(/^models\//, '');
    const url = `${GEM}/models/${encodeURIComponent(m)}:${quick ? 'generateContent?' : 'streamGenerateContent?alt=sse&'}key=${encodeURIComponent(p.key)}`;
    const body = { systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: quick ? {} : { responseMimeType: 'application/json', maxOutputTokens: 32768 } };
    for (let tries = 0; tries < 4; tries++) {
      const r = await req(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal }, quick ? 45000 : 0);
      if (r.ok) {
        let text = '',
          finish = '',
          block = '';
        const take = (j) => {
          if (j.promptFeedback && j.promptFeedback.blockReason) block = j.promptFeedback.blockReason;
          const c = (j.candidates && j.candidates[0]) || {};
          ((c.content && c.content.parts) || []).forEach((pt) => {
            if (pt.text && !pt.thought) text += pt.text;
          });
          if (c.finishReason) finish = c.finishReason;
          onProgress && text && onProgress(text.length);
        };
        if (isSSE(r)) await readSSE(r, take);
        else {
          const j = await r.json();
          (Array.isArray(j) ? j : [j]).forEach(take);
        }
        if (block) throw tagErr('refusal', 'o Gemini bloqueou este pedido (' + block + ').');
        if (quick) return text;
        if (finish === 'MAX_TOKENS') throw tagErr('long', 'a resposta ficou longa demais.');
        if (/SAFETY|PROHIBITED|RECITATION|BLOCKLIST|SPII/.test(finish) && !text.trim()) throw tagErr('refusal', 'o Gemini bloqueou a resposta (' + finish + ').');
        if (!text.trim()) throw tagErr('format', 'a IA respondeu vazio.');
        return parseJSON(text);
      }
      const e = await httpErr(r);
      const t = e.raw || '';
      if (r.status === 400) {
        if (body.generationConfig.responseMimeType && /response_?mime_?type|json mode/i.test(t)) { delete body.generationConfig.responseMimeType; continue; }
        if (body.generationConfig.maxOutputTokens && /max_?output_?tokens/i.test(t)) { delete body.generationConfig.maxOutputTokens; continue; }
        if (body.systemInstruction && /system_?instruction|developer instruction/i.test(t)) { delete body.systemInstruction; body.contents[0].parts[0].text = sys + '\n\n' + user; continue; }
      }
      throw e;
    }
    throw tagErr('other', 'o Gemini não aceitou o pedido.');
  }

  // uma IA: tenta outro modelo dela quando o modelo sumiu, bateu o limite ou ficou sem crédito (OpenRouter tem modelos grátis)
  async function callOne(p, { user, schema, onProgress, signal }) {
    const prog = (n) => onProgress && onProgress(n, p.name.replace(/ \(.*\)$/, ''));
    let model = await resolveModel(p, signal);
    const tried = [];
    for (let i = 0; i < 3; i++) {
      try {
        let res;
        if (p.kind === 'anthropic') res = await claudeCall(p, model, user, schema, prog, signal);
        else if (p.kind === 'gemini') res = await gemCall(p, model, systemPrompt() + JSON_RULE, user + shapeText(schema), prog, signal);
        else res = await oaiCall(p, model, systemPrompt() + JSON_RULE, user + shapeText(schema), prog, signal);
        if (!p.model && tried.length) autoSave(p.id, { model, key: keyTag(p) });
        lastUsed = p.name.replace(/ \(.*\)$/, '') + ' · ' + String(model).replace(/^.*\//, '');
        return res;
      } catch (e) {
        const swap = e.kind === 'model' || e.kind === 'big' || (e.kind === 'rate' && p.kind !== 'anthropic') || (e.kind === 'credit' && p.id === 'openrouter') || (e.kind === 'format' && p.kind !== 'anthropic');
        if (!swap || p.id === 'custom' || p.kind === 'anthropic' || (signal && signal.aborted)) throw e;
        tried.push(model);
        const alt = await altModel(p, tried, signal);
        if (!alt) throw e;
        console.warn('[Forja] ' + p.name + ': ' + e.message + ' Tentando o modelo ' + alt);
        model = alt;
      }
    }
    throw tagErr('other', 'nenhum modelo desta IA respondeu.');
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
- NEVER invent facts: no testimonials or reviews, no statistics or numbers about customers/years/awards, no team members, no FAQ answers about policies. Those sections are filled by the owner with real data, so leave testimonials, faq, stats and team out of "order" and out of "sections". Prices are realistic placeholders the owner will edit and use the local currency of the language/location.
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

  // ---------- chamada principal: a primeira IA que funcionar (as outras ficam de reserva) ----------
  async function call({ user, schema, onProgress, signal }) {
    if (viaLink()) {
      const prompt = systemPrompt() + '\n\n' + user + '\n\nReply with ONLY one JSON object (no markdown fences, no comments) that matches this JSON Schema exactly, with every property present:\n' + JSON.stringify(schema);
      try {
        const res = await linkSample.json(prompt, { modelTier: 'default', cache: false, signal, onText: ({ text }) => onProgress && onProgress(text.length, 'Claude') });
        if (!res || typeof res !== 'object' || Array.isArray(res)) throw { code: 'invalid_json' };
        lastUsed = 'Claude da sua conta';
        return res;
      } catch (e) {
        throw new Error(LINK_ERR[e && e.code] || (e && e.message) || 'A IA não respondeu. Tente de novo.');
      }
    }
    const list = active();
    if (!list.length) throw new Error('Coloque a chave de uma IA em Configurações (tem opções grátis, como Gemini e Groq).');
    const errs = [];
    for (const p of list) {
      try {
        return normalize(await callOne(p, { user, schema, onProgress, signal }), schema);
      } catch (e) {
        if ((signal && signal.aborted) || (e && e.name === 'AbortError')) throw e;
        if (e && e.final) throw e;
        const who = p.name.replace(/ \(.*\)$/, '');
        errs.push(who + ': ' + ((e && e.message) || 'falhou'));
        if (list.length > 1) console.warn('[Forja] ' + who + ' falhou, passando para a próxima IA:', e && e.message);
      }
    }
    throw new Error(errs.length > 1 ? 'Nenhuma das suas IAs respondeu. ' + errs.join(' · ') : errs[0].charAt(0).toUpperCase() + errs[0].slice(1));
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
    // IAs menores às vezes esquecem campos: o que faltar continua como estava
    const fill = (from, to) => {
      if (!from || !to || typeof from !== 'object' || typeof to !== 'object' || Array.isArray(from) !== Array.isArray(to)) return;
      if (Array.isArray(from)) return to.forEach((it, i) => from.length && fill(from[i % from.length], it));
      for (const k in from) {
        if (to[k] === undefined) to[k] = from[k];
        else if (to[k] && typeof to[k] === 'object') fill(from[k], to[k]);
      }
    };
    fill(old, nd);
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

  /* Para um negócio que o Forja não conhece: escreve o que o app, o sistema e o banco de dados dele devem fazer */
  async function suggestParts(niche, kinds) {
    const schema = obj({ app: str, sys: str, db: str });
    const user = [
      `Business type: ${niche}`,
      'Write, in Brazilian Portuguese, what each part of this business should do. Each text is one or two plain sentences (max 45 words), as a short brief the owner would type.',
      'app = a mobile app for the customers. Use common words such as: receber avisos, agendar, fazer pedido, ver o cardápio, pedir orçamento, fazer pré-matrícula, falar no WhatsApp, ver como chegar, Instagram, compartilhar. No login, no chat.',
      'sys = a system for the team. Use words such as: agendamento de horários, pedidos online, reserva de mesas, pedidos de orçamento, loja com carrinho, formulário de inscrição.',
      'db = what to store. Format: "Cadastro de X, Y e Z." using plural nouns such as clientes, alunos, pacientes, produtos, pedidos, estoque, imóveis, veículos, eventos, sócios.',
      `Fill all three keys; the ones needed now are: ${kinds.join(', ')}.`,
    ].join('\n');
    const r = await call({ user, schema });
    const out = {};
    ['app', 'sys', 'db'].forEach((k) => {
      const t = String((r && r[k]) || '').replace(/\s+/g, ' ').trim().slice(0, 400);
      if (t.length >= 12) out[k] = t;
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
      `Counts: pages = keep the same number of pages (each page: a 2–5 word title and one sentence), manifesto 1 paragraph of 35–55 words, scrub 3 captions, services 6 items, story 3 scenes, selector 3–4 options, product 4 features, marquee 4 words, gallery 6 items, gallery3d 8 items, catalog 4–6 items, pricing 3 plans (one highlight), process 4 steps. Never write testimonials, statistics, team members or FAQ answers: they are filled by the owner with real data.`,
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
    // ordem que a IA mandou; se vier vazia ou estranha (IAs menores erram), fica a ordem atual
    const REAL = F.gen.REAL_ONLY || [];
    const valid = (Array.isArray(res.order) ? res.order : []).filter((t, i, a) => sectionSchemas()[t] && a.indexOf(t) === i && !REAL.includes(t));
    const order = valid.length >= Math.min(2, current.order.length) && valid.length ? valid : current.order.filter((t) => !REAL.includes(t));
    // o que a IA não escreve (agenda, pedidos, vídeo, app…) continua no mesmo lugar
    current.order.forEach((t, idx) => {
      if ((sectionSchemas()[t] && !REAL.includes(t)) || order.includes(t)) return;
      const nextT = current.order.slice(idx + 1).find((x) => order.includes(x));
      order.splice(nextT ? order.indexOf(nextT) : order.length, 0, t);
    });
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
      if (res.sections && res.sections[t] && !REAL.includes(t)) mergeSection(sec, res.sections[t]);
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

  // testa cada IA colocada: diz qual funciona, com qual modelo, e guarda a lista de modelos dela
  async function testOne(p) {
    let model = await resolveModel(p);
    const tried = [];
    for (let i = 0; i < 3; i++) {
      try {
        if (p.kind === 'anthropic') {
          const { Anthropic, c } = await client(p.key);
          try {
            const r = await c.messages.create({ model, max_tokens: 256, output_config: { effort: 'low' }, messages: [{ role: 'user', content: 'Responda apenas: OK' }] });
            model = r.model || model;
          } catch (e) {
            throw claudeErr(e, Anthropic);
          }
        } else if (p.kind === 'gemini') await gemCall(p, model, 'Você é um teste.', 'Responda apenas: OK', null, null, true);
        else await oaiCall(p, model, 'Você é um teste.', 'Responda apenas: OK', null, null, true);
        if (!p.model) autoSave(p.id, { model, key: keyTag(p) });
        return { id: p.id, name: p.name.replace(/ \(.*\)$/, ''), ok: true, model };
      } catch (e) {
        const swap = ['model', 'rate', 'big', 'format'].includes(e.kind) || (e.kind === 'credit' && p.id === 'openrouter');
        if (!swap || p.kind === 'anthropic' || p.id === 'custom') throw e;
        tried.push(model);
        const alt = await altModel(p, tried);
        if (!alt) throw e;
        model = alt;
      }
    }
    throw tagErr('other', 'nenhum modelo respondeu.');
  }
  async function testAll() {
    if (viaLink()) {
      try {
        await linkSample('Responda apenas: OK', { modelTier: 'quick' });
        return [{ id: 'link', name: 'Claude da sua conta', ok: true, model: '' }];
      } catch (e) {
        return [{ id: 'link', name: 'Claude', ok: false, msg: LINK_ERR[e && e.code] || (e && e.message) || 'Falha' }];
      }
    }
    const list = active();
    const out = [];
    for (const p of list) {
      try {
        out.push(await testOne(p));
      } catch (e) {
        out.push({ id: p.id, name: p.name.replace(/ \(.*\)$/, ''), ok: false, msg: (e && e.message) || 'falhou' });
      }
    }
    return out;
  }
  // compatível com o botão antigo: devolve o nome do modelo da primeira que funcionar
  async function test() {
    const r = await testAll();
    if (!r.length) throw new Error('Coloque a chave de uma IA primeiro.');
    const ok = r.find((x) => x.ok);
    if (!ok) throw new Error(r.map((x) => x.name + ': ' + x.msg).join(' · '));
    return ok.name + (ok.model ? ' · ' + ok.model : '');
  }
  // modelos conhecidos de uma IA (para sugerir no campo "Modelo")
  function knownModels(id) {
    const p = PBY[id];
    if (!p) return [];
    const c = autoCache()[id] || {};
    const ids = (c.ids || p.sugg || []).filter((x) => !NOT_CHAT.test(x) && !(p.drop && p.drop.test(x)));
    const best = c.model ? [c.model] : [];
    return Array.from(new Set(best.concat(id === 'openrouter' ? ids.filter((x) => /:free$/.test(x)).concat(ids) : ids))).slice(0, 60);
  }

  F.ai = { suggestParts, hasKey, writeSite, editSite, test, testAll, loadSDK, buildSchema, initLink, viaLink, PROV, detect, active, label, knownModels, conf, last: () => lastUsed, _fit: fit, _shape: shapeText, _pick: pickModel };
})();
