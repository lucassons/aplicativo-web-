/* Forja — os dois botões especiais do estúdio:
   "Adicionar sistema" (agendamento, reservas, pedidos, orçamento) e
   "Banco de dados" (planilha do Google que guarda tudo, grátis e sem limite de créditos). */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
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
  /* ---------- vários bancos de dados salvos (cada um com um nome) ---------- */
  function dbs() {
    let L = u.store.get('dbList', null);
    if (!Array.isArray(L)) L = [];
    // o banco que já existia (versões antigas do Forja) entra na lista como "Banco 1"
    const d0 = u.store.get('dbDefault', null);
    if (d0 && d0.url && !L.some((x) => x.url === d0.url)) {
      L.forEach((x) => (x.def = false));
      L.unshift({ id: 'db' + (L.length + 1), name: 'Banco ' + (L.length + 1), url: d0.url, key: d0.key, admin: d0.admin || '', def: true });
      u.store.set('dbList', L);
    } else if (!u.store.get('dbList', null)) u.store.set('dbList', L);
    return L;
  }
  function dbsSave(L) {
    u.store.set('dbList', L);
    const d0 = L.find((x) => x.def);
    if (d0) u.store.set('dbDefault', { url: d0.url, key: d0.key, admin: d0.admin || '' });
    else u.store.del('dbDefault');
  }
  function dbUpsert(e) {
    const L = dbs();
    let x = L.find((y) => y.url === e.url);
    if (!x) {
      x = { id: 'db' + Date.now().toString(36), name: '' };
      L.push(x);
    }
    Object.assign(x, { url: e.url, key: e.key, admin: e.admin || '' });
    x.name = (e.name || x.name || 'Banco ' + L.length).slice(0, 40);
    if (e.def || L.length === 1) L.forEach((y) => (y.def = y === x));
    dbsSave(L);
    return x;
  }
  // o banco escolhido (pelo id), ou o padrão
  function dbPick(id) {
    const L = dbs();
    return L.find((x) => x.id === id) || L.find((x) => x.def) || null;
  }
  const dbOf = (x) => (x ? Object.assign({ url: x.url, key: x.key, dbId: x.id }, x.admin ? { admin: x.admin } : {}) : null);
  const isSupa = (v) => /^https:\/\/[\w-]+\.supabase\.(co|in)\/functions\/v1\/[\w-]+\/?$/.test(String(v || '').trim()) || /^https:\/\/[\w.-]+\/functions\/v1\/[\w-]+\/?$/.test(String(v || '').trim());
  const validUrl = (v) => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/(exec|dev)$/.test(String(v || '').trim()) || isSupa(v);
  const motorOf = (v) => (isSupa(v) ? 'supabase' : 'planilha');
  // código da função do Supabase: a mesma lógica da planilha
  const supaCode = (key, admin) => F.supaCode(script(key, admin));
  const shortUrl = (v) => (isSupa(v) ? 'Supabase · ' + String(v).replace(/^https:\/\//, '').split('.')[0] : 'Planilha · ' + String(v).replace(/^https:\/\/script\.google\.com\/macros\/s\//, '').slice(0, 10));

  function script(key, admin) {
    const adm = String(admin || '').toLowerCase().replace(/[^a-z0-9@._+-]/g, '');
    return `// Forja — banco de dados dos seus sites e apps (Google Planilhas) · versão 5
// Guarda agendamentos, reservas, pedidos, orçamentos e formulários,
// os cadastros (alunos, clientes, produtos…), os avisos do app,
// as conversas, os grupos, o mural (curtidas e comentários) e os perfis,
// e cuida do login dos apps: contas, senhas protegidas e permissões.
// Cole em Extensões → Apps Script e publique como "App da Web" (Qualquer pessoa).
const VERSAO = 6;
const CHAVE = '${key}'; // senha do painel do Forja — não mostre para ninguém
const ADMIN = '${adm}'; // e-mail do administrador dos apps (vira "admin" ao criar a conta)
const ABA = 'Registros';
const COLS = ['Recebido em', 'Site', 'Tipo', 'Nome', 'Contato', 'Serviço / itens', 'Data', 'Hora', 'Duração (min)', 'Pessoas', 'Total', 'Observações', 'Status', 'Resumo', 'ID do site', 'Saída', 'Usuário'];
const STATUS = ['novo', 'em análise', 'aguardando documentação', 'aprovado', 'recusado', 'concluído', 'cancelado'];
const PAPEIS = ['cliente', 'equipe', 'admin'];

function folha_(nome, cols) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(nome);
  if (!sh) {
    sh = ss.insertSheet(nome);
    sh.appendRow(cols);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, cols.length).setFontWeight('bold');
  } else if (sh.getLastColumn() < cols.length) {
    sh.getRange(1, 1, 1, cols.length).setValues([cols]);
  }
  return sh;
}
function aba_() { return folha_(ABA, COLS); }
function usuarios_() { return folha_('Usuários', ['Criado em', 'Site', 'Nome', 'E-mail', 'Papel', 'Sal', 'Senha (protegida)', 'Ativo']); }
function avisos_() { return folha_('Comunicados', ['Publicado em', 'Site', 'Título', 'Texto', 'Para', 'Autor']); }
function historico_() { return folha_('Histórico', ['Quando', 'Site', 'Linha', 'De', 'Para', 'Por']); }
function indice_() { return folha_('Cadastros', ['Site', 'Cadastro', 'Aba']); }
function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
// texto puro (evita fórmulas e datas automáticas)
function t_(v) {
  v = v == null ? '' : String(v).slice(0, 3000);
  return v === '' ? '' : "'" + v;
}
function valores_(sh, ncol) {
  const n = sh.getLastRow();
  return n < 2 ? [] : sh.getRange(2, 1, n - 1, ncol).getDisplayValues();
}
function linhas_() { return valores_(aba_(), COLS.length); }
function min_(h) {
  const p = String(h || '').split(':');
  return (Number(p[0]) || 0) * 60 + (Number(p[1]) || 0);
}
function ocupados_(site, dia) {
  return linhas_().filter(function (r) {
    return r[14] === site && r[6] === dia && r[7] && /agendamento|reserva/.test(r[2]) && r[12] !== 'cancelado';
  });
}
function limite_(chave, max, seg) {
  const c = CacheService.getScriptCache();
  const n = Number(c.get(chave) || 0);
  if (n >= max) return true;
  c.put(chave, String(n + 1), seg);
  return false;
}

// ---------- login: contas, senhas protegidas e sessões ----------
function hex_(b) {
  return b.map(function (x) { return ('0' + ((x + 256) % 256).toString(16)).slice(-2); }).join('');
}
function hash_(sal, senha) {
  let h = sal + '|' + senha;
  for (let i = 0; i < 300; i++) h = hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, h + sal, Utilities.Charset.UTF_8));
  return h;
}
function email_(v) {
  v = String(v || '').trim().toLowerCase();
  return /^[^@\\s]{1,64}@[^@\\s]{1,190}\\.[a-z]{2,}$/.test(v) ? v : '';
}
function contas_(site) {
  return valores_(usuarios_(), 8).map(function (r, i) {
    return { linha: i + 2, site: r[1], nome: r[2], email: r[3], papel: r[4], sal: r[5], hash: r[6], ativo: r[7] !== 'não' };
  }).filter(function (u) { return u.site === site; });
}
function conta_(site, email) {
  return contas_(site).filter(function (u) { return u.email === email; })[0] || null;
}
function abrir_(u, site) {
  const tk = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  CacheService.getScriptCache().put('s_' + tk, JSON.stringify({ email: u.email, site: site }), 21600);
  return { ok: true, token: tk, nome: u.nome, papel: u.papel, email: u.email };
}
// quem está logado (o papel é lido de novo da planilha a cada pedido)
function quem_(p) {
  const tk = String(p.token || '');
  if (tk.length < 30) return null;
  const raw = CacheService.getScriptCache().get('s_' + tk);
  if (!raw) return null;
  const s = JSON.parse(raw);
  if (s.site !== String(p.site || '')) return null;
  const u = conta_(s.site, s.email);
  return u && u.ativo ? u : null;
}
function equipe_(u) { return !!u && (u.papel === 'admin' || u.papel === 'equipe'); }
function nega_() { return json_({ ok: false, erro: 'permissao' }); }

function add_(p, site) {
  if (['agendamento', 'reserva', 'pedido', 'orcamento', 'contato', 'formulario'].indexOf(String(p.type)) < 0) return json_({ ok: false, erro: 'tipo' });
  // no máximo 40 registros por minuto (protege contra robôs)
  if (limite_('rl_' + site + '_' + Math.floor(Date.now() / 60000), 40, 120)) return json_({ ok: false, erro: 'limite' });
  const d = p.data || {};
  if (d.data && d.hora) {
    // ab = hora de abrir (em minutos) quando o horário passa da meia-noite: 00:30 vem depois das 23:30
    const ab = Number(d.ab) || 0;
    const nm = function (m) { return ab && m < ab ? m + 1440 : m; };
    const ini = nm(min_(d.hora)), fim = ini + (Number(d.dur) || 30);
    const n = ocupados_(site, String(d.data)).filter(function (r) {
      const a = nm(min_(r[7])), b = a + (Number(r[8]) || 30);
      return ini < b && a < fim;
    }).length;
    if (n >= (Number(d.cap) || 1)) return json_({ ok: false, erro: 'ocupado' });
  }
  const u = quem_(p);
  aba_().appendRow([new Date(), t_(p.siteName), t_(p.type), t_(d.nome), t_(d.contato), t_(d.servico || d.itens || d.servicos), t_(d.data), t_(d.hora), t_(d.dur), t_(d.pessoas), t_(d.total), t_(d.obs || d.descricao || d.prazo), 'novo', t_(d.resumo), t_(site), t_(d.saida), u ? t_(u.email) : '']);
  if (p.aviso) avisar_(p, d);
  return json_({ ok: true });
}
// avisa no e-mail do administrador quando chega algo novo (no máximo 60 por dia)
function avisar_(p, d) {
  if (!ADMIN || typeof MailApp === 'undefined') return;
  if (limite_('ml' + new Date().toDateString(), 60, 86400)) return;
  try {
    const linhas = [
      'Nome: ' + (d.nome || '-'),
      'Contato: ' + (d.contato || '-'),
      d.servico || d.itens || d.servicos ? 'Pedido: ' + (d.servico || d.itens || d.servicos) : '',
      d.data ? 'Data: ' + d.data + (d.hora ? ' às ' + d.hora : '') : '',
      d.total ? 'Total: ' + d.total : '',
      d.obs || d.descricao ? 'Detalhes: ' + (d.obs || d.descricao) : '',
      '',
      'Planilha: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
    ].filter(function (x) { return x !== ''; }).join('\\n');
    const nomes = { agendamento: 'um agendamento', reserva: 'uma reserva', pedido: 'um pedido', orcamento: 'um orçamento', contato: 'uma mensagem', formulario: 'um formulário' };
    MailApp.sendEmail(ADMIN, 'Chegou ' + (nomes[p.type] || 'um registro') + ' — ' + String(p.siteName || 'site').slice(0, 60), String(p.siteName || '') + '\\n\\n' + linhas);
  } catch (err) {}
}

// ---------- cadastros: uma aba por cadastro (Alunos, Clientes, Produtos…) ----------
function nomeAba_(n) { return String(n || '').replace(/[\\[\\]*?:\\/\\\\']/g, ' ').replace(/\\s+/g, ' ').trim().slice(0, 90); }
function cadastro_(site, siteName, nome, campos, criar) {
  nome = String(nome || '').trim().slice(0, 60);
  if (!nome) return null;
  const idx = indice_();
  const lista = valores_(idx, 3);
  let aba = '';
  lista.forEach(function (r) { if (r[0] === site && r[1] === nome) aba = r[2]; });
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!aba) {
    if (!criar) return null;
    aba = nomeAba_(nome + ' · ' + (siteName || site));
    let n = 2;
    while (ss.getSheetByName(aba)) aba = nomeAba_(nome + ' · ' + (siteName || site)).slice(0, 86) + ' ' + n++;
    idx.appendRow([t_(site), t_(nome), t_(aba)]);
  }
  const base = ['ID', 'Criado em', 'Atualizado em', 'Por'];
  const sh = folha_(aba, base.concat(campos || []));
  const cab = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), base.length)).getDisplayValues()[0];
  (campos || []).forEach(function (c) {
    if (cab.indexOf(c) < 0) { cab.push(c); sh.getRange(1, cab.length).setValue(c); }
  });
  return { sh: sh, cab: cab };
}
function campos_(p) {
  return (Array.isArray(p.campos) ? p.campos : []).map(function (c) { return String(c || '').trim().slice(0, 60); }).filter(function (c) { return c && ['ID', 'Criado em', 'Atualizado em', 'Por'].indexOf(c) < 0; }).slice(0, 30);
}
function registro_(r, i) {
  return { linha: i + 2, quando: r[0], tipo: r[2], nome: r[3], contato: r[4], item: r[5], data: r[6], hora: r[7], pessoas: r[9], total: r[10], obs: r[11], status: r[12], usuario: r[16] };
}

function doPost(e) {
  let p;
  try {
    if (!e.postData || String(e.postData.contents || '').length > 120000) return json_({ ok: false, erro: 'grande' });
    p = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, erro: 'dados' });
  }
  const lock = ESCREVE[String(p.action || '')] ? LockService.getScriptLock() : null;
  if (lock) lock.waitLock(20000);
  try {
    const site = String(p.site || '').slice(0, 80);
    const a = String(p.action || '');
    if (a === 'add') return add_(p, site);

    if (a === 'register') {
      if (limite_('rg_' + site + '_' + Math.floor(Date.now() / 600000), 30, 700)) return json_({ ok: false, erro: 'limite' });
      const email = email_(p.email), nome = String(p.nome || '').trim().slice(0, 80), senha = String(p.senha || '');
      if (!site) return json_({ ok: false, erro: 'dados' });
      if (!email) return json_({ ok: false, erro: 'email' });
      if (nome.length < 2) return json_({ ok: false, erro: 'nome' });
      if (senha.length < 6 || senha.length > 100) return json_({ ok: false, erro: 'senha_curta' });
      if (conta_(site, email)) return json_({ ok: false, erro: 'existe' });
      // o e-mail do administrador é público: quem cria essa conta precisa provar que é o dono com a chave (guardada só no Forja)
      if (ADMIN && email === ADMIN && String(p.chave || '') !== CHAVE) return json_({ ok: false, erro: 'admin_chave' });
      const sal = Utilities.getUuid();
      const papel = ADMIN && email === ADMIN ? 'admin' : 'cliente';
      usuarios_().appendRow([new Date(), t_(site), t_(nome), t_(email), papel, t_(sal), t_(hash_(sal, senha)), 'sim']);
      CacheService.getScriptCache().remove('pp_' + site); // a lista de pessoas do app muda
      return json_(abrir_({ email: email, nome: nome, papel: papel }, site));
    }
    if (a === 'login') {
      const email = email_(p.email);
      if (!email || !site) return json_({ ok: false, erro: 'senha' });
      if (limite_('lg_' + site + '_' + email, 8, 900)) return json_({ ok: false, erro: 'limite' });
      const u = conta_(site, email);
      if (!u || !u.ativo || u.hash !== hash_(u.sal, String(p.senha || ''))) return json_({ ok: false, erro: 'senha' });
      return json_(abrir_(u, site));
    }
    if (a === 'logout') {
      CacheService.getScriptCache().remove('s_' + String(p.token || ''));
      return json_({ ok: true });
    }

    const u = quem_(p);
    if (!u) return json_({ ok: false, erro: 'sessao' });
    if (a === 'me') return json_({ ok: true, nome: u.nome, papel: u.papel, email: u.email });
    if (SOCIAL_.hasOwnProperty(a)) return SOCIAL_[a](p, site, u);

    if (a === 'mine') {
      const mine = [];
      linhas_().forEach(function (r, i) {
        if (r[14] === site && r[16] === u.email) mine.push(registro_(r, i));
      });
      return json_({ ok: true, rows: mine.slice(-100).reverse().map(function (r) { return { quando: r.quando, tipo: r.tipo, item: r.item, data: r.data, hora: r.hora, status: r.status }; }) });
    }
    if (a === 'all') {
      if (!equipe_(u)) return nega_();
      const all = [];
      linhas_().forEach(function (r, i) { if (r[14] === site) all.push(registro_(r, i)); });
      return json_({ ok: true, rows: all.slice(-300).reverse(), status: STATUS });
    }
    if (a === 'status') {
      if (!equipe_(u)) return nega_();
      const sh = aba_();
      const ln = Number(p.linha);
      const novo = String(p.status || '');
      if (!(ln >= 2 && ln <= sh.getLastRow()) || STATUS.indexOf(novo) < 0) return json_({ ok: false, erro: 'dados' });
      const r = sh.getRange(ln, 1, 1, COLS.length).getDisplayValues()[0];
      if (r[14] !== site) return nega_();
      sh.getRange(ln, 13).setValue(novo);
      historico_().appendRow([new Date(), t_(site), ln, t_(r[12]), t_(novo), t_(u.email)]);
      return json_({ ok: true });
    }
    if (a === 'users') {
      if (u.papel !== 'admin') return nega_();
      return json_({ ok: true, users: contas_(site).map(function (c) { return { nome: c.nome, email: c.email, papel: c.papel, ativo: c.ativo, dono: c.email === ADMIN }; }) });
    }
    if (a === 'role' || a === 'reset' || a === 'active') {
      if (u.papel !== 'admin') return nega_();
      const alvo = conta_(site, email_(p.email));
      if (!alvo) return json_({ ok: false, erro: 'dados' });
      const sh = usuarios_();
      if (a === 'role') {
        if (PAPEIS.indexOf(String(p.papel)) < 0 || alvo.email === ADMIN) return json_({ ok: false, erro: 'dados' });
        sh.getRange(alvo.linha, 5).setValue(String(p.papel));
        CacheService.getScriptCache().remove('pp_' + site); // a lista de pessoas do app muda
        return json_({ ok: true });
      }
      if (a === 'active') {
        if (alvo.email === ADMIN) return json_({ ok: false, erro: 'dados' });
        sh.getRange(alvo.linha, 8).setValue(p.ativo ? 'sim' : 'não');
        CacheService.getScriptCache().remove('pp_' + site); // a lista de pessoas do app muda
        return json_({ ok: true });
      }
      const nova = Utilities.getUuid().replace(/-/g, '').slice(0, 10);
      const sal = Utilities.getUuid();
      sh.getRange(alvo.linha, 6, 1, 2).setValues([[t_(sal), t_(hash_(sal, nova))]]);
      return json_({ ok: true, senha: nova });
    }
    if (a === 'invite') {
      if (u.papel !== 'admin') return nega_();
      const email = email_(p.email), nome = String(p.nome || '').trim().slice(0, 80);
      const papel = p.papel === 'admin' ? 'admin' : p.papel === 'cliente' ? 'cliente' : 'equipe';
      if (!email || nome.length < 2) return json_({ ok: false, erro: 'dados' });
      if (conta_(site, email)) return json_({ ok: false, erro: 'existe' });
      const nova = Utilities.getUuid().replace(/-/g, '').slice(0, 10);
      const sal = Utilities.getUuid();
      usuarios_().appendRow([new Date(), t_(site), t_(nome), t_(email), papel, t_(sal), t_(hash_(sal, nova)), 'sim']);
      CacheService.getScriptCache().remove('pp_' + site); // a lista de pessoas do app muda
      return json_({ ok: true, senha: nova });
    }
    if (a === 'tlist' || a === 'tsave' || a === 'tdel') {
      if (!equipe_(u)) return nega_();
      if (a === 'tdel' && u.papel !== 'admin') return nega_();
      const c = cadastro_(site, String(p.siteName || ''), p.tabela, campos_(p), a === 'tsave');
      if (!c) return json_({ ok: true, campos: campos_(p), rows: [] });
      const n = c.sh.getLastRow();
      const rows = n < 2 ? [] : c.sh.getRange(2, 1, n - 1, c.cab.length).getDisplayValues();
      if (a === 'tlist') {
        return json_({ ok: true, campos: c.cab.slice(4), rows: rows.slice(-500).reverse().map(function (r) {
          const v = {};
          c.cab.slice(4).forEach(function (k, j) { v[k] = r[j + 4]; });
          return { id: r[0], criado: r[1], atualizado: r[2], por: r[3], v: v };
        }) });
      }
      const id = String(p.id || '');
      let ln = -1;
      if (id) rows.forEach(function (r, i) { if (r[0] === id) ln = i + 2; });
      if (id && ln < 0) return json_({ ok: false, erro: 'dados' });
      if (a === 'tdel') { c.sh.deleteRow(ln); return json_({ ok: true }); }
      const v = p.v || {};
      if (ln < 0) {
        const novo = c.cab.map(function (k, j) { return j === 0 ? Utilities.getUuid().slice(0, 8) : j === 1 ? new Date() : j === 2 ? '' : j === 3 ? t_(u.email) : t_(v[k]); });
        c.sh.appendRow(novo);
        return json_({ ok: true, id: novo[0] });
      }
      c.cab.forEach(function (k, j) { if (j >= 4 && k in v) c.sh.getRange(ln, j + 1).setValue(t_(v[k])); });
      c.sh.getRange(ln, 3, 1, 2).setValues([[new Date(), t_(u.email)]]);
      return json_({ ok: true, id: id });
    }
    if (a === 'notices') {
      const lista = [];
      valores_(avisos_(), 6).forEach(function (r, i) {
        if (r[1] === site && (r[4] === 'todos' || r[4] === 'publico' || equipe_(u))) lista.push({ linha: i + 2, quando: r[0], titulo: r[2], texto: r[3], para: r[4] });
      });
      return json_({ ok: true, rows: lista.slice(-50).reverse() });
    }
    if (a === 'notice') {
      if (u.papel !== 'admin') return nega_();
      const titulo = String(p.titulo || '').trim().slice(0, 120), texto = String(p.texto || '').trim().slice(0, 2000);
      const para = p.para === 'equipe' ? 'equipe' : p.para === 'publico' ? 'publico' : 'todos';
      if (!titulo || !texto) return json_({ ok: false, erro: 'dados' });
      avisos_().appendRow([new Date(), t_(site), t_(titulo), t_(texto), para, t_(u.email)]);
      return json_({ ok: true });
    }
    if (a === 'unnotice') {
      if (u.papel !== 'admin') return nega_();
      const sh = avisos_();
      const ln = Number(p.linha);
      if (!(ln >= 2 && ln <= sh.getLastRow())) return json_({ ok: false, erro: 'dados' });
      if (sh.getRange(ln, 1, 1, 6).getDisplayValues()[0][1] !== site) return nega_();
      sh.deleteRow(ln);
      return json_({ ok: true });
    }
    return json_({ ok: false, erro: 'acao' });
  } catch (err) {
    return json_({ ok: false, erro: String(err) });
  } finally {
    if (lock) lock.releaseLock();
  }
}

function doGet(e) {
  const q = (e && e.parameter) || {};
  if (q.action === 'busy') {
    return json_({ busy: ocupados_(String(q.site), String(q.date)).map(function (r) { return { h: r[7], dur: Number(r[8]) || 0, n: 1 }; }) });
  }
  // avisos para todo mundo que abre o app (sem precisar de conta)
  if (q.action === 'avisos') {
    const site = String(q.site || '');
    const lista = [];
    valores_(avisos_(), 6).forEach(function (r, i) {
      if (r[1] === site && r[4] === 'publico') lista.push({ id: i + 2, quando: r[0], titulo: r[2], texto: r[3] });
    });
    return json_({ ok: true, rows: lista.slice(-30).reverse() });
  }
  const dono = q.key === CHAVE;
  if (q.action === 'list') {
    if (!dono) return json_({ ok: false, erro: 'chave' });
    const rows = linhas_().slice(-300).reverse().map(function (r) {
      return { quando: r[0], site: r[1], tipo: r[2], nome: r[3], contato: r[4], item: r[5], data: r[6], hora: r[7], pessoas: r[9], total: r[10], obs: r[11], status: r[12], saida: r[15] };
    });
    return json_({ ok: true, rows: rows, planilha: SpreadsheetApp.getActiveSpreadsheet().getUrl() });
  }
  return json_({ ok: true, forja: 1, versao: VERSAO, motor: typeof MOTOR_ === 'undefined' ? 'planilha' : MOTOR_, login: !!ADMIN, cadastros: true, avisos: true, social: true, dono: dono, planilha: dono ? SpreadsheetApp.getActiveSpreadsheet().getUrl() : '' });
}
` + (F.socialGs || '');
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
<p class="hint">Guarda os <b>agendamentos, reservas, pedidos, orçamentos e mensagens</b> do site numa <b>planilha do Google</b> ou no <b>Supabase</b>. É grátis para começar, não usa créditos e não tem limite de sites. Com ele ligado, os horários já marcados somem sozinhos da agenda do site.</p>
<div class="db-st" id="db-status"></div>
<section id="db-list-box"><h3>Seus bancos de dados</h3><p class="hint">Você pode ter vários (ex.: um da escola e outro da loja). Escolha qual este app usa.</p><div id="db-list" class="db-list"></div><label class="fld" id="db-res-box" hidden>Banco reserva deste app <small>(se o principal falhar ou estiver cheio, os pedidos, agendamentos e formulários vão para ele — nada se perde. O login, as conversas e o mural ficam só no principal.)</small><select id="db-res" class="inp"></select></label><button type="button" class="btn-s" id="db-addnew">${I('plus')}Ligar outro banco de dados</button></section>
<h3 class="db-mh">Onde guardar</h3><div class="db-motor" id="db-motor" role="tablist"><button type="button" data-motor="planilha" class="on">${I('layers')}<span><b>Planilha do Google</b><small>Mais fácil. Grátis.</small></span></button><button type="button" data-motor="supabase">${I('database')}<span><b>Supabase</b><small>Para crescer. Grátis para começar.</small></span></button></div>
<p class="hint" id="db-motor-hint"></p>
<label class="fld" style="margin:4px 0 12px">E-mail do administrador <small>(para o login dos apps — quem criar a conta com este e-mail vira administrador)</small><input id="db-admin" class="inp" type="email" placeholder="direcao@escola.com" autocomplete="off"></label>
<div data-steps="supabase" hidden>
<section><h3>1. Crie um projeto grátis</h3><p class="hint">Entre em <b>supabase.com</b> (pode entrar com a conta do Google) → <b>New project</b>. Dê um nome, crie uma senha (guarde) e escolha a região <b>South America (São Paulo)</b>. Espere uns 2 minutos até o projeto ficar pronto.</p><div class="row-btns"><a class="btn-s" href="https://supabase.com/dashboard/projects" target="_blank" rel="noopener">${I('external')}Abrir o Supabase</a></div></section>
<section><h3>2. Crie as tabelas</h3><p class="hint">No projeto, abra <b>SQL Editor</b> → <b>New query</b>. Cole o texto abaixo e toque em <b>Run</b>. Tem que aparecer <b>Success</b>.</p><textarea id="db-sql" class="code" readonly rows="4"></textarea><div class="row2"><button type="button" class="btn-s" data-copyta="db-sql">${I('copy')}Copiar SQL</button><button type="button" class="btn-s" id="db-dl-sql">${I('download')}Baixar SQL</button></div></section>
<section><h3>3. Crie a função do Forja</h3><p class="hint">Abra <b>Edge Functions</b> → <b>Deploy a new function</b> → <b>Via Editor</b>. Dê o nome <b>forja</b>, apague tudo o que estiver escrito, cole o código abaixo e toque em <b>Deploy</b>. Depois, nos detalhes da função, <b>desligue “Verify JWT”</b> (Enforce JWT verification) e salve — sem isso os sites não conseguem falar com ela.</p><textarea id="db-fn" class="code" readonly rows="5"></textarea><div class="row2"><button type="button" class="btn-s" data-copyta="db-fn">${I('copy')}Copiar código</button><button type="button" class="btn-s" id="db-dl-fn">${I('download')}Baixar código</button></div></section>
</div>
<div data-steps="planilha">
<section><h3>1. Crie uma planilha</h3><p class="hint">Entre na sua conta Google e abra <b>sheets.new</b>. Pode dar o nome do cliente (ex.: “Agenda Navalha de Ouro”). Uma planilha pode servir vários sites.</p><div class="row-btns"><a class="btn-s" href="https://sheets.new" target="_blank" rel="noopener">${I('external')}Abrir sheets.new</a></div></section>
<section><h3>2. Cole o código</h3><p class="hint">Na planilha, toque em <b>Extensões → Apps Script</b>. Apague o que estiver escrito, cole o código abaixo e clique no disquete (Salvar).</p><label class="fld" style="margin:0 0 10px">Chave do administrador <small>(só você tem; quem cria a conta do administrador no app escreve esta chave em “Sou o administrador”. Sem ela, ninguém consegue virar administrador só sabendo o seu e-mail.)</small><div class="inline-in"><input id="db-keyshow" class="inp" readonly><button type="button" class="btn-s" id="db-keycopy">${I('copy')}Copiar</button></div></label><textarea id="db-code" class="code" readonly rows="5"></textarea><div class="row2"><button type="button" class="btn-s" id="db-copy">${I('copy')}Copiar código</button><button type="button" class="btn-s" id="db-dl">${I('download')}Baixar código</button></div></section>
<section><h3>3. Publique</h3><p class="hint">No Apps Script: <b>Implantar → Nova implantação</b> → na engrenagem escolha <b>App da Web</b> → “Executar como”: <b>Eu</b> → “Quem pode acessar”: <b>Qualquer pessoa</b> → <b>Implantar</b>. O Google pede autorização: escolha sua conta → <b>Avançado</b> → <b>Acessar</b> (o código é seu).</p></section>
</div>
<section><h3>4. Cole o link aqui</h3><p class="hint" id="db-url-hint">Copie a <b>URL do app da Web</b> (termina em <code>/exec</code>).</p><label class="fld" style="margin-bottom:8px">Nome deste banco <small>(para escolher depois)</small><input id="db-name" class="inp" maxlength="40" placeholder="Ex.: Banco da escola" autocomplete="off"></label><input id="db-url" class="inp" placeholder="https://script.google.com/macros/s/…/exec" autocomplete="off"><label class="tog" style="margin-top:10px"><input type="checkbox" id="db-all"><span></span>Usar este banco também nos próximos sites</label><div class="row2"><button type="button" class="btn-s" id="db-test">${I('zap')}Testar</button><button type="button" class="btn-s primary" id="db-save">${I('check')}Ligar neste site</button></div><p class="test-out" id="db-out"></p></section>
<section id="db-rows-box"><h3>Recebidos</h3><div class="row2"><button type="button" class="btn-s" id="db-refresh">${I('redo')}Atualizar</button><a class="btn-s" id="db-sheet" target="_blank" rel="noopener" hidden>${I('external')}<span id="db-sheet-t">Abrir planilha</span></a></div><div id="db-rows" class="db-rows"></div></section>
<section id="db-fb-box"><details id="db-fb"><summary><h3 style="display:inline">${I('shield')}Firebase — terceira reserva <small>(opcional)</small></h3></summary>
<p class="hint">Se a planilha e o Supabase falharem ou lotarem, <b>os pedidos, agendamentos, orçamentos e mensagens vão para o Firebase</b> — nada se perde, e um horário já marcado lá também some da agenda. É grátis para começar e não precisa de código: só um projeto e 2 códigos. <i>Obs.: o Firebase guarda só os pedidos e horários; o login, as conversas e o mural ficam no banco principal.</i></p>
<div class="db-st" id="fb-status"></div>
<section><h4>1. Crie um projeto</h4><p class="hint">Entre em <b>console.firebase.google.com</b> com a conta do Google → <b>Criar um projeto</b> (pode desligar o Google Analytics).</p><div class="row-btns"><a class="btn-s" href="https://console.firebase.google.com/" target="_blank" rel="noopener">${I('external')}Abrir o Firebase</a></div></section>
<section><h4>2. Ligue o Firestore</h4><p class="hint">No menu <b>Criação → Firestore Database</b> → <b>Criar banco de dados</b> → local <b>southamerica-east1 (São Paulo)</b> → modo de <b>produção</b> → Ativar.</p></section>
<section><h4>3. Cole as regras de segurança</h4><p class="hint">No Firestore, abra a aba <b>Regras</b>, apague tudo, cole o texto abaixo e toque em <b>Publicar</b>. Elas deixam o site só <b>criar</b> pedidos — ninguém de fora consegue ler nem apagar.</p><textarea id="fb-rules" class="code" readonly rows="4"></textarea><div class="row2"><button type="button" class="btn-s" data-copyta="fb-rules">${I('copy')}Copiar regras</button><button type="button" class="btn-s" id="fb-dl">${I('download')}Baixar regras</button></div></section>
<section><h4>4. Copie 2 códigos</h4><p class="hint">Toque na engrenagem → <b>Configurações do projeto → Geral</b>. Copie o <b>ID do projeto</b> e a <b>Chave de API da Web</b>. Se a chave não aparecer, role até “Seus aplicativos” → ícone <b>&lt;/&gt;</b> (Web) → registre com qualquer nome e copie o <code>apiKey</code>.</p>
<label class="fld" style="margin-bottom:8px">ID do projeto<input id="fb-p" class="inp" placeholder="minha-loja-1a2b3" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
<label class="fld" style="margin-bottom:8px">Chave de API da Web<input id="fb-k" class="inp" placeholder="AIza…" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
<label class="tog" style="margin-top:6px"><input type="checkbox" id="fb-all"><span></span>Usar este Firebase também nos próximos sites</label>
<div class="row2"><button type="button" class="btn-s" id="fb-test">${I('zap')}Testar</button><button type="button" class="btn-s primary" id="fb-save">${I('check')}Ligar neste site</button></div><p class="test-out" id="fb-out"></p>
<div class="row-btns"><a class="btn-s" id="fb-open" target="_blank" rel="noopener" hidden>${I('external')}Ver pedidos no Firebase</a><button type="button" class="btn-s danger" id="fb-off" hidden>${I('x')}Desligar do site</button></div></section>
</details></section>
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
    // o código muda com o e-mail do administrador
    $('#db-admin', d).addEventListener('input', () => {
      $('#db-code', d).value = script(keyFor(E().site), $('#db-admin', d).value);
      $('#db-fn', d).value = supaCode(keyFor(E().site), $('#db-admin', d).value);
    });
    $$('[data-copyta]', d).forEach((b) =>
      (b.onclick = async () => {
        const ta = $('#' + b.dataset.copyta, d);
        try {
          await navigator.clipboard.writeText(ta.value);
          u.toast((b.dataset.copyta === 'db-sql' ? 'SQL copiado' : b.dataset.copyta === 'fb-rules' ? 'Regras copiadas' : 'Código copiado') + ' ✓');
        } catch (e) {
          ta.focus();
          ta.select();
          try {
            document.execCommand('copy') ? u.toast('Copiado ✓') : u.toast('Segure no texto → Selecionar tudo → Copiar.', 'warn', 5000);
          } catch (er) {
            u.toast('Segure no texto → Selecionar tudo → Copiar.', 'warn', 5000);
          }
        }
      })
    );
    $('#db-dl-sql', d).onclick = () => u.saveFile('forja-supabase-tabelas.sql', $('#db-sql', d).value, 'text/plain');
    $('#db-dl-fn', d).onclick = () => u.saveFile('forja-supabase-funcao.ts.txt', $('#db-fn', d).value, 'text/plain');
    $('#db-motor', d).addEventListener('click', (e) => {
      const b = e.target.closest('[data-motor]');
      if (b) setMotor(b.dataset.motor, true);
    });
    $('#db-dl', d).onclick = () => u.saveFile('forja-banco-de-dados.gs.txt', $('#db-code', d).value, 'text/plain');
    $('#db-keycopy', d).onclick = async () => {
      try {
        await navigator.clipboard.writeText($('#db-keyshow', d).value);
        u.toast('Chave do administrador copiada ✓');
      } catch (e) {
        $('#db-keyshow', d).select();
        u.toast('Segure no texto → Copiar.', 'warn', 4000);
      }
    };
    $('#db-test', d).onclick = async () => {
      const url = $('#db-url', d).value.trim();
      if (!validUrl(url)) return out(motor() === 'supabase' ? 'Esse link não parece o da função do Supabase. Ele é assim: https://SEU-PROJETO.supabase.co/functions/v1/forja' : 'Esse link não parece o do Apps Script. Ele começa com https://script.google.com/macros/s/ e termina em /exec.');
      const supa = isSupa(url);
      out('Testando…', true);
      try {
        const r = await ping(url, keyFor(E().site));
        if (supa && r && r.erro === 'sem_tabelas') return out('A função respondeu, mas faltam as tabelas: rode o SQL do passo 2 no SQL Editor (toque em Run) e teste de novo.');
        if (supa && r && !r.forja && /jwt|authori[sz]ation|unauthori[sz]ed/i.test(JSON.stringify(r))) return out('O Supabase está pedindo senha: nos detalhes da função “forja”, desligue “Verify JWT” (Enforce JWT verification), salve e teste de novo.');
        if (!r || !r.forja) return out(supa ? 'Respondeu, mas não é o código do Forja. Cole o código do passo 3 na função e toque em Deploy de novo.' : 'Respondeu, mas não é o código do Forja. Cole o código do passo 2 e publique de novo.');
        if (supa && !r.dono) return out('Funciona, mas a senha é de outro código. Copie o código do passo 3 de novo, cole na função e toque em Deploy.');
        if (!r.dono) return out('Funciona, mas a senha é de outro código. Copie o código do passo 2 de novo, cole e faça uma nova implantação.');
        if (E().site.meta.login && (Number(r.versao) || 1) < 5) return out('Funciona, mas o código da planilha é antigo e tem uma falha de segurança no cadastro do administrador (qualquer pessoa poderia virar administrador). Copie o código do passo 2 de novo, cole no Apps Script e em Implantar → Gerenciar implantações → Editar → Nova versão.');
        if (E().site.meta.login && (Number(r.versao) || 1) < 2) return out('Funciona, mas o código da planilha é antigo e não tem login. Copie o código do passo 2 de novo, cole no Apps Script e em Implantar → Gerenciar implantações → Editar → Nova versão.');
        const ver = Number(r.versao) || 1;
        const tm = (h) => { const p = String(h || '').split(/[:h]/); return (+p[0] || 0) * 60 + (+p[1] || 0); };
        const madrugada = E().site.sections.some((x) => x.type === 'booking' && !x.hidden && x.data && x.data.open && x.data.close && tm(x.data.close) <= tm(x.data.open));
        if (madrugada && ver < 6) return out('Funciona, mas o código é antigo para agenda que passa da meia-noite (ex.: 00:30 depois das 23:30). Copie o código de novo e publique uma nova versão.');
        if (E().site.meta.social && ver < 4) return out('Funciona, mas o código da planilha é antigo e não tem conversas nem mural. Copie o código do passo 2 de novo, cole no Apps Script e em Implantar → Gerenciar implantações → Editar → Nova versão.');
        if ((E().site.meta.tables || []).length && ver < 3) return out('Funciona, mas o código da planilha é antigo e não tem cadastros. Copie o código do passo 2 de novo e publique uma nova versão.');
        if (E().site.meta.login && !r.login) return out('Funciona, mas falta o e-mail do administrador no código. Escreva o e-mail acima, copie o código de novo e publique uma nova versão.');
        out((r.motor === 'supabase' ? 'Funcionando ✓ Supabase ligado.' : 'Funcionando ✓ Planilha encontrada.') + (E().site.meta.login ? ' Login pronto: publique o app e crie a conta com o e-mail do administrador.' : ''), true);
      } catch (e) {
        out(supa ? 'Não consegui falar com o Supabase.' + (blocked() || ' Confira: a função se chama “forja” e foi publicada (Deploy), o “Verify JWT” está desligado e o link termina em /functions/v1/forja.') : 'Não consegui falar com a planilha.' + (blocked() || ' Confira se escolheu “Qualquer pessoa” em “Quem pode acessar”.'));
      }
    };
    $('#db-save', d).onclick = () => {
      const url = $('#db-url', d).value.trim();
      if (!validUrl(url)) return out(motor() === 'supabase' ? 'Cole o link da função (https://SEU-PROJETO.supabase.co/functions/v1/forja).' : 'Cole o link do App da Web (termina em /exec).');
      const key = keyFor(E().site);
      const admin = $('#db-admin', d).value.trim().toLowerCase();
      if (E().site.meta.login && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(admin)) return out(isSupa(url) ? 'O app tem login: escreva o e-mail do administrador, copie o código do passo 3 de novo e toque em Deploy na função.' : 'O app tem login: escreva o e-mail do administrador, copie o código de novo e publique uma nova versão na planilha.');
      const x = dbUpsert({ url, key, admin, name: $('#db-name', d).value.trim(), def: $('#db-all', d).checked });
      E().change(() => (E().site.db = dbOf(x)), '', true);
      fill();
      out('Ligado neste site ✓ Agendamentos, pedidos e mensagens vão para ' + (isSupa(url) ? 'o Supabase.' : 'a planilha.'), true);
      rows();
    };
    $('#db-off', d).onclick = () => {
      E().change(() => delete E().site.db, '', true);
      u.toast('Banco de dados desligado deste site.');
      fill();
    };
    $('#db-refresh', d).onclick = () => rows();
    /* ---- Firebase (terceira reserva) ---- */
    const fbOut = (t, ok) => {
      const o = $('#fb-out', d);
      o.textContent = t;
      o.className = 'test-out ' + (ok ? 'ok' : 'err');
    };
    $('#fb-rules', d).value = F.fb.RULES;
    $('#fb-dl', d).onclick = () => u.saveFile('forja-firebase-regras.rules.txt', F.fb.RULES, 'text/plain');
    $('#fb-test', d).onclick = async () => {
      const p = $('#fb-p', d).value.trim(), k = $('#fb-k', d).value.trim();
      fbOut('Testando…', true);
      const r = await F.fb.test(p, k).catch(() => ({ ok: false, msg: 'Não consegui falar com o Firebase.' }));
      fbOut(r.msg, r.ok);
    };
    $('#fb-save', d).onclick = () => {
      const p = $('#fb-p', d).value.trim(), k = $('#fb-k', d).value.trim();
      if (!F.fb.valid(p, k)) return fbOut(!F.fb.validP(p) ? 'O ID do projeto parece errado (ex.: minha-loja-1a2b3).' : 'A chave da API parece errada (começa com AIza…).');
      if ($('#fb-all', d).checked) u.store.set('fbDefault', { p, k });
      else if ((u.store.get('fbDefault', null) || {}).p === p) u.store.del('fbDefault');
      E().change(() => (E().site.fb = { p, k }), '', true);
      fill();
      fbOut('Ligado neste site ✓ Se a planilha/Supabase falharem, os pedidos vão para o Firebase. Publique o site de novo para valer.', true);
    };
    $('#fb-off', d).onclick = () => {
      E().change(() => delete E().site.fb, '', true);
      u.toast('Firebase desligado deste site.');
      fill();
    };
    // lista dos bancos: usar neste site, deixar como padrão, renomear, tirar da lista
    $('#db-list', d).addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const L = dbs();
      const x = L.find((y) => y.id === b.dataset.id);
      if (!x) return;
      if (b.dataset.do === 'use') {
        const keep = E().site.db && E().site.db.reserva && E().site.db.reserva.url !== x.url ? E().site.db.reserva : null;
        E().change(() => (E().site.db = Object.assign(dbOf(x), keep ? { reserva: keep } : {})), '', true);
        u.toast(`Este app agora usa “${x.name}” ✓`, 'ok', 3000);
        fill();
        rows();
      }
      if (b.dataset.do === 'def') {
        L.forEach((y) => (y.def = y === x));
        dbsSave(L);
        u.toast(`“${x.name}” é o padrão dos próximos apps e sites.`, 'ok', 3000);
        fill();
      }
      if (b.dataset.do === 'del') {
        if (!confirm(`Tirar “${x.name}” da lista? A planilha continua no Google; os apps que já usam este banco continuam funcionando.`)) return;
        const rest = L.filter((y) => y !== x);
        if (x.def && rest.length) rest[0].def = true;
        dbsSave(rest);
        fill();
      }
    });
    $('#db-res', d).addEventListener('change', (e) => {
      const x = dbs().find((y) => y.id === e.target.value);
      E().change(() => {
        if (x) E().site.db.reserva = dbOf(x);
        else delete E().site.db.reserva;
      }, '', true);
      u.toast(x ? `Banco reserva: “${x.name}” ✓ Se o principal falhar, os pedidos vão para ele.` : 'Sem banco reserva.', 'ok', 4000);
      rows();
    });
    $('#db-list', d).addEventListener('change', (e) => {
      const i = e.target.closest('[data-name]');
      if (!i) return;
      const L = dbs();
      const x = L.find((y) => y.id === i.dataset.name);
      if (!x || !i.value.trim()) return;
      x.name = i.value.trim().slice(0, 40);
      dbsSave(L);
      if (E().site.db && E().site.db.url === x.url) E().change(() => (E().site.db.dbId = x.id), '', true);
      u.toast('Nome salvo ✓', 'ok', 1800);
    });
    $('#db-addnew', d).onclick = () => {
      $('#db-url', d).value = '';
      $('#db-name', d).value = 'Banco ' + (dbs().length + 1);
      $('#db-all', d).checked = false;
      $('#db-out', d).textContent = '';
      $('#db-motor', d).scrollIntoView({ behavior: 'smooth', block: 'start' });
      u.toast('Escolha onde guardar e siga os passos 1 a 4. O banco antigo continua salvo.', 'ok', 4500);
    };
    return d;
  }
  function paintList() {
    const d = dbDialog();
    const L = dbs();
    const site = E().site;
    const cur = site && site.db && site.db.url;
    $('#db-list-box', d).hidden = !L.length;
    // banco reserva: qualquer outro banco salvo
    const others = L.filter((x) => x.url !== cur);
    $('#db-res-box', d).hidden = !cur || !others.length;
    const res = site && site.db && site.db.reserva && site.db.reserva.url;
    if (res === cur && site.db) delete site.db.reserva;
    $('#db-res', d).innerHTML = '<option value="">Nenhum</option>' + others.map((x) => `<option value="${esc(x.id)}"${x.url === res ? ' selected' : ''}>${esc(x.name)}</option>`).join('');
    $('#db-list', d).innerHTML = L.map(
      (x) =>
        `<div class="db-it${x.url === cur ? ' on' : ''}"><div class="db-it-t"><input class="inp" data-name="${esc(x.id)}" value="${esc(x.name)}" maxlength="40" aria-label="Nome do banco"><small>${esc(shortUrl(x.url))}…${x.admin ? ' · admin: ' + esc(x.admin) : ''}${x.def ? ' · <b>padrão</b>' : ''}</small></div><div class="db-it-b">${x.url === cur ? `<span class="pill ok">${I('check')}Neste app</span>` : `<button type="button" class="btn-s primary" data-do="use" data-id="${esc(x.id)}">Usar neste app</button>`}${x.def ? '' : `<button type="button" class="btn-s" data-do="def" data-id="${esc(x.id)}" title="Usar nos próximos apps e sites">Padrão</button>`}<button type="button" class="ib" data-do="del" data-id="${esc(x.id)}" title="Tirar da lista">${I('trash')}</button></div></div>`
    ).join('');
  }
  const TIPO = { agendamento: 'Agendamento', reserva: 'Reserva', pedido: 'Pedido', orcamento: 'Orçamento', contato: 'Mensagem' };
  async function rows() {
    const box = $('#db-rows');
    const site = E().site;
    if (!site || !site.db) return (box.innerHTML = '');
    box.innerHTML = '<p class="hint">Carregando…</p>';
    try {
      const r = await list(site.db.url, site.db.key);
      const rv = site.db.reserva && site.db.reserva.url ? await list(site.db.reserva.url, site.db.reserva.key).catch(() => null) : null;
      if (r.ok && rv && rv.ok) r.rows = r.rows.concat(rv.rows.map((x) => Object.assign({}, x, { tipo: (TIPO[x.tipo] || x.tipo) + ' (reserva)' })));
      if (!r.ok) return (box.innerHTML = `<p class="hint">${r.erro === 'chave' ? 'A senha não confere: cole o código de novo e publique uma nova versão.' : r.erro === 'sem_tabelas' ? 'Faltam as tabelas no Supabase: rode o SQL do passo 2.' : 'Não consegui ler o banco de dados.'}</p>`);
      const sh = $('#db-sheet');
      if (r.planilha) {
        sh.href = r.planilha;
        sh.hidden = false;
        $('#db-sheet-t').textContent = isSupa(site.db.url) ? 'Abrir no Supabase' : 'Abrir planilha';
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
    const def = u.store.get('dbDefault', null);
    paintList();
    const mine = site && site.db && dbs().find((x) => x.url === site.db.url);
    $('#db-name', d).value = mine ? mine.name : dbs().length ? 'Banco ' + (dbs().length + 1) : 'Banco 1';
    // cada site mostra o próprio administrador (ou o da planilha de todos os sites)
    $('#db-admin', d).value = (site && site.db && site.db.admin) || (def && def.admin) || '';
    $('#db-keyshow', d).value = key;
    $('#db-code', d).value = script(key, $('#db-admin', d).value);
    $('#db-fn', d).value = supaCode(key, $('#db-admin', d).value);
    $('#db-sql', d).value = F.supaSql;
    $('#db-url', d).value = (site && site.db && site.db.url) || (def && def.url) || '';
    setMotor($('#db-url', d).value ? motorOf($('#db-url', d).value) : u.store.get('dbMotor', 'planilha'));
    $('#db-all', d).checked = !!(def && def.url && def.url === $('#db-url', d).value);
    $('#db-status', d).innerHTML = site && site.db ? `<span class="pill ok">${I('check')}Este site está ligado ${isSupa(site.db.url) ? 'ao Supabase' : 'à planilha'}</span>` : `<span class="pill">${I('database')}Este site ainda não está ligado</span>`;
    const fbd = u.store.get('fbDefault', null);
    const fbs = (site && site.fb) || null;
    $('#fb-p', d).value = (fbs && fbs.p) || (fbd && fbd.p) || '';
    $('#fb-k', d).value = (fbs && fbs.k) || (fbd && fbd.k) || '';
    $('#fb-all', d).checked = !!(fbd && fbd.p && fbd.p === $('#fb-p', d).value);
    $('#fb-status', d).innerHTML = fbs ? `<span class="pill ok">${I('check')}Firebase ligado neste site (reserva)</span>` : `<span class="pill">${I('shield')}Firebase desligado</span>`;
    $('#fb-off', d).hidden = !fbs;
    const fo = $('#fb-open', d);
    fo.hidden = !fbs;
    if (fbs) fo.href = F.fb.consoleUrl(fbs.p);
    $('#fb-out', d).textContent = '';
    if (fbs) $('#db-fb', d).open = true;
    $('#db-rows-box', d).hidden = !(site && site.db);
    $('#db-off', d).hidden = !(site && site.db);
    $('#db-out', d).textContent = '';
  }
  // planilha do Google ou Supabase: muda os passos 1 a 3 e o exemplo do link
  const motor = () => ($('#db-motor .on') || { dataset: { motor: 'planilha' } }).dataset.motor;
  function setMotor(m, user) {
    const d = dbDialog();
    m = m === 'supabase' ? 'supabase' : 'planilha';
    $$('#db-motor [data-motor]', d).forEach((b) => b.classList.toggle('on', b.dataset.motor === m));
    $$('[data-steps]', d).forEach((s) => (s.hidden = s.dataset.steps !== m));
    $('#db-motor-hint', d).innerHTML =
      m === 'supabase'
        ? 'O <b>Supabase</b> é um banco de dados profissional (Postgres), grátis para começar e feito para muita gente usando ao mesmo tempo. Leva uns 10 minutos para ligar. Os sites e apps funcionam igualzinho. <i>Obs.: o aviso por e-mail quando chega um pedido ainda só existe na planilha do Google.</i>'
        : 'A <b>planilha do Google</b> é o jeito mais fácil: grátis, sem limite de sites, e você vê tudo numa planilha.';
    $('#db-url', d).placeholder = m === 'supabase' ? 'https://SEU-PROJETO.supabase.co/functions/v1/forja' : 'https://script.google.com/macros/s/…/exec';
    $('#db-url-hint', d).innerHTML = m === 'supabase' ? 'Nos detalhes da função “forja”, copie o <b>Endpoint URL</b> (termina em <code>/functions/v1/forja</code>).' : 'Copie a <b>URL do app da Web</b> (termina em <code>/exec</code>).';
    if (user) u.store.set('dbMotor', m);
  }
  function openDb(opts) {
    const d = dbDialog();
    fill();
    d.showModal();
    // "Novo banco": já abre pronto para ligar outra planilha
    if (opts && opts.novo) setTimeout(() => $('#db-addnew', d).click(), 50);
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
${!site.meta.whatsapp ? `<p class="hint warn">${I('whatsapp')}Coloque o WhatsApp do negócio na aba <b>Negócio</b> para os pedidos chegarem nele.</p>` : ''}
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

  F.sysui = { openDb, openSys, script, keyFor, validUrl, ping, shopPanel, dbs, dbsSave, dbPick, dbOf, dbUpsert };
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

