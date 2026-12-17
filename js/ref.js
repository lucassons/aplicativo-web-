/* Forja — Referência: você manda um vídeo, um print ou um link de um site que gosta,
   e a Forja copia o clima (cores, luz, estilo e tipo de capa) para o site Personalizado.
   A análise é feita no próprio aparelho, sem internet e sem IA. */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = u.esc;
  const I = (n) => F.icon(n, 'class="ic"');

  // referências que a Forja já conhece (os sites dos vídeos que você mandou)
  const PRESETS = [
    { id: 'hotel', name: 'Hotel: a porta que abre (Amelia, Chesney)', style: 'luxo', hero: 'scroll', bg: '#0b0b0b', primary: '#d8a85b', accent: '#f1e3c8' },
    { id: 'obra', name: 'Construtora: a casa sendo construída', style: 'editorial', hero: 'scroll', bg: '#0f1011', primary: '#e8e1d4', accent: '#c89b5f' },
    { id: 'neve', name: 'Resort na neve (Altana)', style: 'cinematico', hero: 'scroll', bg: '#0a1220', primary: '#cfe0f5', accent: '#e8b36a' },
    { id: 'horai', name: 'Restaurante escuro elegante (hōrai)', style: 'luxo', hero: 'film', bg: '#0b0a09', primary: '#cdb18a', accent: '#f3e9da' },
    { id: 'giorgio', name: 'Italiano clássico vinho (Giorgio)', style: 'luxo', hero: 'film', bg: '#0c0a0a', primary: '#ead9bd', accent: '#c9a227' },
    { id: 'brace', name: 'Pizza no fogo, escuro e laranja (BRACE)', style: 'vibrante', hero: 'scroll', bg: '#0b0a09', primary: '#f26b1d', accent: '#ffd29a' },
    { id: 'ecrin', name: 'Fachada à noite, luxo francês (L’Écrin)', style: 'luxo', hero: 'film', bg: '#0d0b0a', primary: '#f0c36a', accent: '#ffffff' },
    { id: 'tech', name: 'Produto tech girando (fones azuis)', style: 'tech', hero: 'scroll', bg: '#05070f', primary: '#2f6bff', accent: '#8fb2ff' },
    { id: 'fibras', name: 'Criativo claro: rosto que vira fibras', style: 'minimal', hero: 'scroll', bg: '#f3f1ed', primary: '#ff6a1a', accent: '#222222' },
    { id: 'torre', name: 'Torre de luxo: escolha seu andar', style: 'corporativo', hero: 'scroll', bg: '#0c1726', primary: '#7cc4ff', accent: '#f2f6fb' },
  ];
  const NOMES = [['preto', 10, 10, 10], ['branco', 245, 245, 245], ['cinza', 128, 128, 128], ['dourado', 201, 162, 39], ['bege', 214, 195, 165], ['marrom', 124, 74, 45], ['vinho', 127, 29, 29], ['vermelho', 220, 38, 38], ['laranja', 249, 115, 22], ['amarelo', 250, 204, 21], ['verde', 31, 157, 99], ['turquesa', 20, 184, 166], ['azul', 37, 99, 235], ['azul-marinho', 30, 58, 138], ['roxo', 124, 58, 237], ['rosa', 236, 72, 153]];
  const hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const nameOf = (h) => {
    const [r, g, b] = u.hexToRgb(h);
    let best = NOMES[0], bd = 1e9;
    NOMES.forEach((n) => {
      const d = (n[1] - r) ** 2 + (n[2] - g) ** 2 + (n[3] - b) ** 2;
      if (d < bd) {
        bd = d;
        best = n;
      }
    });
    return best[0];
  };
  function hsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    const s = mx === mn ? 0 : l > 0.5 ? (mx - mn) / (2 - mx - mn) : (mx - mn) / (mx + mn);
    return [s, l];
  }

  // ---------- pega quadros do vídeo/foto ----------
  const W = 64;
  async function framesOf(blob) {
    const out = { frames: [], thumb: '', dur: 0, kind: /^image/.test(blob.type) ? 'image' : 'video' };
    const url = URL.createObjectURL(blob);
    const cv = document.createElement('canvas');
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    const tcv = document.createElement('canvas');
    try {
      if (out.kind === 'image') {
        const im = await createImageBitmap(blob);
        cv.width = W;
        cv.height = Math.max(8, Math.round((W * im.height) / im.width));
        ctx.drawImage(im, 0, 0, cv.width, cv.height);
        out.frames.push(ctx.getImageData(0, 0, cv.width, cv.height).data);
        tcv.width = 320;
        tcv.height = Math.round((320 * im.height) / im.width);
        tcv.getContext('2d').drawImage(im, 0, 0, tcv.width, tcv.height);
      } else {
        const v = document.createElement('video');
        v.muted = true;
        v.playsInline = true;
        v.preload = 'auto';
        v.src = url;
        await new Promise((res, rej) => {
          v.onloadeddata = res;
          v.onerror = () => rej(new Error('não consegui abrir esse vídeo (use MP4 ou WebM)'));
          setTimeout(() => rej(new Error('o vídeo demorou demais para abrir')), 20000);
        });
        out.dur = v.duration || 0;
        // gravação em pé (celular filmando o notebook/TikTok): olha só a faixa do meio, onde fica a tela
        const tall = v.videoHeight > v.videoWidth * 1.2;
        const crop = tall ? [0.05, 0.2, 0.9, 0.5] : [0.04, 0.06, 0.92, 0.88];
        const sx = v.videoWidth * crop[0], sy = v.videoHeight * crop[1], sw = v.videoWidth * crop[2], sh = v.videoHeight * crop[3];
        cv.width = W;
        cv.height = Math.max(8, Math.round((W * sh) / sw));
        const n = Math.max(8, Math.min(40, Math.round(out.dur * 1.5)));
        for (let i = 0; i < n; i++) {
          await new Promise((res) => {
            const done = () => {
              v.removeEventListener('seeked', done);
              res();
            };
            v.addEventListener('seeked', done);
            v.currentTime = Math.min(out.dur - 0.05, ((i + 0.5) / n) * out.dur);
            setTimeout(done, 2500);
          });
          ctx.drawImage(v, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
          out.frames.push(ctx.getImageData(0, 0, cv.width, cv.height).data);
          if (i === Math.floor(n / 3)) {
            tcv.width = 320;
            tcv.height = Math.round((320 * sh) / sw);
            tcv.getContext('2d').drawImage(v, sx, sy, sw, sh, 0, 0, tcv.width, tcv.height);
          }
        }
      }
      out.thumb = tcv.width ? tcv.toDataURL('image/jpeg', 0.7) : '';
    } finally {
      URL.revokeObjectURL(url);
    }
    return out;
  }

  // ---------- análise: luz, temperatura, cores, movimento e cortes ----------
  function analyze(fr) {
    let L = 0, S = 0, warm = 0, n = 0, wn = 0;
    const px = [];
    fr.frames.forEach((d) => {
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const [s, l] = hsl(r, g, b);
        L += l;
        S += s;
        if (l > 0.12 && l < 0.92 && s > 0.12) {
          warm += (r - b) / 255;
          wn++;
        }
        n++;
        if ((i / 4) % 3 === 0) px.push([r, g, b]);
      }
    });
    L /= n;
    S /= n;
    warm = wn ? warm / wn : 0;
    // k-means simples para achar as cores principais
    const K = 6;
    let cs = Array.from({ length: K }, (_, k) => px[Math.floor(((k + 0.5) / K) * px.length)].slice());
    let cnt = new Array(K).fill(0);
    for (let it = 0; it < 8; it++) {
      const sum = cs.map(() => [0, 0, 0]);
      cnt = new Array(K).fill(0);
      px.forEach((p) => {
        let bi = 0, bd = 1e9;
        cs.forEach((c, k) => {
          const dd = (c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2 + (c[2] - p[2]) ** 2;
          if (dd < bd) {
            bd = dd;
            bi = k;
          }
        });
        sum[bi][0] += p[0];
        sum[bi][1] += p[1];
        sum[bi][2] += p[2];
        cnt[bi]++;
      });
      cs = cs.map((c, k) => (cnt[k] ? sum[k].map((v) => v / cnt[k]) : c));
    }
    const cl = cs.map((c, k) => ({ hex: hex(...c), n: cnt[k] / px.length, s: hsl(...c)[0], l: hsl(...c)[1] })).filter((c) => c.n > 0.01).sort((a, b) => b.n - a.n);
    // movimento entre quadros e cortes de cena
    let mot = 0, cuts = 0;
    const diffs = [];
    for (let f = 1; f < fr.frames.length; f++) {
      const a = fr.frames[f - 1], b = fr.frames[f];
      let dsum = 0;
      for (let i = 0; i < a.length; i += 4) dsum += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
      diffs.push(dsum / (a.length / 4) / 765);
    }
    if (diffs.length) {
      const med = diffs.slice().sort((x, y) => x - y)[Math.floor(diffs.length / 2)];
      diffs.forEach((dd) => dd > Math.max(0.09, med * 2.6) && cuts++);
      mot = diffs.reduce((x, y) => x + y, 0) / diffs.length;
    }
    const dark = L < 0.42;
    // estilo
    let style;
    if (dark) style = warm > 0.05 ? (S > 0.45 ? 'vibrante' : 'luxo') : S > 0.35 && cl.some((c) => c.s > 0.5 && u.hexToRgb(c.hex)[2] > u.hexToRgb(c.hex)[0]) ? 'tech' : 'cinematico';
    else if (L > 0.62) style = S < 0.18 ? 'minimal' : warm > 0.04 ? 'organico' : 'editorial';
    else style = S > 0.45 ? 'vibrante' : 'editorial';
    // cores do site
    const ext = cl.filter((c) => (dark ? c.l < 0.22 : c.l > 0.82));
    const bgC = (ext[0] || cl.slice().sort((a, b) => (dark ? a.l - b.l : b.l - a.l))[0]).hex;
    const lb = u.luminance(bgC);
    const visible = (h) => {
      let c = h;
      for (let k = 0; k < 6 && Math.abs(u.luminance(c) - lb) < 0.3; k++) c = u.mix(c, dark ? '#ffffff' : '#000000', 0.25);
      return c;
    };
    const hue = (h) => {
      const [r, g, b] = u.hexToRgb(h).map((v) => v / 255);
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
      if (!d) return 0;
      const x = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      return (x * 60 + 360) % 360;
    };
    const ugly = (c) => {
      const h = hue(c.hex);
      return (h >= 12 && h <= 52 && c.s < 0.55 && c.l < 0.62) || (h >= 255 && h <= 320);
    };
    const sat = cl.filter((c) => c.l > 0.15 && c.l < 0.9 && c.s > 0.28 && !ugly(c)).sort((a, b) => b.s * Math.sqrt(b.n) - a.s * Math.sqrt(a.n));
    const primary = visible(sat[0] ? sat[0].hex : dark ? '#f2efe8' : '#151515');
    const accent = visible(sat[1] ? sat[1].hex : u.mix(primary, dark ? '#ffffff' : '#000000', 0.3));
    const hero = fr.kind === 'video' ? (cuts >= 3 ? 'film' : 'scroll') : '';
    return { style, hero, bg: bgC, primary, accent, palette: cl.slice(0, 5).map((c) => c.hex), dark, warm: warm > 0.04, light: L, sat: S, motion: mot, cuts, kind: fr.kind, thumb: fr.thumb, dur: fr.dur };
  }
  function summary(r) {
    if (r.preset) return `Referência: ${r.name}.`;
    if (r.kind === 'link') return r.social ? 'Link salvo. Vídeos do TikTok, Instagram e YouTube não podem ser abertos aqui dentro: salve o vídeo (ou grave a tela) e envie o arquivo para a Forja analisar. Ou escolha abaixo uma referência parecida.' : 'Link salvo. Sites de outras pessoas não podem ser abertos aqui dentro: tire um print ou grave a tela do site e envie o arquivo para a Forja analisar. Ou escolha abaixo uma referência parecida.';
    const p = [r.dark ? 'fundo escuro' : r.light > 0.62 ? 'fundo claro' : 'luz média', r.warm ? 'tons quentes' : 'tons frios', `cor de destaque ${nameOf(r.primary)}`];
    if (r.kind === 'video') p.push(r.hero === 'scroll' ? 'movimento contínuo → capa com vídeo no scroll' : `${r.cuts} cortes de cena → capa cinema (vídeos em sequência)`);
    return `A Forja viu: ${p.join(', ')}. Estilo sugerido: ${(F.styles.STYLES[r.style] || { name: r.style }).name}.`;
  }

  async function fromBlob(blob, name) {
    const fr = await framesOf(blob);
    const r = analyze(fr);
    r.name = name || (r.kind === 'video' ? 'vídeo enviado' : 'imagem enviada');
    r.blob = blob;
    r.summary = summary(r);
    return r;
  }
  async function fromLink(raw) {
    let url = String(raw || '').trim();
    if (!url) throw new Error('cole um link');
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    let host = '';
    try {
      host = new URL(url).hostname.replace(/^www\./, '');
    } catch (e) {
      throw new Error('esse link não parece válido');
    }
    if (/\.(mp4|webm|mov|m4v|jpe?g|png|webp|gif|avif)(\?|#|$)/i.test(url)) {
      try {
        const res = await fetch(url);
        if (res.ok) {
          const r = await fromBlob(await res.blob(), host);
          r.url = url;
          return r;
        }
      } catch (e) {}
    }
    const social = /tiktok|instagram|youtube|youtu\.be|facebook|fb\.watch|pinterest|vimeo|kwai|x\.com|twitter/.test(host);
    const r = { kind: 'link', url, host, social, name: host };
    r.summary = summary(r);
    return r;
  }
  const preset = (id) => {
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return null;
    const r = Object.assign({ preset: true, kind: 'preset', palette: [p.bg, p.primary, p.accent], dark: u.isDark(p.bg) }, p);
    r.summary = summary(r);
    return r;
  };

  // ---------- aplicar no site ----------
  function applyTo(site, r, what) {
    const done = [];
    if (what.style && r.style && F.styles.STYLES[r.style]) {
      const prev = site.theme.style;
      site.theme = F.styles.themeFromStyle(r.style, 0);
      const h = site.sections.find((s) => s.type === 'hero');
      if (h && site.meta.level !== 'personalizado' && (!h.variant || h.variant === (F.styles.STYLES[prev] || {}).heroVariant)) h.variant = F.styles.STYLES[r.style].heroVariant;
      done.push('estilo');
    }
    if (what.colors && r.bg) {
      const C = site.theme.colors;
      const dark = u.isDark(r.bg);
      // fundo limpo como nas referências: quase preto ou off-white (nada de marrom/roxo)
      const bg = r.keepBg ? r.bg : dark ? u.mix('#0a0a0a', r.bg, 0.2) : u.mix('#f6f5f2', r.bg, 0.12);
      C.bg = bg;
      C.text = dark ? '#f4f2ee' : '#141414';
      C.surface = u.mix(bg, C.text, 0.06);
      C.border = u.mix(bg, C.text, 0.13);
      C.muted = u.mix(C.text, bg, 0.42);
      const okC = (h) => h && Math.abs(u.luminance(h) - u.luminance(bg)) > 0.28;
      C.primary = okC(r.primary) ? r.primary : C.text;
      C.accent = okC(r.accent) ? r.accent : C.primary;
      if (C.shift) C.shift = [C.primary, C.accent];
      done.push('cores');
    }
    if (what.hero && r.hero && site.meta.level === 'personalizado') {
      const h = site.sections.find((s) => s.type === 'hero');
      if (h) {
        h.variant = r.hero;
        done.push('tipo de capa');
      }
    }
    site.meta.reference = { name: r.name || '', url: r.url || '', summary: r.summary || '', palette: r.palette || [], thumb: r.thumb || '', preset: r.preset ? r.id : '' };
    return done;
  }
  // coloca o próprio vídeo da referência na capa (só quando o vídeo é seu)
  async function useVideo(site, r) {
    if (!r.blob || r.kind !== 'video') return false;
    const ref = 'media:' + (await F.media.put(r.blob));
    const h = site.sections.find((s) => s.type === 'hero');
    if (!h) return false;
    h.data.video = ref;
    h.data.seq = '';
    if (h.variant === 'film') h.data.videos = [ref];
    return ref;
  }

  // ---------- caixa de referência (usada no assistente e na aba do estúdio) ----------
  const opts = { style: true, colors: true, hero: true, video: false };
  function box(where, r) {
    const chat = F.chat && F.chat.ns && F.chat.list.length ? F.chat.list : [];
    const cur = r
      ? `<div class="ref-card">${r.thumb ? `<img src="${esc(r.thumb)}" alt="">` : `<div class="ref-ph">${I(r.kind === 'link' ? 'link' : 'eye')}</div>`}<div><b>${esc(r.name || 'Referência')}</b><p class="hint">${esc(r.summary || '')}</p>${(r.palette || []).length ? `<div class="ref-sw">${r.palette.map((c) => `<i style="background:${esc(c)}" title="${esc(c)}"></i>`).join('')}</div>` : ''}${r.url ? `<a class="hint" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.url.slice(0, 60))}</a>` : ''}</div></div>
${r.kind !== 'link' ? `<div class="ref-tg"><label class="tog"><input type="checkbox" data-refopt="colors"${opts.colors ? ' checked' : ''}><span></span>Usar as cores</label><label class="tog"><input type="checkbox" data-refopt="style"${opts.style ? ' checked' : ''}><span></span>Usar o estilo</label>${r.hero ? `<label class="tog"><input type="checkbox" data-refopt="hero"${opts.hero ? ' checked' : ''}><span></span>Usar o tipo de capa</label>` : ''}${r.kind === 'video' ? `<label class="tog"><input type="checkbox" data-refopt="video"${opts.video ? ' checked' : ''}><span></span>Usar este vídeo na capa (só se o vídeo for seu)</label>` : ''}</div>` : ''}
<div class="row-btns">${where === 'studio' && r.kind !== 'link' ? `<button type="button" class="btn-gen" data-refapply>${I('check')}Aplicar no site</button>` : ''}<button type="button" class="btn-s" data-refclear="${where}">${I('x')}Tirar referência</button></div>`
      : '';
    return `${cur}
<div class="ref-in"><label class="btn-s primary">${I('upload')}Enviar vídeo ou print<input type="file" accept="video/*,image/*" data-reffile="${where}" class="vh-file"></label><div class="ref-link"><input class="inp" data-refurl="${where}" placeholder="ou cole um link (TikTok, Instagram, site ou vídeo .mp4)"><button type="button" class="btn-s" data-reflink="${where}">${I('link')}Usar link</button></div></div>
${F.chat && F.chat.ns ? `<div class="fld">Fotos e vídeos que você mandou no chat do Claude${chat.length ? `<div class="gp-seg">${chat.slice(0, 10).map((a, i) => `<button type="button" data-refchat="${i}" data-where="${where}">${/^video/.test(a.contentType) ? 'Vídeo' : 'Foto'} ${i + 1}</button>`).join('')}</div>` : '<p class="hint">No app do Claude, o botão de enviar arquivo pode não abrir a galeria. Mande o vídeo ou o print aqui no chat, peça para eu colocar no Forja e toque em Atualizar.</p>'}<button type="button" class="btn-s" data-refchatup="${where}">${I('redo')}Atualizar</button></div>` : ''}
<div class="fld">Ou escolha uma referência que a Forja já conhece<div class="gp-seg">${PRESETS.map((p) => `<button type="button" data-refpre="${p.id}" data-where="${where}" class="${r && r.preset && r.id === p.id ? 'on' : ''}">${esc(p.name)}</button>`).join('')}</div></div>`;
  }

  // assistente (vale para o comando de texto e para o manual)
  F.ref = { cur: null };
  function renderWizard() {
    const el = $('#ref-box');
    if (el) el.innerHTML = box('wiz', F.ref.cur);
    const st = $('#x-ref-st');
    if (st) {
      st.textContent = F.ref.cur ? String(F.ref.cur.name || 'escolhida').split(':')[0] : 'nenhuma';
      st.classList.toggle('on', !!F.ref.cur);
    }
    const sum = $('#gen-summary');
    if (sum && F.ref.cur && !/Referência/.test(sum.textContent)) sum.insertAdjacentHTML('beforeend', ' · <b>com referência</b>');
  }
  function mount() {
    const slot = $('#x-ref-in');
    if (slot) {
      if (!$('#ref-box')) slot.innerHTML = `<p class="hint">A Forja copia o clima: <b>cores, luz, estilo e o tipo de capa</b> (vídeo no scroll ou cinema). Ideal para o nível Personalizado; vale para o prompt e para o passo a passo.</p><div id="ref-box"></div>`;
      return renderWizard();
    }
    const quick = $('#st-quick');
    if (!quick || $('#st-ref')) return;
    const sec = document.createElement('section');
    sec.className = 'step';
    sec.id = 'st-ref';
    sec.innerHTML = `<header><span class="n">${I('eye')}</span><div><h2>Sua referência <small>(opcional · ideal para o Personalizado)</small></h2><p>Mande um vídeo, um print ou um link de um site que você gostou. A Forja copia o clima: <b>cores, luz, estilo e o tipo de capa</b> (vídeo no scroll ou cinema). Vale para o comando de texto e para o modo manual.</p></div></header><div id="ref-box"></div>`;
    quick.after(sec);
    renderWizard();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();

  // estúdio: aba "Referência"
  F.ref.panel = function () {
    const site = F.editor.site;
    const r = F.ref.studio || (site.meta.reference && (site.meta.reference.summary || site.meta.reference.url) ? Object.assign({ kind: site.meta.reference.preset ? 'preset' : site.meta.reference.url && !site.meta.reference.palette.length ? 'link' : 'saved' }, site.meta.reference) : null);
    return `<p class="hint">Mande um vídeo, um print ou um link de uma referência e aplique o clima dela neste site: cores, luz, estilo e tipo de capa.</p>${box('studio', r)}`;
  };

  const set = (where, r) => {
    if (r) opts.hero = !!r.preset;
    if (where === 'wiz') {
      F.ref.cur = r;
      renderWizard();
    } else {
      F.ref.studio = r;
      F.editor.renderPanel();
    }
  };
  async function run(where, job) {
    const tt = u.toast('Analisando a referência…', 'ok', 30000);
    try {
      const r = await job();
      set(where, r);
      if (tt.remove) tt.remove();
      u.toast(r.kind === 'link' ? 'Link salvo como referência.' : 'Referência analisada ✓', 'ok', 3000);
    } catch (err) {
      if (tt.remove) tt.remove();
      u.toast('Não consegui usar essa referência: ' + err.message, 'err', 6000);
    }
  }
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset && el.dataset.reffile && el.files && el.files[0]) {
      const f = el.files[0];
      el.value = '';
      run(el.dataset.reffile, () => fromBlob(f, f.name));
    }
    if (el.dataset && el.dataset.refopt) opts[el.dataset.refopt] = el.checked;
  });
  document.addEventListener('click', async (e) => {
    const t = e.target.closest && e.target.closest('[data-reflink],[data-refpre],[data-refclear],[data-refapply],[data-refchat],[data-refchatup]');
    if (!t) return;
    if (t.dataset.refchatup) {
      await F.chat.refresh().catch(() => {});
      return t.dataset.refchatup === 'wiz' ? renderWizard() : F.editor.renderPanel();
    }
    if (t.dataset.reflink) {
      const inp = document.querySelector(`[data-refurl="${t.dataset.reflink}"]`);
      return run(t.dataset.reflink, () => fromLink(inp && inp.value));
    }
    if (t.dataset.refpre) return set(t.dataset.where, preset(t.dataset.refpre));
    if (t.dataset.refchat) {
      const a = F.chat.list[+t.dataset.refchat];
      return run(t.dataset.where, async () => {
        const res = await fetch(a.url);
        return fromBlob(await res.blob(), 'do chat');
      });
    }
    if (t.dataset.refclear) {
      if (t.dataset.refclear === 'studio') F.editor.change(() => delete F.editor.site.meta.reference, '', true);
      return set(t.dataset.refclear, null);
    }
    if (t.hasAttribute('data-refapply')) {
      const ed = F.editor;
      const r = F.ref.studio;
      if (!r) return;
      let done = [];
      ed.change(() => (done = applyTo(ed.site, r, opts)), '', true);
      if (opts.video && r.kind === 'video') {
        const h = ed.site.sections.find((s) => s.type === 'hero');
        const ref = await useVideo(ed.site, r);
        if (ref && h.variant === 'scroll') await ed.seqFor(h, ref);
        else ed.after(true);
        done.push('vídeo na capa');
      }
      u.toast(done.length ? 'Referência aplicada: ' + done.join(', ') + ' ✓' : 'Nada para aplicar.', 'ok', 4000);
    }
  });

  // usado pelo app ao criar o site
  F.ref.prepInput = function (input) {
    const r = F.ref.cur;
    if (!r || r.kind === 'link') return;
    if (opts.style && r.style && (!input.style || input.style === 'auto')) input.style = r.style;
    if (opts.hero && r.hero && input.level === 'personalizado' && !input.hero) input.hero = r.hero;
  };
  F.ref.afterGenerate = async function (site) {
    const r = F.ref.cur;
    if (!r) return;
    if (r.kind === 'link') {
      site.meta.reference = { name: r.name, url: r.url, summary: r.summary, palette: [], thumb: '' };
      return;
    }
    applyTo(site, r, { style: false, colors: opts.colors, hero: false });
    if (opts.video) await useVideo(site, r);
  };
  Object.assign(F.ref, { fromBlob, fromLink, preset, applyTo, analyze, PRESETS, opts, renderWizard });
})();
