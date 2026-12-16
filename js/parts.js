/* Forja — as 4 partes: Site, Aplicativo, Sistema e Banco de dados.
   Cada parte tem o próprio prompt. Aqui cada prompt vira o que aquela parte faz:
   - Aplicativo: login, avisos, atalhos da tela inicial, nome do app
   - Sistema: quais sistemas, horários, dias, serviços, perguntas dos formulários
   - Banco de dados: cadastros (tabelas com campos) e aviso por e-mail
   E monta a "tela inicial do app" (atalhos grandes, como um app de verdade). */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;
  const nrm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const cap = (s) => String(s || '').trim().replace(/^./, (c) => c.toUpperCase());
  const pad = (n) => String(n).padStart(2, '0');

  // separa "a, b (x, y), c e d" respeitando parênteses
  function splitList(s) {
    const out = [];
    let cur = '',
      depth = 0;
    for (const ch of String(s || '')) {
      if (ch === '(') depth++;
      if (ch === ')') depth = Math.max(0, depth - 1);
      if (!depth && (ch === ',' || ch === ';')) {
        out.push(cur);
        cur = '';
      } else cur += ch;
    }
    out.push(cur);
    const items = out.map((x) => x.trim()).filter(Boolean);
    // "a, b e c" → o último "e" também separa; "nome e telefone" (sem vírgula) também
    const last = items.pop();
    if (last != null) {
      const bits = last.split(/\s+e\s+(?![^()]*\))/i).map((x) => x.trim()).filter(Boolean);
      if (bits.length > 1 && bits.every((b) => b.split(/\s+/).length <= 5)) items.push(...bits);
      else items.push(last);
    }
    return items.map((x) => x.replace(/^(?:e|o|a|os|as)\s+/i, '').replace(/[.;:]+$/, '').trim()).filter((x) => x && x.length <= 80);
  }

  // um campo: "Turno (Manhã, Tarde)" → opções; "Telefone" → telefone; "Nascimento" → data
  function fieldOf(raw) {
    let label = String(raw || '').trim();
    let opts = '';
    const m = label.match(/^(.*?)\s*\((.+)\)\s*$/);
    if (m) {
      label = m[1];
      opts = m[2].split(/\s*(?:\/|,|;|\bou\b)\s*/i).map((x) => x.trim()).filter(Boolean).join(', ');
    }
    const n = nrm(label);
    let type = 'texto';
    if (opts) type = 'opções';
    else if (/whats|telefone|celular|\bfone\b|\btel\b/.test(n)) type = 'telefone';
    else if (/e-?mail/.test(n)) type = 'e-mail';
    else if (/\bdata\b|nascimento|vencimento|admissao|\binicio\b|\bfim\b|\bprazo\b|proxim[ao] (?:dose|visita|consulta|revisao)|\bretorno\b|devolucao/.test(n)) type = 'data';
    else if (/idade|quantidade|\bqtd|numero de|\bvalor\b|preco|mensalidade|\btotal\b|\bpeso\b|\baltura\b|\bvagas\b|\bminimo\b|estoque/.test(n)) type = 'número';
    else if (/observa|descri|mensagem|detalhe|motivo|comentario|historico|anotac|o que fornece/.test(n)) type = 'texto longo';
    else if (/^(nota|avaliacao)$/.test(n)) type = 'nota';
    return { label: cap(label), type, options: opts };
  }

  /* ---------------- Sistema ---------------- */
  const SYS_WORDS = [
    [/\brenovac/, 'form-renovacao'],
    [/\btransferenc/, 'form-transferencia'],
    [/\bpre-?\s?matricul|\bmatricul/, 'form-matricula'],
    [/\binscric|\binscrev/, 'form-inscricao'],
    [/\blista vip\b/, 'form-vip'],
    [/pesquisa de satisfacao|avaliacao do atendimento|\bnps\b|opiniao dos clientes/, 'form-pesquisa'],
    [/trabalhe conosco|\bcurricul|\bvagas? de (?:emprego|trabalho)/, 'form-vagas'],
    [/reservas? de mesas?|reservar (?:uma )?mesa/, 'mesa'],
    [/reservas? (?:de |da |do |das |dos )?(?:quartos?|estadias?|hospedagens?|chales?|suites?|acomodac\w+)|reservar (?:a |o |as |os |uma |um |sua |seu )?(?:quartos?|estadias?|hospedagens?|chales?|suites?|acomodac\w+)|\bhospedage|\bcheck-?in\b|\bdiarias?\b/, 'estadia'],
    [/\bagend|marcar (?:um |uma )?(?:horario|consulta|aula|visita|avaliacao|sessao|exame)|horarios? (?:livres?|disponiveis)|\bconsultas?\b/, 'agenda'],
    [/\bpedidos?\b|\bdelivery\b|\bcarrinho\b|\bencomendas?\b/, 'order'],
    [/\borcamentos?\b/, 'quote'],
    [/\bloja\b|\bsacola\b|\bvitrine\b|vender (?:os |meus )?produtos/, 'shop'],
    [/\bcalculadora\b|\bsimulador\b|simular (?:o )?(?:preco|valor)/, 'calc'],
    [/\bchat\b|atendimento automatico|\bchatbot\b|robo de atendimento/, 'chat'],
    [/\bformularios?\b|\bficha\b/, 'form-livre'],
  ];
  function sysKinds(text) {
    let t = nrm(text)
      .replace(/pedidos? de (orcamento|matricula|reserva|agendamento|transferencia|renovacao|inscricao)/g, '$1')
      .replace(/renovac\w* d[ae] (?:pre-?\s?)?matricul\w*/g, 'renovacao')
      .replace(/transferenc\w* (?:de|da) (?:escola|matricul\w*)/g, 'transferencia')
      .replace(/(?:formularios?|fichas?) (?:de |da |do |para )(?=(?:pre-?\s?)?matricul|inscric|renovac|transferenc|pesquisa|avaliacao|orcamento|agend|pedido|reserva)/g, '')
      .replace(/reservas? de (?=mesa|quarto|estadia|hospedagem|chale|suite)/g, (m) => m);
    const found = [];
    SYS_WORDS.forEach(([re, k]) => {
      const m = t.match(re);
      if (m) found.push([m.index, k]);
    });
    // "reserva" sozinha (sem mesa nem quarto) = agenda
    if (!found.some((f) => f[1] === 'mesa' || f[1] === 'estadia' || f[1] === 'agenda')) {
      const m = t.match(/\breservas?\b|\breservar\b/);
      if (m) found.push([m.index, 'agenda']);
    }
    return found
      .sort((a, b) => a[0] - b[0])
      .map((x) => x[1])
      .filter((k, i, a) => a.indexOf(k) === i);
  }
  const DAYN = { segunda: 'seg', terca: 'ter', quarta: 'qua', quinta: 'qui', sexta: 'sex', sabado: 'sab', domingo: 'dom', seg: 'seg', ter: 'ter', qua: 'qua', qui: 'qui', sex: 'sex', sab: 'sab', dom: 'dom' };
  const WEEK = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'];
  const DRE = 'segunda|terca|quarta|quinta|sexta|sabado|domingo|seg|ter|qua|qui|sex|sab|dom';
  function daysOf(t) {
    if (/todos os dias|\bdiariamente\b|7 dias por semana|de domingo a domingo/.test(t)) return WEEK.slice();
    let set = null;
    const r = t.match(new RegExp(`\\b(${DRE})(?:-feira)?s?\\s*(?:a|ate|à|-)\\s*(${DRE})(?:-feira)?s?\\b`));
    if (r) {
      const a = WEEK.indexOf(DAYN[r[1]]),
        b = WEEK.indexOf(DAYN[r[2]]);
      if (a >= 0 && b >= a) set = WEEK.slice(a, b + 1);
    }
    if (!set) {
      const all = (t.match(new RegExp(`\\b(${DRE})(?:-feira)?s?\\b`, 'g')) || []).map((x) => DAYN[x.replace(/-feira|s$/g, '')]).filter(Boolean);
      if (/fins? de semana/.test(t)) all.push('sab', 'dom');
      if (all.length) set = WEEK.filter((d) => all.includes(d));
    }
    if (!set && /fins? de semana/.test(t)) set = ['sab', 'dom'];
    if (set) {
      const no = t.match(new RegExp(`(?:exceto|menos|fechado|nao abre|nao funciona)(?: (?:aos?|nas?|no|na))? (${DRE})`));
      if (no) set = set.filter((d) => d !== DAYN[no[1]]);
    }
    return set;
  }
  function hoursOf(t) {
    const R1 = /(?:das?|de|abre (?:as)?|funciona (?:das?)?)\s*(\d{1,2})(?:(?::|h)(\d{2})?)?\s*(?:h(?:oras)?)?\s*(?:e fecha(?: as)?|fecha(?: as)?|as|ate|a|-)\s*(\d{1,2})(?::|h)(\d{2})?/;
    const R2 = /(\d{1,2})(?::|h)(\d{2})?\s*(?:e fecha(?: as)?|fecha(?: as)?|as|ate|a|-)\s*(\d{1,2})(?:(?::|h)(\d{2})?)?/;
    // “das 9 às 17” (sem o h): só com “das … às …” e sem ser quantidade (pessoas, anos…)
    const R3 = /\bdas (\d{1,2})()\s*(?:as|ate) (\d{1,2})()\b(?!\s*(?:pessoas|anos|dias|meses|min|reais|vagas|alunos|%))/;
    t = t.replace(/\bmeia[- ]?noite\b/g, '24h').replace(/\bmeio[- ]?dia\b/g, '12h');
    const m = t.match(R1) || t.match(R2) || t.match(R3);
    if (!m) {
      // aberto 24 horas: o dia inteiro (abre 00:00 e “fecha” 00:00 do dia seguinte)
      if (/(?:^|[^\d:])24 ?(?:h\b|horas)/.test(t) && !/(?:\b(?:as|ate|a)|-) ?24 ?(?:h\b|horas)/.test(t)) return ['00:00', '00:00'];
      return null;
    }
    const a = +m[1];
    let b = +m[3],
      bm = m[4] || '00';
    // fecha depois da meia-noite (ex.: das 18h às 2h) vale; “das 14h às 10h” não faz sentido
    if (!(a < 24 && b <= 24 && b !== a && (b > a || b <= 6))) return null;
    // dois turnos (“das 8h às 12h e das 14h às 18h”): vai do começo do 1º ao fim do 2º
    const t2 = t.slice(m.index + m[0].length).match(/^\s*(?:,|;|e)?\s*(?:(?:a|pela|de) )?(?:tarde|noite)?\s*(?:das?|de)?\s*(\d{1,2})(?::|h)?(\d{2})?\s*(?:as|ate|a|-)\s*(\d{1,2})(?::|h)?(\d{2})?(?!\d|\s*(?:pessoas|anos|dias|meses|min|reais|vagas|alunos|%))/);
    // e o intervalo entre os dois turnos fica sem horário (pausa)
    let pause = '';
    if (t2 && b > a && +t2[1] >= b && +t2[3] > +t2[1] && +t2[3] <= 24) {
      if (+t2[1] * 60 + +(t2[2] || 0) > b * 60 + +bm) pause = pad(b) + ':' + bm + '-' + pad(+t2[1]) + ':' + (t2[2] || '00');
      b = +t2[3];
      bm = t2[4] || '00';
    }
    return [pad(a) + ':' + (m[2] || '00'), b === 24 || b === 0 ? '00:00' : pad(b) + ':' + bm, pause];
  }
  const LIST_KEYS = 'servicos|opcoes|procedimentos|especialidades|tratamentos|aulas|modalidades|cursos|turmas|exames|atendimentos|planos|acomodacoes|quartos|suites';
  function sysConfig(text) {
    const t = nrm(text);
    const c = {};
    const h = hoursOf(t);
    if (h) [c.open, c.close, c.pause] = h;
    const ds = daysOf(t);
    if (ds) c.days = ds;
    let m = t.match(/(?:a cada|intervalo de|de) (\d{2,3}) ?min/);
    if (m) c.step = +m[1];
    m = t.match(/(\d{2,3}) ?min(?:utos)? (?:cada|por|de) (?:atendimento|consulta|sessao|aula|servico|horario)|dura(?:cao de|m)? (\d{2,3}) ?min/);
    if (m) c.duration = +(m[1] || m[2]);
    m = t.match(/(\d{1,3}) (?:pessoas|atendimentos|clientes|alunos|vagas|criancas|pacientes) (?:por|no mesmo|em cada) horario/);
    if (m) c.capacity = +m[1];
    m = t.match(/ate (\d{1,3}) dias (?:de antecedencia|para frente|a frente|antes)/);
    if (m) c.advance = +m[1];
    m = t.match(/(?:ate|maximo de|no maximo) (\d{1,3}) (?:pessoas|hospedes|convidados)/);
    if (m) c.maxPeople = +m[1];
    // serviços: "serviços: corte (R$ 40), barba"
    const raw = String(text || '');
    const sv = nrm(raw).match(new RegExp(`(?:${LIST_KEYS})\\s*(?:sao|:|-)\\s*([^\\n.]+(?:\\.\\d[^\\n.]*)*)`));
    if (sv) {
      const start = sv.index + sv[0].length - sv[1].length;
      const piece = raw.slice(start, start + sv[1].length);
      c.services = splitList(piece)
        .map((x) => {
          const p = x.match(/^(.*?)\s*(?:[-–(]\s*)?((?:R\$|\$|€)\s*[\d.,]+)\)?(?:\s*(?:\/|a |por |p\/ ?|cada )\s*(?:noite|di[aá]ria|dia|hora|sess[aã]o|aula|m[eê]s|pessoa|unidade)s?)?\s*$/i);
          return p ? { name: cap(p[1].replace(/[-–(]\s*$/, '')), price: p[2].replace(/\s+/, ' ') } : { name: cap(x), price: '' };
        })
        .filter((x) => x.name)
        .slice(0, 12);
    }
    // cardápio / produtos para pedidos
    const it = nrm(raw).match(/(?:cardapio|produtos|itens|sabores|pratos|lanches|bebidas)\s*(?::|-)\s*([^\n]+)/);
    if (it) {
      const start = it.index + it[0].length - it[1].length;
      c.items = splitList(raw.slice(start, start + it[1].length))
        .map((x) => {
          const p = x.match(/^(.*?)\s*(?:[-–(]\s*)?((?:R\$|\$|€)\s*[\d.,]+)\)?(?:\s*(?:\/|a |por |p\/ ?|cada )\s*(?:noite|di[aá]ria|dia|hora|sess[aã]o|aula|m[eê]s|pessoa|unidade)s?)?\s*$/i);
          return p ? { name: cap(p[1].replace(/[-–(]\s*$/, '')), price: F.sys.price(p[2]) } : { name: cap(x), price: 0 };
        })
        .filter((x) => x.name)
        .slice(0, 30);
    }
    // perguntas dos formulários: "campos: nome, idade, turno (manhã, tarde)"
    const fq = raw.match(/(?:com (?:os )?campos?|campos?|perguntas?|com as perguntas|dados|pedir|perguntar)\s*(?::|-)\s*([^\n]+)/i) || raw.match(/(?:formul[aá]rio|ficha|cadastro|matr[ií]cula|inscri[cç][aãõ]\w*|question[aá]rio|renova[cç][aã]o|transfer[eê]ncia)[^.\n]{0,40}?\bcom\s+((?:[^,\n.]+,)+[^\n.]+)/i);
    if (fq) {
      const list = splitList(fq[1].replace(/\.\s*$/, ''));
      if (list.length >= 2) c.fields = list.slice(0, 20).map((x) => Object.assign(fieldOf(x), { required: /nome|telefone|whats/i.test(x) }));
    }
    m = t.match(/taxa de entrega (?:de )?(?:r\$)?\s*([\d.,]+)/);
    if (m) c.fee = F.sys.price(m[1]);
    m = t.match(/pedido minimo (?:de )?(?:r\$)?\s*([\d.,]+)/);
    if (m) c.minimum = F.sys.price(m[1]);
    if (/sem entrega|so retirada|apenas retirada|somente retirada/.test(t)) c.delivery = false;
    if (/sem retirada|so entrega|apenas entrega|somente entrega/.test(t)) c.pickup = false;
    m = raw.match(/pagamentos?\s*(?:em|por|com|:|-)?\s*([^\n.]*(?:pix|cart[aã]o|dinheiro|boleto)[^\n.]*)/i);
    if (m) c.payment = splitList(m[1]).map(cap).join(', ');
    return c;
  }
  function parseSys(text) {
    const t = String(text || '').trim();
    if (!t) return { kinds: [], cfg: {} };
    return { kinds: sysKinds(t), cfg: sysConfig(t) };
  }
  // coloca a configuração pedida nos sistemas do site
  function configure(site, cfg) {
    if (!cfg || !Object.keys(cfg).length) return;
    site.sections.forEach((s) => {
      const d = s.data;
      if (s.type === 'booking') {
        if (s.variant !== 'estadia') {
          if (cfg.open && cfg.close) Object.assign(d, { open: cfg.open, close: cfg.close, pause: cfg.pause || '' });
          if (cfg.days) WEEK.forEach((k) => (d.days[k] = cfg.days.includes(k)));
          if (cfg.step) d.step = cfg.step;
          if (cfg.capacity) d.capacity = cfg.capacity;
          if (cfg.advance) d.advance = cfg.advance;
        }
        if (cfg.maxPeople && s.variant !== 'agenda') d.maxPeople = cfg.maxPeople;
        if (cfg.services && cfg.services.length && s.variant !== 'mesa') d.services = cfg.services.map((x) => (s.variant === 'estadia' ? { name: x.name, price: x.price } : { name: x.name, duration: cfg.duration || (d.services && d.services[0] && d.services[0].duration) || 60, price: x.price }));
        else if (cfg.duration && d.services) d.services.forEach((x) => (x.duration = cfg.duration));
      }
      if (s.type === 'order') {
        if (cfg.items && cfg.items.length) d.items = cfg.items.map((x) => ({ name: x.name, desc: '', price: x.price, category: '', image: '' }));
        ['fee', 'minimum', 'delivery', 'pickup', 'payment'].forEach((k) => cfg[k] != null && (d[k] = cfg[k]));
      }
      if (s.type === 'quote' && cfg.services && cfg.services.length) d.options = cfg.services.map((x) => x.name);
      if (s.type === 'form' && cfg.fields && cfg.fields.length && (s.variant === 'livre' || cfg.fieldsFor === s.variant || !cfg.fieldsFor)) d.fields = cfg.fields.map((f) => Object.assign({}, f));
      if (s.type === 'form' && s.variant === 'inscricao' && cfg.services && cfg.services.length) {
        const f = (d.fields || []).find((x) => /op[cç]/.test(x.type));
        if (f) f.options = cfg.services.map((x) => x.name).join(', ');
      }
    });
  }

  /* ---------------- Aplicativo ---------------- */
  const TILE_WORDS = [
    [/\bagend|marcar|horario|consulta/, 'booking'],
    [/matricul|inscric|renovac|transferenc|formulario|cadastr/, 'form'],
    [/\bpedido|cardapio|delivery|\bcomprar|encomenda/, 'order'],
    [/\bloja\b|sacola|produtos/, 'shop'],
    [/orcamento/, 'quote'],
    [/aviso|comunicad|notifica|novidade|noticia|recado|mural|promoc/, 'notices'],
    [/login|conta\b|minha area|area do|acompanh/, 'auth'],
    [/whats|conversar|falar com|mensagem/, 'wa'],
    [/ligar|telefone/, 'call'],
    [/localiza|endereco|como chegar|mapa/, 'map'],
    [/instagram|redes sociais/, 'insta'],
    [/compartilh|indicar|convidar/, 'share'],
    [/fotos|galeria|estrutura/, 'gallery'],
    [/cardapio|precos|tabela de precos|valores/, 'catalog'],
    [/servicos|tratamentos|especialidades/, 'services'],
    [/equipe|professores|profissionais|corpo docente/, 'team'],
    [/duvidas|perguntas frequentes|faq/, 'faq'],
    [/instalar|baixar o app/, 'install'],
  ];
  const REF = /(?:nivel|estilo|tipo|igual(?: ao)?|como o|parecido com(?: o)?|jeito do?|cara de|inspirado no)\s+(?:o\s+|do\s+)?(whats\s?app|zap|facebook|instagram|face|insta)/g;
  function socialOf(t) {
    const s = {};
    const refs = (t.match(REF) || []).join(' ');
    const wa = /whats|zap/.test(refs);
    const fb = /face|insta/.test(refs) || /rede social|redes sociais internas/.test(t);
    if (wa || /\bchat\b|bate-?papo|conversas?\b(?! (?:no|pelo) whats)|mensage(?:m|ns) (?:entre|privad|diret|no app|pelo app)|mandar mensage|trocar mensage|troca de mensage|\bdirect\b|\bdm\b/.test(t)) s.chat = true;
    if (s.chat && (wa || /\bgrupos?\b/.test(t))) s.groups = true;
    if (fb || /\bmural\b|\bfeed\b|postage(?:m|ns)|publicac(?:ao|oes)|\bpostar\b|\bpublicar\b|linha do tempo|\btimeline\b|\bstories\b/.test(t)) s.feed = true;
    if (!s.chat && !s.feed) return null;
    s.photos = !/sem fotos?\b/.test(t);
    s.likes = !/sem curtid/.test(t);
    s.comments = !/sem comentar/.test(t);
    s.notifs = !!s.feed || /notifica/.test(t);
    s.chatModo = /(?:so|apenas|somente) (?:a |para a )?equipe (?:conversa|fala|usa o chat)|chat interno|conversas? interna/.test(t) ? 'interno' : /(?:clientes?|alunos?|pais|responsaveis|pacientes?) (?:so |apenas )?(?:fala|conversa)\w* (?:so |apenas )?com a (?:equipe|escola|secretaria|empresa|loja|clinica)|so com a equipe|chat de atendimento|atendimento pelo chat/.test(t) ? 'equipe' : 'todos';
    s.gruposQuem = /(?:qualquer um|qualquer pessoa|todos|todo mundo|usuarios) (?:pode(?:m)? )?cri(?:a|ar|am) (?:os |seus )?grupos?/.test(t) ? 'todos' : /equipe (?:pode )?cri(?:a|ar) (?:os )?grupos?/.test(t) ? 'equipe' : 'admin';
    s.postarQuem = /(?:so|apenas|somente) (?:a )?(?:administracao|direcao|admin|escola|empresa|dono) (?:pode )?(?:post|public)/.test(t) ? 'admin' : /(?:so|apenas|somente) (?:a )?equipe (?:pode )?(?:post|public)/.test(t) ? 'equipe' : 'todos';
    return s;
  }
  function parseApp(text) {
    const raw = String(text || '');
    const t0 = nrm(raw);
    const r = { login: null, staff: false, notices: false, tiles: [], name: '', sys: [], social: null };
    if (!t0.trim()) return r;
    r.social = socialOf(t0);
    // "nível WhatsApp" é o jeito do app (não o botão de WhatsApp)
    const t = t0.replace(REF, ' ');
    if (/\bsem login\b|sem conta\b|sem senha\b|nao precisa (?:de )?(?:login|conta|senha)/.test(t)) r.login = false;
    else if (/\blogin\b|\bentrar com\b|criar conta|\bcontas? (?:de|dos|das|para)|area (?:do|da|dos|das) (?:cliente|aluno|responsav|paciente|associad|membro|socio|pais)|area restrita|minha area|minha conta|acompanh\w* (?:o |os |a |as |seus |suas )?(?:pedido|solicitac|matricul|agendamento|reserva|andamento|status)|\bsenha\b|perfis de acesso|painel administrativo/.test(t)) r.login = true;
    if (/(?:so|somente|apenas|exclusivo|uso) (?:para )?(?:a |os |as )?(?:equipe|funcionarios|colaboradores|professores|secretaria|interno)|uso interno|equipe interna|nao (?:e|eh) para (?:os )?clientes/.test(t)) {
      r.login = true;
      r.staff = true;
    }
    if ((r.social ? /aviso|comunicad|recado|promoc/ : /aviso|comunicad|notifica|novidade|noticia|recado|mural|promoc/).test(t)) r.notices = true;
    const hits = [];
    if (r.social) {
      if (r.social.chat) hits.push([-3, 'chats']);
      if (r.social.feed) hits.push([-2, 'feed']);
      if (r.social.notifs) hits.push([-1, 'snotifs']);
    }
    TILE_WORDS.forEach(([re, k]) => {
      const m = t.match(re);
      if (m) hits.push([m.index, k]);
    });
    r.tiles = hits
      .sort((a, b) => a[0] - b[0])
      .map((x) => x[1])
      .filter((k, i, a) => a.indexOf(k) === i)
      .filter((k) => !(k === 'auth' && (r.login === false || r.social)) && !(k === 'team' && r.staff) && !(k === 'notices' && !r.notices));
    // conversas e mural precisam de conta (cada pessoa tem o seu perfil)
    if (r.social && r.login !== false) r.login = true;
    const nm = raw.match(/(?:nome do app(?:licativo)?|app(?:licativo)? (?:chamado|com o nome))\s*(?::|é|e|-)?\s*["“']?([^"”'\n,.]{2,30})/i);
    if (nm) r.name = nm[1].trim();
    r.sys = sysKinds(raw).filter((k) => k !== 'chat' && k !== 'form-livre');
    return r;
  }

  /* ---------------- Banco de dados ---------------- */
  const ENT = [
    [/^alunos?$|^estudantes?$/, 'Alunos', ['Nome do aluno', 'Data de nascimento', 'Série / ano', 'Turno (Manhã, Tarde, Integral)', 'Responsável', 'Telefone do responsável', 'Observações']],
    [/^professor(?:es|as?)?$/, 'Professores', ['Nome', 'Disciplina', 'Telefone', 'E-mail', 'Observações']],
    [/^funcionari[oa]s?$|^colaborador(?:es)?$/, 'Funcionários', ['Nome', 'Cargo', 'Telefone', 'E-mail', 'Data de admissão', 'Observações']],
    [/^clientes?$/, 'Clientes', ['Nome', 'Telefone', 'E-mail', 'Endereço', 'Data de nascimento', 'Observações']],
    [/^pacientes?$/, 'Pacientes', ['Nome', 'Data de nascimento', 'Telefone', 'Convênio', 'Observações']],
    [/^produtos?$/, 'Produtos', ['Produto', 'Categoria', 'Preço', 'Quantidade em estoque', 'Observações']],
    [/^estoques?$/, 'Estoque', ['Item', 'Quantidade', 'Mínimo', 'Fornecedor', 'Observações']],
    [/^fornecedor(?:es)?$/, 'Fornecedores', ['Empresa', 'Contato', 'Telefone', 'E-mail', 'O que fornece']],
    [/^pets?$|^animais$|^animal$/, 'Pets', ['Nome do pet', 'Espécie (Cão, Gato, Outro)', 'Raça', 'Tutor', 'Telefone', 'Observações']],
    [/^soci[oa]s?$|^associad[oa]s?$|^membros?$/, 'Sócios', ['Nome', 'Telefone', 'E-mail', 'Plano', 'Data de entrada', 'Observações']],
    [/^turmas?$/, 'Turmas', ['Turma', 'Turno (Manhã, Tarde, Noite)', 'Professor', 'Sala', 'Vagas']],
    [/^imove(?:l|is)$/, 'Imóveis', ['Imóvel', 'Tipo (Casa, Apartamento, Terreno, Comercial)', 'Bairro', 'Valor', 'Situação (Disponível, Reservado, Vendido, Alugado)', 'Observações']],
    [/^veiculos?$|^carros?$/, 'Veículos', ['Veículo', 'Placa', 'Ano', 'Cliente', 'Telefone', 'Serviço', 'Observações']],
    [/^eventos?$/, 'Eventos', ['Evento', 'Data', 'Local', 'Responsável', 'Observações']],
    [/^doac(?:ao|oes)$/, 'Doações', ['Doador', 'Telefone', 'Valor', 'Data', 'Observações']],
    [/^voluntari[oa]s?$/, 'Voluntários', ['Nome', 'Telefone', 'E-mail', 'Disponibilidade', 'Observações']],
    [/^contratos?$/, 'Contratos', ['Cliente', 'Início', 'Fim', 'Valor', 'Situação (Ativo, Encerrado)', 'Observações']],
    [/^pagamentos?$|^mensalidades?$/, 'Pagamentos', ['Nome', 'Referente a', 'Valor', 'Vencimento', 'Situação (Pago, Pendente, Atrasado)']],
    [/^tarefas?$/, 'Tarefas', ['Tarefa', 'Responsável', 'Prazo', 'Situação (A fazer, Fazendo, Feito)']],
    [/^livros?$/, 'Livros', ['Título', 'Autor', 'Quantidade', 'Emprestado para', 'Devolução']],
  ];
  // o que já vai para a aba "Registros" (não vira cadastro separado)
  const REG = /^(?:pedidos?|agendamentos?|reservas?|orcamentos?|matriculas?|pre-?matriculas?|inscricoes|formularios?|contatos?|mensagens?|visitas?|renovacoes|transferencias|solicitacoes|avisos?)$/;
  const NAMEJUNK = /^(?:e |com |os |as |o |a |um |uma |de |dos |das |do |da |guardar |salvar |registrar |cadastrar |cadastros? |tabelas? |lista |listas |controle |ficha |fichas |organizar |gerenciar |quero |preciso |ter |uma? )+/;
  const entOf = (name) => ENT.find((e) => e[0].test(nrm(name).trim()));
  function tableName(raw) {
    let n = String(raw || '').trim();
    // "pacientes e de convênios (…)" → os campos são de "convênios"
    n = n.split(/,|\s+e\s+/i).pop().trim();
    n = n.replace(new RegExp(NAMEJUNK.source, 'i'), '').trim();
    n = n.replace(/^(?:(?:dados|informacoes|informações|registros?)\s+)?(?:de|dos|das|do|da|os|as)\s+/i, '').replace(/^(?:dados|informacoes|informações)\s+(?:de|dos|das|do|da)\s+/i, '');
    // fica com as últimas palavras ("lista de espera" fica inteira)
    const words = n.split(/\s+/);
    n = words.length > 3 ? words.slice(-3).join(' ') : n;
    const e = entOf(n);
    return e ? e[1] : cap(n);
  }
  function parseDb(text) {
    const raw = String(text || '');
    const t = nrm(raw);
    const r = { tables: [], notify: false, login: null, staff: false };
    if (!t.trim()) return r;
    r.notify = /(?:avis|notific|alert|mand|envi|receb|cheg)\w*[^.\n]{0,50}(?:e-?mail|gmail)|(?:e-?mail|gmail)[^.\n]{0,40}(?:cada|quando|novo|nova|chegar|chegou)/.test(t);
    const add = (name, fields) => {
      if (!name || name.length < 2 || name.length > 40) return;
      if (REG.test(nrm(name))) return;
      if (/aviso|e-?mail|status|notifica|login|senha/.test(nrm(name))) return;
      if (r.tables.some((x) => nrm(x.name) === nrm(name))) return;
      const e = entOf(name);
      const fl = fields
        .map(fieldOf)
        .filter((f) => f.label && f.label.length <= 60)
        .slice(0, 25)
        .map((f) => {
          if (f.options || !e) return f;
          const pre = e[2].map(fieldOf).find((x) => x.options && nrm(x.label) === nrm(f.label));
          return pre ? Object.assign(f, { type: 'opções', options: pre.options }) : f;
        });
      if (fl.length) r.tables.push({ name, fields: fl });
    };
    // 1) "alunos (nome, série, turno)"
    const reP = /([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ ]{1,60}?)\s*\(((?:[^()]|\([^()]*\))+)\)/g;
    let m;
    const used = [];
    while ((m = reP.exec(raw))) {
      const items = splitList(m[2]);
      if (items.length < 2) continue;
      add(tableName(m[1]), items);
      used.push([m.index, m.index + m[0].length]);
    }
    // 2) uma linha "Alunos: nome, série, turno"
    raw.split(/\n/).forEach((line) => {
      const k = line.match(/^\s*(?:[-•*]\s*)?([^:\n]{2,50}):\s*(.+)$/);
      if (!k || /\(/.test(k[1])) return;
      const items = splitList(k[2]);
      if (items.length >= 2 && items.every((x) => x.length <= 50)) add(tableName(k[1]), items);
    });
    // 3) "cadastro de alunos e professores" (sem campos) → campos prontos
    const reC = /(?:cadastr\w*|tabelas?|guardar|salvar|registrar|controle|controlar|listas?|organizar|gerenciar|fichas?)\s+(?:de |dos |das |os |as |o |a |do |da )?([^.\n;:]+)/g;
    const tt = t.replace(/\([^()]*(?:\([^()]*\)[^()]*)*\)/g, ' ');
    while ((m = reC.exec(tt))) {
      splitList(m[1]).forEach((w) => {
        const e = entOf(w.replace(/^(?:os|as|dos|das|de)\s+/, '').split(/\s+/).slice(-1)[0]) || entOf(w);
        if (e && !r.tables.some((x) => x.name === e[1])) add(e[1], e[2]);
      });
    }
    const a = parseApp(raw);
    if (a.login) Object.assign(r, { login: true, staff: a.staff });
    return r;
  }

  /* ---------------- tela inicial do app (atalhos) ---------------- */
  const TX = {
    hello: ['Acesso rápido', 'Quick access', 'Acceso rápido'],
    title: ['O que você quer fazer?', 'What would you like to do?', '¿Qué quieres hacer?'],
    notices: ['Avisos', 'Notices', 'Avisos'],
    auth: ['Minha conta', 'My account', 'Mi cuenta'],
    staff: ['Área da equipe', 'Team area', 'Área del equipo'],
    wa: ['WhatsApp', 'WhatsApp', 'WhatsApp'],
    call: ['Ligar', 'Call', 'Llamar'],
    map: ['Como chegar', 'Directions', 'Cómo llegar'],
    insta: ['Instagram', 'Instagram', 'Instagram'],
    share: ['Compartilhar', 'Share', 'Compartir'],
    install: ['Instalar app', 'Install app', 'Instalar app'],
    booking: ['Agendar', 'Book', 'Reservar'],
    mesa: ['Reservar mesa', 'Book a table', 'Reservar mesa'],
    estadia: ['Reservar', 'Book a stay', 'Reservar'],
    order: ['Fazer pedido', 'Order', 'Pedir'],
    shop: ['Loja', 'Shop', 'Tienda'],
    quote: ['Orçamento', 'Quote', 'Presupuesto'],
    calc: ['Simular', 'Estimate', 'Simular'],
    gallery: ['Fotos', 'Photos', 'Fotos'],
    catalog: ['Preços', 'Prices', 'Precios'],
    services: ['Serviços', 'Services', 'Servicios'],
    team: ['Equipe', 'Team', 'Equipo'],
    faq: ['Dúvidas', 'FAQ', 'Dudas'],
    contact: ['Contato', 'Contact', 'Contacto'],
    panel: ['Painel', 'Dashboard', 'Panel'],
    chats: ['Conversas', 'Chats', 'Chats'],
    feed: ['Mural', 'Feed', 'Muro'],
    snotifs: ['Notificações', 'Notifications', 'Notificaciones'],
    sprofile: ['Meu perfil', 'My profile', 'Mi perfil'],
  };
  const ICON = { booking: 'calendar', mesa: 'utensils', estadia: 'bed', order: 'bag', shop: 'bag', quote: 'edit', calc: 'sliders', form: 'edit', notices: 'bell', auth: 'user', staff: 'lock', wa: 'whatsapp', call: 'phone', map: 'map-pin', insta: 'instagram', share: 'share', install: 'download', gallery: 'image', catalog: 'book', services: 'layers', team: 'users', faq: 'message', contact: 'phone' };
  const li = (site) => ({ 'pt-BR': 0, en: 1, es: 2 }[F.i18n.code(site.meta.lang)] || 0);
  // atalhos: o que o prompt do app pediu primeiro, depois os sistemas, a conta e o contato
  function tilesFor(site, prefer) {
    const L = li(site);
    const m = site.meta;
    const tx = (k) => TX[k][L];
    const out = [];
    const has = (to) => out.some((x) => x.to === to);
    const push = (t) => {
      if (t && !has(t.to) && out.length < 8) out.push(t);
    };
    const sec = (type) => site.sections.find((s) => !s.hidden && s.type === type);
    const sysTile = (s) => {
      const k = s.type === 'booking' ? s.variant || 'agenda' : s.type;
      if (s.type === 'chat') return null;
      if (s.type === 'form') return { label: s.data.nav || s.data.label || 'Formulário', icon: /matricul|inscri|renov|transf/.test(s.variant || '') ? 'graduation' : 'edit', to: '#' + s.id };
      return { label: s.type === 'booking' ? (k === 'agenda' ? s.data.nav && s.data.nav.length <= 14 ? s.data.nav : tx('booking') : tx(k)) : tx(k), icon: ICON[k] || ICON[s.type] || 'layers', to: '#' + s.id };
    };
    const login = m.login;
    const so = m.social || {};
    const one = (k) => {
      if (k === 'chats') return so.chat ? { label: tx('chats'), icon: 'message', to: 'sx:chats' } : null;
      if (k === 'feed') return so.feed ? { label: tx('feed'), icon: 'layers', to: 'sx:feed' } : null;
      if (k === 'snotifs') return so.notifs ? { label: tx('snotifs'), icon: 'bell', to: 'sx:notifs' } : null;
      if (k === 'sprofile') return so.chat || so.feed ? { label: tx('sprofile'), icon: 'user', to: 'sx:me' } : null;
      if (k === 'notices') return m.notices ? { label: tx('notices'), icon: 'bell', to: 'notices' } : null;
      if (k === 'auth') return login ? { label: tx(m.loginMode === 'staff' ? 'staff' : 'auth'), icon: m.loginMode === 'staff' ? 'lock' : 'user', to: 'auth' } : null;
      if (k === 'wa') return m.whatsapp ? { label: tx('wa'), icon: 'whatsapp', to: 'wa' } : null;
      if (k === 'call') return m.phone || m.whatsapp ? { label: tx('call'), icon: 'phone', to: 'call' } : null;
      if (k === 'map') return m.address ? { label: tx('map'), icon: 'map-pin', to: 'map' } : null;
      if (k === 'insta') return m.instagram ? { label: tx('insta'), icon: 'instagram', to: 'insta' } : null;
      if (k === 'share') return { label: tx('share'), icon: 'share', to: 'share' };
      if (k === 'install') return { label: tx('install'), icon: 'download', to: 'install' };
      if (['booking', 'order', 'shop', 'quote', 'form', 'calc'].includes(k)) {
        const s = sec(k);
        return s ? sysTile(s) : null;
      }
      if (['gallery', 'catalog', 'services', 'team', 'faq'].includes(k)) {
        const s = sec(k) || (k === 'gallery' && sec('gallery3d'));
        return s ? { label: s.data.nav && s.data.nav.length <= 14 ? s.data.nav : tx(k), icon: ICON[k], to: '#' + s.id } : null;
      }
      return null;
    };
    if (so.chat || so.feed) ['chats', 'feed', 'snotifs'].forEach((k) => push(one(k)));
    (prefer || []).forEach((k) => push(one(k)));
    if (so.chat || so.feed) push(one('sprofile'));
    site.sections.filter((s) => !s.hidden && F.sys.TYPES.includes(s.type)).forEach((s) => push(sysTile(s)));
    // área só da equipe: não vira atalho para o cliente (fica no rodapé), a não ser no painel da equipe
    ['notices', m.loginMode === 'staff' || so.chat || so.feed ? '' : 'auth', 'wa', 'map', 'call', 'insta'].forEach((k) => k && push(one(k)));
    if (out.length < 6) ['catalog', 'services', 'gallery', 'team', 'faq'].forEach((k) => push(one(k)));
    if (out.length < 8) push(one('share'));
    return out;
  }
  function buildHome(site, prefer, top) {
    const L = li(site);
    const m = site.meta;
    const hero = site.sections.find((s) => s.type === 'hero');
    const d = top
      ? { label: [m.nicheLabel, m.city].filter(Boolean).join(' · '), title: m.name, subtitle: (hero && hero.data.subtitle) || TX.title[L], tiles: tilesFor(site, prefer), nav: '' }
      : { label: TX.hello[L], title: TX.title[L], subtitle: '', tiles: tilesFor(site, prefer), nav: '' };
    return { id: u.uid('s'), type: 'apphome', variant: top ? 'top' : 'grid', hidden: false, data: d };
  }

  /* ---------------- juntar tudo no site gerado ---------------- */
  // P = { parts:{site,app,sys,db}, app, sys, db, login, staff, autoIds, keepKinds }
  function apply(site, P) {
    const parts = P.parts || { site: true, app: false, sys: true, db: false };
    const A = P.app || parseApp('');
    const S = P.sys || { kinds: [], cfg: {} };
    const D = P.db || { tables: [], notify: false };
    const m = site.meta;
    const isSys = (s) => F.sys.TYPES.includes(s.type);
    const kindOf = (s) => F.sys.kindOf(s);
    const appNeeds = parts.app ? A.sys : [];
    const want = S.kinds.concat(appNeeds).filter((k, i, a) => a.indexOf(k) === i);
    const auto = P.autoIds || [];
    // 1) sistemas: desligado = só o que o app precisa; com prompt = só o que foi pedido (e o que o prompt do site pediu)
    if (!parts.sys) site.sections = site.sections.filter((s) => !isSys(s) || want.includes(kindOf(s)));
    else if (S.kinds.length) site.sections = site.sections.filter((s) => !isSys(s) || !auto.includes(s.id) || want.includes(kindOf(s)) || (P.keepKinds || []).includes(kindOf(s)));
    want.forEach((k) => {
      if (!site.sections.some((s) => isSys(s) && kindOf(s) === k)) F.sys.addTo(site, k);
    });
    if (parts.sys && !site.sections.some(isSys)) {
      const sug = (F.sys.suggest(m.archetype) || []).filter((k) => k !== 'chat')[0];
      if (sug) F.sys.addTo(site, sug);
    }
    if (S.cfg) {
      // perguntas do formulário: vão para o formulário que o prompt citou (ou um formulário personalizado)
      const forms = S.kinds.filter((k) => /^form-/.test(k));
      const cfg = Object.assign({}, S.cfg);
      if (cfg.fields && forms.length) cfg.fieldsFor = forms[0].slice(5);
      else if (cfg.fields && !site.sections.some((s) => s.type === 'form')) F.sys.addTo(site, 'form-livre');
      configure(site, cfg);
    }
    // 2) banco de dados: cadastros e aviso por e-mail
    m.tables = (D.tables || []).slice(0, 12);
    m.notify = !!D.notify;
    // 3) aplicativo: login, quem cria conta, avisos e nome
    const login = parts.app ? (P.login != null ? P.login : A.login) : false;
    m.app = !!parts.app;
    m.appStyle = !!parts.app;
    m.login = !!login || m.tables.length > 0 || !!D.login;
    m.loginMode = (login && (P.staff || A.staff)) || (!login && m.login) || D.staff ? 'staff' : 'all';
    m.notices = !!(parts.app && (A.notices || login)) || (m.login && m.loginMode === 'staff' && parts.app);
    m.social = parts.app && A.social ? Object.assign({}, A.social, P.social || {}) : null;
    if (m.social) {
      m.login = true;
      if (!(P.staff || A.staff)) m.loginMode = 'all';
      if (m.loginMode === 'staff') m.social.chatModo = 'interno';
      // o mural já dá as novidades: os avisos só entram se o prompt pedir
      if (!A.notices) m.notices = false;
    }
    // avisos precisam de alguém para publicar: a administração entra pela área da equipe
    if (m.notices && !m.login) Object.assign(m, { login: true, loginMode: 'staff' });
    if (A.name) m.appName = A.name.slice(0, 30);
    if (P.roleCliente) m.roleCliente = P.roleCliente;
    // 4) só app / só sistema / só banco: uma página enxuta, sem a parte "site"
    const lean = !parts.site;
    if (lean) {
      const keep = ['nav', 'hero', 'contact', 'footer'];
      site.sections = site.sections.filter((s) => keep.includes(s.type) || isSys(s));
      const hero = site.sections.find((s) => s.type === 'hero');
      if (hero) hero.hidden = true;
      Object.assign(site.effects, { preloader: false, cursor: false });
      if (site.backdrop) site.backdrop.on = false;
      // banco sozinho: vira o painel da equipe (instala no celular, com login)
      if (!parts.app && !parts.sys) {
        m.app = true;
        m.login = true;
        m.loginMode = 'staff';
      }
    }
    // 5) tela inicial com atalhos: no app (celular) e nas páginas enxutas (em todas as telas)
    site.sections = site.sections.filter((s) => s.type !== 'apphome');
    if (m.app || lean) {
      const staffApp = m.login && m.loginMode === 'staff' && ((!parts.app && !parts.sys) || A.staff);
      const prefer = (staffApp ? ['auth'] : []).concat((A.tiles || []).filter((k) => k !== 'auth' || m.loginMode !== 'staff' || staffApp));
      const home = buildHome(site, prefer, lean);
      if (!lean) home.only = 'm';
      const at = site.sections.findIndex((s) => s.type === 'hero');
      site.sections.splice(at < 0 ? 1 : at + 1, 0, home);
    }
    m.parts = Object.assign({}, parts);
    return site;
  }

  /* ---------------- desenho da tela inicial no site ---------------- */
  function register() {
    const X = F.rx;
    if (!X || X.R.apphome) return;
    const { R, T, I, esc } = X;
    R.apphome = (s, site, c) => {
      const d = s.data;
      const m = site.meta;
      const wa = X.waLink(m);
      const tel = String(m.phone || m.whatsapp || '').replace(/[^\d+]/g, '');
      const anchorOf = (to) => {
        const sid = to.slice(1);
        const t = site.sections.find((x) => x.id === sid);
        return t ? '#' + (t._anchor || t.type) : to;
      };
      const tile = (t) => {
        const lab = `<span class="ah-i">${I(t.icon || 'layers')}</span><span class="ah-l">${esc(t.label || '')}</span>`;
        const to = String(t.to || '');
        if (to === 'auth') return m.login ? `<button type="button" class="ah-t" data-auth-open>${lab}</button>` : '';
        if (to === 'notices') return `<button type="button" class="ah-t" data-av-open>${lab}<i class="ah-b" data-av-badge hidden></i></button>`;
        if (/^sx:/.test(to)) return `<button type="button" class="ah-t" data-sx="${esc(to.slice(3))}">${lab}${to === 'sx:chats' || to === 'sx:notifs' ? `<i class="ah-b sx-bd" data-sx-badge="${esc(to.slice(3))}" hidden></i>` : ''}</button>`;
        if (to === 'share') return `<button type="button" class="ah-t" data-app-share>${lab}</button>`;
        if (to === 'install') return c.pwa ? `<button type="button" class="ah-t" data-install>${lab}</button>` : '';
        if (to === 'wa') return wa ? `<a class="ah-t" href="${esc(wa)}" target="_blank" rel="noopener">${lab}</a>` : '';
        if (to === 'call') return tel ? `<a class="ah-t" href="tel:${esc(tel)}">${lab}</a>` : '';
        if (to === 'map') return m.address ? `<a class="ah-t" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m.address)}" target="_blank" rel="noopener">${lab}</a>` : '';
        if (to === 'insta') return m.instagram ? `<a class="ah-t" href="https://instagram.com/${esc(m.instagram)}" target="_blank" rel="noopener">${lab}</a>` : '';
        if (/^#/.test(to)) return `<a class="ah-t" href="${esc(anchorOf(to))}">${lab}</a>`;
        if (/^https?:\/\//.test(to)) return `<a class="ah-t" href="${esc(to)}" target="_blank" rel="noopener">${lab}</a>`;
        return '';
      };
      const tl = (d.tiles || []).map(tile).filter(Boolean);
      const tiles = tl.join('');
      const top = s.variant === 'top';
      return `<section class="sec ah${top ? ' ah-top' : ''}" id="${c.id}" data-sid="${s.id}"><div class="wrap"><div class="ah-head">${T(c, 'label', d.label || '', 'div', 'label', ' data-r')}${T(c, 'title', d.title || '', top ? 'h1' : 'h2', top ? 'h1 ah-h' : 'h2', '')}${d.subtitle ? T(c, 'subtitle', d.subtitle, 'p', 'lead', ' data-r') : ''}</div><div class="ah-g" data-n="${tl.length}" data-r="scale">${tiles}</div></div></section>`;
    };
  }
  register();

  const CSS = `
.ah .ah-head{display:grid;gap:12px;margin-bottom:26px}
.sec.ah{padding-bottom:clamp(36px,6vw,84px)}
.ah-top{padding-top:calc(var(--nav-h,76px) + clamp(28px,6vw,64px))}
.ah-top .ah-h{font-size:clamp(40px,8vw,88px);line-height:.98}
.ah-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.ah-t{position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:18px;min-height:118px;padding:18px;border-radius:calc(var(--r) + 6px);border:1px solid var(--border);background:var(--surface);color:var(--text);text-decoration:none;font:inherit;text-align:left;cursor:pointer;transition:transform .25s var(--ease,ease),border-color .25s,background .25s;-webkit-tap-highlight-color:transparent}
.ah-t:hover{transform:translateY(-3px);border-color:color-mix(in srgb,var(--primary) 55%,var(--border))}
.ah-t:active{transform:scale(.97)}
.ah-i{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:color-mix(in srgb,var(--primary) 14%,transparent);color:var(--primary)}
.ah-i svg{width:23px;height:23px}
.ah-l{font-weight:650;font-size:15.5px;line-height:1.25}
.ah-b{position:absolute;top:14px;right:14px;min-width:22px;height:22px;padding:0 6px;border-radius:999px;background:#e5484d;color:#fff;font:700 12px/22px system-ui,sans-serif;text-align:center;font-style:normal}
@media (max-width:640px){.ah-g{grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.ah-g[data-n="1"],.ah-g[data-n="2"],.ah-g[data-n="4"]{grid-template-columns:repeat(2,minmax(0,1fr))}.ah-g[data-n="1"] .ah-t{grid-column:1/-1}.ah-t{min-height:104px;padding:14px 12px;gap:12px;align-items:center;text-align:center}.ah-i{width:44px;height:44px}.ah-l{font-size:13.5px}.ah-top .ah-h{font-size:clamp(36px,11vw,56px)}}
@media (max-width:360px){.ah-g{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;
  if (F.sys && !F.sys.CSS.includes('.ah-g')) F.sys.CSS += CSS;

  // rótulos no editor
  if (F.gen && F.gen.SECTIONS) F.gen.SECTIONS.apphome = { name: 'Tela inicial do app (atalhos)', icon: 'smartphone' };
  if (F.sys) {
    Object.assign(F.sys.LBL, { tiles: 'Atalhos', to: 'Abre o quê (#seção, wa, call, map, insta, notices, auth, share, install ou um link)' });
    Object.assign(F.sys.ITEM, { tiles: 'Atalho' });
  }

  // exemplos para cada caixa (de acordo com o tipo de negócio)
  const EX = {
    education: {
      app: 'App para os pais: acompanhar a pré-matrícula, receber os avisos da escola, agendar visita e falar com a secretaria no WhatsApp. Com login para os responsáveis.',
      sys: 'Pré-matrícula com nome do aluno, data de nascimento, série (Infantil, Fundamental I, Fundamental II, Médio), turno (Manhã, Tarde) e telefone do responsável. Agendamento de visitas de segunda a sexta das 8h às 17h, a cada 30 minutos.',
      db: 'Guardar as matrículas e as visitas. Cadastro de alunos (nome, série, turno, responsável, telefone) e de professores (nome, disciplina, e-mail). Avisar no meu e-mail quando chegar matrícula.',
    },
    food: {
      app: 'App para os clientes fazerem pedido, reservarem mesa, verem o cardápio e receberem as promoções. Sem login.',
      sys: 'Pedidos com entrega e retirada, taxa de entrega R$ 6, pedido mínimo R$ 25, pagamento: Pix, cartão e dinheiro. Reserva de mesa de terça a domingo das 18h às 23h, até 10 pessoas.',
      db: 'Guardar os pedidos e as reservas. Cadastro de clientes (nome, telefone, endereço, observações). Avisar no meu e-mail a cada pedido novo.',
    },
    generic: {
      app: 'App para os clientes agendarem, acompanharem os pedidos, receberem avisos e falarem no WhatsApp. Com login.',
      sys: 'Agendamento de segunda a sábado das 9h às 19h, a cada 30 minutos. Serviços: consulta (R$ 120), retorno, avaliação. Pedido de orçamento.',
      db: 'Guardar os agendamentos e os orçamentos. Cadastro de clientes (nome, telefone, e-mail, data de nascimento, observações). Avisar no meu e-mail quando chegar algo novo.',
    },
  };
  function example(part, niche) {
    const det = F.niches.detect(niche || '');
    const k = det.archetype === 'education' ? 'education' : ['food', 'cafe', 'bar'].includes(det.archetype) ? 'food' : 'generic';
    return EX[k][part] || '';
  }

  // o que é cada criação: o app manda; sem app, o site; sem site, o sistema; senão, o banco de dados
  const KINDS = {
    site: { label: 'Site', many: 'Sites', icon: 'globe', color: '#3b82f6' },
    app: { label: 'App', many: 'Apps', icon: 'smartphone', color: '#22c55e' },
    sys: { label: 'Sistema', many: 'Sistemas', icon: 'calendar', color: '#f59e0b' },
    db: { label: 'Banco de dados', many: 'Bancos de dados', icon: 'database', color: '#a855f7' },
  };
  function kindOfSite(site) {
    const m = (site && site.meta) || {};
    const P = m.parts;
    if (P) return P.app ? 'app' : P.site ? 'site' : P.sys ? 'sys' : 'db';
    return m.app && m.appStyle ? 'app' : 'site';
  }
  // o que vai junto ("site + sistema + banco")
  function partsOf(site) {
    const m = (site && site.meta) || {};
    const P = m.parts || { site: true, app: !!(m.app && m.appStyle), sys: (site.sections || []).some((s) => F.sys.TYPES.includes(s.type)), db: !!site.db };
    return ['site', 'app', 'sys', 'db'].filter((k) => P[k]);
  }

  /* ---------------- modelo pronto por tipo de negócio ----------------
     Quando o prompt do app, do sistema ou do banco de dados está em branco, o Forja escreve sozinho o que ele costuma ter
     naquele tipo de negócio (usa as mesmas palavras que os prompts entendem). Assim "escola" já sai com avisos, matrícula,
     visita e WhatsApp — sem a pessoa precisar descrever. */
  const D_APP = {
    education: 'App da escola para os pais e alunos: receber os avisos da escola, fazer a pré-matrícula, agendar uma visita, falar com a secretaria no WhatsApp, ver como chegar e o Instagram.',
    food: 'App para fazer pedido, ver o cardápio, reservar mesa, receber as promoções e avisos, falar no WhatsApp, ver como chegar e o Instagram.',
    cafe: 'App para ver o cardápio, reservar mesa, receber as promoções e avisos, falar no WhatsApp, ver como chegar e o Instagram.',
    bar: 'App para ver o cardápio, reservar mesa, receber as promoções e os avisos dos eventos, falar no WhatsApp, ver como chegar e o Instagram.',
    hospitality: 'App para reservar a estadia, ver as fotos e os serviços, receber avisos e promoções, falar no WhatsApp, ver como chegar e as perguntas frequentes.',
    health: 'App para agendar consulta, ver os serviços e especialidades, receber avisos, falar no WhatsApp, ligar, ver como chegar e as perguntas frequentes.',
    beauty: 'App para agendar horário, ver os serviços e a tabela de preços, receber as promoções e avisos, falar no WhatsApp, ver como chegar e o Instagram.',
    barber: 'App para agendar horário, ver os serviços e a tabela de preços, receber as promoções e avisos, falar no WhatsApp, ver como chegar e o Instagram.',
    wellness: 'App para agendar sessão, ver os serviços e a tabela de preços, receber as promoções e avisos, falar no WhatsApp, ver como chegar e o Instagram.',
    fitness: 'App para agendar aula experimental, ver os planos e a tabela de preços, receber os avisos da academia, falar no WhatsApp, ver como chegar e o Instagram.',
    realestate: 'App para ver os imóveis, agendar visita, receber as novidades e avisos, falar com o corretor no WhatsApp, ver como chegar e compartilhar.',
    construction: 'App para pedir orçamento, ver os serviços e as fotos das obras, receber avisos, falar no WhatsApp, ligar e ver como chegar.',
    homeservices: 'App para pedir orçamento, agendar o serviço, ver os serviços, receber avisos, falar no WhatsApp e ligar.',
    professional: 'App para agendar uma conversa, pedir orçamento, ver os serviços, receber avisos, falar no WhatsApp, ligar e ver como chegar.',
    tech: 'App para pedir orçamento, ver os serviços, receber avisos, falar no WhatsApp, ligar e compartilhar.',
    auto: 'App para agendar o serviço, pedir orçamento, ver os serviços, receber avisos, falar no WhatsApp, ligar e ver como chegar.',
    pets: 'App para agendar banho e tosa ou consulta, ver os serviços, receber avisos e promoções, falar no WhatsApp, ver como chegar e o Instagram.',
    retail: 'App com a loja e os produtos, fazer pedido, receber as promoções e avisos, falar no WhatsApp, ver como chegar e o Instagram.',
    fashion: 'App com a loja e os produtos, fazer pedido, receber as promoções e avisos, falar no WhatsApp e o Instagram.',
    product: 'App com a loja e os produtos, fazer pedido, receber as promoções e avisos, falar no WhatsApp e o Instagram.',
    events: 'App para agendar, ver as fotos, receber avisos e novidades, falar no WhatsApp, o Instagram e compartilhar.',
    music: 'App para agendar, receber os avisos e as novidades, falar no WhatsApp, o Instagram e compartilhar.',
    creative: 'App para pedir orçamento, ver os trabalhos, receber avisos, falar no WhatsApp, o Instagram e compartilhar.',
    travel: 'App para pedir orçamento, reservar, receber as promoções e avisos, falar no WhatsApp, as perguntas frequentes e compartilhar.',
    community: 'App para receber os avisos e a agenda de eventos, falar no WhatsApp, ver como chegar, o Instagram e compartilhar.',
    gaming: 'App para reservar, ver os campeonatos e eventos, receber avisos, falar no WhatsApp, o Instagram e compartilhar.',
    generic: 'App para ver os serviços, pedir orçamento, receber avisos, falar no WhatsApp, ligar, ver como chegar, o Instagram e compartilhar.',
  };
  const D_SYS = {
    education: 'Sistema da escola: pré-matrícula online, agendamento de visitas e atendimento automático, com tudo guardado para a equipe acompanhar.',
    food: 'Sistema com pedidos online e reserva de mesas, com tudo guardado para a equipe acompanhar.',
    cafe: 'Sistema com reserva de mesas e pedidos, com tudo guardado para a equipe acompanhar.',
    bar: 'Sistema com reserva de mesas e pedidos, com tudo guardado para a equipe acompanhar.',
    hospitality: 'Sistema com reserva de quartos e atendimento automático, com tudo guardado para a equipe acompanhar.',
    health: 'Sistema com agendamento de consultas e atendimento automático, com tudo guardado para a equipe acompanhar.',
    beauty: 'Sistema com agendamento de horários, com tudo guardado para a equipe acompanhar.',
    barber: 'Sistema com agendamento de horários, com tudo guardado para a equipe acompanhar.',
    wellness: 'Sistema com agendamento de sessões, com tudo guardado para a equipe acompanhar.',
    fitness: 'Sistema com agendamento de aula experimental e pesquisa de satisfação, com tudo guardado para a equipe acompanhar.',
    realestate: 'Sistema com agendamento de visitas e atendimento automático, com tudo guardado para a equipe acompanhar.',
    pets: 'Sistema com agendamento de banho e tosa e consultas, com tudo guardado para a equipe acompanhar.',
    auto: 'Sistema com agendamento de serviços e pedidos de orçamento, com tudo guardado para a equipe acompanhar.',
    retail: 'Sistema com loja e pedidos, com tudo guardado para a equipe acompanhar.',
    fashion: 'Sistema com loja e pedidos, com tudo guardado para a equipe acompanhar.',
    product: 'Sistema com loja e pedidos, com tudo guardado para a equipe acompanhar.',
    community: 'Sistema com formulário de inscrição e atendimento automático, com tudo guardado para a equipe acompanhar.',
    gaming: 'Sistema com formulário de inscrição, com tudo guardado para a equipe acompanhar.',
    generic: 'Sistema com pedidos de orçamento e atendimento automático, com tudo guardado para a equipe acompanhar.',
  };
  const D_DB = {
    education: 'Cadastro de alunos, professores e turmas.',
    health: 'Cadastro de pacientes.',
    beauty: 'Cadastro de clientes.',
    barber: 'Cadastro de clientes.',
    wellness: 'Cadastro de clientes.',
    fitness: 'Cadastro de sócios.',
    food: 'Cadastro de clientes e de produtos.',
    cafe: 'Cadastro de clientes e de produtos.',
    bar: 'Cadastro de clientes e de produtos.',
    retail: 'Cadastro de clientes, produtos e estoque.',
    fashion: 'Cadastro de clientes, produtos e estoque.',
    product: 'Cadastro de clientes, produtos e estoque.',
    realestate: 'Cadastro de imóveis e de clientes.',
    construction: 'Cadastro de clientes e de contratos.',
    professional: 'Cadastro de clientes, contratos e tarefas.',
    auto: 'Cadastro de veículos e de clientes.',
    pets: 'Cadastro de pets e de clientes.',
    events: 'Cadastro de eventos e de clientes.',
    community: 'Cadastro de sócios, eventos, doações e voluntários.',
    generic: 'Cadastro de clientes.',
  };
  // o texto que o Forja usa quando o prompt da parte (app, sys ou db) está em branco
  function defaults(archetype) {
    const a = archetype || 'generic';
    return { app: D_APP[a] || D_APP.generic, sys: D_SYS[a] || D_SYS.generic, db: D_DB[a] || D_DB.generic };
  }

  F.parts = { defaults, KINDS, kindOfSite, partsOf, parseApp, parseSys, parseDb, apply, buildHome, tilesFor, configure, fieldOf, splitList, sysKinds, example, register };
})();
