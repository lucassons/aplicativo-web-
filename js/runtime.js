/* Forja Motion — motor de animação e runtime embutido em cada site gerado (código próprio, sem bibliotecas de fora).
   IMPORTANTE: estas funções são serializadas com toString(), então não podem usar nada de fora delas. */
(function () {
  'use strict';
  const F = (window.F = window.F || {});

  F.runtime = function (C) {
    var d = document, w = window, B = d.body, fx = C.fx || {};
    var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var fine = w.matchMedia && w.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var $ = function (s, r) { return (r || d).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
    var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
    var lerp = function (a, b, t) { return a + (b - a) * t; };
    var vh = w.innerHeight, vw = w.innerWidth;
    // quadros seguidos sem rolar: parado, o motor descansa (sem gastar bateria nem travar o celular)
    var still = 0, looping = true;
    // acorda o laço de quadros (soft: só para animações contínuas, sem refazer o que depende da rolagem)
    function wake(soft) {
      if (!soft) still = 0;
      if (!looping) { looping = true; prevT = performance.now(); requestAnimationFrame(frame); }
    }
    w.addEventListener('resize', function () { vh = w.innerHeight; vw = w.innerWidth; if (mq) mq.forEach(function (m) { m.third = 0; }); layout3d(); wake(); });
    w.addEventListener('load', function () { wake(); });
    w.addEventListener('scroll', function () { wake(); }, { passive: true });

    /* ---------- trechos que ficam parados na tela (vídeo no scroll, páginas, manifesto…) mais curtos:
       no celular um ou dois deslizes passam por eles, e a rolagem não fica presa ---------- */
    var shortK = vw <= 760 ? 0.62 : 0.82;
    $$('[data-sfilm],[data-pages],[data-manifesto],[data-scrub],[data-story]').forEach(function (s) {
      var m = /([\d.]+)svh/.exec(s.style.height || '');
      if (m) s.style.height = Math.max(200, Math.round(+m[1] * shortK)) + 'svh';
    });

    /* ---------- prévia do editor: informa e restaura a posição de rolagem ---------- */
    if (C.preview) {
      var repT = 0;
      w.addEventListener('scroll', function () {
        clearTimeout(repT);
        repT = setTimeout(function () {
          try { w.parent.postMessage({ forja: 1, type: 'y', y: w.scrollY }, '*'); } catch (e) {}
        }, 120);
      }, { passive: true });
      w.addEventListener('message', function (e) {
        var m = e.data || {};
        if (m.forja && m.type === 'scroll') w.scrollTo(0, m.y || 0);
      });
    }

    /* ---------- vídeos embutidos no arquivo do site ---------- */
    var mediaCache = {};
    $$('[data-media]').forEach(function (v) {
      var id = v.dataset.media, s = d.getElementById('media-' + id);
      if (!s) return;
      try {
        if (!mediaCache[id]) {
          var bin = atob(s.textContent.trim()), n = bin.length, u8 = new Uint8Array(n);
          for (var i = 0; i < n; i++) u8[i] = bin.charCodeAt(i);
          mediaCache[id] = URL.createObjectURL(new Blob([u8], { type: s.dataset.type || 'video/mp4' }));
        }
        v.src = mediaCache[id];
      } catch (e) {}
    });
    // vídeos de fundo tocam só na tela (economiza bateria); os do scroll ficam parados
    var bgVids = $$('video.vid[autoplay]');
    if ('IntersectionObserver' in w && bgVids.length) {
      var vio = new IntersectionObserver(function (en) {
        en.forEach(function (e) {
          var v = e.target;
          if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
        });
      }, { threshold: 0.01 });
      bgVids.forEach(function (v) { vio.observe(v); });
    }

    /* ---------- manifesto: palavras que acendem ---------- */
    var mans = $$('[data-manifesto]').map(function (sec) {
      var el = $('[data-mtext]', sec), words = [];
      if (el && !C.edit) {
        var txt = el.textContent; el.textContent = '';
        txt.split(/(\s+)/).forEach(function (p) {
          if (!p) return;
          if (/^\s+$/.test(p)) { el.appendChild(d.createTextNode(' ')); return; }
          var sp = d.createElement('span'); sp.className = 'mw'; sp.textContent = p; el.appendChild(sp); words.push(sp);
        });
      }
      return { el: sec, words: words, p: 0 };
    });

    /* ---------- títulos palavra a palavra ---------- */
    if (fx.splitText && !C.edit) {
      $$('[data-split]').forEach(function (el) {
        var i = 0, nodes = Array.prototype.slice.call(el.childNodes);
        el.innerHTML = '';
        nodes.forEach(function (n) {
          if (n.nodeType !== 3) { el.appendChild(n); return; }
          n.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { el.appendChild(d.createTextNode(' ')); return; }
            var a = d.createElement('span'), b = d.createElement('span');
            a.className = 'w'; b.className = 'wi'; b.style.setProperty('--i', i++); b.textContent = p;
            a.appendChild(b); el.appendChild(a);
          });
        });
      });
    }

    /* ---------- revelar ao rolar ---------- */
    function startReveal() {
      var els = $$('[data-r],[data-split]');
      if (C.edit || reduce || !('IntersectionObserver' in w)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      els.forEach(function (e) { io.observe(e); });
    }

    /* ---------- contadores ---------- */
    if (fx.counters && !C.edit && 'IntersectionObserver' in w) {
      var cio = new IntersectionObserver(function (en) {
        en.forEach(function (e) {
          if (!e.isIntersecting) return;
          cio.unobserve(e.target);
          var el = e.target, to = parseFloat(el.dataset.count) || 0, dec = +el.dataset.dec || 0, t0 = performance.now(), dur = 1900;
          (function step(t) {
            var k = clamp((t - t0) / dur, 0, 1), v = to * (1 - Math.pow(2, -10 * k));
            el.textContent = (k >= 1 ? to : v).toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
            if (k < 1) requestAnimationFrame(step);
          })(t0);
        });
      }, { threshold: 0.4 });
      $$('[data-count]').forEach(function (el) { el.textContent = '0'; cio.observe(el); });
    }

    /* ---------- menu ---------- */
    var nav = $('.nav'), lastY = 0;
    var burger = $('.burger');
    if (burger) burger.addEventListener('click', function () { B.classList.toggle('menu-open'); });
    $$('.mnav a').forEach(function (a) { a.addEventListener('click', function () { B.classList.remove('menu-open'); }); });
    // menu do celular aberto: Esc ou tocar no espaço vazio fecha (ninguém fica preso nele)
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && B.classList.contains('menu-open')) B.classList.remove('menu-open'); });
    $$('.mnav').forEach(function (m) { m.addEventListener('click', function (e) { if (e.target === m) B.classList.remove('menu-open'); }); });

    /* ---------- aplicativo do site: funciona sem internet e pode ser instalado ---------- */
    if (C.app && !C.edit) {
      if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) navigator.serviceWorker.register('sw.js').catch(function () {});
      var AP = C.app, ainst = null, abar = null, AKEY = 'forja-app-bar';
      var astand = (w.matchMedia && w.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
      var aios = /iphone|ipad|ipod/i.test(navigator.userAgent);
      var aoff = false;
      try { aoff = !!localStorage.getItem(AKEY); } catch (er) {}
      var aicon = $('link[rel=apple-touch-icon]') || $('link[rel=icon]');
      var ashow = function (msg, force) {
        if (astand || (aoff && !force)) return;
        if (!abar) {
          abar = d.createElement('div');
          abar.className = 'app-bar';
          abar.setAttribute('role', 'dialog');
          var aic = d.createElement('span'); aic.className = 'ab-ic'; if (aicon) aic.style.backgroundImage = 'url("' + aicon.href + '")';
          var atx = d.createElement('div'); atx.className = 'ab-t';
          var ab1 = d.createElement('b'); ab1.textContent = AP.t;
          var asm = d.createElement('small');
          atx.appendChild(ab1); atx.appendChild(asm);
          var ago = d.createElement('button'); ago.type = 'button'; ago.className = 'ab-go'; ago.textContent = AP.go;
          var ax = d.createElement('button'); ax.type = 'button'; ax.className = 'ab-x'; ax.setAttribute('aria-label', AP.x || 'x'); ax.textContent = '×';
          ago.addEventListener('click', function () { if (ainst) { ainst.prompt(); ainst = null; ahide(); } });
          ax.addEventListener('click', function () { try { localStorage.setItem(AKEY, '1'); } catch (er) {} ahide(); });
          abar.appendChild(aic); abar.appendChild(atx); abar.appendChild(ago); abar.appendChild(ax);
          B.appendChild(abar);
        }
        $('small', abar).textContent = msg || '';
        $('.ab-go', abar).style.display = ainst ? '' : 'none';
        requestAnimationFrame(function () { abar.classList.add('on'); });
      };
      var ahide = function () { if (abar) abar.classList.remove('on'); };
      w.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ainst = e; setTimeout(function () { ashow(''); }, 3000); });
      w.addEventListener('appinstalled', function () { ainst = null; ahide(); });
      if (aios && !astand) setTimeout(function () { ashow(AP.ios); }, 5000);
      // sem internet: avisa (o app continua abrindo com o que ficou guardado)
      var anet = null;
      var anetSet = function () {
        var off = navigator.onLine === false;
        if (off && !anet) { anet = d.createElement('div'); anet.className = 'net-off'; anet.setAttribute('role', 'status'); anet.textContent = AP.off || 'Offline'; B.appendChild(anet); }
        if (anet) anet.classList.toggle('on', off);
      };
      w.addEventListener('online', anetSet);
      w.addEventListener('offline', anetSet);
      anetSet();
      $$('[data-install]').forEach(function (b) {
        if (astand) { b.style.display = 'none'; return; }
        b.addEventListener('click', function () {
          if (ainst) { ainst.prompt(); ainst = null; ahide(); return; }
          ashow(aios ? AP.ios : AP.other, true);
        });
      });
    }

    /* ---------- barra de app: marca a aba da parte que está na tela ---------- */
    var tabs = $$('.app-tabs [data-tab-link]');
    if (tabs.length) {
      var tabSecs = tabs.map(function (a) { var h = a.getAttribute('href'); return h && h.charAt(0) === '#' ? (h === '#top' ? d.getElementById('top') || B : d.getElementById(h.slice(1))) : null; });
      var tabOn = function () {
        var k = 0, y = vh * 0.4;
        tabSecs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= y) k = i; });
        tabs.forEach(function (a, i) { a.classList.toggle('on', i === k); });
      };
      w.addEventListener('scroll', tabOn, { passive: true });
      tabOn();
    }

    /* ---------- rolagem suave com inércia (estilo Lenis, sem biblioteca) ---------- */
    var smoothTo = null, de = d.documentElement;
    if (fx.smooth && fine && !reduce && !C.edit) {
      var sCur = w.scrollY, sTgt = w.scrollY, sRun = false, sLast = 0, tpUntil = 0, inT = null, inAt = 0, inR = false;
      de.style.scrollBehavior = 'auto';
      var maxY = function () { return Math.max(0, de.scrollHeight - vh); };
      var sStep = function (t) {
        if (!sRun) return;
        var dt = sLast ? Math.min(50, t - sLast) : 16; sLast = t;
        sCur += (sTgt - sCur) * (1 - Math.exp(-dt / 80));
        if (Math.abs(sTgt - sCur) < 0.5) { sCur = sTgt; sRun = false; }
        w.scrollTo(0, sCur);
        if (sRun) requestAnimationFrame(sStep);
      };
      var sGo = function () { if (!sRun) { sRun = true; sLast = 0; requestAnimationFrame(sStep); } };
      // teclado, barra de rolagem ou toque: a página obedece na hora (a inércia para)
      var sStop = function () { if (sRun) { sRun = false; sCur = sTgt = w.scrollY; } };
      w.addEventListener('keydown', sStop);
      w.addEventListener('pointerdown', sStop, { passive: true });
      w.addEventListener('wheel', function (e) {
        if (e.ctrlKey || e.defaultPrevented || B.classList.contains('menu-open')) return;
        // touchpad (passos pequenos/quebrados ou de lado): o sistema já rola liso; inércia em cima disso pesa
        var now = performance.now();
        if (e.deltaMode === 0 && (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.deltaY % 1 !== 0 || Math.abs(e.deltaY) < 8)) tpUntil = now + 450;
        if (now < tpUntil) return sStop();
        // caixas com rolagem própria (chat, listas) rolam normalmente (guardado por um instante: menos trabalho por giro)
        if (e.target !== inT || now - inAt > 800) {
          inT = e.target; inAt = now; inR = false;
          for (var el = e.target; el && el !== B && el.nodeType === 1; el = el.parentElement) {
            var oy = getComputedStyle(el).overflowY;
            if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) { inR = true; break; }
          }
        }
        if (inR) return;
        e.preventDefault();
        if (!sRun) sCur = sTgt = w.scrollY;
        sTgt = clamp(sTgt + e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? vh : 1), 0, maxY());
        sGo();
      }, { passive: false });
      w.addEventListener('scroll', function () { if (!sRun) sCur = sTgt = w.scrollY; }, { passive: true });
      smoothTo = function (y) { if (!sRun) sCur = w.scrollY; sTgt = clamp(y, 0, maxY()); sGo(); };
    }

    /* ---------- links do menu: cortina de cinema entre seções ---------- */
    var curtain = null;
    if (fx.transitions && !reduce && !C.edit) {
      curtain = d.createElement('div');
      curtain.className = 'fx-curtain';
      var ct = d.createElement('span');
      ct.textContent = C.name || '';
      curtain.appendChild(ct);
      B.appendChild(curtain);
    }
    if (curtain || smoothTo) {
      d.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href^="#"]');
        if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
        var id = decodeURIComponent(a.getAttribute('href').slice(1));
        var t = id && id !== 'top' ? d.getElementById(id) : null;
        if (id && id !== 'top' && !t) return;
        var y = t ? t.getBoundingClientRect().top + w.scrollY : 0;
        e.preventDefault();
        B.classList.remove('menu-open');
        if (curtain && !curtain.busy) {
          curtain.busy = true;
          curtain.classList.add('in');
          setTimeout(function () {
            var old = de.style.scrollBehavior;
            de.style.scrollBehavior = 'auto';
            w.scrollTo(0, y);
            de.style.scrollBehavior = old;
            curtain.classList.add('out');
            setTimeout(function () {
              curtain.style.transition = 'none';
              curtain.classList.remove('in', 'out');
              void curtain.offsetWidth;
              curtain.style.transition = '';
              curtain.busy = false;
            }, 560);
          }, 500);
        } else if (smoothTo) smoothTo(y);
        else w.scrollTo(0, y);
      });
    }

    /* ---------- imagens que se revelam (cortina) ---------- */
    if (fx.imgReveal && !reduce && !C.edit && 'IntersectionObserver' in w) {
      var rvs = $$('.media').filter(function (m) { return !m.closest('.hero,.film,[data-sfilm],.bd,.pg-l,.story,.cta,header,footer,[data-g3d],.chatw,.pd-orb'); });
      if (rvs.length) {
        B.classList.add('fx-imgrev');
        var rio = new IntersectionObserver(function (en) {
          en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('rv-in'); rio.unobserve(e.target); } });
        }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
        rvs.forEach(function (m) { m.classList.add('rv'); rio.observe(m); });
      }
    }

    /* ---------- tela de abertura ---------- */
    var pre = $('.pre'), seen = false;
    try { seen = sessionStorage.getItem('fx-pre') === '1'; sessionStorage.setItem('fx-pre', '1'); } catch (e) {}
    if (pre && !reduce && !seen) {
      var n = $('[data-pre-n]'), bar = $('[data-pre-bar]'), t0 = performance.now(), dur = 850, preEnd = false;
      var SKIP = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
      B.style.overflow = 'hidden';
      var preDone = function () {
        if (preEnd) return;
        preEnd = true;
        SKIP.forEach(function (ev) { w.removeEventListener(ev, preDone); });
        pre.classList.add('done'); B.style.overflow = ''; wake(); startReveal(); setTimeout(function () { pre.remove(); }, 1000);
      };
      // um toque, a roda do mouse ou uma tecla pulam a abertura: ninguém fica esperando
      SKIP.forEach(function (ev) { w.addEventListener(ev, preDone, { passive: true }); });
      (function tick(t) {
        if (preEnd) return;
        var k = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3);
        n.textContent = Math.round(e * 100);
        bar.style.transform = 'scaleX(' + e + ')';
        if (k < 1) return requestAnimationFrame(tick);
        setTimeout(preDone, 120);
      })(t0);
    } else {
      if (pre) pre.remove();
      startReveal();
    }

    /* ---------- seletor interativo ---------- */
    $$('[data-selector]').forEach(function (sec) {
      var bgs = $$('[data-opt-bg]', sec), infos = $$('[data-opt]', sec), dots = $$('[data-opt-dot]', sec), val = $('[data-sel-val]', sec), cta = $('[data-sel-cta]', sec), i = 0;
      var labels = dots.map(function (b) { return b.textContent; });
      function go(k) {
        i = (k + infos.length) % infos.length;
        bgs.forEach(function (b, j) { b.classList.toggle('on', j === i); });
        infos.forEach(function (b, j) { b.classList.toggle('on', j === i); });
        dots.forEach(function (b, j) { b.classList.toggle('on', j === i); });
        if (val) val.textContent = labels[i] || '';
        if (cta && /wa\.me/.test(cta.href)) { var u = cta.href.split('?')[0], h3 = $('.h3', infos[i]); cta.href = u + '?text=' + encodeURIComponent('Olá! Tenho interesse em: ' + (h3 ? h3.textContent : labels[i])); }
      }
      $$('[data-sel]', sec).forEach(function (b) { b.addEventListener('click', function () { go(i + (+b.dataset.sel)); }); });
      dots.forEach(function (b, j) { b.addEventListener('click', function () { go(j); }); });
      if (infos.length) go(0);
    });

    /* ---------- galeria 3D ---------- */
    var g3 = $$('[data-g3d]').map(function (st) {
      var ring = $('[data-g3d-ring]', st), items = $$('.gal-item', ring);
      var o = { st: st, ring: ring, items: items, a: 0, v: 0, drag: false, R: 400 };
      var last = 0;
      st.addEventListener('pointerdown', function (e) { if (C.edit && e.target.closest('[data-e],[data-ei]')) return; o.drag = true; last = e.clientX; st.setPointerCapture && st.setPointerCapture(e.pointerId); });
      st.addEventListener('pointermove', function (e) { if (!o.drag) return; wake(1); var dx = e.clientX - last; last = e.clientX; o.a += dx * 0.25; o.v = dx * 0.25; });
      var end = function () { o.drag = false; };
      st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end); st.addEventListener('pointerleave', end);
      return o;
    });
    function layout3d() {
      g3.forEach(function (o) {
        var n = o.items.length; if (!n) return;
        var iw = o.items[0].offsetWidth || 300;
        o.R = Math.round((iw / 2) / Math.tan(Math.PI / n) * 1.12);
        o.items.forEach(function (it, i) { it.style.transform = 'rotateY(' + (i * 360 / n) + 'deg) translateZ(' + o.R + 'px)'; });
      });
    }
    layout3d();

    /* ---------- cursor, botões magnéticos, cartões 3D ---------- */
    var cur = $('.cur'), ring = $('.cur-r'), mx = vw / 2, my = vh / 2, rx = mx, ry = my;
    if (cur && fine && !C.edit) {
      w.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; wake(1); cur.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0) translate(-50%,-50%)'; });
      d.addEventListener('mouseover', function (e) { ring.classList.toggle('big', !!e.target.closest('a,button,[data-tilt],.gal-item,summary,[data-g3d]')); });
    } else { if (cur) cur.remove(); if (ring) ring.remove(); ring = null; B.classList.remove('has-cursor'); }
    if (fx.magnetic && fine) $$('[data-mag]').forEach(function (b) {
      b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.22 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.35 + 'px)'; });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
    if (fx.tilt && fine) $$('[data-tilt]').forEach(function (c) {
      c.addEventListener('mousemove', function (e) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.transform = 'perspective(900px) rotateX(' + (-y * 8) + 'deg) rotateY(' + (x * 10) + 'deg) translateZ(0)'; });
      c.addEventListener('mouseleave', function () { c.style.transform = ''; });
    });

    /* ---------- fibras de luz (canvas) ---------- */
    var fib = $$('canvas.fibers').map(function (cv) {
      var ctx = cv.getContext('2d'), cs = getComputedStyle(B);
      var acc = cs.getPropertyValue('--accent').trim() || '#ff7a1a', txt = cs.getPropertyValue('--text').trim() || '#ffffff';
      var host = cv.parentElement, dark = host.classList.contains('hero') && !host.classList.contains('hero-split') && !host.classList.contains('hero-center');
      var N = vw < 700 ? 46 : 90, lines = [];
      for (var i = 0; i < N; i++) lines.push({ p: Math.random() * 6.28, s: 0.25 + Math.random() * 0.6, a: (i / N - 0.5) * 1.9, len: 0.45 + Math.random() * 0.55, wd: 0.4 + Math.random() * 1.3 });
      var o = { cv: cv, ctx: ctx, lines: lines, acc: acc, txt: dark ? '#ffffff' : txt, host: host, mx: 0.5, my: 0.5, on: true };
      host.addEventListener('mousemove', function (e) { var r = host.getBoundingClientRect(); o.mx = (e.clientX - r.left) / r.width; o.my = (e.clientY - r.top) / r.height; });
      return o;
    });
    function drawFib(o, t) {
      var cv = o.cv, ctx = o.ctx, dpr = Math.min(w.devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
      if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      var fx0 = W * (0.72 + (o.mx - 0.5) * 0.08), fy0 = H * (0.42 + (o.my - 0.5) * 0.08);
      o.lines.forEach(function (l, i) {
        var tt = t * 0.00035 * l.s + l.p;
        var ang = Math.PI + l.a + Math.sin(tt) * 0.12;
        var L = Math.max(W, H) * l.len;
        var ex = fx0 + Math.cos(ang) * L, ey = fy0 + Math.sin(ang) * L * 0.75;
        var c1x = fx0 + Math.cos(ang + 0.5 * Math.sin(tt * 1.3)) * L * 0.35, c1y = fy0 + Math.sin(ang + 0.6 * Math.cos(tt)) * L * 0.45;
        var c2x = fx0 + Math.cos(ang - 0.4 * Math.cos(tt * 0.8)) * L * 0.7, c2y = fy0 + Math.sin(ang - 0.5 * Math.sin(tt * 1.1)) * L * 0.6;
        var g = ctx.createLinearGradient(fx0, fy0, ex, ey);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.55, o.txt + '33'); g.addColorStop(1, o.acc);
        ctx.strokeStyle = g; ctx.lineWidth = l.wd; ctx.globalAlpha = 0.55;
        ctx.beginPath(); ctx.moveTo(fx0, fy0); ctx.bezierCurveTo(c1x, c1y, c2x, c2y, ex, ey); ctx.stroke();
        var pulse = 0.5 + 0.5 * Math.sin(tt * 3 + i);
        ctx.globalAlpha = 0.35 + pulse * 0.65; ctx.fillStyle = o.acc;
        ctx.shadowColor = o.acc; ctx.shadowBlur = 12 * pulse;
        ctx.beginPath(); ctx.arc(ex, ey, 1.2 + l.wd, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
      });
      ctx.globalAlpha = 1;
    }

    /* ---------- laço de animação ligado ao scroll ---------- */
    var hz = $$('[data-hzoom]'), hx = $$('[data-hx]'), px = $$('[data-px]'), pxin = $$('[data-pxin]'), hf = $$('[data-hfade]'), fm = $$('.hero-film .film-media');
    var stories = $$('[data-story]').map(function (s) { return { el: s, zoom: s.hasAttribute('data-zoom'), imgs: $$('[data-scene]', s), txt: $$('[data-scene-t]', s), bars: $$('.story-prog b', s), n: $('[data-story-n]', s), p: 0 }; });
    // linha do tempo: cada imagem ocupa um trecho; a próxima entra com fusão, zoom e desfoque
    function xfade(layers, P) {
      var ci = layers.length - 1;
      for (var i = 0; i < layers.length; i++) if (P >= layers[i].start && P < layers[i].end) { ci = i; break; }
      var cur = layers[ci], local = cur ? clamp((P - cur.start) / Math.max(0.0001, cur.end - cur.start), 0, 1) : 0;
      var f = clamp((local - 0.55) / 0.45, 0, 1);
      layers.forEach(function (L, i) {
        var op = i === ci ? 1 : i === ci + 1 ? f : 0, sc = 1, bl = 0;
        if (i === ci) sc = 1.04 + 0.12 * local;
        else if (i === ci + 1) { sc = 1.1 - 0.06 * f; bl = (1 - f) * 7; }
        if (L.op !== op) { L.el.style.opacity = op; L.op = op; }
        if (!reduce && op > 0) L.el.style.transform = 'scale(' + sc.toFixed(4) + ')';
        if (!reduce) L.el.style.filter = bl > 0.05 ? 'blur(' + bl.toFixed(1) + 'px)' : '';
      });
      return ci;
    }
    var pagesS = $$('[data-pages]').map(function (s) {
      var layers = $$('.pg-l', s).map(function (l) {
        var pg = +l.dataset.pg, k = +l.dataset.k, kn = +l.dataset.kn || 1;
        return { el: l, start: pg + k / kn, end: pg + (k + 1) / kn };
      });
      var o = { el: s, layers: layers, txt: $$('[data-pt]', s), dots: $$('[data-pdot]', s), bar: $('[data-pg-bar]', s), n: $$('[data-pt]', s).length || 1, p: 0 };
      o.dots.forEach(function (b, i) {
        b.addEventListener('click', function () {
          var total = s.offsetHeight - vh, top = s.getBoundingClientRect().top + w.scrollY;
          w.scrollTo({ top: top + total * ((i + 0.3) / o.n), behavior: 'smooth' });
        });
      });
      return o;
    });
    var bdEl = $('.backdrop');
    var bdLayers = bdEl ? $$('.bd-l', bdEl).map(function (l, i) { return { el: l, start: i, end: i + 1 }; }) : [];
    var bdP = 0;
    var bdVideo = !!(bdEl && bdEl.dataset.mode === 'video');
    // modo vídeo: as imagens passam sozinhas, em loop, mesmo sem rolar
    if (bdVideo && bdLayers.length > 1 && !reduce) {
      var bi = 0;
      setInterval(function () {
        if (d.hidden) return;
        var prev = bi;
        bi = (bi + 1) % bdLayers.length;
        var nx = bdLayers[bi].el, img = nx.querySelector('img');
        if (img) { img.style.animation = 'none'; void img.offsetWidth; img.style.animation = ''; }
        nx.style.zIndex = 2; bdLayers[prev].el.style.zIndex = 1;
        nx.style.opacity = 1;
        setTimeout(function () { if (bi !== prev) bdLayers[prev].el.style.opacity = 0; }, 1900);
      }, 6500);
    }
    // partículas de poeira/luz por cima dos fundos
    var dusts = $$('canvas.dust').map(function (cv) {
      var cs = getComputedStyle(B), acc = cs.getPropertyValue('--accent').trim() || '#ffffff';
      var N = vw < 700 ? 40 : 80, pts = [];
      for (var i = 0; i < N; i++) pts.push({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 2.2, s: 0.15 + Math.random() * 0.6, a: 0.2 + Math.random() * 0.6, ph: Math.random() * 6.28, c: Math.random() < 0.35 ? acc : '#ffffff' });
      return { cv: cv, ctx: cv.getContext('2d'), pts: pts, host: cv.parentElement };
    });
    function drawDust(o, t, vel) {
      var cv = o.cv, ctx = o.ctx, dpr = Math.min(w.devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight;
      if (!W || !H) return;
      if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      o.pts.forEach(function (p) {
        p.y -= (p.s * 0.0006 + Math.abs(vel) * 0.00004) * (reduce ? 0 : 1) * 16;
        if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
        var x = (p.x + Math.sin(t * 0.0004 + p.ph) * 0.015) * W, y = p.y * H;
        var tw = 0.6 + 0.4 * Math.sin(t * 0.002 + p.ph);
        ctx.globalAlpha = p.a * tw; ctx.fillStyle = p.c; ctx.shadowColor = p.c; ctx.shadowBlur = 8 * p.r;
        ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.283); ctx.fill();
      });
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    }
    var scrubs = $$('[data-scrub]').map(function (s) {
      var v = $('video', s), o = { el: s, v: v, img: $('.media img', s), caps: $$('[data-cap]', s), bar: $('[data-scrub-bar]', s), num: $('[data-scrub-n]', s), p: 0, dur: 0 };
      if (v) {
        var md = function () { o.dur = v.duration || 0; wake(); };
        v.addEventListener('loadedmetadata', md); if (v.readyState >= 1) md();
        // iPhone só deixa avançar o vídeo depois de um toque
        var unlock = function () { var pr = v.play(); if (pr && pr.then) pr.then(function () { v.pause(); }).catch(function () {}); else v.pause(); w.removeEventListener('touchstart', unlock); };
        w.addEventListener('touchstart', unlock, { passive: true });
      }
      return o;
    });

    /* ---------- scroll film: o vídeo anda quadro a quadro com o scroll ---------- */
    var sfilms = $$('[data-sfilm]').map(function (el) {
      var o = { el: el, frame: $('.sf-frame', el), cv: $('.sf-cv', el), bg: $('.sf-bg', el), caps: $$('[data-sfcap]', el), bar: $('[data-sfbar]', el), imgs: [], n: 0, p: 0, last: -1, k: 0, v: $('.sf-frame > .media video', el), stills: $$('.sf-still', el), dur: 0 };
      o.ctx = o.cv.getContext('2d');
      o.bctx = o.bg ? o.bg.getContext('2d') : null;
      var use = function (list) {
        o.n = list.length;
        o.imgs = list.map(function (b, i) {
          var im = new Image();
          im.decoding = 'async';
          im.onload = function () { im._ok = 1; o.last = -1; wake(); };
          im.src = typeof b === 'string' ? b : URL.createObjectURL(b);
          return im;
        });
        el.classList.add('has-seq');
      };
      var parse = function (u8) {
        if (u8[0] !== 70 || u8[1] !== 83 || u8[2] !== 81) return;
        var len = u8[4] | (u8[5] << 8) | (u8[6] << 16) | (u8[7] << 24);
        var hd = JSON.parse(new TextDecoder().decode(u8.subarray(8, 8 + len))), off = 8 + len, out = [];
        hd.sizes.forEach(function (sz) { out.push(new Blob([u8.subarray(off, off + sz)], { type: hd.type })); off += sz; });
        use(out);
      };
      try {
        if (el.dataset.frames) use(JSON.parse(el.dataset.frames));
        else if (el.dataset.seqId) {
          var sc = d.getElementById('media-' + el.dataset.seqId);
          if (sc) { var bin = atob(sc.textContent.trim()), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); parse(u8); }
        } else if (el.dataset.seqSrc) fetch(el.dataset.seqSrc).then(function (r) { return r.arrayBuffer(); }).then(function (b) { parse(new Uint8Array(b)); }).catch(function () {});
      } catch (e) {}
      if (o.v) {
        var md = function () { o.dur = o.v.duration || 0; wake(); };
        o.v.addEventListener('loadedmetadata', md); if (o.v.readyState >= 1) md();
        var unlock = function () { var pr = o.v.play(); if (pr && pr.then) pr.then(function () { o.v.pause(); }).catch(function () {}); else o.v.pause(); w.removeEventListener('touchstart', unlock); };
        w.addEventListener('touchstart', unlock, { passive: true });
      }
      return o;
    });
    var sfCover = function (ctx, im, W, H) { var iw = im.naturalWidth, ih = im.naturalHeight; if (!iw) return; var s = Math.max(W / iw, H / ih), dw = iw * s, dh = ih * s; ctx.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh); };
    var sfDraw = function (o, f) {
      var dpr = Math.min(2, w.devicePixelRatio || 1), W = Math.round(o.frame.offsetWidth * dpr), H = Math.round(o.frame.offsetHeight * dpr);
      if (o.cv.width !== W || o.cv.height !== H) { o.cv.width = W; o.cv.height = H; o.last = -1; }
      var t = Math.round(f * (o.n - 1));
      if (t === o.last) return;
      var im = null;
      for (var k = 0; k < o.n && !im; k++) { var a = o.imgs[t - k], b = o.imgs[t + k]; if (a && a._ok) im = a; else if (b && b._ok) im = b; }
      if (!im) return;
      o.last = im === o.imgs[t] ? t : -1;
      sfCover(o.ctx, im, W, H);
      if (!o.drawn) { o.drawn = 1; o.frame.classList.add('drawn'); }
      if (o.bctx && o.k > 0) { if (o.bg.width !== 192) { o.bg.width = 192; o.bg.height = 108; } sfCover(o.bctx, im, 192, 108); }
    };
    var hg = $$('[data-hgal]').map(function (s) { return { el: s, tr: $('[data-hgal-track]', s), x: 0 }; });
    var mq = $$('[data-mq]').map(function (m) { return { el: m, x: 0, third: 0, off: false }; });
    if ('IntersectionObserver' in w && mq.length) {
      var mqo = new IntersectionObserver(function (en) { en.forEach(function (e) { mq.forEach(function (m) { if (m.el === e.target) m.off = !e.isIntersecting; }); }); }, { rootMargin: '100px 0px' });
      mq.forEach(function (m) { mqo.observe(m.el); });
    }
    var spins = $$('[data-spin] .hud');
    var tones = $$('[data-bg]'), baseBg = getComputedStyle(B).getPropertyValue('--bg').trim(), curBg = '';
    var sy = w.scrollY, prevY = sy, prevT = performance.now();

    function frame(t) {
      var y = w.scrollY, dt = Math.min(64, t - prevT); prevT = t;
      var vel = y - prevY; prevY = y;
      sy = reduce ? y : lerp(sy, y, 0.14);
      still = vel ? 0 : still + 1;
      var busy = still < 90, live = false;

      if (nav) {
        nav.classList.toggle('scrolled', y > 40);
        if (!B.classList.contains('menu-open') && !C.edit) nav.classList.toggle('hide', y > 500 && y > lastY + 2 ? true : y < lastY - 2 ? false : nav.classList.contains('hide'));
        lastY = y;
      }
      if (!reduce && busy) {
        hz.forEach(function (el) {
          var k = clamp(sy / vh, 0, 1.2);
          if (el.classList.contains('hc-img')) el.style.transform = 'scale(' + (1 + k * 0.32) + ') translateY(' + (k * 6) + '%)';
          else el.style.transform = 'scale(' + (1.04 + k * 0.22) + ') translateY(' + (k * 7) + '%)';
        });
        hx.forEach(function (el) { el.style.transform = 'translateX(' + (+el.dataset.hx * clamp(sy / vh, 0, 1.2) * 22) + 'vw)'; });
        if (sy < vh * 1.3) {
          var kf = clamp(sy / vh, 0, 1);
          hf.forEach(function (el) { el.style.opacity = String(1 - kf * 1.5); el.style.transform = 'translateY(' + (-kf * 70) + 'px)'; });
          fm.forEach(function (el) { el.style.transform = 'scale(' + (1 + kf * 0.14) + ') translateY(' + (kf * 12) + '%)'; });
        }
        px.forEach(function (el) {
          var r = el.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
          el.style.transform = 'translateY(' + ((r.top + r.height / 2 - vh / 2) * -(+el.dataset.px)) + 'px)';
        });
        pxin.forEach(function (el) {
          var r = el.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
          var img = el.querySelector('img'); if (!img) return;
          var k = clamp((vh - r.top) / (vh + r.height), 0, 1) - 0.5;
          img.style.transform = 'translateY(' + (k * (+el.dataset.pxin) * 100) + '%) scale(1.12)';
        });
      }
      if (busy) stories.forEach(function (s) {
        var r = s.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
        var n = s.imgs.length || 1, total = s.el.offsetHeight - vh, raw = clamp(-r.top / Math.max(1, total), 0, 1) * n;
        s.p = reduce ? raw : lerp(s.p, raw, 0.16);
        var p = s.p;
        s.imgs.forEach(function (im, i) {
          var op = i === 0 ? 1 : clamp((p - i + 0.35) / 0.35, 0, 1);
          var sc = s.zoom
            ? (1.18 - 0.18 * op) * (1 + 0.5 * Math.pow(clamp(p - i, 0, 1.2), 1.6))
            : 1 + 0.16 * clamp(p - i + 0.35, 0, 1.35) / 1.35;
          im.style.opacity = op; im.style.transform = reduce ? '' : 'scale(' + sc + ')';
        });
        s.txt.forEach(function (tx, i) {
          var l = p - i, op;
          if (l < 0.3) op = i === 0 ? 1 : clamp((l + 0.2) / 0.5, 0, 1);
          else if (l > 0.78) op = i === n - 1 ? 1 : clamp(1 - (l - 0.78) / 0.22, 0, 1);
          else op = 1;
          tx.style.opacity = op; tx.style.transform = 'translateY(' + ((1 - op) * (l < 0.5 ? 40 : -30)) + 'px)';
        });
        s.bars.forEach(function (b, i) { b.style.transform = 'scaleY(' + clamp(p - i, 0, 1) + ')'; });
        if (s.n) s.n.textContent = ('0' + Math.min(n, Math.floor(p) + 1)).slice(-2);
      });
      if (busy) pagesS.forEach(function (o) {
        var r = o.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
        var total = o.el.offsetHeight - vh, raw = clamp(-r.top / Math.max(1, total), 0, 1) * o.n * 0.9999;
        o.p = reduce ? raw : lerp(o.p, raw, 0.14);
        var P = o.p;
        xfade(o.layers, P);
        var pi = Math.min(o.n - 1, Math.floor(P)), tp = P - pi;
        o.txt.forEach(function (tx, i) {
          var op = 0;
          if (i === pi) {
            op = 1;
            if (tp < 0.18 && i > 0) op = clamp(tp / 0.18, 0, 1);
            if (tp > 0.86 && i < o.n - 1) op = clamp(1 - (tp - 0.86) / 0.14, 0, 1);
          }
          tx.style.opacity = op; tx.style.transform = 'translateY(' + ((1 - op) * (tp < 0.5 ? 30 : -30)) + 'px)';
        });
        o.dots.forEach(function (b, i) { b.classList.toggle('on', i === pi); });
        if (o.bar) o.bar.style.transform = 'scaleX(' + (P / o.n) + ')';
      });
      if (!busy) {} else if (bdVideo && bdEl && !reduce) {
        var dhv = Math.max(1, d.documentElement.scrollHeight - vh);
        bdEl.style.transform = 'translateY(' + (-(y / dhv) * 2.5).toFixed(3) + '%)';
      } else if (bdLayers.length) {
        var dh = d.documentElement.scrollHeight - vh, rawB = clamp(y / Math.max(1, dh), 0, 1) * bdLayers.length * 0.9999;
        bdP = reduce ? rawB : lerp(bdP, rawB, 0.1);
        xfade(bdLayers, bdP);
      }
      dusts.forEach(function (o) {
        var r = o.host.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh) { drawDust(o, t, vel); live = true; }
      });
      if (busy) sfilms.forEach(function (o) {
        var r = o.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
        var total = o.el.offsetHeight - vh, raw = clamp(-r.top / Math.max(1, total), 0, 1);
        o.p = reduce ? raw : lerp(o.p, raw, 0.12);
        var end = 0.84, fp = clamp(o.p / end, 0, 1);
        if (o.n) sfDraw(o, fp);
        else if (o.v && o.dur) { var tt = fp * Math.max(0, o.dur - 0.05); if (Math.abs(o.v.currentTime - tt) > 0.03 && !o.v.seeking) { try { o.v.currentTime = tt; } catch (e) {} } }
        else if (o.stills.length) {
          var m = o.stills.length, x = fp * (m - 1);
          o.stills.forEach(function (st, i) { var op = clamp(1 - Math.abs(x - i), 0, 1); st.style.opacity = op; if (!reduce) st.style.transform = 'scale(' + (1.04 + fp * 0.2 - Math.abs(x - i) * 0.04).toFixed(4) + ')'; });
        }
        // no fim, o vídeo encolhe para um quadro com o fundo desfocado
        var k = clamp((o.p - end) / (1 - end), 0, 1);
        if (k !== o.k || k > 0) {
          o.k = k;
          o.frame.style.transform = k ? 'scale(' + (1 - 0.22 * k).toFixed(4) + ')' : '';
          o.frame.style.borderRadius = (k * 28).toFixed(1) + 'px';
          o.frame.style.boxShadow = k ? '0 40px 120px -30px rgba(0,0,0,' + (0.7 * k).toFixed(2) + ')' : '';
          if (o.bg) o.bg.style.opacity = k;
          if (o.n && k) { o.last = -1; sfDraw(o, fp); }
        }
        var n = o.caps.length;
        o.caps.forEach(function (cp, i) {
          var a = (i / n) * end, b = ((i + 1) / n) * end, mid = (a + b) / 2, half = Math.max(0.001, (b - a) / 2), dist = Math.abs(o.p - mid) / half, op;
          if (i === 0 && o.p <= mid) op = 1;
          else if (i === n - 1 && o.p >= mid) op = clamp(1 - k * 1.6, 0, 1);
          else op = clamp(1.7 - dist * 1.7, 0, 1);
          cp.style.opacity = op.toFixed(3);
          cp.style.transform = 'translateY(' + ((o.p < mid ? 1 : -1) * (1 - op) * 46).toFixed(1) + 'px)';
          cp.style.filter = op < 0.99 ? 'blur(' + ((1 - op) * 10).toFixed(1) + 'px)' : '';
          cp.style.pointerEvents = op > 0.5 ? 'auto' : 'none';
        });
        if (o.bar) o.bar.style.transform = 'scaleX(' + o.p.toFixed(4) + ')';
        if (!o.hint) o.hint = $('.sf-hint', o.el) || 1;
        if (o.hint !== 1) o.hint.style.opacity = clamp(1 - o.p * 12, 0, 1).toFixed(2);
      });
      if (busy) scrubs.forEach(function (o) {
        var r = o.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
        var total = o.el.offsetHeight - vh, raw = clamp(-r.top / Math.max(1, total), 0, 1);
        o.p = reduce ? raw : lerp(o.p, raw, 0.12);
        var p = o.p, n = o.caps.length || 1;
        if (o.v && o.dur) {
          var tt = p * Math.max(0, o.dur - 0.05);
          if (Math.abs(o.v.currentTime - tt) > 0.025 && !o.v.seeking) { try { o.v.currentTime = tt; } catch (e) {} }
        } else if (o.img && !reduce) o.img.style.transform = 'scale(' + (1.05 + p * 0.4) + ') rotate(' + (p * 3) + 'deg)';
        o.caps.forEach(function (cp, i) {
          var c0 = i / n, c1 = (i + 1) / n, op;
          if (p < c0) op = i === 0 ? 1 : clamp(1 - (c0 - p) * n * 3, 0, 1);
          else if (p > c1) op = i === n - 1 ? 1 : clamp(1 - (p - c1) * n * 3, 0, 1);
          else op = 1;
          cp.style.opacity = op; cp.style.transform = 'translateY(' + (1 - op) * (p < c0 ? 30 : -30) + 'px)';
        });
        if (o.bar) o.bar.style.transform = 'scaleX(' + p + ')';
        if (o.num) o.num.textContent = ('0' + Math.round(p * 100)).slice(-2) + '%';
      });
      if (busy) mans.forEach(function (m) {
        if (!m.words.length) return;
        var r = m.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
        var total = m.el.offsetHeight - vh, raw = clamp((-r.top + vh * 0.15) / Math.max(1, total), 0, 1);
        m.p = reduce ? raw : lerp(m.p, raw, 0.15);
        var lit = m.p * m.words.length * 1.15;
        m.words.forEach(function (wd, i) { wd.style.opacity = clamp(lit - i, 0.14, 1); });
      });
      if (vw > 600 && busy) hg.forEach(function (h) {
        var r = h.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
        var total = h.el.offsetHeight - vh, k = clamp(-r.top / Math.max(1, total), 0, 1);
        var max = Math.max(0, h.tr.scrollWidth - vw + 48);
        h.x = reduce ? k * max : lerp(h.x, k * max, 0.14);
        h.tr.style.transform = 'translate3d(' + (-h.x) + 'px,0,0)';
      });
      mq.forEach(function (m) {
        if (m.off) return;
        live = true;
        var third = m.third || (m.third = m.el.scrollWidth / 3 || 1);
        m.x += (reduce ? 0 : dt * 0.045) + Math.abs(vel) * 0.35;
        m.el.style.transform = 'translate3d(' + (-(m.x % third)) + 'px,0,0)';
      });
      g3.forEach(function (o) {
        var r = o.st.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
        live = true;
        if (!o.drag) { o.v *= 0.94; o.a += o.v + (reduce ? 0 : dt * 0.006) + vel * 0.05; }
        o.ring.style.transform = 'translateZ(' + (-o.R) + 'px) rotateY(' + o.a + 'deg)';
      });
      if (busy) spins.forEach(function (sv) { sv.style.transform = 'rotate(' + sy * 0.06 + 'deg)'; });
      if (tones.length && busy) {
        var mid = vh / 2, found = '';
        for (var i = 0; i < tones.length; i++) { var rr = tones[i].getBoundingClientRect(); if (rr.top < mid && rr.bottom > mid) { found = tones[i].dataset.bg; break; } }
        var want = found || baseBg;
        if (want !== curBg) { B.style.backgroundColor = want; curBg = want; }
      }
      if (ring && (Math.abs(rx - mx) > 0.2 || Math.abs(ry - my) > 0.2)) { rx = lerp(rx, mx, 0.18); ry = lerp(ry, my, 0.18); ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0) translate(-50%,-50%)'; live = true; }
      fib.forEach(function (o) {
        var r = o.host.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh) { drawFib(o, reduce ? 0 : t); live = true; }
      });
      // nada mexendo na tela: o laço dorme até a próxima rolagem/toque (zero gasto parado)
      if (busy || live) requestAnimationFrame(frame);
      else looping = false;
    }
    requestAnimationFrame(frame);

    /* ---------- capa "cinema": vários vídeos em sequência (como um filme) ---------- */
    $$('[data-film]').forEach(function (h) {
      var clips = $$('.film-clip', h), dots = $$('.film-dots i', h), i = 0, z = 1, timer = null, live = true;
      var vidOf = function (cl) { return cl && cl.querySelector('video'); };
      var play = function (v) { if (!v) return; try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} };
      if (clips.length < 2) { var v1 = vidOf(clips[0]); if (v1) { v1.loop = true; play(v1); } return; }
      clips.forEach(function (cl) { var v = vidOf(cl); if (v) { v.loop = false; v.removeAttribute('loop'); v.autoplay = false; } });
      function next() { show(i + 1); }
      function arm(cl) {
        clearTimeout(timer);
        var v = vidOf(cl);
        if (v) {
          var go = function () { var ms = isFinite(v.duration) && v.duration > 2 ? Math.min(9000, Math.max(3500, v.duration * 1000 - 1200)) : 7000; clearTimeout(timer); timer = setTimeout(next, ms); };
          if (v.readyState >= 1) go(); else { v.addEventListener('loadedmetadata', go, { once: true }); timer = setTimeout(next, 8000); }
        } else timer = setTimeout(next, 6500);
      }
      function show(n) {
        var prev = clips[i];
        i = (n + clips.length) % clips.length;
        var cur = clips[i];
        cur.style.zIndex = ++z;
        var v = vidOf(cur);
        if (v) { try { v.currentTime = 0; } catch (e) {} play(v); }
        else { cur.classList.remove('kb'); void cur.offsetWidth; cur.classList.add('kb'); }
        cur.classList.add('on');
        dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
        if (prev !== cur) setTimeout(function () { if (clips[i] !== prev) { prev.classList.remove('on'); var pv = vidOf(prev); if (pv) pv.pause(); } }, 1500);
        // deixa o próximo vídeo pronto
        var nx = vidOf(clips[(i + 1) % clips.length]); if (nx && nx.preload !== 'auto') nx.preload = 'auto';
        if (live) arm(cur);
      }
      if ('IntersectionObserver' in w) new IntersectionObserver(function (es) {
        es.forEach(function (e) { live = e.isIntersecting; var v = vidOf(clips[i]); if (live) { play(v); arm(clips[i]); } else { clearTimeout(timer); if (v) v.pause(); } });
      }).observe(h);
      show(0);
    });

    /* ---------- formulário -> WhatsApp ou e-mail ---------- */
    $$('[data-form]').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        if (C.edit) return;
        // robô preencheu o campo escondido: finge que enviou e não faz nada
        if (f.elements.website && f.elements.website.value) { var ok0 = $('.ok', f); if (ok0) ok0.style.display = 'block'; f.reset(); return; }
        var fd = new FormData(f), msg = (f.dataset.hello || 'Olá! Meu nome é ') + (fd.get('nome') || '') + '.\n' + (fd.get('msg') || '') + '\n' + (f.dataset.ct || 'Contato: ') + (fd.get('contato') || '');
        if (f.dataset.wa) { var wurl = f.dataset.wa + '?text=' + encodeURIComponent(msg); if (!w.open(wurl, '_blank')) location.href = wurl; }
        else if (f.dataset.mail) location.href = 'mailto:' + f.dataset.mail + '?subject=' + encodeURIComponent(f.dataset.subj || 'Contato pelo site') + '&body=' + encodeURIComponent(msg);
        var ok = $('.ok', f); if (ok) ok.style.display = 'block';
        f.reset();
      });
    });
  };

  /* Ponte de edição: roda só dentro da pré-visualização do editor */
  F.editBridge = function () {
    var d = document;
    var send = function (m) { m.forja = 1; try { window.parent.postMessage(m, '*'); } catch (e) {} };
    var names = {}, bar = d.createElement('div'), cur = null, selected = null;
    bar.className = 'e-bar'; bar.style.display = 'none';
    var ico = {
      up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m18 15-6-6-6 6"/></svg>',
      down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>',
      hide: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19M1 1l22 22"/></svg>',
      dup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
      del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
      edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/></svg>',
    };
    bar.innerHTML = '<b></b><button data-a="edit" title="Editar campos">' + ico.edit + '</button><button data-a="up" title="Subir">' + ico.up + '</button><button data-a="down" title="Descer">' + ico.down + '</button><button data-a="dup" title="Duplicar">' + ico.dup + '</button><button data-a="hide" title="Ocultar">' + ico.hide + '</button><button data-a="del" title="Excluir">' + ico.del + '</button>';
    d.body.appendChild(bar);
    bar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && cur) { e.stopPropagation(); e.preventDefault(); send({ type: 'sec', sid: cur.dataset.sid, action: b.dataset.a }); } }, true);
    function place() {
      if (!cur) return;
      var r = cur.getBoundingClientRect();
      if (r.bottom < 40 || r.top > window.innerHeight) { bar.style.display = 'none'; return; }
      bar.style.display = 'flex';
      bar.style.left = Math.max(8, r.left + 10) + 'px';
      bar.style.top = Math.max(44, r.top + 46) + 'px';
      bar.querySelector('b').textContent = names[cur.dataset.sid] || 'Seção';
    }
    d.addEventListener('mouseover', function (e) {
      if (bar.contains(e.target)) return;
      var s = e.target.closest('[data-sid]');
      if (s && s !== cur) { if (cur) cur.classList.remove('e-hover'); cur = s; cur.classList.add('e-hover'); place(); }
    });
    window.addEventListener('scroll', place, { passive: true });
    function startEdit(el) {
      if (el.isContentEditable) return;
      var orig = el.innerText, parts = el.dataset.e.split('|');
      el.contentEditable = 'true';
      el.focus();
      var single = !/^(P|BLOCKQUOTE)$/.test(el.tagName);
      var onInput = function () { send({ type: 'text', sid: parts[0], path: parts[1], value: el.innerText.replace(/ /g, ' ') }); };
      var onKey = function (e) {
        if (e.key === 'Enter' && single && !e.shiftKey) { e.preventDefault(); el.blur(); }
        if (e.key === 'Escape') { el.innerText = orig; onInput(); el.blur(); }
      };
      el.addEventListener('input', onInput);
      el.addEventListener('keydown', onKey);
      el.addEventListener('blur', function () { el.contentEditable = 'false'; el.removeEventListener('input', onInput); el.removeEventListener('keydown', onKey); send({ type: 'text-done', sid: parts[0], path: parts[1], value: el.innerText.replace(/ /g, ' ') }); }, { once: true });
      el.addEventListener('paste', function (e) { e.preventDefault(); var t = (e.clipboardData || window.clipboardData).getData('text'); d.execCommand('insertText', false, t); }, { once: false });
    }
    d.addEventListener('click', function (e) {
      if (bar.contains(e.target)) return;
      var a = e.target.closest('a'); if (a) e.preventDefault();
      var te = e.target.closest('[data-e]');
      if (te) { e.preventDefault(); startEdit(te); var s0 = te.closest('[data-sid]'); if (s0) send({ type: 'select', sid: s0.dataset.sid, quiet: true }); return; }
      var ei = e.target.closest('[data-ei]');
      if (ei) { e.preventDefault(); var p = ei.dataset.ei.split('|'); send({ type: 'image', sid: p[0], path: p[1] }); return; }
      var s = e.target.closest('[data-sid]'); if (s) send({ type: 'select', sid: s.dataset.sid });
    }, true);
    d.addEventListener('submit', function (e) { e.preventDefault(); }, true);
    window.addEventListener('message', function (e) {
      var m = e.data || {};
      if (!m.forja) return;
      if (m.type === 'names') names = m.map || {};
      if (m.type === 'scrollTo') { var el = d.querySelector('[data-sid="' + m.sid + '"]'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      if (m.type === 'highlight') { if (selected) selected.classList.remove('e-sel'); selected = d.querySelector('[data-sid="' + m.sid + '"]'); if (selected) selected.classList.add('e-sel'); }
    });
    send({ type: 'ready' });
  };
})();
