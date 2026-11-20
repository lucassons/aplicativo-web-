// O jeito que o Lucas vai usar: cola a ficha do Google Maps + manda fotos → site + sistema; depois outro negócio
const { chromium } = require('playwright');
const fs = require('fs');
const zlib = require('zlib');
const OUT = require('os').tmpdir() + '/forja-testes/';
require('fs').mkdirSync(OUT, { recursive: true });
function png(w, h, rgb) {
  const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return ~c >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * (w * 3 + 1) + 1 + x * 3; raw[o] = (rgb[0] + x) % 256; raw[o + 1] = (rgb[1] + y) % 256; raw[o + 2] = rgb[2]; }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
const ACADEMIA = `Academia Fit Power
4,7
(312)
Academia · R. das Flores, 120 - Centro, Natal - RN, 59010-000
Aberto ⋅ Fecha às 22:00
(84) 3222-1111
WhatsApp (84) 99111-2222
Horário
segunda-feira	05:30–22:00
terça-feira	05:30–22:00
quarta-feira	05:30–22:00
quinta-feira	05:30–22:00
sexta-feira	05:30–21:00
sábado	08:00–14:00
domingo	Fechado
Avaliações
"Ótima academia, professores atenciosos e equipamentos novos."
"Ambiente limpo, organizado e com ar-condicionado."
"Melhor academia do bairro, preço justo."`;
const PIZZA = `Pizzaria Bella Napoli
4,5 ★★★★★ (1.204)
$$ · Pizzaria
Endereço: Rua Chile, 45 - Ribeira, Natal - RN
Telefone: (84) 98111-2233`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/^https?:\/\//, (r) => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '..', 'dist', 'forja.html'));
  await p.waitForTimeout(300);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForTimeout(500);
  const files = [[200, 30, 60], [30, 160, 90], [90, 60, 200]].map((c, i) => { const f = OUT + 'foto-academia-' + i + '.png'; fs.writeFileSync(f, png(320, 220, c)); return f; });
  await p.setInputFiles('#wiz-imgs', files);
  await p.waitForTimeout(1500);
  console.log('fotos na tela de criar:', await p.evaluate(() => document.querySelectorAll('#wiz-thumbs [data-wdel]').length));
  await p.fill('#quick-cmd', ACADEMIA);
  await p.evaluate(() => document.getElementById('quick-go').click());
  await p.waitForTimeout(700);
  const asked = await p.$$eval('#dlg-perguntas[open] .ask-q > b', (a) => a.map((x) => x.textContent));
  console.log('perguntas:', asked.length ? asked.join(' | ') : 'nenhuma');
  if (asked.length) await p.evaluate(() => document.querySelector('#dlg-perguntas [data-ok]').click());
  await p.waitForSelector('#view-studio.on', { timeout: 90000 });
  await p.waitForTimeout(1200);
  const r1 = await p.evaluate(() => {
    const s = F.editor.site, m = s.meta;
    const imgs = JSON.stringify(s).match(/media:[\w-]+/g) || [];
    const web = (JSON.stringify(s).match(/https?:\/\/[^"]+\.(?:jpe?g|png|webp)/g) || []).length;
    const te = s.sections.find((x) => x.type === 'testimonials'), st = s.sections.find((x) => x.type === 'stats'), ct = s.sections.find((x) => x.type === 'contact');
    return { nome: m.name, cidade: m.city, end: m.address, tel: m.phone, wa: m.whatsapp, horario: ct && ct.data.hours, nota: st && st.data.items[0], depoimentos: te && te.data.items.map((x) => x.text.slice(0, 30) + '… — ' + x.name), sistemas: s.sections.filter((x) => F.sys.TYPES.includes(x.type)).map((x) => F.sys.kindOf(x)), fotosProprias: new Set(imgs).size, fotosDaInternet: web };
  });
  for (const [k, v] of Object.entries(r1)) console.log('  ' + k + ':', typeof v === 'string' ? v : JSON.stringify(v));
  const html = await p.evaluate(() => F.render(F.editor.site, { mode: 'export', noPreloader: true, pwa: true }));
  fs.writeFileSync(OUT + 'fluxo-academia.html', html);
  // segundo negócio, sem fotos
  await p.evaluate(() => document.querySelector('.top-nav [data-go=create]').click());
  await p.waitForTimeout(300);
  await p.fill('#quick-cmd', PIZZA);
  await p.evaluate(() => document.getElementById('quick-go').click());
  await p.waitForTimeout(700);
  if (await p.$('#dlg-perguntas[open]')) await p.evaluate(() => document.querySelector('#dlg-perguntas [data-ok]').click());
  await p.waitForSelector('#view-studio.on', { timeout: 90000 });
  await p.waitForTimeout(1200);
  const r2 = await p.evaluate(() => {
    const s = F.editor.site, m = s.meta;
    return { nome: m.name, wa: m.whatsapp, tel: m.phone, insta: m.instagram, end: m.address, fotosDaAcademia: (JSON.stringify(s).match(/media:[\w-]+/g) || []).length, sistemas: s.sections.filter((x) => F.sys.TYPES.includes(x.type)).map((x) => F.sys.kindOf(x)) };
  });
  console.log('pizzaria depois da academia:', JSON.stringify(r2));
  console.log('toast:', await p.evaluate(() => [...document.querySelectorAll('.toast')].map((t) => t.textContent).join(' | ').slice(0, 200)));
  // a academia publicada abre sem erro no celular
  const q = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
  q.on('pageerror', (e) => errs.push('site: ' + e.message));
  await q.route(/^https?:\/\//, (r) => r.abort());
  await q.goto('file://' + OUT + 'fluxo-academia.html');
  await q.waitForTimeout(900);
  console.log('site da academia: largura', await q.evaluate(() => document.documentElement.scrollWidth), '| fotos que carregaram', await q.evaluate(() => [...document.images].filter((i) => i.complete && i.naturalWidth > 0).length));
  await q.screenshot({ path: OUT + 'fluxo-academia.png' });
  console.log(errs.length ? errs : 'no errors');
  await b.close();
})().catch((e) => {
  console.error('TEST FAIL', e);
  process.exit(1);
});
