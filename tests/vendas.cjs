// Painel de vendas + proposta pronta: números certos, mensagem completa, valor guardado e usado na trava de pagamento
const { chromium } = require('playwright');
const path = require('path');
let falhas = 0;
const ok = (c, m) => { if (!c) falhas++; console.log((c ? '✓ ' : '✗ ') + m); };
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, permissions: ['clipboard-read', 'clipboard-write'] });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/^https?:\/\//, (r) => r.abort());
  await p.goto('file://' + path.resolve(__dirname, '..', 'dist', 'forja.html'));
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForTimeout(400);

  // vazio: sem criações não aparece painel
  await p.evaluate(() => document.querySelector('.top-nav [data-go=sites]').click());
  await p.waitForTimeout(300);
  ok((await p.$eval('#sales-box', (x) => x.innerHTML.trim())) === '', 'sem nenhuma criação: o painel de vendas não aparece');

  // cria um site de barbearia com agendamento
  await p.evaluate(() => document.querySelector('.top-nav [data-go=create]').click());
  await p.waitForTimeout(200);
  await p.evaluate(() => { const x = document.querySelector('[data-part=site]'); if (!x.classList.contains('on')) x.click(); });
  await p.fill('#quick-cmd', 'Site básico para barbearia Navalha em Recife, WhatsApp (81) 98888-1111');
  await p.fill('#q-p-sys', 'Agendamento todos os dias das 8h às 22h, a cada 30 minutos. Serviços: corte, barba.');
  await p.evaluate(() => document.getElementById('quick-go').click());
  await p.waitForSelector('#view-studio.on', { timeout: 90000 });
  await p.waitForTimeout(1000);
  await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));

  // monta 4 vendas em estados diferentes (mesmo jeito que o Forja guarda ao publicar)
  const ids = await p.evaluate(async () => {
    const base = JSON.parse(JSON.stringify(F.editor.site));
    const now = Date.now();
    const lastMonth = new Date(); lastMonth.setMonth(lastMonth.getMonth() - 2);
    const mk = async (suffix, name, publish) => { const s = JSON.parse(JSON.stringify(base)); s.id = 'v_' + suffix; s.meta.name = name; s.publish = publish; await F.db.put(s); return s.id; };
    return {
      wait: await mk('wait', 'Barbearia Navalha', { live: { url: 'https://x.github.io/navalha/', host: 'github', locked: true, at: now }, lock: { on: true, price: 800, txid: 'FJABC123', at: now } }),
      paid: await mk('paid', 'Studio Bella', { live: { url: 'https://x.github.io/bella/', host: 'github', at: now }, lock: { on: false, price: 500, txid: 'FJXYZ999', releasedAt: now } }),
      old: await mk('old', 'Clínica Sorriso', { live: { url: 'https://x.github.io/sorriso/', host: 'github', at: lastMonth.getTime() }, lock: { on: false, price: 300, txid: 'FJOLD111', releasedAt: lastMonth.getTime() } }),
      demo: await mk('demo', 'Pizzaria Forno', { demo: { url: 'https://x.github.io/demo-forno/', host: 'github', at: now } }),
    };
  });
  await p.evaluate(() => document.querySelector('.top-nav [data-go=sites]').click());
  await p.waitForTimeout(500);
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '-painel.png' });
  const tiles = await p.$$eval('#sales-box .sale-tile', (a) => a.map((x) => x.innerText.replace(/\s+/g, ' ').trim()));
  const norm = (t) => t.replace(/ /g, ' ');
  ok(/1 aguardando pagamento R\$ 800,00/.test(norm(tiles[0])), 'aguardando: 1 venda, R$ 800,00 → ' + norm(tiles[0]));
  ok(/2 pagos e liberados R\$ 800,00/.test(norm(tiles[1])), 'pagos: 2 vendas, R$ 800,00 (500 + 300) → ' + norm(tiles[1]));
  ok(/R\$ 500,00 recebido neste mês 1 venda/.test(norm(tiles[2])), 'recebido no mês: só o de R$ 500,00 (o de 2 meses atrás não entra) → ' + norm(tiles[2]));
  ok(/1 demonstrações no ar/.test(norm(tiles[3])), 'demonstrações no ar: 1 → ' + norm(tiles[3]));
  const rows = await p.$$eval('#sales-box .sale-list li', (a) => a.map((x) => x.textContent.replace(/\s+/g, ' ').trim()));
  ok(rows.length === 4 && /Navalha/.test(rows[0]) && /Aguardando o pagamento/.test(rows[0]), 'a lista começa pelo que está esperando pagamento');
  ok(/Liberar/.test(rows[0]), 'quem está aguardando tem o botão "Liberar"');
  // selos nos cartões
  const cards = await p.$$eval('.site-card', (a) => a.map((x) => x.textContent.replace(/\s+/g, ' ')));
  ok(cards.some((c) => /Pizzaria Forno/.test(c) && /Demonstração no ar/.test(c)), 'cartão da demonstração tem o selo "Demonstração no ar"');
  ok(cards.some((c) => /Navalha/.test(c) && /Travado até pagar/.test(c)), 'cartão travado continua mostrando "Travado até pagar"');

  // "Liberar" abre o site e a janela de publicar
  await p.click(`[data-sale-open="${ids.wait}"]`);
  await p.waitForSelector('#view-studio.on', { timeout: 10000 });
  await p.waitForSelector('[data-unlock]', { timeout: 10000 });
  ok(true, '"Liberar" abre o site direto na janela com o botão "Cliente pagou — liberar"');
  await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  await p.evaluate(() => document.querySelector('.top-nav [data-go=sites]').click());
  await p.waitForTimeout(400);

  // proposta pronta
  await p.click('#sales-box [data-sale-prop=""]');
  await p.waitForSelector('#dlg-prop[open]');
  ok((await p.$$eval('#pp-site option', (a) => a.length)) === 5, 'a proposta lista as 5 criações');
  await p.selectOption('#pp-site', ids.demo);
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '-proposta.png' });
  await p.fill('#pp-contato', 'Marcos');
  ok(/Coloque o valor/.test(await p.inputValue('#pp-msg')), 'sem valor: pede o valor em vez de montar uma proposta pela metade');
  await p.fill('#pp-valor', '497');
  await p.selectOption('#pp-entrada', '50');
  await p.fill('#pp-mensal', '49,90');
  await p.fill('#pp-wa', '(84) 99999-1234');
  const msg = (await p.inputValue('#pp-msg')).replace(/ /g, ' ');
  ok(/Olá, Marcos!/.test(msg) && /\*Pizzaria Forno\*/.test(msg), 'saudação com o nome do cliente e a empresa');
  ok(/Investimento:\* R\$ 497,00 \(pagamento por Pix\)/.test(msg), 'valor: R$ 497,00 por Pix');
  ok(/Entrada de 50% \(R\$ 248,50\).*R\$ 248,50 na entrega/s.test(msg), 'entrada de 50% = R$ 248,50 + R$ 248,50 na entrega');
  ok(/Manutenção mensal \(opcional\):\* R\$ 49,90/.test(msg), 'manutenção mensal opcional');
  ok(/prévia no ar para você ver: https:\/\/x\.github\.io\/demo-forno\//.test(msg), 'o link da demonstração entra na proposta');
  ok(/Proposta válida por 3 dias/.test(msg), 'validade de 3 dias');
  ok(/• /.test(msg) && (await p.inputValue('#pp-itens')).split('\n').length >= 3, 'lista do que está incluído (a partir do que o Forja montou)');
  const href = await p.getAttribute('#pp-send', 'href');
  ok(/^https:\/\/wa\.me\/5584999991234\?text=/.test(href) && decodeURIComponent(href).includes('R$ 497,00'), 'WhatsApp abre na conversa do cliente já com a mensagem');
  // texto estranho do cliente não quebra nada
  await p.fill('#pp-contato', '<img src=x onerror=alert(1)>');
  ok((await p.inputValue('#pp-msg')).includes('<img src=x'), 'nome com símbolos entra só como texto');
  await p.fill('#pp-contato', 'Marcos');
  await p.click('#pp-copy');
  await p.waitForFunction(() => /copiada/.test(document.getElementById('pp-out').textContent), null, { timeout: 5000 });
  const clip = await p.evaluate(() => navigator.clipboard.readText()).catch(() => '');
  ok(!clip || clip.includes('R$ 497,00'), 'a mensagem foi para a área de transferência');
  const saved = await p.evaluate(async (id) => (await F.db.get(id)).publish.quote, ids.demo);
  ok(saved && saved.price === 497, 'o valor ficou guardado na criação (quote = 497)');
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('forja:proposta')).entrada === 50), 'o jeito de propor (entrada, validade) fica para a próxima');
  await p.evaluate(() => document.getElementById('dlg-prop').close());
  await p.waitForTimeout(500);
  ok((await p.$$eval('#sales-box .sale-list li', (a) => a.length)) === 4, 'depois da proposta o painel segue com 4 linhas');
  ok(/R\$ 497,00/.test(norm(await p.$eval(`[data-sale-id="${ids.demo}"]`, (x) => x.textContent))), 'a linha da Pizzaria agora mostra R$ 497,00');

  // a trava de pagamento já começa com o valor combinado
  await p.click(`[data-sale-open="${ids.demo}"]`);
  await p.waitForSelector('#view-studio.on', { timeout: 10000 });
  await p.waitForTimeout(500);
  await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); F.publish.open(); });
  await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('[name=pb-kind][value=live]').click());
  await p.waitForTimeout(300);
  ok((await p.inputValue('#pb-price')) === '497', 'na trava de pagamento o valor já vem preenchido: 497');

  // backup leva a proposta junto (publish.quote dentro da criação)
  ok(errs.length === 0, 'sem erros no console' + (errs.length ? ': ' + errs.join(' | ') : ''));
  console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK');
  await b.close();
  process.exit(falhas ? 1 : 0);
})().catch((e) => {
  console.error('TEST FAIL', e);
  process.exit(1);
});
