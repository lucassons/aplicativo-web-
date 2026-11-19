/* Forja — os dois botões especiais do estúdio:
   "Adicionar sistema" (agendamento, reservas, pedidos, orçamento) e
   "Banco de dados" (planilha do Google que guarda tudo, grátis e sem limite de créditos). */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = u.esc;
  const I = (n) => F.icon(n, 'class="ic"');
  const E = () => F.editor;

  /* ================= Banco de dados (Google Planilhas + Apps Script) ================= */
  function newKey() {
    const a = new Uint8Array(12);
    (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => (a[i] = Math.random() * 256));
    return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // a chave secreta do painel: a mesma do site (se já ligado) ou a guardada no Forja
  function keyFor(site) {
    if (site && site.db && site.db.key) return site.db.key;
    let k = u.store.get('dbKey', '');
    if (!k) {
      k = newKey();
      u.store.set('dbKey', k);
    }
    return k;
  }
  const validUrl = (v) => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/(exec|dev)$/.test(String(v || '').trim());

  function script(key) {
    return `// Forja — banco de dados dos seus sites (Google Planilhas)
// Guarda agendamentos, reservas, pedidos, orçamentos e mensagens.
// Cole em Extensões → Apps Script e publique como "App da Web" (Qualquer pessoa).
const CHAVE = '${key}'; // senha do painel do Forja — não mostre para ninguém
const ABA = 'Registros';
const COLS = ['Recebido em', 'Site', 'Tipo', 'Nome', 'Contato', 'Serviço / itens', 'Data', 'Hora', 'Duração (min)', 'Pessoas', 'Total', 'Observações', 'Status', 'Resumo', 'ID do site', 'Saída'];

function aba_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(ABA);
  if (!sh) {
    sh = ss.insertSheet(ABA);
    sh.appendRow(COLS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, COLS.length).setFontWeight('bold');
  }
  return sh;
}
function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
// texto puro (evita fórmulas e datas automáticas)
function t_(v) {
  v = v == null ? '' : String(v).slice(0, 3000);
  return v === '' ? '' : "'" + v;
}
function linhas_() {
  const sh = aba_();
  const n = sh.getLastRow();
  return n < 2 ? [] : sh.getRange(2, 1, n - 1, COLS.length).getDisplayValues();
}
function min_(h) {
  const p = String(h || '').split(':');
  return (Number(p[0]) || 0) * 60 + (Number(p[1]) || 0);
}
function ocupados_(site, dia) {
  return linhas_().filter(function (r) {
    return r[14] === site && r[6] === dia && r[7] && /agendamento|reserva/.test(r[2]) && r[12] !== 'cancelado';
  });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    if (!e.postData || String(e.postData.contents || '').length > 20000) return json_({ ok: false, erro: 'grande' });
    const p = JSON.parse(e.postData.contents);
    if (p.action !== 'add') return json_({ ok: false, erro: 'acao' });
    if (['agendamento', 'reserva', 'pedido', 'orcamento', 'contato', 'formulario'].indexOf(String(p.type)) < 0) return json_({ ok: false, erro: 'tipo' });
    // no máximo 40 registros por minuto (protege contra robôs)
    const cache = CacheService.getScriptCache();
    const slot = 'rl' + Math.floor(Date.now() / 60000);
    const n0 = Number(cache.get(slot) || 0);
    if (n0 >= 40) return json_({ ok: false, erro: 'limite' });
    cache.put(slot, String(n0 + 1), 120);
    const d = p.data || {};
    if (d.data && d.hora) {
      const ini = min_(d.hora), fim = ini + (Number(d.dur) || 30);
      const n = ocupados_(String(p.site), String(d.data)).filter(function (r) {
        const a = min_(r[7]), b = a + (Number(r[8]) || 30);
        return ini < b && a < fim;
      }).length;
      if (n >= (Number(d.cap) || 1)) return json_({ ok: false, erro: 'ocupado' });
    }
    aba_().appendRow([new Date(), t_(p.siteName), t_(p.type), t_(d.nome), t_(d.contato), t_(d.servico || d.itens || d.servicos), t_(d.data), t_(d.hora), t_(d.dur), t_(d.pessoas), t_(d.total), t_(d.obs || d.descricao || d.prazo), 'novo', t_(d.resumo), t_(p.site), t_(d.saida)]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, erro: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const q = (e && e.parameter) || {};
  if (q.action === 'busy') {
    return json_({ busy: ocupados_(String(q.site), String(q.date)).map(function (r) { return { h: r[7], dur: Number(r[8]) || 0, n: 1 }; }) });
  }
  const dono = q.key === CHAVE;
  if (q.action === 'list') {
    if (!dono) return json_({ ok: false, erro: 'chave' });
    const rows = linhas_().slice(-300).reverse().map(function (r) {
      return { quando: r[0], site: r[1], tipo: r[2], nome: r[3], contato: r[4], item: r[5], data: r[6], hora: r[7], pessoas: r[9], total: r[10], obs: r[11], status: r[12], saida: r[15] };
    });
    return json_({ ok: true, rows: rows, planilha: SpreadsheetApp.getActiveSpreadsheet().getUrl() });
  }
  return json_({ ok: true, forja: 1, dono: dono, planilha: dono ? SpreadsheetApp.getActiveSpreadsheet().getUrl() : '' });
}
`;
  }
  const q = (url, params) => url + (url.includes('?') ? '&' : '?') + new URLSearchParams(params).toString();
  async function ping(url, key) {
    const r = await fetch(q(url, { action: 'ping', key }));
    return r.json();
  }
  async function list(url, key) {
    const r = await fetch(q(url, { action: 'list', key }));
    return r.json();
  }
  const blocked = () => (window.FORJA_ARTIFACT ? ' No link do Claude a internet fica bloqueada: ligue aqui mesmo e teste pelo forja.html no Chrome.' : '');

  function dbDialog() {
    let d = $('#dlg-db');
    if (d) return d;
    d = document.createElement('dialog');
    d.id = 'dlg-db';
    d.className = 'dlg';
    d.innerHTML = `<div class="dlg-in">
<header><h2>${I('database')}Banco de dados</h2><button class="ib" data-close title="Fechar">${I('x')}</button></header>
<p class="hint">Guarda os <b>agendamentos, reservas, pedidos, orçamentos e mensagens</b> do site numa planilha do Google. É grátis, não usa créditos e não tem limite de sites. Com ele ligado, os horários já marcados somem sozinhos da agenda do site.</p>
<div class="db-st" id="db-status"></div>
<section><h3>1. Crie uma planilha</h3><p class="hint">Entre na sua conta Google e abra <b>sheets.new</b>. Pode dar o nome do cliente (ex.: “Agenda Navalha de Ouro”). Uma planilha pode servir vários sites.</p><div class="row-btns"><a class="btn-s" href="https://sheets.new" target="_blank" rel="noopener">${I('external')}Abrir sheets.new</a></div></section>
<section><h3>2. Cole o código</h3><p class="hint">Na planilha, toque em <b>Extensões → Apps Script</b>. Apague o que estiver escrito, cole o código abaixo e clique no disquete (Salvar).</p><textarea id="db-code" class="code" readonly rows="5"></textarea><div class="row2"><button type="button" class="btn-s" id="db-copy">${I('copy')}Copiar código</button><button type="button" class="btn-s" id="db-dl">${I('download')}Baixar código</button></div></section>
<section><h3>3. Publique</h3><p class="hint">No Apps Script: <b>Implantar → Nova implantação</b> → na engrenagem escolha <b>App da Web</b> → “Executar como”: <b>Eu</b> → “Quem pode acessar”: <b>Qualquer pessoa</b> → <b>Implantar</b>. O Google pede autorização: escolha sua conta → <b>Avançado</b> → <b>Acessar</b> (o código é seu).</p></section>
<section><h3>4. Cole o link aqui</h3><p class="hint">Copie a <b>URL do app da Web</b> (termina em <code>/exec</code>).</p><input id="db-url" class="inp" placeholder="https://script.google.com/macros/s/…/exec" autocomplete="off"><label class="tog" style="margin-top:10px"><input type="checkbox" id="db-all"><span></span>Usar esta planilha também nos próximos sites</label><div class="row2"><button type="button" class="btn-s" id="db-test">${I('zap')}Testar</button><button type="button" class="btn-s primary" id="db-save">${I('check')}Ligar neste site</button></div><p class="test-out" id="db-out"></p></section>
<section id="db-rows-box"><h3>Recebidos</h3><div class="row2"><button type="button" class="btn-s" id="db-refresh">${I('redo')}Atualizar</button><a class="btn-s" id="db-sheet" target="_blank" rel="noopener" hidden>${I('external')}Abrir planilha</a></div><div id="db-rows" class="db-rows"></div></section>
<div class="row-btns"><button type="button" class="btn-s danger" id="db-off">${I('x')}Desligar deste site</button></div>
</div>`;
    document.body.appendChild(d);
    d.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]') || e.target === d) d.close();
    });
    const out = (t, ok) => {
      const o = $('#db-out');
      o.textContent = t;
      o.className = 'test-out ' + (ok ? 'ok' : 'err');
    };
    $('#db-copy', d).onclick = async () => {
      const ta = $('#db-code', d);
      try {
        await navigator.clipboard.writeText(ta.value);
        u.toast('Código copiado ✓');
      } catch (e) {
        ta.focus();
        ta.select();
        try {
          document.execCommand('copy') ? u.toast('Código copiado ✓') : u.toast('Segure no texto → Selecionar tudo → Copiar.', 'warn', 5000);
        } catch (er) {
          u.toast('Segure no texto → Selecionar tudo → Copiar.', 'warn', 5000);
        }
      }
    };
    $('#db-dl', d).onclick = () => u.saveFile('forja-banco-de-dados.gs.txt', $('#db-code', d).value, 'text/plain');
    $('#db-test', d).onclick = async () => {
      const url = $('#db-url', d).value.trim();
      if (!validUrl(url)) return out('Esse link não parece o do Apps Script. Ele começa com https://script.google.com/macros/s/ e termina em /exec.');
      out('Testando…', true);
      try {
        const r = await ping(url, keyFor(E().site));
        if (!r || !r.forja) return out('Respondeu, mas não é o código do Forja. Cole o código do passo 2 e publique de novo.');
        if (!r.dono) return out('Funciona, mas a senha é de outro código. Copie o código do passo 2 de novo, cole e faça uma nova implantação.');
        out('Funcionando ✓ Planilha encontrada.', true);
      } catch (e) {
        out('Não consegui falar com a planilha.' + (blocked() || ' Confira se escolheu “Qualquer pessoa” em “Quem pode acessar”.'));
      }
    };
    $('#db-save', d).onclick = () => {
      const url = $('#db-url', d).value.trim();
      if (!validUrl(url)) return out('Cole o link do App da Web (termina em /exec).');
      const key = keyFor(E().site);
      E().change(() => (E().site.db = { url, key }), '', true);
      if ($('#db-all', d).checked) u.store.set('dbDefault', { url, key });
      else if ((u.store.get('dbDefault', null) || {}).url === url) u.store.del('dbDefault');
      fill();
      out('Ligado neste site ✓ Agendamentos, pedidos e mensagens vão para a planilha.', true);
      rows();
    };
    $('#db-off', d).onclick = () => {
      E().change(() => delete E().site.db, '', true);
      u.toast('Banco de dados desligado deste site.');
      fill();
    };
    $('#db-refresh', d).onclick = () => rows();
    return d;
  }
  const TIPO = { agendamento: 'Agendamento', reserva: 'Reserva', pedido: 'Pedido', orcamento: 'Orçamento', contato: 'Mensagem' };
  async function rows() {
    const box = $('#db-rows');
    const site = E().site;
    if (!site || !site.db) return (box.innerHTML = '');
    box.innerHTML = '<p class="hint">Carregando…</p>';
    try {
      const r = await list(site.db.url, site.db.key);
      if (!r.ok) return (box.innerHTML = `<p class="hint">${r.erro === 'chave' ? 'A senha não confere: cole o código do passo 2 de novo e faça uma nova implantação.' : 'Não consegui ler a planilha.'}</p>`);
      const sh = $('#db-sheet');
      if (r.planilha) {
        sh.href = r.planilha;
        sh.hidden = false;
      }
      const mine = r.rows.filter((x) => !x.site || x.site === site.meta.name);
      box.innerHTML = mine.length
        ? mine
            .slice(0, 60)
            .map((x) => `<div class="db-row"><b>${esc(TIPO[x.tipo] || x.tipo)}</b><span>${esc([x.data, x.hora].filter(Boolean).join(' · ') || x.quando)}</span><div>${esc(x.nome)} · ${esc(x.contato)}</div>${x.item ? `<small>${esc(x.item)}</small>` : ''}${x.total ? `<small>Total: ${esc(x.total)}</small>` : ''}${x.obs ? `<small>${esc(x.obs)}</small>` : ''}</div>`)
            .join('')
        : '<p class="hint">Nada recebido ainda. Quando alguém agendar ou pedir pelo site publicado, aparece aqui.</p>';
    } catch (e) {
      box.innerHTML = `<p class="hint">Não consegui ler a planilha.${blocked()}</p>`;
    }
  }
  function fill() {
    const d = dbDialog();
    const site = E().site;
    const key = keyFor(site);
    $('#db-code', d).value = script(key);
    const def = u.store.get('dbDefault', null);
    $('#db-url', d).value = (site && site.db && site.db.url) || (def && def.url) || '';
    $('#db-all', d).checked = !!(def && def.url && def.url === $('#db-url', d).value);
    $('#db-status', d).innerHTML = site && site.db ? `<span class="pill ok">${I('check')}Este site está ligado à planilha</span>` : `<span class="pill">${I('database')}Este site ainda não está ligado</span>`;
    $('#db-rows-box', d).hidden = !(site && site.db);
    $('#db-off', d).hidden = !(site && site.db);
    $('#db-out', d).textContent = '';
  }
  function openDb() {
    const d = dbDialog();
    fill();
    d.showModal();
    if (E().site && E().site.db) rows();
  }

  /* ================= Adicionar sistema ================= */
  function sysDialog() {
    let d = $('#dlg-sys');
    if (d) return d;
    d = document.createElement('dialog');
    d.id = 'dlg-sys';
    d.className = 'dlg';
    document.body.appendChild(d);
    d.addEventListener('input', (e) => {
      if (e.target.id !== 'sys-find') return;
      const q = u.norm(e.target.value);
      d.querySelectorAll('.sys-k').forEach((b) => (b.hidden = q && !u.norm(b.dataset.find).includes(q)));
      d.querySelectorAll('[data-cat]').forEach((c) => (c.hidden = !c.querySelector('.sys-k:not([hidden])') || (!!q && c.hasAttribute('data-rec'))));
    });
    d.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]') || e.target === d) return d.close();
      const b = e.target.closest('[data-kind]');
      if (!b) return;
      d.close();
      add(b.dataset.kind);
    });
    return d;
  }
  function openSys() {
    const d = sysDialog();
    const site = E().site;
    const rec = F.sys.suggest(site.meta.archetype);
    const has = site.sections.filter((s) => F.sys.TYPES.includes(s.type)).map((s) => F.sys.kind(F.sys.kindOf(s)).name);
    const card = (k) => `<button type="button" class="sys-k${rec.includes(k.id) ? ' rec' : ''}" data-kind="${k.id}" data-find="${esc((k.name + ' ' + k.desc).toLowerCase())}"><span class="sk-ic">${I(k.icon)}</span><span class="sk-tx"><b>${esc(k.name)}${rec.includes(k.id) ? '<em>Recomendado</em>' : ''}</b><small>${esc(k.desc)}</small></span></button>`;
    const recs = F.sys.KINDS.filter((k) => rec.includes(k.id));
    const cats = (F.sys2 ? F.sys2.CATS : [['agenda', 'Sistemas', 'calendar']]).map(([id, name, ic]) => {
      const list = F.sys.KINDS.filter((k) => (k.cat || 'agenda') === id);
      return list.length ? `<div class="sys-cat" data-cat><div class="sys-cat-h">${I(ic)}${esc(name)}</div><div class="sys-kinds">${list.map(card).join('')}</div></div>` : '';
    });
    d.innerHTML = `<div class="dlg-in">
<header><h2>${I('calendar')}Adicionar sistema</h2><button class="ib" data-close title="Fechar">${I('x')}</button></header>
<p class="hint">O sistema funciona dentro do site publicado: o cliente agenda, compra, pede orçamento ou se inscreve, e tudo chega pronto no <b>WhatsApp</b> do negócio. Ligando o <b>Banco de dados</b>, também fica salvo numa planilha.</p>
<input class="inp" id="sys-find" placeholder="Procurar sistema (ex.: loja, agenda, inscrição)…" autocomplete="off">
${recs.length ? `<div class="sys-cat" data-cat data-rec><div class="sys-cat-h">${I('star')}Recomendados para ${esc(site.meta.nicheLabel)}</div><div class="sys-kinds">${recs.map(card).join('')}</div></div>` : ''}
${cats.join('')}
<div class="sys-more">${I('message')}<div><b>Precisa de outro sistema?</b><small>Peça aqui no chat do Claude (ex.: “quero um sistema de rifa”, “controle de estoque”, “área de membros”) que eu crio e coloco nesta lista. Enquanto isso, o <b>Formulário personalizado</b> resolve quase tudo.</small></div></div>
${has.length ? `<p class="hint">Já no site: <b>${esc(has.join(', '))}</b>.</p>` : ''}
${!site.meta.whatsapp ? `<p class="hint warn">${I('whatsapp')}Coloque o WhatsApp do negócio na aba <b>Dados</b> para os pedidos chegarem nele.</p>` : ''}
</div>`;
    d.showModal();
  }
  function add(id) {
    const ed = E();
    let s;
    ed.change(() => {
      s = F.sys.addTo(ed.site, id);
      ed.openSid = s.id;
    }, '', true);
    ed.setTab('sections');
    setTimeout(() => ed.post && ed.post({ type: 'scrollTo', sid: s.id }), 700);
    u.toast(`“${F.sys.kind(id).name}” adicionado. Ajuste os serviços, horários e preços no painel.`, 'ok', 5000);
  }

  const thumb = (v) => (!v ? '' : /^media:/.test(v) ? F.media.url(v.slice(6)) : v);
  function shopPanel(s) {
    const d = s.data;
    const top = ['title', 'subtitle', 'categories', 'sizesDefault', 'currency'].map((k) => F.editor.fieldHTML(k, d[k], k, d)).join('');
    const items = (d.items || [])
      .map((p, i) => {
        const P = `items.${i}`;
        return `<div class="pm-it${p.soldOut ? ' out' : ''}"><button type="button" class="pm-th" data-act="pick-image" data-path="${P}.image" title="Trocar foto" style="background-image:url('${esc(thumb(p.image))}')">${p.image ? '' : I('image')}</button><div class="pm-f"><input data-path="${P}.name" value="${esc(p.name)}" placeholder="Nome do produto"><div class="pm-row"><label>Preço<input type="number" step="any" data-kind="num" data-path="${P}.price" value="${esc(p.price || 0)}"></label><label>Antes (promo)<input type="number" step="any" data-kind="num" data-path="${P}.oldPrice" value="${esc(p.oldPrice || 0)}"></label></div><div class="pm-row"><label>Categoria<input data-path="${P}.category" value="${esc(p.category || '')}"></label><label>Tamanhos<input data-path="${P}.sizes" value="${esc(p.sizes || '')}"></label></div><label class="pm-l">Cores<input data-path="${P}.colors" value="${esc(p.colors || '')}"></label><div class="pm-tg"><label class="tog"><input type="checkbox" data-kind="bool" data-path="${P}.isNew"${p.isNew ? ' checked' : ''}><span></span>Novo</label><label class="tog"><input type="checkbox" data-kind="bool" data-path="${P}.soldOut"${p.soldOut ? ' checked' : ''}><span></span>Esgotado</label><span class="acts"><button type="button" class="ib" data-act="up-item" data-path="${P}" title="Subir">${I('chevron-up')}</button><button type="button" class="ib" data-act="down-item" data-path="${P}" title="Descer">${I('chevron-down')}</button><button type="button" class="ib" data-act="del-item" data-path="${P}" title="Excluir produto">${I('trash')}</button></span></div></div></div>`;
      })
      .join('');
    const rest = ['delivery', 'pickup', 'fee', 'minimum', 'payment', 'button', 'nav', 'label'].map((k) => (k in d ? F.editor.fieldHTML(k, d[k], k, d) : '')).join('');
    return `<div class="pm">${top}<div class="sep"></div><div class="ph">Produtos (${(d.items || []).length})</div>
<label class="btn-gen btn-wide pm-add">${I('upload')}Chegou novidade? Envie as fotos<input type="file" accept="image/*" multiple data-shopadd="${s.id}" class="vh-file"></label>
<p class="hint">Cada foto vira um produto novo, no começo da loja e com a etiqueta “Novo”. Depois é só colocar o nome e o preço. Para pôr no ar, toque em <b>Atualizar site</b>.</p>
<div class="row2"><button type="button" class="btn-s" data-act="add-item" data-path="items">${I('plus')}Produto sem foto</button><button type="button" class="btn-s" data-shopold="${s.id}">${I('x')}Tirar “Novo” de todos</button></div>
<div class="pm-list">${items}</div><div class="sep"></div><div class="ph">Entrega e pagamento</div>${rest}</div>`;
  }
  document.addEventListener('change', async (e) => {
    const el = e.target;
    if (!el.hasAttribute || !el.hasAttribute('data-shopadd') || !el.files) return;
    const ed = F.editor;
    const s = ed.site.sections.find((x) => x.id === el.dataset.shopadd);
    const files = Array.from(el.files).filter((f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic|avif)$/i.test(f.name));
    el.value = '';
    if (!s || !files.length) return;
    u.toast(`Guardando ${files.length} ${files.length > 1 ? 'fotos' : 'foto'}…`, 'ok', 1500);
    const refs = [];
    for (const f of files) {
      try {
        refs.push('media:' + (await F.media.put(await ed.fileToBlob(f, 1400))));
      } catch (err) {
        u.toast('Não consegui usar “' + f.name + '”', 'err', 3000);
      }
    }
    const d = s.data;
    const cat = String(d.categories || '').split(',').map((x) => x.trim()).filter(Boolean)[0] || '';
    ed.change(() => {
      const n0 = (d.items || []).length;
      const fresh = refs.map((ref, i) => ({ name: (F.i18n.code(ed.site.meta.lang) === 'en' ? 'New item ' : F.i18n.code(ed.site.meta.lang) === 'es' ? 'Novedad ' : 'Novidade ') + (n0 + i + 1), price: 0, oldPrice: 0, category: cat, sizes: d.sizesDefault || '', colors: '', image: ref, q: '', desc: '', isNew: true, soldOut: false }));
      d.items = fresh.concat(d.items || []);
    }, '', true);
    u.toast(`${refs.length} ${refs.length > 1 ? 'produtos novos' : 'produto novo'} na loja ✓ Agora coloque nome e preço.`, 'ok', 5000);
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-shopold]');
    if (!b) return;
    const ed = F.editor;
    const s = ed.site.sections.find((x) => x.id === b.dataset.shopold);
    if (s) ed.change(() => (s.data.items || []).forEach((p) => (p.isNew = false)), '', true);
  });

  F.sysui = { openDb, openSys, script, keyFor, validUrl, ping, shopPanel };
})();

// atalhos que aparecem dentro do painel (aba Dados)
document.addEventListener('click', (e) => {
  if (!window.F || !F.sysui || !F.editor || !F.editor.site) return;
  if (e.target.closest('[data-quick-sys]')) F.sysui.openSys();
  if (e.target.closest('[data-quick-db]')) F.sysui.openDb();
  if (e.target.closest('[data-retext]')) {
    const ed = F.editor;
    F.u.ask('Reescrever os textos prontos (títulos, serviços, perguntas…) no idioma do site? Textos que você mudou à mão também são trocados — dá para desfazer.', 'Reescrever').then((ok) => {
      if (!ok) return;
      ed.change(() => F.gen.rewriteTexts(ed.site, ed.site.seed), '', true);
      F.u.toast('Textos reescritos no idioma do site ✓');
    });
  }
});

