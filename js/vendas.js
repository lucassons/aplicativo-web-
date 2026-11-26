/* Forja — vendas: painel de quanto está travado/pago e gerador de proposta pronta (texto para o WhatsApp).
   Lê só o que o Forja já guarda em cada criação (site.publish: demonstração, link oficial, trava de pagamento). */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = u.esc;
  const I = (n) => F.icon(n, 'class="ic"');
  const brl = (n) => F.pix.brl(n);
  const KW = { site: 'site', app: 'aplicativo', sys: 'sistema', db: 'banco de dados' };

  const num = (v) => {
    const s = String(v == null ? '' : v).replace(/[^\d.,]/g, '');
    if (!s) return 0;
    const n = parseFloat(/,\d{1,2}$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, ''));
    return isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
  };

  // em que pé está a venda desta criação (ou null se nada foi publicado nem orçado)
  function status(site) {
    const p = (site && site.publish) || {};
    const lk = p.lock || {};
    const q = p.quote && p.quote.price ? p.quote.price : 0;
    if (lk.on) return { k: 'wait', txt: 'Aguardando o pagamento', price: lk.price || q, at: lk.at || 0 };
    if (lk.releasedAt) return { k: 'paid', txt: 'Pago e liberado', price: lk.price || q, at: lk.releasedAt };
    if (p.live && p.live.url) return { k: 'live', txt: 'No ar', price: q, at: p.live.at || 0 };
    if (p.demo && p.demo.url) return { k: 'demo', txt: p.demo.closed ? 'Demonstração encerrada' : 'Demonstração no ar', price: q, at: p.demo.at || 0 };
    if (q) return { k: 'quote', txt: 'Proposta enviada', price: q, at: p.quote.at || 0 };
    return null;
  }

  function summary(sites) {
    const now = new Date();
    const out = { wait: { n: 0, sum: 0 }, paid: { n: 0, sum: 0 }, month: { n: 0, sum: 0 }, demo: 0, quote: 0, rows: [] };
    (sites || []).forEach((s) => {
      const st = status(s);
      if (!st) return;
      out.rows.push({ site: s, st });
      if (st.k === 'wait') { out.wait.n++; out.wait.sum += st.price; }
      else if (st.k === 'paid') {
        out.paid.n++;
        out.paid.sum += st.price;
        const d = new Date(st.at);
        if (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()) { out.month.n++; out.month.sum += st.price; }
      } else if (st.k === 'demo' && !(s.publish.demo && s.publish.demo.closed)) out.demo++;
      else if (st.k === 'quote') out.quote++;
    });
    const order = { wait: 0, demo: 1, quote: 2, live: 3, paid: 4 };
    out.rows.sort((a, b) => order[a.st.k] - order[b.st.k] || (b.st.at || 0) - (a.st.at || 0));
    return out;
  }

  const PILL = { wait: 'warn', paid: 'ok', live: 'ok', demo: '', quote: '' };
  function badge(site) {
    const st = status(site);
    if (!st) return '';
    return `<span class="sale-pill ${PILL[st.k] || ''}" title="${esc(st.txt)}">${I(st.k === 'paid' ? 'check' : st.k === 'wait' ? 'lock' : st.k === 'quote' ? 'edit' : 'globe')}${esc(st.txt)}${st.price ? ' · ' + esc(brl(st.price)) : ''}</span>`;
  }

  function panel(sites) {
    const S = summary(sites);
    if (!sites || !sites.length) return '';
    const tile = (cls, ic, n, label, sub) => `<div class="sale-tile ${cls}"><span class="sale-ic">${I(ic)}</span><b>${esc(n)}</b><small>${esc(label)}</small>${sub ? `<em>${esc(sub)}</em>` : ''}</div>`;
    const rows = S.rows
      .slice(0, 8)
      .map(({ site, st }) => `<li data-sale-id="${esc(site.id)}"><div><b>${esc(site.meta.name || 'Sem nome')}</b><small>${esc(F.parts.KINDS[F.parts.kindOfSite(site)].label)} · ${badge(site)}</small></div><div class="row-btns"><button type="button" class="btn-s" data-sale-prop="${esc(site.id)}">${I('message')}Proposta</button><button type="button" class="btn-s${st.k === 'wait' ? ' primary' : ''}" data-sale-open="${esc(site.id)}">${I(st.k === 'wait' ? 'check' : 'external')}${st.k === 'wait' ? 'Liberar' : 'Abrir'}</button></div></li>`)
      .join('');
    return `<details class="sale-box"${S.rows.length ? ' open' : ''}><summary><b>${I('layers')}Vendas</b><small>${S.wait.n ? esc(brl(S.wait.sum)) + ' para receber' : S.paid.n ? esc(brl(S.paid.sum)) + ' recebidos' : 'Demonstração → proposta → Pix'}</small></summary>
<div class="sale-tiles">${tile('wait', 'lock', S.wait.n, 'aguardando pagamento', S.wait.sum ? brl(S.wait.sum) : '')}${tile('paid', 'check', S.paid.n, 'pagos e liberados', S.paid.sum ? brl(S.paid.sum) : '')}${tile('month', 'calendar', brl(S.month.sum), 'recebido neste mês', S.month.n ? S.month.n + (S.month.n === 1 ? ' venda' : ' vendas') : '')}${tile('demo', 'globe', S.demo, 'demonstrações no ar', S.quote ? S.quote + ' proposta(s) sem link' : '')}</div>
${rows ? `<ul class="sale-list">${rows}</ul>` : '<p class="hint">Quando você publicar uma demonstração ou um link com trava de pagamento, ele aparece aqui com o valor e a situação.</p>'}
<div class="row-btns"><button type="button" class="btn-s primary" data-sale-prop="">${I('message')}Criar proposta pronta</button></div>
<p class="hint">O valor “recebido” só conta quando você toca em <b>Cliente pagou — liberar</b> (aí o Forja sabe que o dinheiro caiu).</p></details>`;
  }

  /* ---------- proposta pronta ---------- */
  function includes(site) {
    const m = site.meta || {};
    const kd = F.parts.kindOfSite(site);
    const L = [];
    const secs = (site.sections || []).filter((x) => !x.hidden && !['nav', 'footer'].includes(x.type));
    if (kd === 'site') L.push(`Site profissional com ${secs.length} seções, bonito no celular e no computador`);
    if (kd === 'app') L.push('Aplicativo que o cliente instala no celular (ícone na tela, tela cheia, abre até sem internet)');
    if (kd === 'sys') L.push('Sistema funcionando, pronto para usar no dia a dia');
    if (kd === 'db') L.push('Banco de dados com painel para a equipe cadastrar, buscar e editar');
    if (m.whatsapp) L.push('Botão de WhatsApp direto para ' + m.whatsapp);
    (site.sections || []).filter((x) => F.sys && F.sys.TYPES.includes(x.type)).forEach((x) => {
      const k = F.sys.kind(F.sys.kindOf(x));
      if (k && k.name && !L.includes(k.name)) L.push(k.name);
    });
    if (m.login) L.push('Login: clientes criam conta e acompanham pedidos; a equipe gerencia');
    if (m.social && (m.social.chat || m.social.feed)) L.push('Conversas e mural dentro do app');
    if (m.notices) L.push('Avisos para todos que têm o app');
    if ((m.tables || []).length) L.push('Cadastros: ' + m.tables.map((t) => t.name).join(', '));
    if (site.db || site.fb) L.push('Agendamentos, pedidos e mensagens guardados com reserva de segurança (nada se perde)');
    if (kd === 'site') L.push('Aparece no Google (título, descrição e mapa do site) e já sai protegido (HTTPS, anti-robô)');
    return L;
  }
  const kwOf = (site) => KW[F.parts.kindOfSite(site)] || 'site';

  function message(o) {
    const nm = String(o.contato || '').trim();
    const L = [];
    L.push(`Olá${nm ? ', ' + nm : ''}! Tudo bem? 😊`);
    L.push(`Preparei a proposta do ${o.tipo} da *${o.empresa}*:`);
    L.push('');
    L.push('✅ *O que está incluído*');
    o.itens.forEach((x) => L.push('• ' + x));
    L.push('');
    L.push(`💰 *Investimento:* ${brl(o.valor)} (pagamento por Pix)`);
    if (o.entrada > 0 && o.entrada < 100) {
      const e = Math.round(o.valor * o.entrada) / 100;
      L.push(`   Entrada de ${o.entrada}% (${brl(e)}) para começar e ${brl(Math.round((o.valor - e) * 100) / 100)} na entrega`);
    }
    if (o.mensal > 0) L.push(`🔧 *Manutenção mensal (opcional):* ${brl(o.mensal)} — ajustes, atualizações e suporte`);
    L.push(`⏱ *Entrega:* ${o.prazo || 'no mesmo dia'}`);
    L.push(`📅 Proposta válida por ${o.validade} dia${o.validade === 1 ? '' : 's'}.`);
    if (o.demo) {
      L.push('');
      L.push('👀 Já deixei uma prévia no ar para você ver: ' + o.demo);
    }
    L.push('');
    L.push('Fechando, é só pagar o Pix: o link oficial abre sozinho assim que o pagamento cair. Qualquer dúvida, é só chamar!');
    return L.join('\n');
  }

  function dlg() {
    let d = $('#dlg-prop');
    if (d) return d;
    d = document.createElement('dialog');
    d.id = 'dlg-prop';
    d.className = 'dlg';
    d.innerHTML = `<div class="dlg-in">
<header><h2>${I('message')}Proposta pronta</h2><button class="ib" data-close title="Fechar">${I('x')}</button></header>
<p class="hint">Escolha a criação, coloque o valor e copie a mensagem para mandar no WhatsApp. O valor também vira o preço da trava de pagamento.</p>
<label class="fld">Para qual criação<select id="pp-site" class="inp"></select></label>
<div class="row2"><label class="fld">Nome do cliente <small>(para o “Olá”)</small><input id="pp-contato" class="inp" maxlength="40" autocomplete="off" placeholder="Ex.: Marcos"></label><label class="fld">Empresa<input id="pp-empresa" class="inp" maxlength="80" autocomplete="off"></label></div>
<div class="row2"><label class="fld">Valor (R$)<input id="pp-valor" class="inp" inputmode="decimal" autocomplete="off" placeholder="Ex.: 497"></label><label class="fld">Entrada<select id="pp-entrada" class="inp"><option value="0">Pagar tudo de uma vez</option><option value="30">30% na entrada</option><option value="50">50% na entrada</option></select></label></div>
<div class="row2"><label class="fld">Entrega<input id="pp-prazo" class="inp" maxlength="60" autocomplete="off" value="no mesmo dia, assim que o Pix cair"></label><label class="fld">Validade (dias)<input id="pp-valid" class="inp" inputmode="numeric" maxlength="2" autocomplete="off" value="3"></label></div>
<label class="fld">Manutenção mensal (R$, opcional)<input id="pp-mensal" class="inp" inputmode="decimal" autocomplete="off" placeholder="Ex.: 49"></label>
<label class="fld">O que está incluído <small>(uma linha cada; pode editar)</small><textarea id="pp-itens" class="inp" rows="6"></textarea></label>
<label class="fld">WhatsApp do cliente <small>(opcional — abre a conversa já com a mensagem)</small><input id="pp-wa" class="inp" inputmode="tel" autocomplete="off" placeholder="(84) 99999-1234"></label>
<label class="fld">Mensagem<textarea id="pp-msg" class="inp" rows="12"></textarea></label>
<div class="row-btns"><button type="button" class="btn-s" id="pp-copy">${I('copy')}Copiar mensagem</button><a class="btn-s primary" id="pp-send" target="_blank" rel="noopener">${I('whatsapp')}Mandar no WhatsApp</a></div>
<p class="test-out" id="pp-out"></p></div>`;
    document.body.appendChild(d);
    d.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]') || e.target === d) d.close();
    });
    return d;
  }

  let CUR = { sites: [], site: null };
  function build() {
    const d = dlg();
    const s = CUR.site;
    if (!s) return;
    const o = {
      contato: $('#pp-contato', d).value,
      empresa: $('#pp-empresa', d).value.trim() || s.meta.name || 'sua empresa',
      tipo: kwOf(s),
      itens: $('#pp-itens', d).value.split('\n').map((x) => x.replace(/^[•\-\s]+/, '').trim()).filter(Boolean),
      valor: num($('#pp-valor', d).value),
      entrada: +$('#pp-entrada', d).value || 0,
      mensal: num($('#pp-mensal', d).value),
      prazo: $('#pp-prazo', d).value.trim(),
      validade: Math.max(1, Math.min(60, parseInt($('#pp-valid', d).value, 10) || 3)),
      demo: s.publish && s.publish.demo && s.publish.demo.url && !s.publish.demo.closed ? s.publish.demo.url : '',
    };
    const txt = o.valor > 0 ? message(o) : 'Coloque o valor para montar a proposta.';
    $('#pp-msg', d).value = txt;
    const wa = F.lock.waNumber($('#pp-wa', d).value);
    $('#pp-send', d).href = 'https://wa.me/' + (wa || '') + '?text=' + encodeURIComponent(txt);
    $('#pp-send', d).setAttribute('aria-disabled', o.valor > 0 ? 'false' : 'true');
    return o;
  }
  function fillFor(site) {
    const d = dlg();
    CUR.site = site;
    const last = u.store.get('proposta', {}) || {};
    const q = (site.publish && site.publish.quote) || {};
    $('#pp-empresa', d).value = site.meta.name || '';
    $('#pp-contato', d).value = '';
    $('#pp-valor', d).value = String(q.price || (site.publish && site.publish.lock && site.publish.lock.price) || last.valor || '').replace('.', ',');
    $('#pp-entrada', d).value = String(last.entrada || 0);
    $('#pp-mensal', d).value = last.mensal ? String(last.mensal).replace('.', ',') : '';
    $('#pp-prazo', d).value = last.prazo || 'no mesmo dia, assim que o Pix cair';
    $('#pp-valid', d).value = String(last.validade || 3);
    $('#pp-itens', d).value = includes(site).join('\n');
    $('#pp-wa', d).value = (site.meta && site.meta.whatsapp) || '';
    $('#pp-out', d).textContent = '';
    build();
  }
  async function openProposal(id) {
    const sites = await F.db.all();
    if (!sites.length) return u.toast('Crie algo primeiro: a proposta usa o que o Forja montou.', 'warn', 4000);
    CUR.sites = sites;
    const d = dlg();
    const sel = $('#pp-site', d);
    sel.innerHTML = sites.map((s) => `<option value="${esc(s.id)}">${esc(s.meta.name || 'Sem nome')} — ${esc(F.parts.KINDS[F.parts.kindOfSite(s)].label)}</option>`).join('');
    const start = (id && sites.find((s) => s.id === id)) || (F.editor && F.editor.site && sites.find((s) => s.id === F.editor.site.id)) || sites[0];
    sel.value = start.id;
    if (!d.dataset.bound) {
      d.dataset.bound = '1';
      sel.addEventListener('change', () => fillFor(CUR.sites.find((s) => s.id === sel.value)));
      ['pp-contato', 'pp-empresa', 'pp-valor', 'pp-entrada', 'pp-mensal', 'pp-prazo', 'pp-valid', 'pp-itens', 'pp-wa'].forEach((k) => d.querySelector('#' + k).addEventListener('input', build));
      $('#pp-copy', d).onclick = async () => {
        const o = build();
        const out = $('#pp-out', d);
        if (!o || !(o.valor > 0)) {
          out.textContent = 'Coloque o valor da proposta.';
          out.className = 'test-out err';
          return;
        }
        try {
          await navigator.clipboard.writeText($('#pp-msg', d).value);
        } catch (e) {
          $('#pp-msg', d).select();
          try { document.execCommand('copy'); } catch (er) { /* o texto já está selecionado */ }
        }
        await remember(o);
        out.textContent = 'Mensagem copiada ✓ O valor ficou guardado: ele já aparece na trava de pagamento.';
        out.className = 'test-out ok';
      };
      $('#pp-send', d).addEventListener('click', async (e) => {
        const o = build();
        if (!o || !(o.valor > 0)) {
          e.preventDefault();
          $('#pp-out', d).textContent = 'Coloque o valor da proposta.';
          $('#pp-out', d).className = 'test-out err';
          return;
        }
        await remember(o);
      });
    }
    fillFor(start);
    d.showModal();
  }
  // guarda o valor na criação (a trava de pagamento começa com ele) e o jeito de propor para a próxima
  async function remember(o) {
    const s = CUR.site;
    u.store.set('proposta', { valor: o.valor, entrada: o.entrada, mensal: o.mensal, prazo: o.prazo, validade: o.validade });
    if (!s) return;
    const fresh = (await F.db.get(s.id)) || s;
    fresh.publish = Object.assign({}, fresh.publish, { quote: { price: o.valor, at: Date.now() } });
    if (F.editor && F.editor.site && F.editor.site.id === fresh.id) F.editor.site.publish = fresh.publish;
    await F.db.put(fresh);
    document.dispatchEvent(new CustomEvent('forja:sales'));
  }

  F.sales = { status, summary, badge, panel, includes, message, openProposal, num };
})();
