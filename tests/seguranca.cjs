// Segurança e acessibilidade dos sites e do banco de dados: o que a análise encontrou não pode voltar
const { chromium } = require('playwright');
const path = require('path');
let falhas = 0;
const ok = (c, m) => { if (!c) falhas++; console.log((c ? '✓ ' : '✗ ') + m); };

// ---- banco de dados (planilha e Supabase): administrador, privacidade e limites por site ----
for (const motor of ['planilha', 'supabase']) {
  const { makeGas } = motor === 'supabase' ? require('./supabase-emu.cjs') : require('./planilha-simulada.cjs');
  const gasSrc = motor === 'supabase' ? require('./codigo-supabase.cjs') : require('./codigo-planilha.cjs');
  const g = makeGas(gasSrc('CHAVE-SECRETA', 'direcao@escola.com'));
  const S = 'escola1';
  const R = (o) => g.post(Object.assign({ site: S }, o));
  const intruso = R({ action: 'register', nome: 'Intruso', email: 'direcao@escola.com', senha: 'qualquer1' });
  ok(!intruso.ok && intruso.erro === 'admin_chave', `[${motor}] quem só sabe o e-mail do administrador NÃO vira administrador`);
  ok(R({ action: 'register', chave: 'chute-errado', nome: 'Intruso', email: 'direcao@escola.com', senha: 'qualquer1' }).erro === 'admin_chave', `[${motor}] chave errada também é recusada`);
  const dono = R({ action: 'register', chave: 'CHAVE-SECRETA', nome: 'Direção', email: 'direcao@escola.com', senha: 'segredo123' });
  ok(dono.ok && dono.papel === 'admin', `[${motor}] o dono, com a chave certa, vira administrador`);
  const cli = R({ action: 'register', nome: 'Ana', email: 'ana@email.com', senha: 'ana12345' });
  ok(cli.ok && cli.papel === 'cliente', `[${motor}] cliente comum cria conta sem chave`);
  R({ action: 'add', siteName: 'Escola', type: 'agendamento', data: { nome: 'Maria', contato: 'maria@gmail.com', servico: 'Visita', data: '2026-12-10', hora: '09:00', dur: 30, obs: 'segredo médico' } });
  const falso = R({ action: 'register', nome: 'Falso', email: 'maria@gmail.com', senha: 'qualquer1' });
  ok(((R({ action: 'mine', token: falso.token }) || {}).rows || []).length === 0, `[${motor}] quem registra o e-mail de outra pessoa NÃO vê os pedidos dela`);
  const logada = R({ action: 'login', email: 'ana@email.com', senha: 'ana12345' });
  R({ action: 'add', token: logada.token, siteName: 'Escola', type: 'contato', data: { nome: 'Ana', contato: 'ana@email.com', obs: 'oi' } });
  ok(((R({ action: 'mine', token: logada.token }) || {}).rows || []).length === 1, `[${motor}] cada pessoa vê o que ela mesma pediu logada`);
  let barrados = 0;
  for (let i = 0; i < 45; i++) if (g.post({ action: 'add', site: 'site-do-robo', siteName: 'X', type: 'contato', data: { nome: 'bot' + i, contato: '1' } }).erro === 'limite') barrados++;
  ok(barrados > 0 && g.post({ action: 'add', site: 'outro-cliente', siteName: 'Padaria', type: 'contato', data: { nome: 'Cliente', contato: '849' } }).ok, `[${motor}] um robô lota o limite de UM site (${barrados} barrados) e os outros sites seguem normais`);
}

