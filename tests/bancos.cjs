// Dois bancos de dados salvos: escolher na tela de criar e trocar na janela do banco
const { chromium } = require('playwright');
const OUT = require('os').tmpdir() + '/forja-testes/';
require('fs').mkdirSync(OUT, { recursive: true });
const A = 'https://script.google.com/macros/s/AAAA/exec', B = 'https://script.google.com/macros/s/BBBB/exec';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/^https?:\/\//, (r) => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '..', 'dist', 'forja.html'));
  await p.waitForTimeout(300);
  // como estava antes: um banco só (dbDefault) → vira "Banco 1" na lista
  await p.evaluate((A) => { localStorage.clear(); localStorage.setItem('forja:dbDefault', JSON.stringify({ url: A, key: 'K1', admin: 'escola@x.com' })); }, A);
  await p.reload();
  await p.waitForTimeout(400);
  console.log('lista depois de atualizar o Forja:', await p.evaluate(() => F.sysui.dbs().map((x) => x.name + (x.def ? '*' : '')).join(', ')));
  // liga o segundo banco (como se tivesse feito os passos)
  await p.evaluate((B) => F.sysui.dbUpsert({ url: B, key: 'K2', admin: 'loja@x.com', name: 'Banco da loja' }), B);
  await p.evaluate(() => { document.querySelector('.top-nav [data-go=create]').click(); const b = document.querySelector('[data-part=db]'); if (!b.classList.contains('on')) b.click(); });
  await p.waitForTimeout(200);
  console.log('escolha na tela de criar:', await p.$$eval('#q-dbsel button', (a) => a.map((x) => x.textContent + (x.classList.contains('on') ? '(✓)' : '')).join(' | ')));
  await p.evaluate(() => [...document.querySelectorAll('#q-dbsel button')].find((x) => /loja/.test(x.textContent)).click());
  await p.evaluate(() => document.querySelector('[data-pbox=db]').scrollIntoView());
  await p.screenshot({ path: OUT + 'multidb-1.png' });
  await p.fill('#quick-cmd', 'Site básico para loja Bela em Natal');
  await p.evaluate(() => document.getElementById('quick-go').click());
  await p.waitForSelector('#view-studio.on', { timeout: 90000 });
  await p.waitForTimeout(800);
  console.log('app criado usa:', await p.evaluate(() => JSON.stringify(F.editor.site.db)));
  // na janela do banco: troca para o Banco 1
  await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); F.sysui.openDb(); });
  await p.waitForTimeout(300);
  console.log('janela mostra:', await p.$$eval('#db-list .db-it', (a) => a.map((x) => x.querySelector('input').value + (x.classList.contains('on') ? ' [neste app]' : '')).join(' | ')));
  await p.screenshot({ path: OUT + 'multidb-2.png' });
  await p.evaluate(() => document.querySelector('#db-list [data-do=use]').click());
  await p.waitForTimeout(300);
  console.log('depois de trocar:', await p.evaluate(() => F.editor.site.db.url.slice(-10)), '| código mostra admin:', await p.$eval('#db-admin', (x) => x.value));
  // renomear e deixar padrão
  await p.evaluate(() => { const i = document.querySelector('#db-list [data-name]'); i.value = 'Banco da escola'; i.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.waitForTimeout(200);
  console.log('nomes:', await p.evaluate(() => F.sysui.dbs().map((x) => x.name + (x.def ? '*' : '')).join(', ')));
  // "+ Novo banco": abre os passos prontos
  await p.evaluate(() => document.getElementById('db-addnew').click());
  await p.waitForTimeout(200);
  console.log('novo banco: link vazio =', await p.$eval('#db-url', (x) => x.value === ''), '| nome sugerido =', await p.$eval('#db-name', (x) => x.value));
  // pelo prompt do banco: "usar o banco da loja"
  await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); document.querySelector('.top-nav [data-go=create]').click(); });
  await p.waitForTimeout(300);
  await p.evaluate(() => [...document.querySelectorAll('#q-dbsel button')].find((x) => /escola/i.test(x.textContent)).click());
  await p.fill('#q-p-db', 'Usar o Banco da loja. Guardar os pedidos.');
  await p.fill('#quick-cmd', 'Site básico para loja Bela em Natal');
  await p.evaluate(() => document.getElementById('quick-go').click());
  await p.waitForSelector('#view-studio.on', { timeout: 90000 });
  await p.waitForTimeout(800);
  console.log('prompt "usar o Banco da loja" →', await p.evaluate(() => F.editor.site.db.url.slice(-10)));
  console.log(errs.length ? errs : 'no errors');
  await b.close();
})().catch((e) => {
  console.error('TEST FAIL', e);
  process.exit(1);
});
