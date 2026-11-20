/* Forja — perguntas antes de criar.
   Quando os prompts não dizem algo importante (nome, quem usa, login, conversas,
   grupos, mural, visual, banco de dados, horários, perguntas dos formulários),
   o Forja pergunta. Tudo é opcional: o que ficar sem resposta ele decide sozinho. */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;
  const esc = u.esc;
  const I = (n) => F.icon(n);
  const yes = [['sim', 'Sim'], ['nao', 'Não']];

  // ctx: { P (partes), main, app, sys, db (textos), I0 (prompt do site entendido), plan, state }
  function list(ctx) {
    const { P, I0, plan, state } = ctx;
    const A = plan.app,
      S = plan.sys,
      D = plan.db,
      so = A.social;
    const Q = [];
    const add = (g, q) => Q.push(Object.assign({ g }, q));
    // ---- sobre o app ----
    if (!I0.name) add('Sobre o projeto', { id: 'name', kind: 'text', q: P.app && !P.site ? 'Qual é o nome do app?' : 'Qual é o nome do negócio?', ph: 'Ex.: Vila Verde Conecta', why: 'Aparece no topo, no ícone do celular e no título.' });
    if (P.app && !so && A.login == null)
      add('Sobre o projeto', { id: 'login', kind: 'one', q: 'O app vai ter login (conta com e-mail e senha)?', why: 'Com login, cada pessoa acompanha os próprios pedidos e a equipe cuida de tudo.', opts: [['sim', 'Sim, para os clientes'], ['equipe', 'Só para a equipe'], ['nao', 'Não precisa']], def: state.login ? (state.who === 'staff' ? 'equipe' : 'sim') : 'nao' });
    if (P.app && so && !A.staff)
      add('Sobre o projeto', { id: 'who', kind: 'one', q: 'Quem vai usar o app?', why: 'Muda os nomes na área de conta e quem conversa com quem.', opts: [['membros', 'Membros (comunidade, escola, empresa)'], ['clientes', 'Clientes e a equipe'], ['equipe', 'Só a equipe interna']], def: so.chatModo === 'equipe' ? 'clientes' : 'membros' });
    // ---- conversas e mural ----
    if (so && so.chat) {
      add('Conversas e mural', { id: 'chatWho', kind: 'one', q: 'Quem pode conversar com quem?', opts: [['todos', 'Todo mundo com todo mundo (como o WhatsApp)'], ['equipe', 'Cada cliente só com a equipe (atendimento)'], ['interno', 'Só a equipe entre si']], def: so.chatModo || 'todos' });
      add('Conversas e mural', { id: 'groups', kind: 'one', q: 'Quem pode criar grupos?', opts: [['admin', 'Só a administração'], ['equipe', 'A equipe'], ['todos', 'Qualquer pessoa'], ['nao', 'Sem grupos']], def: so.groups ? so.gruposQuem || 'admin' : 'nao' });
    }
    if (so && so.chat && !so.feed) add('Conversas e mural', { id: 'addFeed', kind: 'one', q: 'Quer também um mural (como o Facebook), com publicações, curtidas e comentários?', opts: yes, def: 'nao' });
    if (so && so.feed && !so.chat) add('Conversas e mural', { id: 'addChat', kind: 'one', q: 'Quer também conversas (como o WhatsApp), pessoa a pessoa e em grupo?', opts: yes, def: 'nao' });
    if (so && so.feed) add('Conversas e mural', { id: 'postWho', kind: 'one', q: 'Quem pode publicar no mural?', opts: [['todos', 'Todo mundo'], ['equipe', 'Só a equipe'], ['admin', 'Só a administração']], def: so.postarQuem || 'todos' });
    if (so) add('Conversas e mural', { id: 'photos', kind: 'one', q: 'Pode mandar fotos nas conversas e no mural?', opts: yes, def: so.photos === false ? 'nao' : 'sim' });
    if (P.app && !so && !A.notices) add('Conversas e mural', { id: 'notices', kind: 'one', q: 'Quer avisos para todos? (a administração publica e aparece um número de não lidos)', opts: yes, def: 'nao' });
    // ---- visual ----
    if (P.app && state.style === 'auto') add('Visual', { id: 'style', kind: 'one', q: 'Qual o visual?', opts: [['auto', 'O Forja escolhe']].concat(Object.entries(F.styles.STYLES).map(([k, v]) => [k, v.name])), def: 'auto' });
    if (P.app) add('Visual', { id: 'color', kind: 'color', q: 'Cor principal', opts: [['auto', 'O Forja escolhe'], ['#16a34a', 'Verde'], ['#2563eb', 'Azul'], ['#7c3aed', 'Roxo'], ['#db2777', 'Rosa'], ['#ea580c', 'Laranja'], ['#dc2626', 'Vermelho'], ['#0f766e', 'Petróleo'], ['#111111', 'Preto']], def: 'auto' });
    if (P.app) add('Visual', { id: 'mode', kind: 'one', q: 'Tema claro ou escuro?', opts: [['auto', 'O Forja escolhe'], ['claro', 'Claro'], ['escuro', 'Escuro']], def: 'auto' });
    // ---- banco de dados ----
    const L = F.sysui.dbs();
    const needDb = P.db || state.login || !!so;
    if (needDb && L.length >= 2 && !plan.dbId) add('Banco de dados', { id: 'dbId', kind: 'one', q: 'Qual banco de dados este app vai usar?', opts: L.map((x) => [x.id, x.name]).concat([['new', '+ Um banco novo']]), def: state.dbId || (L.find((x) => x.def) || L[0]).id });
    if (needDb && L.length >= 2 && !plan.reserveId) add('Banco de dados', { id: 'reserve', kind: 'one', q: 'Usar outro banco como reserva? Se o principal falhar, os pedidos, agendamentos e formulários vão para ele.', why: 'O login, as conversas e o mural ficam só no banco principal.', opts: [['nao', 'Não']].concat(L.map((x) => [x.id, x.name])), def: 'nao' });
    if (needDb && !D.notify) add('Banco de dados', { id: 'notify', kind: 'one', q: 'Quer receber um e-mail a cada pedido, agendamento ou formulário novo?', opts: yes, def: 'nao' });
    if (P.db && !D.tables.length && (P.app || !P.site)) add('Banco de dados', { id: 'tables', kind: 'text', q: 'Quer cadastros na área da equipe? (um por linha)', ph: 'Clientes: nome, telefone, e-mail\nProdutos: produto, preço, estoque', why: 'Cada cadastro vira uma aba na planilha. Pode deixar em branco.', long: true });
    // ---- sistema ----
    const k = S.kinds;
    if (P.sys && k.some((x) => x === 'agenda' || x === 'mesa') && !S.cfg.open) add('Sistema', { id: 'hours', kind: 'text', q: 'Quais dias e horários da agenda?', ph: 'Ex.: segunda a sexta das 8h às 18h, a cada 30 minutos' });
    if (P.sys && k.includes('agenda') && !S.cfg.services) add('Sistema', { id: 'services', kind: 'text', q: 'Quais serviços aparecem na agenda? (com preço, se quiser)', ph: 'Ex.: consulta (R$ 120), retorno, avaliação' });
    if (P.sys && k.some((x) => /^form-/.test(x)) && !S.cfg.fields) add('Sistema', { id: 'fields', kind: 'text', q: 'Quais perguntas no formulário?', ph: 'Ex.: nome, telefone, data de nascimento, turno (manhã, tarde)', why: 'Em branco = perguntas prontas para o tipo de formulário.' });
    return Q;
  }

  // abre a janela de perguntas; devolve as respostas (ou null se fechar)
  function open(Q, prev) {
    return new Promise((res) => {
      let d = document.getElementById('dlg-perguntas');
      if (!d) {
        d = document.createElement('dialog');
        d.id = 'dlg-perguntas';
        d.className = 'dlg dlg-perg';
        document.body.appendChild(d);
      }
      const val = Object.assign({}, prev || {});
      Q.forEach((q) => {
        if (val[q.id] == null && q.def != null) val[q.id] = q.def;
      });
      const groups = [];
      Q.forEach((q) => {
        if (!groups.includes(q.g)) groups.push(q.g);
      });
      const card = (q) => {
        let inner = '';
        if (q.kind === 'text') inner = q.long ? `<textarea class="inp" data-q="${q.id}" rows="3" placeholder="${esc(q.ph || '')}">${esc(val[q.id] || '')}</textarea>` : `<input class="inp" data-q="${q.id}" placeholder="${esc(q.ph || '')}" value="${esc(val[q.id] || '')}">`;
        else if (q.kind === 'color') inner = `<div class="ask-ops">${q.opts.map(([v, l]) => `<button type="button" class="ask-op${val[q.id] === v ? ' on' : ''}" data-q="${q.id}" data-v="${esc(v)}">${v === 'auto' ? '' : `<i class="ask-sw" style="background:${esc(v)}"></i>`}${esc(l)}</button>`).join('')}<label class="ask-op ask-pick"><input type="color" data-q="${q.id}" data-pick value="${/^#/.test(val[q.id] || '') ? esc(val[q.id]) : '#16a34a'}">Outra cor</label></div>`;
        else inner = `<div class="ask-ops">${q.opts.map(([v, l]) => `<button type="button" class="ask-op${val[q.id] === v ? ' on' : ''}" data-q="${q.id}" data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div>`;
        return `<div class="ask-q"><b>${esc(q.q)}</b>${q.why ? `<small>${esc(q.why)}</small>` : ''}${inner}</div>`;
      };
      d.innerHTML = `<div class="dlg-in"><header><h2>${I('message')}O Forja quer saber mais</h2><button class="ib" data-x title="Fechar">${I('x')}</button></header><p class="hint">Responda o que quiser. O que ficar sem resposta, o Forja decide sozinho — e tudo dá para mudar depois no editor.</p>${groups.map((g) => `<section class="ask-g"><h3>${esc(g)}</h3>${Q.filter((q) => q.g === g).map(card).join('')}</section>`).join('')}<div class="ask-foot"><button type="button" class="btn-s" data-skip>Pular perguntas</button><button type="button" class="btn-s primary" data-ok>${I('sparkles')}Criar com estas respostas</button></div></div>`;
      const done = (v) => {
        d.close();
        res(v);
      };
      d.onclick = (e) => {
        if (e.target === d || e.target.closest('[data-x]')) return done(null);
        if (e.target.closest('[data-skip]')) return done({});
        if (e.target.closest('[data-ok]')) {
          d.querySelectorAll('input[data-q]:not([data-pick]),textarea[data-q]').forEach((x) => (val[x.dataset.q] = x.value.trim()));
          return done(val);
        }
        const b = e.target.closest('.ask-op[data-v]');
        if (!b) return;
        val[b.dataset.q] = b.dataset.v;
        d.querySelectorAll(`.ask-op[data-q="${b.dataset.q}"]`).forEach((x) => x.classList.toggle('on', x === b));
        d.querySelectorAll(`.ask-pick input[data-q="${b.dataset.q}"]`).forEach((x) => x.parentElement.classList.remove('on'));
      };
      d.oninput = (e) => {
        const x = e.target;
        if (!x.hasAttribute('data-pick')) return;
        val[x.dataset.q] = x.value;
        d.querySelectorAll(`.ask-op[data-q="${x.dataset.q}"]`).forEach((o) => o.classList.remove('on'));
        x.parentElement.classList.add('on');
      };
      d.addEventListener('cancel', () => res(null), { once: true });
      d.showModal();
      d.scrollTop = 0;
    });
  }

  // respostas que mudam o plano (chamado a cada vez que o Forja monta o que vai criar)
  function apply(a, plan) {
    if (!a || !plan) return plan;
    const so = plan.app.social;
    if (a.login === 'sim') Object.assign(plan, { login: true, staff: false });
    if (a.login === 'equipe') Object.assign(plan, { login: true, staff: true });
    if (a.login === 'nao') plan.login = false;
    if (so) {
      if (a.who === 'equipe') Object.assign(plan, { staff: true }), (so.chatModo = 'interno');
      // "Membros": é assim que a conta de cada pessoa aparece no app
      if (a.who === 'membros') plan.roleCliente = 'Membro';
      if (a.chatWho) so.chatModo = a.chatWho;
      if (a.groups) Object.assign(so, { groups: a.groups !== 'nao', gruposQuem: a.groups === 'nao' ? 'admin' : a.groups });
      if (a.addFeed === 'sim') Object.assign(so, { feed: true, notifs: true, likes: true, comments: true });
      if (a.addChat === 'sim') Object.assign(so, { chat: true });
      if (a.postWho) so.postarQuem = a.postWho;
      if (a.photos) so.photos = a.photos !== 'nao';
    }
    if (a.notices === 'sim') plan.app.notices = true;
    if (a.notify === 'sim') plan.db.notify = true;
    if (a.dbId) plan.dbId = a.dbId;
    if (a.reserve && a.reserve !== 'nao') plan.reserveId = a.reserve;
    if (a.tables) plan.db.tables = plan.db.tables.concat(F.parts.parseDb(a.tables.split('\n').filter((l) => l.includes(':')).join('\n') || 'cadastro de ' + a.tables).tables);
    const cfg = plan.sys.cfg;
    if (a.hours) {
      const c = F.parts.parseSys(a.hours).cfg;
      ['open', 'close', 'days', 'step', 'capacity', 'advance'].forEach((k) => c[k] != null && (cfg[k] = c[k]));
    }
    if (a.services) {
      const c = F.parts.parseSys('serviços: ' + a.services).cfg;
      if (c.services) cfg.services = c.services;
    }
    if (a.fields) {
      const c = F.parts.parseSys('campos: ' + a.fields).cfg;
      if (c.fields) cfg.fields = c.fields;
    }
    return plan;
  }

  // cor principal e tema claro/escuro (depois de criar)
  function design(site, a) {
    if (!a || !site) return;
    const c = site.theme.colors;
    if (a.mode === 'escuro' && !u.isDark(c.bg)) Object.assign(c, { bg: '#0f1012', text: '#f2f1ee' });
    if (a.mode === 'claro' && u.isDark(c.bg)) Object.assign(c, { bg: '#f7f5f0', text: '#17171a' });
    if (a.mode === 'escuro' || a.mode === 'claro') Object.assign(c, { surface: u.mix(c.bg, c.text, 0.06), muted: u.mix(c.text, c.bg, 0.42), border: u.mix(c.bg, c.text, 0.14) });
    if (/^#[0-9a-f]{6}$/i.test(a.color || '')) {
      c.primary = a.color;
      c.accent = u.mix(a.color, c.text, 0.25);
      if (c.shift) c.shift = [a.color, c.accent];
    }
  }

  F.ask = { list, open, apply, design };
})();
