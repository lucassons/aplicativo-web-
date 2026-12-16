// Nome, tipo de negócio e cidade escritos de vários jeitos no prompt (com maiúsculas, “em” no meio do nome, palavras como “Estilo”)
const { chromium } = require('playwright');
const path = require('path');
let fails = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fails++; };
const CASOS = [
  ['Site para o Condomínio Vila Verde em Natal, WhatsApp (84) 98888-0000', 'Condomínio Vila Verde', 'condomínio', 'Natal'],
  ['Site da Barbearia Navalha de Ouro em Recife', 'Barbearia Navalha de Ouro', 'barbearia', 'Recife'],
  ['site para barbearia Navalha em Recife', 'Navalha', 'barbearia', 'Recife'],
  ['Site do Restaurante Sabor da Terra', 'Restaurante Sabor da Terra', 'restaurante', ''],
  ['Site para a Academia Corpo em Forma em Natal', 'Academia Corpo em Forma', 'academia', 'Natal'],
  ['Site para o Studio Bella em Natal', 'Studio Bella', 'studio', 'Natal'],
  ['Site para a Loja de Roupas Estilo Fino em Natal', 'Loja de Roupas Estilo Fino', 'loja de roupas', 'Natal'],
  ['Site para Mercadinho do Zé em Natal', 'Mercadinho do Zé', 'mercadinho', 'Natal'],
  ['Site para a Cor de Rosa Doces em Natal', 'Cor de Rosa Doces', 'confeitaria', 'Natal'],
  ['Site Avançado Para Clínica Vida Em Natal', 'Clínica Vida', 'clínica', 'Natal'],
  ['Site para Escola Municipal Horizonte em Natal', 'Escola Municipal Horizonte', 'escola municipal', 'Natal'],
  ['Site para o Hotel Mar Azul em Porto de Galinhas', 'Hotel Mar Azul', 'hotel', 'Porto de Galinhas'],
  ['Site intermediário para clínica odontológica Sorriso Feliz em Natal estilo luxo cor azul', 'Sorriso Feliz', 'clínica odontológica', 'Natal'],
  ['Site para escola em Natal, aulas em Inglês', '', 'escola', 'Natal'],
  ['Site para clínica odontológica em Natal especialista em Ortodontia', '', 'clínica odontológica especialista em Ortodontia', 'Natal'],
  ['Site para escola de idiomas em Recife com aulas em Inglês e Espanhol', '', 'escola de idiomas', 'Recife'],
  ['Site para Hamburgueria Estilo Burger em Natal, estilo cinematico', 'Hamburgueria Estilo Burger', 'hamburgueria', 'Natal'],
];
(async () => {
  const b = await chromium.launch();
  const f = await b.newPage();
  const errs = [];
  f.on('pageerror', (e) => errs.push(e.message));
  await f.route(/^https?:\/\//, (r) => r.abort());
  await f.goto('file://' + path.resolve(__dirname, '..', 'dist', 'forja.html'));
  await f.waitForTimeout(300);
  for (const [cmd, nome, nicho, cidade] of CASOS) {
    const r = await f.evaluate((c) => { const x = F.cmd.parseCreate(c); return { nome: x.input.name || '', nicho: x.input.niche || '', cidade: x.input.city || '', estilo: x.input.style || '' }; }, cmd);
    ok(r.nome === nome && r.nicho === nicho && r.cidade === cidade, `“${cmd}” → nome “${r.nome}”, tipo “${r.nicho}”, cidade “${r.cidade}”`);
  }
  const est = await f.evaluate(() => F.cmd.parseCreate('Site para Hamburgueria Estilo Burger em Natal, estilo cinematico').input.style);
  ok(est === 'cinematico', 'o “estilo cinematico” escrito depois continua valendo (' + est + ')');
  ok(!errs.length, 'sem erros de JavaScript');
  await b.close();
  console.log(fails ? 'TEST FAIL (' + fails + ')' : 'Tudo certo.');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
