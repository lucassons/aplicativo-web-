// Backup e restauração: perder tudo (limpar os dados do navegador) e voltar; e o aviso quando o navegador recusa salvar
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const OUT = require('os').tmpdir() + '/forja-testes/';
fs.mkdirSync(OUT, { recursive: true });
let falhas = 0;
const ok = (c, m) => { if (!c) falhas++; console.log((c ? '✓ ' : '✗ ') + m); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, acceptDownloads: true });
  const errs = [];
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/^https?:\/\//, (r) => r.abort());
  const url = 'file://' + path.resolve(__dirname, '..', 'dist', 'forja.html');
  await p.goto(url);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForTimeout(400);
  const parte = (want) => p.evaluate((want) => { const on = (k) => document.querySelector(`[data-part=${k}]`).classList.contains('on'); ['app', 'sys', 'db', 'site'].forEach((k) => { if (want.includes(k) && !on(k)) document.querySelector(`[data-part=${k}]`).click(); }); ['site', 'app', 'sys', 'db'].forEach((k) => { if (!want.includes(k) && on(k)) document.querySelector(`[data-part=${k}]`).click(); }); }, want);
  const criar = async (txt) => {
    await p.evaluate(() => document.querySelector('.top-nav [data-go=create]').click());
    await p.waitForTimeout(200);
    await p.fill('#quick-cmd', txt);
    await p.evaluate(() => document.getElementById('quick-go').click());
    await p.waitForSelector('#view-studio.on', { timeout: 60000 });
    await p.waitForTimeout(800);
    await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  };
  // 1) duas criações; a primeira com um vídeo enviado e um banco de dados salvo
  await parte(['site']);
  await criar('Site para barbearia Navalha de Ouro em Natal');
  const vid = await p.evaluate(async () => {
    const bytes = new Uint8Array(200000).map((_, i) => (i * 7) % 251);
    const id = await F.media.put(new Blob([bytes], { type: 'video/mp4' }));
    const s = F.editor.site;
    s.sections.find((x) => x.type === 'hero').data.video = 'media:' + id;
    F.editor.change(() => {}, 'x', true);
    F.sysui.dbUpsert({ url: 'https://script.google.com/macros/s/AAAA/exec', key: 'KEY1', admin: 'a@b.com', name: 'Banco da barbearia', def: true });
    localStorage.setItem('forja:pub', JSON.stringify({ host: 'github', ghToken: 'ghp_SEGREDO', nfToken: 'nfp_SEGREDO', agency: 'Lucas Sites' }));
    await F.db.put(s);
    return { id, bytes: bytes.length, nome: s.meta.name };
  });
  await parte(['app']);
  await criar('Escola Dom Fernando em Recife');
  await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('.top-nav [data-go=sites]').click());
  await p.waitForTimeout(600);
  ok(/ainda não fez backup/i.test(await p.$eval('#bk-note', (x) => x.textContent)), 'sem backup ainda: o Forja avisa que as criações ficam só neste aparelho');
  // 2) faz o backup
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#bk-export')]);
  const zipPath = OUT + 'backup-teste.zip';
  await dl.saveAs(zipPath);
  const zbytes = fs.statSync(zipPath).size;
  ok(/^forja-backup-\d{4}-\d{2}-\d{2}\.zip$/.test(dl.suggestedFilename()) && zbytes > 150000, `backup baixado: ${dl.suggestedFilename()} (${Math.round(zbytes / 1024)} KB, com o vídeo dentro)`);
  const raw = fs.readFileSync(zipPath).toString('latin1');
  ok(!/ghp_SEGREDO|nfp_SEGREDO/.test(raw), 'as chaves do GitHub e da Netlify NÃO entram no backup');
  ok(/forja-backup\.json/.test(raw) && /media\/m/.test(raw), 'o .zip tem a lista das criações e a pasta de mídias');
  await p.waitForTimeout(400);
  ok(/Último backup: hoje/.test(await p.$eval('#bk-note', (x) => x.textContent)), 'depois do backup: "Último backup: hoje ✓"');
  // 3) PERDE TUDO: limpa IndexedDB e localStorage
  await p.evaluate(async () => { localStorage.clear(); await new Promise((r) => { const q = indexedDB.deleteDatabase('forja'); q.onsuccess = q.onerror = q.onblocked = () => r(); }); });
  await p.close(); // a aba antiga solta o banco, como acontece quando alguém fecha o navegador
  await new Promise((r) => setTimeout(r, 400));
  const p2 = await ctx.newPage();
  p2.on('pageerror', (e) => errs.push(e.message));
  await p2.route(/^https?:\/\//, (r) => r.abort());
  await p2.goto(url);
  await p2.waitForTimeout(600);
  await p2.evaluate(() => document.querySelector('.top-nav [data-go=sites]').click());
  await p2.waitForTimeout(500);
  ok((await p2.$$eval('.site-card', (a) => a.length)) === 0, 'depois de limpar os dados do navegador: Minhas criações está vazia (tudo perdido)');
  // 4) restaura
  await p2.setInputFiles('#bk-import', zipPath);
  await p2.waitForFunction(() => /Backup restaurado/.test([...document.querySelectorAll('.toast')].map((t) => t.textContent).join(' ')), null, { timeout: 20000 });
  await p2.waitForTimeout(500);
  const cards = await p2.$$eval('.site-card', (a) => a.map((x) => x.querySelector('.sc-kind').innerText.replace(/\s+/g, ' ') + ' — ' + (x.querySelector('.sc-prev b') || {}).innerText));
  ok(cards.length === 2, 'restaurou as 2 criações: ' + cards.join(' | '));
  const rest = await p2.evaluate(async (id) => {
    const all = await F.db.all();
    const s = all.find((x) => /barbearia|navalha/i.test(x.meta.name));
    const blob = await F.media.get(id);
    return { video: s.sections.find((x) => x.type === 'hero').data.video, tam: blob ? blob.size : -1, tipo: blob ? blob.type : '', db: F.sysui.dbs().map((d) => d.name + '|' + d.key).join(','), tokens: JSON.stringify(JSON.parse(localStorage.getItem('forja:pub') || '{}')) };
  }, vid.id);
  ok(rest.video === 'media:' + vid.id && rest.tam === vid.bytes && rest.tipo === 'video/mp4', `o vídeo voltou igualzinho (${rest.tam} bytes) e a criação aponta para ele`);
  ok(/Banco da barbearia\|KEY1/.test(rest.db), 'o banco de dados salvo voltou (nome e chave)');
  ok(!/ghp_SEGREDO/.test(rest.tokens), 'os tokens continuam fora (ninguém restaura chave por engano)');
  // abre uma criação restaurada: editor normal
  await p2.evaluate(() => document.querySelector('.site-card [data-act=open]').click());
  await p2.waitForSelector('#view-studio.on', { timeout: 20000 });
  ok((await p2.evaluate(() => F.editor.site.sections.length)) > 3, 'uma criação restaurada abre no editor normalmente');
  // restaurar de novo o mesmo backup: não duplica
  await p2.evaluate(() => document.querySelector('.top-nav [data-go=sites]').click());
  await p2.setInputFiles('#bk-import', zipPath);
  await p2.waitForFunction(() => /já estavam iguais/.test([...document.querySelectorAll('.toast')].map((t) => t.textContent).join(' ')), null, { timeout: 20000 });
  ok((await p2.$$eval('.site-card', (a) => a.length)) === 2, 'restaurar o mesmo backup de novo não duplica nada');
  // backup recompactado por outro programa (celular/computador zipou de novo, com pasta por fora): também abre
  const rezip = OUT + 'backup-recompactado.zip';
  require('child_process').execFileSync('python3', ['-I', '-c', [
    'import zipfile,sys',
    'src=zipfile.ZipFile(sys.argv[1])',
    'dst=zipfile.ZipFile(sys.argv[2],"w",zipfile.ZIP_DEFLATED)',
    'dst.writestr("__MACOSX/._x","lixo")',
    '[dst.writestr("Meu backup/"+i.filename,src.read(i.filename)) for i in src.infolist()]',
    'dst.close()',
  ].join('\n'), zipPath, rezip]);
  ok(fs.readFileSync(rezip).readUInt16LE(8) === 8, 'o .zip de teste foi recompactado de verdade (deflate) e com uma pasta por fora');
  await p2.evaluate(async (id) => {
    for (const s of await F.db.all()) await F.db.del(s.id);
    await new Promise((r) => { const q = indexedDB.open('forja'); q.onsuccess = () => { const t = q.result.transaction('media', 'readwrite'); t.objectStore('media').delete(id); t.oncomplete = () => { q.result.close(); r(); }; }; });
  }, vid.id);
  await p2.evaluate(() => { document.querySelector('.top-nav [data-go=create]').click(); document.querySelector('.top-nav [data-go=sites]').click(); });
  await p2.waitForTimeout(400);
  ok((await p2.$$eval('.site-card', (a) => a.length)) === 0, 'apagou as criações e o vídeo de novo');
  await p2.evaluate(() => document.querySelectorAll('.toast').forEach((t) => t.remove()));
  await p2.setInputFiles('#bk-import', rezip);
  await p2.waitForFunction(() => /Backup restaurado|Não consegui/.test([...document.querySelectorAll('.toast')].map((t) => t.textContent).join(' ')), null, { timeout: 20000 });
  const rz = await p2.evaluate(async (id) => { const b = await F.media.get(id); return { aviso: [...document.querySelectorAll('.toast')].map((t) => t.textContent).join(' | '), n: (await F.db.all()).length, tam: b ? b.size : -1 }; }, vid.id);
  ok(/Backup restaurado/.test(rz.aviso) && rz.n === 2 && rz.tam === vid.bytes, `backup recompactado abriu: ${rz.n} criações e o vídeo inteiro (${rz.tam} bytes)`);
  // arquivo errado: mensagem clara
  fs.writeFileSync(OUT + 'nao-e-backup.zip', 'isto não é um zip');
  await p2.setInputFiles('#bk-import', OUT + 'nao-e-backup.zip');
  await p2.waitForFunction(() => /Não consegui restaurar/.test([...document.querySelectorAll('.toast')].map((t) => t.textContent).join(' ')), null, { timeout: 10000 });
  ok(true, 'arquivo que não é backup: mensagem clara, nada quebra');
  // 5) o navegador recusa salvar durante a edição → NÃO finge "Salvo"
  await p2.evaluate(() => { IDBObjectStore.prototype.put = function () { throw new DOMException('quota', 'QuotaExceededError'); }; Storage.prototype.setItem = function () { throw new DOMException('quota', 'QuotaExceededError'); }; });
  await p2.evaluate(() => document.querySelector('.site-card [data-act=open]').click());
  await p2.waitForSelector('#view-studio.on');
  await p2.waitForTimeout(500);
  await p2.evaluate(() => F.editor.change(() => { F.editor.site.meta.name = 'Mudou'; }, 'teste', true));
  await p2.waitForTimeout(1600);
  const est = await p2.evaluate(() => ({ txt: document.querySelector('#save-st').textContent.trim(), erro: document.querySelector('#save-st').classList.contains('err'), aviso: [...document.querySelectorAll('.toast')].map((t) => t.textContent).join(' | ') }));
  ok(est.erro && /Não salvou/.test(est.txt), 'navegador recusa salvar: a barra mostra "Não salvou" (não "Salvo")');
  ok(/não deixou salvar/.test(est.aviso) && /backup/i.test(est.aviso), 'e aparece o aviso com o convite para baixar o backup');
  console.log(errs.length ? errs : 'no errors');
  ok(!errs.length, 'sem erros de JavaScript');
  await b.close();
  console.log(falhas ? 'TEST FAIL: ' + falhas + ' conferências falharam' : 'Tudo certo.');
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
