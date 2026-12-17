/* Forja — parte social que roda DENTRO do app publicado (vai embutida no HTML):
   conversas (pessoa a pessoa e grupos, com foto e "visto"), mural (publicar, curtir,
   comentar), notificações, pessoas e perfil com foto. Fala com a planilha (código v4).
   Na prévia do Forja (ou sem banco de dados) funciona com dados de demonstração.
   Escrito em JavaScript simples (ES5) para rodar em qualquer celular. */
(function () {
  'use strict';
  const F = (window.F = window.F || {});

  F.socialRuntime = function (X) {
    var d = document, w = window;
    var $ = function (s, r) { return (r || d).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
    var T = X.tx || {};
    var FE = X.f || {};
    var CF = X.cfg || {};
    var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var DEMO = !X.db || !!X.edit;
    var KEYA = 'forja-auth:' + X.site;
    var ICO = {
      back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
      x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
      send: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/></svg>',
      pic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></svg>',
      plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
      group: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
      heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
      cmt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
      trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>',
      check2: '<svg viewBox="0 0 28 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 8 4 4 8-9M12 12l1 1 8-10"/></svg>',
      check: '<svg viewBox="0 0 20 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 8 4 4 9-9"/></svg>',
    };

    /* ---------- conta (a mesma do login do app) ---------- */
    var sess = function () {
      if (DEMO) return { token: 'demo', nome: T.you || 'Você', papel: 'admin' };
      try { return JSON.parse(localStorage.getItem(KEYA) || 'null'); } catch (e) { return null; }
    };
    var me = null;

    /* ---------- dados de demonstração (prévia do Forja) ---------- */
    function makeDemo() {
      var t0 = Date.now();
      var id = function (min) { return String(t0 - min * 60000) + String(100 + Math.floor(Math.random() * 800)); };
      var ME = { id: 'me', nome: T.you || 'Você', papel: 'admin', foto: '', bio: '' };
      var P = [{ id: 'p1', nome: 'Ana Souza', papel: 'cliente', bio: '', fv: '' }, { id: 'p2', nome: 'Carlos Lima', papel: 'equipe', bio: '', fv: '' }, { id: 'p3', nome: 'Juliana Rocha', papel: 'cliente', bio: '', fv: '' }];
      var nm = function (pid) { if (pid === 'me') return ME.nome; for (var i = 0; i < P.length; i++) if (P[i].id === pid) return P[i].nome; return '—'; };
      var M = {}, G = {}, RD = {};
      M.d_me_p1 = [{ id: id(42), de: 'p1', nome: 'Ana Souza', texto: T.demo1 || 'Oi! Tudo bem?' }, { id: id(40), de: 'me', nome: ME.nome, texto: T.demo2 || 'Tudo ótimo! Em que posso ajudar?' }, { id: id(3), de: 'p1', nome: 'Ana Souza', texto: T.demo3 || 'Queria saber os horários de amanhã.' }];
      G.g_demo = { nome: T.demoGroup || 'Grupo da equipe', membros: ['me', 'p1', 'p2'], dono: 'me' };
      M.g_demo = [{ id: id(25), de: 'p2', nome: 'Carlos Lima', texto: T.demo4 || 'Bom dia, pessoal!' }];
      RD.d_me_p1 = id(41);
      var POSTS = [
        { id: id(18), autor: 'p2', nome: 'Carlos Lima', texto: T.demoPost1 || 'Bem-vindos ao nosso app! Aqui saem as novidades, fotos e avisos.', img: '', likes: 4, curti: false, cmts: 1 },
        { id: id(90), autor: 'me', nome: ME.nome, texto: T.demoPost2 || 'Obrigado a todos que participaram esta semana.', img: '', likes: 9, curti: true, cmts: 0 },
      ];
      var CM = {};
      CM[POSTS[0].id] = [{ id: id(15), autor: 'p1', nome: 'Ana Souza', texto: T.demoCmt || 'Que legal!' }];
      var last = function (c) { var l = M[c] || []; return l[l.length - 1] || null; };
      return function (a, b) {
        if (a === 'eu') return { ok: true, id: 'me', nome: ME.nome, papel: 'admin', foto: ME.foto, bio: ME.bio };
        if (a === 'pessoas') return { ok: true, pessoas: P };
        if (a === 'fotos') return { ok: true, fotos: {} };
        if (a === 'perfil') { if (b.foto != null) ME.foto = b.foto; if (b.bio != null) ME.bio = b.bio; if (b.nome) ME.nome = b.nome; return { ok: true }; }
        if (a === 'conversas') {
          var out = [];
          for (var c in M) {
            var u = last(c), n = 0;
            (M[c] || []).forEach(function (m) { if (m.de !== 'me' && m.id > (RD['me' + c] || '')) n++; });
            if (c.indexOf('g_') === 0) out.push({ id: c, grupo: true, nome: G[c].nome, membros: G[c].membros.length, dono: true, n: n, ultima: u ? { de: u.de, nome: u.nome, texto: u.texto || '[foto]', id: u.id } : null });
            else { var o = c.split('_').filter(function (x, i) { return i > 0 && x !== 'me'; })[0]; out.push({ id: c, pessoa: o, nome: nm(o), n: n, ultima: u ? { de: u.de, nome: u.nome, texto: u.texto || '[foto]', id: u.id } : null }); }
          }
          for (var g in G) if (!M[g]) out.push({ id: g, grupo: true, nome: G[g].nome, membros: G[g].membros.length, dono: true, n: 0, ultima: null });
          out.sort(function (x, y) { return String((y.ultima || {}).id || '0') > String((x.ultima || {}).id || '0') ? 1 : -1; });
          return { ok: true, conversas: out, eu: 'me' };
        }
        if (a === 'msgs') { var l = (M[b.conv] || []).filter(function (m) { return !b.desde || m.id > b.desde; }); return { ok: true, msgs: l, lido: RD[b.conv] || '' }; }
        if (a === 'enviar') { var nid = id(0); (M[b.conv] = M[b.conv] || []).push({ id: nid, de: 'me', nome: ME.nome, texto: b.texto || '', img: b.img || '' }); return { ok: true, id: nid }; }
        if (a === 'lido') { RD['me' + b.conv] = b.ate; return { ok: true }; }
        if (a === 'grupo') { var gid = 'g_' + Math.random().toString(36).slice(2, 10); G[gid] = { nome: b.nome, membros: ['me'].concat(b.membros || []), dono: 'me' }; return { ok: true, id: gid }; }
        if (a === 'sairGrupo') { delete G[b.id]; delete M[b.id]; return { ok: true }; }
        if (a === 'mural') return { ok: true, eu: 'me', posts: POSTS, mais: false };
        if (a === 'postar') { POSTS.unshift({ id: id(0), autor: 'me', nome: ME.nome, texto: b.texto || '', img: b.img || '', likes: 0, curti: false, cmts: 0 }); return { ok: true }; }
        if (a === 'curtir') { for (var i = 0; i < POSTS.length; i++) if (POSTS[i].id === b.post) { POSTS[i].curti = !POSTS[i].curti; POSTS[i].likes += POSTS[i].curti ? 1 : -1; return { ok: true, curti: POSTS[i].curti }; } return { ok: false }; }
        if (a === 'comentarios') return { ok: true, comentarios: CM[b.post] || [], eu: 'me' };
        if (a === 'comentar') { (CM[b.post] = CM[b.post] || []).push({ id: id(0), autor: 'me', nome: ME.nome, texto: b.texto }); POSTS.forEach(function (p) { if (p.id === b.post) p.cmts++; }); return { ok: true }; }
        if (a === 'apagarPost') { POSTS = POSTS.filter(function (p) { return p.id !== b.post; }); return { ok: true }; }
        if (a === 'notifs') return { ok: true, lista: [{ tipo: 'comentario', post: POSTS[0].id, de: 'p1', nome: 'Ana Souza', texto: T.demoCmt || 'Que legal!', id: id(15) }, { tipo: 'curtida', post: POSTS[POSTS.length - 1].id, de: 'p2', nome: 'Carlos Lima', id: id(60) }], ate: '' };
        if (a === 'pulso') return { ok: true, conversas: 1, notifs: 2 };
        return { ok: true };
      };
    }
    var demo = DEMO ? makeDemo() : null;
    function api(action, body) {
      if (DEMO) return Promise.resolve(demo(action, body || {}));
      var s = sess();
      if (!s) return Promise.resolve({ ok: false, erro: 'sessao' });
      var b = { action: action, site: X.site, siteName: X.name, token: s.token };
      for (var k in body || {}) b[k] = body[k];
      return fetch(X.db, { method: 'POST', body: JSON.stringify(b) }).then(function (r) { return r.json(); }).catch(function () { return { ok: false, erro: 'rede' }; });
    }
    var ERR = function (e) { return (T.err || {})[e] || T.errGen || 'Não deu certo. Tente de novo.'; };

    /* ---------- fotos dos perfis (guardadas no aparelho) ---------- */
    var KF = 'forja-fotos:' + X.site, FOT = {};
    try { FOT = JSON.parse(localStorage.getItem(KF) || '{}') || {}; } catch (e) { FOT = {}; }
    var PEO = {};
    var hue = function (s) { var h = 0; s = String(s || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; };
    var ini = function (n) { var p = String(n || '?').trim().split(/\s+/); return ((p[0] || '?').charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')).toUpperCase(); };
    function av(id, nome, cls) {
      var f = id === (me && me.id) && me.foto ? me.foto : FOT[id] && FOT[id].src;
      return '<span class="sx-av ' + (cls || '') + '" data-av="' + esc(id) + '" style="' + (f ? 'background-image:url(' + f + ')' : 'background:hsl(' + hue(id) + ',42%,46%)') + '">' + (f ? '' : esc(ini(nome))) + '</span>';
    }
    function wantFotos(list) {
      if (DEMO) return;
      var ids = list.filter(function (p) { return p.fv && (!FOT[p.id] || FOT[p.id].fv !== p.fv); }).map(function (p) { return p.id; });
      if (!ids.length) return;
      api('fotos', { ids: ids.slice(0, 60) }).then(function (r) {
        if (!r || !r.ok) return;
        list.forEach(function (p) { if (r.fotos[p.id]) FOT[p.id] = { fv: p.fv, src: r.fotos[p.id] }; });
        try { localStorage.setItem(KF, JSON.stringify(FOT)); } catch (e) {}
        for (var k in r.fotos) $$('[data-av="' + k + '"]').forEach(function (el) { el.style.background = ''; el.style.backgroundImage = 'url(' + r.fotos[k] + ')'; el.textContent = ''; });
      });
    }
    function people() {
      return api('pessoas').then(function (r) {
        if (r && r.ok) { r.pessoas.forEach(function (p) { PEO[p.id] = p; }); wantFotos(r.pessoas); }
        return r;
      });
    }

    /* ---------- foto do aparelho → imagem leve (cabe na planilha) ---------- */
    function shrink(file, max, cb) {
      if (!file || !/^image\//.test(file.type)) return cb('');
      var rd = new FileReader();
      rd.onload = function () {
        var im = new Image();
        im.onload = function () {
          var q = 0.78, s = Math.min(1, max / Math.max(im.width, im.height)), c = d.createElement('canvas'), n = 0;
          (function go() {
            c.width = Math.max(1, Math.round(im.width * s)); c.height = Math.max(1, Math.round(im.height * s));
            c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
            var url = c.toDataURL('image/jpeg', q);
            if (url.length > 46000 && n++ < 9) { q = Math.max(0.35, q - 0.1); s *= 0.85; go(); } else cb(url.length <= 46000 ? url : '');
          })();
        };
        im.onerror = function () { cb(''); };
        im.src = rd.result;
      };
      rd.readAsDataURL(file);
    }
    function pickPhoto(max, cb) {
      var i = d.createElement('input');
      i.type = 'file'; i.accept = 'image/*';
      i.onchange = function () { shrink(i.files && i.files[0], max, function (u) { if (!u) toast(T.photoErr || 'Não consegui usar essa foto.'); cb(u); }); };
      i.click();
    }

    /* ---------- tempo ---------- */
    var when = function (id, full) {
      var t = Number(String(id || '').slice(0, 13));
      if (!t) return '';
      var a = new Date(t), now = new Date();
      var hm = pad(a.getHours()) + ':' + pad(a.getMinutes());
      if (a.toDateString() === now.toDateString()) return hm;
      var y = new Date(now.getTime() - 864e5);
      if (a.toDateString() === y.toDateString()) return (T.yesterday || 'Ontem') + (full ? ' ' + hm : '');
      return pad(a.getDate()) + '/' + pad(a.getMonth() + 1) + (full ? ' ' + hm : '');
    };
    var toastT = null;
    function toast(t) {
      var el = $('.sx-toast', box) || (function () { var x = d.createElement('div'); x.className = 'sx-toast'; box.appendChild(x); return x; })();
      el.textContent = t; el.classList.add('on');
      clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('on'); }, 2600);
    }

    /* ---------- a janela do app social ---------- */
    var box = null, stack = [], poll = null, view = null, useHist = !X.edit;
    var team = function () { return me && (me.papel === 'admin' || me.papel === 'equipe'); };
    var canGroup = function () { var q = CF.gruposQuem || 'admin'; return FE.groups && me && q !== 'nao' && (q === 'todos' || (q === 'equipe' && team()) || me.papel === 'admin'); };
    var canPost = function () { var q = CF.postarQuem || 'todos'; return me && (q === 'todos' || (q === 'equipe' && team()) || me.papel === 'admin'); };
    var TABS = [];
    if (FE.chat) TABS.push(['chats', T.chats || 'Conversas', ICO.cmt]);
    if (FE.feed) TABS.push(['feed', T.feed || 'Mural', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 21V9"/></svg>']);
    if (FE.notifs) TABS.push(['notifs', T.notifs || 'Notificações', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>']);
    TABS.push(['me', T.profile || 'Perfil', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>']);

    function shell() {
      if (box) return box;
      box = d.createElement('div');
      box.className = 'sx';
      box.hidden = true;
      box.innerHTML = '<div class="sx-app" role="dialog" aria-modal="true"><header class="sx-h"><button type="button" class="sx-ib" data-sx-back aria-label="' + esc(T.back || 'Voltar') + '">' + ICO.back + '</button><div class="sx-tt" data-sx-head></div><div class="sx-act" data-sx-act></div><button type="button" class="sx-ib" data-sx-close aria-label="' + esc(T.close || 'Fechar') + '">' + ICO.x + '</button></header><main class="sx-b" data-sx-body></main><footer class="sx-f" data-sx-foot hidden></footer>' +
        (TABS.length > 1 ? '<nav class="sx-nav">' + TABS.map(function (t) { return '<button type="button" data-sx-tab="' + t[0] + '">' + t[2] + '<span>' + esc(t[1]) + '</span>' + (t[0] === 'chats' || t[0] === 'notifs' ? '<i class="sx-bd" data-sx-badge="' + t[0] + '" hidden></i>' : '') + '</button>'; }).join('') + '</nav>' : '') + '</div>';
      d.body.appendChild(box);
      box.addEventListener('click', function (e) {
        if (e.target === box) return close();
        var t = e.target.closest ? e.target : null;
        if (!t) return;
        if (t.closest('[data-sx-close]')) return close();
        if (t.closest('[data-sx-back]')) return back();
        var tb = t.closest('[data-sx-tab]');
        if (tb) { stack = [{ v: tb.getAttribute('data-sx-tab') }]; render(); return; }
      });
      if (useHist) w.addEventListener('popstate', function () {
        if (!box || box.hidden) return;
        stack.pop();
        if (!stack.length) hide(); else render();
      });
      return box;
    }
    function hide() {
      stopPoll();
      if (box) box.hidden = true;
      d.body.classList.remove('sx-open');
      badges();
    }
    function close() {
      var n = stack.length;
      stack = [];
      hide();
      if (useHist && n) try { history.go(-n); } catch (e) {}
    }
    function back() {
      if (useHist) { try { history.back(); return; } catch (e) {} }
      stack.pop();
      if (!stack.length) hide(); else render();
    }
    function go(v, arg) {
      stack.push({ v: v, a: arg });
      if (useHist) try { history.pushState({ sx: stack.length }, ''); } catch (e) {}
      render();
    }
    function open(v) {
      shell();
      box.hidden = false;
      d.body.classList.add('sx-open');
      d.body.classList.remove('menu-open');
      stack = [];
      go(v || (TABS[0] || ['me'])[0]);
    }
    function stopPoll() { if (poll) { clearTimeout(poll); poll = null; } }
    function head(title, sub, avHtml) {
      $('[data-sx-head]', box).innerHTML = (avHtml || '') + '<div><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>';
    }
    function foot(html) {
      var f = $('[data-sx-foot]', box);
      f.hidden = !html;
      f.innerHTML = html || '';
      return f;
    }
    function act(html) { $('[data-sx-act]', box).innerHTML = html || ''; }
    function body(html) { var b = $('[data-sx-body]', box); b.innerHTML = html; return b; }

    var pending = null;
    function needLogin() {
      head(X.name, '');
      act('');
      foot('');
      body('<div class="sx-empty"><div class="sx-big">' + ICO.cmt + '</div><b>' + esc(T.loginT || 'Entre na sua conta') + '</b><p>' + esc(T.loginP || 'As conversas, o mural e as notificações são para quem tem conta.') + '</p><button type="button" class="sx-btn" data-sx-login>' + esc(T.enter || 'Entrar') + '</button></div>');
      $('[data-sx-login]', box).onclick = function () { pending = (stack[0] || {}).v || 'chats'; close(); if (w.forjaAuth) w.forjaAuth.open(); };
    }
    function ensureMe() {
      if (me) return Promise.resolve(me);
      return api('eu').then(function (r) {
        if (r && r.ok) { me = r; return me; }
        if (r && r.erro === 'sessao' && w.forjaAuth) w.forjaAuth.reset();
        return null;
      });
    }
    function render() {
      stopPoll();
      if (!box || box.hidden) return;
      var cur = stack[stack.length - 1] || { v: 'chats' };
      view = cur;
      $$('[data-sx-tab]', box).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-sx-tab') === (stack[0] || {}).v); });
      $('[data-sx-back]', box).style.visibility = stack.length > 1 ? 'visible' : 'hidden';
      box.setAttribute('data-view', cur.v);
      if (!sess()) return needLogin();
      body('<p class="sx-load">' + esc(T.loading || 'Carregando…') + '</p>');
      foot('');
      act('');
      ensureMe().then(function (m) {
        if (!m) return needLogin();
        if (view !== cur) return;
        (V[cur.v] || V.chats)(cur.a);
      });
    }

    /* ---------- telas ---------- */
    var V = {};
    V.chats = function () {
      head(T.chats || 'Conversas', X.name);
      act('<button type="button" class="sx-ib" data-sx-new aria-label="' + esc(T.newChat || 'Nova conversa') + '">' + ICO.plus + '</button>' + (canGroup() ? '<button type="button" class="sx-ib" data-sx-newg aria-label="' + esc(T.newGroup || 'Novo grupo') + '">' + ICO.group + '</button>' : ''));
      $('[data-sx-new]', box).onclick = function () { go('people'); };
      var ng = $('[data-sx-newg]', box);
      if (ng) ng.onclick = function () { go('newgroup'); };
      var cur = view;
      var load = function () {
        api('conversas').then(function (r) {
          if (view !== cur) return;
          if (!r || !r.ok) return body('<p class="sx-load">' + esc(ERR(r && r.erro)) + '</p>');
          var L = r.conversas;
          var bd = body(L.length ? '<div class="sx-list">' + L.map(function (c, i) {
            var u = c.ultima, pre = u && u.de === me.id ? (T.youShort || 'Você') + ': ' : u && c.grupo ? String(u.nome || '').split(' ')[0] + ': ' : '';
            return '<button type="button" class="sx-row" data-i="' + i + '">' + (c.grupo ? '<span class="sx-av sx-grp" style="background:hsl(' + hue(c.id) + ',38%,44%)">' + ICO.group + '</span>' : av(c.pessoa, c.nome)) + '<span class="sx-rt"><b>' + esc(c.nome) + '</b><small>' + esc(u ? pre + u.texto : c.grupo ? (T.groupNew || 'Grupo criado') : '') + '</small></span><span class="sx-rm"><small>' + esc(u ? when(u.id) : '') + '</small>' + (c.n ? '<i class="sx-bd">' + (c.n > 99 ? '99+' : c.n) + '</i>' : '') + '</span></button>';
          }).join('') + '</div>' : '<div class="sx-empty"><div class="sx-big">' + ICO.cmt + '</div><b>' + esc(T.noChats || 'Nenhuma conversa ainda') + '</b><p>' + esc(T.noChatsP || 'Toque em + para conversar com alguém.') + '</p><button type="button" class="sx-btn" data-sx-new2>' + esc(T.newChat || 'Nova conversa') + '</button></div>');
          var n2 = $('[data-sx-new2]', bd);
          if (n2) n2.onclick = function () { go('people'); };
          $$('[data-i]', bd).forEach(function (b) { b.onclick = function () { var c = L[+b.getAttribute('data-i')]; go('conv', c); }; });
          wantFotos(L.filter(function (c) { return c.pessoa; }).map(function (c) { return { id: c.pessoa, fv: c.fv }; }));
          badges();
          poll = setTimeout(function () { if (view === cur && !d.hidden) load(); }, 12000);
        });
      };
      load();
    };
    V.people = function () {
      head(T.newChat || 'Nova conversa', T.pickPerson || 'Escolha com quem conversar');
      var cur = view;
      people().then(function (r) {
        if (view !== cur) return;
        if (!r || !r.ok) return body('<p class="sx-load">' + esc(ERR(r && r.erro)) + '</p>');
        var L = r.pessoas.slice().sort(function (a, b) { return a.nome > b.nome ? 1 : -1; });
        var bd = body('<div class="sx-srch"><input type="search" data-sx-q placeholder="' + esc(T.search || 'Buscar pessoa…') + '"></div><div class="sx-list" data-sx-l></div>');
        var paint = function () {
          var q = String($('[data-sx-q]', bd).value || '').toLowerCase();
          var l = L.filter(function (p) { return !q || p.nome.toLowerCase().indexOf(q) >= 0; });
          $('[data-sx-l]', bd).innerHTML = l.length ? l.map(function (p) { return '<button type="button" class="sx-row" data-p="' + esc(p.id) + '">' + av(p.id, p.nome) + '<span class="sx-rt"><b>' + esc(p.nome) + '</b><small>' + esc(p.bio || (X.roles || {})[p.papel] || '') + '</small></span></button>'; }).join('') : '<p class="sx-load">' + esc(T.nobody || 'Ninguém encontrado.') + '</p>';
          $$('[data-p]', bd).forEach(function (b) { b.onclick = function () { var p = PEO[b.getAttribute('data-p')]; stack.pop(); go('conv', { id: 'd_' + [me.id, p.id].sort().join('_'), pessoa: p.id, nome: p.nome, papel: p.papel }); }; });
        };
        $('[data-sx-q]', bd).oninput = paint;
        paint();
      });
    };
    V.newgroup = function () {
      head(T.newGroup || 'Novo grupo', '');
      var cur = view;
      people().then(function (r) {
        if (view !== cur || !r || !r.ok) return;
        var L = r.pessoas.slice().sort(function (a, b) { return a.nome > b.nome ? 1 : -1; });
        var bd = body('<div class="sx-form"><label>' + esc(T.groupName || 'Nome do grupo') + '<input data-sx-gn maxlength="60" placeholder="' + esc(T.groupPh || 'Ex.: Turma do 5º ano') + '"></label><p class="sx-hint">' + esc(T.members || 'Participantes') + '</p></div><div class="sx-list">' + L.map(function (p) { return '<label class="sx-row sx-chk"><input type="checkbox" value="' + esc(p.id) + '">' + av(p.id, p.nome) + '<span class="sx-rt"><b>' + esc(p.nome) + '</b><small>' + esc((X.roles || {})[p.papel] || '') + '</small></span></label>'; }).join('') + '</div>');
        var f = foot('<button type="button" class="sx-btn sx-wide" data-sx-gok>' + esc(T.createGroup || 'Criar grupo') + '</button>');
        $('[data-sx-gok]', f).onclick = function () {
          var nome = $('[data-sx-gn]', bd).value.trim();
          var ms = $$('input[type=checkbox]:checked', bd).map(function (x) { return x.value; });
          if (nome.length < 2) return toast(T.groupNameErr || 'Escreva o nome do grupo.');
          if (!ms.length) return toast(T.groupMemErr || 'Escolha pelo menos uma pessoa.');
          api('grupo', { nome: nome, membros: ms }).then(function (q) {
            if (!q || !q.ok) return toast(ERR(q && q.erro));
            stack.pop();
            go('conv', { id: q.id, grupo: true, nome: nome, membros: ms.length + 1 });
          });
        };
      });
    };
    V.conv = function (c) {
      var cur = view;
      var pinfo = c.pessoa && PEO[c.pessoa];
      head(c.nome, c.grupo ? (c.membros || '') + ' ' + (T.membersShort || 'participantes') : pinfo && pinfo.bio ? pinfo.bio : (X.roles || {})[c.papel || (pinfo || {}).papel] || '', c.grupo ? '<span class="sx-av sx-grp sx-sm" style="background:hsl(' + hue(c.id) + ',38%,44%)">' + ICO.group + '</span>' : av(c.pessoa, c.nome, 'sx-sm'));
      if (c.grupo) {
        act('<button type="button" class="sx-ib sx-txtb" data-sx-leave>' + esc(T.leave || 'Sair') + '</button>');
        $('[data-sx-leave]', box).onclick = function () { if (!w.confirm(T.leaveQ || 'Sair deste grupo?')) return; api('sairGrupo', { id: c.id }).then(function () { back(); }); };
      }
      var bd = body('<div class="sx-msgs" data-sx-m></div>');
      bd.classList.add('sx-chat');
      var list = $('[data-sx-m]', bd), lastId = '', lido = '', pend = null;
      var f = foot('<div class="sx-comp">' + (FE.photos !== false ? '<button type="button" class="sx-ib" data-sx-pic aria-label="' + esc(T.photo || 'Foto') + '">' + ICO.pic + '</button>' : '') + '<div class="sx-inw"><div class="sx-prev" data-sx-prev hidden></div><textarea rows="1" maxlength="2000" data-sx-in placeholder="' + esc(T.msgPh || 'Mensagem') + '"></textarea></div><button type="button" class="sx-send" data-sx-send aria-label="' + esc(T.send || 'Enviar') + '">' + ICO.send + '</button></div>');
      var ta = $('[data-sx-in]', f);
      var bubble = function (m) {
        var mine = m.de === me.id;
        var seen = mine && !c.grupo && lido && String(m.id) <= String(lido);
        return '<div class="sx-msg' + (mine ? ' me' : '') + (m._p ? ' pend' : '') + '" data-mid="' + esc(m.id) + '">' + (c.grupo && !mine ? '<b class="sx-who" style="color:hsl(' + hue(m.de) + ',55%,42%)">' + esc(m.nome) + '</b>' : '') + (m.img ? '<img src="' + m.img + '" alt="" loading="lazy" data-sx-zoom>' : '') + (m.texto ? '<p>' + esc(m.texto).replace(/\n/g, '<br>') + '</p>' : '') + '<small>' + esc(m._p ? (T.sending || 'enviando…') : when(m.id)) + (mine && !c.grupo ? '<i class="sx-tick' + (seen ? ' seen' : '') + '">' + (m._p ? '' : seen ? ICO.check2 : ICO.check) + '</i>' : '') + '</small></div>';
      };
      var add = function (msgs) {
        var atEnd = bd.scrollHeight - bd.scrollTop - bd.clientHeight < 80;
        msgs.forEach(function (m) {
          if ($('[data-mid="' + m.id + '"]', list)) return;
          list.insertAdjacentHTML('beforeend', bubble(m));
          if (String(m.id) > lastId) lastId = String(m.id);
        });
        if (atEnd || msgs.some(function (m) { return m.de === me.id; })) bd.scrollTop = bd.scrollHeight;
      };
      var markRead = function () { if (lastId && !d.hidden) api('lido', { conv: c.id, ate: lastId }).then(function () { badges(); }); };
      var paintSeen = function () { if (c.grupo) return; $$('.sx-msg.me', list).forEach(function (el) { var s = lido && el.getAttribute('data-mid') <= lido; var i = $('.sx-tick', el); if (i && s && !i.classList.contains('seen')) { i.classList.add('seen'); i.innerHTML = ICO.check2; } }); };
      var tick = function () {
        if (view !== cur) return;
        if (d.hidden) { poll = setTimeout(tick, 4000); return; }
        api('msgs', { conv: c.id, desde: lastId }).then(function (r) {
          if (view !== cur) return;
          if (r && r.ok) {
            if (r.lido) { lido = r.lido; paintSeen(); }
            if (r.msgs.length) { add(r.msgs); if (r.msgs.some(function (m) { return m.de !== me.id; })) markRead(); }
          }
          poll = setTimeout(tick, 3000);
        });
      };
      api('msgs', { conv: c.id }).then(function (r) {
        if (view !== cur) return;
        if (!r || !r.ok) { list.innerHTML = '<p class="sx-load">' + esc(r && r.erro === 'permissao' ? (T.noAccess || 'Você não tem acesso a esta conversa.') : ERR(r && r.erro)) + '</p>'; return; }
        lido = r.lido || '';
        if (!r.msgs.length) list.innerHTML = '<p class="sx-hello">' + esc(T.sayHi || 'Mande a primeira mensagem 👋') + '</p>';
        add(r.msgs);
        bd.scrollTop = bd.scrollHeight;
        markRead();
        poll = setTimeout(tick, 3000);
      });
      var grow = function () { ta.style.height = 'auto'; ta.style.height = Math.min(120, ta.scrollHeight) + 'px'; };
      ta.oninput = grow;
      var send = function () {
        var txt = ta.value.trim();
        if (!txt && !pend) return;
        var hi = $('.sx-hello', list);
        if (hi) hi.remove();
        var tmp = { id: String(Date.now()) + '999', de: me.id, nome: me.nome, texto: txt, img: pend || '', _p: 1 };
        list.insertAdjacentHTML('beforeend', bubble(tmp));
        var el = list.lastElementChild;
        bd.scrollTop = bd.scrollHeight;
        var img = pend;
        ta.value = ''; grow(); pend = null; $('[data-sx-prev]', f).hidden = true;
        api('enviar', { conv: c.id, texto: txt, img: img || '' }).then(function (q) {
          if (!q || !q.ok) { el.classList.add('err'); $('small', el).textContent = ERR(q && q.erro); return; }
          tmp._p = 0; tmp.id = q.id;
          el.outerHTML = bubble(tmp);
          if (String(q.id) > lastId) lastId = String(q.id);
        });
      };
      $('[data-sx-send]', f).onclick = send;
      ta.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in w)) { e.preventDefault(); send(); } };
      var pb = $('[data-sx-pic]', f);
      if (pb) pb.onclick = function () { pickPhoto(900, function (u) { if (!u) return; pend = u; var pv = $('[data-sx-prev]', f); pv.hidden = false; pv.innerHTML = '<img src="' + u + '" alt=""><button type="button" aria-label="x">×</button>'; $('button', pv).onclick = function () { pend = null; pv.hidden = true; }; }); };
    };
    V.feed = function () {
      head(T.feed || 'Mural', X.name);
      var cur = view, posts = [], more = false;
      var bd = body('<div class="sx-feed"><div data-sx-comp></div><div data-sx-posts><p class="sx-load">' + esc(T.loading || 'Carregando…') + '</p></div><button type="button" class="sx-btn sx-ghost" data-sx-more hidden>' + esc(T.more || 'Ver mais') + '</button></div>');
      var pend = null;
      if (canPost()) {
        var cp = $('[data-sx-comp]', bd);
        cp.innerHTML = '<div class="sx-card sx-newp"><div class="sx-ph">' + av(me.id, me.nome) + '<textarea rows="2" maxlength="3000" data-sx-pt placeholder="' + esc(T.postPh || 'O que você quer compartilhar?') + '"></textarea></div><div class="sx-prev" data-sx-pp hidden></div><div class="sx-pa">' + (FE.photos !== false ? '<button type="button" class="sx-chip" data-sx-ppic>' + ICO.pic + esc(T.photo || 'Foto') + '</button>' : '<span></span>') + '<button type="button" class="sx-btn" data-sx-pub>' + esc(T.publish || 'Publicar') + '</button></div></div>';
        var pbtn = $('[data-sx-ppic]', cp);
        if (pbtn) pbtn.onclick = function () { pickPhoto(1080, function (u) { if (!u) return; pend = u; var pv = $('[data-sx-pp]', cp); pv.hidden = false; pv.innerHTML = '<img src="' + u + '" alt=""><button type="button" aria-label="x">×</button>'; $('button', pv).onclick = function () { pend = null; pv.hidden = true; }; }); };
        $('[data-sx-pub]', cp).onclick = function () {
          var t = $('[data-sx-pt]', cp).value.trim();
          if (!t && !pend) return toast(T.postEmpty || 'Escreva algo ou escolha uma foto.');
          var b = $('[data-sx-pub]', cp);
          b.disabled = true;
          api('postar', { texto: t, img: pend || '' }).then(function (q) {
            b.disabled = false;
            if (!q || !q.ok) return toast(ERR(q && q.erro));
            $('[data-sx-pt]', cp).value = ''; pend = null; $('[data-sx-pp]', cp).hidden = true;
            toast(T.posted || 'Publicado ✓');
            load('');
          });
        };
      }
      var card = function (p, i) {
        return '<article class="sx-card sx-post" data-i="' + i + '"><header>' + av(p.autor, p.nome) + '<span class="sx-rt"><b>' + esc(p.nome) + '</b><small>' + esc(when(p.id, true)) + '</small></span>' + (p.autor === me.id || me.papel === 'admin' ? '<button type="button" class="sx-ib sx-del" data-del aria-label="' + esc(T.del || 'Apagar') + '">' + ICO.trash + '</button>' : '') + '</header>' + (p.texto ? '<p>' + esc(p.texto).replace(/\n/g, '<br>') + '</p>' : '') + (p.img ? '<img src="' + p.img + '" alt="" loading="lazy" data-sx-zoom>' : '') +
          '<footer>' + (FE.likes !== false ? '<button type="button" class="sx-like' + (p.curti ? ' on' : '') + '" data-like>' + ICO.heart + '<span>' + (p.likes || '') + '</span></button>' : '') + (FE.comments !== false ? '<button type="button" data-cmts>' + ICO.cmt + '<span>' + (p.cmts ? p.cmts + ' ' : '') + esc(T.comment || 'Comentar') + '</span></button>' : '') + '</footer></article>';
      };
      var paint = function () {
        var box2 = $('[data-sx-posts]', bd);
        box2.innerHTML = posts.length ? posts.map(card).join('') : '<div class="sx-empty"><div class="sx-big">' + ICO.heart + '</div><b>' + esc(T.noPosts || 'Nada no mural ainda') + '</b><p>' + esc(canPost() ? (T.noPostsP || 'Publique a primeira novidade.') : (T.noPostsP2 || 'As novidades aparecem aqui.')) + '</p></div>';
        $('[data-sx-more]', bd).hidden = !more;
        $$('.sx-post', box2).forEach(function (el) {
          var p = posts[+el.getAttribute('data-i')];
          var lk = $('[data-like]', el);
          if (lk) lk.onclick = function () {
            p.curti = !p.curti; p.likes = (p.likes || 0) + (p.curti ? 1 : -1);
            lk.classList.toggle('on', p.curti); $('span', lk).textContent = p.likes || '';
            api('curtir', { post: p.id }).then(function (q) { if (!q || !q.ok) toast(ERR(q && q.erro)); });
          };
          var cm = $('[data-cmts]', el);
          if (cm) cm.onclick = function () { go('post', p); };
          var dl = $('[data-del]', el);
          if (dl) dl.onclick = function () { if (!w.confirm(T.delQ || 'Apagar esta publicação?')) return; api('apagarPost', { post: p.id }).then(function (q) { if (!q || !q.ok) return toast(ERR(q && q.erro)); posts = posts.filter(function (x) { return x !== p; }); paint(); }); };
        });
        var ids = {};
        posts.forEach(function (p) { ids[p.autor] = 1; });
        people().then(function () { wantFotos(Object.keys(ids).map(function (k) { return PEO[k] || { id: k }; })); });
      };
      var load = function (antes) {
        api('mural', { antes: antes || '' }).then(function (r) {
          if (view !== cur) return;
          if (!r || !r.ok) { $('[data-sx-posts]', bd).innerHTML = '<p class="sx-load">' + esc(ERR(r && r.erro)) + '</p>'; return; }
          posts = antes ? posts.concat(r.posts) : r.posts;
          more = !!r.mais;
          paint();
        });
      };
      $('[data-sx-more]', bd).onclick = function () { load(posts.length ? posts[posts.length - 1].id : ''); };
      load('');
    };
    V.post = function (p) {
      head(T.comments || 'Comentários', p.nome);
      var cur = view;
      var bd = body('<div class="sx-feed"><article class="sx-card sx-post"><header>' + av(p.autor, p.nome) + '<span class="sx-rt"><b>' + esc(p.nome) + '</b><small>' + esc(when(p.id, true)) + '</small></span></header>' + (p.texto ? '<p>' + esc(p.texto).replace(/\n/g, '<br>') + '</p>' : '') + (p.img ? '<img src="' + p.img + '" alt="" data-sx-zoom>' : '') + '</article><div data-sx-cl><p class="sx-load">' + esc(T.loading || 'Carregando…') + '</p></div></div>');
      var f = foot('<div class="sx-comp"><div class="sx-inw"><textarea rows="1" maxlength="1000" data-sx-in placeholder="' + esc(T.cmtPh || 'Escreva um comentário…') + '"></textarea></div><button type="button" class="sx-send" data-sx-send aria-label="' + esc(T.send || 'Enviar') + '">' + ICO.send + '</button></div>');
      var load = function () {
        api('comentarios', { post: p.id }).then(function (r) {
          if (view !== cur || !r || !r.ok) return;
          $('[data-sx-cl]', bd).innerHTML = r.comentarios.length ? r.comentarios.map(function (c) { return '<div class="sx-cmt">' + av(c.autor, c.nome, 'sx-sm') + '<div><b>' + esc(c.nome) + '</b><p>' + esc(c.texto) + '</p><small>' + esc(when(c.id, true)) + '</small></div></div>'; }).join('') : '<p class="sx-load">' + esc(T.noCmts || 'Seja o primeiro a comentar.') + '</p>';
        });
      };
      var ta = $('[data-sx-in]', f);
      $('[data-sx-send]', f).onclick = function () {
        var t = ta.value.trim();
        if (!t) return;
        ta.value = '';
        api('comentar', { post: p.id, texto: t }).then(function (q) { if (!q || !q.ok) return toast(ERR(q && q.erro)); p.cmts = (p.cmts || 0) + 1; load(); });
      };
      load();
    };
    V.notifs = function () {
      head(T.notifs || 'Notificações', X.name);
      var cur = view;
      api('notifs').then(function (r) {
        if (view !== cur) return;
        if (!r || !r.ok) return body('<p class="sx-load">' + esc(ERR(r && r.erro)) + '</p>');
        var L = r.lista;
        var bd = body(L.length ? '<div class="sx-list">' + L.map(function (n, i) { var novo = String(n.id) > String(r.ate || ''); return '<button type="button" class="sx-row' + (novo ? ' sx-new' : '') + '" data-i="' + i + '">' + av(n.de, n.nome) + '<span class="sx-rt"><b>' + esc(n.nome) + '</b><small>' + esc(n.tipo === 'curtida' ? (T.likedYou || 'curtiu sua publicação') : (T.commentedYou || 'comentou') + ': ' + (n.texto || '')) + '</small></span><span class="sx-rm"><small>' + esc(when(n.id)) + '</small></span></button>'; }).join('') + '</div>' : '<div class="sx-empty"><div class="sx-big">' + ICO.heart + '</div><b>' + esc(T.noNotifs || 'Nenhuma notificação') + '</b><p>' + esc(T.noNotifsP || 'Quando curtirem ou comentarem suas publicações, aparece aqui.') + '</p></div>');
        $$('[data-i]', bd).forEach(function (b) { b.onclick = function () { stack = [{ v: 'feed' }]; render(); }; });
        if (L.length && String(L[0].id) > String(r.ate || '')) api('lido', { conv: 'notif', ate: L[0].id }).then(function () { setTimeout(badges, 600); });
        wantFotos(L.map(function (n) { return PEO[n.de] || { id: n.de }; }));
      });
    };
    V.me = function () {
      head(T.profile || 'Perfil', X.name);
      var foto = me.foto || '';
      var bd = body('<div class="sx-prof"><button type="button" class="sx-pav" data-sx-fp>' + av(me.id, me.nome, 'sx-xl') + '<span>' + esc(T.changePhoto || 'Trocar foto') + '</span></button><div class="sx-form"><label>' + esc(T.yourName || 'Seu nome') + '<input data-sx-nm maxlength="80" value="' + esc(me.nome) + '"></label><label>' + esc(T.bio || 'Sobre você') + '<textarea data-sx-bio rows="3" maxlength="300" placeholder="' + esc(T.bioPh || 'Uma frase sobre você') + '">' + esc(me.bio || '') + '</textarea></label><p class="sx-hint">' + esc((X.roles || {})[me.papel] || me.papel) + '</p></div><button type="button" class="sx-btn sx-wide" data-sx-save>' + esc(T.save || 'Salvar') + '</button><button type="button" class="sx-btn sx-ghost sx-wide" data-sx-acc>' + esc(T.account || 'Minha conta') + '</button></div>');
      $('[data-sx-fp]', bd).onclick = function () {
        pickPhoto(240, function (u) { if (!u) return; foto = u; me.foto = u; $('[data-sx-fp] .sx-av', bd).outerHTML = av(me.id, me.nome, 'sx-xl'); });
      };
      $('[data-sx-save]', bd).onclick = function () {
        var b = $('[data-sx-save]', bd);
        b.disabled = true;
        var nm = $('[data-sx-nm]', bd).value.trim();
        api('perfil', { foto: foto, bio: $('[data-sx-bio]', bd).value, nome: nm }).then(function (q) {
          b.disabled = false;
          if (!q || !q.ok) return toast(ERR(q && q.erro));
          if (nm.length >= 2) me.nome = nm;
          me.bio = $('[data-sx-bio]', bd).value;
          toast(T.saved || 'Salvo ✓');
        });
      };
      $('[data-sx-acc]', bd).onclick = function () { close(); if (w.forjaAuth) w.forjaAuth.open(); };
    };

    /* ---------- foto em tela cheia ---------- */
    d.addEventListener('click', function (e) {
      var im = e.target && e.target.closest && e.target.closest('[data-sx-zoom]');
      if (!im) return;
      var z = d.createElement('div');
      z.className = 'sx-zoom';
      z.innerHTML = '<img src="' + im.getAttribute('src') + '" alt="">';
      z.onclick = function () { z.remove(); };
      d.body.appendChild(z);
    });

    /* ---------- números de não lidas (conversas e notificações) ---------- */
    var pulseT = null;
    function setBadge(k, n) { $$('[data-sx-badge="' + k + '"]').forEach(function (b) { b.textContent = n > 99 ? '99+' : String(n || ''); b.hidden = !n; }); }
    function badges() {
      clearTimeout(pulseT);
      if (!sess()) { setBadge('chats', 0); setBadge('notifs', 0); return; }
      if (d.hidden) { pulseT = setTimeout(badges, 25000); return; }
      api('pulso').then(function (r) {
        if (r && r.ok) { setBadge('chats', r.conversas); setBadge('notifs', r.notifs); }
        pulseT = setTimeout(badges, 25000);
      });
    }
    d.addEventListener('visibilitychange', function () { if (!d.hidden) badges(); });
    w.addEventListener('forja-auth', function () {
      me = null;
      badges();
      var s = sess();
      // a administração leva as regras do app para a planilha (quem conversa, quem cria grupo, quem posta)
      if (s && s.papel === 'admin' && !DEMO) {
        var key = 'forja-cfg:' + X.site, val = JSON.stringify(CF);
        var old = '';
        try { old = localStorage.getItem(key) || ''; } catch (e) {}
        if (old !== val + s.token) api('cfgset', { cfg: CF }).then(function (q) { if (q && q.ok) try { localStorage.setItem(key, val + s.token); } catch (e) {} });
      }
      if (box && !box.hidden) render();
      // entrou depois de tocar em Conversas/Mural: volta direto para lá
      if (s && pending) { var pv = pending; pending = null; if (w.forjaAuth && w.forjaAuth.close) w.forjaAuth.close(); open(pv); }
    });

    /* ---------- botões do app (abas, atalhos) ---------- */
    d.addEventListener('click', function (e) {
      var b = e.target && e.target.closest && e.target.closest('[data-sx]');
      if (!b) return;
      e.preventDefault();
      open(b.getAttribute('data-sx'));
    });
    // Esc fecha o app social (no computador); escrevendo uma mensagem, o Esc não apaga nada
    d.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !box || box.hidden) return;
      var t = e.target;
      if (t && /^(INPUT|TEXTAREA)$/.test(t.tagName) && t.value) return;
      close();
    });
    if (location.hash === '#conversas' && FE.chat) setTimeout(function () { open('chats'); }, 300);
    if (location.hash === '#mural' && FE.feed) setTimeout(function () { open('feed'); }, 300);
    badges();
    w.forjaSocial = { open: open };
  };

  F.socialRuntimeCss = `
.sx{position:fixed;inset:0;z-index:9850;display:grid;place-items:center;background:rgba(0,0,0,.5);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.sx[hidden]{display:none}
body.sx-open{overflow:hidden}
.sx-app{position:relative;width:min(560px,100%);height:min(860px,100dvh);display:flex;flex-direction:column;background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:24px;overflow:hidden;box-shadow:0 40px 90px -30px rgba(0,0,0,.6)}
.sx-h{display:flex;align-items:center;gap:6px;padding:10px 10px 10px 6px;padding-top:calc(10px + env(safe-area-inset-top,0px));background:var(--surface);border-bottom:1px solid var(--border);min-height:62px}
.sx-tt{flex:1;min-width:0;display:flex;align-items:center;gap:10px}
.sx-tt b{display:block;font-size:17px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sx-tt small{display:block;color:var(--muted);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sx-tt>div{min-width:0}
.sx-act{display:flex;gap:2px}
.sx-ib{width:42px;height:42px;flex:none;border:0;border-radius:50%;background:transparent;color:var(--text);display:grid;place-items:center;cursor:pointer;font:inherit}
.sx-ib:hover{background:color-mix(in srgb,var(--text) 8%,transparent)}
.sx-ib svg{width:22px;height:22px}
.sx-txtb{width:auto;padding:0 12px;border-radius:999px;font-size:14px;font-weight:600}
.sx-b{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.sx-f{border-top:1px solid var(--border);background:var(--surface);padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px))}
.sx-nav{display:flex;border-top:1px solid var(--border);background:var(--surface);padding-bottom:env(safe-area-inset-bottom,0px)}
.sx-nav button{position:relative;flex:1;display:grid;justify-items:center;gap:3px;padding:9px 4px 10px;border:0;background:transparent;color:var(--muted);font:inherit;font-size:11.5px;font-weight:600;cursor:pointer}
.sx-nav button svg{width:23px;height:23px}
.sx-nav button.on{color:var(--primary-t,var(--primary))}
.sx-bd{min-width:20px;height:20px;padding:0 6px;border-radius:999px;background:#e5484d;color:#fff;font:700 11.5px/20px system-ui,sans-serif;text-align:center;font-style:normal}
.sx-nav .sx-bd{position:absolute;top:4px;left:calc(50% + 6px)}
.sx-bd[hidden]{display:none}
.sx-load,.sx-hint{color:var(--muted);font-size:14px;padding:22px;text-align:center;margin:0}
.sx-hint{padding:4px 0;text-align:left;font-size:13px}
.sx-empty{display:grid;justify-items:center;gap:10px;text-align:center;padding:60px 28px}
.sx-empty b{font-size:18px}
.sx-empty p{color:var(--muted);margin:0;max-width:320px;line-height:1.5}
.sx-big{width:74px;height:74px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--primary) 14%,transparent);color:var(--primary-t,var(--primary))}
.sx-big svg{width:34px;height:34px}
.sx-btn{padding:12px 20px;border:0;border-radius:999px;background:var(--primary);color:var(--on-primary,#fff);font:inherit;font-weight:700;font-size:15px;cursor:pointer}
.sx-btn:disabled{opacity:.6}
.sx-ghost{background:transparent;color:var(--text);border:1px solid var(--border)}
.sx-wide{width:100%}
.sx-list{display:grid}
.sx-row{display:flex;align-items:center;gap:12px;width:100%;padding:11px 14px;border:0;border-bottom:1px solid color-mix(in srgb,var(--border) 60%,transparent);background:transparent;color:var(--text);font:inherit;text-align:left;cursor:pointer}
.sx-row:hover{background:color-mix(in srgb,var(--text) 4%,transparent)}
.sx-row.sx-new{background:color-mix(in srgb,var(--primary) 7%,transparent)}
.sx-rt{flex:1;min-width:0;display:grid;gap:2px}
.sx-rt b{font-size:15.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sx-rt small{color:var(--muted);font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sx-rm{display:grid;justify-items:end;gap:5px;flex:none}
.sx-rm small{color:var(--muted);font-size:12px}
.sx-chk input{width:20px;height:20px;accent-color:var(--primary);flex:none}
.sx-av{width:48px;height:48px;flex:none;border-radius:50%;display:grid;place-items:center;color:#fff;font:700 16px/1 system-ui,sans-serif;background-size:cover;background-position:center}
.sx-av.sx-sm{width:38px;height:38px;font-size:13.5px}
.sx-av.sx-xl{width:110px;height:110px;font-size:36px}
.sx-grp svg{width:24px;height:24px}
.sx-sm.sx-grp svg{width:19px;height:19px}
.sx-srch{padding:10px 14px;position:sticky;top:0;background:var(--bg);z-index:1}
.sx-srch input,.sx-form input,.sx-form textarea{width:100%;padding:12px 14px;border-radius:14px;border:1px solid var(--border);background:var(--surface);color:var(--text);font:inherit;font-size:15px}
.sx-form{display:grid;gap:12px;padding:16px}
.sx-form label{display:grid;gap:6px;font-size:13.5px;font-weight:600}
.sx-chat{background:color-mix(in srgb,var(--primary) 4%,var(--bg))}
.sx-msgs{display:flex;flex-direction:column;gap:4px;padding:14px 12px 18px}
.sx-hello{align-self:center;color:var(--muted);font-size:14px;margin:30px 0}
.sx-msg{align-self:flex-start;max-width:min(82%,420px);padding:7px 10px 5px;border-radius:14px 14px 14px 4px;background:var(--surface);border:1px solid color-mix(in srgb,var(--border) 70%,transparent);box-shadow:0 1px 1px rgba(0,0,0,.05)}
.sx-msg.me{align-self:flex-end;border-radius:14px 14px 4px 14px;background:color-mix(in srgb,var(--primary) 16%,var(--surface));border-color:color-mix(in srgb,var(--primary) 22%,transparent)}
.sx-msg p{margin:0;font-size:15px;line-height:1.42;white-space:normal;word-wrap:break-word;overflow-wrap:anywhere}
.sx-msg img{display:block;max-width:100%;border-radius:10px;margin:2px 0 4px;cursor:zoom-in}
.sx-msg small{display:flex;justify-content:flex-end;align-items:center;gap:4px;color:var(--muted);font-size:11px;margin-top:2px}
.sx-msg.pend{opacity:.7}
.sx-msg.err{border-color:#e5484d}
.sx-who{display:block;font-size:12.5px;margin-bottom:2px}
.sx-tick svg{width:16px;height:11px;display:block}
.sx-tick.seen{color:#3b82f6}
.sx-comp{display:flex;align-items:flex-end;gap:6px}
.sx-inw{flex:1;min-width:0;background:var(--bg);border:1px solid var(--border);border-radius:22px;padding:4px 6px}
.sx-inw textarea{width:100%;border:0;background:transparent;color:var(--text);font:inherit;font-size:15.5px;padding:7px 8px;resize:none;outline:0;max-height:120px;display:block}
.sx-send{width:46px;height:46px;flex:none;border:0;border-radius:50%;background:var(--primary);color:var(--on-primary,#fff);display:grid;place-items:center;cursor:pointer}
.sx-send svg{width:21px;height:21px}
.sx-prev{position:relative;padding:6px 6px 2px}
.sx-prev img{max-height:140px;max-width:100%;border-radius:12px;display:block}
.sx-prev button{position:absolute;top:10px;left:10px;width:28px;height:28px;border-radius:50%;border:0;background:rgba(0,0,0,.6);color:#fff;font-size:18px;cursor:pointer}
.sx-feed{display:grid;gap:12px;padding:12px}
.sx-card{background:var(--surface);border:1px solid var(--border);border-radius:18px;overflow:hidden}
.sx-newp{padding:12px;display:grid;gap:10px}
.sx-ph{display:flex;gap:10px;align-items:flex-start}
.sx-ph textarea{flex:1;min-width:0;border:0;background:transparent;color:var(--text);font:inherit;font-size:15.5px;resize:vertical;outline:0;padding:10px 0}
.sx-pa{display:flex;justify-content:space-between;align-items:center;gap:10px}
.sx-chip{display:inline-flex;align-items:center;gap:6px;padding:9px 14px;border-radius:999px;border:1px solid var(--border);background:transparent;color:var(--text);font:inherit;font-size:14px;cursor:pointer}
.sx-chip svg{width:18px;height:18px}
.sx-post header{display:flex;align-items:center;gap:10px;padding:12px 12px 6px}
.sx-post>p{margin:0;padding:4px 14px 12px;font-size:15.5px;line-height:1.5;overflow-wrap:anywhere}
.sx-post>img{display:block;width:100%;max-height:560px;object-fit:cover;cursor:zoom-in}
.sx-post footer{display:flex;gap:4px;padding:6px 8px;border-top:1px solid color-mix(in srgb,var(--border) 60%,transparent)}
.sx-post footer button{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;padding:9px;border:0;border-radius:10px;background:transparent;color:var(--muted);font:inherit;font-size:14px;font-weight:600;cursor:pointer}
.sx-post footer button:hover{background:color-mix(in srgb,var(--text) 5%,transparent)}
.sx-post footer svg{width:20px;height:20px}
.sx-like.on{color:#e5484d}
.sx-like.on svg{fill:#e5484d}
.sx-del{margin-left:auto;width:36px;height:36px;color:var(--muted)}
.sx-cmt{display:flex;gap:10px;padding:10px 4px}
.sx-cmt>div{background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:8px 12px;min-width:0}
.sx-cmt b{font-size:13.5px}
.sx-cmt p{margin:2px 0;font-size:14.5px;overflow-wrap:anywhere}
.sx-cmt small{color:var(--muted);font-size:11.5px}
.sx-prof{display:grid;gap:10px;padding:20px 16px}
.sx-pav{justify-self:center;display:grid;justify-items:center;gap:8px;border:0;background:transparent;color:var(--primary-t,var(--primary));font:inherit;font-weight:600;font-size:14px;cursor:pointer}
.sx-toast{position:absolute;left:50%;bottom:90px;transform:translate(-50%,20px);opacity:0;pointer-events:none;background:#1f1f22;color:#fff;padding:10px 16px;border-radius:999px;font-size:14px;transition:.3s;max-width:90%;text-align:center}
.sx-toast.on{opacity:1;transform:translate(-50%,0)}
.sx-zoom{position:fixed;inset:0;z-index:9900;background:rgba(0,0,0,.92);display:grid;place-items:center;padding:16px;cursor:zoom-out}
.sx-zoom img{max-width:100%;max-height:100%;border-radius:8px}
.app-tabs .sx-bd{position:absolute;top:2px;left:calc(50% + 6px)}
@media (max-width:640px){.sx{place-items:stretch;background:transparent;-webkit-backdrop-filter:none;backdrop-filter:none}.sx-app{width:100%;height:100%;border-radius:0;border:0}}
`;
})();
