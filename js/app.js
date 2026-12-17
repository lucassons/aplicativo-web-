/* Forja — aplicação: assistente de criação, geração, meus sites, configurações e exportação */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const I = (n) => F.icon(n);
  const esc = u.esc;
  const E = F.editor;

  const state = { level: 'avancado', style: 'auto', uploads: [], parts: { site: true, app: false, sys: true, db: false }, login: false, who: 'all' };

  function icons(root = document) {
    $$('[data-icon]', root).forEach((el) => {
      el.innerHTML = I(el.dataset.icon);
      el.removeAttribute('data-icon');
    });
  }

  // ---------------- navegação ----------------
  // altura real do topo (o estúdio ocupa o resto da tela)
  function topH() {
    const t = document.querySelector('.top');
    if (t) document.documentElement.style.setProperty('--toph', t.offsetHeight + 'px');
  }
  window.addEventListener('resize', () => topH());
  function go(view) {
    topH();
    $$('.view').forEach((v) => v.classList.toggle('on', v.id === 'view-' + view));
    $$('.top-nav [data-go]').forEach((b) => b.classList.toggle('on', b.dataset.go === view || (view === 'studio' && b.dataset.go === 'create' && false)));
    document.body.dataset.view = view;
    if (view === 'sites') renderSites();
    // voltou para Criar: a lista de bancos de dados pode ter mudado
    if (view === 'create' && $('#q-parts')) renderQopts();
    if (view === 'studio') requestAnimationFrame(() => E.fit());
    if (view !== 'studio') window.scrollTo(0, 0);
    try {
      history.replaceState(null, '', view === 'create' ? '#criar' : view === 'sites' ? '#meus-sites' : '#estudio');
    } catch (e) {}
  }

  // ---------------- assistente ----------------
  function renderLevels() {
    const meter = { basico: 1, intermediario: 2, avancado: 3, personalizado: 4 };
    $('#levels').innerHTML = Object.entries(F.gen.LEVELS)
      .map(([k, v]) => `<button type="button" class="lv${state.level === k ? ' on' : ''}" data-level="${k}"><span class="tag">${esc(v.tag)}</span><b>${esc(v.name)}</b><div class="meter">${[1, 2, 3, 4].map((i) => `<i class="${i <= meter[k] ? 'f' : ''}"></i>`).join('')}</div><p>${esc(v.desc)}</p><ul>${v.features.map((f) => `<li>${I('check')}${esc(f)}</li>`).join('')}</ul></button>`)
      .join('');
    $('#st-custom').hidden = state.level !== 'personalizado';
    renderQuickLv();
  }
  // as 4 partes: Site, Aplicativo, Sistema e Banco de dados (cada uma com o seu prompt)
  const PART_NAME = { site: 'site', app: 'app', sys: 'sistema', db: 'banco de dados' };
  const ptxt = (k) => (($('#q-p-' + k) || {}).value || '').trim();
  // o tipo de negócio, pelo que está escrito (nome do nicho, prompt principal ou prompts das partes)
  function nicheNow() {
    const f = $('#wizard');
    const typed = [($('#quick-cmd') || {}).value, f && (f.elements.namedItem('niche') || {}).value, ptxt('app'), ptxt('sys'), ptxt('db')].filter(Boolean).join(' . ');
    return F.niches.detect(typed);
  }
  const nicheKey = () => u.norm([($('#quick-cmd') || {}).value, ptxt('app'), ptxt('sys'), ptxt('db')].join(' ')).slice(0, 400);
  /* Cada criação vale só para o que foi pedido NELA.
     1) Escreveu dois negócios diferentes (ex.: escola na caixa principal e advocacia no prompt do app)? Vale o que foi escrito por último; o outro é limpo.
     2) Depois de criar, os campos são limpos: nada do negócio anterior vai para o próximo. */
  const BOXES = ['#quick-cmd', '#q-p-app', '#q-p-sys', '#q-p-db'];
  const BOX_NAME = { '#quick-cmd': 'caixa principal', '#q-p-app': 'prompt do app', '#q-p-sys': 'prompt do sistema', '#q-p-db': 'prompt do banco de dados' };
  function resolveConflicts() {
    const edit = state.edit || {};
    const mp = F.maps.parse(($('#quick-cmd') || {}).value || '');
    const items = BOXES.map((sel) => ({ sel, v: (($(sel) || {}).value || '').trim() }))
      .filter((x) => x.v && !(x.sel === '#quick-cmd' && mp.isMaps))
      .filter((x) => x.sel === '#quick-cmd' || state.parts[{ '#q-p-app': 'app', '#q-p-sys': 'sys', '#q-p-db': 'db' }[x.sel]])
      .map((x) => {
        // só o começo do texto, sem as palavras de "tipo de criação" (app, site, WhatsApp, login…): o negócio vem logo no início
        const head = x.v.replace(/\b(?:app|aplicativos?|sistema|site|plataforma|painel|banco de dados|whats ?app|instagram|login|e-?mail|online|digital|pwa)\b/gi, ' ').replace(/\s+/g, ' ').trim().slice(0, 70);
        const d = F.niches.detect(head);
        // precisa ser um tipo de negócio concreto (escola, advocacia, boutique…), não uma palavra solta
        const firm = d.known && d.niche && !['generic', 'tech'].includes(d.archetype);
        return Object.assign(x, { arch: firm ? d.archetype : '', label: firm ? d.niche.label : '' });
      })
      .filter((x) => x.arch);
    if (new Set(items.map((x) => x.arch)).size < 2) return;
    const newest = items.slice().sort((a, b) => (edit[b.sel] || 0) - (edit[a.sel] || 0))[0];
    const stale = items.filter((x) => x.arch !== newest.arch);
    stale.forEach((x) => ($(x.sel).value = ''));
    u.toast(`Você escreveu negócios diferentes (${newest.label || 'um'} e ${stale.map((x) => x.label || 'outro').join(', ')}). Vale o último que você escreveu: ${newest.label || 'o mais novo'}. Limpei o outro (${stale.map((x) => BOX_NAME[x.sel]).join(', ')}).`, 'warn', 8000);
  }
  // depois de criar: começa limpo (os fotos só ficam se o próximo for do mesmo negócio — isso é conferido ao criar)
  function resetCreate() {
    BOXES.forEach((sel) => {
      const el = $(sel);
      if (el) el.value = '';
    });
    const out = $('#quick-out');
    if (out) out.innerHTML = '';
    const f = $('#wizard');
    if (f) ['niche', 'name', 'city', 'whatsapp', 'phone', 'email', 'instagram', 'address', 'tagline', 'description'].forEach((k) => {
      const el = f.elements.namedItem(k);
      if (el) {
        el.value = '';
        el.dataset.manual = '';
      }
    });
    Object.assign(state, { answers: null, askKey: '', autoFor: '', autoText: null, login: false, who: 'all', style: 'auto', maps: null, brief: null, hero: '', videoQ: '', wantDb: false, edit: {} });
    renderQopts();
    renderStyles();
    onNiche();
  }
  // texto de cada parte: o que a pessoa escreveu — ou, em branco, o modelo pronto do tipo de negócio
  // (para nichos que o Forja não conhece, a IA escreve, se houver uma chave)
  function partText(k) {
    const t = ptxt(k);
    if (t) return t;
    const P = state.parts;
    // sistema junto com site: o Forja já escolhe pelo tipo de negócio; banco junto com app/sistema: só os pedidos
    if (k === 'sys' && P.site) return '';
    if (k === 'db' && (P.site || P.app || P.sys)) return '';
    if (state.autoFor === nicheKey() && state.autoText && state.autoText[k]) return state.autoText[k];
    return F.parts.defaults(nicheNow().archetype)[k] || '';
  }
  function partsPlan() {
    const P = state.parts;
    const A = F.parts.parseApp(P.app ? partText('app') : '');
    const S = F.parts.parseSys(P.sys ? partText('sys') : '');
    // horário e dias escritos no prompt do site (“das 10h às 20h de terça a sábado”) também valem para a agenda
    if (P.site) {
      const mt = state.maps ? state.maps.prompt || '' : $('#quick-cmd').value;
      const mc = F.parts.parseSys(mt).cfg;
      if (mc.open && !S.cfg.open) Object.assign(S.cfg, { open: mc.open, close: mc.close, pause: mc.pause });
      if (mc.days && !S.cfg.days) S.cfg.days = mc.days;
      if (mc.step && !S.cfg.step && /a cada \d{2,3} ?min/.test(u.norm(mt))) S.cfg.step = mc.step;
    }
    const D = F.parts.parseDb(P.db ? partText('db') : '');
    const dbt = u.norm(P.db ? ptxt('db') : '');
    const named = dbt && F.sysui.dbs().find((x) => x.name && dbt.includes(u.norm(x.name)));
    const reserveId = /\breserva\b|\bbackup\b|os dois bancos|dois bancos|usar os dois|ambos os bancos/.test(dbt) && F.sysui.dbs().length >= 2 ? 'auto' : '';
    return { parts: Object.assign({}, P), app: A, sys: S, db: D, login: P.app ? state.login : false, staff: state.who === 'staff', dbId: named ? named.id : '', reserveId };
  }
  function renderQopts() {
    const g = $('#q-parts');
    if (!g) return;
    const P = state.parts;
    if (!P.site && !P.app && !P.sys && !P.db) P.site = true;
    $$('#q-parts [data-part]').forEach((b) => {
      const on = !!P[b.dataset.part];
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
    $$('[data-pbox]').forEach((x) => (x.hidden = !P[x.dataset.pbox]));
    if (!P.app) state.login = false;
    if (state.login) P.db = true;
    $$('#q-login [data-login]').forEach((b) => {
      const on = (b.dataset.login === '1') === !!state.login;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', on);
    });
    $('#q-who-box').hidden = !state.login;
    $$('#q-who [data-who]').forEach((b) => {
      const on = b.dataset.who === state.who;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', on);
    });
    // a caixa principal: prompt do site — ou, sem site, só os dados do negócio
    $('#q-main-lb').textContent = P.site ? 'Prompt do site' : 'Sobre o negócio';
    $('#q-main-sub').textContent = P.site ? 'o que o site vai ter' : 'nome, tipo, cidade e WhatsApp (pode deixar em branco se já estiver nos outros prompts)';
    $('#quick-lv').hidden = !P.site;
    const on = Object.keys(PART_NAME).filter((k) => P[k]);
    const names = on.map((k) => PART_NAME[k]);
    const lb = on.length === 4 ? 'Criar os 4 juntos' : 'Criar ' + (names.length > 1 ? names.slice(0, -1).join(', ') + ' e ' + names[names.length - 1] : names[0]);
    $('#quick-go-lb').textContent = lb.replace('Criar banco de dados', 'Criar o banco de dados');
    if ($('#btn-generate-lb')) $('#btn-generate-lb').textContent = on.length === 1 && P.site ? 'Gerar site' : $('#quick-go-lb').textContent;
    // qual banco de dados (quando tem mais de um salvo)
    const L = F.sysui.dbs();
    const has = L.length > 0;
    if (state.dbId && state.dbId !== 'new' && !L.some((x) => x.id === state.dbId)) state.dbId = '';
    const curDb = state.dbId || (L.find((x) => x.def) || L[0] || {}).id || 'new';
    $('#q-dbsel-box').hidden = !L.length || !(P.db || state.login);
    $('#q-dbsel').innerHTML = L.map((x) => `<button type="button" data-dbsel="${esc(x.id)}" class="${x.id === curDb ? 'on' : ''}" aria-checked="${x.id === curDb}">${esc(x.name)}</button>`).join('') + `<button type="button" data-dbsel="new" class="${curDb === 'new' ? 'on' : ''}" aria-checked="${curDb === 'new'}">+ Novo banco</button>`;
    const needDb = P.db || state.login;
    $('#q-hint').innerHTML = [
      P.site ? '<b>Site:</b> as páginas do negócio, para o Google e o navegador.' : '<b>Sem site:</b> sai só uma página enxuta com o que você marcou.',
      P.app ? `<b>Aplicativo:</b> ícone na tela do celular, tela inicial com atalhos, barra embaixo e abre sem internet${state.login ? (state.who === 'staff' ? '; <b>login só da equipe</b>' : '; <b>login</b> para os clientes acompanharem os pedidos') : ''}.` : '',
      P.sys ? '<b>Sistema:</b> ' + (ptxt('sys') ? 'faz o que o prompt do sistema pedir.' : 'o Forja escolhe pelo tipo de negócio (ou escreva o prompt).') : '<b>Sem sistema:</b> nada de agenda nem formulários extras (a não ser o que o app precisar).',
      needDb ? `<b>Banco de dados:</b> tudo vai também para a sua planilha${has && curDb !== 'new' ? ` (“${esc((L.find((x) => x.id === curDb) || {}).name || '')}”, já ligada)` : ' — depois de criar, a janela para ligar abre sozinha'}.` : '<b>Sem banco de dados:</b> tudo chega no WhatsApp.',
    ].filter(Boolean).join(' ');
    u.store.set('qopts', { parts: P, login: state.login, who: state.who, dbId: state.dbId || '' });
    if ($('#gen-summary')) summary();
  }
  // categorias da criação por prompt (o mesmo nível do modo manual)
  function renderQuickLv() {
    const box = $('#quick-lv');
    if (!box) return;
    box.innerHTML = Object.entries(F.gen.LEVELS)
      .map(([k, v]) => `<button type="button" role="radio" aria-checked="${state.level === k}" class="${state.level === k ? 'on' : ''}" data-qlv="${k}"><b>${esc(v.name)}</b><small>${esc(v.tag)}</small></button>`)
      .join('');
  }
  // troca a palavra do nível no prompt ("Site avançado para…" → "Site personalizado para…")
  const LV_WORD = { basico: 'básico', intermediario: 'intermediário', avancado: 'avançado', personalizado: 'personalizado' };
  function setPromptLevel(txt, k) {
    const re = /^(\s*site\s+)(b[aá]sico|intermedi[aá]rio|avan[cç]ado|personalizado)(?![\wÀ-ÿ])/i;
    if (re.test(txt)) return txt.replace(re, (m, a) => a + LV_WORD[k]);
    return txt.replace(/^\s*site(?![\wÀ-ÿ])/i, 'Site ' + LV_WORD[k]);
  }
  function renderStyles() {
    const S = F.styles.STYLES;
    const det = F.niches.detect($('#in-niche').value);
    const sug = det.label ? F.niches.packFor(det).style : null;
    const auto = `<button type="button" class="sty auto${state.style === 'auto' ? ' on' : ''}" data-style="auto"><div class="sty-prev"><span class="aa">Auto</span></div><div class="sty-info"><b>Automático</b><small>${sug ? 'Sugestão: ' + esc(S[sug].name) : 'O ideal para o nicho'}</small></div></button>`;
    $('#styles').innerHTML =
      auto +
      Object.entries(S)
        .map(([k, v]) => {
          const p = v.palettes[0];
          return `<button type="button" class="sty${state.style === k ? ' on' : ''}" data-style="${k}" title="${esc(v.desc)}"><div class="sty-prev" style="background:radial-gradient(90% 120% at 90% 0%,${p.primary}55,transparent 60%),${p.bg};color:${p.text}"><span class="bar" style="background:${p.accent}"></span><span class="sw">${[p.primary, p.accent, p.surface].map((c) => `<i style="background:${c}"></i>`).join('')}</span><span class="aa" style="font-family:'${v.fonts.display}';text-transform:${v.displayCase};font-weight:${v.displayWeight}">Aa</span></div><div class="sty-info"><b>${esc(v.name)}${sug === k ? ' ✦' : ''}</b><small>${esc(v.desc)}</small></div></button>`;
        })
        .join('');
  }
  function renderCustom() {
    const skip = ['hero', 'contact'];
    // depoimentos, perguntas, números e equipe começam desmarcados: só entram com dado real
    const defaults = F.gen.LEVELS.personalizado.sections.filter((s) => !s.startsWith('$') && !F.gen.REAL_ONLY.includes(s)).concat(['selector']);
    state.csDefault = Object.keys(F.gen.SECTIONS).filter((k) => !skip.includes(k) && defaults.includes(k)).sort().join(',');
    $('#custom-sections').innerHTML = Object.entries(F.gen.SECTIONS)
      .filter(([k]) => !skip.includes(k))
      .map(([k, v]) => `<label class="ck"><input type="checkbox" name="cs" value="${k}"${defaults.includes(k) ? ' checked' : ''}><span>${esc(v.name)}</span></label>`)
      .join('');
    const fxDef = ['reveal', 'splitText', 'heroZoom', 'parallax', 'counters', 'preloader', 'cursor', 'magnetic', 'tilt', 'grain', 'whatsappFloat', 'smooth', 'imgReveal', 'transitions'];
    $('#custom-effects').innerHTML = Object.entries(F.gen.EFFECTS)
      .map(([k, v]) => `<label class="ck"><input type="checkbox" name="cf" value="${k}"${fxDef.includes(k) ? ' checked' : ''}><span>${esc(v.name)}<small>${esc(v.desc)}</small></span></label>`)
      .join('');
    const opt = (l, sel) => `<option value="">Do estilo</option>` + l.map((f) => `<option${f === sel ? ' selected' : ''}>${f}</option>`).join('');
    $('#custom-fd').innerHTML = opt(F.styles.FONT_CHOICES.display);
    $('#custom-fb').innerHTML = opt(F.styles.FONT_CHOICES.body);
  }

  function renderChips() {
    $('#niche-chips').innerHTML = F.niches.POPULAR.map((n) => `<button type="button" data-niche="${esc(n)}">${esc(n)}</button>`).join('');
  }

  function onNiche() {
    const v = $('#in-niche').value.trim();
    const det = F.niches.detect(v);
    const el = $('#niche-detect');
    if (!v) el.innerHTML = '';
    else if (det.known) {
      const pack = F.niches.packFor(det);
      el.innerHTML = `<span class="pill">${I('check')}Reconhecido</span> Base: <b>${esc(det.niche ? det.niche.label : pack.archetypeLabel)}</b> · estilo sugerido <b>${esc(F.styles.STYLES[pack.style].name)}</b>`;
    } else el.innerHTML = `<span class="pill new">${I('sparkles')}Nicho novo</span> Vamos adaptar textos e estrutura para “<b>${esc(v)}</b>”. ${F.ai.hasKey() ? 'Com IA ligada, tudo fica 100% sob medida.' : 'Dica: ative a IA para textos 100% sob medida.'}`;
    // sugestões
    const box = $('#niche-suggest');
    const nv = u.norm(v);
    const list = nv.length < 2 ? [] : F.niches.LIST.filter((n) => n._kw.some((k) => k.includes(nv) || nv.includes(k))).slice(0, 7);
    box.innerHTML = list.map((n, i) => `<button type="button" data-niche="${esc(n.label)}" class="${i === 0 ? '' : ''}">${esc(n.label)}<small>${esc(F.niches.ARCH[n.a].label)}</small></button>`).join('');
    box.classList.toggle('on', list.length > 0 && document.activeElement === $('#in-niche') && !(list.length === 1 && u.norm(list[0].label) === nv));
    if (state.style === 'auto') renderStyles();
    summary();
  }

  // sistemas sugeridos para o nicho digitado
  function renderSysPick() {
    const box = $('#sys-pick');
    if (!box || !F.sys) return;
    const det = F.niches.detect($('#in-niche').value || '');
    const key = det.archetype + '|' + (det.niche ? det.niche.label : '');
    if (box.dataset.arch === key && box.children.length) return;
    const on = new Set(Array.from(box.querySelectorAll('input:checked')).map((x) => x.value));
    box.dataset.arch = key;
    const rec = det.niche && det.niche.autoSys ? det.niche.autoSys.concat(['chat']) : F.sys.suggest(det.archetype);
    const chip = (k) => `<label class="sp-it${rec.includes(k.id) ? ' rec' : ''}"><input type="checkbox" name="sys" value="${k.id}"${on.has(k.id) ? ' checked' : ''}><span>${F.icon(k.icon, 'class="ic"')}<b>${esc(k.name)}</b>${rec.includes(k.id) ? '<em>Recomendado</em>' : ''}</span></label>`;
    const others = F.sys.KINDS.filter((k) => !rec.includes(k.id));
    box.innerHTML = F.sys.KINDS.filter((k) => rec.includes(k.id)).map(chip).join('') + `<details class="sp-more"${others.some((k) => on.has(k.id)) ? ' open' : ''}><summary>Mais sistemas (${others.length})</summary><div class="sys-pick">${others.map(chip).join('')}</div></details>`;
  }
  // abre os passos manuais (nicho, nível, estilo, dados) quando algo lá precisa aparecer
  function openManual() {
    const d = $('#manual');
    if (d && !d.open) d.open = true;
  }

  function summary() {
    renderSysPick();
    const v = $('#in-niche').value.trim();
    const lv = F.gen.LEVELS[state.level].name;
    const st = state.style === 'auto' ? 'estilo automático' : F.styles.STYLES[state.style].name;
    const ai = ($('#use-ai').checked ? ' · com IA' : '') + (state.uploads.length ? ` · ${state.uploads.length} ${state.uploads.length > 1 ? 'imagens' : 'imagem'}` : '');
    const P = state.parts;
    const what = Object.keys(PART_NAME).filter((k) => P[k]).map((k) => (k === 'app' && state.login ? 'app com login' : PART_NAME[k])).join(' + ');
    $('#gen-summary').innerHTML = v ? `<b>${esc(v)}</b> · ${esc(what)} · nível ${esc(lv)} · ${esc(st)}${ai}` : 'Escreva o prompt acima ou monte passo a passo';
    xtras();
  }
  // resumo de cada extra na tela de criar (fechado, mostra o que está escolhido)
  function xtras() {
    const set = (id, tx, on) => {
      const e = $(id);
      if (!e) return;
      e.textContent = tx;
      e.classList.toggle('on', !!on);
    };
    const n = state.uploads.length;
    const nv = state.uploads.filter((x) => x.video).length;
    set('#x-imgs-st', !n ? 'nenhuma' : nv === n ? `${n} vídeo${n > 1 ? 's' : ''}` : `${n} arquivo${n > 1 ? 's' : ''}`, n);
    const cb = $('#use-ai');
    set('#x-ai-st', cb && cb.checked ? 'ligada' : F.ai.hasKey() ? 'desligada' : 'sem chave', cb && cb.checked);
  }

  function updAIStatus() {
    const has = F.ai.hasKey();
    const cb = $('#use-ai');
    cb.disabled = !has;
    if (!has) cb.checked = false;
    else if (u.store.get('useAi', !window.FORJA_ARTIFACT)) cb.checked = true;
    if (window.FORJA_ARTIFACT) {
      $('#ai-status').innerHTML = has
        ? 'Não é necessária, mas está disponível: neste link a IA usa a <b>sua própria conta da Claude</b>, sem chave. Na primeira vez ela pede sua permissão.'
        : 'Não é necessária: o site é criado normalmente sem IA. A IA da Claude não está disponível nesta visualização.';
      $('#ai-step-key') && ($('#ai-step-key').hidden = true);
      summary();
      return;
    }
    $('#ai-status').innerHTML = has ? `IA pronta (<b>${esc(F.ai.label())}</b>). Os textos serão escritos sob medida para o nicho, em qualquer idioma.` : 'Opcional. Com a chave de <b>qualquer IA</b> (Gemini e Groq têm plano grátis; ChatGPT, Claude e outras também servem), cada texto é escrito sob medida — em qualquer idioma.';
    summary();
  }

  function readForm() {
    const f = $('#wizard');
    const fd = new FormData(f);
    const input = {};
    ['niche', 'name', 'tagline', 'city', 'whatsapp', 'phone', 'email', 'instagram', 'address', 'description', 'lang'].forEach((k) => (input[k] = (fd.get(k) || '').toString().trim()));
    input.level = state.level;
    if (state.videoQ) input.videoQ = state.videoQ;
    if (state.wantDb) input.wantDb = true;
    const plan = F.ask.apply(state.answers, partsPlan());
    input.plan = plan;
    input.kind = plan.parts.app ? 'app' : 'site';
    input.login = !!plan.login || plan.db.tables.length > 0 || !!plan.db.login || (plan.parts.app && plan.app.notices) || (!plan.parts.site && !plan.parts.app && !plan.parts.sys);
    input.db = plan.parts.db || input.login;
    if (input.db) input.wantDb = true;
    // sem site e no Personalizado: nada de vídeos pesados (a página é enxuta)
    if (!plan.parts.site && input.level === 'personalizado') input.level = 'avancado';
    if (state.brief) input.brief = state.brief;
    input.style = state.style;
    input.systems = fd.getAll('sys');
    if (state.hero) input.hero = state.hero;
    if (state.level === 'personalizado') input.pages = Math.max(1, Math.min(30, +fd.get('pages') || 5));
    if (state.level === 'personalizado') {
      input.custom = {
        sections: fd.getAll('cs'),
        sectionsDefault: fd.getAll('cs').slice().sort().join(',') === state.csDefault,
        effects: Object.fromEntries(Object.keys(F.gen.EFFECTS).map((k) => [k, fd.getAll('cf').includes(k)])),
        fontDisplay: $('#custom-fd').value || null,
        fontBody: $('#custom-fb').value || null,
      };
      if ($('#custom-colors-on').checked) {
        const bg = fd.get('c_bg'),
          text = fd.get('c_text'),
          primary = fd.get('c_primary'),
          accent = fd.get('c_accent');
        input.custom.colors = { bg, text, primary, accent, surface: u.mix(bg, text, 0.06), muted: u.mix(text, bg, 0.42), border: u.mix(bg, text, 0.14) };
      }
    }
    return input;
  }

  // ---------------- overlay de progresso ----------------
  const STEPS_BY = {
    site: ['Analisando o nicho', 'Definindo estrutura e efeitos', 'Escrevendo os textos', 'Selecionando imagens', 'Montando o site'],
    app: ['Entendendo o app', 'Montando as telas e os atalhos', 'Escrevendo os textos', 'Selecionando imagens', 'Ligando login, conversas e avisos'],
    sys: ['Entendendo o sistema', 'Montando agenda, pedidos e formulários', 'Escrevendo os textos', 'Selecionando imagens', 'Deixando pronto para receber'],
    db: ['Entendendo os dados', 'Montando os cadastros', 'Preparando o painel da equipe', 'Selecionando imagens', 'Ligando ao banco de dados'],
  };
  const OV_TITLE = { site: 'Forjando seu site…', app: 'Forjando seu app…', sys: 'Forjando seu sistema…', db: 'Forjando seu banco de dados…', all: 'Forjando os 4 juntos…' };
  let STEPS = STEPS_BY.site;
  function ov(on, i, note) {
    const o = $('#gen-overlay');
    o.hidden = !on;
    if (!on) return;
    const P = state.parts;
    const kd = P.app ? 'app' : P.site ? 'site' : P.sys ? 'sys' : 'db';
    STEPS = STEPS_BY[kd];
    $('#ov-title').textContent = P.site && P.app && P.sys && P.db ? OV_TITLE.all : OV_TITLE[kd];
    $('#ov-steps').innerHTML = STEPS.map((s, k) => `<li class="${k < i ? 'done' : k === i ? 'on' : ''}"><i></i>${s}</li>`).join('');
    $('#ov-note').textContent = note || '';
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  async function generate(e, preset) {
    if (e && e.preventDefault) e.preventDefault();
    const input = readForm();
    const mapsInfo = preset ? state.maps : null;
    state.maps = null;
    state.hero = '';
    state.videoQ = '';
    state.wantDb = false;
    state.brief = null;
    if (F.ref) F.ref.prepInput(input);
    const actions = (preset && preset.actions) || [];
    if (!input.niche) {
      openManual();
      $('#in-niche').focus();
      return u.toast('Digite o nicho do site.', 'warn');
    }
    const useAi = $('#use-ai').checked && F.ai.hasKey();
    u.store.set('lastInput', Object.assign({}, input, { custom: undefined }));
    ov(true, 0);
    try {
      await wait(350);
      ov(true, 1);
      let noRealVideo = false;
      let site = await F.gen.generate(Object.assign({}, input, { skipImages: true }));
      // o banco escolhido (ou o padrão); "Novo banco" = liga depois de criar
      const pickId = (input.plan && input.plan.dbId) || state.dbId;
      const dbd = pickId === 'new' ? null : F.sysui.dbPick(pickId);
      if (input.db && dbd && dbd.url) site.db = F.sysui.dbOf(dbd);
      // banco reserva: se o principal falhar, pedidos e formulários vão para ele
      const rid = input.plan && input.plan.reserveId;
      if (site.db && rid) {
        const rx = rid === 'auto' ? F.sysui.dbs().find((x) => x.url !== site.db.url) : F.sysui.dbPick(rid);
        if (rx && rx.url !== site.db.url) site.db.reserva = F.sysui.dbOf(rx);
      }
      // Firebase de reserva padrão (se você marcou "usar também nos próximos sites")
      const fbd = input.db ? u.store.get('fbDefault', null) : null;
      if (fbd && F.fb && F.fb.valid(fbd.p, fbd.k)) site.fb = { p: fbd.p, k: fbd.k };
      // sistemas que o Forja colocou sozinho (pelo tipo de negócio)
      const autoIds = site.sections.filter((s) => F.sys.TYPES.includes(s.type) && !(input.systems || []).includes(F.sys.kindOf(s))).map((s) => s.id);
      await wait(300);
      ov(true, 2, useAi ? 'A IA está escrevendo… isso leva de 20 a 60 segundos.' : '');
      if (useAi) {
        try {
          await F.ai.writeSite(site, input, (n, who) => ov(true, 2, `${who ? 'A IA ' + who : 'A IA'} está escrevendo… ${n.toLocaleString('pt-BR')} caracteres`));
        } catch (err) {
          console.warn(err);
          u.toast('IA indisponível: ' + err.message + ' — usei os textos prontos do nicho.', 'warn', 6000);
        }
      } else await wait(350);
      if (actions.length) F.cmd.apply(site, actions);
      // as 4 partes: o que o prompt do app, do sistema e do banco de dados pediram
      const keepKinds = actions.filter((a) => /^sys-/.test(a.type || '')).map((a) => a.type.slice(4));
      F.parts.apply(site, Object.assign({ autoIds, keepKinds }, input.plan || partsPlan()));
      // visual escolhido nas perguntas (cor principal, claro/escuro)
      F.ask.design(site, state.answers);
      // do Google Maps: endereço completo, horário, nota e comentários reais
      if (mapsInfo) F.maps.apply(site, mapsInfo);
      if (state.uploads.length) applyUploads(site);
      // mandou fotos? o site usa só elas (também nas seções que entrarem depois)
      const ownRefs = state.uploads.filter((x) => !x.video).map((x) => x.ref);
      if (ownRefs.length) site.meta.ownRefs = ownRefs;
      if (F.ref && F.ref.cur) await F.ref.afterGenerate(site);
      ov(true, 3);
      const det = F.niches.detect(input.niche);
      await F.gen.fillImages(site, { pack: F.niches.packFor(det), seed: site.seed });
      // vídeo enviado para a capa "vídeo no scroll": vira quadros (fica liso ao rolar)
      const heroS = site.sections.find((s) => s.type === 'hero');
      if (heroS && heroS.variant === 'scroll' && heroS.data.video && !heroS.data.seq) {
        try {
          await F.seq.attach(site, heroS, heroS.data.video, (x) => ov(true, 3, 'Preparando o vídeo do scroll… ' + Math.round(x * 100) + '%'));
        } catch (err) {
          u.toast('Não consegui preparar o vídeo do scroll: ' + err.message, 'warn', 6000);
        }
      }
      // vídeos da internet: no Personalizado, ou quando o prompt pede ("vídeo de…"); com fotos próprias, só se pedir
      const wantVid = !!site.meta.videoQ;
      if (wantVid && !F.images.hasVideoSource()) u.toast(`Para buscar “vídeo de ${site.meta.videoQ}”, coloque a chave grátis do Pixabay em Ajustes${window.FORJA_ARTIFACT ? ' e use o forja.html no Chrome' : ''}.`, 'warn', 7000);
      if ((site.meta.level === 'personalizado' || wantVid) && !(ownRefs.length && !wantVid) && F.images.hasVideoSource()) {
        ov(true, 3, 'Buscando vídeos reais na internet…');
        try {
          const ok = heroS && heroS.variant === 'scroll' ? await F.gen.autoScroll(site, (lab) => ov(true, 3, 'Buscando ' + lab + '…')) : await F.gen.autoFilm(site, (lab) => ov(true, 3, 'Buscando ' + lab + '…'));
          if (ok) u.toast(heroS.variant === 'scroll' ? 'Capa com vídeo real controlado pelo scroll ✓' : `Capa cinema com ${ok} vídeos reais ✓`, 'ok', 3500);
          const nv = await F.gen.autoVideos(site, (lab) => ov(true, 3, 'Buscando vídeo: ' + lab));
          // o "vídeo controlado pelo scroll" também vira quadros (fica liso)
          for (const sc of site.sections.filter((s) => s.type === 'scrub' && s.data.video && !s.data.seq)) {
            try {
              await F.seq.attach(site, sc, sc.data.video, (x) => ov(true, 3, 'Preparando o vídeo do scroll… ' + Math.round(x * 100) + '%'));
            } catch (err) {
              console.warn(err);
            }
          }
          if (!ok && !nv) u.toast('Não achei vídeos no Pixabay agora. Confira a chave em Ajustes → Testar chave.', 'warn', 5000);
        } catch (err) {
          console.warn(err);
        }
      } else if (window.FORJA_ARTIFACT && (u.store.get('settings', {}) || {}).pixabayKey && !state._pxWarned && (site.sections.find((s) => s.type === 'hero') || {}).variant !== 'scroll') {
        // (com capa "vídeo no scroll", o aviso da capa logo abaixo já explica o bloqueio)
        state._pxWarned = true;
        u.toast('Neste link do Claude o Pixabay é bloqueado. Para vídeos e fotos automáticos use o forja.html no Chrome — ou mande suas fotos no chat.', 'warn', 8000);
      }
      // capa "vídeo no scroll" ainda sem vídeo: só vira "time-lapse" com fotos se VOCÊ mandou as fotos (mesmo ângulo).
      // Nada de falso vídeo com fotos de banco: sem vídeo de verdade, a capa fica com foto e o Forja diz como ter o vídeo.
      const hs2 = site.sections.find((s) => s.type === 'hero');
      if (hs2 && hs2.variant === 'scroll' && !hs2.data.seq && !hs2.data.video) {
        const up = state.uploads.filter((x) => !x.video).map((x) => x.ref);
        if (up.length >= 2) {
          try {
            await F.seq.attachImages(site, hs2, up.slice(0, 6), (x) => ov(true, 3, 'Montando o vídeo do scroll com as suas fotos… ' + Math.round(x * 100) + '%'));
          } catch (err) {
            console.warn(err);
          }
        }
        if (!hs2.data.seq) {
          hs2.variant = 'cinematic';
          hs2.data.wantScroll = true;
          noRealVideo = true;
        }
      }
      ov(true, 4);
      await wait(250);
      await F.db.put(site);
      if (state.uploads.length) state.uploadsFor = site.meta.name;
      refreshCount();
      u.store.set('draft', null);
      ov(false);
      go('studio');
      E.open(site);
      resetCreate();
      // pediu banco de dados: já liga com a planilha salva ou abre a janela para ligar
      if (site.meta.login && !(site.db && site.db.url && site.db.admin)) {
        setTimeout(() => { if (F.sysui && F.sysui.openDb) F.sysui.openDb(); u.toast((site.meta.tables || []).length ? 'Cadastros e login: coloque o e-mail do administrador, cole o código na planilha e ligue (uma vez só).' : 'Login no app: coloque o e-mail do administrador, cole o código na planilha e ligue (uma vez só).', 'ok', 8000); }, 900);
      } else if (input.wantDb) {
        if (site.db && site.db.url) setTimeout(() => u.toast(site.meta.login ? 'Banco de dados e login ligados ✓ Publique o app e crie a conta com o e-mail do administrador.' : 'Banco de dados ligado ✓ Cada pedido, agendamento e formulário também vai para a sua planilha.', 'ok', 5500), 1200);
        else setTimeout(() => { if (F.sysui && F.sysui.openDb) F.sysui.openDb({ novo: pickId === 'new' && F.sysui.dbs().length > 0 }); u.toast('Falta só ligar a planilha: siga os passos da janela (uma vez só, depois vale para todos os sites).', 'ok', 7000); }, 900);
      }
      // fotos de banco são de exemplo: avisa para trocar pelas do cliente
      if (/images\.unsplash\.com|pixabay\.com|images\.pexels\.com|pollinations\.ai/.test(JSON.stringify(site.sections)) && !(site.meta.ownRefs || []).length) setTimeout(() => u.toast('Fotos, preços e textos de apresentação são de EXEMPLO. Para o site ficar único, troque pelos do cliente (fotos: ferramenta Páginas) antes de publicar.', 'warn', 9000), 4800);
      if (noRealVideo) setTimeout(() => u.toast(window.FORJA_ARTIFACT ? 'A capa "vídeo no scroll" precisa de um VÍDEO de verdade, e neste link do Claude a busca de vídeos é bloqueada. Envie um vídeo seu em Páginas → "Vídeo no scroll", ou crie pelo forja.html baixado (com a chave grátis do Pixabay em Ajustes). Por enquanto a capa ficou com foto.' : F.images.hasVideoSource() ?'Não achei um vídeo de verdade para a capa agora. Ela ficou com foto: em Páginas → "Vídeo no scroll", envie um vídeo ou toque em "Vídeos reais da internet".' : 'A capa "vídeo no scroll" precisa de um VÍDEO de verdade: coloque a chave grátis do Pixabay em Ajustes (o Forja busca sozinho) ou envie um vídeo em Páginas. Por enquanto a capa ficou com foto.', 'warn', 11000), 2600);
      if (site.meta.level === 'personalizado') u.toast((site.sections.find((s) => s.type === 'hero') || {}).variant === 'scroll' ? 'Site no nível das referências criado! Role a prévia para ver o vídeo andar com o scroll. Para trocar o vídeo: ferramenta Páginas.' : 'Site cinematográfico criado! Para colocar seus vídeos e imagens: ferramenta Páginas.', 'ok', 7000);
      else u.toast((F.parts.KINDS[F.parts.kindOfSite(site)] || { label: 'Site' }).label + (window.innerWidth <= 760 ? ' criado! Use as ferramentas embaixo para ajustar qualquer coisa.' : ' criado! Use as ferramentas à esquerda ou peça uma mudança na barra de baixo.'), 'ok', 4000);
    } catch (err) {
      console.error(err);
      ov(false);
      u.toast('Não consegui gerar: ' + err.message, 'err', 6000);
    }
  }

  // ---------------- variações ----------------
  async function vary(kind, quiet) {
    const site = E.site;
    if (!site) return;
    $$('.menu').forEach((m) => m.classList.remove('on'));
    if (kind === 'all') {
      if (!quiet && !(await u.ask('Gerar uma versão completamente nova? Você pode desfazer depois.', 'Gerar nova versão'))) return;
      const m = site.meta;
      const fresh = await F.gen.generate({ niche: m.niche, level: m.level, style: site.theme.style, name: m.name, city: m.city, whatsapp: m.whatsapp, phone: m.phone, email: m.email, instagram: m.instagram, address: m.address, lang: m.lang });
      E.change(() => {
        fresh.id = site.id;
        fresh.createdAt = site.createdAt;
        fresh.theme.style = site.theme.style;
        E.site = fresh;
      }, '', true);
    } else if (kind === 'texts') E.change(() => F.gen.rewriteTexts(E.site, Date.now()), '', true);
    else if (kind === 'palette') {
      const S = F.styles.STYLES[site.theme.style];
      E.change(() => {
        const i = (site.theme.palette + 1) % S.palettes.length;
        site.theme.palette = i;
        site.theme.colors = Object.assign({}, S.palettes[i]);
      }, '', true);
    } else if (kind === 'style') {
      const keys = Object.keys(F.styles.STYLES).filter((k) => k !== site.theme.style);
      const id = keys[Math.floor(Math.random() * keys.length)];
      E.change(() => {
        const prev = F.styles.STYLES[site.theme.style].heroVariant;
        site.theme = F.styles.themeFromStyle(id, 0);
        const hero = site.sections.find((s) => s.type === 'hero');
        if (hero && (!hero.variant || hero.variant === prev)) hero.variant = F.styles.STYLES[id].heroVariant;
      }, '', true);
      u.toast('Estilo: ' + F.styles.STYLES[id].name);
    } else if (kind === 'images') {
      E.snap('');
      const pack = F.niches.packFor(F.niches.detect(site.meta.niche));
      await F.gen.fillImages(site, { pack, seed: Date.now(), force: true });
      E.after(true);
      u.toast('Imagens trocadas.');
    }
  }

  // ---------------- exportar ----------------
  function exportHTML() {
    return F.render(E.site, { edit: false });
  }
  // versão final com os vídeos enviados embutidos no arquivo
  async function exportFull(site) {
    const media = await F.media.pack(site);
    return F.render(site, { edit: false, exportMedia: media });
  }
  async function exp(kind) {
    $$('.menu').forEach((m) => m.classList.remove('on'));
    const site = E.site;
    if (!site) return;
    const name = u.slug(site.meta.name);
    if (kind === 'html') {
      if (F.media.refs(site).length) u.toast('Juntando os vídeos no arquivo…', 'ok', 2000);
      if ((await u.saveFile(name + '.html', await exportFull(site))) === 'saved') u.toast('Site baixado! Veja “Como publicar” para colocar no ar.');
    } else if (kind === 'open') {
      const blob = new Blob([await exportFull(site)], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const w = window.open(url, '_blank');
      if (!w) u.toast('Permita pop-ups para abrir em nova aba.', 'warn');
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } else if (kind === 'copy') {
      try {
        await navigator.clipboard.writeText(exportHTML());
        u.toast(F.media.refs(site).length ? 'Código copiado (sem os vídeos enviados — para levá-los, use “Baixar site”).' : 'Código HTML copiado.', 'ok', 4000);
      } catch (e) {
        u.toast('Não foi possível copiar — use “Baixar site”.', 'warn');
      }
    } else if (kind === 'json') {
      const copy = Object.assign({}, site, { _media: await F.media.pack(site) });
      u.saveFile(name + '.forja.json', JSON.stringify(copy), 'application/json');
    }
    else if (kind === 'publish') F.publish.open();
  }

  // ---------------- meus sites ----------------
  async function refreshCount() {
    const all = await F.db.all();
    $('#sites-count').textContent = all.length || '';
  }
  // backup: lembrete e botões
  function bkNote() {
    const el = $('#bk-note');
    if (!el) return;
    const d = F.backup.dias();
    el.className = 'bk-note';
    if (d == null) {
      el.classList.add('warn');
      el.textContent = 'Você ainda não fez backup. As criações ficam só neste aparelho: se limpar os dados do navegador, somem. Toque em “Backup de tudo”.';
    } else if (d >= 7) {
      el.classList.add('warn');
      el.textContent = `Faz ${d} dias do último backup. Faça um novo para não perder as criações de agora.`;
    } else el.textContent = d === 0 ? 'Último backup: hoje ✓' : `Último backup: há ${d} dia${d > 1 ? 's' : ''} ✓`;
  }
  function bindBackup() {
    const ex = $('#bk-export');
    if (!ex) return;
    ex.addEventListener('click', async () => {
      ex.disabled = true;
      try {
        const r = await F.backup.exportAll();
        if (r.empty) u.toast('Ainda não há nada para guardar. Crie um site primeiro.', 'warn', 4000);
        else if (r.saved) u.toast(`Backup baixado ✓ ${r.sites} criação(ões)${r.media ? ' e ' + r.media + ' foto(s)/vídeo(s)' : ''} — guarde o arquivo ${r.name} num lugar seguro (Drive, e-mail).`, 'ok', 7000);
      } catch (e) {
        u.toast('Não consegui fazer o backup: ' + e.message, 'err', 6000);
      } finally {
        ex.disabled = false;
        bkNote();
      }
    });
    $('#bk-import').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      try {
        u.toast('Restaurando…', 'ok', 2500);
        const r = await F.backup.importFile(f);
        await renderSites();
        refreshCount();
        u.toast(`Backup restaurado ✓ ${r.novos} nova(s), ${r.atualizados} atualizada(s)${r.iguais ? ', ' + r.iguais + ' já estavam iguais' : ''}.`, 'ok', 7000);
      } catch (err) {
        u.toast('Não consegui restaurar: ' + err.message, 'err', 7000);
      }
    });
  }
  // painel de vendas (Minhas criações): proposta pronta e atalho "Liberar"
  function bindSales() {
    $('#sales-box').addEventListener('click', async (e) => {
      const p = e.target.closest('[data-sale-prop]');
      if (p) return F.sales.openProposal(p.dataset.saleProp || '');
      const b = e.target.closest('[data-sale-open]');
      if (!b) return;
      const s = await F.db.get(b.dataset.saleOpen);
      await siteAction(b.dataset.saleOpen, 'open');
      if (s && s.publish && s.publish.lock && s.publish.lock.on) setTimeout(() => F.publish.open(), 250);
    });
    document.addEventListener('forja:sales', () => {
      if ($('#view-sites').classList.contains('on')) renderSites();
    });
  }
  async function renderSites() {
    bkNote();
    const everything = await F.db.all();
    const sb = $('#sales-box');
    const was = sb.querySelector('details') ? sb.querySelector('details').open : null;
    sb.innerHTML = F.sales.panel(everything);
    if (was !== null && sb.querySelector('details')) sb.querySelector('details').open = was;
    const g = $('#sites-grid');
    const K = F.parts.KINDS;
    const cur = state.kindTab || u.store.get('kindTab', 'all') || 'all';
    const count = (k) => everything.filter((s) => F.parts.kindOfSite(s) === k).length;
    $('#kind-tabs').innerHTML = [['all', 'Tudo', 'layers', everything.length]].concat(Object.entries(K).map(([k, v]) => [k, v.many, v.icon, count(k)])).map(([k, n, ic, c]) => `<button type="button" role="tab" data-kind-tab="${k}" class="${k === cur ? 'on' : ''}" aria-selected="${k === cur}" style="${K[k] ? `--kc:${K[k].color}` : ''}">${I(ic)}<span>${esc(n)}</span><em>${c}</em></button>`).join('');
    const all = cur === 'all' ? everything : everything.filter((s) => F.parts.kindOfSite(s) === cur);
    if (!all.length) {
      const k = K[cur];
      g.innerHTML = `<div class="empty"><b>${k ? `Nenhum ${k.label.toLowerCase()} ainda` : 'Nada criado ainda'}</b>${k ? `Os ${k.many.toLowerCase()} que você criar ficam aqui.` : 'Crie o primeiro em segundos.'}<br><br><button class="btn-s primary" data-new-kind="${k ? cur : 'site'}">${I('plus')}Criar ${k ? (cur === 'db' ? 'banco de dados' : k.label.toLowerCase()) : 'agora'}</button></div>`;
      return;
    }
    g.innerHTML = all
      .map((s) => {
        const kd = F.parts.kindOfSite(s);
        const KI = K[kd];
        const parts = F.parts.partsOf(s).map((p) => K[p].label.toLowerCase().replace('banco de dados', 'banco')).join(' + ');
        const so = s.meta.social || {};
        const inside = kd === 'app'
          ? [so.chat ? 'conversas' : '', so.feed ? 'mural' : '', s.meta.login ? 'login' : '', s.meta.notices ? 'avisos' : ''].filter(Boolean).join(' · ') || 'tela inicial com atalhos'
          : kd === 'sys'
          ? s.sections.filter((x) => F.sys.TYPES.includes(x.type)).map((x) => (F.sys.kind(F.sys.kindOf(x)) || {}).name || x.type).slice(0, 3).join(' · ') || 'sistema'
          : kd === 'db'
          ? (s.meta.tables || []).map((t) => t.name).join(' · ') || 'painel da equipe'
          : (s.sections.filter((x) => !x.hidden && !['nav', 'footer'].includes(x.type)).length + ' seções');
        const hero = s.sections.find((x) => x.type === 'hero');
        const img = hero && hero.data.image ? hero.data.image : '';
        const C = s.theme.colors;
        const bg = img ? `background-image:url('${esc(img)}'),linear-gradient(135deg,${C.primary},${C.accent})` : `background-image:linear-gradient(135deg,${C.bg},${C.primary} 60%,${C.accent})`;
        const when = new Date(s.updatedAt || s.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
        const prev = kd === 'app'
          ? `<div class="sc-prev sc-app" data-act="open" style="--kc:${KI.color}"><div class="sc-phone" style="${bg}"><i class="sc-ico" style="background:${esc(C.primary)}">${esc(String(s.meta.name || '?').trim().charAt(0).toUpperCase())}</i><b>${esc(s.meta.name)}</b></div></div>`
          : kd === 'sys' || kd === 'db'
          ? `<div class="sc-prev sc-tool" data-act="open" style="--kc:${KI.color}"><span class="sc-big">${I(KI.icon)}</span><b>${esc(s.meta.name)}</b></div>`
          : `<div class="sc-prev" style="${bg}" data-act="open"><b>${esc(s.meta.name)}</b></div>`;
        return `<article class="site-card kind-${kd}" data-id="${s.id}" style="--kc:${KI.color}">${prev}<div class="sc-body"><div class="sc-kind">${I(KI.icon)}<b>${esc(KI.label)}</b><small>${esc(parts)}</small></div><p class="sc-in">${esc(inside)}</p>${s.publish && s.publish.lock && s.publish.lock.on ? `<p class="sc-lock">${I('lock')}Travado até pagar${s.publish.lock.price ? ' · ' + esc(F.pix.brl(s.publish.lock.price)) : ''}</p>` : s.publish && s.publish.lock && s.publish.lock.releasedAt ? `<p class="sc-lock ok">${I('check')}Liberado</p>` : F.sales.badge(s) ? `<p class="sc-lock">${F.sales.badge(s)}</p>` : ''}<div class="sc-meta"><span>${esc(s.meta.nicheLabel)}</span><span>${esc(F.gen.LEVELS[s.meta.level].name)}</span><span>${esc((F.styles.STYLES[s.theme.style] || {}).name || '')}</span><span>${esc(when)}</span></div><div class="sc-acts"><button class="btn-s primary" data-act="open">${I('edit')}Abrir</button><button class="btn-s" data-act="dup" title="Duplicar">${I('copy')}</button><button class="btn-s" data-act="dl" title="Baixar HTML">${I('download')}</button><button class="btn-s danger" data-act="del" title="Excluir">${I('trash')}</button></div></div></article>`;
      })
      .join('');
  }
  async function siteAction(id, act) {
    const s = await F.db.get(id);
    if (!s) return;
    if (act === 'open') {
      go('studio');
      E.open(s);
    } else if (act === 'dup') {
      const c = u.clone(s);
      c.id = u.uid('site_');
      c.meta.name += ' (cópia)';
      c.createdAt = Date.now();
      await F.db.put(c);
      renderSites();
      refreshCount();
    } else if (act === 'dl') u.saveFile(u.slug(s.meta.name) + '.html', await exportFull(s));
    else if (act === 'del') {
      if (!(await u.ask(`Excluir “${s.meta.name}”? Essa ação não pode ser desfeita.`, 'Excluir', true))) return;
      await F.db.del(id);
      renderSites();
      refreshCount();
    }
  }

  // ---------------- configurações ----------------
  function openSettings() {
    const s = u.store.get('settings', {}) || {};
    const f = $('#settings-form');
    renderAIList(F.ai.conf(s));
    $('#ai-paste').value = '';
    $('#ai-detect').textContent = '';
    $('#ai-pick-row').hidden = true;
    f.effort.value = s.effort || 'medium';
    f.unsplashKey.value = s.unsplashKey || '';
    f.pexelsKey.value = s.pexelsKey || '';
    f.pixabayKey.value = s.pixabayKey || '';
    $$('input[name=imageProvider]', f).forEach((r) => (r.checked = r.value === (s.imageProvider || 'curated')));
    imgProvSt();
    $('#test-out').textContent = '';
    $('#dlg-settings').showModal();
  }
  function imgProvSt() {
    const r = $('#settings-form input[name=imageProvider]:checked');
    const st = $('#img-prov-st');
    if (st) st.textContent = r ? r.closest('label').querySelector('b').textContent : '';
  }
  // ---- qualquer IA: um cartão por IA (as colocadas ficam em cima, abertas) ----
  function aiCard(p, c) {
    const key = c.keys[p.id] || '';
    const has = p.id === 'custom' ? !!c.customBase : !!key;
    const tag = p.free === true ? '<span class="ai-tag free">Grátis</span>' : p.free === false ? '<span class="ai-tag">Paga</span>' : '<span class="ai-tag">Qualquer uma</span>';
    const mods = F.ai.knownModels(p.id);
    return `<details class="ai-p${has ? ' on' : ''}" data-prov="${p.id}"${has ? ' open' : ''}><summary><b>${esc(p.name)}</b>${tag}<span class="ai-ok">${has ? I('check') + 'colocada' : ''}</span></summary><div class="ai-p-in">${
      p.id === 'custom'
        ? `<label class="fld">Nome da IA<input data-aicname value="${esc(c.customName)}" placeholder="Ex.: Ollama, LM Studio, Qwen…" autocomplete="off"></label><p class="hint">Serve para qualquer IA que siga o padrão OpenAI (quase todas): Perplexity, Fireworks, Qwen, Kimi, Ollama e LM Studio no seu computador…</p><label class="fld">Endereço da API <small>(termina em /v1, quase sempre)</small><input data-aibase value="${esc(c.customBase)}" placeholder="https://…/v1" inputmode="url" autocapitalize="off" spellcheck="false" autocomplete="off"></label>`
        : ''
    }<label class="fld">Chave${p.id === 'custom' ? ' <small>(se ela pedir)</small>' : ''}<input type="password" data-aikey="${p.id}" value="${esc(key)}" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="Cole a chave"></label><label class="fld">Modelo <small>${p.id === 'custom' ? '(nome do modelo)' : '(vazio = o Forja escolhe sozinho)'}</small><input data-aimodel="${p.id}" value="${esc(c.models[p.id] || '')}" list="dl-ai-${p.id}" placeholder="${p.id === 'custom' ? 'Ex.: llama3.1' : 'Automático'}" autocapitalize="off" spellcheck="false" autocomplete="off"></label><datalist id="dl-ai-${p.id}">${mods.map((m) => `<option value="${esc(m)}"></option>`).join('')}</datalist>${p.url ? `<p class="hint">Pegue a chave em <b>${esc(p.url)}</b>.</p>` : ''}${has ? `<button type="button" class="btn-s danger" data-aidel="${p.id}">${I('trash')}Tirar esta IA</button>` : ''}</div></details>`;
  }
  function renderAIList(c) {
    const has = (p) => (p.id === 'custom' ? !!c.customBase : !!c.keys[p.id]);
    const P = F.ai.PROV.filter(has).concat(F.ai.PROV.filter((p) => !has(p)));
    const more = P.filter((p) => !has(p) && p.free !== true);
    const wasOpen = !!($('#ai-more') && $('#ai-more').open);
    $('#ai-list').innerHTML =
      (P.some(has) ? '' : '<p class="hint ai-none">Nenhuma IA colocada ainda. Cole uma chave acima ou abra uma IA abaixo.</p>') +
      P.filter((p) => !more.includes(p)).map((p) => aiCard(p, c)).join('') +
      (more.length ? `<details class="set-more ai-more" id="ai-more"${wasOpen ? ' open' : ''}><summary>${I('plus')}Mais IAs <em>pagas ou outra (${more.length})</em></summary><div class="ai-more-in">${more.map((p) => aiCard(p, c)).join('')}</div></details>` : '');
    renderAIPrimary(c);
  }
  function renderAIPrimary(c) {
    const sel = $('#ai-primary');
    const on = F.ai.PROV.filter((p) => (p.id === 'custom' ? !!c.customBase : !!c.keys[p.id]));
    sel.innerHTML = `<option value="auto">Automático (a primeira que funcionar)</option>` + on.map((p) => `<option value="${p.id}">${esc(p.id === 'custom' && c.customName ? c.customName : p.name.replace(/ \(.*\)$/, ''))}</option>`).join('');
    sel.value = on.some((p) => p.id === c.primary) ? c.primary : 'auto';
  }
  function readAI() {
    const f = $('#settings-form');
    const keys = {},
      models = {};
    $$('[data-aikey]', f).forEach((i) => i.value.trim() && (keys[i.dataset.aikey] = i.value.trim()));
    $$('[data-aimodel]', f).forEach((i) => i.value.trim() && (models[i.dataset.aimodel] = i.value.trim()));
    // chave colada e ainda não colocada na lista
    const pv = $('#ai-paste').value.trim();
    const d = pv && F.ai.detect(pv);
    if (d && !d.guess && !keys[d.id]) keys[d.id] = pv;
    const v = (sel) => ((($(sel, f) || {}).value) || '').trim();
    return { keys, models, primary: $('#ai-primary').value || 'auto', customBase: v('[data-aibase]'), customName: v('[data-aicname]') };
  }
  function aiPut(id, key) {
    const card = $(`#ai-list [data-prov="${id}"]`);
    if (!card) return;
    $(`[data-aikey="${id}"]`, card).value = key;
    const c = Object.assign({}, readAI());
    renderAIList(c);
    const nc = $(`#ai-list [data-prov="${id}"]`);
    if (nc) nc.open = true;
    $('#ai-paste').value = '';
    $('#ai-pick-row').hidden = true;
    const p = F.ai.PROV.find((x) => x.id === id);
    $('#ai-detect').innerHTML = `${I('check')}<b>${esc(p.name)}</b> colocada${p.free ? ' (tem plano grátis)' : ''}. Toque em <b>Testar minhas IAs</b> ou em <b>Salvar</b>.`;
    $('#ai-detect').className = 'ai-detect ok';
  }
  function wireAI() {
    const paste = $('#ai-paste');
    $('#ai-paste-prov').innerHTML = F.ai.PROV.filter((p) => p.id !== 'custom').map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
    paste.addEventListener('input', () => {
      const v = paste.value.trim();
      const out = $('#ai-detect');
      out.className = 'ai-detect';
      $('#ai-pick-row').hidden = true;
      if (v.length < 12) return (out.textContent = '');
      const d = F.ai.detect(v);
      if (d && !d.guess) return aiPut(d.id, v);
      $('#ai-pick-row').hidden = false;
      if (d) $('#ai-paste-prov').value = d.id;
      out.textContent = d ? `Parece ser ${d.name}. Confira abaixo e toque em Colocar.` : 'Não deu para saber de qual IA é esta chave. Escolha abaixo e toque em Colocar.';
    });
    $('#ai-paste-add').addEventListener('click', () => {
      const v = paste.value.trim();
      if (v) aiPut($('#ai-paste-prov').value, v);
    });
    $('#ai-list').addEventListener('click', (e) => {
      const del = e.target.closest('[data-aidel]');
      if (!del) return;
      const card = del.closest('.ai-p');
      $$('input', card).forEach((i) => (i.value = ''));
      renderAIList(readAI());
      $('#ai-detect').textContent = 'IA tirada. Toque em Salvar para confirmar.';
    });
    $('#ai-list').addEventListener('change', (e) => {
      if (e.target.matches('[data-aikey],[data-aibase]')) renderAIPrimary(readAI());
    });
    $('#img-providers').addEventListener('change', imgProvSt);
  }
  function readSettings() {
    const f = $('#settings-form');
    const prov = ($('input[name=imageProvider]:checked', f) || {}).value || 'curated';
    const ai = readAI();
    return { ai, apiKey: ai.keys.anthropic || '', model: ai.models.anthropic || 'claude-opus-5-5', effort: f.effort.value, unsplashKey: f.unsplashKey.value.trim(), pexelsKey: f.pexelsKey.value.trim(), pixabayKey: f.pixabayKey.value.trim(), imageProvider: prov };
  }
  function bindSettings() {
    const d = $('#dlg-settings');
    d.addEventListener('close', () => {
      if (d.returnValue !== 'save') return;
      const s = readSettings();
      if (s.imageProvider === 'unsplash' && !s.unsplashKey) u.toast('Sem chave do Unsplash — usando o banco curado.', 'warn');
      if (s.imageProvider === 'pexels' && !s.pexelsKey) u.toast('Sem chave do Pexels — usando o banco curado.', 'warn');
      if (s.imageProvider === 'pixabay' && !s.pixabayKey) u.toast('Sem chave do Pixabay — usando o banco curado.', 'warn');
      u.store.set('settings', s);
      updAIStatus();
      onNiche();
      if (E.site && E.tab === 'ai') E.renderPanel();
      u.toast('Configurações salvas.' + (F.ai.hasKey() && !window.FORJA_ARTIFACT ? ' IA: ' + F.ai.label() : ''));
    });
    wireAI();
    $('#btn-test-ai').addEventListener('click', async () => {
      const out = $('#test-out');
      const btn = $('#btn-test-ai');
      const prev = u.store.get('settings', {}) || {};
      u.store.set('settings', Object.assign({}, prev, readSettings()));
      out.className = 'test-out ai-test';
      if (!F.ai.hasKey()) {
        u.store.set('settings', prev);
        out.textContent = 'Cole a chave de uma IA primeiro (acima).';
        return;
      }
      out.textContent = 'Testando cada IA…';
      btn.disabled = true;
      try {
        const r = await F.ai.testAll();
        out.innerHTML = r.map((x) => `<div class="${x.ok ? 'ok' : 'err'}">${x.ok ? '✓' : '✕'} <b>${esc(x.name)}</b> ${x.ok ? (x.model ? '— funcionando com ' + esc(x.model) : '— funcionando') : '— ' + esc(x.msg)}</div>`).join('') + (r.some((x) => x.ok) ? (r.length > 1 ? '<small>O Forja usa a primeira que funcionar; as outras ficam de reserva.</small>' : '') : '');
        if (!r.some((x) => x.ok)) u.store.set('settings', prev);
        // modelos que a IA mostrou viram sugestões no campo "Modelo"
        $$('#ai-list datalist').forEach((dl) => {
          const id = dl.id.replace('dl-ai-', '');
          dl.innerHTML = F.ai.knownModels(id).map((m) => `<option value="${esc(m)}"></option>`).join('');
        });
        updAIStatus();
      } catch (e) {
        out.innerHTML = `<div class="err">✕ ${esc(e.message)}</div>`;
        u.store.set('settings', prev);
      } finally {
        btn.disabled = false;
      }
    });
  }

  // ---------------- imagens enviadas no assistente ----------------
  function wizDestOptions(sel, video) {
    const opts = video ? [['hero', 'Capa do site (vídeo de fundo)'], ['vsec', 'Seção de vídeo (com play)'], ['bd', 'Fundo do site inteiro']] : [['bd', 'Plano de fundo (vídeo)'], ['hero', 'Capa do site']];
    for (let i = 0; i < 10; i++) opts.push([String(i), 'Página ' + (i + 1) + (video ? ' (vídeo de fundo)' : '')]);
    return opts.map(([v, n]) => `<option value="${v}"${String(sel) === v ? ' selected' : ''}>${n}</option>`).join('');
  }
  let lastUp = 0;
  function renderWizThumbs() {
    const box = $('#wiz-thumbs');
    // chegou foto nova: abre o “Suas imagens” para a pessoa ver e escolher onde cada uma vai
    const xi = $('#x-imgs');
    if (xi && state.uploads.length > lastUp) xi.open = true;
    lastUp = state.uploads.length;
    xtras();
    if (!state.uploads.length) return (box.innerHTML = '');
    const nBd = state.uploads.filter((x) => x.dest === 'bd').length;
    box.innerHTML =
      `<p class="hint">${state.uploads.length} ${state.uploads.length > 1 ? 'arquivos' : 'arquivo'}${state.uploads.some((x) => x.video) ? ` (${state.uploads.filter((x) => x.video).length} vídeo${state.uploads.filter((x) => x.video).length > 1 ? 's' : ''})` : ''}. ${nBd ? `<b>${nBd} no plano de fundo</b> → viram um vídeo animado atrás do site inteiro.` : ''} Escolha onde cada uma vai:</p><div class="wt-grid">` +
      state.uploads
        .map((x, i) => `<div class="wt"><div class="wt-img${x.video ? ' is-vid' : ''}" style="${x.url && !x.video ? `background-image:url('${esc(x.url)}')` : ''}">${x.video ? `${x.url ? `<video src="${esc(x.url)}#t=0.5" muted playsinline preload="metadata"></video>` : ''}<span class="wt-v">${I('play')} vídeo${x.mb ? ' · ' + (x.mb < 1 ? '<1' : Math.round(x.mb)) + ' MB' : ''}</span>` : ''}<button type="button" data-wdel="${i}" title="Tirar">${I('x')}</button></div><select data-wdest="${i}" aria-label="Onde usar">${wizDestOptions(x.dest, x.video)}</select></div>`)
        .join('') +
      '</div>';
  }
  const isVideo = (f) => /^video\//.test(f.type || '') || /\.(mp4|m4v|mov|webm)$/i.test(f.name || '');
  async function addWizImages(files) {
    const list = Array.from(files || []);
    for (const f of list) {
      try {
        // vídeo MP4: vai do jeito que está (vira a capa, o fundo ou uma seção de vídeo)
        if (isVideo(f)) {
          const mb = f.size / 1048576;
          if (mb > 95) {
            u.toast(`“${f.name}” tem ${Math.round(mb)} MB: grande demais para publicar (máximo ~95 MB). Encurte ou comprima no celular e mande de novo.`, 'err', 8000);
            continue;
          }
          const id = await F.media.put(f.type ? f : new Blob([f], { type: 'video/mp4' }));
          state.uploads.push({ ref: 'media:' + id, url: F.media.url(id), dest: state.uploads.some((x) => x.video && x.dest === 'hero') ? 'vsec' : 'hero', video: true, mb });
          if (mb > 25) u.toast(`Vídeo de ${Math.round(mb)} MB: funciona, mas o site fica mais pesado para abrir no celular. O ideal é até 20 MB.`, 'warn', 7000);
          continue;
        }
        const blob = await E.fileToBlob(f);
        const id = await F.media.put(blob);
        state.uploads.push({ ref: 'media:' + id, url: F.media.url(id), dest: 'bd' });
      } catch (err) {
        u.toast('Não consegui usar “' + f.name + '”: ' + err.message, 'err', 4000);
      }
    }
    renderWizThumbs();
    const nv = list.filter(isVideo).length;
    if (nv && nv === list.length) u.toast(nv > 1 ? 'Vídeos adicionados ✓ — o primeiro vai para a capa e os outros viram seções de vídeo (dá para trocar abaixo de cada um).' : 'Vídeo adicionado ✓ — ele vai para a capa do site (dá para trocar abaixo).', 'ok', 5500);
    else if (list.length) u.toast('Adicionadas ✓ — as fotos vão para o plano de fundo e os vídeos para a capa (dá para trocar abaixo de cada uma).', 'ok', 5000);
  }
  // ---------------- fotos enviadas no chat (álbum do link) ----------------
  F.chat = {
    ns: null,
    list: [],
    async init() {
      if (!window.claude || typeof window.claude.use !== 'function') return;
      try {
        this.ns = await window.claude.use('assets');
      } catch (e) {
        this.ns = null;
      }
      await this.refresh();
    },
    async refresh() {
      if (!this.ns) return [];
      try {
        const r = await this.ns.list();
        this.list = (r.assets || []).filter((a) => /^(image|video)\//.test(a.contentType)).reverse();
      } catch (e) {
        this.list = [];
      }
      renderChatTray();
      if (F.ref && F.ref.renderWizard) F.ref.renderWizard();
      if (E.site && E.tab === 'pages') E.renderPanel();
      return this.list;
    },
    // copia a foto do álbum para o projeto (assim ela vai junto no site baixado)
    async take(a) {
      const res = await fetch(a.url);
      if (!res.ok) throw new Error('não consegui abrir a foto (' + res.status + ')');
      const blob = await res.blob();
      const id = await F.media.put(blob);
      return { ref: 'media:' + id, url: F.media.url(id), video: /^video\//.test(a.contentType || blob.type) };
    },
  };
  function renderChatTray() {
    const box = $('#chat-photos');
    if (!box) return;
    if (!F.chat.ns) return (box.innerHTML = '');
    const L = F.chat.list;
    box.innerHTML = `<div class="ct-h"><b>${I('message')}Fotos que você mandou no chat</b><button type="button" class="btn-s" id="chat-refresh">${I('shuffle')}Atualizar</button></div>${
      L.length
        ? `<p class="hint">Toque numa foto para usar no site (vai para o plano de fundo em vídeo; dá para trocar o lugar depois).</p><div class="ct-grid">${L.map((a, i) => (/^video/.test(a.contentType) ? `<button type="button" class="ct-it vid" data-chat="${i}">${I('play')}<span>vídeo</span></button>` : `<button type="button" class="ct-it" data-chat="${i}" style="background-image:url('${esc(a.url)}')"></button>`)).join('')}</div>`
        : `<p class="hint">Nenhuma ainda. <b>Mande as fotos aqui no chat do Claude</b> e peça para colocar no Forja; depois toque em “Atualizar”.</p>`
    }`;
  }
  async function useChatPhoto(i) {
    const a = F.chat.list[i];
    if (!a) return;
    try {
      u.toast('Pegando a foto…', 'ok', 1200);
      const t = await F.chat.take(a);
      state.uploads.push({ ref: t.ref, url: t.video ? '' : t.url, dest: 'bd', video: t.video });
      renderWizThumbs();
      summary();
      u.toast(t.video ? 'Vídeo adicionado ao plano de fundo ✓' : 'Foto adicionada ✓ — escolha embaixo dela onde vai.', 'ok', 3500);
    } catch (e) {
      u.toast('Não consegui usar essa foto: ' + e.message, 'err', 4000);
    }
  }

  // coloca as imagens do assistente no site gerado
  function applyUploads(site) {
    const bd = state.uploads.filter((x) => x.dest === 'bd' && !x.video).map((x) => x.ref);
    const bdv = state.uploads.find((x) => x.dest === 'bd' && x.video);
    if (bd.length || bdv) site.backdrop = { on: true, mode: 'video', particles: true, images: bd, video: bdv ? bdv.ref : '' };
    const hero = state.uploads.find((x) => x.dest === 'hero' && !x.video);
    const heroS = site.sections.find((s) => s.type === 'hero');
    if (hero && heroS) heroS.data.image = hero.ref;
    // vídeos enviados viram a capa cinema (um depois do outro, como um filme)
    const vids = state.uploads.filter((x) => x.video && (x.dest === 'bd' || x.dest === 'hero')).map((x) => x.ref);
    if (vids.length && heroS) {
      heroS.data.videos = vids;
      heroS.data.video = vids[0];
      if (site.meta.level !== 'avancado' && heroS.variant !== 'scroll') heroS.variant = 'film';
    }
    // seções de vídeo com play (antes do contato)
    state.uploads.filter((x) => x.video && x.dest === 'vsec').forEach((x) => {
      const vs = F.gen.videoSection(site, x.ref);
      let at = site.sections.findIndex((s) => s.type === 'cta' || s.type === 'contact');
      if (at < 0) at = site.sections.length - 1;
      site.sections.splice(at, 0, vs);
    });
    const vPage = {};
    state.uploads.filter((x) => x.video && /^\d+$/.test(x.dest)).forEach((x) => (vPage[x.dest] = x.ref));
    const byPage = {};
    state.uploads.filter((x) => !x.video && /^\d+$/.test(x.dest)).forEach((x) => (byPage[x.dest] = byPage[x.dest] || []).push(x.ref));
    Object.keys(vPage).forEach((k) => (byPage[k] = byPage[k] || []));
    const keys = Object.keys(byPage).map(Number);
    if (!keys.length) return;
    let ps = site.sections.find((s) => s.type === 'pages');
    if (!ps) {
      ps = F.gen.newSection(site, 'pages');
      site.sections.splice(site.sections.findIndex((s) => s.type === 'hero') + 1, 0, ps);
    }
    const pack = F.niches.packFor(F.niches.detect(site.meta.niche));
    const m = site.meta;
    const ctx = { name: m.name, niche: m.nicheLabel.toLowerCase(), Niche: m.nicheLabel, city: m.city, em_city: m.city ? ' em ' + m.city : '', q: m.q };
    while (ps.data.pages.length <= Math.max(...keys)) ps.data.pages.push(F.gen.pageContent(pack, (v) => u.fill(v, ctx), ps.data.pages.length));
    keys.forEach((k) => {
      if (byPage[k].length) ps.data.pages[k].images = byPage[k];
      if (vPage[k]) ps.data.pages[k].video = vPage[k];
    });
  }

  // ---------------- perguntas do Forja (quando falta informação) ----------------
  // nicho que o Forja não conhece + IA ligada: a IA escreve o que o app/sistema/banco desse negócio faz (até 9 s; senão vale o modelo genérico)
  async function enrichAuto() {
    const P = state.parts;
    if (!F.ai.hasKey() || nicheNow().known) return;
    const need = ['app', 'sys', 'db'].filter((k) => P[k] && !ptxt(k) && partText(k));
    if (!need.length) return;
    const key = nicheKey();
    if (state.autoFor === key) return;
    const lab = ($('#wizard').elements.namedItem('niche') || {}).value || ($('#quick-cmd').value || '').slice(0, 80);
    try {
      const out = await Promise.race([F.ai.suggestParts(lab, need), new Promise((_, no) => setTimeout(() => no(new Error('demorou')), 9000))]);
      state.autoFor = key;
      state.autoText = out;
    } catch (e) {
      console.warn('[Forja] modelo da IA indisponível, usando o modelo pronto:', e.message);
    }
  }
  async function askFirst(r) {
    // perguntas só quando a pessoa ligou "Perguntar antes de criar"
    if (!u.store.get('askFirst', false)) return true;
    const P = state.parts;
    const key = u.hash([$('#quick-cmd').value, ptxt('app'), ptxt('sys'), ptxt('db'), JSON.stringify(P)].join('\u0001'));
    if (state.askKey !== key) state.answers = null;
    const Q = F.ask.list({ P, I0: r.input, plan: partsPlan(), state, main: $('#quick-cmd').value, app: ptxt('app'), sys: ptxt('sys'), db: ptxt('db') });
    if (!Q.length || (state.askKey === key && state.answers)) return true;
    const a = await F.ask.open(Q, state.answers);
    if (!a) return false;
    state.answers = a;
    state.askKey = key;
    // respostas que mudam a tela de criar
    const nm = $('#wizard').elements.namedItem('name');
    if (a.name && nm) nm.value = r.input.name = a.name;
    const TONE_STYLE = { proximo: 'organico', serio: 'corporativo', luxo: 'luxo', jovem: 'vibrante' };
    const st = a.style && a.style !== 'auto' ? a.style : TONE_STYLE[a.tone];
    if (st && F.styles.STYLES[st]) {
      state.style = st;
      renderStyles();
    }
    if (a.login) Object.assign(state, { login: a.login !== 'nao', who: a.login === 'equipe' ? 'staff' : 'all' });
    if (a.who === 'equipe') state.who = 'staff';
    if (a.dbId) state.dbId = a.dbId;
    if (a.notify === 'sim' || a.tables) P.db = true;
    renderQopts();
    return true;
  }

  // ---------------- criar por comando de texto ----------------
  const LV_NAME = (k) => (F.gen.LEVELS[k] || {}).name;
  // acerta o que o texto diz: "app de jogos" → o negócio é "jogos"; "estúdio Pixel Games" e "Pixel Games, jogos…" → o nome é Pixel Games
  function fixIdentity(txt, r) {
    const I = r.input;
    if (I.niche) I.niche = I.niche.replace(/^(?:um |uma |o |a )?(?:app(?:licativo)?|sistema|site|banco de dados|painel|plataforma)\s+(?:de |da |do |das |dos |para (?:a |o |as |os )?|pra )/i, '').trim() || I.niche;
    if (I.name) return;
    const t = String(txt || '').trim();
    const CAP = "[A-ZÀ-Ý][\\p{L}&'’-]*";
    let m = t.match(new RegExp('(?:est[úu]dio|empresa|marca|ag[êe]ncia|grupo|escrit[óo]rio|studio|loja|espa[çc]o|centro|instituto)\\s+(' + CAP + '(?:\\s+(?:' + CAP + '|e|de|da|do|dos)){0,3})', 'u'));
    if (m) {
      I.name = m[1].replace(/\s+(?:e|de|da|do|dos)$/i, '').trim();
      return;
    }
    // "Pixel Games, jogos com ranking…": o nome vem primeiro, depois a vírgula e o tipo de negócio
    m = t.match(new RegExp('^(' + CAP + '(?:\\s+(?:' + CAP + '|&))+),\\s+(.{4,})', 'u'));
    if (m && !/^(?:app|aplicativo|site|sistema|banco)\b/i.test(m[1])) {
      const rest = F.cmd.parseCreate(m[2]).input;
      if (rest.niche && F.niches.detect(rest.niche).known) {
        I.name = m[1].trim();
        I.niche = rest.niche;
      }
    }
  }
  function quickParse() {
    resolveConflicts();
    const main = $('#quick-cmd').value.trim();
    const P = state.parts;
    const side = ['app', 'sys', 'db'].filter((k) => P[k]).map(ptxt).filter(Boolean).join('\n');
    // "App da pizzaria Forno Bom em Natal para…" → "pizzaria Forno Bom em Natal, para…" (acha o nome e o tipo)
    const biz = (s) =>
      s
        .replace(/^\s*(?:o |um |uma )?(?:app|aplicativo|sistema|banco de dados|painel|plataforma)\s+(?:da|do|de|das|dos|pra|para(?: a| o| os| as)?)\s+/i, '')
        .replace(/^([^.\n:]{3,80}?)\s*:\s*/, '$1, ')
        .replace(/^([^.\n,]{3,80}?)\s+(para|com|que)\s+/i, '$1, $2 ');
    const mp = F.maps.parse(main);
    state.maps = mp.isMaps ? mp : null;
    const txt = (mp.isMaps ? mp.prompt : main) || biz(side);
    if (!txt) {
      $('#quick-cmd').focus();
      u.toast(P.site ? 'Toque em Gerador de prompt para criar o prompt (ou escreva o seu).' : 'Cole o prompt de pelo menos uma parte (ou escreva o nome e o tipo do negócio).', 'warn', 4500);
      return null;
    }
    // sem nível escrito no prompt, vale a categoria escolhida nos botões
    const r = F.cmd.parseCreate(F.cmd.parseCreate(txt).input.level ? txt : setPromptLevel(txt, state.level));
    fixIdentity(txt, r);
    // sem prompt do site: os outros prompts só dão o nome, o tipo e o contato do negócio
    // do Google Maps: nome, categoria, cidade e contatos certinhos
    if (mp.isMaps) {
      ['name', 'city', 'address', 'phone', 'whatsapp', 'instagram', 'email'].forEach((k) => mp[k] && (r.input[k] = mp[k]));
      if (mp.category && F.niches.detect(mp.category).known) r.input.niche = mp.category;
    }
    if (!main) {
      r.actions = [];
      // o tipo de negócio pode estar no meio do texto ("…receber os avisos da escola")
      if (!F.niches.detect(r.input.niche || '').known) {
        const d1 = F.niches.detect(side);
        if (d1.niche && !/^(?:aplicativo|app|sistema|site)$/i.test(d1.niche.label)) r.input.niche = d1.niche.label;
      }
    }
    const f = $('#wizard');
    const I0 = r.input;
    ['niche', 'name', 'city', 'whatsapp', 'phone', 'email', 'instagram', 'address', 'tagline', 'description'].forEach((k) => {
      const el = f.elements.namedItem(k);
      if (!el) return;
      if (I0[k]) {
        el.value = I0[k];
        el.dataset.manual = '';
      } else if (!el.dataset.manual) el.value = '';
    });
    // fotos de outro negócio não entram neste site
    if (state.uploads.length && state.uploadsFor && (!I0.name || u.norm(I0.name) !== u.norm(state.uploadsFor))) {
      state.uploads = [];
      state.uploadsFor = '';
      renderWizThumbs();
      u.toast('As fotos do site anterior foram tiradas. Adicione as fotos deste negócio em “Suas imagens”.', 'ok', 6500);
    }
    if (I0.level) state.level = I0.level;
    if (I0.style) state.style = I0.style;
    if (I0.lang && f.lang) f.lang.value = I0.lang;
    state.hero = I0.hero || '';
    state.videoQ = I0.videoQ || '';
    state.wantDb = !!I0.wantDb;
    state.brief = I0.brief || null;
    // o prompt do site também liga as partes que ele pede (app, banco, login, sistemas)
    if (main) {
      if (I0.kind === 'app') P.app = true;
      if (I0.wantDb) P.db = true;
      if (I0.noDb) P.db = false;
      if (I0.login) Object.assign(state, { login: true }, { parts: Object.assign(P, { app: true, db: true }) });
      if (r.actions.some((a) => a.a !== 'delSec' && /^sys-/.test(a.type || '')) || (I0.systems || []).length) P.sys = true;
    }
    const AP = F.parts.parseApp(P.app ? partText('app') : '');
    if (P.app && AP.login != null) state.login = AP.login;
    if (P.app && AP.staff) state.who = 'staff';
    renderQopts();
    if (I0.pages && f.pages) f.pages.value = I0.pages;
    renderLevels();
    renderStyles();
    onNiche();
    $('#niche-suggest').classList.remove('on');
    const lab = { niche: 'Nicho', name: 'Nome', city: 'Cidade', whatsapp: 'WhatsApp', phone: 'Telefone', email: 'E-mail', instagram: 'Instagram', address: 'Endereço' };
    const chips = Object.keys(lab).filter((k) => I0[k]).map((k) => `<span class="k"><b>${lab[k]}:</b>${esc(k === 'instagram' ? '@' + I0[k] : I0[k])}</span>`);
    chips.push(`<span class="k"><b>Nível:</b>${esc(LV_NAME(state.level))}</span>`);
    if (I0.lang) chips.push(`<span class="k"><b>Idioma:</b>${I0.lang === 'en' ? 'inglês' : 'espanhol'}</span>`);
    if (I0.videoQ) chips.push(`<span class="k"><b>Vídeo:</b>${esc(I0.videoQ)}</span>`);
    // o que cada parte vai fazer
    const plan = partsPlan();
    chips.push(`<span class="k"><b>Criar:</b>${esc(Object.keys(PART_NAME).filter((k) => P[k]).map((k) => PART_NAME[k]).join(' + '))}</span>`);
    const SN = (k) => (F.sys.KINDS.find((x) => x.id === k) || { name: k }).name;
    if (P.app) {
      const a = plan.app;
      const bits = [state.login ? (state.who === 'staff' ? 'login só da equipe' : 'login') : 'sem login', a.notices ? 'avisos' : '', a.sys.length ? a.sys.map(SN).join(', ') : ''].filter(Boolean);
      chips.push(`<span class="k"><b>App:</b>${esc(bits.join(' · '))}</span>`);
    }
    if (P.sys && plan.sys.kinds.length) {
      const c = plan.sys.cfg;
      const days = c.days ? c.days.join(', ') : '';
      chips.push(`<span class="k"><b>Sistema:</b>${esc(plan.sys.kinds.map(SN).join(', ') + (c.open ? (c.open === c.close ? ' · 24 horas' : ` · ${c.open}–${c.close}`) + (c.pause ? ` (pausa ${c.pause.replace('-', '–')})` : '') : '') + (days ? ` · ${days}` : '') + (c.fields ? ` · ${c.fields.length} perguntas` : '') + (c.services ? ` · ${c.services.length} serviços` : ''))}</span>`);
    }
    if (P.db || I0.wantDb) {
      const t = plan.db.tables;
      chips.push(`<span class="k"><b>Banco de dados:</b>${esc(['sim', t.length ? 'cadastros: ' + t.map((x) => x.name).join(', ') : '', plan.db.notify ? 'aviso no e-mail' : ''].filter(Boolean).join(' · '))}</span>`);
    }
    chips.push(`<span class="k"><b>Estilo:</b>${esc(state.style === 'auto' ? 'automático' : F.styles.STYLES[state.style].name)}</span>`);
    r.actions.forEach((a) => chips.push(`<span class="k">${esc(a.desc)}</span>`));
    $('#quick-out').innerHTML = `<span class="lb">Entendi assim (corrija nos campos abaixo se precisar):</span>${chips.join('')}`;
    return r;
  }

  // ---------------- não perder nada se o Android fechar o arquivo ----------------
  // aberto pelos Downloads do Android (content://) ou como arquivo no celular
  const fromDownloads = () => location.protocol === 'content:' || (location.protocol === 'file:' && /Android/i.test(navigator.userAgent));
  function initKeep() {
    // aviso + caminho para instalar de verdade
    const warn = $('#dl-warn');
    const snooze = +(u.store.get('dlWarnUntil', 0) || 0);
    if (warn && fromDownloads() && Date.now() > snooze) warn.hidden = false;
    $('#dl-warn-x').addEventListener('click', () => {
      warn.hidden = true;
      u.store.set('dlWarnUntil', Date.now() + 3 * 864e5);
    });
    $('#dl-warn-go').addEventListener('click', () => {
      openAppDlg();
      setTimeout(() => {
        const gh = $('#app-gh-box');
        if (gh && !gh.hidden) gh.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    });
    // rascunho do prompt e da categoria: volta sozinho se o arquivo for reaberto
    const q = $('#quick-cmd');
    const d = u.store.get('draft', null);
    if (d && Date.now() - d.at < 7 * 864e5) ['app', 'sys', 'db'].forEach((k) => d[k] && $('#q-p-' + k) && !$('#q-p-' + k).value && ($('#q-p-' + k).value = d[k]));
    if (d && d.t && Date.now() - d.at < 7 * 864e5 && !q.value) {
      q.value = d.t;
      if (d.level && F.gen.LEVELS[d.level]) {
        state.level = d.level;
        renderLevels();
      }
    }
    const keep = u.debounce(() => u.store.set('draft', { t: q.value, app: ptxt('app'), sys: ptxt('sys'), db: ptxt('db'), level: state.level, at: Date.now() }), 400);
    q.addEventListener('input', keep);
    const readApp = u.debounce(() => {
      const a = F.parts.parseApp(ptxt('app'));
      if (a.login != null) state.login = a.login;
      if (a.staff) state.who = 'staff';
      renderQopts();
    }, 350);
    ['app', 'sys', 'db'].forEach((k) =>
      $('#q-p-' + k).addEventListener('input', () => {
        keep();
        if (k === 'app') readApp();
        if (k === 'sys') renderQopts();
      })
    );
    $('#quick-lv').addEventListener('click', () => setTimeout(keep, 50));
    // "continuar editando" o último site aberto
    const last = u.store.get('lastSite', null);
    if (last && last.id && Date.now() - last.at < 14 * 864e5)
      F.db.get(last.id).then((site) => {
        if (!site || E.site) return;
        const box = $('#resume');
        box.innerHTML = `<span>${I('edit')}Continuar editando <b>${esc(site.meta.name)}</b></span><button type="button" class="btn-s primary" id="resume-go">Abrir</button><button type="button" class="ib" id="resume-x" title="Fechar">${I('x')}</button>`;
        box.hidden = false;
        $('#resume-go').addEventListener('click', () => {
          box.hidden = true;
          go('studio');
          E.open(site);
        });
        $('#resume-x').addEventListener('click', () => {
          box.hidden = true;
          u.store.set('lastSite', null);
        });
      }).catch(() => {});
  }

  // ---------------- baixar / instalar o app ----------------
  let installEvt = null;
  function openAppDlg() {
    const a = $('#app-dl');
    const note = $('#app-dl-note');
    note.textContent = '';
    const web = /^https?:/.test(location.protocol);
    if (window.FORJA_SINGLE) a.href = web ? location.href.split('#')[0] : '#';
    a.dataset.local = window.FORJA_SINGLE && !web ? '1' : '';
    $('#app-install').hidden = !installEvt;
    // já está num endereço https (o app publicado): não precisa publicar de novo
    const gh = $('#app-gh-box');
    if (gh) gh.hidden = web && !window.FORJA_ARTIFACT;
    if (window.FORJA_ARTIFACT) {
      $('#app-install-hint').textContent = 'Para ter o Forja como app no celular, abra este link no navegador do celular e adicione à tela inicial. Ele ganha um ícone e abre direto no Forja.';
      $('#dlg-app').showModal();
      return;
    }
    $('#app-install-hint').textContent = installEvt
      ? 'Seu navegador permite instalar o Forja como aplicativo: ícone na tela inicial, abre em tela cheia e funciona offline.'
      : web
      ? 'Para instalar: no Chrome/Edge use o ícone de instalar na barra de endereço (ou menu ⋮ → “Instalar app”). No iPhone, use Compartilhar → “Adicionar à Tela de Início”.'
      : 'Quando o Forja estiver publicado num link (GitHub Pages, Netlify…), ele pode ser instalado no celular e no computador, com ícone na tela inicial e funcionando offline.';
    $('#dlg-app').showModal();
  }
  function initPWA() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      installEvt = e;
      $('#app-install').hidden = false;
      $('#nav-install').hidden = false;
    });
    window.addEventListener('appinstalled', () => {
      installEvt = null;
      u.toast('App instalado! Procure o ícone “Forja” no seu aparelho.');
    });
    if (!window.FORJA_SINGLE && /^https?:/.test(location.protocol) && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  function artifactMode() {
    if (!window.FORJA_ARTIFACT) return;
    const op = $('[data-exp="open"]');
    if (op) op.remove();
    const sec = $('#settings-form section');
    if (sec) sec.insertAdjacentHTML('afterbegin', '<p class="hint warn">Neste link a IA usa a sua própria conta da Claude, sem precisar de chave (ela pede permissão na primeira vez). A chave abaixo só é usada no arquivo baixado (forja.html).</p>');
    const ic = $('#img-cur');
    if (ic) ic.insertAdjacentHTML('afterend', '<p class="hint warn">Neste link as fotos do banco não aparecem na pré-visualização (restrição de segurança), mas aparecem normalmente no site baixado. Fotos enviadas do aparelho aparecem na hora.</p>');
  }

  // ---------------- quando a galeria não abre ----------------
  let pickTarget = null;
  function watchPickers() {
    document.addEventListener(
      'click',
      (e) => {
        const lab = e.target.closest('label');
        const inp = lab && lab.querySelector('input[type=file]');
        if (!inp || (inp.accept || '').includes('json')) return;
        let opened = false;
        const mark = () => (opened = true);
        window.addEventListener('blur', mark, { once: true });
        document.addEventListener('visibilitychange', mark, { once: true });
        inp.addEventListener('change', mark, { once: true });
        setTimeout(() => {
          window.removeEventListener('blur', mark);
          document.removeEventListener('visibilitychange', mark);
          if (opened || document.hidden) return;
          pickTarget = inp;
          const z = $('#paste-zone');
          z.textContent = 'Segure aqui e toque em “Colar”';
          const d = $('#dlg-pick');
          if (!d.open) d.showModal();
        }, 1800);
      },
      true
    );
    const z = $('#paste-zone');
    z.addEventListener('focus', () => (z.textContent = ''));
    z.addEventListener('paste', (e) => {
      e.preventDefault();
      const cd = e.clipboardData || window.clipboardData;
      let files = Array.from((cd && cd.files) || []).filter((f) => /^image\//.test(f.type));
      if (!files.length && cd && cd.items) files = Array.from(cd.items).filter((it) => it.kind === 'file' && /^image\//.test(it.type)).map((it) => it.getAsFile()).filter(Boolean);
      if (!files.length) {
        z.textContent = 'Não veio nenhuma imagem. Copie a foto (não o link) e tente de novo.';
        return;
      }
      if (!pickTarget) return;
      try {
        const dt = new DataTransfer();
        files.forEach((f) => dt.items.add(f));
        pickTarget.files = dt.files;
        pickTarget.dispatchEvent(new Event('change', { bubbles: true }));
        $('#dlg-pick').close();
        u.toast(files.length > 1 ? files.length + ' imagens coladas ✓' : 'Imagem colada ✓');
      } catch (err) {
        z.textContent = 'Este aparelho não deixou colar. Use a opção 2 (abrir no navegador).';
      }
    });
  }

  // ---------------- início ----------------
  function init() {
    icons();
    artifactMode();
    renderChips();
    renderLevels();
    renderStyles();
    renderCustom();
    E.init();

    document.addEventListener('click', (e) => {
      const g = e.target.closest('[data-go]');
      if (g) {
        e.preventDefault();
        if (g.dataset.go === 'studio' && !E.site) return;
        go(g.dataset.go);
      }
      const o = e.target.closest('[data-open="settings"]');
      if (o && !e.target.closest('#panel-body')) openSettings();
      if (e.target.closest('[data-open="app"]')) openAppDlg();
      // menus
      const mv = e.target.closest('#btn-vary'),
        me = e.target.closest('#btn-export');
      if (mv || me) {
        const m = mv ? $('#menu-vary') : $('#menu-export');
        const was = m.classList.contains('on');
        $$('.menu').forEach((x) => x.classList.remove('on'));
        if (!was) m.classList.add('on');
      } else if (!e.target.closest('.menu')) $$('.menu').forEach((x) => x.classList.remove('on'));
      const vb = e.target.closest('.menu [data-vary]');
      if (vb) vary(vb.dataset.vary);
      const eb = e.target.closest('[data-exp]');
      if (eb) exp(eb.dataset.exp);
      const sc = e.target.closest('.site-card [data-act]');
      if (sc) siteAction(sc.closest('.site-card').dataset.id, sc.dataset.act);
      // abas: Tudo, Sites, Apps, Sistemas, Bancos de dados
      const kt = e.target.closest('[data-kind-tab]');
      if (kt) {
        state.kindTab = kt.dataset.kindTab;
        u.store.set('kindTab', state.kindTab);
        renderSites();
      }
      // "Criar app" / "Criar sistema"…: abre a tela de criar já marcada
      const nk = e.target.closest('[data-new-kind]');
      if (nk) {
        const k = nk.dataset.newKind;
        state.parts = { site: k === 'site', app: k === 'app', sys: k === 'site' || k === 'sys', db: k === 'db' };
        go('create');
        renderQopts();
      }
      if (!e.target.closest('.niche-box')) $('#niche-suggest').classList.remove('on');
      if (e.target.closest('[data-close]')) {
        const dl = e.target.closest('dialog');
        if (dl) dl.close();
      }
    });

    $('#levels').addEventListener('click', (e) => {
      const b = e.target.closest('[data-level]');
      if (!b) return;
      state.level = b.dataset.level;
      renderLevels();
      summary();
      if (state.level === 'personalizado') setTimeout(() => $('#st-custom').scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    });
    $('#styles').addEventListener('click', (e) => {
      const b = e.target.closest('[data-style]');
      if (!b) return;
      state.style = b.dataset.style;
      renderStyles();
      summary();
    });
    const inN = $('#in-niche');
    inN.addEventListener('input', onNiche);
    inN.addEventListener('focus', onNiche);
    inN.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') $('#niche-suggest').classList.remove('on');
    });
    document.addEventListener('click', (e) => {
      const n = e.target.closest('[data-niche]');
      if (!n) return;
      inN.value = n.dataset.niche;
      $('#niche-suggest').classList.remove('on');
      onNiche();
    });
    $('#btn-surprise').addEventListener('click', () => {
      const extra = ['Escola de surf', 'Marca de velas aromáticas', 'Clínica de estética', 'Vinícola', 'Studio de pilates', 'Food truck de tacos', 'Escape room', 'Hotel boutique em Lisboa', 'Loja de bicicletas', 'Haras de cavalos', 'Estúdio de tatuagem', 'Startup de IA', 'Cervejaria artesanal', 'Torre residencial de luxo', 'Resort de esqui'];
      inN.value = extra[Math.floor(Math.random() * extra.length)];
      onNiche();
    });
    $('#use-ai').addEventListener('change', (e) => {
      u.store.set('useAi', e.target.checked);
      summary();
    });
    // a barra de baixo também entende os prompts (antes da checagem do campo "nicho")
    $('#btn-generate').addEventListener('click', (e) => {
      const hasPrompt = $('#quick-cmd').value.trim() || ['app', 'sys', 'db'].some((k) => state.parts[k] && ptxt(k));
      // o formulário vai ser conferido pelo navegador: se algum campo dos passos guardados estiver errado
      // (nicho vazio, e-mail incompleto…), abre os passos para o aviso aparecer em cima do campo
      if ($('#in-niche').value.trim() || !hasPrompt) {
        if (!$('#wizard').checkValidity()) openManual();
        return;
      }
      e.preventDefault();
      const r = quickParse();
      if (r) askFirst(r).then((ok) => ok && generate(null, r));
    });
    $('#wizard').addEventListener('submit', generate);
    // “Montar passo a passo”: lembra se a pessoa deixou aberto
    const man = $('#manual');
    if (man) {
      if (u.store.get('manualOpen')) man.open = true;
      man.addEventListener('toggle', () => u.store.set('manualOpen', man.open));
    }
    $('#chat-photos').addEventListener('click', (e) => {
      if (e.target.closest('#chat-refresh')) return F.chat.refresh().then((l) => u.toast(l.length ? l.length + ' fotos no álbum' : 'Nenhuma foto ainda', 'ok', 2000));
      const b = e.target.closest('[data-chat]');
      if (b) useChatPhoto(+b.dataset.chat);
    });
    F.chat.init();
    // o que a pessoa digita nos campos fica (não é apagado pelo próximo prompt)
    $('#wizard').addEventListener('input', (e) => {
      if (e.isTrusted && e.target.name && ['niche', 'name', 'city', 'whatsapp', 'phone', 'email', 'instagram', 'address', 'tagline', 'description'].includes(e.target.name)) e.target.dataset.manual = '1';
    });
    $('#wiz-imgs').addEventListener('change', (e) => {
      const files = e.target.files;
      // fotos novas depois de criar um site: as do site anterior saem
      if (state.uploadsFor && state.uploads.length) {
        state.uploads = [];
        u.toast('Fotos do site anterior tiradas; ficam só as novas.', 'ok', 4000);
      }
      state.uploadsFor = '';
      addWizImages(files).finally(() => (e.target.value = ''));
    });
    $('#wiz-thumbs').addEventListener('change', (e) => {
      const s = e.target.closest('[data-wdest]');
      if (!s) return;
      state.uploads[+s.dataset.wdest].dest = s.value;
      renderWizThumbs();
    });
    $('#wiz-thumbs').addEventListener('click', (e) => {
      const b = e.target.closest('[data-wdel]');
      if (!b) return;
      state.uploads.splice(+b.dataset.wdel, 1);
      renderWizThumbs();
    });
    const qo = u.store.get('qopts', null);
    if (qo && qo.parts) Object.assign(state, { parts: Object.assign({ site: true, app: false, sys: true, db: false }, qo.parts), login: !!qo.login, who: qo.who === 'staff' ? 'staff' : 'all' });
    else if (qo) Object.assign(state, { parts: { site: true, app: qo.kind === 'app', sys: true, db: !!qo.db || !!qo.login }, login: !!qo.login });
    else state.parts.db = F.sysui.dbs().length > 0;
    if (qo && qo.dbId) state.dbId = qo.dbId;
    $('#q-dbsel').addEventListener('click', (e) => {
      const b = e.target.closest('[data-dbsel]');
      if (!b) return;
      state.dbId = b.dataset.dbsel;
      renderQopts();
    });
    renderQopts();
    $('#q-parts').addEventListener('click', (e) => {
      const b = e.target.closest('[data-part]');
      if (!b) return;
      const k = b.dataset.part;
      const P = state.parts;
      P[k] = !P[k];
      if (!P.site && !P.app && !P.sys && !P.db) {
        P[k] = true;
        return u.toast('Marque pelo menos uma parte.', 'warn', 2500);
      }
      if (k === 'db' && !P.db && state.login) {
        state.login = false;
        u.toast('Login desligado: ele precisa do banco de dados para guardar as contas.', 'warn', 4000);
      }
      renderQopts();
      // abriu uma parte: a caixa do prompt dela aparece logo abaixo
      if (P[k] && k !== 'site') {
        const ta = $('#q-p-' + k);
        setTimeout(() => {
          ta.closest('.pbox').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          if (window.innerWidth > 760) ta.focus();
        }, 60);
      }
    });
    $('#q-login').addEventListener('click', (e) => {
      const b = e.target.closest('[data-login]');
      if (!b) return;
      state.login = b.dataset.login === '1';
      if (state.login && !state.parts.db) {
        state.parts.db = true;
        u.toast('Banco de dados ligado junto: é ele que guarda as contas.', 'ok', 3500);
      }
      renderQopts();
    });
    $('#q-who').addEventListener('click', (e) => {
      const b = e.target.closest('[data-who]');
      if (!b) return;
      state.who = b.dataset.who === 'staff' ? 'staff' : 'all';
      renderQopts();
    });
    $$('[data-pex]').forEach((b) =>
      b.addEventListener('click', () => {
        const k = b.dataset.pex;
        const ta = $('#q-p-' + k);
        const ex = F.parts.example(k, $('#in-niche').value || $('#quick-cmd').value);
        if (ta.value.trim() && ta.value.trim() !== ex && !confirm('Trocar o que está escrito pelo exemplo?')) return;
        ta.value = ex;
        ta.dispatchEvent(new Event('input'));
        ta.focus();
      })
    );
    renderQuickLv();
    $('#quick-lv').addEventListener('click', (e) => {
      const b = e.target.closest('[data-qlv]');
      if (!b) return;
      state.level = b.dataset.qlv;
      renderLevels();
      const q = $('#quick-cmd');
      if (q.value.trim()) {
        q.value = setPromptLevel(q.value, state.level);
        quickParse();
      } else u.toast(`${LV_NAME(state.level)} escolhido. Agora toque em Gerador de prompt.`, 'ok', 3000);
    });
    $('#quick-fill').addEventListener('click', () => {
      if (quickParse()) {
        openManual();
        $('#st-niche').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    $('#quick-go').addEventListener('click', async () => {
      u.toast.clear();
      const r = quickParse();
      if (!r) return;
      await enrichAuto();
      if (await askFirst(r)) generate(null, r);
    });
    // qual caixa foi escrita por último (se houver dois negócios diferentes, vale o mais novo)
    BOXES.forEach((sel) => {
      const el = $(sel);
      if (el) el.addEventListener('input', () => ((state.edit = state.edit || {})[sel] = Date.now()));
    });
    // perguntas antes de criar: desligadas por padrão (cria direto e mostra, como o Lovable)
    const ak = $('#ask-first');
    if (ak) {
      ak.checked = !!u.store.get('askFirst', false);
      ak.addEventListener('change', () => u.store.set('askFirst', ak.checked));
    }
    $('#quick-cmd').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) $('#quick-go').click();
    });
    $('#app-dl').addEventListener('click', async (e) => {
      if (window.FORJA_ARTIFACT) {
        e.preventDefault();
        const note = $('#app-dl-note');
        note.textContent = 'Preparando o arquivo…';
        try {
          const r = await fetch('forja.html');
          if (!r.ok) throw new Error(r.status);
          const st = await u.saveFile('forja.html', await r.text());
          note.textContent = st === 'saved' ? 'Pronto! Abra o forja.html no computador ou pelo Chrome no Android.' : '';
        } catch (err) {
          note.textContent = 'Não consegui baixar por aqui. Use o arquivo forja.html que foi enviado no chat.';
        }
        return;
      }
      if (e.currentTarget.dataset.local) {
        e.preventDefault();
        $('#app-dl-note').textContent = 'Você já está usando o arquivo do app (forja.html). Para levar a outro aparelho, envie esse mesmo arquivo por WhatsApp, e-mail ou Google Drive.';
      }
    });
    $('#nav-install').addEventListener('click', () => $('#app-install').click());
    $('#app-install').addEventListener('click', async () => {
      if (!installEvt) return;
      installEvt.prompt();
      try {
        await installEvt.userChoice;
      } catch (err) {}
      installEvt = null;
      $('#app-install').hidden = true;
    });
    initPWA();
    initKeep();
    F.ai.initLink().then(() => {
      updAIStatus();
      if (E.site && E.tab === 'ai') E.renderPanel();
    });
    $('#pub-dl').addEventListener('click', () => exp('html'));
    $('#btn-publish').addEventListener('click', () => F.publish.open());
    $('#import-json').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      try {
        const s = JSON.parse(await f.text());
        if (!s || !s.sections || !s.theme || !s.meta) throw new Error('arquivo inválido');
        s.id = s.id || u.uid('site_');
        if (s._media) await F.media.unpack(s._media);
        delete s._media;
        await F.db.put(s);
        renderSites();
        refreshCount();
        u.toast('Projeto importado.');
      } catch (err) {
        u.toast('Não consegui importar: ' + err.message, 'err');
      }
      e.target.value = '';
    });
    bindSettings();
    bindBackup();
    bindSales();
    watchPickers();
    if (window.FORJA_ARTIFACT) $('#px-link-note').hidden = false;
    $('#px-test').addEventListener('click', async () => {
      const k = $('#pixabay-key').value.trim();
      const out = $('#px-out');
      if (!k) return (out.textContent = 'Cole a chave primeiro.');
      out.className = 'test-out';
      out.textContent = 'Testando…';
      const r = await F.images.testPixabay(k);
      out.className = 'test-out ' + (r.ok ? 'ok' : 'err');
      out.textContent = r.msg;
    });
    $('#px-save').addEventListener('click', () => {
      const s = Object.assign({}, u.store.get('settings', {}) || {}, readSettings());
      u.store.set('settings', s);
      u.toast(s.pixabayKey ? 'Chave do Pixabay salva ✓' : 'Campo vazio — cole a chave primeiro.', s.pixabayKey ? 'ok' : 'warn', 3500);
      if (s.pixabayKey) $('#dlg-settings').close('cancel');
      if (E.site && E.tab === 'media') E.renderPanel();
    });
    // restaura o último preenchimento
    const last = u.store.get('lastInput', null);
    if (last) {
      const f = $('#wizard');
      ['name', 'tagline', 'city', 'whatsapp', 'phone', 'email', 'instagram', 'address', 'description', 'lang'].forEach((k) => last[k] && f[k] && (f[k].value = last[k]));
    }
    updAIStatus();
    refreshCount();
    if (location.hash === '#meus-sites') go('sites');
  }

  F.app = { go, vary, openSettings, refreshCount, generate };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
