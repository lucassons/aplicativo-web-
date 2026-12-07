/* Forja — texto copiado do Google Maps.
   Entende o que vem quando se copia a ficha de um negócio no Maps (nome, nota,
   avaliações, categoria, endereço, cidade, telefone, horário, Instagram e
   comentários) e devolve tudo arrumado para o site. Funciona com o texto do
   celular e do computador, em português (e o básico em inglês e espanhol). */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const nrm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const DAYN = { segunda: 0, terca: 1, quarta: 2, quinta: 3, sexta: 4, sabado: 5, domingo: 6, seg: 0, ter: 1, qua: 2, qui: 3, sex: 4, sab: 5, dom: 6, monday: 0, tuesday: 1, wednesday: 2, thursday: 3, friday: 4, saturday: 5, sunday: 6, mon: 0, tue: 1, wed: 2, thu: 3, fri: 4, sat: 5, sun: 6, lunes: 0, martes: 1, miercoles: 2, jueves: 3, viernes: 4 };
  const DAYS_PT = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  const DAY_RE = /^(segunda|terca|quarta|quinta|sexta|sabado|domingo|seg|ter|qua|qui|sex|sab|dom|monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|wed|thu|fri|sat|sun|lunes|martes|miercoles|jueves|viernes)(?:-feira)?\.?(?=[\s:,\t]|$)/;
  const STREET = /^(?:r\.|rua|av\.?|avenida|travessa|tv\.|trav\.|alameda|al\.|rodovia|rod\.|estrada|est\.|praca|pca\.?|largo|quadra|qd\.?|setor|vila|loteamento|conjunto|cj\.?|br-\d+|sh[ins]|sqn|sqs|cln|cls|street|st\.|avenue|ave\.|calle|carrera)\s/i;
  const UI = /^(rotas|como chegar|salvar|compartilhar|ligar|site|website|enviar para o (?:smartphone|telefone|celular)|visao geral|avaliacoes|sobre|fotos|menu|cardapio|reservar|pedido online|fazer pedido|directions|save|share|call|overview|reviews|about|photos|nearby|nas proximidades|reivindicar esta empresa|sugerir uma edicao|editar|pesquisar|mais|ver mais|ver todos?|patrocinado|anuncio|seguir|perguntas e respostas|horarios? de pico|q&a|.)$/;
  const PHONE = /(?:\+?55[\s-]?)?\(?\b\d{2}\)?[\s-]?9?\d{4}[\s-]?\d{4}\b|\+\d{1,3}[\s.-]?\(?\d{1,4}\)?(?:[\s.-]?\d{2,4}){2,4}|\(\d{3}\)\s?\d{3}-\d{4}/;

  // "05:30–22:00" → "5h30–22h"; "Fechado" → "fechado"; "Atendimento 24 horas" → "24 horas"
  function hh(t) {
    const s = nrm(t);
    if (/fechado|closed|cerrado/.test(s)) return 'fechado';
    if (/24 horas|24 hours|24 h\b|aberto 24/.test(s)) return '24 horas';
    const one = (h) => {
      let m = h.match(/(\d{1,2})(?::|h)?(\d{2})?\s*(am|pm)?/i);
      if (!m) return h.trim();
      let H = +m[1];
      if (m[3] && /pm/i.test(m[3]) && H < 12) H += 12;
      if (m[3] && /am/i.test(m[3]) && H === 12) H = 0;
      return H + 'h' + (m[2] && m[2] !== '00' ? m[2] : '');
    };
    const parts = String(t).split(/\s*(?:–|-|—|às|as|a|to|até|ate)\s*/i).filter((x) => /\d/.test(x));
    if (parts.length >= 2) return one(parts[0]) + '–' + one(parts[1]) + (parts.length >= 4 ? ', ' + one(parts[2]) + '–' + one(parts[3]) : '');
    return String(t).trim();
  }
  // junta dias seguidos com o mesmo horário: "Seg a qui 5h30–22h · Sex 5h30–21h · Dom fechado"
  function hoursText(list) {
    const byDay = [];
    list.forEach(([d, v]) => (byDay[d] = v));
    const out = [];
    let i = 0;
    while (i < 7) {
      if (byDay[i] == null) {
        i++;
        continue;
      }
      let j = i;
      while (j + 1 < 7 && byDay[j + 1] === byDay[i]) j++;
      out.push((j > i ? DAYS_PT[i] + (j > i + 1 ? ' a ' : ' e ') + DAYS_PT[j].toLowerCase() : DAYS_PT[i]) + ' ' + byDay[i]);
      i = j + 1;
    }
    return out.join(' · ');
  }

  function parse(text) {
    const raw = String(text || '');
    const lines = raw.split(/\r?\n/).map((l) => l.replace(/[\u200e\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean);
    const r = { isMaps: false, name: '', category: '', rating: '', count: '', price: '', address: '', city: '', uf: '', phone: '', whatsapp: '', instagram: '', email: '', hours: '', reviews: [], rest: [] };
    let score = 0,
      strong = 0;
    const used = new Set();
    const hrs = [];
    let mode = '';
    const take = (i) => used.add(i);
    const catOrAddr = (part, i) => {
      const p = part.trim();
      if (!p) return;
      if (/^\${1,4}$|^R\$\s?\d/.test(p)) return (r.price = p);
      if (/^[1-5][,.]\d/.test(p)) return;
      if (/\d{5}-\d{3}/.test(p) || STREET.test(p) || (/\d/.test(p) && /,/.test(p) && p.split(' ').length > 3)) {
        if (!r.address) r.address = p.replace(/^endere[cç]o:\s*/i, '');
        return;
      }
      if (!r.category && p.split(/\s+/).length <= 5 && !/\d/.test(p)) r.category = p;
    };
    lines.forEach((l, i) => {
      const n = nrm(l);
      let m;
      // nota e quantidade de avaliações: "4,7", "(312)", "4.9(85)", "4,5 ★★★★★ (1.204)", "5,0 (42) · Dentista"
      if ((m = l.match(/^([1-5][,.]\d)\s*[★☆✩✭⭐]*\s*(?:\(([\d.,]+)\))?(?:\s*(?:avalia[cç][oõ]es|reviews|rese[nñ]as))?(?:\s*[·⋅•]\s*(.+))?$/i))) {
        r.rating = m[1].replace('.', ',');
        if (m[2]) r.count = m[2];
        if (m[3]) m[3].split(/\s*[·⋅•]\s*/).forEach((x) => catOrAddr(x, i));
        score++;
        strong++;
        return take(i);
      }
      if ((m = l.match(/^\(([\d.,]+)\)$/))) {
        r.count = m[1];
        score++;
        return take(i);
      }
      // aberto / fechado agora
      if (/^(aberto|fechado|abre|fecha|open|closed|opens|closes|abierto|cerrado)\b/.test(n) && (/[⋅·•]/.test(l) || l.length < 40)) {
        if (/24 horas|24 hours/.test(n)) r.hours = r.hours || 'Aberto 24 horas';
        score++;
        strong++;
        return take(i);
      }
      // rótulos: "Endereço: …", "Telefone: …", "Horário: …"
      if ((m = l.match(/^(?:endere[cç]o|address|direcci[oó]n)\s*:?\s*(.+)$/i))) {
        r.address = m[1];
        score++;
        return take(i);
      }
      if ((m = l.match(/^whats\s?app\s*:?\s*(.+)$/i)) && PHONE.test(m[1])) {
        r.whatsapp = m[1].match(PHONE)[0];
        return take(i);
      }
      if ((m = l.match(/^(?:telefone|tel\.?|fone|phone|celular|contato|tel[eé]fono)\s*:?\s*(.+)$/i)) && PHONE.test(m[1])) {
        r.phone = r.phone || m[1].match(PHONE)[0];
        score++;
        return take(i);
      }
      if ((m = l.match(/(?:instagram\s*:?\s*@?|instagram\.com\/)([\w.]{2,30})/i))) {
        r.instagram = m[1].replace(/\.$/, '');
        return take(i);
      }
      if ((m = l.match(/^@([\w.]{2,30})$/))) {
        r.instagram = m[1];
        return take(i);
      }
      if ((m = l.match(/[\w.+-]+@[\w-]+\.[\w.]+/)) && l.length < 60) {
        r.email = m[0];
        return take(i);
      }
      if ((m = l.match(/^(?:hor[aá]rios? de funcionamento|hor[aá]rios? de atendimento|hor[aá]rios?|hours|opening hours)\s*:?\s*(.*)$/i))) {
        mode = 'hours';
        if (m[1] && !/^(aberto|fechado|open|closed)/i.test(m[1])) r.hours = m[1];
        score++;
        return take(i);
      }
      if (/^(avalia[cç][oõ]es|reviews|coment[aá]rios|rese[nñ]as|o que as pessoas dizem)/.test(n) && l.length < 40) {
        mode = 'reviews';
        return take(i);
      }
      // dias da semana com horário (tabela do Maps)
      if ((m = n.match(DAY_RE)) && /\d{1,2}(?::|h)\d{0,2}|\d{1,2}\s?(?:am|pm)|fechado|closed|cerrado|24 horas|24 hours/.test(n)) {
        const d = DAYN[m[1]];
        const t = l.replace(/^\S+(?:-feira)?\.?\s*[:\t]?\s*/i, '').replace(/\(.*?\)/g, '');
        if (d != null) hrs.push([d, hh(t)]);
        return take(i);
      }
      if (/^(seg|segunda)\w*\.?\s+(?:a|à|-|até)\s+(sex|sab|dom|sexta|sabado|domingo)/.test(n) && /\d/.test(n)) {
        r.hours = r.hours ? r.hours + ' · ' + l : l;
        return take(i);
      }
      // linha "Categoria · Endereço" ou "$$ · Pizzaria"
      if (/[·⋅•]/.test(l) && l.length < 160 && !/[.!?]$/.test(l)) {
        l.split(/\s*[·⋅•]\s*/).forEach((x) => catOrAddr(x, i));
        score++;
        strong++;
        return take(i);
      }
      // endereço solto
      if (!r.address && (/\b\d{5}-\d{3}\b/.test(l) || (STREET.test(l) && /\d/.test(l)))) {
        r.address = l;
        score++;
        return take(i);
      }
      // telefone solto
      if (PHONE.test(l) && l.replace(PHONE, '').replace(/[\s()+.-]/g, '').length < 4) {
        const p = l.match(PHONE)[0];
        if (!r.phone) r.phone = p;
        else if (!r.whatsapp) r.whatsapp = p;
        return take(i);
      }
      // site do negócio, link de pedido, coisas da tela do Maps
      if (/^(?:https?:\/\/)?[\w-]+(?:\.[\w-]+)+(?:\/\S*)?$/.test(l) || /^(?:pedido|site|menu|card[aá]pio|reservas?|agendamento|order|book)\s*:/i.test(l) || UI.test(n)) return take(i);
      // comentários (entre aspas ou depois de "Avaliações")
      const q = l.match(/^[“"«](.{12,400})[”"»]$/);
      if (q || (mode === 'reviews' && l.length >= 25 && /\s/.test(l) && !/^(h[aá]|ha) \d|^\d+ avalia|^local guide|^uma? (semana|m[eê]s|dia|ano)/i.test(l))) {
        const t = (q ? q[1] : l).trim();
        if (r.reviews.length < 8 && !r.reviews.includes(t)) r.reviews.push(t);
        return take(i);
      }
    });
    // horário escrito à mão: "seg a sex 08:00–18:00" → "Seg a sex 8h–18h"
    if (r.hours && !hrs.length) r.hours = r.hours.replace(/\b(\d{1,2}):(\d{2})\b/g, (x, H, M) => +H + 'h' + (M !== '00' ? M : '')).replace(/^./, (c) => c.toUpperCase());
    if (hrs.length >= 2) {
      score++;
      strong++;
      r.hours = hoursText(hrs);
    }
    // nome: a primeira linha que sobrou e parece um nome (sem nota grudada)
    for (let i = 0; i < lines.length; i++) {
      if (used.has(i)) continue;
      const l = lines[i];
      if (l.length > 70 || /[.!?]$/.test(l) || l.split(/\s+/).length > 9) continue;
      r.name = l.replace(/\s*[1-5][,.]\d\s*[★☆]*\s*(\([\d.,]+\))?.*$/, '').replace(/\s*\(\d[\d.,]*\)$/, '').trim();
      take(i);
      break;
    }
    if (!r.category)
      for (let i = 0; i < lines.length; i++) {
        const l = lines[i];
        if (used.has(i) || /\d|[.!?:]$/.test(l) || l.split(/\s+/).length > 6) continue;
        r.category = l;
        take(i);
        break;
      }
    // cidade e estado a partir do endereço: "…, Natal - RN, 59010-000" ou "… - Centro, Natal - RN"
    if (r.address) {
      const a = r.address.replace(/,?\s*\d{5}-?\d{3}\s*$/, '').replace(/,\s*brasil$/i, '');
      const m = a.match(/(?:^|,|-)\s*([A-Za-zÀ-ÿ'][A-Za-zÀ-ÿ' ]{1,40}?)\s*-\s*([A-Z]{2})\s*$/);
      if (m) Object.assign(r, { city: m[1].trim(), uf: m[2] });
      // jeito americano: "7 Carmine St, New York, NY 10014"
      const us = !m && r.address.match(/,\s*([A-Za-zÀ-ÿ' .]{2,40}),\s*([A-Z]{2})\s*\d{5}(?:-\d{4})?\s*$/);
      if (us) Object.assign(r, { city: us[1].trim(), uf: us[2] });
    }
    // celular (9 dígitos) vira WhatsApp também
    const digits = (p) => String(p || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
    if (!r.whatsapp && r.phone && digits(r.phone).length === 11 && digits(r.phone)[2] === '9') r.whatsapp = r.phone;
    if (r.whatsapp && r.phone && digits(r.whatsapp) === digits(r.phone) && digits(r.phone).length === 11) r.phone = '';
    r.rest = lines.filter((l, i) => !used.has(i));
    // só é do Maps com sinal típico de lá (nota, "Aberto ⋅", tabela de horários, "Categoria · Endereço")
    r.isMaps = strong >= 1 && score >= 2 && !!r.name;
    // o prompt arrumado (o resto do texto vai junto: são as instruções de quem colou)
    const bits = [[r.category, r.name].filter(Boolean).join(' ') + (r.city ? ' em ' + r.city : '')];
    if (r.whatsapp) bits.push('WhatsApp ' + r.whatsapp);
    if (r.phone) bits.push('telefone ' + r.phone);
    if (r.instagram) bits.push('instagram @' + r.instagram);
    if (r.email) bits.push('e-mail ' + r.email);
    r.prompt = bits.join(', ') + (r.rest.length ? '\n' + r.rest.join('\n') : '');
    return r;
  }

  // coloca no site o que veio do Maps e não cabe no prompt: endereço completo, horário, nota e comentários reais
  function apply(site, mp) {
    if (!site || !mp || !mp.isMaps) return site;
    const m = site.meta;
    if (mp.address) m.address = mp.address;
    const ct = site.sections.find((s) => s.type === 'contact');
    if (ct && mp.hours) ct.data.hours = mp.hours;
    // só o que veio do Maps (real): a nota e o total de avaliações viram os números; os comentários viram os depoimentos.
    // Esses blocos só são CRIADOS quando há a vitrine (parte Site); em app, sistema ou banco sozinhos, só preenchem o que já existir.
    const vitrine = !F.parts || !F.parts.partsOf || F.parts.partsOf(site).includes('site');
    const sec = (t) => (vitrine ? F.gen.ensureSection(site, t) : site.sections.find((x) => x.type === t));
    if (mp.rating) {
      const st = sec('stats');
      const items = [{ value: mp.rating.replace(',', '.'), suffix: '★', label: 'nota no Google' }];
      const n = parseInt(String(mp.count || '').replace(/\D/g, ''), 10);
      if (n > 0) items.push({ value: n, suffix: '', label: 'avaliações no Google' });
      if (st) st.data.items = items;
      m.rating = { value: mp.rating, count: mp.count };
    }
    if (mp.reviews.length) {
      const te = sec('testimonials');
      if (te) te.data.items = mp.reviews.slice(0, Math.max(3, Math.min(6, mp.reviews.length))).map((t) => ({ text: t, name: 'Cliente no Google', role: mp.rating ? `Avaliação no Google · nota ${mp.rating}` : 'Avaliação no Google', image: '' }));
    }
    // perguntas só com fatos (endereço, horário, como reservar, contato)
    const fq = sec('faq');
    if (fq) {
      F.gen.factsFaq(site);
      if (!(fq.data.items || []).length) site.sections = site.sections.filter((s) => s !== fq);
    }
    return site;
  }

  F.maps = { parse, apply, hoursText };
})();