(async () => {
  const b = await chromium.launch();
  const errs = [];
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.on('pageerror', (e) => errs.push(e.message));
  await p.route(/^https?:\/\//, (r) => r.abort());
  await p.goto('file://' + path.resolve(__dirname, '..', 'dist', 'forja.html'));
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForTimeout(400);
  // ---- injeção de script nos sites gerados e na tela do Pix ----
  const PAYS = [
    `"><img src=x onerror="window.__xss=(window.__xss||0)+1"><svg onload="window.__xss=(window.__xss||0)+1"></svg><script>window.__xss=(window.__xss||0)+1</script>'-window.__xss=1-'`,
    `</textarea></title></style></script><img src=x onerror=window.__xss=9><!--`,
    `  '});window.__xss=(window.__xss||0)+1;({a:'`,
  ];
  let n = 0, quebrou = 0;
  for (const PAY of PAYS) {
    const htmls = await p.evaluate(async (PAY) => {
      const out = {};
      const poison = (o, d = 0) => { if (!o || typeof o !== 'object' || d > 8) return; for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'string') { if (!/^(image|images|video|q|id|type|variant|icon|nav|poster|seq|src|style|dbId|color|bg|font|class)$/i.test(k) && v.length > 1 && !/^(media:|data:|#)/.test(v)) o[k] = PAY; } else if (Array.isArray(v)) v.forEach((x, i) => { if (typeof x === 'object') poison(x, d + 1); else if (typeof x === 'string' && x.length > 1) v[i] = PAY; }); else poison(v, d + 1); } };
      for (const [niche, level, systems] of [['escola', 'avancado', ['form-matricula', 'agenda', 'chat']], ['pizzaria', 'personalizado', ['order', 'mesa']], ['loja', 'intermediario', ['shop', 'quote']]]) {
        const site = await F.gen.generate({ niche, level, name: PAY, city: PAY, whatsapp: '(84) 99999-1234', instagram: PAY, email: 'a@b.com', address: PAY, tagline: PAY, description: PAY, systems, style: 'auto', lang: 'pt-BR', skipImages: true });
        poison(site.sections.map((s) => s.data));
        Object.keys(site.meta).forEach((k) => { if (typeof site.meta[k] === 'string' && !/^(id|level|lang|whatsapp|email|appStyle|kind|niche)$/i.test(k) && site.meta[k].length > 1) site.meta[k] = PAY; });
        site.meta.name = PAY;
        site.db = { url: 'https://script.google.com/macros/s/TESTE/exec', key: 'K' };
        out[niche] = F.render(site, { mode: 'export', noPreloader: true, pwa: true, demo: { agency: PAY, wa: '(84) 99999-1234' } });
      }
      out.pix = F.lock.page({ meta: { name: PAY }, theme: { colors: {} }, sections: [] }, { price: 497, pix: { type: 'tel', key: '+5584999991234', name: PAY, city: PAY }, txid: 'FJ12ABCD', wa: '(84) 99999-1234', agency: PAY });
      return out;
    }, PAY);
    for (const [k, html] of Object.entries(htmls)) {
      n++;
      const q = await b.newPage({ viewport: { width: 390, height: 844 } });
      let dialogs = 0;
      q.on('dialog', (d) => { dialogs++; d.dismiss(); });
      await q.route(/^https?:\/\//, (r) => r.abort());
      await q.setContent(html, { waitUntil: 'load' });
      await q.waitForTimeout(500);
      await q.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 800) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 25)); } });
      const r = await q.evaluate(() => ({ exec: window.__xss || 0, el: document.querySelectorAll('img[src="x"],[onerror],[onload]').length, extra: [...document.querySelectorAll('script')].filter((s) => /^\s*window\.__xss/.test(s.textContent)).length }));
      if (r.exec || r.el || r.extra || dialogs) quebrou++;
      await q.close();
    }
  }
  ok(quebrou === 0, `nenhum script injetado rodou em ${n} páginas (3 tipos de ataque em todos os campos)`);

  // ---- acessibilidade: marcas estruturais e contraste do texto ----
  const a = await p.evaluate(async () => {
    const site = await F.gen.generate({ niche: 'barbearia', level: 'avancado', name: 'Navalha', city: 'Natal', whatsapp: '(84) 99999-1234', systems: ['agenda'], style: 'auto', lang: 'pt-BR', skipImages: true });
    site.meta.app = true; site.meta.appStyle = true;
    const html = F.render(site, { mode: 'export', noPreloader: true, pwa: true });
    const cores = [];
    for (const lv of ['basico', 'intermediario', 'avancado', 'personalizado']) for (const st of ['luxo', 'minimalista', 'organico', 'vibrante', 'corporativo', 'cinematico']) {
      if (!F.styles.STYLES[st]) continue;
      const s2 = await F.gen.generate({ niche: 'pizzaria', level: lv, name: 'X', city: 'Natal', systems: [], style: st, lang: 'pt-BR', skipImages: true });
      const css = F.render(s2, { mode: 'export', noPreloader: true });
      const m = css.match(/--bg:(#[0-9a-f]{6});--surface:(#[0-9a-f]{6});--text:(#[0-9a-f]{6});--muted:(#[0-9a-f]{6})/i);
      if (m) cores.push(Math.min(F.u.contrast(m[4], m[1]), F.u.contrast(m[4], m[2])));
    }
    return { main: /<main id="conteudo">[\s\S]*<\/main>/.test(html), unico: (html.match(/<main\b/g) || []).length, navLabels: [...html.matchAll(/<nav[^>]*aria-label="([^"]+)"/g)].map((x) => x[1]), minimo: Math.min.apply(null, cores), n: cores.length, onOrange: F.u.onColor('#ff7a1a'), onBlue: F.u.onColor('#1d4ed8') };
  });
  ok(a.main && a.unico === 1, 'o conteúdo do site fica dentro de um único <main> (leitor de tela e Google)');
  ok(new Set(a.navLabels).size === a.navLabels.length && a.navLabels.length >= 2, 'os menus têm nomes diferentes (' + a.navLabels.join(' | ') + ')');
  ok(a.minimo >= 4.5, `o cinza do texto tem contraste mínimo ${a.minimo.toFixed(2)}:1 em ${a.n} combinações de nível e estilo (precisa de 4,5)`);
  ok(a.onOrange === '#0b0b0f' && a.onBlue === '#ffffff', 'botão laranja usa texto escuro e botão azul escuro usa texto branco');

  console.log(errs.length ? errs : 'no errors');
  ok(!errs.length, 'sem erros de JavaScript');
  await b.close();
  console.log(falhas ? 'TEST FAIL: ' + falhas + ' conferências falharam' : 'Tudo certo.');
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error('TEST FAIL', e); process.exit(1); });
