// Trava de pagamento: o link real sai só com a tela do Pix (nada do site no ar), atualizar mantém a trava,
// "Cliente pagou — liberar" publica o site de verdade e a tela do cliente abre o site sozinha.
const { chromium } = require('playwright');
const fs = require('fs');
const http = require('http');
const path = require('path');
const OUT = require('os').tmpdir() + '/forja-testes/';
fs.mkdirSync(OUT, { recursive: true });
let falhas = 0;
const ok = (c, m) => { if (!c) falhas++; console.log((c ? '✓ ' : '✗ ') + m); };

// ---- Pix: confere com códigos que uma biblioteca independente (qrcode-pix) também gera ----
const F0 = { qrcode: () => ({}) };
new Function('window', fs.readFileSync(path.resolve(__dirname, '..', 'js', 'pix.js'), 'utf8'))({ F: F0 });
const P = F0.pix;
ok(P.crc16('123456789') === '29B1', 'Pix: CRC16 do teste padrão (29B1)');
ok(P.payload({ key: '+5584999991234', name: 'Lucas Sousa Azevedo', city: 'Natal', amount: 497, txid: 'FJ7K2M9X' }) === '00020101021126360014BR.GOV.BCB.PIX0114+55849999912345204000053039865406497.005802BR5919LUCAS SOUSA AZEVEDO6005NATAL62120508FJ7K2M9X6304893D', 'Pix: código com celular e valor igual ao da biblioteca');
ok(P.payload({ key: '12345678909', name: 'João da Silva', city: 'São Paulo', amount: 1250.5, txid: 'PEDIDO123' }) === '00020101021126330014BR.GOV.BCB.PIX01111234567890952040000530398654071250.505802BR5913JOAO DA SILVA6009SAO PAULO62130509PEDIDO1236304CFFA', 'Pix: CPF, acentos e centavos');
ok(P.payload({ key: 'lucas@exemplo.com', name: 'Padaria Pão Bom LTDA', city: 'Recife', amount: 99.9, txid: 'FJ0001' }) === '00020101021126390014BR.GOV.BCB.PIX0117lucas@exemplo.com520400005303986540599.905802BR5920PADARIA PAO BOM LTDA6006RECIFE62100506FJ00016304EE85', 'Pix: e-mail');
ok(P.normKey('cpfcnpj', '529.982.247-25').ok && !P.normKey('cpfcnpj', '111.111.111-11').ok && P.normKey('tel', '(84) 99999-1234').key === '+5584999991234' && !P.normKey('tel', '999').ok && P.normKey('email', 'A@B.com').key === 'a@b.com', 'Pix: valida CPF, celular e e-mail');

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true });
  await ctx.addInitScript(() => { window.confirm = () => true; window.open = () => ({}); });
  const errs = [];
  const commits = []; // cada publicação: arquivos enviados
  let blobs = {}, cur = [];
  const created = new Set();
  const J = (r, st, body) => r.fulfill({ status: st, headers: { 'access-control-allow-origin': '*', 'content-type': 'application/json' }, body: JSON.stringify(body) });
  await ctx.route(/^https?:\/\//, async (r) => {
    const q = r.request(), u = q.url(), m = q.method();
    if (/127\.0\.0\.1/.test(u)) return r.continue();
    if (!/api\.github\.com/.test(u)) return r.abort();
    const p = u.replace('https://api.github.com', '');
    if (p === '/user') return J(r, 200, { login: 'LucasDev' });
    if (/^\/repos\/LucasDev\/[^/]+$/.test(p) && m === 'GET') return J(r, created.has(p.split('/').pop()) ? 200 : 404, created.has(p.split('/').pop()) ? { id: 1, default_branch: 'main' } : { message: 'Not Found' });
    if (p === '/user/repos') { created.add(JSON.parse(q.postData()).name); return J(r, 201, { id: 1, default_branch: 'main' }); }
    if (/git\/ref\/heads\/main$/.test(p)) return J(r, 200, { object: { sha: 'abc' } });
    if (/git\/blobs$/.test(p)) { const id = 'b' + Object.keys(blobs).length; blobs[id] = Buffer.from(JSON.parse(q.postData()).content, 'base64'); cur.push(id); return J(r, 201, { sha: id }); }
    if (/git\/trees$/.test(p)) { const t = JSON.parse(q.postData()).tree; const files = t.map((x) => ({ path: x.path, data: blobs[x.sha] })); files.repo = p.split('/')[3]; commits.push(files); cur = []; return J(r, 201, { sha: 't1' }); }
    if (/git\/commits$/.test(p)) return J(r, 201, { sha: 'c1' });
    if (/git\/refs\/heads\/main$/.test(p)) return J(r, 200, {});
    if (/\/pages$/.test(p) && m === 'GET') return J(r, 404, {});
    if (/\/pages$/.test(p)) return J(r, 201, {});
    return J(r, 404, {});
  });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push('forja: ' + e.message));
  await p.goto('file://' + path.resolve(__dirname, '..', 'dist', 'forja.html'));
  await p.waitForTimeout(300);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('forja:pub', JSON.stringify({ host: 'github', ghToken: 'ghp_teste', nfToken: '', baseDomain: '', agency: 'Lucas Sites', agencyWa: '(84) 99999-1234' })); });
  await p.reload();
  await p.waitForTimeout(400);
  await p.fill('#quick-cmd', 'Site intermediário para barbearia Navalha de Ouro em Natal, WhatsApp (84) 98888-1111');
  await p.evaluate(() => document.getElementById('quick-go').click());
  await p.waitForSelector('#view-studio.on', { timeout: 90000 });
  await p.waitForTimeout(1200);
  await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  const heroTitle = await p.evaluate(() => F.editor.site.sections.find((s) => s.type === 'hero').data.title);

  // ---- primeiro a demonstração (link público, com o site inteiro) ----
  await p.evaluate(() => { F.publish.open(); });
  await p.waitForSelector('#dlg-pub[open]');
  await p.evaluate(() => document.querySelector('[name=pb-kind][value=demo]').click());
  await p.click('#pb-go');
  await p.waitForFunction(() => /Demonstração publicada/.test(document.getElementById('pb-res').textContent), null, { timeout: 30000 });
  const demoRepo = commits[0].repo;
  ok(commits.length === 1 && /^demo-/.test(demoRepo) && commits[0].length >= 3, 'demonstração publicada com o site inteiro (' + demoRepo + ')');
  const N0 = commits.length;
  let N1 = 0; // quantos commits extras (encerrar a demonstração)
  // ---- abrir "Publicar" no site oficial: a trava já vem ligada ----
  await p.evaluate(() => document.querySelector('#dlg-pub [data-close]').click());
  await p.evaluate(() => { F.publish.open(); });
  await p.waitForSelector('#dlg-pub[open]');
  await p.evaluate(() => document.querySelector('[name=pb-kind][value=live]').click());
  await p.waitForTimeout(200);
  ok(await p.$eval('#pb-lock', (x) => x.checked), 'site oficial: a trava de pagamento já vem ligada');
  ok(/Publicar com trava/.test(await p.$eval('#pb-go', (x) => x.textContent)), 'o botão diz "Publicar com trava de pagamento"');
  const toast = () => p.evaluate(() => [...document.querySelectorAll('.toast')].map((t) => t.textContent).join(' | '));
  // chave errada → aviso claro (nada é publicado)
  await p.fill('#pb-price', '497');
  await p.selectOption('#pb-pixtype', 'cpfcnpj');
  await p.fill('#pb-pixkey', '111.111.111-11');
  await p.fill('#pb-pixname', 'Lucas Sousa Azevedo');
  await p.fill('#pb-pixcity', 'Natal');
  await p.click('#pb-go');
  await p.waitForTimeout(300);
  ok(/CPF não confere/.test(await toast()) && commits.length === N0, 'chave Pix errada: avisa e não publica nada');
  await p.selectOption('#pb-pixtype', 'tel');
  await p.fill('#pb-pixkey', '(84) 99999-1234');
  // pré-visualização
  await p.click('#pb-lock-prev');
  await p.waitForSelector('#dlg-lockprev[open]');
  await p.waitForTimeout(400);
  const fr = p.frameLocator('#lockprev-f');
  ok(/R\$\s*497,00/.test(await fr.locator('.price b').innerText()), 'pré-visualização: mostra o valor R$ 497,00');
  await p.screenshot({ path: OUT + 'trava-previa.png' });
  await p.evaluate(() => document.querySelector('#dlg-lockprev [data-close]').click());
  // publicar travado
  await p.click('#pb-go');
  await p.waitForFunction(() => /Link travado publicado/.test(document.getElementById('pb-res').textContent), null, { timeout: 30000 });
  ok(commits.length === N0 + 1, 'publicou o link oficial no GitHub');
  const names = commits[N0].map((x) => x.path).sort();
  ok(names.every((n) => ['index.html', 'robots.txt', '.nojekyll'].includes(n)), 'TRAVADO: só foram para o ar ' + names.join(', ') + ' — nenhuma foto, vídeo ou arquivo do site');
  const lockHtml = commits[N0].find((x) => x.path === 'index.html').data.toString('utf8');
  ok(lockHtml.length < 40000, 'a tela do Pix é pequena (' + Math.round(lockHtml.length / 1024) + ' KB)');
  const siteWords = await p.evaluate(() => { const t = []; F.editor.site.sections.forEach((s) => { if (['nav', 'footer'].includes(s.type)) return; JSON.stringify(s.data, (k, v) => { if (typeof v === 'string' && v.length > 14 && !/^(media:|https?:|data:)/.test(v) && !/^[#.\w-]+$/.test(v)) t.push(v); return v; }); }); return t.slice(0, 40); });
  ok(siteWords.length > 5 && siteWords.every((w) => !lockHtml.includes(w)), 'a tela NÃO tem nenhum dos ' + siteWords.length + ' textos do site (só o nome do projeto)');
  const code = (lockHtml.match(/<textarea[^>]*>([^<]+)<\/textarea>/) || [])[1] || '';
  ok(P.check(code) && /5406497\.00/.test(code) && code.includes('+5584999991234'), 'o Pix copia e cola dentro da página está certo (CRC, valor e chave)');
  ok(/<svg/.test(lockHtml) && /Já paguei/.test(lockHtml) && /wa\.me\/5584999991234/.test(lockHtml), 'tem QR Code, botão "Já paguei" e WhatsApp do dono');
  ok(/forja-trava-v1/.test(lockHtml) && /noindex/.test(lockHtml), 'tem a marca da trava e não aparece no Google');
  ok(/pedido <b>FJ[A-Z0-9]{6}<\/b>/.test(lockHtml), 'cada cliente tem um código de pedido (FJ…)');
  const st1 = await p.evaluate(() => ({ lock: F.editor.site.publish.lock, live: F.editor.site.publish.live }));
  ok(st1.live.locked === true && st1.lock.on && st1.lock.price === 497, 'o Forja guardou: travado, R$ 497');
  ok(/Travado — aguardando o pagamento de R\$\s*497,00/.test(await p.$eval('.pb-lockst', (x) => x.textContent)), 'janela mostra "Travado — aguardando o pagamento"');
  ok(/data-unlock/.test(await p.$eval('#dlg-pub', (x) => x.innerHTML)), 'e o botão "Cliente pagou — liberar o site"');
  await p.screenshot({ path: OUT + 'trava-publicado.png' });
  // a demonstração ainda tem o site inteiro: o botão encerra
  ok(await p.$('[data-closedemo]') !== null, 'painel avisa que a demonstração continua no ar e oferece "Encerrar a demonstração"');
  await p.evaluate(() => document.querySelector('[data-closedemo]').click());
  await p.waitForFunction(() => F.editor.site.publish.demo && F.editor.site.publish.demo.closed === true, null, { timeout: 30000 });
  const dc = commits[commits.length - 1];
  const dhtml = dc.find((x) => x.path === 'index.html').data.toString('utf8');
  ok(dc.repo === demoRepo && dc.every((x) => ['index.html', 'robots.txt', '.nojekyll'].includes(x.path)) && /Demonstração encerrada/.test(dhtml) && dhtml.length < 3000, 'demonstração ENCERRADA: o mesmo link agora só mostra um aviso (' + dc.map((x) => x.path).join(', ') + ')');
  ok(!(await p.$('[data-closedemo]')), 'o botão de encerrar some depois');
  N1 = commits.length; // daqui em diante: atualizar e liberar
  // mensagem para o cliente
  await p.click('[data-copymsg]');
  await p.waitForTimeout(200);
  const clip = await p.evaluate(() => navigator.clipboard.readText());
  ok(/está pronto/.test(clip) && /Pix/.test(clip) && /github\.io/.test(clip), 'mensagem pronta para o cliente copiada (com o link)');
  // o cartão em "Minhas criações"
  await p.evaluate(() => document.querySelector('#dlg-pub [data-close]').click());
  await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.top-nav [data-go=sites]').click());
  await p.waitForTimeout(900);
  ok(/Travado até pagar/.test(await p.$eval('.site-card', (x) => x.textContent)), 'cartão em Minhas criações: "Travado até pagar · R$ 497,00"');
  await p.evaluate(() => document.querySelector('.site-card [data-act=open]').click());
  await p.waitForSelector('#view-studio.on');
  await p.waitForTimeout(800);

  // ---- atualizar mantém a trava ----
  await p.evaluate(() => { F.publish.open(); });
  await p.waitForSelector('#dlg-pub[open]');
  await p.evaluate(() => document.querySelector('[data-update=live]').click());
  await p.waitForTimeout(1500);
  ok(commits.length === N1 + 1 && commits[N1].every((x) => ['index.html', 'robots.txt', '.nojekyll'].includes(x.path)), 'Atualizar agora: continua só com a tela do Pix (trava mantida)');
  ok(await p.evaluate(() => F.editor.site.publish.live.locked === true), 'e o site continua marcado como travado');

  // ---- cliente abre o link travado: a tela do Pix; depois a liberação abre o site sozinha ----
  let served = lockHtml;
  let hits = 0;
  const srv = http.createServer((req, res) => { hits++; res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'max-age=600' }); res.end(served); });
  await new Promise((ok2) => srv.listen(8761, '127.0.0.1', ok2));
  const cli = await ctx.newPage();
  cli.on('pageerror', (e) => errs.push('cliente: ' + e.message));
  await cli.goto('http://127.0.0.1:8761/');
  await cli.waitForTimeout(500);
  ok(/liberar acesso/.test(await cli.title()) && /Seu site está pronto/.test(await cli.locator('h1').innerText()), 'cliente vê "Seu site está pronto" e a tela de pagamento');
  const w = await cli.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  ok(w[0] <= w[1], 'a tela do Pix cabe no celular (sem rolar para o lado)');
  await cli.click('#cp');
  await cli.waitForTimeout(250);
  ok(/Código copiado/.test(await cli.$eval('#cp', (x) => x.textContent)) && (await cli.evaluate(() => navigator.clipboard.readText())) === code, 'botão "Copiar código Pix" copia o código certo');
  await cli.screenshot({ path: OUT + 'trava-cliente.png', fullPage: true });
  await cli.click('#ck');
  await cli.waitForTimeout(500);
  ok(/Ainda não foi liberado/.test(await cli.$eval('#st', (x) => x.textContent)), 'antes de pagar, "Verificar agora" diz que ainda não foi liberado');

  // ---- liberar: publica o site de verdade ----
  await p.evaluate(() => { F.publish.open(); });
  await p.waitForSelector('#dlg-pub[open]');
  await p.evaluate(() => document.querySelector('[data-unlock]').click());
  await p.waitForFunction(() => F.editor.site.publish.live && F.editor.site.publish.live.locked === false, null, { timeout: 40000 });
  ok(commits.length === N1 + 2 && commits[N1 + 1].repo === commits[N0].repo, 'liberou: publicou de novo no MESMO repositório do link oficial');
  const full = commits[N1 + 1].map((x) => x.path);
  const fullHtml = commits[N1 + 1].find((x) => x.path === 'index.html').data.toString('utf8');
  console.log('  (arquivos liberados: ' + full.join(', ') + ' | título da capa: ' + JSON.stringify(heroTitle) + ' | html ' + Math.round(fullHtml.length / 1024) + ' KB | marca da trava: ' + /forja-trava-v1/.test(fullHtml) + ')');
  ok(full.length >= 3 && !/forja-trava-v1/.test(fullHtml) && fullHtml.length > 100000, 'LIBERADO: o site completo foi (' + full.length + ' arquivos, ' + Math.round(fullHtml.length / 1024) + ' KB), sem a tela do Pix');
  ok(await p.evaluate(() => { const l = F.editor.site.publish.lock; return !l.on && !!l.releasedAt; }), 'o Forja marcou como liberado');
  ok(/Liberado em/.test(await p.$eval('.pb-lockst', (x) => x.textContent)) && !(await p.$('[data-unlock]')), 'janela mostra "Liberado" e some o botão de liberar');
  // a mesma página do cliente percebe e abre o site
  served = fullHtml;
  await cli.click('#ck');
  await cli.waitForFunction(() => !document.querySelector('#ck') && document.title !== '', null, { timeout: 15000 }).catch(() => {});
  await cli.waitForTimeout(800);
  const after = await cli.evaluate(() => ({ marca: !!document.querySelector('meta[name=forja-trava-v1]') }));
  const body = await cli.content();
  ok(!after.marca && body.length > 100000 && /Navalha de Ouro/.test(body) && (await cli.locator('h1').count()) > 0 && !/liberar acesso/.test(await cli.title()), 'o cliente clica em "Verificar" e a página abre o SITE sozinha (sem ele fazer nada)');
  await cli.screenshot({ path: OUT + 'trava-liberado.png' });
  srv.close();

  console.log(errs.length ? errs : 'no errors');
  ok(!errs.length, 'sem erros de JavaScript');
  await b.close();
  console.log(falhas ? 'TEST FAIL: ' + falhas + ' conferências falharam' : 'Tudo certo.');
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
