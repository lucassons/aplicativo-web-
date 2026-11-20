// Teste do Forja. Uso: node tools/build.mjs && node tests/clicar-tudo.cjs [desktop|mobile]
// Clica em todos os botões do Forja e junta qualquer erro de JavaScript.
// uso: node crawl-test.js [desktop|mobile] [arquivo]
const { chromium } = require('playwright');
const mode = process.argv[2] || 'desktop';
const file = process.argv[3] || 'file://' + require('path').resolve(__dirname, '..', 'dist', 'forja.html');
const VP = mode === 'mobile' ? { width: 390, height: 844 } : { width: 1440, height: 900 };

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: VP, acceptDownloads: true });
  const p = await ctx.newPage();
  const errs = [];
  let where = 'load';
  p.on("pageerror", (e) => errs.push(`[${where}] ${e.message} @ ${(e.stack || "").split("\n").slice(1, 4).map((x) => x.trim()).join(" < ")}`));
  p.on('console', (m) => {
    if (m.type() !== 'error') return;
    const t = m.text();
    if (/Failed to load resource|ERR_|net::|favicon|CORS|Content Security Policy|blocked/i.test(t)) return;
    errs.push(`[${where}] console: ${t.slice(0, 200)}`);
  });
  p.on('dialog', (d) => d.dismiss().catch(() => {}));
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await p.addInitScript(() => {
    window.open = () => null;
    try { window.showSaveFilePicker = undefined; } catch (e) {}
  });
  await p.goto(file);
  await p.waitForTimeout(700);

  // botões visíveis dentro de uma área
  const listJS = (root) => `(() => {
    const r = document.querySelector(${JSON.stringify(root)});
    if (!r) return [];
    const vis = (el) => { const s = getComputedStyle(el); const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !el.closest('[hidden]'); };
    return [...r.querySelectorAll('button, [role=button], a[data-act], .seg button')].filter((el) => vis(el) && !el.disabled && el.type !== 'submit').map((el, i) => (el.dataset.crawl = String(i), (el.innerText || el.title || el.getAttribute('aria-label') || el.dataset.act || el.dataset.tab || '').trim().replace(/\\s+/g, ' ').slice(0, 40)));
  })()`;
  const cleanup = async () => {
    await p.evaluate(() => {
      document.querySelectorAll('dialog[open]').forEach((d) => d.close());
      document.querySelectorAll('.menu.on').forEach((m) => m.classList.remove('on'));
      document.body.classList.remove('full-preview');
    }).catch(() => {});
  };
  const backToStudio = async () => {
    await p.evaluate(() => { if (F.editor.site && !document.querySelector('#view-studio.on')) F.app.go('studio'); }).catch(() => {});
  };
  let clicks = 0;
  const SKIP = /^(Gerar site|Criar site|Criar site agora|Criar site com este comando)$/;
  async function crawl(root, label, max, before, keep) {
    for (let i = 0; i < max; i++) {
      if (before) await before();
      const names = await p.evaluate(listJS(root));
      if (i >= names.length) break;
      const nm = names[i];
      if (SKIP.test(nm)) continue;
      where = `${label} › ${nm || '#' + i}`;
      const n0 = errs.length;
      await p.evaluate((idx) => { const el = document.querySelector(`[data-crawl="${idx}"]`); if (el) el.click(); }, String(i)).catch((e) => errs.push(`[${where}] click: ${e.message}`));
      clicks++;
      await p.waitForTimeout(140);
      if (!keep) { await cleanup(); await backToStudio(); }
      if (errs.length > n0) console.log('  erro em', where);
    }
  }

  // 1) tela de criar
  await crawl('#view-create', 'Criar', 120);
  await p.evaluate(() => { location.hash = '#criar'; });
  // 2) gerar um site completo (escola com sistemas) e varrer o estúdio
  where = 'gerar';
  await p.evaluate(() => F.app && document.querySelector('.top-nav [data-go=create]').click());
  await p.fill('#quick-cmd', 'Site personalizado para escola Horizonte em Recife, com agendamento, galeria, depoimentos, loja com sacola, calculadora, atendimento automático, pesquisa de satisfação e WhatsApp (81) 98888-7777');
  await p.click('#quick-go');
  await p.waitForSelector('#view-studio.on', { timeout: 90000 });
  await p.waitForTimeout(1500);
  await crawl('#view-studio .bar', 'Barra', 40);
  const tabs = ['sections', 'pages', 'design', 'effects', 'media', 'sys', 'biz', 'ref', 'ai'];
  for (const t of tabs) {
    await crawl('#panel-body', 'Aba ' + t, t === 'sections' ? 260 : 120, async () => {
      await p.evaluate((t) => { if (F.editor.tab !== t || !F.editor.edit) F.editor.setTab(t); }, t);
    });
  }
  // menu adicionar
  await crawl('#menu-add', 'Adicionar', 12, async () => { await p.evaluate(() => document.getElementById('menu-add').classList.add('on')); });
  // site ainda renderiza e exporta sem erro
  where = 'exportar';
  const ok = await p.evaluate(() => { const h = F.render(F.editor.site, { mode: 'export' }); return h.length > 1000; });
  // janelas: abre cada uma e clica em tudo lá dentro
  const DLG = {
    publicar: () => F.publish.open(),
    sistemas: () => F.sysui.openSys(),
    banco: () => F.sysui.openDb(),
    prompts: () => F.prompts.open(),
    gerador: () => F.fprompt.open(),
    ajustes: () => document.querySelector('[data-open=settings]').click(),
    app: () => document.querySelector('[data-open=app]').click(),
    imagem: () => { const s = F.editor.site.sections.find((x) => x.type === 'about' || x.type === 'gallery' || x.type === 'hero'); F.editor.openImage(s.id, s.type === 'gallery' ? 'items.0.image' : 'image'); },
  };
  for (const [nm, fn] of Object.entries(DLG)) {
    await cleanup(); await backToStudio();
    const open = async () => {
      await backToStudio();
      const has = await p.evaluate(() => !!document.querySelector('dialog[open]'));
      if (!has) await p.evaluate(`(${fn.toString()})()`).catch((e) => errs.push(`[janela ${nm}] abrir: ${e.message}`));
      await p.waitForTimeout(120);
    };
    await open();
    await crawl('dialog[open]', 'Janela ' + nm, 90, open, true);
    await cleanup();
  }
  // 3) Meus sites
  where = 'Meus sites';
  await p.evaluate(() => document.querySelector('.top-nav [data-go=sites]').click());
  await p.waitForTimeout(500);
  await crawl('#view-sites', 'Meus sites', 30, async () => { await p.evaluate(() => { if (!document.querySelector('#view-sites.on')) document.querySelector('.top-nav [data-go=sites]').click(); }); });

  console.log(`${mode}: ${clicks} cliques, export ok=${ok}`);
  const uniq = [...new Set(errs)];
  console.log(uniq.length ? 'ERROS:\n' + uniq.slice(0, 60).join('\n') : 'no errors');
  await b.close();
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
