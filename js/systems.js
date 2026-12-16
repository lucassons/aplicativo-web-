/* Forja — sistemas dentro do site: agendamento de horários, reserva de mesa,
   reserva de estadia, pedidos online (carrinho) e pedido de orçamento.
   Tudo chega no WhatsApp do negócio e, se o banco de dados estiver ligado,
   também fica salvo numa planilha do Google (ver js/database.js). */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;

  const KINDS = [
    { id: 'agenda', type: 'booking', mode: 'agenda', icon: 'calendar', name: 'Agendamento de horários', desc: 'O cliente escolhe o serviço, o dia e o horário livre. Barbearia, salão, clínica, estúdio, personal, pet shop.' },
    { id: 'mesa', type: 'booking', mode: 'mesa', icon: 'utensils', name: 'Reserva de mesa', desc: 'Dia, horário e quantas pessoas. Restaurantes, bares, cafés e eventos.' },
    { id: 'estadia', type: 'booking', mode: 'estadia', icon: 'bed', name: 'Reserva de estadia', desc: 'Entrada, saída, hóspedes e acomodação, com total por noite. Hotéis, pousadas, chalés, Airbnb.' },
    { id: 'order', type: 'order', icon: 'bag', name: 'Pedidos online (carrinho)', desc: 'Cardápio ou produtos com carrinho, entrega ou retirada. O pedido chega pronto no WhatsApp.' },
    { id: 'quote', type: 'quote', icon: 'edit', name: 'Pedido de orçamento', desc: 'O cliente marca o que precisa, o prazo e descreve. Obras, reformas, serviços, agências, advogados.' },
  ];
  const SUGGEST = {
    barber: ['agenda'], beauty: ['agenda'], health: ['agenda'], fitness: ['agenda'], wellness: ['agenda'], personal: ['agenda'], pets: ['agenda', 'order'],
    education: ['agenda', 'quote'], auto: ['agenda', 'quote'], professional: ['agenda', 'quote'], realestate: ['agenda', 'quote'],
    food: ['order', 'mesa'], cafe: ['order', 'mesa'], bar: ['mesa', 'order'], hospitality: ['estadia'], travel: ['estadia', 'quote'], events: ['quote', 'mesa'],
    retail: ['order'], fashion: ['order'], product: ['order'], agro: ['order', 'quote'], gaming: ['order'],
    construction: ['quote'], homeservices: ['quote', 'agenda'], tech: ['quote'], creative: ['quote'], music: ['quote', 'agenda'], energy: ['quote'], community: ['quote'], generic: ['quote', 'agenda'],
  };
  // textos padrão de cada sistema: [português, inglês, espanhol]
  const TX = {
    agenda: { label: ['Agendamento', 'Booking', 'Citas'], title: ['Agende seu horário', 'Book your appointment', 'Reserva tu cita'], subtitle: ['Escolha o serviço, o dia e o horário. Leva menos de um minuto.', 'Choose the service, day and time. It takes less than a minute.', 'Elige el servicio, el día y la hora. Toma menos de un minuto.'], button: ['Confirmar agendamento', 'Confirm booking', 'Confirmar cita'] },
    mesa: { label: ['Reservas', 'Reservations', 'Reservas'], title: ['Reserve sua mesa', 'Reserve your table', 'Reserva tu mesa'], subtitle: ['Escolha o dia, o horário e quantas pessoas vêm com você.', 'Choose the day, time and party size.', 'Elige el día, la hora y cuántas personas vienen.'], button: ['Reservar mesa', 'Reserve table', 'Reservar mesa'] },
    estadia: { label: ['Reservas', 'Reservations', 'Reservas'], title: ['Reserve sua estadia', 'Book your stay', 'Reserva tu estancia'], subtitle: ['Escolha as datas e a acomodação. Confirmamos pelo WhatsApp.', 'Choose your dates and room. We confirm on WhatsApp.', 'Elige las fechas y la habitación. Confirmamos por WhatsApp.'], button: ['Pedir reserva', 'Request booking', 'Solicitar reserva'] },
    order: { label: ['Peça online', 'Order online', 'Pide en línea'], title: ['Faça seu pedido', 'Place your order', 'Haz tu pedido'], subtitle: ['Escolha os itens, finalize e o pedido chega direto no nosso WhatsApp.', 'Pick your items, check out and your order goes straight to our WhatsApp.', 'Elige los productos, finaliza y el pedido llega directo a nuestro WhatsApp.'], button: ['Enviar pedido', 'Send order', 'Enviar pedido'], payment: ['Pix, Cartão, Dinheiro', 'Card, Cash', 'Tarjeta, Efectivo'] },
    quote: { label: ['Orçamento', 'Quote', 'Presupuesto'], title: ['Peça seu orçamento', 'Get a quote', 'Pide tu presupuesto'], subtitle: ['Conte o que você precisa. Respondemos rápido e sem compromisso.', 'Tell us what you need. We reply fast, no strings attached.', 'Cuéntanos qué necesitas. Respondemos rápido y sin compromiso.'], button: ['Pedir orçamento', 'Request a quote', 'Pedir presupuesto'] },
  };
  const DUR = { barber: 30, health: 45 };
  const HOURS = {
    health: ['08:00', '18:00', 'seg ter qua qui sex'],
    fitness: ['06:00', '22:00', 'seg ter qua qui sex sab'],
    barber: ['09:00', '20:00', 'seg ter qua qui sex sab'],
    food: ['11:30', '23:00', 'ter qua qui sex sab dom'],
    cafe: ['08:00', '20:00', 'seg ter qua qui sex sab dom'],
    bar: ['18:00', '23:30', 'ter qua qui sex sab'],
    events: ['10:00', '22:00', 'seg ter qua qui sex sab dom'],
  };
  const DAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];

  // "R$ 1.380,50" -> 1380.5 ; "$12.50" -> 12.5 ; "Sob consulta" -> 0
  function price(v) {
    if (typeof v === 'number') return v;
    let s = String(v || '').replace(/[^\d.,]/g, '');
    if (!s) return 0;
    if (s.includes(',') && s.includes('.')) s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
    else if (s.includes(',')) s = /,\d{1,2}$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
    else if (/\.\d{3}$/.test(s) && s.split('.').length >= 2) s = s.replace(/\./g, '');
    const n = parseFloat(s);
    return isFinite(n) ? n : 0;
  }

  function kind(id) {
    return KINDS.find((k) => k.id === id) || KINDS[0];
  }
  function suggest(arch) {
    return SUGGEST[arch] || SUGGEST.generic;
  }
  // em qual sistema uma seção existente se encaixa
  function kindOf(s) {
    if (s.type === 'booking') return s.variant || 'agenda';
    if (s.type === 'form') return 'form-' + (s.variant || 'livre');
    return s.type;
  }
  // tipos de seção que são sistemas, e a montagem dos sistemas novos (js/systems2.js)
  const TYPES = ['booking', 'order', 'quote', 'shop', 'calc', 'form', 'chat'];
  const EXT = {};
  const defaultKind = (type) => ({ booking: 'agenda', form: 'form-livre' }[type] || type);

  // monta a seção de um sistema com conteúdo do nicho do site
  function build(site, id) {
    const K = kind(id);
    if (EXT[K.type]) return EXT[K.type](site, K);
    const lang = F.i18n.code(site.meta.lang);
    const li = { 'pt-BR': 0, en: 1, es: 2 }[lang];
    const tx = (k) => TX[K.id][k][li];
    const det = F.niches.detect(site.meta.niche);
    const pack = F.niches.packFor(det, site.meta.lang);
    const arch = site.meta.archetype || det.archetype;
    const fill = (v) => u.fill(v, { name: site.meta.name, niche: String(site.meta.nicheLabel || '').toLowerCase(), Niche: site.meta.nicheLabel, city: site.meta.city || '', em_city: site.meta.city ? F.i18n.t(lang, 'in') + site.meta.city : '' });
    const cat = site.sections.find((s) => s.type === 'catalog');
    const svc = site.sections.find((s) => s.type === 'services');
    const catItems = cat && cat.data.items && cat.data.items.length ? cat.data.items.map((x) => ({ name: x.name, desc: x.desc, price: x.price })) : pack.catalog && pack.catalog.items ? pack.catalog.items.map((x) => ({ name: fill(x[0]), desc: fill(x[1]), price: fill(x[2]) })) : [];
    const svcTitles = svc && svc.data.items ? svc.data.items.map((x) => x.title) : pack.services.items.map((x) => fill(x[1]));
    const hrs = HOURS[arch] || ['09:00', '18:00', 'seg ter qua qui sex sab'];
    const days = {};
    ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'].forEach((d) => (days[d] = hrs[2].split(' ').includes(d)));
    const d = { label: tx('label'), title: tx('title'), subtitle: tx('subtitle') };
    if (K.type === 'booking') {
      if (K.mode === 'agenda') {
        const list = catItems.length ? catItems : svcTitles.map((t) => ({ name: t, price: '' }));
        d.services = list.slice(0, 6).map((x) => ({ name: x.name, duration: DUR[arch] || 60, price: x.price || '' }));
      }
      if (K.mode === 'estadia') {
        const sel = pack.selector && pack.selector.options ? pack.selector.options.map((o) => fill(o[1])) : [];
        const list = catItems.length ? catItems : sel.map((t) => ({ name: t, price: '' }));
        d.services = list.slice(0, 5).map((x) => ({ name: x.name, price: x.price || '' }));
        d.maxPeople = 6;
      } else {
        d.days = days;
        d.open = hrs[0];
        d.close = hrs[1];
        d.pause = '';
        d.step = K.mode === 'mesa' ? 30 : Math.min(60, DUR[arch] || 60);
        d.capacity = K.mode === 'mesa' ? 4 : 1;
        d.advance = 21;
        if (K.mode === 'mesa') d.maxPeople = 12;
      }
      d.button = tx('button');
      // hotel e restaurante "reservam"; o resto "agenda"
      d.nav = K.mode === 'estadia' || K.mode === 'mesa' ? { en: 'Reserve' }[lang] || 'Reservar' : F.i18n.nav(lang, 'booking');
      // nicho com agenda própria (ex.: escola → visita e conversa com a coordenação, sem preço)
      const nb = det.niche && det.niche.booking;
      if (nb && li === 0 && K.mode === 'agenda') {
        Object.assign(d, { label: nb.label || d.label, title: nb.title, subtitle: nb.subtitle, button: nb.button || d.button, nav: nb.nav || d.nav });
        d.services = nb.services.map(([name, duration]) => ({ name, duration, price: '' }));
        if (nb.hours) {
          d.open = nb.hours[0];
          d.close = nb.hours[1];
          ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'].forEach((x) => (d.days[x] = nb.hours[2].split(' ').includes(x)));
        }
        if (nb.step) d.step = nb.step;
      }
      return { id: u.uid('s'), type: 'booking', variant: K.mode, hidden: false, data: d };
    }
    if (K.type === 'order') {
      const list = catItems.length ? catItems : svcTitles.map((t) => ({ name: t, desc: '', price: '' }));
      d.currency = F.i18n.info(lang).cur;
      d.items = list.slice(0, 12).map((x) => ({ name: x.name, desc: x.desc || '', price: price(x.price), category: '', image: '' }));
      d.delivery = true;
      d.pickup = true;
      d.fee = 0;
      d.minimum = 0;
      d.payment = tx('payment');
      d.button = tx('button');
      d.nav = F.i18n.nav(lang, 'order');
      return { id: u.uid('s'), type: 'order', hidden: false, data: d };
    }
    d.options = svcTitles.slice(0, 8);
    d.urgency = true;
    d.button = tx('button');
    d.nav = F.i18n.nav(lang, 'quote');
    return { id: u.uid('s'), type: 'quote', hidden: false, data: d };
  }

  // coloca o sistema no site, antes do contato (ou antes da chamada final)
  function addTo(site, id) {
    const s = build(site, id);
    const list = site.sections;
    let at = list.findIndex((x) => x.type === 'cta');
    if (at < 0) at = list.findIndex((x) => x.type === 'contact');
    if (at < 0) at = list.length - 1;
    list.splice(at, 0, s);
    return s;
  }

  // rótulos dos campos no editor
  const LBL = {
    services: 'Serviços / acomodações', duration: 'Duração (minutos)', price: 'Preço', days: 'Dias de atendimento',
    seg: 'Segunda', ter: 'Terça', qua: 'Quarta', qui: 'Quinta', sex: 'Sexta', sab: 'Sábado', dom: 'Domingo',
    open: 'Abre às (ex.: 09:00)', close: 'Fecha às (ex.: 18:00)', pause: 'Pausa sem horários (ex.: 12:00-14:00; vazio = sem pausa)', step: 'Intervalo entre horários (minutos)', capacity: 'Atendimentos no mesmo horário',
    advance: 'Quantos dias para frente na agenda', maxPeople: 'Máximo de pessoas', currency: 'Moeda', category: 'Categoria (opcional)',
    delivery: 'Faz entrega', pickup: 'Cliente pode retirar', fee: 'Taxa de entrega', minimum: 'Pedido mínimo', payment: 'Formas de pagamento (separe por vírgula)',
    options: 'Opções que o cliente pode marcar', urgency: 'Perguntar o prazo', nav: 'Nome no menu',
  };
  const ITEM = { services: 'Serviço' };

  // ---------- desenho das seções no site ----------
  function register() {
    const X = F.rx;
    if (!X || X.R.booking) return;
    const { R, T, I, esc } = X;
    const L = (c, k, v) => F.i18n.t(c.lang, k, v);
    const head = (s, c) => `<div class="sys-head"><div class="label" data-r>${T(c, 'label', s.data.label || '')}</div>${T(c, 'title', s.data.title, 'h2', 'h2', X.split(c))}${T(c, 'subtitle', s.data.subtitle || '', 'p', 'lead', ' data-r style="margin-top:20px"')}</div>`;
    const st = (n, txt) => `<div class="sys-st"><i>${n}</i>${esc(txt)}</div>`;
    const people = (max, name) => `<select name="people">${Array.from({ length: Math.max(1, +max || 6) }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('')}</select>`;
    const cfg = (o) => ` data-cfg="${esc(JSON.stringify(o))}"`;
    // “12:00-14:00” / “12h às 14h” → ['12:00', '14:00'] (pausa do almoço: a agenda pula esses horários)
    const pauseOf = (v) => {
      const m = String(v || '').match(/(\d{1,2})(?:[:h](\d{2}))?\s*h?\s*(?:-|–|—|a|as|às|ate|até)\s*(\d{1,2})(?:[:h](\d{2}))?/i);
      if (!m || +m[1] > 23 || +m[3] > 24) return undefined;
      const p2 = (n) => String(n).padStart(2, '0');
      return [p2(+m[1]) + ':' + (m[2] || '00'), p2(+m[3] % 24) + ':' + (m[4] || '00')];
    };
    const done = '<div class="sys-done" data-done hidden></div>';
    const who = (c, n) => `<div class="sys-step">${st(n, L(c, 'yourData'))}<div class="sys-row2"><label>${esc(L(c, 'name'))}<input name="nome" autocomplete="name" required></label><label>${esc(L(c, 'phoneWa'))}<input name="tel" type="tel" autocomplete="tel" required></label></div><label style="margin-top:12px">${esc(L(c, 'notes'))}<textarea name="obs" rows="2" placeholder="${esc(L(c, 'notesPh'))}"></textarea></label></div>`;
    const tail = (c, btn) => `<div class="sys-sum" data-sum></div><p class="sys-err" data-err></p><button class="btn btn-primary sys-go" type="submit">${T(c, 'button', btn)}${I('arrow-right')}</button><p class="sys-priv">${esc(F.i18n.t(c.lang, 'privacy'))}</p>`;

    R.booking = (s, site, c) => {
      const d = s.data;
      const mode = s.variant || 'agenda';
      const svcs = d.services || [];
      let n = 1;
      let body = '';
      if (mode !== 'mesa' && svcs.length) {
        const items = svcs
          .map((x, i) => {
            const meta = [mode === 'agenda' && x.duration ? x.duration + ' ' + L(c, 'min') : '', x.price ? esc(x.price) + (mode === 'estadia' ? ' / ' + L(c, 'night') : '') : ''].filter(Boolean).join(' · ');
            return `<label class="sys-svc"><input type="radio" name="svc" value="${i}"${i === 0 ? ' checked' : ''}><span>${T(c, `services.${i}.name`, x.name, 'b')}<small>${meta || '&nbsp;'}</small></span></label>`;
          })
          .join('');
        body += `<div class="sys-step">${st(n++, L(c, mode === 'estadia' ? 'chooseRoom' : 'chooseService'))}<div class="sys-svcs">${items}</div></div>`;
      }
      if (mode === 'estadia') {
        body += `<div class="sys-step">${st(n++, L(c, 'chooseDates'))}<div class="sys-row2"><label>${esc(L(c, 'checkin'))}<input type="date" name="in" required></label><label>${esc(L(c, 'checkout'))}<input type="date" name="out" required></label></div><label style="margin-top:12px">${esc(L(c, 'guests'))}${people(d.maxPeople)}</label></div>`;
      } else {
        body += `<div class="sys-step">${st(n++, L(c, 'chooseDay'))}<div class="sys-days" data-days></div></div>`;
        body += `<div class="sys-step">${st(n++, L(c, 'chooseTime'))}<div class="sys-slots" data-slots><p class="sys-hint">${esc(L(c, 'pickDayFirst'))}</p></div></div>`;
        if (mode === 'mesa') body += `<div class="sys-step">${st(n++, L(c, 'howMany'))}<label>${esc(L(c, 'people'))}${people(d.maxPeople)}</label></div>`;
      }
      body += who(c, n++);
      const conf = { mode, services: svcs.map((x) => ({ name: x.name, duration: +x.duration || 0, price: x.price || '', p: price(x.price) })), days: DAYS.map((k) => !d.days || d.days[k] !== false), open: d.open || '09:00', close: d.close || '18:00', step: Math.max(5, +d.step || 30), pause: pauseOf(d.pause), cap: Math.max(1, +d.capacity || 1), advance: Math.max(1, Math.min(120, +d.advance || 21)), title: d.title };
      return `<section class="sec sys" id="${c.id}" data-sid="${s.id}"><div class="wrap sys-wrap">${head(s, c)}<form class="sys-card" data-book novalidate${cfg(conf)} data-r="scale">${body}${tail(c, d.button)}${done}</form></div></section>`;
    };

    R.order = (s, site, c) => {
      const d = s.data;
      const items = d.items || [];
      const curr = d.currency || F.i18n.info(c.lang).cur;
      let lastCat = '';
      const list = items
        .map((x, i) => {
          let h = '';
          if (x.category && x.category !== lastCat) {
            lastCat = x.category;
            h += `<div class="ord-cat">${T(c, `items.${i}.category`, x.category)}</div>`;
          }
          const pr = +x.price ? curr + ' ' + Number(x.price).toLocaleString(F.i18n.info(c.lang).locale, { minimumFractionDigits: x.price % 1 ? 2 : 0, maximumFractionDigits: 2 }) : L(c, 'onRequest');
          const img = x.image ? X.IMG(c, `items.${i}.image`, x.image, 'ord-img', x.name) : '';
          return h + `<div class="ord-it" data-r>${img}<div class="ord-tx">${T(c, `items.${i}.name`, x.name, 'b')}${x.desc ? T(c, `items.${i}.desc`, x.desc, 'p') : ''}<span class="ord-pr">${esc(pr)}</span></div><div class="ord-q"><button type="button" data-dec="${i}" aria-label="-">−</button><span data-qty="${i}">0</span><button type="button" data-inc="${i}" aria-label="${esc(L(c, 'add'))}">+</button></div></div>`;
        })
        .join('');
      const pay = String(d.payment || '').split(',').map((x) => x.trim()).filter(Boolean);
      const seg = [d.delivery !== false ? `<label class="sys-chip"><input type="radio" name="mode" value="delivery" checked><span>${esc(L(c, 'delivery'))}</span></label>` : '', d.pickup !== false ? `<label class="sys-chip"><input type="radio" name="mode" value="pickup"${d.delivery === false ? ' checked' : ''}><span>${esc(L(c, 'pickup'))}</span></label>` : ''].join('');
      const conf = { items: items.map((x) => ({ name: x.name, p: +x.price || 0 })), cur: curr, fee: +d.fee || 0, min: +d.minimum || 0, title: d.title };
      return `<section class="sec sys" id="${c.id}" data-sid="${s.id}"><div class="wrap"><div class="sys-head wide">${head(s, c).replace(/^<div class="sys-head">|<\/div>$/g, '')}</div>
<form class="sys-order" data-order novalidate${cfg(conf)}><div class="ord-list">${list}</div>
<div class="ord-bar" data-bar hidden><span data-cnt></span><b data-total></b><button type="button" class="btn btn-primary" data-open-co>${esc(L(c, 'checkoutBtn'))}</button></div>
<div class="sys-card ord-co" data-co hidden><div class="sys-step">${st(1, L(c, 'cart'))}<div class="ord-cart" data-cart></div></div>
<div class="sys-step">${st(2, L(c, 'delivery') + ' / ' + L(c, 'pickup'))}<div class="sys-chips">${seg}</div><label style="margin-top:12px" data-addr>${esc(L(c, 'address'))}<input name="addr" autocomplete="street-address"></label>${pay.length ? `<label style="margin-top:12px">${esc(L(c, 'payment'))}<select name="pay">${pay.map((p) => `<option>${esc(p)}</option>`).join('')}</select></label>` : ''}</div>
${who(c, 3)}${tail(c, d.button)}${done}</div></form></div></section>`;
    };

    R.quote = (s, site, c) => {
      const d = s.data;
      const chips = (d.options || []).map((o) => `<label class="sys-chip"><input type="checkbox" name="opt" value="${esc(o)}"><span>${esc(o)}</span></label>`).join('');
      const urg = d.urgency !== false ? `<label style="margin-top:12px">${esc(L(c, 'urgency'))}<select name="urg"><option>${esc(L(c, 'urg1'))}</option><option>${esc(L(c, 'urg2'))}</option><option>${esc(L(c, 'urg3'))}</option></select></label>` : '';
      const body = `<div class="sys-step">${st(1, L(c, 'whatNeed'))}<div class="sys-chips">${chips}</div>${urg}<label style="margin-top:12px">${esc(L(c, 'describe'))}<textarea name="desc" rows="3"></textarea></label></div>${who(c, 2).replace(/<label style="margin-top:12px">[^]*?<\/label><\/div>$/, '</div>')}`;
      return `<section class="sec sys" id="${c.id}" data-sid="${s.id}"><div class="wrap sys-wrap">${head(s, c)}<form class="sys-card" data-quote novalidate${cfg({ title: d.title })} data-r="scale">${body}${tail(c, d.button)}${done}</form></div></section>`;
    };
  }

  const CSS = `
.sys [hidden]{display:none!important}
.sys .sys-wrap{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:clamp(32px,5vw,80px);align-items:start}
.sys-head{position:sticky;top:110px}
.sys-head.wide{position:static;margin-bottom:clamp(28px,4vw,48px)}
@media(max-width:900px){.sys .sys-wrap{grid-template-columns:minmax(0,1fr)}.sys-head{position:static}}
.sys-card{background:var(--surface);border:1px solid var(--border);border-radius:calc(var(--r) + 4px);padding:clamp(20px,3vw,36px);display:grid;gap:24px;color:var(--text)}
.sys-st{font-family:var(--fl);font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin-bottom:12px;display:flex;gap:10px;align-items:center}
.sys-st i{font-style:normal;width:24px;height:24px;flex:none;border-radius:50%;display:grid;place-items:center;background:var(--accent);color:var(--on-accent);font-size:11px;letter-spacing:0}
.sys-svcs{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:10px}
.sys-svc,.sys-chip{position:relative;cursor:pointer}
.sys-svc input,.sys-chip input{position:absolute;opacity:0;pointer-events:none}
.sys-svc span{display:grid;gap:4px;padding:14px 16px;border:1px solid var(--line);border-radius:calc(var(--r)*.5 + 6px);transition:border-color .25s,background .25s;height:100%}
.sys-svc b{font-weight:600;font-size:15.5px}
.sys-svc small{color:var(--muted);font-size:13px}
.sys-svc input:checked+span,.sys-chip input:checked+span{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 16%,transparent)}
.sys-card>*,.sys-step,.sys-wrap>*{min-width:0}
.sys-days{display:flex;gap:8px;overflow-x:auto;max-width:100%;padding-bottom:8px;scrollbar-width:thin;-webkit-overflow-scrolling:touch}
.sys-days button{flex:none;min-width:70px;padding:10px 8px;border:1px solid var(--line);border-radius:calc(var(--r)*.5 + 6px);background:transparent;cursor:pointer;display:grid;gap:2px;text-align:center;font-size:12px;color:var(--muted);text-transform:capitalize}
.sys-days button b{font-size:20px;line-height:1.1;color:var(--text);font-family:var(--fd)}
.sys-days button.on,.sys-slots button.on{border-color:var(--accent);background:var(--accent);color:var(--on-accent)}
.sys-days button.on b{color:var(--on-accent)}
.sys-slots{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:8px}
.sys-slots button{padding:11px 6px;border:1px solid var(--line);border-radius:calc(var(--r)*.5 + 4px);background:transparent;cursor:pointer;font-variant-numeric:tabular-nums;font-size:15px}
.sys-slots button:disabled{opacity:.32;text-decoration:line-through;cursor:not-allowed}
.sys-hint{color:var(--muted);font-size:14px;grid-column:1/-1}
.sys-row2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media(max-width:560px){.sys-row2{grid-template-columns:1fr}}
.sys label{display:grid;gap:8px;font-size:13px;color:var(--muted);font-family:var(--fl);letter-spacing:.04em}
.sys .sys-chip,.sys .sys-svc{display:block}
.sys input:not([type=radio]):not([type=checkbox]),.sys textarea,.sys select{width:100%;background:transparent;border:1px solid var(--line);border-radius:calc(var(--r)*.5 + 4px);padding:13px 14px;font-size:16px;outline:none;color:var(--text);font-family:var(--fb);letter-spacing:0}
.sys select option{background:var(--surface);color:var(--text)}
.sys input:focus,.sys textarea:focus,.sys select:focus{border-color:var(--accent)}
.sys-sum{border-top:1px dashed var(--line);padding-top:16px;display:grid;gap:6px;font-size:15px}
.sys-sum:empty{display:none}
.sys-sum div{display:flex;justify-content:space-between;gap:12px}
.sys-sum span{color:var(--muted)}
.sys-sum .tot{font-weight:700;font-size:17px;border-top:1px solid var(--line);padding-top:8px;margin-top:4px}
.sys-err{color:#e5484d;font-size:14px}.sys-priv{margin:10px 0 0;font-size:12px;color:var(--muted);text-align:center}
.sys-err:empty{display:none}
.sys-go{width:100%}
.sys-go[disabled]{opacity:.6;pointer-events:none}
.sys-done{text-align:center;display:grid;gap:14px;justify-items:center;padding:8px 0}
.sys-done .ok-ic{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--accent) 18%,transparent);color:var(--accent-t,var(--accent))}
.sys-done .ok-ic svg{width:30px;height:30px}
.sys-done h3{font-family:var(--fd);font-size:26px;line-height:1.15}
.sys-done p{color:var(--muted)}
.sys-done .sys-sum{width:100%;text-align:left}
.sys-done .row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.sys-chips{display:flex;flex-wrap:wrap;gap:8px}
.sys-chip span{display:inline-block;padding:10px 16px;border:1px solid var(--line);border-radius:999px;font-size:14px;color:var(--text);transition:border-color .25s,background .25s}
.ord-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:14px}
.ord-cat{grid-column:1/-1;font-family:var(--fl);font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:var(--muted);margin-top:16px}
.ord-it{display:flex;gap:14px;align-items:center;background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:14px 16px}
.ord-img{width:84px;height:84px;flex:none;border-radius:calc(var(--r)*.6);overflow:hidden;position:relative}
.ord-img img{width:100%;height:100%;object-fit:cover}
.ord-tx{flex:1;min-width:0;display:grid;gap:4px}
.ord-tx b{font-weight:600}
.ord-tx p{color:var(--muted);font-size:14px;line-height:1.45}
.ord-pr{font-weight:600;color:var(--accent-t,var(--accent));font-size:15px}
.ord-q{display:flex;align-items:center;gap:8px;flex:none}
.ord-q button{width:36px;height:36px;border-radius:50%;border:1px solid var(--line);background:transparent;cursor:pointer;font-size:19px;line-height:1;display:grid;place-items:center;color:var(--text)}
.ord-q button[data-inc]{background:var(--primary);color:var(--on-primary);border-color:transparent}
.ord-q span{min-width:18px;text-align:center;font-variant-numeric:tabular-nums;font-weight:600}
.ord-bar{position:sticky;bottom:16px;z-index:30;margin-top:22px;display:flex;align-items:center;gap:14px;background:var(--text);color:var(--bg);border-radius:999px;padding:8px 8px 8px 22px;box-shadow:0 20px 50px -20px rgba(0,0,0,.55)}
.ord-bar span{flex:1;font-size:14px}
.ord-bar b{font-size:17px;white-space:nowrap}
.ord-bar .btn{padding:13px 20px}
.ord-co{margin-top:22px;max-width:760px}
.ord-cart{display:grid;gap:8px}
.ord-line{display:flex;justify-content:space-between;gap:10px;font-size:15px}
.ord-line span{color:var(--muted)}
.sys-order [hidden]{display:none!important}
@media(max-width:560px){.ord-it{padding:12px}.ord-img{width:64px;height:64px}.ord-bar{border-radius:var(--r);flex-wrap:wrap}.ord-bar .btn{width:100%}}
`;

  F.sys = { KINDS, kind, kindOf, suggest, build, addTo, price, LBL, ITEM, CSS, register, DAYS, TX, TYPES, EXT, defaultKind, SUGGEST };
  register();
})();
