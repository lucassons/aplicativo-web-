/* Forja — utilitários compartilhados (sem dependências, funciona via file://) */
(function () {
  'use strict';
  const F = (window.F = window.F || {});

  const esc = (s) =>
    String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const uid = (p = 's') => p + Math.random().toString(36).slice(2, 9);

  // remove acentos e normaliza para comparação
  const norm = (s) =>
    String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9 ]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const titleCase = (s) =>
    String(s || '')
      .split(' ')
      .map((w) => (w.length > 2 ? cap(w) : w))
      .join(' ');

  // gerador pseudo-aleatório com semente (variações reproduzíveis)
  function rng(seed) {
    let a = typeof seed === 'number' ? seed : hash(String(seed));
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  const pick = (r, arr) => arr[Math.floor(r() * arr.length) % arr.length];
  function shuffle(r, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // substitui {chaves} em textos e objetos recursivamente
  function fill(v, ctx) {
    if (typeof v === 'string') return v.replace(/\{(\w+)\}/g, (m, k) => (ctx[k] != null ? ctx[k] : m));
    if (Array.isArray(v)) return v.map((x) => fill(x, ctx));
    if (v && typeof v === 'object') {
      const o = {};
      for (const k in v) o[k] = fill(v[k], ctx);
      return o;
    }
    return v;
  }

  const clone = (o) => JSON.parse(JSON.stringify(o));

  function debounce(fn, ms) {
    let t;
    return function (...a) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, a), ms);
    };
  }

  // get/set por caminho "items.2.title"
  function getPath(obj, path) {
    return String(path)
      .split('.')
      .reduce((o, k) => (o == null ? undefined : o[k]), obj);
  }
  function setPath(obj, path, val) {
    const ks = String(path).split('.');
    let o = obj;
    for (let i = 0; i < ks.length - 1; i++) {
      if (o[ks[i]] == null) o[ks[i]] = /^\d+$/.test(ks[i + 1]) ? [] : {};
      o = o[ks[i]];
    }
    o[ks[ks.length - 1]] = val;
  }

  // armazenamento local seguro (pode falhar em modo privado)
  const store = {
    get(k, d) {
      try {
        const v = localStorage.getItem('forja:' + k);
        return v == null ? d : JSON.parse(v);
      } catch (e) {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem('forja:' + k, JSON.stringify(v));
        return true;
      } catch (e) {
        return false;
      }
    },
    del(k) {
      try {
        localStorage.removeItem('forja:' + k);
      } catch (e) {}
    },
  };

  // cores
  function hexToRgb(h) {
    h = String(h || '#000').replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
  }
  function mix(a, b, t) {
    const A = hexToRgb(a),
      B = hexToRgb(b);
    return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
  }
  function luminance(h) {
    const c = hexToRgb(h).map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  const isDark = (h) => luminance(h) < 0.25;
  const rgba = (h, a) => {
    const c = hexToRgb(h);
    return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  };
  // cor legível sobre um fundo
  // contraste (WCAG): 1 a 21; texto normal precisa de 4,5 ou mais
  const contrast = (a, b) => {
    const l1 = luminance(a),
      l2 = luminance(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };
  // texto em cima de uma cor: branco se der contraste 4,5; senão escuro (cores médias, como laranja, ficavam ilegíveis com branco)
  const onColor = (h) => (contrast('#ffffff', h) >= 4.5 ? '#ffffff' : '#0b0b0f');
  // acerta a cor do texto até ter o contraste mínimo com todos os fundos (anda em direção à cor "toward")
  function ensureContrast(fg, bgs, min, toward) {
    let c = fg;
    for (let i = 0; i < 24 && bgs.some((b) => contrast(c, b) < min); i++) c = mix(c, toward, 0.1);
    return c;
  }

  function download(filename, text, type = 'text/html') {
    const blob = new Blob([text], { type: type + ';charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
  }

  // salva um arquivo: no link do Forja usa o recurso de downloads; no navegador, um download comum
  async function saveFile(filename, text, type = 'text/html') {
    if (window.claude && typeof window.claude.use === 'function') {
      let dl = null;
      try {
        dl = await window.claude.use('downloads');
      } catch (e) {}
      if (!dl) {
        toast('Download indisponível nesta visualização. Use “Copiar código HTML”.', 'warn', 5000);
        return 'unavailable';
      }
      try {
        await dl.save({ filename, data: text });
        return 'saved';
      } catch (e) {
        if (e && e.code === 'declined') return 'declined';
        toast('Não foi possível baixar: ' + ((e && (e.message || e.code)) || 'erro'), 'err', 5000);
        return 'error';
      }
    }
    download(filename, text, type);
    return 'saved';
  }

  // confirmação dentro da página (o confirm() do navegador nem sempre aparece)
  function ask(msg, okLabel = 'Continuar', danger = false) {
    return new Promise((res) => {
      let d = document.getElementById('dlg-ask');
      if (!d) {
        d = document.createElement('dialog');
        d.id = 'dlg-ask';
        d.className = 'dlg dlg-ask';
        d.innerHTML = '<div class="dlg-in"><p class="ask-msg"></p><footer><button type="button" class="btn-s" data-v="0">Cancelar</button><button type="button" class="btn-s primary" data-v="1"></button></footer></div>';
        document.body.appendChild(d);
      }
      d.querySelector('.ask-msg').textContent = msg;
      const ok = d.querySelector('[data-v="1"]');
      ok.textContent = okLabel;
      ok.classList.toggle('danger-fill', !!danger);
      let settled = false;
      const done = (v) => {
        if (settled) return;
        settled = true;
        if (d.open) d.close();
        res(v);
      };
      d.onclick = (e) => {
        const t = e.target.closest('[data-v]');
        if (t) done(t.dataset.v === '1');
        else if (e.target === d) done(false);
      };
      d.oncancel = (e) => {
        e.preventDefault();
        done(false);
      };
      d.showModal();
      ok.focus();
    });
  }

  const slug = (s) => norm(s).replace(/ /g, '-').slice(0, 48) || 'site';

  function toast(msg, kind = 'ok', ms = 2600) {
    let wrap = document.getElementById('toasts');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'toasts';
      document.body.appendChild(wrap);
    }
    const el = document.createElement('div');
    el.className = 'toast toast-' + kind + (ms >= 4500 ? ' toast-long' : '');
    el.textContent = msg;
    el.title = 'Toque para fechar';
    wrap.appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
    // aviso some sozinho; um toque fecha na hora (no celular ele não fica tapando a prévia)
    let gone = false;
    const close = () => {
      if (gone) return;
      gone = true;
      el.classList.remove('in');
      setTimeout(() => el.remove(), 400);
    };
    el.addEventListener('click', close);
    setTimeout(close, ms);
    return el;
  }
  // tira os avisos que ainda estão na tela (ex.: "Site criado!" não fica por cima do "App criado!")
  toast.clear = () => document.querySelectorAll('#toasts .toast').forEach((el) => el.remove());

  F.u = { contrast, ensureContrast, esc, uid, norm, cap, titleCase, rng, hash, pick, shuffle, fill, clone, debounce, getPath, setPath, store, hexToRgb, rgbToHex, mix, luminance, isDark, rgba, onColor, download, saveFile, ask, slug, toast };
})();
