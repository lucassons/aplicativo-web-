// Capa "vídeo no scroll" sempre com VÍDEO de verdade (nunca fotos de exemplo misturadas fingindo ser vídeo),
// e galeria com a foto do assunto da legenda ("Gastronomia autoral" = foto de prato, não mapa de viagem).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const OUT = require('os').tmpdir() + '/forja-testes/';
fs.mkdirSync(OUT, { recursive: true });
let falhas = 0;
const ok = (c, m) => { if (!c) falhas++; console.log((c ? '✓ ' : '✗ ') + m); };
// um vídeo de verdade (8 s, com movimento) e uma foto, feitos na hora
const VID = OUT + 'scroll-teste.webm', FOTO = OUT + 'foto-teste.jpg';
if (!fs.existsSync(VID)) execSync(`ffmpeg -loglevel error -y -f lavfi -i testsrc=size=640x360:rate=25:duration=8 -c:v libvpx-vp9 -b:v 400k ${VID}`);
if (!fs.existsSync(FOTO)) execSync(`ffmpeg -loglevel error -y -f lavfi -i color=c=gray:s=640x400 -frames:v 1 ${FOTO}`);
const clip = fs.readFileSync(VID), foto = fs.readFileSync(FOTO);
const APP = 'file://' + path.resolve(__dirname, '..', 'dist', 'forja.html');

