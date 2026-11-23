// Vídeo MP4: mandar na tela de criar (capa + seção com play), no editor (Mídia) e publicar junto
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const OUT = require('os').tmpdir() + '/forja-testes/';
require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  // dois vídeos MP4 de verdade (3 s, H.264)
  const mk = (name, color) => {
    const f = OUT + name;
    if (!fs.existsSync(f)) execSync(`ffmpeg -loglevel error -y -f lavfi -i color=c=${color}:s=640x360:d=3 -f lavfi -i sine=d=3 -shortest -c:v libx264 -pix_fmt yuv420p -c:a aac ${f}`);
    return f;
  };
  const v1 = mk('capa.mp4', 'teal'), v2 = mk('tour.mp4', 'orange'), v3 = mk('extra.mp4', 'purple');
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/^https?:\/\//, (r) => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '..', 'dist', 'forja.html'));
  await p.waitForTimeout(300);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForTimeout(400);
  await p.setInputFiles('#wiz-imgs', [v1, v2]);
  await p.waitForTimeout(1200);
  console.log('tela de criar:', await p.$eval('#wiz-thumbs', (x) => x.querySelector('.hint').innerText), '| destinos:', await p.$$eval('#wiz-thumbs select', (a) => a.map((s) => s.options[s.selectedIndex].text).join(' / ')));
  await p.screenshot({ path: OUT + 'mp4-criar.png' });
  await p.fill('#quick-cmd', 'Site avançado para academia Fit Power em Natal, WhatsApp (84) 99111-2222');
  await p.evaluate(() => document.getElementById('quick-go').click());
  await p.waitForTimeout(700);
  if (await p.$('#dlg-perguntas[open]')) await p.evaluate(() => document.querySelector('#dlg-perguntas [data-skip]').click());
  await p.waitForSelector('#view-studio.on', { timeout: 90000 });
  await p.waitForTimeout(1200);
  const r = await p.evaluate(() => { const s = F.editor.site, h = s.sections.find((x) => x.type === 'hero'); return { capa: h.variant + ' · ' + (h.data.video || '').slice(0, 12), secoesDeVideo: s.sections.filter((x) => x.type === 'video').map((x) => x.data.title + ' · ' + x.data.video.slice(0, 12)) }; });
  console.log('site criado:', JSON.stringify(r));
  // no editor: "Adicionar vídeo MP4"
  await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  await p.evaluate(() => document.querySelector('[data-tab=media]').click());
  await p.waitForTimeout(400);
  await p.setInputFiles('[data-upvideo]', v3);
  await p.waitForTimeout(1200);
  console.log('seções de vídeo depois do editor:', await p.evaluate(() => F.editor.site.sections.filter((x) => x.type === 'video').length));
  // comando
  await p.evaluate(() => document.querySelector('[data-tab=ai]').click());
  await p.waitForTimeout(300);
  await p.fill('#cmd-in', 'adicione uma seção de vídeo');
  await p.evaluate(() => document.getElementById('cmd-run').click());
  await p.waitForTimeout(800);
  console.log('comando:', await p.$eval('#cmd-log', (x) => x.innerText.replace(/\s+/g, ' ')));
  // publicar (arquivos que vão para o GitHub/Netlify/zip)
  const files = await p.evaluate(async () => (await F.publish.siteFiles(F.editor.site, { kind: 'live', url: 'https://x.github.io/fit/', host: 'zip' })).map((f) => ({ name: f.name, size: typeof f.data === 'string' ? f.data.length : f.data.length, data: typeof f.data === 'string' ? f.data : null })));
  console.log('arquivos publicados:', files.map((f) => f.name + (f.name.endsWith('.mp4') ? ` (${Math.round(f.size / 1024)} KB)` : '')).join(', '));
  const dir = OUT + 'mp4site/';
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir + 'media', { recursive: true });
  const raw = await p.evaluate(async () => (await F.publish.siteFiles(F.editor.site, { kind: 'live', url: 'https://x.github.io/fit/', host: 'zip' })).map((f) => ({ name: f.name, s: typeof f.data === 'string' ? f.data : null, b: typeof f.data === 'string' ? null : Array.from(f.data) })));
  for (const f of raw) fs.writeFileSync(path.join(dir, f.name), f.s != null ? f.s : Buffer.from(f.b));
  // abrir o site publicado: os vídeos tocam?
  const q = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
  q.on('pageerror', (e) => errs.push('site: ' + e.message));
  await q.goto('file://' + dir + 'index.html');
  await q.waitForTimeout(1500);
  const vids = await q.evaluate(async () => {
    const out = [];
    for (const v of document.querySelectorAll('video')) {
      await new Promise((res) => { if (v.readyState >= 1) return res(); v.addEventListener('loadedmetadata', res, { once: true }); v.addEventListener('error', res, { once: true }); setTimeout(res, 3000); });
      out.push({ onde: (v.closest('section') || {}).className || '', src: (v.currentSrc || v.src || '').split('/').slice(-2).join('/'), duracao: Math.round(v.duration || 0), controles: v.controls, erro: v.error ? v.error.code : 0 });
    }
    return out;
  });
  console.log('vídeos no site publicado:', JSON.stringify(vids));
  await q.evaluate(() => document.querySelector('.vsec').scrollIntoView());
  await q.waitForTimeout(800);
  await q.screenshot({ path: OUT + 'mp4-site.png' });
  console.log(errs.length ? errs : 'no errors');
  await b.close();
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
