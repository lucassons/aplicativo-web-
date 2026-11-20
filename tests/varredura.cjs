// Teste do Forja. Uso: node tools/build.mjs && node tests/varredura.cjs
// Gera muitos sites (nichos x níveis), abre cada um como publicado, rola até o fim e junta erros.
const { chromium } = require('playwright');
const NICHES = ['academia', 'construtora', 'hotel boutique', 'restaurante italiano', 'pizzaria', 'barbearia', 'salão de beleza', 'clínica odontológica', 'escritório de advocacia', 'loja de roupas', 'imobiliária', 'pet shop', 'cafeteria', 'escola', 'curso de inglês', 'estúdio de tatuagem', 'oficina mecânica', 'psicóloga', 'fotógrafo', 'igreja', 'energia solar', 'agência de marketing', 'startup saas', 'loja de parafusos', 'casamentos'];
const LEVELS = ['basico', 'intermediario', 'avancado', 'personalizado'];
const SYS = [[], ['agenda'], ['order', 'chat'], ['shop', 'form-pesquisa'], ['quote', 'calc'], ['form-matricula', 'agenda', 'chat']];
(async () => {
  const b = await chromium.launch();
  const gen = await b.newPage();
  const errs = [];
  gen.on('pageerror', (e) => errs.push('[forja] ' + e.message));
  await gen.route(/^https?:\/\//, (r) => r.abort());
  await gen.goto('file://' + require('path').resolve(__dirname, '..', 'dist', 'forja.html'));
  await gen.waitForTimeout(500);
  const viewD = await b.newPage({ viewport: { width: 1366, height: 820 } });
  const viewM = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  let where = '';
  for (const v of [viewD, viewM]) {
    v.on('pageerror', (e) => errs.push(`[${where}${v === viewM ? ' celular' : ''}] ${e.message}`));
    v.on('console', (m) => { if (m.type() === 'error' && !/Failed to load|ERR_|net::|Content Security Policy|favicon/i.test(m.text())) errs.push(`[${where}] console: ${m.text().slice(0, 160)}`); });
    await v.route(/^https?:\/\//, (r) => r.abort());
  }
  let n = 0;
  const bad = [];
  for (const [ni, niche] of NICHES.entries()) {
    for (const [li, level] of LEVELS.entries()) {
      where = niche + '/' + level;
      const systems = SYS[(ni + li) % SYS.length];
      const html = await gen.evaluate(async ({ niche, level, systems }) => {
        const site = await F.gen.generate({ niche, level, name: 'Aurora', city: 'Recife', whatsapp: '(81) 98888-7777', email: 'contato@exemplo.com', instagram: 'aurora', address: 'Rua A, 10', systems, skipImages: false });
        await F.gen.fillImages(site, { pack: F.niches.packFor(F.niches.detect(niche)), seed: 1 });
        return F.render(site, { mode: 'export', noPreloader: false });
      }, { niche, level, systems }).catch((e) => { errs.push(`[${where}] gerar: ${e.message}`); return ''; });
      if (!html) continue;
      for (const v of [viewD, viewM]) {
        await v.setContent(html, { waitUntil: 'load' }).catch((e) => errs.push(`[${where}] abrir: ${e.message}`));
        await v.waitForTimeout(250);
        const H = await v.evaluate(() => document.documentElement.scrollHeight).catch(() => 0);
        for (let y = 0; y < H; y += Math.round(H / 8)) { await v.evaluate((y) => scrollTo(0, y), y).catch(() => {}); await v.waitForTimeout(60); }
        // menu do celular e um link do menu
        if (v === viewM) await v.evaluate(() => { const bu = document.querySelector('.burger'); if (bu) bu.click(); const a = document.querySelector('.mnav a'); if (a) a.click(); }).catch(() => {});
        await v.waitForTimeout(120);
        const txt = await v.evaluate(() => document.body.innerText).catch(() => '');
        const m = txt.match(/\{[a-zA-Z_]+\}|\bundefined\b|\bNaN\b|\[object Object\]|R\$\s?NaN/g);
        if (m) bad.push(`${where}${v === viewM ? ' (celular)' : ''}: ${[...new Set(m)].join(', ')}`);
        // texto saindo da tela no celular
        if (v === viewM) {
          const over = await v.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2 ? document.documentElement.scrollWidth : 0);
          if (over) bad.push(`${where} (celular): página mais larga que a tela (${over}px)`);
        }
      }
      n++;
    }
  }
  console.log('sites testados:', n);
  console.log(bad.length ? 'PROBLEMAS DE TEXTO/LAYOUT:\n' + [...new Set(bad)].join('\n') : 'texto e layout ok');
  const u = [...new Set(errs)];
  console.log(u.length ? 'ERROS:\n' + u.slice(0, 80).join('\n') : 'no errors');
  await b.close();
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
