// Varredura visual: cada nicho × nível, no celular (390) e no computador (1366). Procura o que o teste normal não vê:
// rolagem lateral, texto fora do lugar ({cidade}, undefined), imagem quebrada, texto minúsculo, número de estatística pequeno, texto cortado, seção vazia.
// Uso: node tests/varredura-visual.cjs [trabalhadores=3] [níveis=intermediario,personalizado]   (todos os 4 níveis levam ~20 min)
const { chromium } = require('playwright');
const fs = require('fs');
// uma foto pequena escura (JPEG 8x5) esticada nas imagens: serve para conferir o desenho sem internet
const FOTO = Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMDAsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAAFAAgDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAf/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFAEBAAAAAAAAAAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AL+AB//Z', 'base64');
const smalls = [FOTO];
const hash = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const WORKERS = +(process.argv[2] || 3);
const LEVELS = (process.argv[3] || 'intermediario,personalizado').split(',');
async function wire(ctx) {
  await ctx.route(/^https?:\/\//, (r) => { const u = r.request().url(); if (/images\.unsplash\.com/.test(u)) return r.fulfill({ status: 200, headers: { 'content-type': 'image/jpeg', 'access-control-allow-origin': '*' }, body: smalls[0] }); return r.abort(); });
}
const CHECK = () => {
  const out = [];
  const vis = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05; };
  const vw = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > vw + 1) {
    const bad = [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 2 && r.width > 0 && vis(e) && !e.closest('.mq, .marquee, .hgal, .hgal-track, [data-hgal], .g3d, .gal3d, [class*="marquee"], [class*="hgal"], .sf-wrap, .sfilm') && getComputedStyle(e).position !== 'fixed'; }).slice(0, 3).map((e) => e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0]);
    out.push('rolagem lateral (' + document.documentElement.scrollWidth + '>' + vw + ') ' + bad.join(','));
  }
  const txt = document.body.innerText || '';
  const tok = txt.match(/\{[a-z_]+\}|\bundefined\b|\bNaN\b|\[object|\bnull\b|lorem ipsum/i);
  if (tok) out.push('texto fora do lugar: "' + tok[0] + '" …' + txt.slice(Math.max(0, tok.index - 25), tok.index + 30).replace(/\s+/g, ' '));
  const imgs = [...document.querySelectorAll('img')].filter((i) => vis(i) && i.complete && i.naturalWidth === 0 && !/^data:/.test(i.src));
  if (imgs.length) out.push('imagem quebrada ×' + imgs.length + ' ' + (imgs[0].src || '').slice(0, 60));
  const tiny = [...document.querySelectorAll('h1,h2,h3,h4,p,li,a,button,span,label,td,th,small,b,strong,em')].filter((e) => vis(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 2) && parseFloat(getComputedStyle(e).fontSize) < 10 && !e.closest('.sf-wrap, .film, .grain, [aria-hidden=true]'));
  if (tiny.length) out.push('texto minúsculo ×' + tiny.length + ' (' + parseFloat(getComputedStyle(tiny[0]).fontSize).toFixed(1) + 'px) "' + tiny[0].textContent.trim().slice(0, 30) + '"');
  const st = [...document.querySelectorAll('.stat b span')].filter((e) => vis(e) && parseFloat(getComputedStyle(e).fontSize) < 28);
  if (st.length) out.push('número da estatística pequeno ×' + st.length);
  const clipped = [...document.querySelectorAll('h1,h2,h3,p,button,a.btn,.btn')].filter((e) => { if (!vis(e)) return false; const cs = getComputedStyle(e); return /hidden|clip/.test(cs.overflow + cs.overflowX) && e.scrollWidth > e.clientWidth + 3 && cs.textOverflow !== 'ellipsis' && (e.textContent || '').trim().length > 3 && !e.closest('.sf-wrap, .film, [data-split], .split, .mq, .marquee, [class*="marquee"]'); });
  if (clipped.length) out.push('texto cortado ×' + clipped.length + ' "' + clipped[0].textContent.trim().slice(0, 40) + '"');
  const empty = [...document.querySelectorAll('main > section, body > section')].filter((s) => { const r = s.getBoundingClientRect(); return r.height > 160 && !s.innerText.trim() && !s.querySelector('img,video,canvas,svg,iframe') && getComputedStyle(s).backgroundImage === 'none' && !/sfilm|film|hero|spacer/.test(s.className + (s.dataset.type || '')); });
  if (empty.length) out.push('seção vazia ×' + empty.length + ' ' + empty[0].className);
  return out;
};
(async () => {
  const b = await chromium.launch();
  const probe = await b.newPage();
  await probe.route(/^https?:\/\//, (r) => r.abort());
  await probe.goto('file://' + require('path').resolve(__dirname, '..', 'dist', 'forja.html') + ''); await probe.waitForTimeout(500);
  const niches = await probe.evaluate(() => F.niches.LIST.map((n) => n.label));
  await probe.close();
  const jobs = [];
  niches.forEach((n, i) => LEVELS.forEach((l) => jobs.push({ n, l, city: i % 2 ? 'Natal' : '' })));
  const findings = [];
  let done = 0;
  async function worker(w) {
    const gen = await b.newPage();
    await gen.route(/^https?:\/\//, (r) => r.abort());
    await gen.goto('file://' + require('path').resolve(__dirname, '..', 'dist', 'forja.html') + ''); await gen.waitForTimeout(400);
    // os "contextos" do navegador de teste ficam instáveis depois de centenas de páginas: recria de tempos em tempos (e quando falhar)
    const OPTS = { m: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, d: { viewport: { width: 1366, height: 800 } } };
    const C = {};
    const fresh = async (tag) => { if (C[tag]) await C[tag].close().catch(() => {}); C[tag] = await b.newContext(OPTS[tag]); await wire(C[tag]); };
    await fresh('m'); await fresh('d');
    let feitas = 0;
    while (jobs.length) {
      if (feitas && feitas % 25 === 0) { await fresh('m'); await fresh('d'); }
      feitas++;
      const j = jobs.shift();
      if (!j) break;
      let html;
      try { html = await gen.evaluate(async ({ n, l, city }) => { const s = await F.gen.generate({ niche: n, level: l, name: 'Casa Aurora', city: city || undefined }); return F.render(s, { edit: false, noPreloader: true }); }, j); } catch (e) { findings.push({ ...j, v: 'gerar', msg: 'ERRO ao gerar: ' + String(e.message).slice(0, 80) }); continue; }
      for (const tag of ['m', 'd']) {
        let p;
        try { p = await C[tag].newPage(); } catch (e) { await fresh(tag); p = await C[tag].newPage(); }
        const errs = [];
        p.on('pageerror', (e) => errs.push(e.message));
        try {
          await p.setContent(html, { waitUntil: 'load', timeout: 20000 });
          await p.waitForTimeout(700);
          const H = await p.evaluate(() => document.documentElement.scrollHeight);
          for (let y = 0; y < H; y += 700) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(35); }
          await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(250);
          const r = await p.evaluate(CHECK);
          r.forEach((m) => findings.push({ ...j, v: tag, msg: m }));
          if (errs.length) findings.push({ ...j, v: tag, msg: 'erro JS: ' + errs[0].slice(0, 80) });
        } catch (e) { findings.push({ ...j, v: tag, msg: 'ERRO ao abrir: ' + String(e.message).slice(0, 80) }); }
        await p.close();
      }
      done++;
      if (done % 40 === 0) console.log('…', done, 'páginas');
    }
  }
  await Promise.all(Array.from({ length: WORKERS }, (_, i) => worker(i)));
    // resumo por tipo de achado
  const by = {};
  findings.forEach((f) => { const k = f.msg.replace(/[0-9.]+/g, '#').replace(/".*"/, '"…"').slice(0, 60); (by[k] = by[k] || []).push(f); });
  console.log('páginas:', done, '| achados:', findings.length);
  Object.entries(by).sort((a, b) => b[1].length - a[1].length).forEach(([k, v]) => console.log(String(v.length).padStart(4), k, '| ex.:', v.slice(0, 3).map((f) => f.n + '/' + f.l + '/' + f.v).join(', ')));
  await b.close();
  console.log(findings.length ? findings.length + ' ACHADO(S)' : 'Tudo certo.');
  process.exit(findings.length ? 1 : 0);
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
