// Depois de publicar: botões para divulgar em todo lugar
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/^https?:\/\//, (r) => r.abort());
  await p.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  await p.goto('file://' + require('path').resolve(__dirname, '..', 'dist', 'forja.html'));
  await p.waitForTimeout(300);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForTimeout(400);
  await p.fill('#quick-cmd', 'Academia Fit Power\n4,7\n(312)\nAcademia · R. das Flores, 120 - Centro, Natal - RN, 59010-000\nAberto ⋅ Fecha às 22:00\nWhatsApp (84) 99111-2222');
  await p.evaluate(() => document.getElementById('quick-go').click());
  await p.waitForTimeout(600);
  if (await p.$('#dlg-perguntas[open]')) await p.evaluate(() => document.querySelector('#dlg-perguntas [data-skip]').click());
  await p.waitForSelector('#view-studio.on', { timeout: 90000 });
  await p.waitForTimeout(800);
  // como se tivesse acabado de publicar no GitHub
  await p.evaluate(() => { F.editor.site.publish = { live: { url: 'https://lucas.github.io/academia-fit-power/', host: 'github' } }; F.publish.open(); });
  await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelector('[name=pb-kind][value=live]').click(); });
  await p.evaluate(() => F.publish.result({ url: 'https://lucas.github.io/academia-fit-power/', host: 'github', login: 'lucas', repo: 'academia-fit-power' }));
  await p.waitForTimeout(300);
  const nets = await p.$$eval('#pb-res [data-net]', (a) => a.map((x) => x.dataset.net + '→' + new URL(x.href).hostname));
  console.log('redes:', nets.join(' | '));
  console.log('texto pronto:', JSON.stringify(await p.$eval('#pb-res .pb-share textarea', (x) => x.value)));
  console.log('X leva o link:', await p.$eval('#pb-res [data-net="X (Twitter)"]', (x) => decodeURIComponent(x.href).includes('lucas.github.io/academia-fit-power')));
  console.log('Google e Bing:', await p.$$eval('#pb-res .pb-share .hint a', (a) => a.map((x) => x.textContent).join(' | ')));
  await p.evaluate(() => document.querySelector('#pb-res [data-copytxt]').click());
  await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('#pb-res .pb-share').scrollIntoView());
  await p.screenshot({ path: require('os').tmpdir() + '/forja-testes/divulgar.png' });
  // reabrir: "Divulgar o site oficial"
  await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); F.publish.open(); });
  await p.waitForTimeout(300);
  console.log('ao reabrir tem "Divulgar":', await p.evaluate(() => !!document.querySelector('.pb-again .pb-share [data-net=Facebook]')));
  console.log(errs.length ? errs : 'no errors');
  await b.close();
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
