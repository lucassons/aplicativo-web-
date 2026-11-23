// Perguntas do Forja: aparecem quando falta informação e as respostas mudam o app criado
const { chromium } = require('playwright');
const OUT = require('os').tmpdir() + '/forja-testes/';
require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/^https?:\/\//, (r) => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '..', 'dist', 'forja.html'));
  await p.waitForTimeout(300);
  await p.evaluate(() => {
    localStorage.clear(); localStorage.setItem('forja:askFirst', 'true');
    localStorage.setItem('forja:dbList', JSON.stringify([{ id: 'dbA', name: 'Banco da escola', url: 'https://script.google.com/macros/s/AAAA/exec', key: 'K1', admin: 'a@x.com', def: true }, { id: 'dbB', name: 'Banco 2', url: 'https://script.google.com/macros/s/BBBB/exec', key: 'K2', admin: 'b@x.com' }]));
  });
  await p.reload();
  await p.waitForTimeout(400);
  // as 4 partes, escrito à mão, sem nome do app
  await p.evaluate(() => ['app', 'db'].forEach((k) => { const x = document.querySelector('[data-part=' + k + ']'); if (!x.classList.contains('on')) x.click(); }));
  await p.fill('#quick-cmd', 'Site para uma comunidade de moradores em Natal');
  await p.fill('#q-p-app', 'Um app nível WhatsApp e Facebook para os moradores conversarem, criarem grupos e publicarem no mural.');
  await p.fill('#q-p-sys', 'Agendamento do salão de festas e formulário de cadastro de morador.');
  await p.fill('#q-p-db', 'Guardar tudo.');
  await p.evaluate(() => document.getElementById('quick-go').click());
  await p.waitForSelector('#dlg-perguntas[open]', { timeout: 10000 });
  const qs = await p.$$eval('#dlg-perguntas .ask-q > b', (a) => a.map((x) => x.textContent));
  console.log(qs.length + ' perguntas:\n  - ' + qs.join('\n  - '));
  await p.screenshot({ path: OUT + 'ask-1.png' });
  // responde
  const pick = (q, label) => p.evaluate(([q, label]) => { const card = [...document.querySelectorAll('#dlg-perguntas .ask-q')].find((c) => c.querySelector('b').textContent.includes(q)); [...card.querySelectorAll('.ask-op')].find((o) => o.textContent.includes(label)).click(); }, [q, label]);
  const type = (q, v) => p.evaluate(([q, v]) => { const card = [...document.querySelectorAll('#dlg-perguntas .ask-q')].find((c) => c.querySelector('b').textContent.includes(q)); card.querySelector('input,textarea').value = v; }, [q, v]);
  await type('nome', 'Vila Verde Conecta');
  await pick('conversar com quem', 'Todo mundo');
  await pick('criar grupos', 'Qualquer pessoa');
  await pick('publicar no mural', 'Todo mundo');
  await pick('visual', 'Natural Acolhedor');
  await pick('Cor principal', 'Azul');
  await pick('claro ou escuro', 'Escuro');
  await pick('Qual banco', 'Banco 2');
  await pick('e-mail a cada', 'Sim');
  await type('cadastros', 'Moradores: nome, apartamento, telefone, e-mail');
  await type('dias e horários', 'sexta a domingo das 10h às 22h');
  await type('perguntas no formulário', 'nome, apartamento, telefone, quantas pessoas moram');
  await p.evaluate(() => document.querySelector('#dlg-perguntas .ask-op.on') && document.querySelector('#dlg-perguntas').scrollTo(0, 99999));
  await p.screenshot({ path: OUT + 'ask-2.png' });
  await p.evaluate(() => document.querySelector('#dlg-perguntas [data-ok]').click());
  await p.waitForSelector('#view-studio.on', { timeout: 90000 });
  await p.waitForTimeout(1000);
  const r = await p.evaluate(() => {
    const s = F.editor.site, m = s.meta, bk = s.sections.find((x) => x.type === 'booking'), fm = s.sections.find((x) => x.type === 'form');
    return { nome: m.name, social: m.social, estilo: s.theme.style || '', primaria: s.theme.colors.primary, fundo: s.theme.colors.bg, banco: s.db && s.db.url.slice(-10), notify: m.notify, cadastros: (m.tables || []).map((t) => t.name + ': ' + t.fields.map((f) => f.label).join(', ')), agenda: bk ? bk.data.open + '-' + bk.data.close + ' ' + Object.keys(bk.data.days).filter((k) => bk.data.days[k]).join(' ') : '', formulario: fm ? fm.data.fields.map((f) => f.label).join(', ') : '' };
  });
  for (const [k, v] of Object.entries(r)) console.log(k + ':', typeof v === 'string' ? v : JSON.stringify(v));
  // criar de novo com os mesmos prompts: não pergunta outra vez
  await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); document.querySelector('.top-nav [data-go=create]').click(); });
  await p.waitForTimeout(300);
  await p.evaluate(() => document.getElementById('quick-go').click());
  await p.waitForTimeout(600);
  console.log('mesmos prompts → pergunta de novo?', await p.evaluate(() => !!document.querySelector('#dlg-perguntas[open]')));
  await p.waitForSelector('#view-studio.on', { timeout: 90000 });
  // prompt completo de site simples: nenhuma pergunta
  await p.evaluate(() => { document.querySelector('.top-nav [data-go=create]').click(); ['app', 'db'].forEach((k) => document.querySelector('[data-part=' + k + ']').click()); });
  await p.fill('#quick-cmd', 'Site básico para padaria Pão Bom em Natal');
  await p.evaluate(() => document.getElementById('quick-go').click());
  await p.waitForTimeout(600);
  console.log('site simples completo → pergunta?', await p.evaluate(() => !!document.querySelector('#dlg-perguntas[open]')));
  console.log(errs.length ? errs : 'no errors');
  await b.close();
})().catch((e) => {
  console.error('TEST FAIL', e);
  process.exit(1);
});
