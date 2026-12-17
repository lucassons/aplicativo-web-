/* Forja — estúdio/editor: pré-visualização ao vivo + painel de edição + edição direta no site */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const I = (n) => F.icon(n);
  const esc = u.esc;

  const E = { site: null, edit: false, device: 'desktop', hist: [], fut: [], openSid: null, tab: 'sections', lastKey: '', lastT: 0 };
  F.editor = E;

  const LBL = { eyebrow: 'Sobretítulo', title: 'Título', subtitle: 'Subtítulo', text: 'Texto', cta1: 'Botão principal', cta2: 'Botão secundário', hint: 'Dica de rolagem', label: 'Rótulo da seção', nav: 'Nome no menu', highlights: 'Destaques', items: 'Itens', icon: 'Ícone', value: 'Valor', suffix: 'Sufixo', scenes: 'Cenas', options: 'Opções', unit: 'O que se escolhe', numeric: 'Valores numéricos', features: 'Recursos', words: 'Palavras', caption: 'Legenda', name: 'Nome', desc: 'Descrição', price: 'Preço', plans: 'Planos', period: 'Período', highlight: 'Destacar este plano', steps: 'Etapas', role: 'Cargo / descrição', q: 'Pergunta', a: 'Resposta', button: 'Botão', hours: 'Horário', brand: 'Marca', cta: 'Botão do menu', image: 'Imagem' };
  const ITEM = { items: 'Item', scenes: 'Cena', options: 'Opção', features: 'Recurso', plans: 'Plano', steps: 'Etapa' };
  const LONG = ['text', 'subtitle', 'a', 'desc'];
  const CAT = { hospitality: 'Hotelaria', ski: 'Neve & esqui', nature: 'Natureza', food: 'Comida', coffee: 'Café', drinks: 'Bebidas', health: 'Saúde', beauty: 'Beleza', barber: 'Barbearia', fitness: 'Fitness', yoga: 'Yoga', realestate: 'Imóveis', tower: 'Cidade & torres', construction: 'Construção', office: 'Escritório', law: 'Direito', finance: 'Finanças', tech: 'Tecnologia', product: 'Produtos', cosmetics: 'Cosméticos', fashion: 'Moda', creative: 'Arte & design', music: 'Música', education: 'Educação', events: 'Eventos', travel: 'Viagem', auto: 'Carros', pets: 'Pets', community: 'Comunidade', retail: 'Lojas', flowers: 'Flores', services: 'Serviços', agro: 'Campo', solar: 'Energia', gaming: 'Games', abstract: 'Abstrato', portraits: 'Pessoas' };
  const VARIANTS = { booking: [['agenda', 'Horários'], ['mesa', 'Mesa'], ['estadia', 'Estadia']], hero: [['scroll', 'Vídeo no scroll'], ['film', 'Cinema (vídeo)'], ['cinematic', 'Cinemático'], ['split', 'Dividido'], ['centered', 'Central'], ['product', 'Produto']], gallery: [['grid', 'Grade'], ['horizontal', 'Rolagem lateral']] };
  const secName = (s) => (F.gen.SECTIONS[s.type] || { name: s.type === 'nav' ? 'Menu' : s.type === 'footer' ? 'Rodapé' : s.type }).name;
  const secIcon = (s) => (F.gen.SECTIONS[s.type] || { icon: s.type === 'nav' ? 'menu' : 'layers' }).icon;
  const sec = (sid) => E.site.sections.find((s) => s.id === sid);

  // ---------------- histórico / salvar ----------------
  function snap(key) {
    const now = Date.now();
    if (key && key === E.lastKey && now - E.lastT < 1200) {
      E.lastT = now;
      return;
    }
    E.lastKey = key || '';
    E.lastT = now;
    E.hist.push(JSON.stringify(E.site));
    if (E.hist.length > 80) E.hist.shift();
    E.fut = [];
    updUndo();
  }
  function updUndo() {
    $('#btn-undo').disabled = !E.hist.length;
    $('#btn-redo').disabled = !E.fut.length;
  }
  function undo() {
    if (!E.hist.length) return;
    E.fut.push(JSON.stringify(E.site));
    E.site = JSON.parse(E.hist.pop());
    E.lastKey = '';
    after(true);
  }
  function redo() {
    if (!E.fut.length) return;
    E.hist.push(JSON.stringify(E.site));
    E.site = JSON.parse(E.fut.pop());
    E.lastKey = '';
    after(true);
  }
  // estado de salvamento na barra ("Salvando…" → "Salvo")
  function saveState(ok, failed) {
    const el = $('#save-st');
    if (!el) return;
    el.classList.toggle('busy', !ok && !failed);
    el.classList.toggle('err', !!failed);
    el.lastElementChild.textContent = failed ? 'Não salvou' : ok ? 'Salvo' : 'Salvando…';
  }
  // o navegador recusou salvar: nada de fingir "Salvo" — avisa e oferece o backup na hora
  let lastSaveWarn = 0;
  function saveFailed() {
    saveState(false, true);
    if (Date.now() - lastSaveWarn < 60000) return;
    lastSaveWarn = Date.now();
    const t = u.toast('⚠ O navegador não deixou salvar (memória cheia ou bloqueada). Toque aqui para baixar um backup agora.', 'err', 15000);
    if (t) {
      t.style.cursor = 'pointer';
      t.addEventListener('click', () => F.backup && F.backup.exportAll().then((r) => r && r.saved && u.toast('Backup baixado ✓', 'ok', 3000)));
    }
  }
  const saveNow = u.debounce(() => E.site && F.db.put(E.site).then(() => { if (F.app) F.app.refreshCount(); saveState(true); }).catch(saveFailed), 700);
  const save = () => { saveState(false); saveNow(); };
  const previewSoon = u.debounce(() => preview(), 260);
  function after(panelToo) {
    updUndo();
    updTitle();
    previewSoon();
    if (panelToo) renderPanel();
    save();
  }
  function change(fn, key, panelToo) {
    snap(key);
    fn();
    after(panelToo);
  }

  // ---------------- pré-visualização ----------------
  const frame = () => $('#preview');
  function preview() {
    if (!E.site) return;
    const ifr = frame();
    let y = E._lastY || 0;
    try {
      if (ifr.contentWindow) y = ifr.contentWindow.scrollY;
    } catch (e) {}
    E._restoreY = y;
    ifr.srcdoc = F.render(E.site, { edit: E.edit, noPreloader: E._preShown, preview: true, mediaURLs: F.media.urls(), seqFrames: F.seq ? F.seq.cache : null });
    E._preShown = true;
  }
  function onFrameLoad() {
    const w = frame().contentWindow;
    if (!w) return;
    const y = E._restoreY || 0;
    E._lastY = y;
    if (y) {
      try {
        w.scrollTo(0, y);
        setTimeout(() => {
          try {
            w.scrollTo(0, y);
          } catch (e) {}
        }, 60);
      } catch (e) {
        post({ type: 'scroll', y });
        setTimeout(() => post({ type: 'scroll', y }), 80);
      }
    }
    post({ type: 'names', map: Object.fromEntries(E.site.sections.map((s) => [s.id, secName(s)])) });
    if (E.openSid) post({ type: 'highlight', sid: E.openSid });
  }
  function post(m) {
    try {
      m.forja = 1;
      frame().contentWindow.postMessage(m, '*');
    } catch (e) {}
  }
  const DEV = { tablet: [820, 1180], mobile: [390, 844] };
  function fit() {
    const cv = $('#canvas'),
      fr = $('#frame');
    if (!cv || !E.site) return;
    const cw = cv.clientWidth,
      ch = cv.clientHeight;
    const full = document.body.classList.contains('full-preview');
    const mob = window.innerWidth <= 760;
    const bar = $('#cmdbar');
    const cmdH = !full && bar && getComputedStyle(bar).display !== 'none' ? 78 : 0;
    fr.classList.toggle('dev', E.device !== 'desktop');
    if (E.device === 'desktop') {
      // computador: o site em largura real (ou 1280), com margem e moldura, como numa janela
      const pad = full ? 0 : mob ? 8 : 24;
      const top = full ? 0 : mob ? 56 : 20;
      const avW = cw - pad * 2;
      const W = avW < 1100 ? 1280 : avW;
      const sc = Math.min(1, avW / W);
      const H = Math.max(200, (ch - top - (full ? 0 : Math.max(cmdH, pad))) / sc);
      fr.style.width = W + 'px';
      fr.style.height = H + 'px';
      fr.style.transform = sc < 1 ? `scale(${sc})` : '';
      fr.style.marginTop = top + 'px';
      fr.style.borderRadius = full ? '0' : Math.round(12 / sc) + 'px';
      zoomLbl(W, Math.round(H), sc);
    } else {
      const [W, H] = DEV[E.device];
      const top = full ? 12 : mob ? 60 : 22;
      const avH = ch - top - (full ? 12 : Math.max(cmdH, 20)),
        avW = cw - 36;
      const sc = Math.min(1, avW / W, avH / H);
      fr.style.width = W + 'px';
      fr.style.height = H + 'px';
      fr.style.transform = sc < 1 ? `scale(${sc})` : '';
      fr.style.marginTop = top + 'px';
      fr.style.borderRadius = '';
      zoomLbl(W, H, sc);
    }
  }
  function zoomLbl(w, h, sc) {
    const z = $('#zoom-lbl');
    if (z) z.textContent = `${w} × ${h} · ${Math.round(sc * 100)}%`;
  }

  // ---------------- mensagens da pré-visualização ----------------
  window.addEventListener('message', (e) => {
    const m = e.data;
    if (!m || !m.forja || !E.site) return;
    if (e.source !== frame().contentWindow) return;
    if (m.type === 'y') {
      E._lastY = m.y;
      return;
    }
    if (m.type === 'text' || m.type === 'text-done') {
      const s = sec(m.sid);
      if (!s) return;
      snap('t:' + m.sid + m.path);
      let v = m.value;
      if (/^items\.\d+\.text$/.test(m.path) && s.type === 'testimonials') v = v.replace(/^[“"]|[”"]$/g, '');
      if (m.path === 'brand' && s.type === 'nav') E.site.meta.name = v;
      u.setPath(s.data, m.path, v);
      updUndo();
      save();
      if (m.type === 'text-done') {
        updTitle();
        const inp = $(`#panel-body [data-sid="${m.sid}"] [data-path="${m.path}"]`);
        if (inp && inp !== document.activeElement) inp.value = v;
      }
    } else if (m.type === 'image') openImage(m.sid, m.path);
    else if (m.type === 'select') {
      if (!E.edit) return;
      E.openSid = m.sid;
      const selS = sec(m.sid);
      if (selS && selS.type === 'pages' && !m.quiet) setTab('pages');
      else if (E.tab !== 'sections') setTab('sections');
      else renderPanel();
      post({ type: 'highlight', sid: m.sid });
      const el = $(`#panel-body .sec-i[data-sid="${m.sid}"]`);
      if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } else if (m.type === 'sec') secAction(m.sid, m.action);
  });

  function secAction(sid, a) {
    const list = E.site.sections;
    const i = list.findIndex((s) => s.id === sid);
    if (i < 0) return;
    const s = list[i];
    if (a === 'edit') {
      E.openSid = sid;
      setTab('sections');
      if (!E.edit) toggleEdit(true);
      return;
    }
    if (['nav', 'footer'].includes(s.type) && a !== 'hide') return u.toast('O menu e o rodapé ficam sempre no lugar.', 'warn');
    change(() => {
      if (a === 'up' && i > 1) [list[i - 1], list[i]] = [list[i], list[i - 1]];
      if (a === 'down' && i < list.length - 2) [list[i + 1], list[i]] = [list[i], list[i + 1]];
      if (a === 'hide') s.hidden = !s.hidden;
      if (a === 'dup') {
        const c = u.clone(s);
        c.id = u.uid('s');
        list.splice(i + 1, 0, c);
      }
      if (a === 'del') {
        list.splice(i, 1);
        u.toast('Seção excluída — use Desfazer se precisar.');
      }
    }, '', true);
  }

  // ---------------- painel ----------------
  const PANELS = {
    sections: ['Seções', 'Ordem, layout e conteúdo de cada parte do site'],
    pages: ['Mídia', 'Capa e fundo: páginas do scroll, capa em vídeo e fundo animado'],
    design: ['Visual', 'Estilo, paleta, cores e tipografia'],
    effects: ['Visual', 'Animações: movimento, transições e microinterações'],
    media: ['Mídia', 'Fotos e vídeos de cada parte do site'],
    sys: ['Sistemas', 'Agenda, pedidos, formulários e banco de dados'],
    biz: ['Negócio', 'Nome, WhatsApp, endereço, idioma e link'],
    ref: ['Visual', 'Referência: copie o clima de um vídeo, print ou link'],
    ai: ['Comandos', 'Peça mudanças escrevendo, sem IA'],
  };
  // as abas ficam em 6 grupos (cabem na barra do celular); dentro do grupo, sub-abas no alto do painel
  const GROUPS = { sections: ['sections'], design: ['design', 'effects', 'ref'], media: ['media', 'pages'], sys: ['sys'], biz: ['biz'], ai: ['ai'] };
  const SUB = { design: 'Cores e fontes', effects: 'Animações', ref: 'Referência', media: 'Fotos e vídeos', pages: 'Capa e fundo' };
  const groupOf = (t) => Object.keys(GROUPS).find((g) => GROUPS[g].includes(t)) || 'sections';
  function syncTabs() {
    const g = groupOf(E.tab);
    $$('.tabs button').forEach((b) => {
      const on = b.dataset.tab === g;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on);
    });
    const st = $('#panel-subtabs');
    if (!st) return;
    const L = GROUPS[g];
    st.hidden = L.length < 2;
    const html = L.length < 2 ? '' : L.map((t) => `<button type="button" role="tab" data-subtab="${t}" class="${t === E.tab ? 'on' : ''}" aria-selected="${t === E.tab}"${t === 'pages' ? ' data-quick-act="images"' : ''}>${SUB[t]}</button>`).join('');
    if (st.innerHTML !== html) st.innerHTML = html;
  }
  function setTab(t) {
    E.tab = PANELS[t] ? t : 'sections';
    syncTabs();
    if (!E.edit) toggleEdit(true);
    else renderPanel();
  }
  function renderPanel() {
    const b = $('#panel-body');
    if (!b || !E.site) return;
    const st = b.scrollTop;
    const P = PANELS[E.tab] || PANELS.sections;
    syncTabs();
    if ($('#panel-title')) {
      $('#panel-title').textContent = P[0];
      $('#panel-sub').textContent = P[1];
    }
    b.innerHTML = { sections: panelSections, pages: panelPages, media: panelMedia, design: panelDesign, effects: panelEffects, sys: panelSys, biz: panelBiz, ai: panelAI, ref: () => (F.ref && F.ref.panel ? F.ref.panel() : '') }[E.tab]();
    b.scrollTop = st;
    if (E.tab === 'ai') bindAI();
  }

  function fieldHTML(key, val, path, parent) {
    const lbl = LBL[key] || (F.sys && F.sys.LBL[key]) || u.cap(key);
    if (key === 'q' && parent && !('a' in parent)) return '';
    if (key === 'seq' || key === 'videos' || key === 'seqFrom' || key === 'target') return '';
    if (key === 'video')
      return `<div class="fld">Vídeo de fundo<div class="img-f"><span class="th">${val ? I('play') : ''}</span><button type="button" class="btn-s" data-act="pick-image" data-path="${path.replace(/video$/, 'image')}">${I('film')}${val ? 'Trocar vídeo' : 'Enviar vídeo'}</button></div></div>`;
    if (key === 'image')
      return `<div class="fld">${lbl}<div class="img-f"><span class="th" style="background-image:url('${esc(val || '')}')"></span><button type="button" class="btn-s" data-act="pick-image" data-path="${path}">${I('image')}Trocar</button></div></div>`;
    if (key === 'icon')
      return `<label class="fld">${lbl}<div class="ico-sel"><span class="pv">${I(val)}</span><select data-path="${path}">${F.iconNames.map((n) => `<option${n === val ? ' selected' : ''}>${n}</option>`).join('')}</select></div></label>`;
    if (typeof val === 'boolean') return `<label class="tog" style="font-size:13px"><input type="checkbox" data-path="${path}" data-kind="bool"${val ? ' checked' : ''}><span></span>${lbl}</label>`;
    if (typeof val === 'number') return `<label class="fld">${lbl}<input type="number" step="any" data-path="${path}" data-kind="num" value="${esc(val)}"></label>`;
    if (Array.isArray(val)) {
      const isObj = val.length && typeof val[0] === 'object';
      const items = val
        .map((it, i) => {
          const p = path + '.' + i;
          const acts = `<span class="acts"><button type="button" class="ib" data-act="up-item" data-path="${p}" title="Subir">${I('chevron-up')}</button><button type="button" class="ib" data-act="down-item" data-path="${p}" title="Descer">${I('chevron-down')}</button><button type="button" class="ib" data-act="del-item" data-path="${p}" title="Remover">${I('trash')}</button></span>`;
          if (isObj) return `<div class="grp"><div class="grp-h"><span>${ITEM[key] || (F.sys && F.sys.ITEM[key]) || 'Item'} ${i + 1}</span>${acts}</div>${Object.keys(it).map((k) => fieldHTML(k, it[k], p + '.' + k, it)).join('')}</div>`;
          return `<div class="grp" style="padding:6px 8px"><div class="grp-h"><input data-path="${p}" value="${esc(it)}" style="flex:1;background:var(--bg);border:1px solid var(--line2);border-radius:9px;padding:7px 9px;font-size:13px;color:var(--text)">${acts}</div></div>`;
        })
        .join('');
      return `<div class="arr-h"><span>${lbl}</span></div>${items}<button type="button" class="add-i" data-act="add-item" data-path="${path}">${I('plus')}Adicionar</button>`;
    }
    if (val && typeof val === 'object') return Object.keys(val).map((k) => fieldHTML(k, val[k], path + '.' + k, val)).join('');
    const long = LONG.includes(key) || String(val || '').length > 70;
    return `<label class="fld">${lbl}${long ? `<textarea data-path="${path}" rows="3">${esc(val)}</textarea>` : `<input data-path="${path}" value="${esc(val)}">`}</label>`;
  }

  function panelSections() {
    const items = E.site.sections
      .map((s, i) => {
        const open = E.openSid === s.id;
        const fixed = ['nav', 'footer'].includes(s.type);
        const vs = VARIANTS[s.type === 'gallery3d' ? 'x' : s.type];
        const variant = vs ? `<div class="fld">Layout<div class="seg">${vs.map(([v, n]) => `<button type="button" data-act="variant" data-v="${v}" class="${(s.variant || vs[0][0]) === v ? 'on' : ''}">${n}</button>`).join('')}</div></div>` : '';
        // responsividade: onde a seção aparece
        const only = s.type === 'nav' ? '' : `<div class="fld">Aparece em<div class="seg seg-dev">${[['', 'monitor', 'Todos'], ['d', 'monitor', 'Só computador'], ['m', 'smartphone', 'Só celular']].map(([v, ic, n]) => `<button type="button" data-act="only" data-v="${v}" class="${(s.only || '') === v ? 'on' : ''}">${v ? I(ic) : ''}${n}</button>`).join('')}</div></div>`;
        const fields = open ? `<div class="sec-f" data-sid="${s.id}">${variant}${only}${s.type === 'shop' && F.sysui ? F.sysui.shopPanel(s) : s.type === 'pages' ? `<p class="hint">As páginas, os textos e as imagens desta seção ficam em Mídia → Capa e fundo.</p><button type="button" class="btn-s primary" data-tabgo="pages">${I('film')}Abrir Capa e fundo</button>` : Object.keys(s.data).map((k) => fieldHTML(k, s.data[k], k, s.data)).join('')}${fixed ? '' : `<div class="row2"><button type="button" class="btn-s" data-act="dup">${I('copy')}Duplicar</button><button type="button" class="btn-s danger" data-act="del">${I('trash')}Excluir</button></div>`}</div>` : '';
        return `<div class="sec-i${open ? ' open' : ''}${s.hidden ? ' off' : ''}" data-sid="${s.id}"${fixed ? '' : ' draggable="true"'}><div class="sec-row"><span class="grip">${fixed ? '' : I('grip')}</span><button type="button" class="nm" data-act="open">${I(secIcon(s))}<span>${esc(secName(s))}</span>${s.only ? `<em class="only-b" title="${s.only === 'm' ? 'Só no celular' : 'Só no computador'}">${I(s.only === 'm' ? 'smartphone' : 'monitor')}</em>` : ''}</button>${fixed ? '' : `<button type="button" class="ib" data-act="up" title="Subir">${I('chevron-up')}</button><button type="button" class="ib" data-act="down" title="Descer">${I('chevron-down')}</button>`}<button type="button" class="ib" data-act="hide" title="${s.hidden ? 'Mostrar' : 'Ocultar'}">${I(s.hidden ? 'eye-off' : 'eye')}</button></div>${fields}</div>`;
      })
      .join('');
    const lib = Object.entries(F.gen.SECTIONS)
      .map(([k, v]) => `<button type="button" data-add="${k}">${I(v.icon)}${esc(v.name)}${v.adv ? '<em>PRO</em>' : ''}</button>`)
      .join('');
    return `<details class="libbox"${E._libOpen ? ' open' : ''}><summary>${I('plus')}Adicionar seção <small>planos, galeria, cardápio, equipe, perguntas…</small></summary><p class="hint">Toque numa opção para colocar no site.</p><div class="lib">${lib}</div></details><p class="hint">Seções do site: toque numa para editar, arraste ou use as setas para mudar a ordem, ou clique direto no site para escrever.</p><div class="secs">${items}</div>`;
  }

  // ---------------- aba Páginas: plano de fundo fixo + páginas do scroll-telling ----------------
  const pagesSec = () => E.site.sections.find((s) => s.type === 'pages');
  const thumbSrc = (v) => (F.media.isRef(v) ? F.media.url(F.media.idOf(v)) : v);
  const isMine = (v) => F.media.isRef(v) || /^data:/.test(v || '');
  function listOf(key) {
    if (key === 'bd') {
      E.site.backdrop = E.site.backdrop || { on: false, images: [], particles: true };
      E.site.backdrop.images = E.site.backdrop.images || [];
      return E.site.backdrop.images;
    }
    const ps = pagesSec();
    const pg = ps && ps.data.pages[+key];
    if (!pg) return null;
    pg.images = pg.images || [];
    return pg.images;
  }
  function strip(list, key) {
    const ps = pagesSec();
    const dest = `<option value="">Mover para…</option>${key !== 'bd' ? '<option value="bd">Plano de fundo fixo</option>' : ''}${ps ? ps.data.pages.map((p, i) => (String(i) === String(key) ? '' : `<option value="${i}">Página ${i + 1}</option>`)).join('') : ''}`;
    if (!list.length) return `<div class="strip empty">Nenhuma imagem ainda</div>`;
    return `<div class="strip">${list
      .map(
        (v, j) => `<div class="thumb" style="background-image:url('${esc(thumbSrc(v))}')"><span class="tn">${j + 1}${isMine(v) ? '' : ' · banco'}</span><div class="th-acts"><button type="button" data-th="left" data-list="${key}" data-ix="${j}" title="Antes">${I('chevron-left')}</button><button type="button" data-th="right" data-list="${key}" data-ix="${j}" title="Depois">${I('chevron-right')}</button><button type="button" data-th="del" data-list="${key}" data-ix="${j}" title="Tirar">${I('x')}</button></div><select data-mv data-list="${key}" data-ix="${j}" aria-label="Mover imagem">${dest}</select></div>`
      )
      .join('')}</div>`;
  }
  function pagePrompts(pg) {
    return F.prompts.page(E.site, pg);
  }
  function panelPages() {
    const bd = E.site.backdrop || { on: false, images: [], particles: true };
    const ps = pagesSec();
    const chat = F.chat && F.chat.ns ? F.chat.list : null;
    const ps0 = pagesSec();
    const destOpts = `<option value="">Usar em…</option><option value="bd">Plano de fundo</option>${ps0 ? ps0.data.pages.map((p, i) => `<option value="${i}">Página ${i + 1}</option>`).join('') : ''}`;
    let html = '';
    if (chat)
      html += `<div class="ph">Fotos que você mandou no chat</div>${
        chat.length
          ? `<div class="strip">${chat.map((a, i) => `<div class="thumb${/^video/.test(a.contentType) ? ' vthumb' : ''}" style="${/^video/.test(a.contentType) ? '' : `background-image:url('${esc(a.url)}')`}">${/^video/.test(a.contentType) ? `<span class="tn">vídeo</span>` : ''}<select data-chatuse="${i}" aria-label="Usar esta foto">${/^video/.test(a.contentType) ? `<option value="">Usar em…</option><option value="herov">${(E.site.sections.find((s) => s.type === 'hero') || {}).variant === 'scroll' ? 'Vídeo do scroll (capa)' : 'Capa cinema (vídeo)'}</option><option value="bdv">Fundo do site inteiro</option>` : destOpts}</select></div>`).join('')}</div>`
          : `<p class="hint">Nenhuma ainda. Mande as fotos no chat do Claude e peça para colocar no Forja.</p>`
      }<button type="button" class="btn-s btn-wide" data-chatrefresh>${I('shuffle')}Atualizar fotos do chat</button><div class="sep"></div>`;
    const heroS = E.site.sections.find((s) => s.type === 'hero');
    if (heroS && heroS.variant === 'scroll') {
      const pr = F.prompts.scroll(E.site);
      html += `<div class="ph">Capa · vídeo controlado pelo scroll</div>
<p class="hint">Como nos sites das referências: a pessoa rola e o vídeo anda <b>quadro a quadro</b> (a casa vai sendo construída, a porta abre, o produto gira), com os textos aparecendo no caminho. No fim, o vídeo encolhe para um quadro com o fundo desfocado. Use <b>um vídeo contínuo de 6 a 12 segundos, sem cortes</b>.</p>
<div class="seg" style="margin-bottom:4px"><button type="button" class="on">Vídeo no scroll</button><button type="button" data-herovar="film">Cinema (sequência)</button><button type="button" data-herovar="cinematic">Normal</button></div>
${heroS.data.seq ? `<div class="strip"><div class="thumb vthumb" style="background-image:url('${esc(heroS.data.image && /^media:/.test(heroS.data.image) ? F.media.url(heroS.data.image.slice(6)) : heroS.data.image || '')}');background-size:cover"><span class="tn">vídeo no scroll ✓</span><div class="th-acts"><button type="button" data-seqdel title="Tirar o vídeo">${I('x')}</button></div></div></div>` : `<p class="hint">Ainda sem vídeo: por enquanto as fotos viram o “vídeo” ao rolar.</p>`}
<p class="hint"><b>Grátis:</b> escolha um vídeo do Pixabay, envie um vídeo seu, ou <b>monte com fotos suas</b> do mesmo ângulo (2 a 6 fotos, ex.: terreno → obra → casa pronta: uma se transforma na outra, quadro a quadro). Fotos diferentes não viram vídeo: sem vídeo, a capa fica com uma foto só.</p>
<label class="btn-s primary btn-wide">${I('upload')}Enviar o vídeo do scroll<input type="file" accept="video/*" data-upseq="hero" class="vh-file"></label>
${F.images.canWeb() ? `<button type="button" class="btn-s btn-wide" data-seqpick>${I('search')}Escolher vídeo grátis do Pixabay</button>` : ''}
<label class="btn-s btn-wide">${I('image')}Montar com fotos suas do mesmo ângulo<input type="file" accept="image/*" multiple data-seqimgs="hero" class="vh-file"></label>
<button type="button" class="btn-gen btn-wide" data-gpopen="scroll" style="justify-content:center">${I('wand')}Abrir o gerador de prompts</button>
<details class="pgc-pr"><summary>Prompts prontos (em português)</summary><div class="mp"><span>3 fotos do mesmo ângulo (ex.: terreno → obra → casa pronta)</span><p>${esc(F.prompts.fotos(E.site))}</p><button type="button" class="btn-s" data-cpseqimg>${I('copy')}Copiar</button></div><div class="mp"><span>Se usar uma IA de vídeo (plano contínuo, sem cortes)</span><p>${esc(pr)}</p><button type="button" class="btn-s" data-cpseq>${I('copy')}Copiar</button></div></details>
<div class="sep"></div>`;
    } else if (heroS) {
      const hv = (heroS.data.videos || []).filter(Boolean);
      // capa pensada para "vídeo no scroll" que ficou com foto porque não havia vídeo de verdade
      if (heroS.data.wantScroll && heroS.variant !== 'film') html += `<p class="hint warn">${I('film')}<span>Esta capa foi pensada para <b>vídeo no scroll</b>, mas ainda não tem um vídeo de verdade, então ficou com foto. Toque em <b>Vídeo no scroll</b> e envie um vídeo contínuo de 6 a 12 s (ou escolha um do Pixabay).</span></p>`;
      html += `<div class="seg" style="margin-bottom:4px"><button type="button" data-herovar="scroll">Vídeo no scroll</button><button type="button"${heroS.variant === 'film' ? ' class="on"' : ' data-herovar="film"'}>Cinema (sequência)</button><button type="button"${heroS.variant !== 'film' ? ' class="on"' : ' data-herovar="cinematic"'}>Normal</button></div><div class="ph">Capa em vídeo · cinema</div>
<p class="hint">Como os sites das referências: <b>vídeos reais na tela inteira</b>, um depois do outro, com o nome do negócio grande no meio. Mande de 2 a 4 vídeos curtos (5 a 10 segundos), por exemplo: o chef cortando → o fogo → o prato pronto. Sem vídeo, ela usa as imagens do plano de fundo como um vídeo.</p>
<label class="tog"><input type="checkbox" data-filmon${heroS.variant === 'film' ? ' checked' : ''}><span></span>Usar a capa cinema</label>
${hv.length ? `<div class="strip">${hv.map((v, i) => `<div class="thumb vthumb"><span class="tn">vídeo ${i + 1}</span><div class="th-acts"><button type="button" data-hvdel="${i}" title="Tirar este vídeo">${I('x')}</button></div></div>`).join('')}</div>` : ''}
<label class="btn-s primary btn-wide">${I('upload')}Enviar vídeos para a capa<input type="file" accept="video/*" multiple data-upv="hero" class="vh-file"></label>
${F.images.canWeb() ? `<button type="button" class="btn-s btn-wide" data-hvpx>${I('film')}Buscar 3 vídeos reais no Pixabay</button>` : ''}
<div class="sep"></div>`;
    }
    html += `<div class="ph">Plano de fundo fixo · site inteiro</div>
<p class="hint">Fica atrás de todas as seções, do começo ao fim, enquanto a pessoa rola. Com várias imagens, o Forja faz a passagem de uma para outra ao longo do site.</p>
<label class="tog"><input type="checkbox" data-bdopt="on"${bd.on ? ' checked' : ''}><span></span>Usar plano de fundo fixo</label>
<label class="tog"><input type="checkbox" data-bdopt="particles"${bd.particles !== false ? ' checked' : ''}><span></span>Partículas de luz por cima</label>
<label class="fld">Como as imagens do fundo se movem<div class="seg"><button type="button" data-bdmode="video" class="${bd.mode !== 'scroll' ? 'on' : ''}">Como vídeo (sozinhas)</button><button type="button" data-bdmode="scroll" class="${bd.mode === 'scroll' ? 'on' : ''}">Conforme rola</button></div></label>
${strip(bd.images || [], 'bd')}
${bd.video ? `<div class="strip"><div class="thumb vthumb"><span class="tn">vídeo de fundo</span><div class="th-acts"><button type="button" data-bdvdel title="Tirar o vídeo">${I('x')}</button></div></div></div>` : ''}
<label class="btn-s btn-wide">${I('upload')}Enviar imagens para o plano de fundo<input type="file" accept="image/*" multiple data-up="bd" class="vh-file"></label>
${F.images.canWeb() ? `<button type="button" class="btn-s btn-wide" data-bdpx>${I('film')}Buscar vídeo de fundo no Pixabay</button>` : ''}
<div class="sep"></div>
<div class="ph">Páginas do scroll-telling</div>`;
    if (!ps) return html + `<p class="hint">Este site ainda não tem páginas de scroll-telling.</p><button type="button" class="btn-gen btn-wide" data-addpages style="justify-content:center">${I('plus')}Criar 5 páginas</button>`;
    html += `<p class="hint">Cada página ocupa a tela inteira. Envie as imagens direto na página que você quer. <b>2 ou mais imagens na mesma página viram um “vídeo”</b> enquanto a pessoa rola (ex.: terreno → obra → casa pronta).</p>`;
    html += ps.data.pages
      .map((pg, i) => {
        const pr = pagePrompts(pg);
        return `<div class="pgc" data-pi="${i}"><div class="pgc-h"><b>Página ${i + 1}</b><span class="acts"><button type="button" class="ib" data-pgact="up" data-pi="${i}" title="Subir">${I('chevron-up')}</button><button type="button" class="ib" data-pgact="down" data-pi="${i}" title="Descer">${I('chevron-down')}</button><button type="button" class="ib" data-pgact="del" data-pi="${i}" title="Excluir página">${I('trash')}</button></span></div>
<label class="fld">Título<input data-pf="title" data-pi="${i}" value="${esc(pg.title)}"></label>
<label class="fld">Texto<textarea data-pf="text" data-pi="${i}" rows="2">${esc(pg.text)}</textarea></label>
${strip(pg.images || [], i)}
<label class="btn-s primary btn-wide">${I('upload')}Enviar imagens para a página ${i + 1}<input type="file" accept="image/*" multiple data-up="${i}" class="vh-file"></label>
<details class="pgc-pr"><summary>Prompts para gerar as imagens na sua IA</summary><div class="mp"><span>1 imagem</span><p>${esc(pr.one)}</p><button type="button" class="btn-s" data-cpp="one" data-pi="${i}">${I('copy')}Copiar</button></div><div class="mp"><span>Sequência de 3 imagens (vira “vídeo”)</span><p>${esc(pr.seq)}</p><button type="button" class="btn-s" data-cpp="seq" data-pi="${i}">${I('copy')}Copiar</button></div></details></div>`;
      })
      .join('');
    html += `<button type="button" class="btn-gen btn-wide" data-addpage style="justify-content:center">${I('plus')}Adicionar página ${ps.data.pages.length + 1}</button>`;
    return html;
  }
  function fileToBlob(file, max = 1920) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const sc = Math.min(1, max / Math.max(img.width, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(img.width * sc);
        cv.height = Math.round(img.height * sc);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(url);
        cv.toBlob((b) => (b ? res(b) : rej(new Error('não consegui converter'))), 'image/jpeg', 0.86);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        rej(new Error('arquivo de imagem inválido'));
      };
      img.src = url;
    });
  }
  async function uploadTo(key, files) {
    const list = Array.from(files || []).filter((f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|avif|heic)$/i.test(f.name));
    if (!list.length) return u.toast('Escolha arquivos de imagem.', 'warn');
    u.toast(`Guardando ${list.length} ${list.length > 1 ? 'imagens' : 'imagem'}…`, 'ok', 1500);
    const refs = [];
    for (const f of list) {
      try {
        refs.push('media:' + (await F.media.put(await fileToBlob(f))));
      } catch (e) {
        u.toast('Não consegui usar “' + f.name + '”: ' + e.message, 'err', 4000);
      }
    }
    if (!refs.length) return;
    change(() => {
      const L = listOf(key);
      if (!L) return;
      // a primeira vez que você envia, as fotos do banco saem e ficam só as suas
      if (!L.some(isMine)) L.splice(0, L.length);
      L.push(...refs);
      if (key === 'bd') {
        E.site.backdrop.on = true;
        if (!E.site.backdrop.mode) E.site.backdrop.mode = 'video';
      }
    }, '', true);
    u.toast(key === 'bd' ? `Plano de fundo em vídeo com ${listOf('bd').length} ${listOf('bd').length > 1 ? 'imagens' : 'imagem'} ✓` : `Imagens na página ${+key + 1} ✓`);
  }
  function addPages(n) {
    let ps = pagesSec();
    const det = F.niches.detect(E.site.meta.niche);
    const pack = F.niches.packFor(det);
    const m = E.site.meta;
    const ctx = { name: m.name, niche: m.nicheLabel.toLowerCase(), Niche: m.nicheLabel, city: m.city, em_city: m.city ? ' em ' + m.city : '', q: m.q };
    change(() => {
      if (!ps) {
        ps = F.gen.newSection(E.site, 'pages');
        const hi = E.site.sections.findIndex((x) => x.type === 'hero');
        E.site.sections.splice(hi + 1, 0, ps);
        return;
      }
      for (let k = 0; k < n; k++) ps.data.pages.push(F.gen.pageContent(pack, (v) => u.fill(v, ctx), ps.data.pages.length));
    }, '', true);
    F.gen.fillImages(E.site, { seed: Date.now() }).then(() => {
      previewSoon();
      renderPanel();
      save();
    });
  }

  function panelMedia() {
    const slots = F.gen.mediaSlots(E.site);
    const addV = `<div class="med-add"><label class="btn-s primary">${I('play')}Adicionar vídeo MP4 (seção com play)<input type="file" accept="video/mp4,video/webm,video/quicktime,.mp4,.mov,.webm,.m4v" data-upvideo hidden></label></div><p class="hint">Para o vídeo tocar no fundo da capa, use o cartão “Capa · fundo” abaixo.</p>`;
    if (!slots.length) return addV + '<p class="hint">Este site não tem lugares para imagens ou vídeos.</p>';
    return addV + panelMediaList(slots);
  }
  function panelMediaList(slots) {
    const thumb = (sl) => {
      if (sl.vid) return `<span class="mth vid">${I('play')}<small>vídeo</small></span>`;
      if (sl.img) return `<span class="mth" style="background-image:url('${esc(sl.img)}')"></span>`;
      return `<span class="mth empty">${I(sl.vidPath ? 'film' : 'image')}</span>`;
    };
    const card = (sl, i) => `<div class="mslot" data-mi="${i}"><div class="mslot-h">${thumb(sl)}<div><b>${esc(sl.label)}</b><small>${sl.vid ? 'Vídeo enviado ✓' : sl.img ? (/^data:/.test(sl.img) ? 'Imagem enviada ✓' : 'Imagem do banco') : 'Vazio'}</small></div></div>
${sl.vprompt ? `<div class="mp"><span>Prompt de vídeo</span><p>${esc(F.prompts.slot(E.site, sl).v)}</p><button type="button" class="btn-s" data-copy="v">${I('copy')}Copiar</button></div>` : ''}
<div class="mp"><span>Prompt de imagem</span><p>${esc(F.prompts.slot(E.site, sl).i)}</p><button type="button" class="btn-s" data-copy="i">${I('copy')}Copiar</button></div>
<button type="button" class="btn-s primary btn-wide" data-mopen>${I('upload')}${sl.vidPath ? 'Enviar vídeo ou imagem' : 'Enviar imagem'}</button></div>`;
    const web = F.images.canWeb();
    const auto = web
      ? `<div class="ph">Não vai enviar? O app busca para você</div><div class="row2"><button type="button" class="btn-s" data-autovid>${I('film')}Vídeos reais da internet</button><button type="button" class="btn-s" data-aiimg>${I('wand')}Imagens criadas por IA</button></div>${F.images.hasVideoSource() ? '' : `<p class="hint">Para os vídeos reais, pegue a chave grátis em pixabay.com/api/docs.</p><button type="button" class="btn-s primary btn-wide" data-open="settings">${I('key')}Colar minha chave do Pixabay</button>`}`
      : `<p class="hint warn">${I('lock')}Dentro do link do Claude, fotos e vídeos de outros sites são bloqueados por segurança. Aqui aparecem as mídias que você enviar. Para buscar vídeos reais e criar imagens por IA automaticamente, use o app baixado (botão “Baixar app”).</p>`;
    return `<p class="hint"><b>Imagens das páginas e do plano de fundo fixo:</b> ficam na sub-aba Capa e fundo, aqui em cima.</p><p class="hint">Gere as imagens e os vídeos na sua IA (Veo, Sora, Kling, Runway, Midjourney…) usando os prompts e envie aqui. Vídeos: MP4, de 5 a 10 segundos. No modo Personalizado, eles viram o fundo cinematográfico das cenas.</p><button type="button" class="btn-s btn-wide" data-copyall>${I('copy')}Copiar todos os prompts</button>${auto}<div class="mslots">${slots.map(card).join('')}</div>`;
  }

  function panelDesign() {
    const t = E.site.theme,
      S = F.styles.STYLES;
    const styles = Object.entries(S)
      .map(([k, v]) => `<button type="button" data-style="${k}" class="${t.style === k ? 'on' : ''}"><div class="mp" style="background:${v.palettes[0].bg};color:${v.palettes[0].text};font-family:'${v.fonts.display}'">Aa<span style="margin-left:auto;width:12px;height:12px;border-radius:50%;background:${v.palettes[0].accent}"></span></div><small>${esc(v.name)}</small></button>`)
      .join('');
    const pals = (S[t.style] || S.cinematico).palettes.map((p, i) => `<button type="button" data-pal="${i}" class="${t.palette === i ? 'on' : ''}" title="Paleta ${i + 1}">${[p.bg, p.surface, p.primary, p.accent, p.text].map((c) => `<i style="background:${c}"></i>`).join('')}</button>`).join('');
    const C = t.colors;
    const cl = [['bg', 'Fundo'], ['surface', 'Superfície'], ['text', 'Texto'], ['muted', 'Texto suave'], ['primary', 'Principal'], ['accent', 'Destaque'], ['border', 'Bordas']].map(([k, n]) => `<label>${n}<input type="color" data-color="${k}" value="${esc(C[k])}"></label>`).join('');
    const fo = (list, cur) => (list.includes(cur) ? list : [cur].concat(list)).map((f) => `<option${f === cur ? ' selected' : ''}>${f}</option>`).join('');
    const lv = Object.entries(F.gen.LEVELS).map(([k, v]) => `<button type="button" data-level="${k}" class="${E.site.meta.level === k ? 'on' : ''}">${v.name}</button>`).join('');
    const filters = [['none', 'Natural'], ['saturate(.92) contrast(1.05)', 'Cinema'], ['saturate(1.05) sepia(.08)', 'Quente'], ['saturate(1.2)', 'Vibrante'], ['grayscale(1) contrast(1.05)', 'Preto e branco'], ['grayscale(.15) contrast(1.05)', 'Editorial']];
    return `<div class="ph">Estilo</div><div class="mini-styles">${styles}</div>
<div class="ph">Paleta do estilo</div><div class="pals">${pals}</div>
<div class="ph">Cores</div><div class="cgrid">${cl}</div>
<div class="ph">Tipografia</div><div class="row2"><label class="fld">Títulos<select data-font="display">${fo(F.styles.FONT_CHOICES.display, t.fonts.display)}</select></label><label class="fld">Textos<select data-font="body">${fo(F.styles.FONT_CHOICES.body, t.fonts.body)}</select></label></div>
<label class="fld">Títulos em maiúsculas<div class="seg"><button type="button" data-case="none" class="${t.displayCase !== 'uppercase' ? 'on' : ''}">Normal</button><button type="button" data-case="uppercase" class="${t.displayCase === 'uppercase' ? 'on' : ''}">MAIÚSCULAS</button></div></label>
<div class="ph">Formas</div><label class="fld">Botões<div class="seg">${[['pill', 'Pílula'], ['soft', 'Suave'], ['square', 'Reto']].map(([k, n]) => `<button type="button" data-btn="${k}" class="${t.button === k ? 'on' : ''}">${n}</button>`).join('')}</div></label>
<label class="range">Arredondamento dos cartões: <b>${t.radius}px</b><input type="range" min="0" max="28" step="1" data-num="radius" value="${Math.min(28, t.radius)}"></label>
<div class="ph">Fotos</div><label class="range">Escurecer fotos: <b>${Math.round(t.overlay * 100)}%</b><input type="range" min="0" max="0.85" step="0.05" data-num="overlay" value="${t.overlay}"></label>
<label class="fld">Filtro<select data-filter>${filters.map(([v, n]) => `<option value="${v}"${t.imgFilter === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
<div class="ph">Nível do site</div><div class="seg">${lv}</div><p class="hint">Mudar o nível refaz a estrutura (seções e efeitos) mantendo estilo e dados do negócio.</p>
<div class="ph">CSS personalizado (avançado)</div><label class="fld"><textarea data-css rows="4" placeholder=".hero .h1{letter-spacing:-.06em}">${esc(E.site.customCss || '')}</textarea></label>`;
  }

  // grupos e predefinições de animação (só ligam/desligam efeitos reais do site)
  const FX_GROUPS = [
    ['Entrada e rolagem', ['reveal', 'splitText', 'imgReveal', 'parallax', 'heroZoom', 'smooth', 'counters']],
    ['Aberturas e transições', ['preloader', 'transitions', 'colorShift']],
    ['Microinterações', ['magnetic', 'tilt', 'cursor']],
    ['Atmosfera', ['grain', 'particles']],
    ['Atalhos', ['whatsappFloat']],
  ];
  const FX_PRESETS = {
    nenhuma: { name: 'Sem animação', desc: 'Site estático e leve', on: [] },
    sutil: { name: 'Sutil', desc: 'Discreto e elegante', on: ['reveal', 'counters', 'smooth', 'imgReveal'] },
    equilibrado: { name: 'Equilibrado', desc: 'Movimento na medida', on: ['reveal', 'splitText', 'parallax', 'counters', 'smooth', 'imgReveal', 'magnetic', 'heroZoom'] },
    cinema: { name: 'Cinematográfico', desc: 'Nível Awwwards', on: ['reveal', 'splitText', 'parallax', 'counters', 'smooth', 'imgReveal', 'magnetic', 'heroZoom', 'preloader', 'transitions', 'tilt', 'cursor', 'grain'] },
  };
  const FX_MANAGED = ['reveal', 'splitText', 'imgReveal', 'parallax', 'heroZoom', 'smooth', 'counters', 'preloader', 'transitions', 'magnetic', 'tilt', 'cursor', 'grain'];
  function fxPresetOf(fx) {
    return Object.keys(FX_PRESETS).find((k) => FX_MANAGED.every((x) => !!fx[x] === FX_PRESETS[k].on.includes(x))) || '';
  }
  function panelEffects() {
    const fx = E.site.effects;
    const cur = fxPresetOf(fx);
    const pre = `<div class="fx-pre">${Object.entries(FX_PRESETS)
      .map(([k, v]) => `<button type="button" data-fxpre="${k}" class="${cur === k ? 'on' : ''}"><b>${esc(v.name)}</b><small>${esc(v.desc)}</small></button>`)
      .join('')}</div>`;
    const known = new Set();
    const groups = FX_GROUPS.map(([g, keys]) => {
      const rows = keys
        .filter((k) => F.gen.EFFECTS[k])
        .map((k) => {
          known.add(k);
          const v = F.gen.EFFECTS[k];
          return `<label><div>${esc(v.name)}<small>${esc(v.desc)}</small></div><span class="tog"><input type="checkbox" data-fx="${k}"${fx[k] ? ' checked' : ''}><span></span></span></label>`;
        })
        .join('');
      return rows ? `<div class="ph">${esc(g)}</div><div class="fxl">${rows}</div>` : '';
    }).join('');
    const rest = Object.entries(F.gen.EFFECTS)
      .filter(([k]) => !known.has(k))
      .map(([k, v]) => `<label><div>${esc(v.name)}<small>${esc(v.desc)}</small></div><span class="tog"><input type="checkbox" data-fx="${k}"${fx[k] ? ' checked' : ''}><span></span></span></label>`)
      .join('');
    const brand = `<div class="motion-card"><span class="mc-ic">${I('sparkles')}</span><div><b>Forja Motion</b><small>O motor de animação da Forja: nosso, leve, sem licença e funciona até sem internet.</small></div></div>`;
    return `${brand}<div class="ph">Predefinições</div>${pre}<p class="hint">Escolha uma base e ajuste cada efeito abaixo. Role a prévia para ver. Cursor, botões magnéticos, cartões 3D e rolagem suave aparecem no computador.</p>${groups}${rest ? `<div class="fxl">${rest}</div>` : ''}`;
  }

  // conversas, grupos e mural do app (estilo WhatsApp e Facebook)
  function socialPanel() {
    const so = E.site.meta.social || {};
    const tg = (k, txt, on) => `<label class="tog" style="font-size:13px"><input type="checkbox" data-so="${k}"${on ? ' checked' : ''}><span></span>${txt}</label>`;
    const seg = (k, lb, ops, cur) => `<div class="fld">${lb}<div class="seg">${ops.map(([v, n]) => `<button type="button" data-soset="${k}" data-v="${v}" class="${cur === v ? 'on' : ''}">${n}</button>`).join('')}</div></div>`;
    const on = so.chat || so.feed;
    return `<div class="sep"></div><div class="ph">Conversas e mural</div>${tg('chat', 'Conversas pessoa a pessoa (como o WhatsApp), com “visto”', so.chat)}${so.chat ? tg('groups', 'Grupos', so.groups) : ''}${tg('feed', 'Mural com publicações (como o Facebook)', so.feed)}${so.feed ? tg('likes', 'Curtidas', so.likes !== false) + tg('comments', 'Comentários', so.comments !== false) : ''}${on ? tg('photos', 'Fotos nas conversas e no mural', so.photos !== false) : ''}${so.chat ? seg('chatModo', 'Quem conversa com quem', [['todos', 'Todos'], ['equipe', 'Clientes ↔ equipe'], ['interno', 'Só a equipe']], so.chatModo || 'todos') : ''}${so.chat && so.groups ? seg('gruposQuem', 'Quem cria grupos', [['admin', 'Administração'], ['equipe', 'Equipe'], ['todos', 'Todos']], so.gruposQuem || 'admin') : ''}${so.feed ? seg('postarQuem', 'Quem publica no mural', [['todos', 'Todos'], ['equipe', 'Equipe'], ['admin', 'Administração']], so.postarQuem || 'todos') : ''}<p class="hint">${on ? 'Usa o login e o banco de dados (código da planilha versão 4). Na prévia aparece com conversas de exemplo.' : 'Liga o login junto: cada pessoa tem conta, foto e perfil.'}</p>`;
  }
  function panelBiz() {
    const m = E.site.meta;
    const f = (k, n, ph, type) => `<label class="fld">${n}<input data-meta="${k}" value="${esc(m[k] || '')}" placeholder="${esc(ph || '')}"${type ? ` type="${type}"` : ''}></label>`;
    const langs = Object.entries({ 'pt-BR': 'Português (Brasil)', en: 'English (inglês)', es: 'Español (espanhol)', 'pt-PT': 'Português (Portugal)', fr: 'Français', it: 'Italiano', de: 'Deutsch' });
    const cur = m.lang || 'pt-BR';
    const lang = `<label class="fld">Idioma do site<select data-lang>${langs.map(([k, v]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${v}</option>`).join('')}</select></label><p class="hint">Troca menus, botões, formulários e sistemas na hora. Para trocar também os textos prontos (títulos, serviços, perguntas…), use o botão abaixo — com IA, peça “traduza o site para inglês” na aba Comandos.</p><button type="button" class="btn-s" data-retext>${I('languages')}Reescrever os textos prontos neste idioma</button>`;
    const extra = `<div class="sep"></div><div class="ph">Link e compartilhar</div>${f('url', 'Endereço do site (o link publicado)', 'https://…')}<label class="tog" style="font-size:13px"><input type="checkbox" data-share${E.site.share !== false ? ' checked' : ''}><span></span>Botão “Compartilhar” no site (link, WhatsApp e QR code)</label><div class="sep"></div><div class="ph">Aplicativo</div><label class="tog" style="font-size:13px"><input type="checkbox" data-appon${E.site.meta.app !== false ? ' checked' : ''}><span></span>O site também vira aplicativo: quem visita instala no celular (ícone na tela, tela cheia, abre sem internet)</label><label class="tog" style="font-size:13px"><input type="checkbox" data-appstyle${E.site.meta.appStyle ? ' checked' : ''}><span></span>Jeito de app no celular: barra de navegação embaixo (Início, seções, WhatsApp)</label><label class="tog" style="font-size:13px"><input type="checkbox" data-loginon${E.site.meta.login ? ' checked' : ''}><span></span>Login no app: clientes criam conta e acompanham pedidos; equipe muda status; administração publica comunicados</label><p class="hint">${E.site.meta.login ? (E.site.db && E.site.db.admin ? `Login ligado à planilha · administrador: <b>${esc(E.site.db.admin)}</b>` : '<b>Falta ligar:</b> Sistemas → Banco de dados (com o e-mail do administrador).') : 'O login usa o banco de dados (a planilha guarda as contas, com as senhas protegidas).'}</p>${E.site.meta.login ? `<div class="fld">Quem cria conta<div class="seg"><button type="button" data-loginmode="all" class="${E.site.meta.loginMode !== 'staff' ? 'on' : ''}">Clientes e equipe</button><button type="button" data-loginmode="staff" class="${E.site.meta.loginMode === 'staff' ? 'on' : ''}">Só a equipe</button></div></div>` : ''}<label class="tog" style="font-size:13px"><input type="checkbox" data-noticeson${E.site.meta.notices ? ' checked' : ''}><span></span>Avisos para todos no app: a administração publica e quem tem o app vê (com o número de não lidos)</label>${socialPanel()}<p class="hint">Funciona no site publicado (GitHub Pages, Netlify ou .zip). Para colocar na Play Store, use o link publicado no PWABuilder (grátis).</p><div class="sep"></div><div class="ph">Proteção</div><p class="hint">Todo site publicado já sai protegido: cadeado HTTPS, bloqueio de códigos de fora, não pode ser colocado dentro de outro site e formulários com proteção contra robôs.</p><label class="tog" style="font-size:13px"><input type="checkbox" data-protimg${(E.site.protect || {}).images !== false ? ' checked' : ''}><span></span>Proteger as fotos (bloqueia “salvar imagem”)</label><div class="sep"></div><div class="ph">Sistemas e banco de dados</div><div class="row2"><button type="button" class="btn-s" data-quick-sys>${I('calendar')}Adicionar sistema</button><button type="button" class="btn-s" data-quick-db>${I('database')}Banco de dados${E.site.db ? ' ✓' : ''}</button></div><label class="tog" style="font-size:13px"><input type="checkbox" data-notifyon${E.site.meta.notify ? ' checked' : ''}><span></span>Avisar no e-mail do administrador quando chegar pedido, agendamento ou formulário</label><label class="fld">Cadastros do banco de dados <small>(um por linha — ex.: Alunos: Nome, Série, Turno (Manhã, Tarde), Telefone)</small><textarea data-tables rows="4" placeholder="Clientes: Nome, Telefone, E-mail, Observações">${esc((E.site.meta.tables || []).map((t) => t.name + ': ' + t.fields.map((f) => f.label + (f.options ? ' (' + f.options + ')' : '')).join(', ')).join('\n'))}</textarea></label><p class="hint">Cada cadastro vira uma aba na planilha e aparece na área da equipe do app (com login), para cadastrar, buscar e editar.</p>`;
    return `<p class="hint">Esses dados alimentam os botões de WhatsApp, o formulário, o mapa e o rodapé.</p>${lang}${f('name', 'Nome do negócio')}${f('nicheLabel', 'Nicho (como aparece no site)')}${f('city', 'Cidade / região')}${f('whatsapp', 'WhatsApp', '(11) 99999-8888 ou +351 …')}${f('phone', 'Telefone')}${f('email', 'E-mail', '', 'email')}${f('instagram', 'Instagram', 'seuperfil')}${f('address', 'Endereço (mostra o mapa)')}${extra}`;
  }

  function panelAI() {
    const has = F.ai.hasKey();
    const EX = F.cmd.EXAMPLES_EDIT;
    const quick = ['mude a cor para verde', 'fundo preto', 'adicione uma seção de planos', 'remova a galeria', 'estilo luxo', 'título: Bem-vindo', 'fotos mais escuras', 'troque as imagens'];
    const off = `<div class="ph">Ações rápidas</div><div class="row2"><button type="button" class="btn-s" data-vary="texts">${I('edit')}Outros textos</button><button type="button" class="btn-s" data-vary="images">${I('image')}Outras imagens</button><button type="button" class="btn-s" data-vary="palette">${I('palette')}Outra paleta</button><button type="button" class="btn-s" data-vary="style">${I('layers')}Outro estilo</button></div>`;
    const cmd = `<div class="ph">Comando de texto — sem IA, grátis</div><p class="hint">Escreva o que quer mudar. Pode juntar vários: “mude a cor para verde e adicione uma seção de planos”.</p><label class="fld"><textarea id="cmd-in" rows="3" placeholder="Ex.: fundo preto, título: Bem-vindo à Altana e adicione uma seção de planos"></textarea></label><button type="button" class="btn-gen btn-wide" id="cmd-run" style="justify-content:center">${I('zap')}Executar comando</button><div class="cmd-log" id="cmd-log"></div><div class="qchips">${quick.map((c) => `<button type="button" data-cmd="${esc(c)}">${esc(c)}</button>`).join('')}</div><details class="cmd-help"><summary>Ver tudo o que dá para pedir</summary><ul>${EX.map((c) => `<li><button type="button" data-cmd="${esc(c)}">${esc(c)}</button></li>`).join('')}</ul></details>`;
    const chips = ['Deixe mais luxuoso e sofisticado', 'Textos mais curtos e diretos', 'Tom jovem e descontraído', 'Foco em vendas e urgência', 'Traduza o site para inglês'];
    const ai = has
      ? `<div class="ph">Inteligência artificial (opcional)</div><div class="ai-box"><label class="fld">Pedido livre para a IA<textarea id="ai-instr" placeholder="Ex.: Quero um tom mais exclusivo, foco em casais, e uma seção de planos com 3 opções."></textarea></label></div><div class="qchips">${chips.map((c) => `<button type="button" data-chip="${esc(c)}">${esc(c)}</button>`).join('')}</div><button type="button" class="btn-s btn-wide" id="ai-run">${I('wand')}Aplicar com IA</button><div class="ai-log" id="ai-log"></div>`
      : window.FORJA_ARTIFACT
      ? `<div class="ph">Inteligência artificial (opcional)</div><p class="hint">Não é necessária: tudo acima funciona sem IA. A IA da Claude não está disponível nesta visualização.</p>`
      : `<div class="ph">Inteligência artificial (opcional)</div><p class="hint">Não é necessária. Se um dia quiser pedidos totalmente livres (“reescreva com tom mais jovem”, “traduza para espanhol”), coloque a chave de qualquer IA — Gemini e Groq têm plano grátis.</p><button type="button" class="btn-s btn-wide" data-open="settings">${I('key')}Colocar uma IA (opcional)</button>`;
    return cmd + off + '<div class="sep"></div>' + ai;
  }

  async function runCommands(text) {
    const acts = F.cmd.parseEdit(text);
    const sync = acts.filter((a) => !['level', 'vary', 'undo', 'fail'].includes(a.a));
    let need = false;
    if (sync.length) {
      change(() => F.cmd.apply(E.site, sync), '', true);
      need = !!E.site._needImages;
      delete E.site._needImages;
    }
    for (const a of acts) {
      if (a.a === 'undo') {
        undo();
        a.ok = true;
      } else if (a.a === 'level') {
        await changeLevel(a.level, true);
        a.ok = true;
      } else if (a.a === 'vary') {
        await F.app.vary(a.kind, true);
        a.ok = true;
      }
    }
    if (need) {
      await F.gen.fillImages(E.site, { seed: Date.now() });
      previewSoon();
      renderPanel();
      save();
    }
    const added = acts.filter((a) => a.a === 'addSec' && a.sid).pop();
    if (added) setTimeout(() => post({ type: 'scrollTo', sid: added.sid }), 700);
    return acts;
  }
  function logHTML(acts) {
    if (!acts.length) return '<div class="no">Escreva um comando.</div>';
    return acts
      .map((a) => {
        if (a.a === 'fail') return `<div class="no">Não entendi: “${esc(a.text)}”<small>${esc(a.hint || 'Veja os exemplos abaixo e tente de outro jeito.')}</small></div>`;
        if (a.ok === false) return `<div class="no">${esc(a.desc || '')}<small>${esc(a.hint || 'Não foi possível aplicar.')}</small></div>`;
        return `<div class="ok">${esc(a.desc || '')}${a.a === 'app' && a.hint ? `<small>${esc(a.hint)}</small>` : ''}</div>`;
      })
      .join('');
  }

  function bindAI() {
    const cin = $('#cmd-in');
    const crun = $('#cmd-run');
    if (crun) {
      const go = async () => {
        const txt = cin.value.trim();
        if (!txt) return u.toast('Escreva um comando. Ex.: “mude a cor para verde”.', 'warn');
        crun.disabled = true;
        try {
          const acts = await runCommands(txt);
          const log = $('#cmd-log');
          if (log) log.innerHTML = logHTML(acts);
          const okN = acts.filter((a) => a.ok).length;
          if (okN) u.toast(okN === 1 ? 'Comando aplicado ✓' : okN + ' comandos aplicados ✓');
          if ($('#cmd-in') && okN === acts.length) $('#cmd-in').value = '';
        } finally {
          if ($('#cmd-run')) $('#cmd-run').disabled = false;
        }
      };
      crun.addEventListener('click', go);
      cin.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          go();
        }
      });
      $$('[data-cmd]').forEach((b) =>
        b.addEventListener('click', () => {
          cin.value = b.dataset.cmd;
          cin.focus();
        })
      );
    }
    const run = $('#ai-run');
    if (!run) return;
    $$('[data-chip]').forEach((b) => b.addEventListener('click', () => ($('#ai-instr').value = b.dataset.chip)));
    run.addEventListener('click', async () => {
      const instr = $('#ai-instr').value.trim();
      if (!instr) return u.toast('Descreva o que você quer mudar.', 'warn');
      const log = $('#ai-log');
      log.classList.add('on');
      log.textContent = 'Pensando na melhor forma de aplicar…';
      run.disabled = true;
      const before = JSON.stringify(E.site);
      try {
        const work = JSON.parse(before);
        await F.ai.editSite(work, instr, (n, who) => (log.textContent = `${who ? who + ': r' : 'R'}eescrevendo o site… ${n.toLocaleString('pt-BR')} caracteres`));
        log.textContent = 'Buscando imagens…';
        await F.gen.fillImages(work, { seed: Date.now() });
        E.hist.push(before);
        E.fut = [];
        E.site = work;
        log.textContent = 'Pronto! Use Desfazer se não gostar.';
        after(false);
        u.toast('Alterações aplicadas pela IA ✨' + (F.ai.last() ? ' (' + F.ai.last() + ')' : ''));
      } catch (e) {
        log.textContent = 'Erro: ' + e.message;
        u.toast(e.message, 'err', 5000);
      } finally {
        run.disabled = false;
      }
    });
  }

  // ---------------- eventos do painel ----------------
  function bindPanel() {
    const b = $('#panel-body');
    b.addEventListener('input', (e) => {
      const el = e.target;
      if (el.dataset.pf) {
        const ps = pagesSec();
        const pg = ps && ps.data.pages[+el.dataset.pi];
        if (!pg) return;
        snap('pf:' + el.dataset.pi + el.dataset.pf);
        pg[el.dataset.pf] = el.value;
        return after(false);
      }
      const f = el.closest('.sec-f');
      if (f && el.dataset.path) {
        const s = sec(f.dataset.sid);
        if (!s) return renderPanel();
        let v = el.value;
        if (el.dataset.kind === 'num') v = parseFloat(v) || 0;
        if (el.dataset.kind === 'bool') v = el.checked;
        snap('f:' + s.id + el.dataset.path);
        u.setPath(s.data, el.dataset.path, v);
        if (s.type === 'nav' && el.dataset.path === 'brand') E.site.meta.name = v;
        if (el.tagName === 'SELECT' && el.closest('.ico-sel')) el.previousElementSibling.innerHTML = I(v);
        return after(false);
      }
      if (el.dataset.color) {
        snap('c:' + el.dataset.color);
        E.site.theme.colors[el.dataset.color] = el.value;
        return after(false);
      }
      if (el.dataset.num) {
        snap('n:' + el.dataset.num);
        E.site.theme[el.dataset.num] = parseFloat(el.value);
        const lb = el.parentElement.querySelector('b');
        if (lb) lb.textContent = el.dataset.num === 'overlay' ? Math.round(el.value * 100) + '%' : el.value + 'px';
        return after(false);
      }
      if (el.hasAttribute('data-lang')) {
        snap('lang');
        const from = E.site.meta.lang || 'pt-BR';
        E.site.meta.lang = el.value;
        F.i18n.relabel(E.site, from, el.value);
        u.toast('Idioma do site: ' + el.options[el.selectedIndex].text);
        return after(true);
      }
      if (el.hasAttribute('data-protimg')) {
        snap('protimg');
        E.site.protect = Object.assign({}, E.site.protect, { images: el.checked });
        return after(false);
      }
      if (el.hasAttribute('data-loginon')) {
        snap('login');
        E.site.meta.login = el.checked;
        after(true);
        if (el.checked && !(E.site.db && E.site.db.url && E.site.db.admin)) {
          F.sysui.openDb();
          u.toast('Para o login: escreva o e-mail do administrador, cole o código na planilha e ligue.', 'ok', 6000);
        }
        return;
      }
      if (el.dataset.so) {
        snap('social');
        const so = Object.assign({ chat: false, groups: false, feed: false, likes: true, comments: true, photos: true, chatModo: 'todos', gruposQuem: 'admin', postarQuem: 'todos' }, E.site.meta.social || {});
        so[el.dataset.so] = el.checked;
        so.notifs = !!so.feed;
        E.site.meta.social = so.chat || so.feed ? so : null;
        if (E.site.meta.social) {
          if (!E.site.meta.login) Object.assign(E.site.meta, { login: true, loginMode: 'all' });
          if (E.site.meta.app === false) E.site.meta.app = true;
          E.site.meta.appStyle = true;
        }
        after(true);
        if (E.site.meta.social && !(E.site.db && E.site.db.url && E.site.db.admin)) u.toast('Para funcionar no app publicado: Sistemas → Banco de dados (com o e-mail do administrador e o código novo).', 'ok', 6000);
        return;
      }
      if (el.hasAttribute('data-noticeson')) {
        snap('notices');
        E.site.meta.notices = el.checked;
        if (el.checked && !E.site.meta.login) Object.assign(E.site.meta, { login: true, loginMode: 'staff' });
        after(true);
        if (el.checked && !(E.site.db && E.site.db.url)) u.toast('Os avisos usam o banco de dados: ligue em Sistemas → Banco de dados.', 'ok', 5000);
        return;
      }
      if (el.hasAttribute('data-notifyon')) {
        snap('notify');
        E.site.meta.notify = el.checked;
        after(false);
        if (el.checked && !(E.site.db && E.site.db.admin)) u.toast('O aviso vai para o e-mail do administrador: escreva na janela Banco de dados e cole o código novo na planilha.', 'ok', 6000);
        return;
      }
      if (el.hasAttribute('data-appstyle')) {
        snap('appstyle');
        E.site.meta.appStyle = el.checked;
        return after(false);
      }
      if (el.hasAttribute('data-appon')) {
        snap('app');
        E.site.meta.app = el.checked;
        return after(false);
      }
      if (el.hasAttribute('data-share')) {
        snap('share');
        E.site.share = el.checked;
        return after(false);
      }
      if (el.dataset.meta) {
        snap('m:' + el.dataset.meta);
        const k = el.dataset.meta,
          old = E.site.meta[k];
        E.site.meta[k] = k === 'instagram' ? el.value.replace(/^@/, '') : el.value;
        if (k === 'name') {
          const nav = E.site.sections.find((s) => s.type === 'nav');
          if (nav && (nav.data.brand === old || !nav.data.brand)) nav.data.brand = el.value;
        }
        return after(false);
      }
      if (el.hasAttribute('data-css')) {
        snap('css');
        E.site.customCss = el.value;
        return after(false);
      }
    });
    b.addEventListener('change', (e) => {
      const el = e.target;
      if (el.hasAttribute('data-upvideo') && el.files && el.files[0]) {
        const f = el.files[0];
        el.value = '';
        const mb = f.size / 1048576;
        if (mb > 95) return u.toast(`Esse vídeo tem ${Math.round(mb)} MB: grande demais para publicar (máximo ~95 MB). Encurte ou comprima e mande de novo.`, 'err', 8000);
        (async () => {
          const id = await F.media.put(f.type ? f : new Blob([f], { type: 'video/mp4' }));
          const vs = F.gen.videoSection(E.site, 'media:' + id);
          change(() => {
            const L = E.site.sections;
            let at = L.findIndex((s) => s.type === 'cta' || s.type === 'contact');
            if (at < 0) at = L.length - 1;
            L.splice(at, 0, vs);
          }, '', true);
          u.toast(`Vídeo adicionado ✓${mb > 25 ? ` (${Math.round(mb)} MB — o ideal é até 20 MB para abrir rápido no celular)` : ''} Edite o título em Seções.`, 'ok', 5000);
          setTimeout(() => post({ type: 'scrollTo', sid: vs.id }), 600);
        })().catch((err) => u.toast('Não consegui usar o vídeo: ' + err.message, 'err', 6000));
        return;
      }
      if (el.hasAttribute('data-tables')) {
        snap('tables');
        const t = F.parts.parseDb(el.value.split('\n').filter((l) => l.includes(':')).join('\n')).tables;
        E.site.meta.tables = t;
        if (t.length && !E.site.meta.login) Object.assign(E.site.meta, { login: true, loginMode: 'staff' });
        after(true);
        u.toast(t.length ? `${t.length} ${t.length > 1 ? 'cadastros' : 'cadastro'}: ${t.map((x) => x.name).join(', ')} ✓` : 'Sem cadastros.', 'ok', 3500);
        if (t.length && !(E.site.db && E.site.db.url && E.site.db.admin)) setTimeout(() => F.sysui.openDb(), 600);
        return;
      }
      if (el.dataset.up != null && el.files) {
        const files = el.files;
        uploadTo(el.dataset.up, files).finally(() => (el.value = ''));
        return;
      }
      if (el.hasAttribute('data-seqimgs') && el.files) {
        const files = Array.from(el.files).filter((f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic|avif)$/i.test(f.name)).slice(0, 8);
        el.value = '';
        if (files.length < 2) return u.toast('Escolha de 2 a 6 fotos (do mesmo ângulo fica ainda melhor).', 'warn', 4500);
        (async () => {
          const refs = [];
          for (const f of files) refs.push('media:' + (await F.media.put(await fileToBlob(f, 1600))));
          await seqFromImages(E.site.sections.find((s) => s.type === 'hero'), refs);
        })().catch((err) => u.toast('Não consegui forjar: ' + err.message, 'err', 6000));
        return;
      }
      if (el.hasAttribute('data-upseq') && el.files) {
        const f = el.files[0];
        el.value = '';
        if (!f) return;
        if (!/^video\//.test(f.type) && !/\.(mp4|webm|mov|m4v)$/i.test(f.name)) return u.toast('Escolha um arquivo de vídeo.', 'warn');
        (async () => {
          const id = await F.media.put(f);
          await seqFor(E.site.sections.find((s) => s.type === 'hero'), 'media:' + id);
        })().catch((err) => u.toast('Não consegui usar esse vídeo: ' + err.message, 'err', 6000));
        return;
      }
      if (el.hasAttribute('data-upv') && el.files) {
        const files = Array.from(el.files).filter((f) => /^video\//.test(f.type) || /\.(mp4|webm|mov|m4v)$/i.test(f.name));
        el.value = '';
        if (!files.length) return u.toast('Escolha arquivos de vídeo.', 'warn');
        if (files.some((f) => f.size > 60e6)) u.toast('Vídeo grande: o site fica pesado. Prefira vídeos curtos (até ~20 MB).', 'warn', 5000);
        (async () => {
          const refs = [];
          for (const f of files) refs.push('media:' + (await F.media.put(f)));
          change(() => {
            const h = E.site.sections.find((s) => s.type === 'hero');
            h.data.videos = (h.data.videos || []).concat(refs);
            h.data.video = h.data.videos[0];
            h.variant = 'film';
          }, '', true);
          u.toast(`${refs.length} ${refs.length > 1 ? 'vídeos' : 'vídeo'} na capa cinema ✓`);
        })().catch((err) => u.toast('Não consegui guardar o vídeo: ' + err.message, 'err', 5000));
        return;
      }
      if (el.hasAttribute('data-filmon')) {
        const h = E.site.sections.find((s) => s.type === 'hero');
        change(() => (h.variant = el.checked ? 'film' : F.styles.STYLES[E.site.theme.style].heroVariant || 'cinematic'), '', true);
        return;
      }
      if (el.dataset.chatuse != null && el.value !== '') {
        const a = F.chat.list[+el.dataset.chatuse];
        const dest = el.value;
        u.toast('Pegando a foto…', 'ok', 1200);
        F.chat
          .take(a)
          .then((tk) => {
            const hs = E.site.sections.find((s) => s.type === 'hero');
            if (dest === 'herov' && hs && hs.variant === 'scroll') return seqFor(hs, tk.ref);
            change(() => {
              E.site.backdrop = E.site.backdrop || { on: false, images: [], particles: true };
              if (dest === 'bdv') {
                E.site.backdrop.video = tk.ref;
                E.site.backdrop.on = true;
                return;
              }
              if (dest === 'herov') {
                const h = E.site.sections.find((s) => s.type === 'hero');
                h.data.videos = (h.data.videos || []).concat(tk.ref);
                if (!h.data.video) h.data.video = tk.ref;
                h.variant = 'film';
                return;
              }
              const L = listOf(dest);
              if (!L) return;
              if (!L.some(isMine)) L.splice(0, L.length);
              L.push(tk.ref);
              if (dest === 'bd') {
                E.site.backdrop.on = true;
                if (!E.site.backdrop.mode) E.site.backdrop.mode = 'video';
              }
            }, '', true);
            u.toast(dest === 'herov' ? 'Na capa cinema ✓' : dest === 'bd' || dest === 'bdv' ? 'No plano de fundo ✓' : `Na página ${+dest + 1} ✓`);
          })
          .catch((err) => u.toast('Não consegui usar essa foto: ' + err.message, 'err', 4000));
        return;
      }
      if (el.hasAttribute('data-mv') && el.value !== '') {
        const from = listOf(el.dataset.list);
        const to = listOf(el.value);
        const j = +el.dataset.ix;
        if (!from || !to) return;
        const dest = el.value;
        change(() => {
          const [v] = from.splice(j, 1);
          if (!to.some(isMine)) to.splice(0, to.length);
          to.push(v);
          if (dest === 'bd') E.site.backdrop.on = true;
          if (el.dataset.list === 'bd' && !from.length) E.site.backdrop.on = false;
        }, '', true);
        u.toast(dest === 'bd' ? 'Imagem movida para o plano de fundo ✓' : `Imagem movida para a página ${+dest + 1} ✓`);
        return;
      }
      if (el.dataset.bdopt) {
        change(() => {
          E.site.backdrop = E.site.backdrop || { on: false, images: [], particles: true };
          E.site.backdrop[el.dataset.bdopt] = el.checked;
        }, '', true);
        if (el.dataset.bdopt === 'on' && el.checked && !(E.site.backdrop.images || []).length) u.toast('Agora envie uma ou mais imagens para o plano de fundo.', 'ok', 3500);
        return;
      }
      if (el.dataset.fx) change(() => (E.site.effects[el.dataset.fx] = el.checked), '', E.tab === 'effects');
      if (el.dataset.font) change(() => (E.site.theme.fonts[el.dataset.font] = el.value));
      if (el.hasAttribute('data-filter')) change(() => (E.site.theme.imgFilter = el.value));
      if (el.closest('.sec-f') && el.tagName === 'SELECT') save();
    });
    b.addEventListener('click', (e) => {
      const t = e.target.closest('button,[data-act]');
      if (!t) return;
      const item = t.closest('.sec-i');
      const sid = item && item.dataset.sid;
      const act = t.dataset.act;
      if (t.dataset.open === 'settings') return F.app.openSettings();
      if (t.dataset.soset && E.site.meta.social) {
        snap('soset');
        E.site.meta.social[t.dataset.soset] = t.dataset.v;
        return after(true);
      }
      if (t.dataset.loginmode) {
        snap('loginmode');
        E.site.meta.loginMode = t.dataset.loginmode === 'staff' ? 'staff' : 'all';
        return after(true);
      }
      if (t.dataset.tabgo) return setTab(t.dataset.tabgo);
      if (t.hasAttribute('data-chatrefresh')) return F.chat.refresh().then((l) => u.toast(l.length ? l.length + ' fotos no álbum' : 'Nenhuma foto ainda', 'ok', 2000));
      if (t.dataset.herovar)
        return change(() => (E.site.sections.find((s) => s.type === 'hero').variant = t.dataset.herovar), '', true);
      if (t.hasAttribute('data-seqdel'))
        return change(() => {
          const h = E.site.sections.find((s) => s.type === 'hero');
          h.data.seq = '';
          h.data.video = '';
        }, '', true);
      if (t.hasAttribute('data-cpseq')) return copyText(F.prompts.scroll(E.site));
      if (t.hasAttribute('data-cpseqimg')) return copyText(F.prompts.fotos(E.site));
      if (t.dataset.gpopen) return F.prompts.open(t.dataset.gpopen);
      if (t.hasAttribute('data-seqpick')) {
        if (!F.images.hasVideoSource()) {
          u.toast('Cole a chave grátis do Pixabay em Ajustes primeiro.', 'warn', 4000);
          return F.app.openSettings();
        }
        const h = E.site.sections.find((s) => s.type === 'hero');
        openImage(h.id, 'image');
        $('#vid-q').value = [].concat(F.gen.nicheOf(E.site).vq || [])[0] || (F.gen.recipeOf(E.site.meta.archetype) || {}).q || E.site.meta.q || '';
        setTimeout(() => $('#vid-search').click(), 150);
        return;
      }
      if (t.hasAttribute('data-seqpx')) {
        if (!F.images.hasVideoSource()) {
          u.toast('Cole a chave do Pixabay em Ajustes primeiro.', 'warn', 4000);
          return F.app.openSettings();
        }
        t.disabled = true;
        const before = JSON.stringify(E.site);
        const h = E.site.sections.find((s) => s.type === 'hero');
        const old = { seq: h.data.seq, video: h.data.video };
        h.data.seq = '';
        F.gen.autoScroll(E.site, (lab) => (t.textContent = lab + '…'))
          .then((ok) => {
            if (!ok) {
              Object.assign(h.data, old);
              u.toast('Não achei vídeo agora. Confira a chave em Ajustes → Testar chave.', 'warn', 5000);
            } else {
              E.hist.push(before);
              E.fut = [];
              u.toast('Vídeo do scroll pronto ✓ Role a pré-visualização para ver.');
            }
            after(true);
          })
          .catch((err) => {
            Object.assign(h.data, old);
            u.toast('Não consegui: ' + err.message, 'err', 5000);
            after(true);
          });
        return;
      }
      if (t.dataset.hvdel != null)
        return change(() => {
          const h = E.site.sections.find((s) => s.type === 'hero');
          h.data.videos.splice(+t.dataset.hvdel, 1);
          h.data.video = h.data.videos[0] || '';
        }, '', true);
      if (t.hasAttribute('data-hvpx')) {
        if (!F.images.hasVideoSource()) {
          u.toast('Cole a chave do Pixabay em Ajustes primeiro.', 'warn', 4000);
          return F.app.openSettings();
        }
        t.disabled = true;
        t.textContent = 'Buscando vídeos…';
        const before = JSON.stringify(E.site);
        const h = E.site.sections.find((s) => s.type === 'hero');
        const old = { videos: h.data.videos, video: h.data.video };
        h.data.videos = [];
        h.data.video = '';
        F.gen.autoFilm(E.site, (lab) => (t.textContent = 'Buscando ' + lab + '…')).then((n) => {
          if (!n) {
            Object.assign(h.data, old);
            u.toast('Não achei vídeos agora. Confira a chave em Ajustes → Testar chave.', 'warn', 5000);
          } else {
            E.hist.push(before);
            E.fut = [];
            u.toast(`Capa cinema com ${n} vídeos reais ✓`);
          }
          after(true);
        });
        return;
      }
      if (t.hasAttribute('data-bdvdel'))
        return change(() => {
          E.site.backdrop.video = '';
          if (!(E.site.backdrop.images || []).length) E.site.backdrop.on = false;
        }, '', true);
      if (t.hasAttribute('data-bdpx')) {
        if (!F.images.hasVideoSource()) {
          u.toast('Cole a chave do Pixabay em Ajustes primeiro.', 'warn', 4000);
          return F.app.openSettings();
        }
        t.disabled = true;
        t.textContent = 'Buscando vídeo…';
        const before = JSON.stringify(E.site);
        const bdOld = E.site.backdrop;
        E.site.backdrop = Object.assign({}, bdOld, { on: false, images: [], video: '' });
        F.gen.autoBackdrop(E.site).then((ok) => {
          if (!ok) {
            E.site.backdrop = bdOld;
            u.toast('Não achei vídeo agora. Confira a chave em Ajustes → Testar chave.', 'warn', 5000);
          } else {
            E.site.backdrop.images = (bdOld && bdOld.images) || [];
            E.hist.push(before);
            E.fut = [];
            u.toast('Vídeo de fundo do Pixabay ✓');
          }
          after(true);
        });
        return;
      }
      if (t.dataset.bdmode)
        return change(() => {
          E.site.backdrop = E.site.backdrop || { on: false, images: [], particles: true };
          E.site.backdrop.mode = t.dataset.bdmode;
        }, '', true);
      if (t.hasAttribute('data-addpage')) return addPages(1);
      if (t.hasAttribute('data-addpages')) return addPages(5);
      if (t.dataset.cpp) {
        const ps = pagesSec();
        const pg = ps && ps.data.pages[+t.dataset.pi];
        if (pg) copyText(pagePrompts(pg)[t.dataset.cpp]);
        return;
      }
      if (t.dataset.pgact) {
        const ps = pagesSec();
        const i = +t.dataset.pi;
        if (!ps) return;
        const P = ps.data.pages;
        if (t.dataset.pgact === 'del') {
          if (P.length <= 1) return u.toast('A seção precisa de pelo menos 1 página.', 'warn');
          return u.ask(`Excluir a página ${i + 1}?`, 'Excluir', true).then((ok) => ok && change(() => P.splice(i, 1), '', true));
        }
        return change(() => {
          if (t.dataset.pgact === 'up' && i > 0) [P[i - 1], P[i]] = [P[i], P[i - 1]];
          if (t.dataset.pgact === 'down' && i < P.length - 1) [P[i + 1], P[i]] = [P[i], P[i + 1]];
        }, '', true);
      }
      if (t.dataset.th) {
        const L = listOf(t.dataset.list);
        const j = +t.dataset.ix;
        if (!L) return;
        return change(() => {
          if (t.dataset.th === 'del') L.splice(j, 1);
          if (t.dataset.th === 'left' && j > 0) [L[j - 1], L[j]] = [L[j], L[j - 1]];
          if (t.dataset.th === 'right' && j < L.length - 1) [L[j + 1], L[j]] = [L[j], L[j + 1]];
          if (t.dataset.list === 'bd' && !L.length) E.site.backdrop.on = false;
        }, '', true);
      }
      if (t.hasAttribute('data-autovid')) {
        if (!F.images.hasVideoSource()) {
          u.toast('Para buscar vídeos reais, cole uma chave grátis do Pixabay em Configurações → Imagens.', 'warn', 5000);
          return F.app.openSettings();
        }
        t.disabled = true;
        t.textContent = 'Buscando vídeos…';
        snap('');
        F.gen
          .autoVideos(E.site, (lab) => (t.textContent = 'Buscando: ' + lab.slice(0, 28) + '…'))
          .then((n) => {
            u.toast(n ? n + ' vídeos reais adicionados ✓' : 'Nenhum lugar vazio ou nenhum vídeo encontrado.', n ? 'ok' : 'warn');
            after(true);
          });
        return;
      }
      if (t.hasAttribute('data-aiimg')) {
        change(() => F.gen.aiImages(E.site, Date.now()), '', true);
        u.toast('Imagens sendo criadas por IA — podem levar alguns segundos para aparecer.', 'ok', 4500);
        return;
      }
      if (t.hasAttribute('data-copyall')) {
        const all = F.gen.mediaSlots(E.site).map((sl) => { const pp = F.prompts.slot(E.site, sl); return `# ${sl.label}\n${sl.vprompt ? 'VÍDEO: ' + pp.v + '\n' : ''}IMAGEM: ${pp.i}`; }).join('\n\n');
        return copyText(all);
      }
      const ms = t.closest('.mslot');
      if (ms) {
        const sl = F.gen.mediaSlots(E.site)[+ms.dataset.mi];
        if (!sl) return;
        if (t.dataset.copy) return copyText(t.dataset.copy === 'v' ? F.prompts.slot(E.site, sl).v : F.prompts.slot(E.site, sl).i);
        if (t.hasAttribute('data-mopen')) return openImage(sl.sid, sl.imgPath);
      }
      if (t.dataset.vary) return F.app.vary(t.dataset.vary);
      if (t.dataset.add) return addSection(t.dataset.add);
      if (t.dataset.style) return applyStyle(t.dataset.style);
      if (t.dataset.pal != null) return change(() => Object.assign(E.site.theme, { palette: +t.dataset.pal, colors: Object.assign({}, F.styles.STYLES[E.site.theme.style].palettes[+t.dataset.pal]) }), '', true);
      if (t.dataset.btn) return change(() => (E.site.theme.button = t.dataset.btn), '', true);
      if (t.dataset.case) return change(() => (E.site.theme.displayCase = t.dataset.case), '', true);
      if (t.dataset.level) return changeLevel(t.dataset.level);
      if (!sid) return;
      const s = sec(sid);
      if (!s && act !== 'open') return renderPanel();
      if (act === 'open') {
        E.openSid = E.openSid === sid ? null : sid;
        renderPanel();
        if (E.openSid) {
          post({ type: 'scrollTo', sid });
          post({ type: 'highlight', sid });
        }
        return;
      }
      if (['up', 'down', 'hide', 'dup', 'del'].includes(act)) return secAction(sid, act);
      if (act === 'variant') return change(() => (s.variant = t.dataset.v), '', true);
      if (act === 'only') {
        change(() => (t.dataset.v ? (s.only = t.dataset.v) : delete s.only), '', true);
        // mostra a prévia no aparelho certo para conferir
        const want = t.dataset.v === 'm' ? 'mobile' : t.dataset.v === 'd' ? 'desktop' : '';
        if (want && E.device !== want && !(want === 'desktop' && E.device === 'tablet')) {
          E.device = want;
          $$('[data-device]').forEach((x) => x.classList.toggle('on', x.dataset.device === want));
          fit();
        }
        return u.toast(t.dataset.v === 'm' ? 'Esta seção agora aparece só no celular ✓' : t.dataset.v === 'd' ? 'Esta seção agora aparece só no computador ✓' : 'Esta seção aparece em todos os aparelhos ✓', 'ok', 2500);
      }
      const p = t.dataset.path;
      if (act === 'pick-image') return openImage(sid, p);
      if (['add-item', 'del-item', 'up-item', 'down-item'].includes(act)) {
        change(() => {
          if (act === 'add-item') {
            const arr = u.getPath(s.data, p);
            const last = arr[arr.length - 1];
            const blank = (v) => (Array.isArray(v) ? [] : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'icon' ? x : typeof x === 'number' ? 0 : typeof x === 'boolean' ? false : Array.isArray(x) ? [] : k === 'q' ? x : typeof x === 'string' ? (k === 'image' ? '' : 'Novo') : blank(x)])) : 'Novo');
            // seção que nasce vazia (depoimentos, perguntas, números, equipe): o primeiro item já vem com os campos certos
            const FIRST = { testimonials: { text: '', name: '', role: '', image: '' }, faq: { q: '', a: '' }, stats: { value: 0, suffix: '', label: '' }, team: { name: '', role: '', image: '' } };
            // nessas seções todo item novo nasce EM BRANCO (nada de "Novo" indo para o site como se fosse um depoimento)
            arr.push(p === 'items' && FIRST[s.type] ? Object.assign({}, FIRST[s.type]) : last != null ? blank(last) : 'Novo');
          } else {
            const parts = p.split('.');
            const idx = +parts.pop();
            const arr = u.getPath(s.data, parts.join('.'));
            if (act === 'del-item') arr.splice(idx, 1);
            if (act === 'up-item' && idx > 0) [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
            if (act === 'down-item' && idx < arr.length - 1) [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
          }
        }, '', true);
      }
    });
    // arrastar para reordenar
    let dragId = null;
    b.addEventListener('dragstart', (e) => {
      const it = e.target.closest('.sec-i[draggable]');
      if (!it) return;
      dragId = it.dataset.sid;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', dragId);
    });
    b.addEventListener('dragover', (e) => {
      const it = e.target.closest('.sec-i[draggable]');
      if (!it || !dragId) return;
      e.preventDefault();
      $$('.sec-i.drag-over', b).forEach((x) => x.classList.remove('drag-over'));
      it.classList.add('drag-over');
    });
    b.addEventListener('drop', (e) => {
      const it = e.target.closest('.sec-i[draggable]');
      if (!it || !dragId) return;
      e.preventDefault();
      const to = it.dataset.sid;
      const from = dragId;
      dragId = null;
      if (from === to) return renderPanel();
      change(() => {
        const L = E.site.sections;
        const a = L.findIndex((s) => s.id === from);
        const [m] = L.splice(a, 1);
        const bI = L.findIndex((s) => s.id === to);
        L.splice(bI, 0, m);
      }, '', true);
    });
    b.addEventListener('dragend', () => {
      dragId = null;
      $$('.sec-i.drag-over', b).forEach((x) => x.classList.remove('drag-over'));
    });
  }

  function addSection(type) {
    const s = F.gen.newSection(E.site, type);
    if (type === 'hero') s.variant = F.styles.STYLES[E.site.theme.style].heroVariant;
    change(() => {
      const L = E.site.sections;
      let at = L.findIndex((x) => x.id === E.openSid);
      if (at < 0 || type === 'hero') at = type === 'hero' ? 0 : L.findIndex((x) => x.type === 'contact') - 1;
      if (at < 0) at = L.length - 2;
      L.splice(at + 1, 0, s);
      E.openSid = s.id;
    }, '', true);
    F.gen.fillImages(E.site, { seed: Date.now() }).then(() => {
      previewSoon();
      renderPanel();
      save();
      setTimeout(() => post({ type: 'scrollTo', sid: s.id }), 700);
    });
    if ((F.gen.REAL_ONLY || []).includes(type)) u.toast(`Seção “${secName(s)}” adicionada VAZIA: preencha só com dados reais do cliente. Sem conteúdo, ela não aparece no site publicado.`, 'warn', 7000);
    else u.toast(`Seção “${secName(s)}” adicionada.`);
  }

  function applyStyle(id) {
    const S = F.styles.STYLES;
    change(() => {
      const prev = E.site.theme.style;
      E.site.theme = F.styles.themeFromStyle(id, 0);
      const hero = E.site.sections.find((s) => s.type === 'hero');
      if (hero && (!hero.variant || hero.variant === S[prev].heroVariant)) hero.variant = S[id].heroVariant;
      if (E.site.meta.level === 'avancado') Object.keys(F.gen.EFFECTS).forEach((k) => ['grain', 'particles', 'colorShift'].includes(k) && (E.site.effects[k] = F.gen.styleFx(id).includes(k)));
    }, '', true);
  }

  async function changeLevel(level, quiet) {
    if (level === E.site.meta.level) return;
    if (!quiet && !(await u.ask('Mudar o nível refaz as seções do site (os textos editados serão substituídos). Continuar?', 'Mudar nível'))) return;
    const m = E.site.meta;
    const fresh = await F.gen.generate({ niche: m.niche, level, style: E.site.theme.style, name: m.name, city: m.city, whatsapp: m.whatsapp, phone: m.phone, email: m.email, instagram: m.instagram, address: m.address, seed: E.site.seed });
    change(() => {
      const theme = E.site.theme;
      fresh.id = E.site.id;
      fresh.createdAt = E.site.createdAt;
      fresh.theme = theme;
      fresh.customCss = E.site.customCss;
      E.site = fresh;
      E.openSid = null;
    }, '', true);
    u.toast('Nível alterado para ' + F.gen.LEVELS[level].name + '.');
  }

  // ---------------- diálogo de imagem ----------------
  let imgTarget = null;
  function openImage(sid, path) {
    const s = sec(sid);
    if (!s) return;
    imgTarget = { sid, path };
    const cur = u.getPath(s.data, path) || '';
    const qPath = path.replace(/image$/, 'q');
    const q = u.getPath(s.data, qPath) || E.site.meta.q || '';
    const d = $('#dlg-image');
    const vPath = path.replace(/image$/, 'video');
    const hasVid = vPath !== path && u.getPath(s.data, vPath) !== undefined;
    imgTarget.vPath = hasVid ? vPath : null;
    const vbox = $('#vid-box');
    vbox.hidden = !hasVid;
    if (hasVid) {
      const curV = u.getPath(s.data, vPath) || '';
      const slot = F.gen.mediaSlots(E.site).find((x) => x.sid === sid && x.imgPath === path);
      $('#vid-state').textContent = curV ? 'Este lugar já tem um vídeo. Enviar outro substitui.' : 'Nenhum vídeo ainda. Sem vídeo, aparece a imagem.';
      $('#vid-remove').hidden = !curV;
      $('#vid-prompt').textContent = slot ? F.prompts.slot(E.site, slot).v : '';
      $('#vid-url').value = curV && !F.media.isRef(curV) ? curV : '';
      $('#vid-q').value = u.getPath(s.data, path.replace(/image$/, 'q')) || E.site.meta.q || '';
      $('#vid-grid').innerHTML = '';
    }
    $('#img-cur').style.backgroundImage = cur ? `url('${cur}')` : 'linear-gradient(135deg,#2a2a2d,#d9d8d3)';
    $('#img-url').value = /^data:/.test(cur) ? '' : cur;
    $('#img-q').value = q;
    const st = u.store.get('settings', {}) || {};
    const prov = st.imageProvider || 'curated';
    $('#img-src-note').textContent = prov === 'unsplash' && st.unsplashKey ? '(Unsplash)' : prov === 'pexels' && st.pexelsKey ? '(Pexels)' : prov === 'pixabay' && st.pixabayKey ? '(Pixabay)' : prov === 'ai' ? '(geradas por IA)' : '(banco curado — configure Pixabay ou Unsplash para busca exata)';
    const sets = E.site.meta.imageSets || ['abstract'];
    const cats = sets.concat(Object.keys(F.images.LIB).filter((k) => !sets.includes(k)));
    $('#img-cats').innerHTML = cats.map((k, i) => `<button type="button" data-cat="${k}" class="${i === 0 ? 'on' : ''}">${CAT[k] || k}</button>`).join('');
    showCat(cats[0]);
    d.showModal();
  }
  function showCat(k) {
    $$('#img-cats button').forEach((b) => b.classList.toggle('on', b.dataset.cat === k));
    showGrid((F.images.LIB[k] || []).map((id) => F.images.unsplash(id, 1600)));
  }
  function showGrid(urls) {
    $('#img-grid').innerHTML = urls.length ? urls.map((url) => `<button type="button" data-url="${esc(url)}" style="background-image:url('${esc(url.replace(/w=\d+/, 'w=400'))}')"></button>`).join('') : '<p class="hint">Nada encontrado. Tente outras palavras.</p>';
  }
  function lostTarget() {
    imgTarget = null;
    $('#dlg-image').close();
    u.toast('Essa parte do site mudou. Toque de novo na imagem que quer trocar.', 'warn', 4000);
  }
  async function setImage(url) {
    if (!imgTarget) return;
    const tgt = imgTarget;
    const s = sec(tgt.sid);
    if (!s) return lostTarget();
    if (F.images.isPixabay(url)) {
      u.toast('Baixando a foto do Pixabay…', 'ok', 1500);
      url = await F.images.keepLocal(url);
    }
    change(() => u.setPath(s.data, tgt.path, url), '', true);
    $('#dlg-image').close();
  }
  async function setVideo(val) {
    if (!imgTarget || !imgTarget.vPath) return;
    const tgt = imgTarget;
    const s = sec(tgt.sid);
    if (!s) return lostTarget();
    if (F.images.isPixabay(val)) {
      $('#vid-state').textContent = 'Baixando o vídeo do Pixabay…';
      val = await F.images.keepLocal(val);
    }
    change(() => u.setPath(s.data, tgt.vPath, val), '', true);
    $('#dlg-image').close();
    if (tgt.vPath === 'video' && (s.type === 'scrub' || (s.type === 'hero' && s.variant === 'scroll'))) seqFor(s, val).catch((err) => u.toast('Não consegui preparar o vídeo do scroll: ' + err.message, 'warn', 6000));
  }
  // fotos -> vídeo do scroll (grátis)
  async function seqFromImages(s, refs) {
    const tt = u.toast('Forjando o vídeo com ' + refs.length + ' fotos…', 'ok', 60000);
    const before = JSON.stringify(E.site);
    await F.seq.attachImages(E.site, s, refs, (x) => tt && (tt.textContent = 'Forjando o vídeo… ' + Math.round(x * 100) + '%'));
    E.hist.push(before);
    E.fut = [];
    if (tt && tt.remove) tt.remove();
    u.toast('Vídeo do scroll forjado ✓ Role a pré-visualização para ver.');
    after(true);
  }
  // transforma o vídeo em quadros (para andar liso com o scroll)
  async function seqFor(s, ref) {
    if (!s) return;
    const tt = u.toast('Preparando o vídeo do scroll…', 'ok', 60000);
    const before = JSON.stringify(E.site);
    let direto = false;
    try {
      await F.seq.attach(E.site, s, ref, (x) => tt && tt.querySelector && (tt.textContent = 'Preparando o vídeo do scroll… ' + Math.round(x * 100) + '%'));
    } catch (err) {
      // celular que não deixa tirar os quadros: o site toca o PRÓPRIO vídeo acompanhando a rolagem
      console.warn('[Forja] vídeo do scroll sem quadros, usando o vídeo direto:', err && err.message);
      s.data.video = ref;
      s.data.seq = null;
      direto = true;
    }
    E.hist.push(before);
    E.fut = [];
    if (tt && tt.remove) tt.remove();
    u.toast(direto ? 'Vídeo do scroll pronto ✓ (neste aparelho o site toca o vídeo junto com a rolagem). Role a pré-visualização para ver.' : 'Vídeo do scroll pronto ✓ Role a pré-visualização para ver.');
    after(true);
  }
  function bindImageDlg() {
    const d = $('#dlg-image');
    $('#vid-file').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!f) return;
      if (!/^video\//.test(f.type) && !/\.(mp4|webm|mov|m4v)$/i.test(f.name)) return u.toast('Escolha um arquivo de vídeo (MP4 ou WebM).', 'warn');
      if (f.size > 80 * 1024 * 1024) return u.toast('Vídeo muito grande (máx. 80 MB). Comprima ou use um trecho menor.', 'warn', 5000);
      if (f.size > 30 * 1024 * 1024) u.toast('Vídeo grande: o site baixado ficará pesado. Ideal: até 15 MB.', 'warn', 5000);
      $('#vid-state').textContent = 'Guardando o vídeo…';
      try {
        const id = await F.media.put(f);
        setVideo('media:' + id);
        u.toast('Vídeo adicionado ✓');
      } catch (err) {
        u.toast('Não consegui guardar o vídeo: ' + err.message, 'err');
      }
    });
    $('#vid-remove').addEventListener('click', () => setVideo(''));
    $('#vid-url-ok').addEventListener('click', () => {
      const v = $('#vid-url').value.trim();
      if (!/^https?:\/\//.test(v)) return u.toast('Cole um link de vídeo começando com https://', 'warn');
      setVideo(v);
    });
    $('#vid-copy').addEventListener('click', () => copyText($('#vid-prompt').textContent));
    $('#vid-search').addEventListener('click', async () => {
      const q = $('#vid-q').value.trim();
      const g = $('#vid-grid');
      if (!F.images.canWeb()) return (g.innerHTML = '<p class="hint">No link do Claude a busca na internet é bloqueada. Use o app baixado.</p>');
      if (!F.images.hasVideoSource()) return (g.innerHTML = '<p class="hint">Cole uma chave grátis do Pixabay em Configurações → Imagens para buscar vídeos reais.</p>');
      g.innerHTML = '<p class="hint">Buscando…</p>';
      const list = await F.images.searchVideos(q || E.site.meta.q, 12);
      g.innerHTML = list.length ? list.map((v) => `<button type="button" data-vurl="${esc(v.url)}" style="background-image:url('${esc(v.thumb)}')" title="${esc((v.credit ? 'Vídeo de ' + v.credit + ' · ' : '') + Math.round(v.dur || 0) + 's')}"><span>${Math.round(v.dur || 0)}s</span></button>`).join('') : '<p class="hint">Nada encontrado. Tente palavras em inglês (ex.: gym workout).</p>';
    });
    $('#vid-grid').addEventListener('click', (e) => {
      const b = e.target.closest('[data-vurl]');
      if (b) setVideo(b.dataset.vurl);
    });
    $('#img-ai').addEventListener('click', () => {
      if (!F.images.canWeb()) return u.toast('No link do Claude imagens de outros sites são bloqueadas. Use o app baixado.', 'warn', 5000);
      const slot = imgTarget && F.gen.mediaSlots(E.site).find((x) => x.sid === imgTarget.sid && x.imgPath === imgTarget.path);
      const prompt = ($('#img-q').value.trim() ? $('#img-q').value.trim() + ', ' : '') + (slot ? slot.iprompt : 'cinematic photograph');
      setImage(F.images.pollinations(prompt, Date.now(), 1600, 900));
      u.toast('Imagem sendo criada por IA — pode levar alguns segundos.', 'ok', 4000);
    });
    d.addEventListener('click', (e) => {
      if (e.target === d || e.target.closest('[data-close]')) return d.close();
      const cat = e.target.closest('[data-cat]');
      if (cat) return showCat(cat.dataset.cat);
      const g = e.target.closest('[data-url]');
      if (g) return setImage(g.dataset.url);
    });
    $('#img-remove').addEventListener('click', () => setImage(''));
    $('#img-url-ok').addEventListener('click', () => {
      const v = $('#img-url').value.trim();
      if (!/^(https?:|data:image)/.test(v)) return u.toast('Cole um link começando com https://', 'warn');
      setImage(v);
    });
    $('#img-q-ok').addEventListener('click', async () => {
      const q = $('#img-q').value.trim();
      if (!q) return;
      const st = u.store.get('settings', {}) || {};
      if (st.imageProvider === 'ai') return showGrid([1, 2, 3, 4, 5, 6].map((i) => F.images.pollinations(q + ', ' + (E.site.meta.tone || 'cinematic professional photography'), q + i)));
      const found = await F.images.searchOnline(q, 18);
      if (found.length) return showGrid(found);
      // sem chave: procura categoria pelo nome
      const nq = u.norm(q);
      const det = F.niches.detect(q);
      const cats = Object.keys(CAT).filter((k) => nq.includes(u.norm(CAT[k]).split(' ')[0]) || nq.includes(k));
      const sets = cats.length ? cats : det.known ? F.niches.packFor(det).images : [];
      if (sets.length) {
        showGrid(F.images.pool(sets).map((id) => F.images.unsplash(id, 1600)));
        u.toast('Mostrando o banco curado. Para busca exata, configure Pixabay ou Unsplash.', 'ok', 3500);
      } else showGrid([]);
    });
    $('#img-file').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        const img = new Image();
        img.onload = () => {
          const max = 1800,
            sc = Math.min(1, max / Math.max(img.width, img.height));
          const cv = document.createElement('canvas');
          cv.width = Math.round(img.width * sc);
          cv.height = Math.round(img.height * sc);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          setImage(cv.toDataURL('image/jpeg', 0.84));
          e.target.value = '';
        };
        img.onerror = () => u.toast('Não consegui ler essa imagem.', 'err');
        img.src = rd.result;
      };
      rd.readAsDataURL(f);
    });
  }

  function copyText(t) {
    const ok = () => u.toast('Prompt copiado ✓');
    try {
      navigator.clipboard.writeText(t).then(ok, () => fallbackCopy(t));
    } catch (e) {
      fallbackCopy(t);
    }
  }
  function fallbackCopy(t) {
    const ta = document.createElement('textarea');
    ta.value = t;
    ta.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(ta);
    ta.select();
    let done = false;
    try {
      done = document.execCommand('copy');
    } catch (e) {}
    ta.remove();
    u.toast(done ? 'Prompt copiado ✓' : 'Não consegui copiar — selecione o texto e copie manualmente.', done ? 'ok' : 'warn');
  }

  // ---------------- controles do estúdio ----------------
  function toggleEdit(on) {
    E.edit = on == null ? !E.edit : on;
    $('#view-studio').classList.toggle('editing', E.edit);
    const b = $('#btn-edit');
    b.classList.toggle('on', E.edit);
    b.querySelector('span:last-child').textContent = E.edit ? 'Visualizar' : 'Editar';
    b.title = E.edit ? 'Fechar o painel e ver o site limpo' : 'Abrir o painel de edição';
    b.firstElementChild.outerHTML = `<span>${I(E.edit ? 'eye' : 'edit')}</span>`;
    if (E.edit) renderPanel();
    setTimeout(fit, 420);
    preview();
  }
  function updTitle() {
    if (!E.site) return;
    $('#st-name').textContent = E.site.meta.name;
    const kd = F.parts ? F.parts.kindOfSite(E.site) : 'site';
    const KI = F.parts ? F.parts.KINDS[kd] : null;
    const kb = $('#st-kind');
    if (kb && KI) {
      kb.innerHTML = `${I(KI.icon)}${esc(KI.label)}`;
      kb.style.setProperty('--kc', KI.color);
    }
    $('#st-meta').textContent = `${E.site.meta.nicheLabel} · ${F.gen.LEVELS[E.site.meta.level].name} · ${(F.styles.STYLES[E.site.theme.style] || {}).name || ''}`;
    if (F.publish && F.publish.refreshBtn) F.publish.refreshBtn();
  }

  async function open(site, opts = {}) {
    try {
      await F.media.preload(site);
      if (F.seq) await F.seq.prepareSite(site).catch(() => {});
    } catch (e) {}
    E.site = site;
    E.hist = [];
    E.fut = [];
    E.openSid = null;
    E.tab = 'sections';
    E._preShown = false;
    E.device = window.innerWidth < 700 ? 'mobile' : E.device;
    // cada tipo abre do seu jeito: app no celular; sistema na aba Sistemas; banco de dados na aba Negócio
    const kd = F.parts ? F.parts.kindOfSite(site) : 'site';
    if (kd === 'app') E.device = 'mobile';
    if (kd === 'sys') E.tab = 'sys';
    if (kd === 'db') E.tab = 'biz';
    $$('[data-device]').forEach((x) => x.classList.toggle('on', x.dataset.device === E.device));
    if (opts.tab) E.tab = opts.tab;
    syncTabs();
    updUndo();
    updTitle();
    toggleEdit(opts.edit != null ? !!opts.edit : window.innerWidth >= 1024);
    saveState(true);
    u.store.set('lastSite', { id: site.id, at: Date.now() });
    requestAnimationFrame(fit);
  }

  function init() {
    frame().addEventListener('load', onFrameLoad);
    $('#btn-edit').addEventListener('click', () => toggleEdit());
    const full = (on) => {
      document.body.classList.toggle('full-preview', on);
      setTimeout(fit, 30);
      try {
        if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
        if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
      } catch (e) {}
    };
    $('#btn-full').addEventListener('click', () => full(true));
    $('#full-exit').addEventListener('click', () => full(false));
    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement && document.body.classList.contains('full-preview')) {
        document.body.classList.remove('full-preview');
        setTimeout(fit, 30);
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('full-preview')) full(false);
    });
    $('#panel-close').addEventListener('click', () => toggleEdit(false));
    $('#btn-undo').addEventListener('click', undo);
    $('#btn-redo').addEventListener('click', redo);
    $$('[data-device]').forEach((b) =>
      b.addEventListener('click', () => {
        E.device = b.dataset.device;
        $$('[data-device]').forEach((x) => x.classList.toggle('on', x === b));
        fit();
      })
    );
    // botão do grupo: continua na sub-aba aberta (se já está no grupo) ou abre a primeira
    $$('.tabs button').forEach((b) => b.addEventListener('click', () => setTab(groupOf(E.tab) === b.dataset.tab ? E.tab : b.dataset.tab)));
    $('#panel-subtabs').addEventListener('click', (e) => {
      const b = e.target.closest('[data-subtab]');
      if (b) setTab(b.dataset.subtab);
    });
    window.addEventListener('resize', u.debounce(fit, 120));
    document.addEventListener('keydown', (e) => {
      if (!$('#view-studio').classList.contains('on')) return;
      const inField = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '');
      if (inField) return;
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === 'z') {
        e.preventDefault();
        e.shiftKey ? redo() : undo();
      }
      if ((e.ctrlKey || e.metaKey) && k === 'y') {
        e.preventDefault();
        redo();
      }
    });
    bindPanel();
    // "Adicionar imagens" da barra: escolhe as fotos e elas viram o fundo em vídeo
    $('#qb-imgs').addEventListener('change', (e) => {
      const files = e.target.files;
      if (!files || !files.length || !E.site) return;
      if (!E.edit) toggleEdit(true);
      setTab('pages');
      uploadTo('bd', files).finally(() => {
        e.target.value = '';
        u.toast('Pronto! Para mandar uma imagem para uma página, use “Mover para…” embaixo dela.', 'ok', 5000);
      });
    });
    // barra de atalhos do estúdio
    $('#view-studio').addEventListener('click', (e) => {
      const b = e.target.closest('[data-quick-act]');
      if (!b || !E.site) return;
      const act = b.dataset.quickAct;
      closeAdd();
      if (['images', 'page', 'section', 'cmd'].includes(act) && !E.edit) toggleEdit(true);
      const body = $('#panel-body');
      if (act === 'images') {
        if (E.tab !== 'pages') setTab('pages');
        // dica só na primeira vez em cada site
        if (E._imgTip !== E.site.id) {
          E._imgTip = E.site.id;
          const hv = (E.site.sections.find((s) => s.type === 'hero') || {}).variant;
          if (hv === 'scroll') u.toast('No topo: “Enviar o vídeo do scroll” (um vídeo contínuo de 6 a 12 s).', 'ok', 4500);
          else if (!pagesSec()) u.toast('Toque em “Criar 5 páginas” e depois em “Enviar imagens”.', 'ok', 4000);
        }
        body.scrollTop = 0;
      } else if (act === 'page') {
        const had = !!pagesSec();
        setTab('pages');
        addPages(1);
        setTimeout(() => (body.scrollTop = body.scrollHeight), 450);
        u.toast(had ? 'Página adicionada no fim da lista ✓' : '5 páginas criadas ✓');
      } else if (act === 'section') {
        E._libOpen = true;
        setTab('sections');
        E._libOpen = false;
        body.scrollTop = 0;
      } else if (act === 'publish') {
        F.publish.open();
      } else if (act === 'prompts') {
        F.prompts.open();
      } else if (act === 'system') {
        F.sysui.openSys();
      } else if (act === 'db') {
        F.sysui.openDb();
      } else if (act === 'cmd') {
        if (E.tab !== 'ai') setTab('ai');
        body.scrollTop = 0;
        setTimeout(() => $('#cmd-in') && $('#cmd-in').focus(), 300);
      }
    });
    bindImageDlg();
    // barra de comando flutuante (mesmo motor da aba Comandos)
    const cb = $('#cmdbar');
    if (cb)
      cb.addEventListener('submit', async (e) => {
        e.preventDefault();
        const inp = $('#cmdbar-in');
        const t = inp.value.trim();
        if (!t || !E.site) return;
        const acts = await runCommands(t);
        const good = acts.filter((a) => a.ok !== false && a.a !== 'fail');
        const bad = acts.filter((a) => a.a === 'fail' || a.ok === false);
        if (good.length) inp.value = '';
        u.toast(good.length ? good.map((a) => a.desc).filter(Boolean).join(' · ') + ' ✓' : 'Não entendi. Abra Comandos para ver exemplos.', good.length ? 'ok' : 'warn', 4000);
        if (bad.length && good.length) u.toast('Não entendi: ' + bad.map((a) => a.text || a.desc).join(', '), 'warn', 4000);
      });
    const add = $('#rail-add');
    if (add)
      add.addEventListener('click', (e) => {
        e.stopPropagation();
        const m = $('#menu-add');
        const was = m.classList.contains('on');
        $$('.menu').forEach((x) => x.classList.toggle('on', false));
        m.classList.toggle('on', !was);
      });
    $('#qb-imgs').addEventListener('click', () => setTimeout(closeAdd, 200));
    // painel Sistemas: "Editar" abre o sistema na aba Seções
    $('#panel-body').addEventListener('click', (e) => {
      const pr = e.target.closest('[data-fxpre]');
      if (pr && E.site) {
        const P = FX_PRESETS[pr.dataset.fxpre];
        change(() => FX_MANAGED.forEach((k) => (E.site.effects[k] = P.on.includes(k))), '', true);
        u.toast(`Animações: ${P.name} ✓ Role a prévia para ver.`, 'ok', 2500);
        return;
      }
      const b = e.target.closest('[data-sysedit]');
      if (!b) return;
      E.openSid = b.dataset.sysedit;
      setTab('sections');
      post({ type: 'scrollTo', sid: E.openSid });
    });
  }
  function closeAdd() {
    const m = $('#menu-add');
    if (m) m.classList.toggle('on', false);
  }

  // painel Sistemas: o que o site já tem + adicionar + banco de dados
  function panelSys() {
    const list = E.site.sections.filter((s) => F.sys && F.sys.TYPES.includes(s.type));
    const kinds = F.sys ? F.sys.KINDS : [];
    const row = (s) => {
      const k = kinds.find((x) => x.id === F.sys.kindOf(s)) || { name: s.data.title || s.type, icon: 'calendar' };
      return `<div class="sys-row${s.hidden ? ' off' : ''}"><span class="sys-ic">${I(k.icon || 'calendar')}</span><div><b>${esc(k.name)}</b><small>${esc(s.data.title || s.data.label || '')}</small></div><button type="button" class="btn-s" data-sysedit="${s.id}">${I('edit')}Editar</button></div>`;
    };
    return `${list.length ? `<div class="ph">No site</div><div class="sys-list">${list.map(row).join('')}</div>` : '<p class="hint">Este site ainda não tem sistemas. Adicione agenda, pedidos, loja, orçamento, pré-matrícula, chat e muito mais: tudo chega no WhatsApp.</p>'}
<button type="button" class="btn-gen btn-wide" data-quick-act="system">${I('plus')}Adicionar sistema</button>
<div class="sep"></div><div class="ph">Banco de dados</div><p class="hint">Opcional: guarde cada pedido, agendamento e formulário numa planilha do Google (grátis).</p>
<button type="button" class="btn-s btn-wide" data-quick-act="db">${I('database')}Banco de dados</button>`;
  }

  Object.assign(E, { init, open, preview, fit, renderPanel, toggleEdit, change, snap, after, setTab, openImage, runCommands, undo, fileToBlob, post, fieldHTML, seqFor, seqFromImages });
})();