async function criar(b, modo) {
  const ctx = await b.newContext({ viewport: { width: 1366, height: 800 } });
  const J = { 'content-type': 'application/json', 'access-control-allow-origin': '*' };
  await ctx.route(/^https?:\/\//, async (r) => {
    const u = r.request().url();
    if (/images\.unsplash\.com/.test(u)) return r.fulfill({ status: 200, headers: { 'content-type': 'image/jpeg', 'access-control-allow-origin': '*' }, body: foto });
    if (/pixabay\.com\/api\/videos\//.test(u)) return r.fulfill({ status: 200, headers: J, body: JSON.stringify({ hits: [{ id: 1, duration: 8, videos: { large: { url: 'https://cdn.pixabay.com/v/l1.webm', width: 1920, height: 1080 }, medium: { url: 'https://cdn.pixabay.com/v/m1.webm', width: 1280, height: 720 } } }] }) });
    if (/pixabay\.com\/api\/\?/.test(u)) return r.fulfill({ status: 200, headers: J, body: JSON.stringify({ hits: [] }) });
    if (/cdn\.pixabay\.com\/v\//.test(u)) return r.fulfill({ status: 200, headers: { 'content-type': 'video/webm', 'access-control-allow-origin': '*' }, body: clip });
    return r.abort();
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(APP);
  await p.evaluate((modo) => { localStorage.clear(); localStorage.setItem('forja:askFirst', 'false'); if (modo !== 'semchave') localStorage.setItem('forja:settings', JSON.stringify({ pixabayKey: 'PB' })); }, modo);
  await p.reload(); await p.waitForTimeout(400);
  // celular que não deixa tirar quadros do vídeo
  if (modo === 'falha') await p.evaluate(() => { F.seq.attach = async () => { throw new Error('canvas bloqueado (simulado)'); }; });
  await p.fill('#quick-cmd', 'Site personalizado para hotel boutique Amélia em Salvador, WhatsApp (71) 98888-1234');
  await p.evaluate(() => document.getElementById('quick-go').click());
  await p.waitForSelector('#view-studio.on', { timeout: 120000 });
  await p.waitForTimeout(6500);
  const avisos = await p.evaluate(() => [...document.querySelectorAll('.toast, [class*=toast]')].map((x) => x.textContent.trim()).join(' || '));
  const r = await p.evaluate(async () => {
    const h = F.editor.site.sections.find((s) => s.type === 'hero');
    const html = F.render(F.editor.site, { edit: false, noPreloader: true, exportMedia: await F.media.pack(F.editor.site) });
    // e se a pessoa escolher "Vídeo no scroll" no editor sem mandar vídeo? no máximo UMA foto (com zoom), nunca várias trocando
    const v0 = h.variant;
    h.variant = 'scroll';
    const semVideo = F.render(F.editor.site, { edit: false, noPreloader: true, exportMedia: await F.media.pack(F.editor.site) });
    h.variant = v0;
    return { capa: h.variant, quadros: !!h.data.seq, video: !!h.data.video, fotosFingindo: /<div class="sf-still"/.test(html), fotosNoEditor: (semVideo.match(/<div class="sf-still"/g) || []).length, html };
  });
  // o site publicado: rolando, o vídeo anda?
  let rolando = [];
  if (r.capa === 'scroll') {
    const q = await ctx.newPage();
    await q.setContent(r.html); await q.waitForTimeout(1500);
    const H = await q.evaluate(() => document.querySelector('[data-sfilm]').offsetHeight - innerHeight);
    for (const f of [0.1, 0.4, 0.7]) {
      await q.evaluate((y) => scrollTo(0, y), Math.round(H * f)); await q.waitForTimeout(1200);
      rolando.push(await q.evaluate(() => { const v = document.querySelector('[data-sfilm] video'); return v ? +v.currentTime.toFixed(2) : document.querySelector('[data-sfilm] .sf-cv') ? 'quadros' : '?'; }));
    }
  }
  // a pessoa manda o PRÓPRIO vídeo: Páginas → "Vídeo no scroll" → "Enviar o vídeo do scroll"
  await p.evaluate(() => F.editor.setTab('pages')); await p.waitForTimeout(600);
  await p.evaluate(() => { const b = document.querySelector('[data-herovar="scroll"]'); if (b) b.click(); }); await p.waitForTimeout(800);
  await p.setInputFiles('input[data-upseq="hero"]', VID);
  await p.waitForFunction(() => { const h = F.editor.site.sections.find((s) => s.type === 'hero'); return /^media:/.test(h.data.video || ''); }, null, { timeout: 90000 }).catch(() => {});
  await p.waitForTimeout(800);
  const enviado = await p.evaluate(() => { const h = F.editor.site.sections.find((s) => s.type === 'hero'); return { capa: h.variant, seu: /^media:/.test(h.data.video || ''), quadros: !!h.data.seq, aviso: [...document.querySelectorAll('.toast, [class*=toast]')].map((x) => x.textContent.trim()).join(' || ') }; });
  await ctx.close();
  return Object.assign(r, { avisos, rolando, errs, enviado });
}

(async () => {
  const b = await chromium.launch();

  // 1) sem chave do Pixabay: nada de falso vídeo com fotos de exemplo; a capa fica com foto e o Forja avisa
  const a = await criar(b, 'semchave');
  ok(a.capa === 'cinematic' && !a.fotosFingindo, 'sem vídeo de verdade: a capa fica com foto (sem fotos de exemplo fingindo ser vídeo)');
  ok(/VÍDEO de verdade/.test(a.avisos) && /Pixabay/.test(a.avisos), 'e o Forja avisa como ter o vídeo (chave grátis do Pixabay ou enviar um vídeo)');
  ok(a.enviado.capa === 'scroll' && a.enviado.seu && a.enviado.quadros && /pronto/.test(a.enviado.aviso), 'mandando o próprio vídeo pelo editor (Páginas): a capa vira vídeo no scroll, quadro a quadro');
  ok(a.fotosNoEditor <= 1, '"Vídeo no scroll" escolhido no editor sem vídeo: uma foto só com zoom, sem fotos trocando (achei ' + a.fotosNoEditor + ')');

  // 2) com o Pixabay: vídeo de verdade quadro a quadro
  const n = await criar(b, 'normal');
  ok(n.capa === 'scroll' && n.quadros && !n.fotosFingindo, 'com o Pixabay: capa com vídeo de verdade, quadro a quadro');

  // 3) celular que não deixa tirar quadros: o site toca o PRÓPRIO vídeo acompanhando a rolagem
  const f = await criar(b, 'falha');
  ok(f.capa === 'scroll' && !f.quadros && f.video && !f.fotosFingindo, 'sem conseguir tirar quadros: continua com o vídeo de verdade (não volta para as fotos)');
  const t = f.rolando.filter((x) => typeof x === 'number');
  ok(f.enviado.capa === 'scroll' && f.enviado.seu && !f.enviado.quadros && /pronto/.test(f.enviado.aviso) && !/Não consegui/.test(f.enviado.aviso), 'nesse celular, mandar o próprio vídeo pelo editor também funciona (toca o vídeo direto, sem erro)');
  ok(t.length === 3 && t[0] < t[1] && t[1] < t[2] && t[2] > 3, 'no site publicado o vídeo anda junto com a rolagem → ' + f.rolando.join('s → ') + 's');

  // 4) galeria: a foto vem do assunto da legenda
  const p = await b.newPage();
  await p.route(/^https?:\/\//, (r) => r.abort());
  await p.goto(APP); await p.waitForTimeout(400);
  const g = await p.evaluate(async () => {
    const setsOf = (url) => { const m = String(url).match(/photo-([0-9a-z-]+)/); return m ? Object.entries(F.images.LIB).filter(([, v]) => v.includes(m[1])).map(([k]) => k) : []; };
    const bad = [];
    for (let i = 0; i < 6; i++) {
      const s = await F.gen.generate({ niche: 'Hotel boutique', level: i % 2 ? 'avancado' : 'personalizado', name: 'Hotel ' + i });
      const gal = s.sections.find((x) => x.type === 'gallery' || x.type === 'gallery3d');
      for (const it of gal.data.items) {
        const want = /Gastronomia/.test(it.caption) ? 'food' : /Spa/.test(it.caption) ? 'yoga' : /Experiências/.test(it.caption) ? 'nature' : /Transfer/.test(it.caption) ? 'auto' : /Suítes/.test(it.caption) ? 'hospitality' : null;
        const got = setsOf(it.image);
        if (want && ![].concat(want).some((w) => got.includes(w))) bad.push(it.caption + ' = ' + got.join('/'));
        if (got.includes('travel') && !/Experiências/.test(it.caption)) bad.push(it.caption + ' com foto de viagem');
      }
    }
    return bad;
  });
  ok(g.length === 0, 'galeria do hotel (6 sites): "Gastronomia" = prato, "Spa" = bem-estar, "Suítes" = quarto, "Transfer" = carro, nada de mapa de viagem' + (g.length ? ' → ' + g.slice(0, 4).join(' | ') : ''));

  const errs = [].concat(a.errs, n.errs, f.errs);
  ok(errs.length === 0, 'sem erros no console' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  console.log(falhas ? falhas + ' FALHA(S)' : 'Tudo certo.');
  await b.close();
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
