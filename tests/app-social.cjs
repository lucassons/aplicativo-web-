// Duas pessoas, cada uma no seu celular, usando o app social com a planilha simulada (código v4):
// conta, conversa, foto, "visto", grupo, mural, curtida, comentário, notificações.
const { chromium } = require('playwright');
const fs = require('fs');
const zlib = require('zlib');
const { makeGas } = require('./planilha-simulada.cjs');
const gasSrc = require('./codigo-planilha.cjs');
const OUT = require('os').tmpdir() + '/forja-testes/';
require('fs').mkdirSync(OUT, { recursive: true });
const DB = 'https://script.google.com/macros/s/TESTE/exec';
// uma foto PNG pequena para mandar no chat
function png(w, h) {
  const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return ~c >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * (w * 3 + 1) + 1 + x * 3; raw[o] = 40 + x; raw[o + 1] = 120 + y; raw[o + 2] = 200; }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
(async () => {
  const b = await chromium.launch();
  const errs = [];
  // 1) o Forja cria o app com as 4 partes
  const f = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  f.on('pageerror', (e) => errs.push('forja: ' + e.message));
  await f.route(/^https?:\/\//, (r) => r.abort());
  await f.goto('file://' + require('path').resolve(__dirname, '..', 'dist', 'forja.html'));
  await f.waitForTimeout(300);
  await f.evaluate((DB) => { localStorage.clear(); localStorage.setItem('forja:askFirst', 'true'); localStorage.setItem('forja:dbList', JSON.stringify([{ id: 'db1', name: 'Banco 1', url: DB, key: 'K', admin: 'dono@app.com', def: true }])); }, DB);
  await f.reload();
  await f.waitForTimeout(400);
  await f.evaluate(() => ['app', 'db'].forEach((k) => { const x = document.querySelector('[data-part=' + k + ']'); if (!x.classList.contains('on')) x.click(); }));
  await f.fill('#quick-cmd', 'Site para o Condomínio Vila Verde em Natal, WhatsApp (84) 98888-0000');
  await f.fill('#q-p-app', 'App nível WhatsApp e Facebook para os moradores: conversas, grupos, mural com fotos, curtidas, comentários e notificações. Qualquer um pode criar grupos.');
  await f.fill('#q-p-db', 'Guardar tudo e avisar no meu e-mail.');
  await f.evaluate(() => document.getElementById('quick-go').click());
  await f.waitForSelector('#dlg-perguntas[open]', { timeout: 10000 });
  await f.evaluate(() => document.querySelector('#dlg-perguntas [data-ok]').click());
  await f.waitForSelector('#view-studio.on', { timeout: 90000 });
  await f.waitForTimeout(800);
  const html = await f.evaluate(() => F.render(F.editor.site, { mode: 'export', noPreloader: true, pwa: true }));
  fs.writeFileSync(OUT + 'social-app.html', html);
  console.log('app criado:', await f.evaluate(() => F.editor.site.meta.name + ' · ' + JSON.stringify(F.editor.site.meta.social)));
  // 2) a planilha simulada e dois celulares
  const g = makeGas(gasSrc('K', 'dono@app.com'));
  const phone = async (nome) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await ctx.addInitScript(() => { window.open = () => ({}); window.confirm = () => true; });
    await ctx.route(/^https?:\/\//, async (r) => {
      const u = r.request().url();
      if (!u.startsWith(DB)) return r.abort();
      const req = r.request();
      const res = req.method() === 'POST' ? g.post(JSON.parse(req.postData())) : g.get(Object.fromEntries(new URL(u).searchParams));
      return r.fulfill({ status: 200, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' }, body: JSON.stringify(res) });
    });
    const q = await ctx.newPage();
    q.on('pageerror', (e) => errs.push(nome + ': ' + e.message));
    await q.goto('file://' + OUT + 'social-app.html');
    await q.waitForTimeout(700);
    return q;
  };
  // espera o botão aparecer (o celular pode estar lento) e toca
  const tap = async (q, sel) => {
    await q.waitForSelector(sel, { state: 'attached', timeout: 15000 }).catch(() => {});
    return q.evaluate((s) => { const el = document.querySelector(s); if (!el) throw new Error('não achei ' + s); el.click(); }, sel);
  };
  const signup = async (q, nome, email) => {
    await tap(q, '.app-tabs [data-sx=chats]');
    await q.waitForTimeout(300);
    await tap(q, '.sx [data-sx-login]');
    await q.waitForTimeout(300);
    await tap(q, '[data-au-v=up]');
    await q.fill('.au input[name=nome]', nome);
    await q.fill('.au input[name=email]', email);
    await q.fill('.au input[name=senha]', 'senha123');
    await q.evaluate(() => { const c = document.querySelector('.au input[name=chave]'); if (c) c.value = 'K'; });
    await tap(q, '.au .au-go');
    await q.waitForTimeout(900);
  };
  const dono = await phone('dono');
  const bia = await phone('bia');
  await signup(dono, 'Carlos Síndico', 'dono@app.com');
  console.log('dono entrou e voltou para Conversas:', await dono.evaluate(() => !document.querySelector('.sx').hidden && document.querySelector('.sx').getAttribute('data-view')));
  await signup(bia, 'Bia Souza', 'bia@x.com');
  // 3) dono começa conversa com a Bia e manda texto + foto
  await tap(dono, '.sx [data-sx-new]');
  await dono.waitForTimeout(400);
  console.log('pessoas para o dono:', await dono.$$eval('.sx .sx-row b', (a) => a.map((x) => x.textContent).join(', ')));
  await tap(dono, '.sx .sx-row');
  await dono.waitForTimeout(400);
  await dono.fill('.sx [data-sx-in]', 'Oi Bia! Bem-vinda ao app do condomínio.');
  await tap(dono, '.sx [data-sx-send]');
  await dono.waitForTimeout(400);
  fs.writeFileSync(OUT + 'foto.png', png(120, 80));
  const [fc] = await Promise.all([dono.waitForEvent('filechooser'), tap(dono, '.sx [data-sx-pic]')]);
  await fc.setFiles(OUT + 'foto.png');
  await dono.waitForTimeout(600);
  await tap(dono, '.sx [data-sx-send]');
  await dono.waitForTimeout(600);
  console.log('dono vê:', await dono.$$eval('.sx .sx-msg', (a) => a.map((x) => (x.querySelector('img') ? '[foto]' : '') + (x.querySelector('p') ? x.querySelector('p').textContent : '')).join(' / ')));
  // 4) Bia vê o número de não lidas, abre e responde
  await bia.evaluate(() => document.querySelector('.sx [data-sx-close]').click());
  await bia.reload();
  await bia.waitForTimeout(900);
  console.log('Bia: não lidas na barra =', await bia.$eval('.app-tabs [data-sx-badge=chats]', (x) => (x.hidden ? 0 : x.textContent)));
  await tap(bia, '.app-tabs [data-sx=chats]');
  await bia.waitForTimeout(500);
  console.log('Bia: lista =', await bia.$$eval('.sx .sx-row', (a) => a.map((x) => x.innerText.replace(/\s+/g, ' ')).join(' | ')));
  await tap(bia, '.sx .sx-row');
  await bia.waitForTimeout(600);
  console.log('Bia lê:', await bia.$$eval('.sx .sx-msg', (a) => a.map((x) => (x.querySelector('img') ? '[foto]' : '') + (x.querySelector('p') ? x.querySelector('p').textContent : '')).join(' / ')));
  await bia.fill('.sx [data-sx-in]', 'Obrigada, Carlos!');
  await tap(bia, '.sx [data-sx-send]');
  await bia.waitForTimeout(400);
  await bia.screenshot({ path: OUT + 'e2e-bia-chat.png' });
  // 5) dono recebe a resposta (sem recarregar) e vê "visto"
  await dono.waitForTimeout(3800);
  console.log('dono recebe:', await dono.$$eval('.sx .sx-msg p', (a) => a.map((x) => x.textContent).slice(-1).join('')), '| visto (✓✓ azul):', await dono.$$eval('.sx .sx-msg.me .sx-tick.seen', (a) => a.length));
  await dono.screenshot({ path: OUT + 'e2e-dono-chat.png' });
  // 6) Bia cria um grupo e fala
  await tap(bia, '.sx [data-sx-back]');
  await bia.waitForTimeout(500);
  await tap(bia, '.sx [data-sx-newg]');
  await bia.waitForTimeout(400);
  await bia.fill('.sx [data-sx-gn]', 'Moradores do bloco B');
  await bia.evaluate(() => document.querySelectorAll('.sx input[type=checkbox]').forEach((c) => (c.checked = true)));
  await tap(bia, '.sx [data-sx-gok]');
  await bia.waitForTimeout(500);
  await bia.fill('.sx [data-sx-in]', 'Reunião do bloco hoje às 20h');
  await tap(bia, '.sx [data-sx-send]');
  await bia.waitForTimeout(400);
  await tap(dono, '.sx [data-sx-back]');
  await dono.waitForTimeout(800);
  console.log('dono vê o grupo:', await dono.$$eval('.sx .sx-row', (a) => a.map((x) => x.innerText.replace(/\s+/g, ' ')).join(' | ')));
  // 7) mural: dono publica com foto; Bia curte e comenta; dono recebe notificações
  await tap(dono, '.sx [data-sx-tab=feed]');
  await dono.waitForTimeout(500);
  await dono.fill('.sx [data-sx-pt]', 'Piscina liberada no sábado!');
  const [fc2] = await Promise.all([dono.waitForEvent('filechooser'), tap(dono, '.sx [data-sx-ppic]')]);
  await fc2.setFiles(OUT + 'foto.png');
  await dono.waitForTimeout(600);
  await tap(dono, '.sx [data-sx-pub]');
  await dono.waitForTimeout(700);
  await tap(bia, '.sx [data-sx-tab=feed]');
  await bia.waitForTimeout(700);
  console.log('Bia vê no mural:', await bia.$$eval('.sx .sx-post', (a) => a.map((x) => x.querySelector('b').textContent + ': ' + (x.querySelector('p') || {}).textContent + (x.querySelector('img:not(.sx-av)') ? ' [foto]' : '')).join(' | ')));
  await tap(bia, '.sx .sx-post [data-like]');
  await bia.waitForTimeout(400);
  await tap(bia, '.sx .sx-post [data-cmts]');
  await bia.waitForTimeout(500);
  await bia.fill('.sx [data-sx-in]', 'Oba! Vou levar as crianças.');
  await tap(bia, '.sx [data-sx-send]');
  await bia.waitForTimeout(500);
  await bia.screenshot({ path: OUT + 'e2e-bia-cmt.png' });
  await dono.evaluate(() => document.querySelector('.sx [data-sx-close]').click());
  await dono.reload();
  await dono.waitForTimeout(900);
  console.log('dono: notificações na barra =', await dono.$eval('.app-tabs [data-sx-badge=notifs]', (x) => (x.hidden ? 0 : x.textContent)));
  await tap(dono, '.app-tabs [data-sx=notifs]');
  await dono.waitForTimeout(600);
  console.log('dono: notificações =', await dono.$$eval('.sx .sx-row', (a) => a.map((x) => x.innerText.replace(/\s+/g, ' ')).join(' | ')));
  await dono.screenshot({ path: OUT + 'e2e-dono-notifs.png' });
  // 8) perfil com foto
  await tap(bia, '.sx [data-sx-tab=me]');
  await bia.waitForTimeout(400);
  const [fc3] = await Promise.all([bia.waitForEvent('filechooser'), tap(bia, '.sx [data-sx-fp]')]);
  await fc3.setFiles(OUT + 'foto.png');
  await bia.waitForTimeout(500);
  await bia.fill('.sx [data-sx-bio]', 'Moradora do bloco B');
  await tap(bia, '.sx [data-sx-save]');
  await bia.waitForTimeout(500);
  await tap(dono, '.sx [data-sx-tab=chats]');
  await dono.waitForTimeout(400);
  await tap(dono, '.sx [data-sx-new]');
  await dono.waitForTimeout(900);
  console.log('dono vê a foto e a bio da Bia:', await dono.evaluate(() => { const r = [...document.querySelectorAll('.sx .sx-row')].find((x) => /Bia/.test(x.textContent)); return !!r && /url\(/.test(r.querySelector('.sx-av').style.backgroundImage) && /bloco B/.test(r.textContent); }));
  console.log('planilha:', Object.keys(g.sheets).map((k) => k + '(' + (g.sheets[k].rows.length - 1) + ')').join(' | '));
  console.log('e-mails:', g.mails.length);
  console.log(errs.length ? errs : 'no errors');
  await b.close();
})().catch((e) => {
  console.error('TEST FAIL', e);
  process.exit(1);
});
