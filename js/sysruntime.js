/* Forja — código que roda DENTRO do site publicado (vai embutido no HTML final):
   agendamento com horários livres, reservas, carrinho de pedidos, orçamento,
   envio para o WhatsApp e para o banco de dados (planilha), botão de compartilhar
   com QR code e a faixa de "demonstração". Escrito em JavaScript simples (ES5). */
(function () {
  'use strict';
  const F = (window.F = window.F || {});

  F.sysRuntime = function (S) {
    var d = document, w = window;
    var $ = function (s, r) { return (r || d).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
    var L = S.str || {};
    var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var ymd = function (dt) { return dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate()); };
    var toMin = function (h) { var p = String(h || '0:0').split(/[:h]/); return (+p[0] || 0) * 60 + (+p[1] || 0); };
    var hhmm = function (m) { return pad(Math.floor(m / 60) % 24) + ':' + pad(m % 60); };
    var money = function (v, cur) { var n = Number(v || 0); var s; try { s = n.toLocaleString(S.locale, { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); } catch (e) { s = String(n); } return (cur || S.cur || '') + ' ' + s; };
    var dayTxt = function (dt, o) { try { return dt.toLocaleDateString(S.locale, o); } catch (e) { return ymd(dt); } };
    var parseYmd = function (s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
    var icon = { ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>', share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>', x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>' };

    function waUrl(text, num) { var n = num || S.wa; return n ? 'https://wa.me/' + n + '?text=' + encodeURIComponent(text) : ''; }
    function openUrl(u) { if (!u) return false; var x = w.open(u, '_blank'); if (!x) location.href = u; return true; }
    function post1(url, body) {
      return fetch(url, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.json(); }).catch(function () { return null; });
    }
    /* ---------- Firebase (Firestore): terceiro banco, reserva dos pedidos e dos horários ---------- */
    function fbStr(v, n) { return { stringValue: String(v == null ? '' : v).slice(0, n || 500) }; }
    function fbId() { var a = '', c = 'abcdefghijklmnopqrstuvwxyz0123456789'; for (var i = 0; i < 20; i++) a += c.charAt(Math.floor(Math.random() * c.length)); return a; }
    function fbBase() { return 'https://firestore.googleapis.com/v1/projects/' + S.fb.p + '/databases/(default)/documents'; }
    function fbAdd(type, data) {
      if (!S.fb) return Promise.resolve(null);
      var d = data || {}, rid = fbId();
      var dur = { integerValue: String(Math.max(0, Math.min(1440, +d.dur || 0))) };
      var f = { site: fbStr(S.site, 80), siteName: fbStr(S.name, 120), tipo: fbStr(type, 20), nome: fbStr(d.nome, 200), contato: fbStr(d.contato, 200), item: fbStr(d.servico || d.itens || d.servicos, 800), data: fbStr(d.data, 10), hora: fbStr(d.hora, 5), dur: dur, pessoas: fbStr(d.pessoas, 20), total: fbStr(d.total, 40), obs: fbStr(d.obs || d.descricao || d.prazo, 2000), resumo: fbStr(d.resumo, 2000), saida: fbStr(d.saida, 200), criado: { timestampValue: new Date().toISOString() } };
      var doc = 'projects/' + S.fb.p + '/databases/(default)/documents/';
      var slot = !!(d.data && d.hora && /agendamento|reserva/.test(type));
      var cap = Math.max(1, Math.min(50, +d.cap || 1));
      var key = '?key=' + encodeURIComponent(S.fb.k);
      var sidOf = function (n) { return (S.site + '_' + d.data + '_' + String(d.hora).replace(':', '') + '_' + n).replace(/[^A-Za-z0-9_-]/g, ''); };
      // cada horário tem uma "vaga" com nome fixo: criar duas vezes a mesma vaga é recusado pelo Firebase (ninguém marca o mesmo horário duas vezes)
      var tryN = function (n) {
        var writes = [{ update: { name: doc + 'registros/' + rid, fields: f }, currentDocument: { exists: false } }];
        if (slot) writes.push({ update: { name: doc + 'ocupados/' + sidOf(n), fields: { site: fbStr(S.site, 80), data: fbStr(d.data, 10), hora: fbStr(d.hora, 5), dur: dur, n: { integerValue: String(n) } } }, currentDocument: { exists: false } });
        return fetch(fbBase() + ':commit' + key, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ writes: writes }) }).then(function (r) {
          if (r.ok) return { ok: true, via: 'firebase' };
          if (!slot || !/^(403|409|400|412)$/.test(String(r.status))) return { ok: false, erro: 'fb' };
          // recusou a vaga: se ela já existe (qualquer leitor pode olhar), o horário está ocupado; senão foi outro erro
          return fetch(fbBase() + '/ocupados/' + sidOf(n) + key).then(function (g) {
            if (!g.ok) return { ok: false, erro: 'fb' };
            return n < cap ? tryN(n + 1) : { ok: false, erro: 'ocupado' };
          });
        }).catch(function () { return { ok: false, erro: 'rede' }; });
      };
      return tryN(1);
    }
    function fbBusy(date) {
      if (!S.fb) return Promise.resolve([]);
      var eq = function (k, v) { return { fieldFilter: { field: { fieldPath: k }, op: 'EQUAL', value: { stringValue: v } } }; };
      var q = { structuredQuery: { from: [{ collectionId: 'ocupados' }], where: { compositeFilter: { op: 'AND', filters: [eq('site', S.site), eq('data', date)] } }, limit: 300 } };
      return fetch(fbBase() + ':runQuery?key=' + encodeURIComponent(S.fb.k), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(q) }).then(function (r) { return r.json(); }).then(function (arr) {
        var out = [];
        (Array.isArray(arr) ? arr : []).forEach(function (x) { var f = x && x.document && x.document.fields; if (f && f.hora) out.push({ h: f.hora.stringValue, dur: +(f.dur && f.dur.integerValue) || 0, n: 1 }); });
        return out;
      }).catch(function () { return []; });
    }
    function db(type, data) {
      if ((!S.db && !S.fb) || S.edit) return Promise.resolve(null);
      var body = { action: 'add', site: S.site, siteName: S.name, type: type, data: data, aviso: S.notify ? 1 : undefined, token: (sess && sess.token) || undefined };
      // o horário que este aparelho acabou de marcar fica guardado como ocupado
      var lembra = function (res) {
        if (res && res.ok && data && data.data && data.hora) {
          var KB = 'forja-busy:' + S.site + ':' + data.data;
          try { var l = JSON.parse(localStorage.getItem(KB) || '[]'); l.push({ h: data.hora, dur: +data.dur || 0, n: 1 }); localStorage.setItem(KB, JSON.stringify(l)); } catch (e) {}
        }
        return res;
      };
      // último recurso: o Firebase (se também falhar, fica a resposta do banco anterior)
      var viaFb = function (prev) {
        if (!S.fb) return lembra(prev);
        return fbAdd(type, data).then(function (r) { return lembra(r && (r.ok || r.erro === 'ocupado') ? r : (prev || r)); });
      };
      if (!S.db) return viaFb(null);
      return post1(S.db, body).then(function (res) {
        // banco reserva: o principal não respondeu, deu erro do Google ou chegou no limite → vai para o reserva; depois o Firebase
        var falhou = !res || (res.ok === false && !/^(ocupado|tipo|dados)$/.test(String(res.erro || '')));
        if (!falhou) return lembra(res);
        if (!S.db2) return viaFb(res);
        var b2 = {};
        for (var k in body) b2[k] = body[k];
        b2.token = undefined;
        b2.reserva = 1;
        return post1(S.db2, b2).then(function (r2) {
          var f2 = !r2 || (r2.ok === false && !/^(ocupado|tipo|dados)$/.test(String(r2.erro || '')));
          return f2 ? viaFb(r2 || res) : lembra(r2);
        });
      });
    }
    // horários ocupados: junta o principal e o reserva (nada de marcar duas vezes o mesmo horário)
    function busy(date) {
      if ((!S.db && !S.fb) || S.edit) return Promise.resolve([]);
      var KB = 'forja-busy:' + S.site + ':' + date;
      var one = function (base) {
        var u = base + (base.indexOf('?') < 0 ? '?' : '&') + 'action=busy&site=' + encodeURIComponent(S.site) + '&date=' + date;
        return fetch(u).then(function (r) { return r.json(); }).then(function (j) { return j && j.busy ? j.busy : null; }).catch(function () { return null; });
      };
      return Promise.all([S.db ? one(S.db) : Promise.resolve([]), S.db2 ? one(S.db2) : Promise.resolve([]), fbBusy(date)]).then(function (a) {
        var main = a[0];
        // o principal não respondeu: usa os horários ocupados que este aparelho já viu
        if (S.db) {
          if (main) { try { localStorage.setItem(KB, JSON.stringify(main)); } catch (e) {} }
          else { try { main = JSON.parse(localStorage.getItem(KB) || '[]'); } catch (e) { main = []; } }
        }
        return (main || []).concat(a[1] || [], a[2] || []);
      });
    }
    function cfgOf(f) { try { return JSON.parse(f.getAttribute('data-cfg') || '{}'); } catch (e) { return {}; } }
    function err(f, t) { var e = $('[data-err]', f); if (e) e.textContent = t || ''; }
    function sumHTML(rows, total) {
      return rows.map(function (r) { return '<div><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + (total ? '<div class="tot"><span>' + esc(L.total) + '</span><b>' + esc(total) + '</b></div>' : '');
    }
    function msgOf(title, rows, total) {
      return '*' + title + '* — ' + S.name + '\n' + rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n') + (total ? '\n*' + L.total + ': ' + total + '*' : '');
    }
    // envia: planilha (se houver) + WhatsApp; mostra a tela de sucesso
    var T0 = Date.now();
    function spam(f) {
      if (f.elements.website && f.elements.website.value) return 'bot';
      if (Date.now() - T0 < 2500) return 'bot';
      var k = 'forja-rl', now = Date.now(), list = [];
      try { list = JSON.parse(localStorage.getItem(k) || '[]').filter(function (t) { return now - t < 6e5; }); } catch (e) {}
      if (list.length >= 6) return 'many';
      list.push(now);
      try { localStorage.setItem(k, JSON.stringify(list)); } catch (e) {}
      return '';
    }
    function finish(f, type, title, rows, total, data, okTitle, okTxt, ics) {
      var go = $('.sys-go', f);
      if (S.edit) { err(f, ''); showDone(); return; }
      var sp = spam(f);
      if (sp === 'many') { err(f, L.tooMany); return; }
      if (sp === 'bot') { showDone(); return; }
      if (go) { go.disabled = true; go.setAttribute('data-t', go.innerHTML); go.textContent = L.sending; }
      var msg = msgOf(title, rows, total);
      // abre o WhatsApp já (precisa ser no clique para não ser bloqueado)
      var opened = S.wa ? openUrl(waUrl(msg)) : false;
      db(type, data).then(function (res) {
        if (go) { go.disabled = false; go.innerHTML = go.getAttribute('data-t'); }
        if (res && res.ok === false && res.erro === 'ocupado') { err(f, L.taken); f.dispatchEvent(new Event('forja:refresh')); return; }
        if (!opened && !(res && res.ok)) { if (S.mail) location.href = 'mailto:' + S.mail + '?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(msg); else if (!S.db && !S.fb) { err(f, L.noContact); return; } }
        showDone();
      });
      function showDone() {
        var box = $('[data-done]', f);
        // esconde tudo do formulário menos a caixa de sucesso (subindo até o form)
        for (var el = box; el && el !== f; el = el.parentNode) {
          Array.prototype.forEach.call(el.parentNode.children, function (x) { if (x !== el && !x.hasAttribute('data-was')) { x.setAttribute('data-was', x.hidden ? '1' : ''); x.hidden = true; } });
        }
        var cal = ics ? '<a class="btn btn-ghost" download="agenda.ics" href="data:text/calendar;charset=utf-8,' + encodeURIComponent(ics) + '">' + esc(L.addCal) + '</a>' : '';
        var waB = S.wa ? '<a class="btn btn-primary" target="_blank" rel="noopener" href="' + esc(waUrl(msg)) + '">' + esc(L.openWa) + '</a>' : '';
        box.innerHTML = '<div class="ok-ic">' + icon.ok + '</div><h3>' + esc(okTitle) + '</h3><p>' + esc(okTxt) + '</p><div class="sys-sum">' + sumHTML(rows, total) + '</div><div class="row">' + waB + cal + '<button type="button" class="btn btn-ghost" data-again>' + esc(L.again) + '</button></div>';
        box.hidden = false;
        $('[data-again]', box).onclick = function () {
          box.hidden = true;
          $$('[data-was]', f).forEach(function (el) { el.hidden = el.getAttribute('data-was') === '1'; el.removeAttribute('data-was'); });
          f.reset(); f.dispatchEvent(new Event('forja:reset'));
        };
        var top = f.getBoundingClientRect().top + w.scrollY - 90;
        w.scrollTo({ top: top, behavior: 'smooth' });
      }
    }
    function need(f, names) {
      var miss = [];
      names.forEach(function (n) { var el = f.elements[n[0]]; if (el && !String(el.value || '').trim()) miss.push(n[1]); });
      if (miss.length) { err(f, L.missing + miss.join(', ')); return false; }
      return true;
    }
    function icsOf(title, start, mins) {
      var z = function (dt) { return dt.getFullYear() + pad(dt.getMonth() + 1) + pad(dt.getDate()) + 'T' + pad(dt.getHours()) + pad(dt.getMinutes()) + '00'; };
      var end = new Date(start.getTime() + (mins || 60) * 60000);
      return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Forja//Site//PT', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@forja', 'DTSTAMP:' + z(new Date()), 'DTSTART:' + z(start), 'DTEND:' + z(end), 'SUMMARY:' + title.replace(/[,;\n]/g, ' '), 'LOCATION:' + (S.addr || S.name).replace(/[,;\n]/g, ' '), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    }

    /* ---------- agendamento / reserva ---------- */
    $$('[data-book]').forEach(function (f) {
      var c = cfgOf(f), mode = c.mode || 'agenda', st = { date: '', time: '' };
      // fecha depois da meia-noite (ex.: 18:00–02:00, ou até 00:00): os horários da madrugada contam como continuação do dia
      var openM = toMin(c.open), night = toMin(c.close) <= openM;
      var nightM = function (m) { return night && m < openM ? m + 1440 : m; };
      var daysEl = $('[data-days]', f), slotsEl = $('[data-slots]', f), sum = $('[data-sum]', f);
      var svc = function () { var r = $('input[name=svc]:checked', f); return r ? c.services[+r.value] : null; };
      function summary() {
        var rows = [], s = svc(), total = '';
        if (s) rows.push([mode === 'estadia' ? L.room : L.service, s.name]);
        if (mode === 'estadia') {
          var a = f.elements['in'].value, b = f.elements['out'].value;
          if (a) rows.push([L.checkin, dayTxt(parseYmd(a), { weekday: 'short', day: '2-digit', month: 'short' })]);
          if (b) rows.push([L.checkout, dayTxt(parseYmd(b), { weekday: 'short', day: '2-digit', month: 'short' })]);
          if (a && b) { var n = Math.round((parseYmd(b) - parseYmd(a)) / 864e5); if (n > 0) { rows.push([L.nightsLbl, String(n)]); if (s && s.p) total = money(s.p * n, String(s.price).replace(/[\d.,\s]+$/, '').trim() || S.cur); } }
          rows.push([L.guests, f.elements.people.value]);
        } else {
          if (st.date) rows.push([L.day, dayTxt(parseYmd(st.date), { weekday: 'long', day: '2-digit', month: 'long' })]);
          if (st.time) rows.push([L.time, st.time]);
          if (mode === 'mesa') rows.push([L.people, f.elements.people.value]);
          else if (s && s.price) total = s.price;
        }
        sum.innerHTML = rows.length ? sumHTML(rows, total) : '';
        return { rows: rows, total: total };
      }
      function renderDays() {
        if (!daysEl) return;
        var now = new Date(), html = '', first = '';
        for (var i = 0, shown = 0; i < c.advance && shown < 60; i++) {
          var dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
          if (!c.days[dt.getDay()]) continue;
          if (i === 0 && now.getHours() * 60 + now.getMinutes() + 20 > toMin(c.close) + (night ? 1440 : 0)) continue;
          var k = ymd(dt); if (!first) first = k; shown++;
          var top = i === 0 ? L.today : i === 1 ? L.tomorrow : dayTxt(dt, { weekday: 'short' }).replace('.', '');
          html += '<button type="button" data-day="' + k + '"><span>' + esc(top) + '</span><b>' + dt.getDate() + '</b><span>' + esc(dayTxt(dt, { month: 'short' }).replace('.', '')) + '</span></button>';
        }
        daysEl.innerHTML = html;
      }
      function renderSlots() {
        if (!slotsEl || !st.date) return;
        slotsEl.innerHTML = '<p class="sys-hint">' + esc(L.loadingSlots) + '</p>';
        var date = st.date;
        busy(date).then(function (list) {
          if (date !== st.date) return;
          var s = svc(), len = mode === 'agenda' && s && s.duration ? s.duration : c.step;
          var now = new Date(), isToday = date === ymd(now), nowM = now.getHours() * 60 + now.getMinutes() + 20;
          var a = toMin(c.open), b = toMin(c.close), html = '';
          var pa = c.pause ? nightM(toMin(c.pause[0])) : 0, pb = c.pause ? nightM(toMin(c.pause[1])) : 0;
          if (b <= a) b += 24 * 60;
          for (var m = a; m + len <= b; m += c.step) {
            if (isToday && m < nowM) continue;
            if (pb > pa && m < pb && pa < m + len) continue; // pausa (almoço): sem horários
            var n = 0;
            list.forEach(function (it) { var x = nightM(toMin(it.h)), y = x + (+it.dur || c.step); if (m < y && x < m + len) n += +it.n || 1; });
            var h = hhmm(m), full = n >= c.cap;
            html += '<button type="button" data-time="' + h + '"' + (full ? ' disabled' : '') + (st.time === h && !full ? ' class="on"' : '') + '>' + h + '</button>';
          }
          if (st.time && !new RegExp('data-time="' + st.time + '"(?! disabled)').test(html)) st.time = '';
          slotsEl.innerHTML = html || '<p class="sys-hint">' + esc(L.noSlots) + '</p>';
          summary();
        });
      }
      if (daysEl) daysEl.addEventListener('click', function (e) {
        var b = e.target.closest('[data-day]'); if (!b) return;
        $$('[data-day]', daysEl).forEach(function (x) { x.classList.toggle('on', x === b); });
        st.date = b.getAttribute('data-day'); st.time = ''; err(f, ''); renderSlots(); summary();
      });
      if (slotsEl) slotsEl.addEventListener('click', function (e) {
        var b = e.target.closest('[data-time]'); if (!b || b.disabled) return;
        $$('[data-time]', slotsEl).forEach(function (x) { x.classList.toggle('on', x === b); });
        st.time = b.getAttribute('data-time'); err(f, ''); summary();
      });
      f.addEventListener('change', function (e) { if (e.target.name === 'svc' && st.date) renderSlots(); summary(); });
      f.addEventListener('forja:refresh', renderSlots);
      f.addEventListener('forja:reset', function () { st = { date: '', time: '' }; renderDays(); if (slotsEl) slotsEl.innerHTML = '<p class="sys-hint">' + esc(L.pickDayFirst) + '</p>'; summary(); });
      if (mode === 'estadia') {
        var tday = ymd(new Date());
        f.elements['in'].min = tday; f.elements.out.min = tday;
        // a saída começa no dia seguinte à entrada; se a saída ficou antes, ela vai para o dia seguinte
        f.elements['in'].addEventListener('change', function () {
          var v = f.elements['in'].value;
          if (!v) { f.elements.out.min = tday; return; }
          var p = parseYmd(v), nx = ymd(new Date(p.getFullYear(), p.getMonth(), p.getDate() + 1));
          f.elements.out.min = nx;
          if (f.elements.out.value && f.elements.out.value <= v) f.elements.out.value = nx;
          summary();
        });
      }
      f.addEventListener('submit', function (e) {
        e.preventDefault(); err(f, '');
        var s = svc();
        if (mode === 'estadia') {
          if (!need(f, [['in', L.checkin], ['out', L.checkout]])) return;
          if (parseYmd(f.elements.out.value) <= parseYmd(f.elements['in'].value)) { err(f, L.dateSoon); return; }
          if (f.elements['in'].value < ymd(new Date())) { err(f, L.datePast || L.dateSoon); return; }
        } else if (!st.date || !st.time) { err(f, L.missing + [st.date ? '' : L.day, st.time ? '' : L.time].filter(Boolean).join(', ')); return; }
        if (!need(f, [['nome', L.name], ['tel', L.phoneWa]])) return;
        var sm = summary(), rows = sm.rows.slice();
        rows.push([L.name, f.elements.nome.value.trim()], [L.phone, f.elements.tel.value.trim()]);
        if (f.elements.obs.value.trim()) rows.push([L.notes, f.elements.obs.value.trim()]);
        var title = mode === 'mesa' ? L.newTable : mode === 'estadia' ? L.newStay : L.newBooking;
        var data = { tipo: mode, cap: c.cap, servico: s ? s.name : '', data: mode === 'estadia' ? f.elements['in'].value : st.date, hora: st.time, saida: mode === 'estadia' ? f.elements.out.value : '', dur: mode === 'agenda' && s && s.duration ? s.duration : c.step, ab: night ? openM : 0, pessoas: f.elements.people ? f.elements.people.value : '', nome: f.elements.nome.value.trim(), contato: f.elements.tel.value.trim(), obs: f.elements.obs.value.trim(), total: sm.total, resumo: msgOf(title, rows, sm.total) };
        var d0 = parseYmd(st.date);
        // o horário da madrugada cai no dia seguinte do calendário (e a conta respeita o horário de verão de outros países)
        var ics = mode !== 'estadia' ? icsOf((s ? s.name + ' — ' : '') + S.name, new Date(d0.getFullYear(), d0.getMonth(), d0.getDate(), 0, nightM(toMin(st.time))), data.dur) : '';
        finish(f, mode === 'agenda' ? 'agendamento' : 'reserva', title, rows, sm.total, data, mode === 'agenda' ? L.booked : L.booked, L.bookedTxt, ics);
      });
      renderDays(); summary();
    });

    /* ---------- pedidos (carrinho) ---------- */
    $$('[data-order]').forEach(function (f) {
      var c = cfgOf(f), q = c.items.map(function () { return 0; });
      var bar = $('[data-bar]', f), co = $('[data-co]', f);
      var mode = function () { var r = $('input[name=mode]:checked', f); return r ? r.value : 'pickup'; };
      function calc() {
        var count = 0, sub = 0, lines = [];
        q.forEach(function (n, i) { if (n > 0) { count += n; sub += n * c.items[i].p; lines.push([n + '× ' + c.items[i].name, c.items[i].p ? money(n * c.items[i].p, c.cur) : L.onRequest]); } });
        var fee = mode() === 'delivery' ? c.fee : 0;
        return { count: count, sub: sub, fee: fee, total: sub + fee, lines: lines };
      }
      function upd() {
        var k = calc();
        q.forEach(function (n, i) { var el = $('[data-qty="' + i + '"]', f); if (el) el.textContent = n; });
        bar.hidden = !k.count;
        $('[data-cnt]', f).textContent = k.count + ' ' + (k.count === 1 ? L.item1 : L.items);
        $('[data-total]', f).textContent = money(k.total, c.cur);
        var cart = $('[data-cart]', f);
        cart.innerHTML = k.lines.length ? k.lines.map(function (l) { return '<div class="ord-line"><span>' + esc(l[0]) + '</span><b>' + esc(l[1]) + '</b></div>'; }).join('') : '<p class="sys-hint">' + esc(L.emptyCart) + '</p>';
        var rows = [[L.subtotal, money(k.sub, c.cur)]];
        if (k.fee) rows.push([L.deliveryFee, money(k.fee, c.cur)]);
        $('[data-sum]', f).innerHTML = k.count ? sumHTML(rows, money(k.total, c.cur)) : '';
        var addr = $('[data-addr]', f); if (addr) addr.hidden = mode() !== 'delivery';
        if (!k.count) co.hidden = true;
        return k;
      }
      f.addEventListener('click', function (e) {
        var inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
        if (inc) { q[+inc.getAttribute('data-inc')]++; upd(); }
        if (dec) { var i = +dec.getAttribute('data-dec'); q[i] = Math.max(0, q[i] - 1); upd(); }
        if (e.target.closest('[data-open-co]')) { co.hidden = false; co.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      });
      f.addEventListener('change', upd);
      f.addEventListener('forja:reset', function () { q = q.map(function () { return 0; }); upd(); });
      f.addEventListener('submit', function (e) {
        e.preventDefault(); err(f, '');
        var k = upd();
        if (!k.count) { err(f, L.emptyCart); return; }
        if (c.min && k.sub < c.min) { err(f, L.minOrder + ': ' + money(c.min, c.cur)); return; }
        var req = [['nome', L.name], ['tel', L.phoneWa]];
        if (mode() === 'delivery') req.push(['addr', L.address]);
        if (!need(f, req)) return;
        var rows = k.lines.slice();
        rows.push([mode() === 'delivery' ? L.delivery : L.pickup, mode() === 'delivery' ? f.elements.addr.value.trim() : S.addr || '✓']);
        if (k.fee) rows.push([L.deliveryFee, money(k.fee, c.cur)]);
        if (f.elements.pay) rows.push([L.payment, f.elements.pay.value]);
        rows.push([L.name, f.elements.nome.value.trim()], [L.phone, f.elements.tel.value.trim()]);
        if (f.elements.obs.value.trim()) rows.push([L.notes, f.elements.obs.value.trim()]);
        var total = money(k.total, c.cur);
        var data = { itens: k.lines.map(function (l) { return l[0] + ' (' + l[1] + ')'; }).join('; '), entrega: mode(), endereco: f.elements.addr ? f.elements.addr.value.trim() : '', pagamento: f.elements.pay ? f.elements.pay.value : '', nome: f.elements.nome.value.trim(), contato: f.elements.tel.value.trim(), obs: f.elements.obs.value.trim(), total: total, resumo: msgOf(L.newOrder, rows, total) };
        finish(f, 'pedido', L.newOrder, rows, total, data, L.ordered, L.orderedTxt, '');
      });
      upd();
    });

    /* ---------- orçamento ---------- */
    $$('[data-quote]').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault(); err(f, '');
        var opts = $$('input[name=opt]:checked', f).map(function (x) { return x.value; });
        if (!opts.length && !f.elements.desc.value.trim()) { err(f, L.missing + L.whatNeed.replace('?', '')); return; }
        if (!need(f, [['nome', L.name], ['tel', L.phoneWa]])) return;
        var rows = [];
        if (opts.length) rows.push([L.service, opts.join(', ')]);
        if (f.elements.urg) rows.push([L.urgency.replace('?', ''), f.elements.urg.value]);
        if (f.elements.desc.value.trim()) rows.push([L.describe, f.elements.desc.value.trim()]);
        rows.push([L.name, f.elements.nome.value.trim()], [L.phone, f.elements.tel.value.trim()]);
        var data = { servicos: opts.join(', '), prazo: f.elements.urg ? f.elements.urg.value : '', descricao: f.elements.desc.value.trim(), nome: f.elements.nome.value.trim(), contato: f.elements.tel.value.trim(), resumo: msgOf(L.newQuote, rows, '') };
        finish(f, 'orcamento', L.newQuote, rows, '', data, L.quoted, L.quotedTxt, '');
      });
    });

    /* ---------- loja: filtros, ver produto, tamanho/cor, sacola ---------- */
    $$('[data-shop]').forEach(function (f) {
      var c = cfgOf(f), bag = [], grid = $('.shop-grid', f), cards = $$('.shop-it', f);
      var bar = $('[data-bar]', f), co = $('[data-co]', f), qv = $('[data-qv]', f);
      var mode = function () { var r = $('input[name=mode]:checked', f); return r ? r.value : 'pickup'; };
      var imgOf = function (i) { var im = $('.shop-it[data-i="' + i + '"] img', f); return im ? im.currentSrc || im.src : ''; };
      function upd() {
        var count = 0, sub = 0;
        bag.forEach(function (b) { count += b.n; sub += b.n * c.items[b.i].p; });
        var fee = mode() === 'delivery' ? c.fee : 0;
        bar.hidden = !count;
        $('[data-cnt]', f).textContent = count + ' ' + (count === 1 ? L.item1 : L.items);
        $('[data-total]', f).textContent = money(sub + fee, c.cur);
        $('[data-cart]', f).innerHTML = bag.length ? bag.map(function (b, k) { var it = c.items[b.i]; return '<div class="ord-line"><span>' + esc(it.name + (b.size ? ' · ' + b.size : '') + (b.color ? ' · ' + b.color : '')) + '</span><span class="ord-q"><button type="button" data-bdec="' + k + '">−</button><span>' + b.n + '</span><button type="button" data-binc="' + k + '">+</button></span></div>'; }).join('') : '<p class="sys-hint">' + esc(L.emptyCart) + '</p>';
        var rows = [[L.subtotal, money(sub, c.cur)]];
        if (fee) rows.push([L.deliveryFee, money(fee, c.cur)]);
        $('[data-sum]', f).innerHTML = count ? sumHTML(rows, money(sub + fee, c.cur)) : '';
        var addr = $('[data-addr]', f); if (addr) addr.hidden = mode() !== 'delivery';
        if (!count) co.hidden = true;
        return { count: count, sub: sub, fee: fee, total: sub + fee };
      }
      function open(i) {
        var it = c.items[i];
        var chips = function (name, list) { return list.length ? '<div class="sys-chips">' + list.map(function (x, k) { return '<label class="sys-chip"><input type="radio" name="' + name + '" value="' + esc(x) + '"' + (name === 'qcolor' && k === 0 ? ' checked' : '') + '><span>' + esc(x) + '</span></label>'; }).join('') + '</div>' : ''; };
        qv.innerHTML = '<div class="qv-in"><button type="button" class="qv-x" aria-label="' + esc(L.close) + '">' + icon.x + '</button><div class="qv-img">' + (imgOf(i) ? '<img alt="" src="' + esc(imgOf(i)) + '">' : '') + '</div><div class="qv-tx"><h3>' + esc(it.name) + '</h3><div class="shop-pr">' + (it.old ? '<s>' + esc(money(it.old, c.cur)) + '</s>' : '') + esc(it.p ? money(it.p, c.cur) : L.onRequest) + '</div>' + (it.desc ? '<p>' + esc(it.desc) + '</p>' : '') +
          (it.sizes.length ? '<div class="sys-st">' + esc(L.size) + '</div>' + chips('qsize', it.sizes) : '') + (it.colors.length ? '<div class="sys-st">' + esc(L.color) + '</div>' + chips('qcolor', it.colors) : '') +
          '<div class="qv-q"><span class="sys-st" style="margin:0">' + esc(L.qty) + '</span><span class="ord-q"><button type="button" data-qn="-1">−</button><span data-qnv>1</span><button type="button" data-qn="1">+</button></span></div><p class="sys-err" data-qerr></p>' +
          (it.out ? '<button type="button" class="btn btn-ghost" disabled>' + esc(L.soldOutTag) + '</button>' : '<button type="button" class="btn btn-primary" data-qadd="' + i + '">' + esc(L.addBag) + '</button>') + '</div></div>';
        qv.hidden = false;
      }
      f.addEventListener('click', function (e) {
        var t = e.target;
        var cat = t.closest('[data-cat-btn]');
        if (cat) {
          $$('[data-cat-btn]', f).forEach(function (b) { b.classList.toggle('on', b === cat); });
          var v = cat.getAttribute('data-cat-btn');
          cards.forEach(function (el) { var it = c.items[+el.getAttribute('data-i')]; el.hidden = !(v === '*' || (v === '#new' ? it.isNew : it.cat === v)); });
          return;
        }
        var vw = t.closest('[data-view]'); if (vw) { open(+vw.getAttribute('data-view')); return; }
        if (t === qv || t.closest('.qv-x')) { qv.hidden = true; return; }
        var qn = t.closest('[data-qn]'); if (qn) { var el = $('[data-qnv]', qv); el.textContent = Math.max(1, Math.min(20, +el.textContent + +qn.getAttribute('data-qn'))); return; }
        var qa = t.closest('[data-qadd]');
        if (qa) {
          var i = +qa.getAttribute('data-qadd'), it = c.items[i];
          var sz = $('input[name=qsize]:checked', qv), cl = $('input[name=qcolor]:checked', qv);
          if (it.sizes.length && !sz) { $('[data-qerr]', qv).textContent = L.pickSize; return; }
          var key = i + '|' + (sz ? sz.value : '') + '|' + (cl ? cl.value : ''), n = +$('[data-qnv]', qv).textContent;
          var ex = bag.filter(function (b) { return b.key === key; })[0];
          if (ex) ex.n += n; else bag.push({ key: key, i: i, size: sz ? sz.value : '', color: cl ? cl.value : '', n: n });
          qa.textContent = L.added; upd();
          setTimeout(function () { qv.hidden = true; }, 600);
          return;
        }
        var bd = t.closest('[data-bdec]'), bi = t.closest('[data-binc]');
        if (bd) { var k = +bd.getAttribute('data-bdec'); bag[k].n--; if (bag[k].n <= 0) bag.splice(k, 1); upd(); }
        if (bi) { bag[+bi.getAttribute('data-binc')].n++; upd(); }
        if (t.closest('[data-open-co]')) { co.hidden = false; co.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      });
      f.addEventListener('change', function (e) {
        if (e.target.hasAttribute('data-sort')) {
          var m = +e.target.value;
          cards.slice().sort(function (a, b) { var A = +a.getAttribute('data-i'), B = +b.getAttribute('data-i'); return m === 0 ? A - B : m === 1 ? c.items[A].p - c.items[B].p : c.items[B].p - c.items[A].p; }).forEach(function (el) { grid.appendChild(el); });
          return;
        }
        if (!qv.contains(e.target)) upd();
      });
      f.addEventListener('forja:reset', function () { bag = []; upd(); });
      f.addEventListener('submit', function (e) {
        e.preventDefault(); err(f, '');
        var k = upd();
        if (!k.count) { err(f, L.emptyCart); return; }
        if (c.min && k.sub < c.min) { err(f, L.minOrder + ': ' + money(c.min, c.cur)); return; }
        var req = [['nome', L.name], ['tel', L.phoneWa]];
        if (mode() === 'delivery') req.push(['addr', L.address]);
        if (!need(f, req)) return;
        var rows = bag.map(function (b) { var it = c.items[b.i]; return [b.n + '× ' + it.name + (b.size ? ' (' + b.size + (b.color ? ', ' + b.color : '') + ')' : b.color ? ' (' + b.color + ')' : ''), it.p ? money(b.n * it.p, c.cur) : L.onRequest]; });
        rows.push([mode() === 'delivery' ? L.delivery : L.pickup, mode() === 'delivery' ? f.elements.addr.value.trim() : S.addr || '✓']);
        if (k.fee) rows.push([L.deliveryFee, money(k.fee, c.cur)]);
        if (f.elements.pay) rows.push([L.payment, f.elements.pay.value]);
        rows.push([L.name, f.elements.nome.value.trim()], [L.phone, f.elements.tel.value.trim()]);
        if (f.elements.obs.value.trim()) rows.push([L.notes, f.elements.obs.value.trim()]);
        var total = money(k.total, c.cur);
        var data = { itens: rows.slice(0, bag.length).map(function (r) { return r[0] + ' = ' + r[1]; }).join('; '), entrega: mode(), endereco: f.elements.addr ? f.elements.addr.value.trim() : '', pagamento: f.elements.pay ? f.elements.pay.value : '', nome: f.elements.nome.value.trim(), contato: f.elements.tel.value.trim(), obs: f.elements.obs.value.trim(), total: total, resumo: msgOf(L.newOrder, rows, total) };
        finish(f, 'pedido', L.newOrder, rows, total, data, L.ordered, L.orderedTxt, '');
      });
      upd();
    });

    /* ---------- calculadora de preço ---------- */
    $$('[data-calc]').forEach(function (f) {
      var c = cfgOf(f);
      function calc() {
        var r = $('input[name=opt]:checked', f), o = c.options[r ? +r.value : 0] || { name: '', p: 0 };
        var q = +f.elements.qty.value || 0;
        var ex = $$('input[name=ex]:checked', f).map(function (x) { return c.extras[+x.value]; });
        var per = o.p + ex.reduce(function (a, x) { return a + x.p; }, 0);
        var tot = c.base + q * per;
        $('[data-qty]', f).textContent = q + ' ' + c.unit;
        $('[data-total]', f).textContent = money(tot, c.cur);
        return { o: o, q: q, ex: ex, tot: tot };
      }
      f.addEventListener('input', calc); f.addEventListener('change', calc);
      f.addEventListener('forja:reset', calc);
      f.addEventListener('submit', function (e) {
        e.preventDefault(); err(f, '');
        if (!need(f, [['nome', L.name], ['tel', L.phoneWa]])) return;
        var k = calc(), total = money(k.tot, c.cur);
        var rows = [[L.option, k.o.name], [c.what || L.qty, k.q + ' ' + c.unit]];
        if (k.ex.length) rows.push([L.extrasLbl, k.ex.map(function (x) { return x.name; }).join(', ')]);
        rows.push([L.name, f.elements.nome.value.trim()], [L.phone, f.elements.tel.value.trim()]);
        if (f.elements.obs && f.elements.obs.value.trim()) rows.push([L.notes, f.elements.obs.value.trim()]);
        var data = { servico: k.o.name, pessoas: k.q + ' ' + c.unit, total: total, nome: f.elements.nome.value.trim(), contato: f.elements.tel.value.trim(), obs: (k.ex.map(function (x) { return x.name; }).join(', ') + ' ' + (f.elements.obs ? f.elements.obs.value.trim() : '')).trim(), resumo: msgOf(L.newCalc, rows, total) };
        finish(f, 'orcamento', L.newCalc, rows, total, data, L.calcDone, L.calcDoneTxt, '');
      });
      calc();
    });

    /* ---------- formulários (inscrição, lista VIP, pesquisa, vagas, livre) ---------- */
    $$('[data-fform]').forEach(function (f) {
      var c = cfgOf(f);
      f.addEventListener('click', function (e) {
        var b = e.target.closest('[data-star]'); if (!b) return;
        var box = b.parentNode, n = +b.getAttribute('data-star');
        f.elements[box.getAttribute('data-stars')].value = n + '/5';
        $$('[data-star]', box).forEach(function (x) { x.classList.toggle('on', +x.getAttribute('data-star') <= n); });
      });
      f.addEventListener('forja:reset', function () { $$('[data-star]', f).forEach(function (x) { x.classList.remove('on'); }); });
      f.addEventListener('submit', function (e) {
        e.preventDefault(); err(f, '');
        var rows = [], miss = [], nome = '', contato = '';
        c.fields.forEach(function (fd, i) {
          var el = f.elements['f' + i]; if (!el) return;
          var v = el.type === 'checkbox' ? (el.checked ? '✓' : '') : String(el.value || '').trim();
          if (fd.req && !v) miss.push(fd.label);
          if (v) rows.push([fd.label, v]);
          if (!nome && /^(texto|text)/.test(fd.type) && v) nome = v;
          if (!contato && /tel|mail/.test(fd.type) && v) contato = v;
        });
        if (miss.length) { err(f, L.missing + miss.join(', ')); return; }
        var data = { nome: nome, contato: contato, servico: c.title, obs: rows.map(function (r) { return r[0] + ': ' + r[1]; }).join(' | '), resumo: msgOf(c.title || L.newForm, rows, '') };
        finish(f, 'formulario', c.title || L.newForm, rows, '', data, L.formDone, c.success || L.formDoneTxt, '');
      });
    });

    /* ---------- atendimento automático (responde sozinho) ---------- */
    $$('[data-chatw]').forEach(function (box) {
      var c = cfgOf(box), btn = $('.cw-btn', box), p = $('.cw-p', box), log = $('.cw-log', box), chipsEl = $('.cw-chips', box), inp = $('.cw-f input', box);
      var started = false;
      var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' '); };
      function say(t, who, html) { var m = d.createElement('div'); m.className = 'cw-m ' + who; if (html) m.innerHTML = html; else m.textContent = t; log.appendChild(m); log.scrollTop = log.scrollHeight; }
      function answer(q) {
        var STOP = ' voces voce vcs qual quais que para com uma tem tenho gostaria queria saber por favor sobre meu minha esta isso essa esse pode podem fazem faz como ola bom dia boa tarde noite the you your what how are can does have los las una unos esta hola buenos usted ustedes '; 
        var w = norm(q).split(/\s+/).filter(function (x) { return x.length > 2 && STOP.indexOf(' ' + x + ' ') < 0; }), best = null, bs = 0;
        c.qa.forEach(function (it) { var hay = ' ' + norm(it.q + ' ' + it.keys) + ' ', s = 0; w.forEach(function (x) { if (hay.indexOf(x) >= 0) s += x.length > 4 ? 2 : 1; }); if (s > bs) { bs = s; best = it; } });
        return bs >= 2 || (bs >= 1 && w.length <= 2) ? best : null;
      }
      function ask(q) {
        if (!q) return;
        say(q, 'me');
        var a = answer(q);
        setTimeout(function () {
          if (a) say(a.a, 'bot');
          else say('', 'bot', esc(c.fallback) + (S.wa ? '<br><a target="_blank" rel="noopener noreferrer" href="' + esc(waUrl(q)) + '">' + esc(L.talkHuman) + '</a>' : ''));
        }, 450);
      }
      function start() {
        if (started) return; started = true;
        say(c.greeting, 'bot');
        chipsEl.innerHTML = c.qa.slice(0, 6).map(function (it, i) { return '<button type="button" data-cq="' + i + '">' + esc(it.q) + '</button>'; }).join('');
      }
      btn.addEventListener('click', function () { p.hidden = !p.hidden; if (!p.hidden) { start(); setTimeout(function () { inp.focus(); }, 50); } });
      $('.cw-x', box).addEventListener('click', function () { p.hidden = true; });
      chipsEl.addEventListener('click', function (e) { var b = e.target.closest('[data-cq]'); if (b) ask(c.qa[+b.getAttribute('data-cq')].q); });
      var send = function () { var v = inp.value.trim().slice(0, 300); inp.value = ''; ask(v); };
      $('.cw-f button', box).addEventListener('click', send);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send(); } });
    });

    /* ---------- formulário de contato também vai para a planilha ---------- */
    if ((S.db || S.fb) && !S.edit) d.addEventListener('submit', function (e) {
      var f = e.target;
      if (!f || !f.hasAttribute || !f.hasAttribute('data-form')) return;
      var fd = new FormData(f);
      db('contato', { nome: fd.get('nome') || '', contato: fd.get('contato') || '', obs: fd.get('msg') || '', resumo: (fd.get('msg') || '') });
    }, true);

    /* ---------- compartilhar (link + QR code) ---------- */
    if (S.share) {
      var link = function () { var u = S.url || location.href.split('#')[0]; return /^https?:/.test(u) ? u : S.url || location.href; };
      var b = d.createElement('button');
      b.type = 'button'; b.className = 'shr-b'; b.setAttribute('aria-label', L.share); b.innerHTML = icon.share;
      var p = d.createElement('div');
      p.className = 'shr'; p.hidden = true;
      d.body.appendChild(b); d.body.appendChild(p);
      var draw = function () {
        var u = link(), t = L.shareMsg + S.name;
        var apps = [
          ['WhatsApp', 'https://wa.me/?text=' + encodeURIComponent(t + ' ' + u)],
          ['Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(u)],
          ['Telegram', 'https://t.me/share/url?url=' + encodeURIComponent(u) + '&text=' + encodeURIComponent(t)],
          ['X', 'https://twitter.com/intent/tweet?url=' + encodeURIComponent(u) + '&text=' + encodeURIComponent(t)],
          ['LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(u)],
          ['E-mail', 'mailto:?subject=' + encodeURIComponent(S.name) + '&body=' + encodeURIComponent(t + '\n' + u)],
        ];
        var qr = '';
        try { if (w.qrcode) { var g = w.qrcode(0, 'M'); g.addData(u); g.make(); qr = g.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } } catch (e) {}
        p.innerHTML = '<div class="shr-in" role="dialog" aria-label="' + esc(L.shareTitle) + '"><button type="button" class="shr-x" aria-label="' + esc(L.close) + '">' + icon.x + '</button><b class="shr-t">' + esc(L.shareTitle) + '</b>' +
          (qr ? '<div class="shr-qr">' + qr + '</div><small>' + esc(L.qrHint) + '</small>' : '') +
          '<div class="shr-u"><input readonly value="' + esc(u) + '"><button type="button" data-copy>' + esc(L.copyLink) + '</button></div>' +
          '<div class="shr-apps">' + apps.map(function (a) { return '<a href="' + esc(a[1]) + '" target="_blank" rel="noopener">' + esc(a[0]) + '</a>'; }).join('') + (navigator.share ? '<button type="button" data-native>' + esc(L.moreApps) + '</button>' : '') + '</div></div>';
      };
      b.addEventListener('click', function () { if (p.hidden) draw(); p.hidden = !p.hidden; });
      p.addEventListener('click', function (e) {
        if (e.target === p || e.target.closest('.shr-x')) p.hidden = true;
        if (e.target.closest('[data-copy]')) {
          var inp = $('input', p), done = function () { e.target.textContent = L.copied; };
          if (navigator.clipboard) navigator.clipboard.writeText(inp.value).then(done, function () { inp.select(); d.execCommand('copy'); done(); });
          else { inp.select(); d.execCommand('copy'); done(); }
        }
        if (e.target.closest('[data-native]')) navigator.share({ title: S.name, text: L.shareMsg + S.name, url: link() }).catch(function () {});
      });
    }

    /* ---------- login do app: entrar, criar conta e "Minha área" (cliente, equipe e administração) ---------- */
    var AU = S.auth;
    var KEYA = 'forja-auth:' + S.site;
    var sess = null;
    try { sess = JSON.parse(localStorage.getItem(KEYA) || 'null'); } catch (e) { sess = null; }
    var saveSess = function (v) {
      var was = sess && sess.token;
      sess = v;
      try { if (v) localStorage.setItem(KEYA, JSON.stringify(v)); else localStorage.removeItem(KEYA); } catch (e) {}
      if (was !== (v && v.token)) try { w.dispatchEvent(new Event('forja-auth')); } catch (e) {}
    };
    var api = function (action, body) {
      if (!S.db || S.edit) return Promise.resolve({ ok: false, erro: 'offline' });
      var b = { action: action, site: S.site, siteName: S.name };
      if (sess && sess.token) b.token = sess.token;
      for (var k in body || {}) b[k] = body[k];
      return fetch(S.db, { method: 'POST', body: JSON.stringify(b) }).then(function (r) { return r.json(); }).catch(function () { return { ok: false, erro: 'rede' }; });
    };
    if (AU) (function () {
      var T = AU.tx || {};
      var ROLE = AU.roles || {};
      var ST = { 'novo': T.stNovo || 'Recebida', 'em análise': T.stAnalise || 'Em análise', 'aguardando documentação': T.stDoc || 'Aguardando documentação', 'aprovado': T.stOk || 'Aprovada', 'recusado': T.stNo || 'Recusada', 'concluído': T.stDone || 'Concluída', 'cancelado': T.stCancel || 'Cancelada' };
      var ERR = function (e) { return (T.err || {})[e] || T.errGen || 'Não deu certo. Tente de novo.'; };
      var box = null, view = 'in', tab = 'mine', tcur = 0;
      var pill = function (s) { return '<span class="au-pill au-' + (/aprov|conclu/.test(s) ? 'ok' : /recus|cancel/.test(s) ? 'no' : /novo/.test(s) ? 'new' : 'mid') + '">' + esc(ST[s] || s || '') + '</span>'; };
      var syncBtns = function () {
        var t = AU.staff ? (T.myAreaStaff || 'Área da equipe') : sess ? (T.myArea || 'Minha área') : (T.enter || 'Entrar');
        $$('[data-auth-lb]').forEach(function (x) { x.textContent = t; });
      };
      var close = function () { if (box) { box.hidden = true; d.body.classList.remove('au-open'); } };
      var open = function () {
        if (!box) {
          box = d.createElement('div');
          box.className = 'au';
          box.setAttribute('role', 'dialog');
          box.setAttribute('aria-modal', 'true');
          box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('[data-au-x]')) close(); });
          d.body.appendChild(box);
        }
        box.hidden = false;
        d.body.classList.add('au-open');
        tab = '';
        if (sess) { draw(); api('me').then(function (r) { if (r && r.ok) { sess.nome = r.nome; sess.papel = r.papel; saveSess(sess); draw(); } else if (r && r.erro === 'sessao') { saveSess(null); view = 'in'; draw(); syncBtns(); } }); }
        else draw();
      };
      var head = function (t, sub) { return '<div class="au-h"><div><b>' + esc(t) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div><button type="button" class="au-x" data-au-x aria-label="' + esc(T.close || 'Fechar') + '">×</button></div>'; };
      var draw = function () {
        if (!sess) {
          var up = view === 'up';
          box.innerHTML = '<div class="au-card">' + head(S.name, up ? (T.newAccount || 'Criar conta') : (T.enter || 'Entrar')) +
            '<div class="au-tabs"><button type="button" data-au-v="in" class="' + (up ? '' : 'on') + '">' + esc(T.enter || 'Entrar') + '</button><button type="button" data-au-v="up" class="' + (up ? 'on' : '') + '">' + esc(AU.staff ? (T.askAccess || 'Pedir acesso') : (T.newAccount || 'Criar conta')) + '</button></div>' +
            (AU.staff ? '<p class="au-hint">' + esc(up ? (T.staffUp || 'Peça o seu acesso. A administração libera e você entra com o mesmo e-mail e senha.') : (T.staffIn || 'Área da equipe. Entre com o e-mail e a senha da sua conta.')) + '</p>' : '') +
            '<form class="au-f" novalidate>' + (up ? '<label>' + esc(T.name || 'Nome completo') + '<input name="nome" autocomplete="name" maxlength="80" required></label>' : '') +
            '<label>' + esc(T.email || 'E-mail') + '<input name="email" type="email" autocomplete="email" maxlength="120" required></label>' +
            '<label>' + esc(T.pass || 'Senha') + '<input name="senha" type="password" autocomplete="' + (up ? 'new-password' : 'current-password') + '" minlength="6" maxlength="100" required></label>' +
            (up ? '<p class="au-hint">' + esc(T.passHint || 'Mínimo de 6 caracteres.') + '</p>' : '') +
            (up ? '<details class="au-adm" data-au-adm><summary>' + esc(T.adminSum || 'Sou o administrador') + '</summary><label>' + esc(T.adminKey || 'Chave do administrador') + '<input name="chave" type="password" autocomplete="off" maxlength="80"></label><p class="au-hint">' + esc(T.adminHint || 'Só o dono do app tem esta chave.') + '</p></details>' : '') +
            '<p class="au-err" data-au-err></p><button type="submit" class="btn btn-primary au-go">' + esc(up ? (T.create || 'Criar conta') : (T.enter || 'Entrar')) + '</button>' +
            (up ? '' : '<p class="au-hint">' + esc(T.forgot || 'Esqueceu a senha? Peça uma senha nova para a administração.') + (S.wa ? ' <a target="_blank" rel="noopener" href="' + esc(waUrl(T.forgotWa || 'Olá! Esqueci a senha da minha conta.')) + '">WhatsApp</a>' : '') + '</p>') +
            '<p class="au-priv">' + esc(T.priv || 'Seus dados ficam protegidos e são usados só para o seu atendimento.') + '</p></form></div>';
          $$('[data-au-v]', box).forEach(function (b) { b.onclick = function () { view = b.getAttribute('data-au-v'); draw(); }; });
          var f = $('form', box);
          f.onsubmit = function (e) {
            e.preventDefault();
            var em = $('[data-au-err]', f), go = $('.au-go', f);
            var body = { email: f.elements.email.value.trim(), senha: f.elements.senha.value };
            if (up) body.nome = f.elements.nome.value.trim();
            if (up && f.elements.chave && f.elements.chave.value) body.chave = f.elements.chave.value.trim();
            if (up && (!body.nome || body.nome.length < 2)) { em.textContent = ERR('nome'); return; }
            if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(body.email)) { em.textContent = ERR('email'); return; }
            if (body.senha.length < 6) { em.textContent = ERR(up ? 'senha_curta' : 'senha'); return; }
            go.disabled = true; em.textContent = '';
            api(up ? 'register' : 'login', body).then(function (r) {
              go.disabled = false;
              if (!r || !r.ok) { if (r && r.erro === 'admin_chave') { var dt = $('[data-au-adm]', f); if (dt) dt.open = true; } em.textContent = ERR(r && r.erro); return; }
              saveSess({ token: r.token, nome: r.nome, papel: r.papel, email: r.email });
              tab = ''; draw(); syncBtns();
            });
          };
          setTimeout(function () { var i = $('input', box); if (i && !box.contains(d.activeElement)) i.focus(); }, 60); // não rouba o cursor de quem já está digitando (ou do preenchimento automático)
          return;
        }
        var adm = sess.papel === 'admin', team = adm || sess.papel === 'equipe';
        var TB = AU.tables || [];
        var tabs = AU.staff && !team ? [['wait', T.access || 'Acesso']] : AU.staff ? [] : [['mine', T.mine || 'Minhas solicitações'], ['news', T.news || 'Comunicados']];
        if (team && TB.length) tabs.push(['cad', T.cad || 'Cadastros']);
        if (team) tabs.push(['all', T.all || 'Solicitações']);
        if (team && AU.staff) tabs.push(['news', T.news || 'Comunicados']);
        if (adm) tabs.push(['users', T.users || 'Usuários'], ['post', T.post || 'Publicar']);
        if (!tabs.some(function (t) { return t[0] === tab; })) tab = team ? (TB.length ? 'cad' : 'all') : tabs[0][0];
        box.innerHTML = '<div class="au-card au-wide">' + head((T.hello || 'Olá') + ', ' + String(sess.nome || '').split(' ')[0], (AU.staff && !team ? (T.pendingRole || 'Aguardando liberação') : (ROLE[sess.papel] || sess.papel)) + ' · ' + sess.email) +
          (tabs.length > 1 ? '<div class="au-tabs au-scroll">' + tabs.map(function (t) { return '<button type="button" data-au-t="' + t[0] + '" class="' + (t[0] === tab ? 'on' : '') + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>' : '') +
          '<div class="au-body" data-au-body><p class="au-hint">' + esc(T.loading || 'Carregando…') + '</p></div>' +
          '<button type="button" class="au-out" data-au-out>' + esc(T.logout || 'Sair da conta') + '</button></div>';
        $$('[data-au-t]', box).forEach(function (b) { b.onclick = function () { tab = b.getAttribute('data-au-t'); draw(); }; });
        $('[data-au-out]', box).onclick = function () { api('logout'); saveSess(null); view = 'in'; draw(); syncBtns(); };
        var bd = $('[data-au-body]', box);
        var fail = function (r) { if (r && r.erro === 'sessao') { saveSess(null); view = 'in'; draw(); syncBtns(); return; } bd.innerHTML = '<p class="au-err">' + esc(ERR(r && r.erro)) + '</p>'; };
        var when = function (q) { return esc(String(q || '').slice(0, 16)); };
        if (tab === 'wait') bd.innerHTML = '<p class="au-hint">' + esc(T.waiting || 'Seu acesso está aguardando liberação da administração. Assim que for liberado, é só entrar de novo.') + '</p>';
        if (tab === 'cad') {
          var tb = TB[tcur] || TB[0];
          var labs = tb.fields.map(function (f) { return f.label; });
          var input = function (f, v, i) {
            var t = String(f.type || 'texto').toLowerCase(), nm = 'c' + i, val = esc(v == null ? '' : v);
            var ops = String(f.options || '').split(',').map(function (x) { return x.replace(/^\s+|\s+$/g, ''); }).filter(Boolean);
            if (/op[cç]/.test(t) && ops.length) { if (v && ops.indexOf(v) < 0) ops.push(v); return '<select name="' + nm + '"><option value="">—</option>' + ops.map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>'; }
            if (/longo/.test(t)) return '<textarea name="' + nm + '" rows="3" maxlength="2000">' + val + '</textarea>';
            var ty = /telefone/.test(t) ? 'tel' : /mail/.test(t) ? 'email' : /data/.test(t) ? 'date' : /n[uú]mero/.test(t) ? 'text" inputmode="decimal' : 'text';
            return '<input name="' + nm + '" type="' + ty + '" maxlength="300" value="' + val + '">';
          };
          var form = function (row) {
            bd.innerHTML = '<form class="au-f" data-au-tf><p class="au-hint"><b>' + esc(tb.name) + '</b> · ' + esc(row ? (T.editRec || 'Editar') : (T.newRec || 'Novo cadastro')) + '</p>' +
              tb.fields.map(function (f, i) { return '<label>' + esc(f.label) + input(f, row ? row.v[f.label] : '', i) + '</label>'; }).join('') +
              '<p class="au-err" data-au-err></p><button type="submit" class="btn btn-primary au-go">' + esc(T.save || 'Salvar') + '</button>' +
              '<div class="au-row"><button type="button" data-au-back>' + esc(T.back || 'Voltar') + '</button>' + (row && adm ? '<button type="button" data-au-tdel>' + esc(T.del || 'Apagar') + '</button>' : '') + '</div>' +
              (row ? '<small class="au-hint">' + esc((T.updated || 'Atualizado') + ': ' + String(row.atualizado || row.criado || '').slice(0, 16) + (row.por ? ' · ' + row.por : '')) + '</small>' : '') + '</form>';
            var tf = $('[data-au-tf]', bd);
            $('[data-au-back]', tf).onclick = function () { draw(); };
            var del = $('[data-au-tdel]', tf);
            if (del) del.onclick = function () { if (!w.confirm(T.sure || 'Apagar este cadastro?')) return; del.disabled = true; api('tdel', { tabela: tb.name, campos: labs, id: row.id }).then(function (q) { if (!q || !q.ok) return fail(q); draw(); }); };
            tf.onsubmit = function (e) {
              e.preventDefault();
              var v = {}, any = false;
              tb.fields.forEach(function (f, i) { var el = tf.elements['c' + i]; v[f.label] = el ? String(el.value).slice(0, 2000) : ''; if (v[f.label]) any = true; });
              if (!any) { $('[data-au-err]', tf).textContent = ERR('dados'); return; }
              var go = $('.au-go', tf); go.disabled = true;
              api('tsave', { tabela: tb.name, campos: labs, id: row ? row.id : '', v: v }).then(function (q) { go.disabled = false; if (!q || !q.ok) { $('[data-au-err]', tf).textContent = ERR(q && q.erro); return; } draw(); });
            };
            setTimeout(function () { var i = $('input,select,textarea', tf); if (i && !row && !tf.contains(d.activeElement)) i.focus(); }, 60);
          };
          bd.innerHTML = '<div class="au-filt">' + (TB.length > 1 ? '<select data-au-tb aria-label="' + esc(T.cad || 'Cadastros') + '">' + TB.map(function (t, i) { return '<option value="' + i + '"' + (t === tb ? ' selected' : '') + '>' + esc(t.name) + '</option>'; }).join('') + '</select>' : '<b class="au-tbn">' + esc(tb.name) + '</b>') + '<input data-au-tq placeholder="' + esc(T.search2 || 'Buscar…') + '"></div><button type="button" class="btn btn-primary au-go" data-au-new>+ ' + esc(T.newRec || 'Novo cadastro') + '</button><p class="au-hint" data-au-tn></p><div data-au-list><p class="au-hint">' + esc(T.loading || 'Carregando…') + '</p></div>';
          var sel = $('[data-au-tb]', bd);
          if (sel) sel.onchange = function () { tcur = +sel.value; draw(); };
          $('[data-au-new]', bd).onclick = function () { form(null); };
          api('tlist', { tabela: tb.name, campos: labs }).then(function (r) {
            if (!r || !r.ok) return fail(r);
            var rows = r.rows || [];
            var paintT = function () {
              var q = String(($('[data-au-tq]', bd) || {}).value || '').toLowerCase();
              var list = rows.filter(function (x) { if (!q) return true; var s = ''; for (var k in x.v) s += ' ' + x.v[k]; return s.toLowerCase().indexOf(q) >= 0; });
              $('[data-au-tn]', bd).textContent = list.length + ' ' + (T.total || 'no total');
              $('[data-au-list]', bd).innerHTML = list.length ? list.slice(0, 200).map(function (x, i) {
                var vals = labs.map(function (k) { return x.v[k]; }).filter(Boolean);
                return '<button type="button" class="au-it au-rec" data-au-rec="' + i + '"><b>' + esc(vals[0] || '—') + '</b><small>' + esc(vals.slice(1, 4).join(' · ')) + '</small></button>';
              }).join('') : '<p class="au-hint">' + esc(rows.length ? (T.allEmpty || 'Nada encontrado.') : (T.cadEmpty || 'Nenhum cadastro ainda. Toque em “Novo cadastro”.')) + '</p>';
              $$('[data-au-rec]', bd).forEach(function (b) { b.onclick = function () { form(list[+b.getAttribute('data-au-rec')]); }; });
            };
            $('[data-au-tq]', bd).oninput = paintT;
            paintT();
          });
        }
        if (tab === 'mine') api('mine').then(function (r) {
          if (!r || !r.ok) return fail(r);
          bd.innerHTML = r.rows.length ? r.rows.map(function (x) { return '<div class="au-it"><div class="au-it-h"><b>' + esc(x.item || x.tipo) + '</b>' + pill(x.status) + '</div><small>' + when(x.quando) + (x.data ? ' · ' + esc(x.data) + (x.hora ? ' ' + esc(x.hora) : '') : '') + '</small></div>'; }).join('') : '<p class="au-hint">' + esc(T.mineEmpty || 'Nada ainda. Os pedidos e formulários que você enviar com a conta aberta aparecem aqui, com o andamento.') + '</p>';
        });
        if (tab === 'news') api('notices').then(function (r) {
          if (!r || !r.ok) return fail(r);
          bd.innerHTML = r.rows.length ? r.rows.map(function (x) { return '<div class="au-it"><div class="au-it-h"><b>' + esc(x.titulo) + '</b>' + (x.para === 'equipe' ? '<span class="au-pill au-mid">' + esc(T.internal || 'Equipe') + '</span>' : '') + '</div><p>' + esc(x.texto) + '</p><small>' + when(x.quando) + '</small></div>'; }).join('') : '<p class="au-hint">' + esc(T.newsEmpty || 'Nenhum comunicado por enquanto.') + '</p>';
        });
        if (tab === 'all') api('all').then(function (r) {
          if (!r || !r.ok) return fail(r);
          var rows = r.rows, stl = r.status || Object.keys(ST);
          var paint = function () {
            var fs = ($('[data-au-fs]', bd) || {}).value || '', fq = String(($('[data-au-fq]', bd) || {}).value || '').toLowerCase();
            var list = rows.filter(function (x) { return (!fs || x.status === fs) && (!fq || (x.nome + ' ' + x.contato + ' ' + x.item + ' ' + x.obs).toLowerCase().indexOf(fq) >= 0); });
            $('[data-au-list]', bd).innerHTML = list.length ? list.map(function (x) { return '<div class="au-it"><div class="au-it-h"><b>' + esc(x.item || x.tipo) + '</b><select data-au-st="' + x.linha + '" aria-label="' + esc(T.status || 'Status') + '">' + stl.map(function (s) { return '<option value="' + esc(s) + '"' + (s === x.status ? ' selected' : '') + '>' + esc(ST[s] || s) + '</option>'; }).join('') + '</select></div><div>' + esc(x.nome) + (x.contato ? ' · ' + esc(x.contato) : '') + '</div>' + (x.obs ? '<details><summary>' + esc(T.details || 'Ver respostas') + '</summary><p>' + esc(x.obs).replace(/ \| /g, '<br>') + '</p></details>' : '') + '<small>' + when(x.quando) + (x.data ? ' · ' + esc(x.data) + ' ' + esc(x.hora || '') : '') + '</small></div>'; }).join('') : '<p class="au-hint">' + esc(T.allEmpty || 'Nada encontrado.') + '</p>';
            $$('[data-au-st]', bd).forEach(function (sel) {
              sel.onchange = function () {
                sel.disabled = true;
                api('status', { linha: +sel.getAttribute('data-au-st'), status: sel.value }).then(function (q) {
                  sel.disabled = false;
                  if (!q || !q.ok) return fail(q);
                  rows.forEach(function (x) { if (String(x.linha) === sel.getAttribute('data-au-st')) x.status = sel.value; });
                  sel.classList.add('au-saved'); setTimeout(function () { sel.classList.remove('au-saved'); }, 1200);
                });
              };
            });
          };
          bd.innerHTML = '<div class="au-filt"><select data-au-fs><option value="">' + esc(T.allStatus || 'Todos os status') + '</option>' + stl.map(function (s) { return '<option value="' + esc(s) + '">' + esc(ST[s] || s) + '</option>'; }).join('') + '</select><input data-au-fq placeholder="' + esc(T.search || 'Buscar por nome, telefone…') + '"></div><p class="au-hint">' + rows.length + ' ' + esc(T.total || 'no total') + '</p><div data-au-list></div>';
          $('[data-au-fs]', bd).onchange = paint;
          $('[data-au-fq]', bd).oninput = paint;
          paint();
        });
        if (tab === 'users') api('users').then(function (r) {
          if (!r || !r.ok) return fail(r);
          bd.innerHTML = '<details class="au-inv"><summary>+ ' + esc(T.invite || 'Adicionar pessoa da equipe') + '</summary><form class="au-f" data-au-inv><label>' + esc(T.name || 'Nome completo') + '<input name="nome" maxlength="80" required></label><label>' + esc(T.email || 'E-mail') + '<input name="email" type="email" maxlength="120" required></label><label>' + esc(T.role || 'Papel') + '<select name="papel"><option value="equipe">' + esc(ROLE.equipe || 'Equipe') + '</option><option value="cliente">' + esc(ROLE.cliente || 'Cliente') + '</option></select></label><p class="au-err" data-au-err></p><button type="submit" class="btn btn-primary au-go">' + esc(T.create || 'Criar conta') + '</button></form></details>' + r.users.map(function (x) {
            var roles = ['cliente', 'equipe', 'admin'];
            return '<div class="au-it"><div class="au-it-h"><b>' + esc(x.nome) + '</b>' + (x.dono ? '<span class="au-pill au-ok">' + esc(ROLE.admin || 'Administração') + '</span>' : '<select data-au-role="' + esc(x.email) + '">' + roles.map(function (p) { return '<option value="' + p + '"' + (p === x.papel ? ' selected' : '') + '>' + esc(ROLE[p] || p) + '</option>'; }).join('') + '</select>') + '</div><small>' + esc(x.email) + (x.ativo ? '' : ' · ' + esc(T.blocked || 'bloqueada')) + '</small>' + (x.dono ? '' : '<div class="au-row"><button type="button" data-au-reset="' + esc(x.email) + '">' + esc(T.newPass || 'Senha nova') + '</button><button type="button" data-au-act="' + esc(x.email) + '" data-on="' + (x.ativo ? '0' : '1') + '">' + esc(x.ativo ? (T.block || 'Bloquear') : (T.unblock || 'Desbloquear')) + '</button></div>') + '</div>';
          }).join('');
          var inv = $('[data-au-inv]', bd);
          inv.onsubmit = function (e) {
            e.preventDefault();
            var em = $('[data-au-err]', inv);
            api('invite', { nome: inv.elements.nome.value.trim(), email: inv.elements.email.value.trim(), papel: inv.elements.papel.value }).then(function (q) {
              if (!q || !q.ok) { em.textContent = ERR(q && q.erro); return; }
              inv.outerHTML = '<p class="au-pass">' + esc(T.invited || 'Conta criada. Envie para a pessoa a senha:') + ' <b>' + esc(q.senha) + '</b></p>';
            });
          };
          $$('[data-au-role]', bd).forEach(function (s) { s.onchange = function () { api('role', { email: s.getAttribute('data-au-role'), papel: s.value }).then(function (q) { if (!q || !q.ok) fail(q); }); }; });
          $$('[data-au-reset]', bd).forEach(function (b) { b.onclick = function () { api('reset', { email: b.getAttribute('data-au-reset') }).then(function (q) { if (!q || !q.ok) return fail(q); b.outerHTML = '<span class="au-pass">' + esc(T.tempPass || 'Senha nova:') + ' <b>' + esc(q.senha) + '</b></span>'; }); }; });
          $$('[data-au-act]', bd).forEach(function (b) { b.onclick = function () { api('active', { email: b.getAttribute('data-au-act'), ativo: b.getAttribute('data-on') === '1' }).then(function (q) { if (!q || !q.ok) return fail(q); draw(); }); }; });
        });
        if (tab === 'post') {
          bd.innerHTML = '<form class="au-f" data-au-post><label>' + esc(T.title || 'Título') + '<input name="titulo" maxlength="120" required></label><label>' + esc(T.text || 'Texto') + '<textarea name="texto" rows="4" maxlength="2000" required></textarea></label><label>' + esc(T.to || 'Para') + '<select name="para">' + (S.notices ? '<option value="publico">' + esc(T.toPublic || 'Todo mundo que abre o app') + '</option>' : '') + '<option value="todos">' + esc(T.toAll || 'Todos') + '</option><option value="equipe">' + esc(T.toTeam || 'Só a equipe') + '</option></select></label><p class="au-err" data-au-err></p><button type="submit" class="btn btn-primary au-go">' + esc(T.publish || 'Publicar comunicado') + '</button></form><div data-au-list></div>';
          var pf = $('[data-au-post]', bd);
          var listN = function () { api('notices').then(function (r) { if (!r || !r.ok) return; $('[data-au-list]', bd).innerHTML = r.rows.map(function (x) { return '<div class="au-it"><div class="au-it-h"><b>' + esc(x.titulo) + '</b><button type="button" data-au-del="' + x.linha + '">' + esc(T.del || 'Apagar') + '</button></div><small>' + when(x.quando) + ' · ' + esc(x.para === 'equipe' ? (T.toTeam || 'Só a equipe') : x.para === 'publico' ? (T.toPublic || 'Todo mundo que abre o app') : (T.toAll || 'Todos')) + '</small></div>'; }).join(''); $$('[data-au-del]', bd).forEach(function (b) { b.onclick = function () { api('unnotice', { linha: +b.getAttribute('data-au-del') }).then(listN); }; }); }); };
          pf.onsubmit = function (e) {
            e.preventDefault();
            var em = $('[data-au-err]', pf);
            if (!pf.elements.titulo.value.trim() || !pf.elements.texto.value.trim()) { em.textContent = ERR('dados'); return; }
            api('notice', { titulo: pf.elements.titulo.value, texto: pf.elements.texto.value, para: pf.elements.para.value }).then(function (q) { if (!q || !q.ok) { em.textContent = ERR(q && q.erro); return; } pf.reset(); em.textContent = ''; listN(); });
          };
          listN();
        }
      };
      $$('[data-auth-open]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); d.body.classList.remove('menu-open'); open(); }); });
      w.forjaAuth = { open: open, close: close, reset: function () { saveSess(null); view = 'in'; syncBtns(); }, sess: function () { return sess; } };
      d.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
      syncBtns();
      // aberto pelo link "#conta"
      if (location.hash === '#conta') setTimeout(open, 300);
    })();

    /* ---------- avisos para todos (sem conta) e atalhos da tela inicial ---------- */
    (function () {
      var NT = S.noticesTx || {};
      var KN = 'forja-av:' + S.site, rows = [], seen = [], nbox = null;
      try { seen = JSON.parse(localStorage.getItem(KN) || '[]'); } catch (e) { seen = []; }
      var keyOf = function (x) { return String(x.titulo) + '|' + String(x.quando); };
      var badge = function () {
        var n = rows.filter(function (x) { return seen.indexOf(keyOf(x)) < 0; }).length;
        $$('[data-av-badge]').forEach(function (b) { b.textContent = n > 9 ? '9+' : String(n); b.hidden = !n; });
      };
      var nclose = function () { if (nbox) { nbox.hidden = true; d.body.classList.remove('au-open'); } };
      var nopen = function (msg) {
        if (!nbox) {
          nbox = d.createElement('div');
          nbox.className = 'au'; nbox.setAttribute('role', 'dialog'); nbox.setAttribute('aria-modal', 'true');
          nbox.addEventListener('click', function (e) { if (e.target === nbox || e.target.closest('[data-av-x]')) nclose(); });
          d.body.appendChild(nbox);
        }
        var list = msg ? '<p class="au-hint">' + esc(msg) + '</p>' : rows.length ? rows.map(function (x) { return '<div class="au-it"><div class="au-it-h"><b>' + esc(x.titulo) + '</b>' + (seen.indexOf(keyOf(x)) < 0 ? '<span class="au-pill au-new">' + esc(NT.fresh || 'Novo') + '</span>' : '') + '</div><p>' + esc(x.texto) + '</p><small>' + esc(String(x.quando || '').slice(0, 16)) + '</small></div>'; }).join('') : '<p class="au-hint">' + esc(S.edit || !S.db ? (NT.demo || 'Os avisos que a administração publicar aparecem aqui, para todo mundo que tem o app.') : (NT.empty || 'Nenhum aviso por enquanto.')) + '</p>';
        nbox.innerHTML = '<div class="au-card au-wide"><div class="au-h"><div><b>' + esc(msg ? S.name : (NT.title || 'Avisos')) + '</b><small>' + esc(S.name) + '</small></div><button type="button" class="au-x" data-av-x aria-label="' + esc(L.close || 'Fechar') + '">×</button></div><div class="au-body">' + list + '</div></div>';
        nbox.hidden = false; d.body.classList.add('au-open');
        if (msg) return;
        rows.forEach(function (x) { if (seen.indexOf(keyOf(x)) < 0) seen.push(keyOf(x)); });
        seen = seen.slice(-200);
        try { localStorage.setItem(KN, JSON.stringify(seen)); } catch (e) {}
        badge();
      };
      d.addEventListener('click', function (e) {
        var t = e.target && e.target.closest ? e.target : null;
        if (!t) return;
        if (t.closest('[data-av-open]')) { e.preventDefault(); nopen(); return; }
        if (t.closest('[data-auth-open]') && !S.auth) { e.preventDefault(); nopen(NT.loginOff || 'A conta e a área da equipe funcionam no app publicado, com o banco de dados ligado.'); return; }
        if (t.closest('[data-app-share]')) {
          e.preventDefault();
          var sb = $('.shr-b');
          if (sb) sb.click();
          else if (navigator.share) navigator.share({ title: S.name, url: location.href.split('#')[0] }).catch(function () {});
        }
      });
      d.addEventListener('keydown', function (e) { if (e.key === 'Escape') nclose(); });
      if (S.notices && S.db && !S.edit) {
        var nu = S.db + (S.db.indexOf('?') < 0 ? '?' : '&') + 'action=avisos&site=' + encodeURIComponent(S.site);
        fetch(nu).then(function (r) { return r.json(); }).then(function (j) { rows = (j && j.rows) || []; badge(); }).catch(function () {});
      }
    })();

    /* ---------- faixa de demonstração (link de exemplo para o cliente) ---------- */
    if (S.demo) {
      var bar = d.createElement('div');
      bar.className = 'demo-bar';
      var txt = (S.demo.agency ? L.demoTxt : L.demoTxt2).replace('{agency}', S.demo.agency || '').replace('{name}', S.name);
      var cta = S.demo.wa ? '<a target="_blank" rel="noopener" href="' + esc(waUrl(L.demoWa.replace('{name}', S.name), S.demo.wa)) + '">' + esc(L.demoCta) + '</a>' : '';
      bar.innerHTML = '<span class="demo-tag">' + esc(L.demoTag) + '</span><span class="demo-tx">' + esc(txt) + '</span>' + cta + '<button type="button" aria-label="' + esc(L.close) + '">' + icon.x + '</button>';
      d.body.appendChild(bar); d.body.classList.add('has-demo');
      $('button', bar).onclick = function () { bar.remove(); d.body.classList.remove('has-demo'); };
    }
  };

  // estilos do compartilhar e da faixa de demonstração
  F.sysRuntimeCss = `
.au{position:fixed;inset:0;z-index:9800;display:grid;place-items:center;padding:16px;background:rgba(0,0,0,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.au[hidden]{display:none}
.au-card{width:min(440px,100%);max-height:calc(100dvh - 32px);overflow:auto;background:var(--surface);color:var(--text);border:1px solid var(--border);border-radius:calc(var(--r) + 10px);padding:22px;display:grid;gap:14px;box-shadow:0 40px 80px -30px rgba(0,0,0,.6)}
.au-wide{width:min(720px,100%)}
.au-h{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.au-h b{display:block;font-family:var(--fd);font-size:22px;line-height:1.15}
.au-h small{display:block;color:var(--muted);font-size:13px;margin-top:4px;word-break:break-all}
.au-x{width:36px;height:36px;border-radius:50%;border:1px solid var(--border);background:transparent;color:var(--text);font-size:20px;line-height:1;cursor:pointer;flex:none}
.au-tabs{display:flex;gap:6px;padding:4px;border-radius:14px;background:color-mix(in srgb,var(--text) 7%,transparent)}
.au-tabs button{flex:1;padding:9px 10px;border:0;border-radius:10px;background:transparent;color:var(--muted);font:inherit;font-weight:600;font-size:13.5px;cursor:pointer;white-space:nowrap}
.au-tabs button.on{background:var(--surface);color:var(--text);box-shadow:0 1px 0 var(--border)}
.au-scroll{flex-wrap:wrap}
.au-scroll button{flex:1 1 auto}
.au-f{display:grid;gap:12px}
.au-f label{display:grid;gap:6px;font-size:13.5px;font-weight:600}
.au-f input,.au-f textarea,.au-f select,.au-filt input,.au-filt select{width:100%;padding:12px 14px;border-radius:12px;border:1px solid var(--border);background:var(--bg);color:var(--text);font:inherit;font-size:15px}
.au-it select{padding:6px 10px;border-radius:10px;border:1px solid var(--border);background:var(--surface);color:var(--text);font:inherit;font-size:13px;max-width:55%}
.au-go{width:100%;justify-content:center}
.au-err{color:#e5484d;font-size:13.5px;min-height:1em;margin:0}
.au-hint,.au-priv{color:var(--muted);font-size:13px;margin:0;line-height:1.5}
.au-hint a{color:inherit;text-decoration:underline}
.au-adm{font-size:13px;color:var(--muted)}.au-adm summary{cursor:pointer;padding:6px 0;min-height:32px}.au-adm label{margin-top:6px}
.au-body{display:grid;gap:10px}
.au-it{display:grid;gap:6px;padding:14px;border-radius:14px;border:1px solid var(--border);background:var(--bg)}
.au-it-h{display:flex;justify-content:space-between;align-items:center;gap:10px}
.au-it small{color:var(--muted);font-size:12.5px}
.au-it p{margin:0;line-height:1.5}
.au-it details summary{cursor:pointer;color:var(--muted);font-size:13px}
.au-pill{flex:none;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700;background:color-mix(in srgb,var(--text) 10%,transparent)}
.au-ok{background:rgba(31,143,78,.16);color:#1f8f4e}.au-no{background:rgba(229,72,77,.15);color:#e5484d}.au-new{background:color-mix(in srgb,var(--primary) 22%,transparent);color:var(--text)}
.au-filt{display:grid;grid-template-columns:auto 1fr;gap:8px}
.au-tbn{align-self:center;font-size:15px}
.au-rec{width:100%;text-align:left;font:inherit;color:var(--text);cursor:pointer}
.au-rec:hover{border-color:color-mix(in srgb,var(--primary) 50%,var(--border))}
.au-inv summary{cursor:pointer;font-weight:600;font-size:14px;padding:4px 0 10px}
.au-inv{border-bottom:1px solid var(--border);padding-bottom:6px}
.au-row{display:flex;gap:8px;flex-wrap:wrap}
.au-row button,.au-it-h button{padding:7px 12px;border-radius:10px;border:1px solid var(--border);background:transparent;color:var(--text);font:inherit;font-size:13px;cursor:pointer}
.au-out{justify-self:start;padding:6px 0;border:0;background:none;color:var(--muted);font:inherit;font-size:13.5px;text-decoration:underline;cursor:pointer}
.au-saved{outline:2px solid #1f8f4e}
.au-pass b{font-family:ui-monospace,monospace;font-size:15px}
body.au-open{overflow:hidden}
.nav-acc{display:inline-flex;align-items:center;gap:6px;padding:9px 13px;border-radius:999px;border:1px solid var(--border);background:transparent;color:inherit;font:inherit;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap}
.nav-acc svg{width:16px;height:16px}
.mnav .mnav-acc{display:block;width:100%;background:none;border:0;padding:0;color:inherit;font:inherit;text-align:inherit;cursor:pointer}
@media(max-width:760px){.au{place-items:end center;padding:0}.au-card{width:100%;max-height:92dvh;border-radius:22px 22px 0 0;padding:20px 18px calc(20px + env(safe-area-inset-bottom,0px))}.nav-acc span{display:none}.nav-acc{padding:9px}.au-filt{grid-template-columns:1fr}}

.shr-b{position:fixed;left:22px;bottom:22px;z-index:60;width:52px;height:52px;border-radius:50%;border:1px solid var(--line);background:var(--surface);color:var(--text);display:grid;place-items:center;cursor:pointer;box-shadow:0 14px 40px -16px rgba(0,0,0,.55);transition:transform .3s var(--ease)}
.shr-b:hover{transform:scale(1.06)}
.shr-b svg{width:22px;height:22px}
.shr{position:fixed;inset:0;z-index:200;background:rgba(0,0,0,.55);display:grid;place-items:end center;padding:16px;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.shr[hidden]{display:none}
.shr-in{position:relative;width:min(420px,100%);background:var(--surface);color:var(--text);border:1px solid var(--border);border-radius:calc(var(--r) + 8px);padding:26px 22px 22px;display:grid;gap:14px;justify-items:center;text-align:center;margin-bottom:max(0px,calc(50vh - 260px))}
.shr-t{font-family:var(--fd);font-size:22px;line-height:1.2}
.shr-x{position:absolute;right:12px;top:12px;width:36px;height:36px;border-radius:50%;border:0;background:transparent;color:var(--muted);cursor:pointer;display:grid;place-items:center}
.shr-x svg{width:20px;height:20px}
.shr-qr{width:180px;height:180px;background:#fff;border-radius:14px;padding:8px}
.shr-qr svg{width:100%;height:100%;display:block}
.shr small{color:var(--muted);font-size:12.5px;margin-top:-6px}
.shr-u{display:flex;gap:8px;width:100%}
.shr-u input{flex:1;min-width:0;background:transparent;border:1px solid var(--line);border-radius:10px;padding:11px 12px;font-size:14px;color:var(--text)}
.shr-u button{border:0;border-radius:10px;padding:0 14px;background:var(--primary);color:var(--on-primary);font-weight:600;font-size:13.5px;cursor:pointer;white-space:nowrap}
.shr-apps{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.shr-apps a,.shr-apps button{border:1px solid var(--line);border-radius:999px;padding:9px 14px;font-size:13.5px;background:transparent;color:var(--text);cursor:pointer}
.shr-apps a:hover,.shr-apps button:hover{border-color:var(--accent)}
.demo-bar{position:fixed;left:0;right:0;bottom:0;z-index:150;display:flex;align-items:center;gap:12px;padding:10px 14px 10px 16px;background:#111;color:#f5f5f5;font:500 13.5px/1.35 system-ui,-apple-system,Segoe UI,sans-serif;box-shadow:0 -10px 30px rgba(0,0,0,.25)}
.demo-tag{background:#ffd60a;color:#111;font-weight:800;font-size:11px;letter-spacing:.12em;text-transform:uppercase;padding:5px 8px;border-radius:6px;flex:none}
.demo-tx{flex:1;min-width:0}
.demo-bar a{background:#25d366;color:#05230f;font-weight:700;padding:9px 14px;border-radius:999px;white-space:nowrap;flex:none}
.demo-bar button{width:32px;height:32px;border:0;background:transparent;color:#bbb;cursor:pointer;display:grid;place-items:center;flex:none}
.demo-bar button svg{width:18px;height:18px}
body.has-demo .wa,body.has-demo .shr-b{bottom:84px}
body.has-demo{padding-bottom:64px}
@media(max-width:640px){.demo-bar{flex-wrap:wrap}.demo-tx{flex-basis:calc(100% - 90px);font-size:12.5px}.demo-bar a{order:3;flex:1;text-align:center}body.has-demo .wa,body.has-demo .shr-b{bottom:128px}body.has-demo{padding-bottom:110px}}
`;
})();
