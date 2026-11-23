// "Executar comando" no estúdio, num app (como o do print) e num site
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 3).join(' < ')));
  await p.route(/^https?:\/\//, (r) => r.abort());
  await p.goto('file://' + require('path').resolve(__dirname, '..', 'dist', 'forja.html'));
  await p.waitForTimeout(300);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForTimeout(400);
  const make = async (parts, main, app) => {
    await p.evaluate(() => document.querySelector('.top-nav [data-go=create]').click());
    await p.waitForTimeout(200);
    await p.evaluate((parts) => ['site', 'app', 'sys', 'db', 'site'].forEach((k) => { const x = document.querySelector('[data-part=' + k + ']'); if (parts.includes(k) !== x.classList.contains('on')) x.click(); }), parts);
    await p.fill('#quick-cmd', main);
    if (app) await p.fill('#q-p-app', app);
    await p.evaluate(() => document.getElementById('quick-go').click());
    await p.waitForTimeout(700);
    if (await p.$('#dlg-perguntas[open]')) await p.evaluate(() => document.querySelector('#dlg-perguntas [data-skip]').click());
    await p.waitForSelector('#view-studio.on', { timeout: 90000 });
    await p.waitForTimeout(1800);
    await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  };
  const run = async (cmd) => {
    await p.evaluate(() => { const t = document.querySelector('[data-tab=ai]') || [...document.querySelectorAll('.tabs button,[data-tab]')].find((x) => /comando/i.test(x.textContent)); t.click(); });
    await p.waitForTimeout(300);
    const has = await p.$('#cmd-in');
    if (!has) return 'SEM CAIXA DE COMANDO';
    await p.fill('#cmd-in', cmd);
    await p.evaluate(() => document.getElementById('cmd-run').click());
    await p.waitForTimeout(900);
    return await p.evaluate(() => (document.getElementById('cmd-log') || {}).innerText || '(nada)');
  };
  for (const [parts, main, app] of [[['app', 'db'], 'Projeto Peof em Natal', 'App nível WhatsApp e Facebook com conversas, grupos e mural'], [['site', 'sys'], 'Site avançado para barbearia Navalha em Natal, WhatsApp (84) 98888-1111', '']]) {
    await make(parts, main, app);
    console.log('\n### ' + parts.join('+') + ' — ' + (await p.evaluate(() => F.editor.site.meta.name)));
    for (const c of ['mude a cor para verde', 'fundo preto', 'título: Bem-vindo ao nosso espaço', 'adicione uma seção de galeria', 'adicione agendamento', 'tire a seção de depoimentos', 'mude o whatsapp para (84) 97777-0000', 'deixe mais luxuoso', 'troque o estilo para minimalista', 'adicione conversas', 'tire o mural', 'ligue o login', 'adicione avisos', 'mude o nome do app para Peof', 'tire os grupos', 'coloque a barra de baixo', 'transforme em app', 'adicione cadastro de alunos (nome, turma, telefone)', 'avisar no meu email']) {
      const out = (await run(c)).replace(/\s+/g, ' ').slice(0, 150);
      console.log('  ' + c.padEnd(40) + ' → ' + out);
    }
  }
  console.log(errs.length ? errs : 'no errors');
  await b.close();
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
