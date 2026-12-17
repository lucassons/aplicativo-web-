// Sites gerados lisos e livres: a abertura não prende, o motor dorme quando a página está parada,
// os trechos "parados na tela" (vídeo no scroll, páginas) são mais curtos no celular,
// a roda do mouse anda e para rápido, o touchpad rola nativo e a cortina do menu não demora.
const { chromium } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');
let falhas = 0;
const ok = (c, m) => { if (!c) falhas++; console.log((c ? '✓ ' : '✗ ') + m); };
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'forja-fluidez-'));
  const p0 = await b.newPage();
  p0.on('pageerror', (e) => errs.push(e.message));
  await p0.route(/^https?:\/\//, (r) => r.abort());
  await p0.goto('file://' + path.resolve(__dirname, '..', 'dist', 'forja.html'));
  await p0.waitForTimeout(500);
  const sites = await p0.evaluate(async () => {
    const out = {};
    for (const [k, niche, level] of [['basico', 'Barbearia', 'basico'], ['inter', 'Restaurante', 'intermediario'], ['perso', 'Construtora', 'personalizado']]) {
      const s = await F.gen.generate({ niche, level, name: 'Casa Teste', skipImages: true });
      out[k] = { html: F.render(s, { edit: false }), fx: s.effects };
    }
    return out;
  });
  await p0.close();
  const file = {};
  for (const k of Object.keys(sites)) { file[k] = path.join(dir, k + '.html'); fs.writeFileSync(file[k], sites[k].html); }
  ok(sites.perso.fx.preloader && sites.perso.fx.smooth && sites.perso.fx.transitions, 'o Personalizado tem abertura, rolagem suave e cortina (é onde dá para prender)');

  const open = async (k, vp, opts) => {
    const ctx = await b.newContext(Object.assign({ viewport: vp }, opts || {}));
    const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(k + ': ' + e.message));
    await p.route(/^https?:\/\//, (r) => r.abort());
    const cdp = await ctx.newCDPSession(p);
    return { ctx, p, cdp };
  };
  const free = (p) => p.evaluate(() => { const pre = document.querySelector('.pre'); return document.body.style.overflow !== 'hidden' && !(pre && !pre.classList.contains('done')); });

  /* 1) tela de abertura: curta, um toque pula, e só aparece na primeira visita */
  {
    const { ctx, p } = await open('perso', { width: 390, height: 844 }, { isMobile: true, hasTouch: true });
    const t0 = Date.now();
    await p.goto('file://' + file.perso);
    let t = 0;
    for (let i = 0; i < 60 && !t; i++) { if (await free(p)) t = Date.now() - t0; else await p.waitForTimeout(50); }
    ok(t > 0 && t < 1500, `abertura libera a rolagem em ${t} ms (antes: ~1,9 s presa)`);
    await p.reload();
    await p.waitForTimeout(150);
    ok(await p.evaluate(() => !document.querySelector('.pre') || document.querySelector('.pre').classList.contains('done')), 'na segunda visita (mesma sessão) a abertura não aparece de novo');
    await ctx.close();
    const c2 = await open('perso', { width: 1366, height: 800 });
    await c2.p.goto('file://' + file.perso);
    await c2.p.waitForTimeout(200);
    await c2.p.mouse.move(600, 400);
    await c2.p.mouse.wheel(0, 120);
    await c2.p.waitForTimeout(80);
    ok(await free(c2.p), 'girar a roda do mouse pula a abertura na hora');
    await c2.ctx.close();
  }

  /* 2) parado, o motor dorme (zero JavaScript por quadro); ao rolar, acorda */
  for (const k of ['basico', 'inter', 'perso']) {
    const { ctx, p, cdp } = await open(k, { width: 390, height: 844 }, { isMobile: true, hasTouch: true });
    await p.goto('file://' + file[k]);
    await p.waitForTimeout(3500);
    await cdp.send('Performance.enable');
    const g = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
    const m1 = await g();
    await p.waitForTimeout(2000);
    const m2 = await g();
    const js = Math.round((m2.ScriptDuration - m1.ScriptDuration) * 1000 / 2);
    ok(js <= 3, `${k}: parado, quase nenhum JavaScript rodando (${js} ms/s)`);
    if (k === 'inter') {
      // acordou? o menu ganha o fundo ao descer
      await cdp.send('Input.synthesizeScrollGesture', { x: 195, y: 600, yDistance: -900, speed: 3000, gestureSourceType: 'mouse' });
      await p.waitForTimeout(300);
      ok(await p.evaluate(() => { const n = document.querySelector('.nav'); return !n || n.classList.contains('scrolled'); }), 'depois de parado, ao rolar o motor acorda (menu muda ao descer)');
    }
    await ctx.close();
  }

  /* 3) trechos parados na tela mais curtos (celular ~62%, computador ~82%) */
  for (const [vp, k, lim] of [[{ width: 390, height: 844 }, 0.62, 'celular'], [{ width: 1366, height: 800 }, 0.82, 'computador']]) {
    const { ctx, p } = await open('perso', vp, vp.width < 500 ? { isMobile: true, hasTouch: true } : {});
    await p.goto('file://' + file.perso);
    await p.waitForTimeout(400);
    const hs = await p.evaluate(() => [...document.querySelectorAll('[data-sfilm],[data-pages],[data-manifesto],[data-scrub],[data-story]')].map((s) => [s.className.split(' ')[0], s.offsetHeight / innerHeight]));
    const orig = (cls) => { const m = new RegExp('class="' + cls + '[^"]*"[^>]*style="height:([\\d.]+)svh').exec(sites.perso.html); return m ? +m[1] / 100 : 0; };
    const bad = hs.filter(([c, h]) => orig(c) && h > Math.max(2, orig(c) * k) + 0.15);
    ok(hs.length && !bad.length, `${lim}: ${hs.map(([c, h]) => c + ' ' + h.toFixed(1) + ' telas (era ' + orig(c).toFixed(1) + ')').join(', ')}`);
    await ctx.close();
  }

  /* 4) roda do mouse: anda e para rápido; touchpad: rolagem nativa (sem inércia por cima) */
  {
    const { ctx, p } = await open('perso', { width: 1366, height: 800 });
    await p.goto('file://' + file.perso);
    await p.waitForTimeout(1600);
    await p.mouse.move(683, 400);
    const y0 = await p.evaluate(() => scrollY);
    await p.mouse.wheel(0, 300);
    await p.waitForTimeout(450);
    const y1 = await p.evaluate(() => scrollY);
    ok(Math.abs(y1 - y0 - 300) < 6, `roda do mouse: chegou a +${Math.round(y1 - y0)} px em 0,45 s (pedido +300)`);
    await p.mouse.wheel(0, 3.5);
    await p.waitForTimeout(60);
    const y2 = await p.evaluate(() => scrollY);
    ok(y2 > y1 && y2 - y1 < 10, `touchpad (passo pequeno) rola nativo, sem atraso: +${(y2 - y1).toFixed(1)} px`);
    // cortina do menu: clicar num link e já estar na seção em pouco tempo
    const id = await p.evaluate(() => { const a = [...document.querySelectorAll('a[href^="#"]')].find((x) => x.getAttribute('href').length > 1 && x.getAttribute('href') !== '#top' && document.getElementById(decodeURIComponent(x.getAttribute('href').slice(1))) && x.offsetParent); return a ? a.getAttribute('href') : ''; });
    if (id) {
      await p.evaluate((h) => document.querySelector(`a[href="${h}"]`).click(), id);
      await p.waitForTimeout(1150);
      const st = await p.evaluate((h) => ({ top: Math.round(document.getElementById(decodeURIComponent(h.slice(1))).getBoundingClientRect().top), busy: !!(document.querySelector('.fx-curtain') || {}).busy }), id);
      ok(Math.abs(st.top) < 4 && !st.busy, `link do menu (${id}): seção no topo e cortina já fora em 1,15 s (antes ~1,45 s)`);
    }
    await ctx.close();
  }

  ok(!errs.length, 'sem erros de JavaScript' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  fs.rmSync(dir, { recursive: true, force: true });
  await b.close();
  console.log(falhas ? `TEST FAIL (${falhas})` : 'Tudo certo.');
  process.exit(falhas ? 1 : 0);
})();
