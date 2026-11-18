// Teste de fumaça: gera sites para vários nichos e níveis, abre cada um no navegador
// (desktop e celular), rola a página inteira e verifica erros de JavaScript e
// rolagem horizontal indesejada no celular.
// Uso: npm i -D playwright && npx playwright install chromium && node tests/smoke.mjs
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NICHES = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ['resort de esqui', 'construtora', 'marca de energético', 'barbearia', 'escola de surf', 'torre residencial de luxo', 'fones bluetooth', 'clínica odontológica', 'escritório de advocacia', 'pizzaria', 'pet shop', 'casamentos', 'startup de IA', 'fazenda de café', 'igreja', 'loja de bicicletas', 'haras de cavalos', 'estúdio de tatuagem', 'energia solar', 'arena gamer'];
const LEVELS = ['basico', 'intermediario', 'avancado', 'personalizado'];

const browser = await chromium.launch();
const app = await browser.newPage();
await app.route(/^https?:\/\//, (r) => r.abort());
await app.goto('file://' + path.join(root, 'index.html'));

let fails = 0, total = 0;
for (const [i, niche] of NICHES.entries()) {
  const level = LEVELS[i % LEVELS.length];
  const html = await app.evaluate(async ({ niche, level }) => {
    const custom = level === 'personalizado' ? { sections: ['about', 'manifesto', 'services', 'story', 'scrub', 'selector', 'product', 'gallery3d', 'pricing', 'faq'], effects: { reveal: true, splitText: true, cursor: true, particles: true, colorShift: true, heroZoom: true } } : undefined;
    const site = await window.F.gen.generate({ niche, level, name: 'Teste ' + niche, city: 'Recife', whatsapp: '81999990000', email: 'a@b.com', address: 'Av. Boa Viagem, Recife', custom });
    return window.F.render(site, {});
  }, { niche, level });
  for (const vp of [{ width: 1366, height: 820 }, { width: 390, height: 844 }]) {
    total++;
    const p = await browser.newPage({ viewport: vp });
    await p.route(/^https?:\/\//, (r) => r.abort());
    const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.setContent(html, { waitUntil: 'load' });
    await p.waitForTimeout(1900);
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += vp.height * 0.8) {
      await p.evaluate((y) => window.scrollTo(0, y), y);
      await p.waitForTimeout(60);
    }
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const ok = !errs.length && overflow <= 1;
    if (!ok) fails++;
    console.log(`${ok ? 'OK  ' : 'FAIL'} ${niche} [${level}] ${vp.width}px${errs.length ? ' erros: ' + errs.join(' | ') : ''}${overflow > 1 ? ' rolagem horizontal: ' + overflow + 'px' : ''}`);
    await p.close();
  }
}
await browser.close();
console.log(`\n${total - fails}/${total} verificações passaram.`);
process.exit(fails ? 1 : 0);
