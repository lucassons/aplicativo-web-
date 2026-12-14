// Firebase (terceira reserva): a janela do Forja liga e testa; no site, se planilha/Supabase falham, o pedido vai para o Firestore;
// horário marcado no Firebase some da agenda e ninguém marca o mesmo horário duas vezes. O Firestore é simulado (regras incluídas).
// dia de amanhã nos agendamentos: “hoje” perto da noite quase não tem horário livre (o teste dependia da hora)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { makeGas } = require('./planilha-simulada.cjs');
const gasSrc = require('./codigo-planilha.cjs');
const OUT = require('os').tmpdir() + '/forja-testes/';
fs.mkdirSync(OUT, { recursive: true });
const A = 'https://script.google.com/macros/s/PRINCIPAL/exec';
const PROJ = 'loja-teste-1a2b3', KEY = 'AIzaSyTESTEKEY_0123456789abcdefghij';
let fails = 0;
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA ') + m); if (!c) fails++; };

// ---- Firestore simulado: mesmas regras do texto F.fb.RULES (criar sim; ler só ocupados; atualizar/apagar nunca) ----
function makeFirestore(mode) {
  const docs = { registros: {}, ocupados: {} };
  const base = '/v1/projects/' + PROJ + '/databases/(default)/documents';
  const REG = ['site', 'siteName', 'tipo', 'nome', 'contato', 'item', 'data', 'hora', 'dur', 'pessoas', 'total', 'obs', 'resumo', 'saida', 'criado'];
  const OCU = ['site', 'data', 'hora', 'dur', 'n'];
  const S = (f, k) => f[k] && f[k].stringValue;
  const err = (status, st, message) => ({ status, body: { error: { code: status, status: st, message } } });
  function rulesOk(col, f) {
    const keys = Object.keys(f);
    if (col === 'registros') {
      if (!keys.every((k) => REG.includes(k)) || !['site', 'tipo', 'nome', 'criado'].every((k) => keys.includes(k))) return false;
      return [['site', 80], ['tipo', 20], ['nome', 200], ['contato', 200], ['obs', 2000], ['resumo', 2000], ['item', 800]].every(([k, n]) => !(k in f) || (typeof S(f, k) === 'string' && S(f, k).length <= n));
    }
    if (col === 'ocupados') return keys.every((k) => OCU.includes(k)) && S(f, 'data') && S(f, 'data').length === 10 && S(f, 'hora') && S(f, 'hora').length === 5 && (S(f, 'site') || '').length <= 80;
    return false;
  }
  return {
    docs,
    handle(method, url, bodyText) {
      const u = new URL(url);
      if (!u.pathname.startsWith(base)) return err(404, 'NOT_FOUND', 'projeto');
      if (u.searchParams.get('key') !== KEY) return err(400, 'INVALID_ARGUMENT', 'API key not valid. Please pass a valid API key.');
      const rest = u.pathname.slice(base.length);
      if (method === 'GET' && /^\/ocupados\/[\w-]+$/.test(rest)) {
        const d = docs.ocupados[rest.split('/')[2]];
        return d ? { status: 200, body: { name: 'x', fields: d } } : err(404, 'NOT_FOUND', 'Document not found');
      }
      if (method === 'GET') return err(403, 'PERMISSION_DENIED', 'Missing or insufficient permissions.');
      const body = JSON.parse(bodyText || '{}');
      if (rest === ':runQuery') {
        const q = body.structuredQuery || {};
        const col = (q.from || [{}])[0].collectionId;
        if (col !== 'ocupados') return err(403, 'PERMISSION_DENIED', 'Missing or insufficient permissions.');
        const fl = q.where ? (q.where.compositeFilter ? q.where.compositeFilter.filters : [q.where]) : [];
        const out = Object.entries(docs.ocupados).filter(([, f]) => fl.every((x) => S(f, x.fieldFilter.field.fieldPath) === x.fieldFilter.value.stringValue)).map(([id, f]) => ({ document: { name: base + '/ocupados/' + id, fields: f }, readTime: 'x' }));
        return { status: 200, body: out.length ? out : [{ readTime: 'x' }] };
      }
      if (rest === ':commit') {
        const staged = [];
        for (const w of body.writes || []) {
          const m = /\/documents\/(registros|ocupados)\/([\w-]+)$/.exec(w.update.name);
          if (!m) return err(403, 'PERMISSION_DENIED', 'Missing or insufficient permissions.');
          const [, col, id] = m;
          const exists = !!docs[col][id] || staged.some((s) => s.col === col && s.id === id);
          // regras: gravar por cima de um documento que já existe é "update" → negado; modo 'precond' devolve o erro do próprio Firestore
          if (exists) return mode === 'precond' ? err(409, 'ALREADY_EXISTS', 'Document already exists') : err(403, 'PERMISSION_DENIED', 'Missing or insufficient permissions.');
          if (!rulesOk(col, w.update.fields || {})) return err(403, 'PERMISSION_DENIED', 'Missing or insufficient permissions.');
          staged.push({ col, id, f: w.update.fields });
        }
        staged.forEach((s) => (docs[s.col][s.id] = s.f));
        return { status: 200, body: { writeResults: staged.map(() => ({})), commitTime: 'x' } };
      }
      return err(404, 'NOT_FOUND', 'x');
    },
  };
}
async function wire(ctx, fs_, extra) {
  await ctx.route(/^https?:\/\//, async (r) => {
    const req = r.request();
    const url = req.url();
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS' };
    if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    if (url.startsWith('https://firestore.googleapis.com/')) {
      const res = fs_.handle(req.method(), url, req.postData());
      return r.fulfill({ status: res.status, headers: Object.assign({ 'content-type': 'application/json' }, cors), body: JSON.stringify(res.body) });
    }
    if (extra) { const e = await extra(r, req, url, cors); if (e !== false) return; }
    return r.abort();
  });
}

