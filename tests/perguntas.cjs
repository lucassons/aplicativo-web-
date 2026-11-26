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
  // depois de criar, as caixas ficam limpas (nada vaza para a próxima criação): escreve os MESMOS prompts de novo
  await p.evaluate(() => ['app', 'db'].forEach((k) => { const x = document.querySelector('[data-part=' + k + ']'); if (!x.classList.contains('on')) x.click(); }));
  await p.fill('#quick-cmd', 'Site para uma comunidade de moradores em Natal');
  await p.fill('#q-p-app', 'Um app nível WhatsApp e Facebook para os moradores conversarem, criarem grupos e publicarem no mural.');
  await p.fill('#q-p-sys', 'Agendamento do salão de festas e formulário de cadastro de morador.');
  await p.fill('#q-p-db', 'Guardar tudo.');
  await p.evaluate(() => document.getElementById('quick-go').click());
  await p.waitForTimeout(600);
  // cada criação é nova (nada da anterior passa): os mesmos prompts perguntam de novo, e "Criar" segue sem as respostas antigas
  const again = await p.evaluate(() => !!document.querySelector('#dlg-perguntas[open]'));
  console.log('mesmos prompts → pergunta de novo?', again);
  if (again) await p.evaluate(() => document.querySelector('#dlg-perguntas [data-ok]').click());
  await p.waitForSelector('#view-studio.on', { timeout: 90000 });
  // prompt completo de site simples: nenhuma pergunta
  await p.evaluate(() => { document.querySelector('.top-nav [data-go=create]').click(); ['app', 'db'].forEach((k) => { const x = document.querySelector('[data-part=' + k + ']'); if (x.classList.contains('on')) x.click(); }); });
  // prompt curto: o Forja pergunta o que falta (objetivo, público, serviços, diferenciais, jeito de falar)
  await p.fill('#quick-cmd', 'Site básico para padaria Pão Bom em Natal');
  await p.evaluate(() => document.getElementById('quick-go').click());
  await p.waitForTimeout(600);
  const curto = await p.evaluate(() => !!document.querySelector('#dlg-perguntas[open]'));
  console.log('site simples curto → pergunta?', curto);
  await p.evaluate(() => document.querySelector('#dlg-perguntas [data-ok]') && document.querySelector('#dlg-perguntas [data-ok]').click());
  await p.waitForSelector('#view-studio.on', { timeout: 90000 });
  // prompt completo (objetivo, público, serviços, diferenciais, tom): nenhuma pergunta
  await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); document.querySelector('.top-nav [data-go=create]').click(); });
  await p.waitForTimeout(300);
  await p.fill('#quick-cmd', 'Site para a padaria Pão Bom em Natal, no bairro de Lagoa Nova. O objetivo principal é receber encomendas de bolos e salgados pelo WhatsApp (84) 98888-1234 e mostrar o cardápio. O público são famílias do bairro e empresas que pedem café da manhã e lanche para reuniões. Serviços: pães artesanais, bolos de festa, salgados para festas, café da manhã para empresas, cestas de presente. Diferenciais: forno a lenha, pão quente toda hora, entrega no mesmo dia, 20 anos de tradição no bairro, ingredientes sem conservantes. O tom é próximo, simpático e acolhedor, com cores quentes de trigo e chocolate. Aceitamos Pix e cartão, abrimos todos os dias das 6h às 20h e queremos que o site mostre depoimentos de clientes, fotos dos produtos e o endereço no mapa para facilitar a visita.');
  await p.evaluate(() => document.getElementById('quick-go').click());
  await p.waitForTimeout(800);
  const completo = await p.evaluate(() => !!document.querySelector('#dlg-perguntas[open]'));
  console.log('site completo (prompt longo) → pergunta?', completo);
  if (completo) console.log('  ainda perguntou:', await p.$$eval('#dlg-perguntas .ask-q > b', (a) => a.map((x) => x.textContent)));
  console.log(errs.length ? errs : 'no errors');
  const bad = [];
  if (!again) bad.push('os mesmos prompts depois de criar deveriam perguntar de novo (cada criação é nova)');
  if (!curto) bad.push('prompt curto deveria perguntar');
  if (completo) bad.push('prompt completo não deveria perguntar');
  if (errs.length) bad.push('erros de JavaScript');
  console.log(bad.length ? 'FALHA: ' + bad.join(' | ') : 'Tudo certo.');
  await b.close();
  if (bad.length) process.exit(1);
})().catch((e) => {
  console.error('TEST FAIL', e);
  process.exit(1);
});