(async () => {
  const b = await chromium.launch();
  const errs = [];

  /* ===== 1) a janela do Forja ===== */
  const fsA = makeFirestore('rules');
  const ctxF = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await wire(ctxF, fsA);
  const f = await ctxF.newPage();
  f.on('pageerror', (e) => errs.push('forja: ' + e.message));
  await f.goto('file://' + path.resolve(__dirname, '..', 'dist', 'forja.html'));
  await f.waitForTimeout(300);
  await f.evaluate(() => localStorage.clear());
  await f.reload();
  await f.waitForTimeout(400);
  await f.evaluate(() => { const x = document.querySelector('[data-part=site]'); if (x && !x.classList.contains('on')) x.click(); });
  await f.fill('#quick-cmd', 'Site básico para barbearia Navalha em Recife, WhatsApp (81) 98888-1111');
  await f.fill('#q-p-sys', 'Agendamento todos os dias das 8h às 22h, a cada 30 minutos. Serviços: corte, barba.');
  await f.evaluate(() => document.getElementById('quick-go').click());
  await f.waitForSelector('#view-studio.on', { timeout: 90000 });
  await f.waitForTimeout(800);
  await f.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); F.sysui.openDb(); });
  await f.waitForTimeout(300);
  ok(await f.isVisible('#db-fb summary'), 'janela do banco tem a seção do Firebase');
  await f.click('#db-fb summary');
  ok((await f.inputValue('#fb-rules')).includes('allow create') && (await f.inputValue('#fb-rules')).includes('allow read, update, delete: if false'), 'regras prontas para copiar (só criar; ler/apagar negado)');
  // testes de erro
  await f.fill('#fb-p', 'AB');
  await f.fill('#fb-k', 'curta');
  await f.click('#fb-test');
  await f.waitForTimeout(200);
  ok(/ID do projeto/.test(await f.textContent('#fb-out')), 'ID inválido explica o que fazer');
  await f.fill('#fb-p', PROJ);
  await f.fill('#fb-k', 'AIzaSyCHAVE_ERRADA_0123456789abcdef');
  await f.click('#fb-test');
  await f.waitForFunction(() => !/Testando/.test(document.querySelector('#fb-out').textContent), null, { timeout: 8000 });
  ok(/chave da API não confere/i.test(await f.textContent('#fb-out')), 'chave errada: mensagem clara → ' + (await f.textContent('#fb-out')).slice(0, 60));
  await f.fill('#fb-k', KEY);
  await f.click('#fb-test');
  await f.waitForFunction(() => !/Testando/.test(document.querySelector('#fb-out').textContent), null, { timeout: 8000 });
  ok(/Funcionando/.test(await f.textContent('#fb-out')) && Object.keys(fsA.docs.registros).length === 1, 'teste real: leu os horários e gravou 1 registro de teste');
  const test0 = Object.values(fsA.docs.registros)[0];
  ok(test0.tipo.stringValue === 'teste', 'o registro de teste está marcado como "teste"');
  await f.evaluate(() => (document.getElementById('fb-all').checked = true));
  await f.click('#fb-save');
  await f.waitForTimeout(300);
  const fbSite = await f.evaluate(() => F.editor.site.fb);
  ok(fbSite && fbSite.p === PROJ && fbSite.k === KEY, 'ligado neste site: site.fb = projeto + chave');
  ok(/Firebase ligado/.test(await f.textContent('#fb-status')), 'selo "Firebase ligado neste site"');
  ok(await f.evaluate(() => !!JSON.parse(localStorage.getItem('forja:fbDefault') || 'null')), 'guardado como padrão para os próximos sites');
  // o site publicado carrega o Firestore na política de segurança e a configuração
  await f.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  const html = await f.evaluate(() => F.render(F.editor.site, { mode: 'export', noPreloader: true }));
  ok(/connect-src[^;]*https:\/\/firestore\.googleapis\.com/.test(html), 'política de segurança do site libera só o Firestore');
  ok(html.includes('"fb":{"p":"' + PROJ + '"'), 'configuração do Firebase está no site');
  // site sem Firebase não tem nada dele
  const html0 = await f.evaluate(() => { const s = JSON.parse(JSON.stringify(F.editor.site)); delete s.fb; return F.render(s, { mode: 'export', noPreloader: true }); });
  ok(!/"fb":\{/.test(html0), 'sem Firebase ligado: nada dele no site');
  // um valor mal formado é ignorado no site (nada injetado)
  const html1 = await f.evaluate(() => { const s = JSON.parse(JSON.stringify(F.editor.site)); s.fb = { p: 'x"</script><script>alert(1)</script>', k: 'AIza' }; return F.render(s, { mode: 'export', noPreloader: true }); });
  ok(!/alert\(1\)/.test(html1) && !/"fb":\{/.test(html1), 'projeto/chave inventados não entram no site');
  fs.writeFileSync(OUT + 'firebase-site.html', html);
  // um site novo já nasce com o Firebase padrão ("usar também nos próximos sites")
  await f.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  await f.evaluate(() => { window.__barb = JSON.parse(JSON.stringify(F.editor.site)); });
  await f.evaluate(() => document.querySelector('.top-nav [data-go=create]').click());
  await f.waitForTimeout(300);
  await f.evaluate(() => { ['site', 'db'].forEach((k) => { const x = document.querySelector('[data-part=' + k + ']'); if (!x.classList.contains('on')) x.click(); }); });
  await f.fill('#quick-cmd', 'Site básico para a loja de roupas Bella Moda em Natal, WhatsApp (84) 98888-2222');
  await f.fill('#q-p-db', 'Guardar os pedidos.');
  await f.evaluate(() => document.getElementById('quick-go').click());
  await f.waitForFunction(() => /bella/i.test((window.F.editor.site && window.F.editor.site.meta && window.F.editor.site.meta.name) || ''), null, { timeout: 90000 });
  await f.waitForTimeout(1200);
  const novo = await f.evaluate(() => F.editor.site.fb || null);
  ok(novo && novo.p === PROJ && novo.k === KEY, 'site novo (loja Bella Moda) já nasce com o Firebase padrão ligado');
  await f.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));

  /* ===== 2) o site publicado: planilha cai → Firebase (nos dois jeitos de o Firestore recusar uma vaga repetida) ===== */
  for (const mode of ['rules', 'precond']) {
    const fsx = makeFirestore(mode);
    const gA = makeGas(gasSrc('K', 'a@x.com'));
    let caiu = true;
    const mk = async () => {
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
      await ctx.addInitScript(() => { window.open = () => ({}); });
      await wire(ctx, fsx, async (r, req, url, cors) => {
        if (!url.startsWith(A)) return false;
        if (caiu) { await r.fulfill({ status: 500, body: '<html>Erro do Google</html>' }); return true; }
        const res = req.method() === 'POST' ? gA.post(JSON.parse(req.postData())) : gA.get(Object.fromEntries(new URL(url).searchParams));
        await r.fulfill({ status: 200, headers: Object.assign({ 'content-type': 'application/json' }, cors), body: JSON.stringify(res) });
        return true;
      });
      const pg = await ctx.newPage();
      pg.on('pageerror', (e) => errs.push('app: ' + e.message));
      await pg.goto('file://' + OUT + 'firebase-site-' + mode + '.html');
      await pg.waitForTimeout(700);
      return pg;
    };
    // este site usa a planilha A + Firebase
    const page = await f.evaluate(([A]) => { const s = JSON.parse(JSON.stringify(window.__barb)); s.db = { url: A, key: 'K', admin: 'a@x.com' }; return F.render(s, { mode: 'export', noPreloader: true }); }, [A]);
    fs.writeFileSync(OUT + 'firebase-site-' + mode + '.html', page);
    const pick = async (q) => {
      await q.evaluate(() => (document.querySelectorAll('form.sys-card [data-day]')[1] || document.querySelector('form.sys-card [data-day]')).click());
      await q.waitForTimeout(700);
      return q.evaluate(() => { const x = document.querySelector('form.sys-card [data-time]:not([disabled])'); x.click(); return x.getAttribute('data-time'); });
    };
    const send = async (q, nome) => {
      await q.evaluate((nome) => { const fm = document.querySelector('form.sys-card'); fm.elements.nome.value = nome; fm.elements.tel.value = '81999990000'; }, nome);
      await q.waitForTimeout(2600);
      await q.evaluate(() => document.querySelector('form.sys-card .sys-go').click());
      await q.waitForTimeout(1500);
    };
    const q1 = await mk();
    const q2 = await mk(); // o outro cliente abre a agenda ao mesmo tempo
    const t1 = await pick(q1);
    const t2 = await pick(q2);
    ok(t1 === t2, `[${mode}] os dois clientes escolheram o mesmo horário (${t1})`);
    await send(q1, 'Ana');
    const regs = Object.values(fsx.docs.registros);
    ok(regs.length === 1 && regs[0].nome.stringValue === 'Ana' && regs[0].tipo.stringValue === 'agendamento', `[${mode}] planilha caiu → o pedido da Ana foi para o Firebase`);
    ok(Object.keys(fsx.docs.ocupados).length === 1, `[${mode}] o horário ${t1} virou "ocupado" no Firebase`);
    ok(await q1.evaluate(() => !document.querySelector('form.sys-card [data-done]').hidden), `[${mode}] a Ana vê a tela de sucesso`);
    // o Bruno ainda via o horário livre: o Firebase recusa a vaga repetida
    await send(q2, 'Bruno');
    ok(Object.keys(fsx.docs.registros).length === 1 && Object.keys(fsx.docs.ocupados).length === 1, `[${mode}] o Bruno NÃO conseguiu marcar o mesmo horário (nada gravado a mais)`);
    ok(await q2.evaluate(() => document.querySelector('form.sys-card [data-done]').hidden), `[${mode}] o Bruno não vê "sucesso"`);
    ok(await q2.evaluate(() => /ocupado|já foi|indispon|taken|reservad|choose another|escolha outro/i.test(document.querySelector('form.sys-card').textContent)), `[${mode}] o Bruno recebe o aviso de horário ocupado`);
    // quem abrir a agenda agora vê o horário da Ana ocupado (lido do Firebase)
    const q3 = await mk();
    await q3.evaluate(() => (document.querySelectorAll('form.sys-card [data-day]')[1] || document.querySelector('form.sys-card [data-day]')).click());
    await q3.waitForTimeout(900);
    const livres = await q3.$$eval('form.sys-card [data-time]', (a) => a.filter((x) => !x.disabled).map((x) => x.getAttribute('data-time')));
    ok(!livres.includes(t1) && livres.length > 3, `[${mode}] novo visitante: o horário ${t1} aparece ocupado e o resto livre`);
    // formulário de contato também vai para o Firebase quando só ele está no ar
    ok(Object.values(fsx.docs.registros).every((d) => !('senha' in d)), `[${mode}] nenhum campo estranho foi gravado`);
    // planilha volta: tudo segue normal (vai para a planilha, não para o Firebase)
    caiu = false;
    const antes = Object.keys(fsx.docs.registros).length;
    const q4 = await mk();
    const t4 = await pick(q4);
    await send(q4, 'Carla');
    ok(Object.keys(fsx.docs.registros).length === antes && gA.sheets.Registros && gA.sheets.Registros.rows.length - 1 >= 1, `[${mode}] planilha voltou → o pedido da Carla (${t4}) foi para a planilha, o Firebase só ficou de reserva`);
    for (const pg of [q1, q2, q3, q4]) await pg.context().close();
  }

  /* ===== 3) só Firebase (sem planilha nem Supabase) ===== */
  {
    const fsx = makeFirestore('rules');
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
    await ctx.addInitScript(() => { window.open = () => ({}); });
    await wire(ctx, fsx);
    const page = await f.evaluate(() => { const s = JSON.parse(JSON.stringify(window.__barb)); delete s.db; return F.render(s, { mode: 'export', noPreloader: true }); });
    fs.writeFileSync(OUT + 'firebase-so.html', page);
    const q = await ctx.newPage();
    q.on('pageerror', (e) => errs.push('app: ' + e.message));
    await q.goto('file://' + OUT + 'firebase-so.html');
    await q.waitForTimeout(700);
    await q.evaluate(() => (document.querySelectorAll('form.sys-card [data-day]')[1] || document.querySelector('form.sys-card [data-day]')).click());
    await q.waitForTimeout(700);
    await q.evaluate(() => document.querySelector('form.sys-card [data-time]:not([disabled])').click());
    await q.evaluate(() => { const fm = document.querySelector('form.sys-card'); fm.elements.nome.value = 'Diego'; fm.elements.tel.value = '81988887777'; });
    await q.waitForTimeout(2600);
    await q.evaluate(() => document.querySelector('form.sys-card .sys-go').click());
    await q.waitForTimeout(1500);
    ok(Object.values(fsx.docs.registros).some((d) => d.nome.stringValue === 'Diego'), 'só Firebase ligado: o agendamento do Diego foi gravado');
    await ctx.close();
  }

  console.log(errs.length ? errs : 'no errors');
  console.log(fails ? fails + ' FALHA(S)' : 'TUDO OK');
  await b.close();
  process.exit(fails ? 1 : 0);
})().catch((e) => {
  console.error('TEST FAIL', e);
  process.exit(1);
});
