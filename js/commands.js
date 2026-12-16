/* Forja — comandos de texto SEM IA.
   Entende frases em português como:
   "Site avançado para barbearia Navalha de Ouro em São Paulo, estilo escuro, cor dourada,
    WhatsApp (11) 99999-8888, com planos e galeria"
   e, no editor: "mude a cor para verde e adicione uma seção de planos". */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;
  const N = (s) => u.norm(s);

  // ---------- vocabulário ----------
  const COLOR_BASE = {
    verde: '#1f9d63', 'verde escuro': '#14532d', 'verde claro': '#4ade80', 'verde limao': '#a3e635', 'verde agua': '#5eead4', 'verde musgo': '#4d5d2a', esmeralda: '#10b981', menta: '#5eead4', oliva: '#6b7c2f',
    azul: '#2563eb', 'azul marinho': '#1e3a8a', 'azul escuro': '#1e3a8a', 'azul claro': '#38bdf8', 'azul royal': '#2747d8', 'azul bebe': '#93c5fd', turquesa: '#14b8a6', ciano: '#06b6d4', petroleo: '#0f4c5c', safira: '#1d4ed8',
    vermelho: '#dc2626', vinho: '#7f1d1d', bordo: '#7f1d1d', coral: '#fb7185', salmao: '#fa8072',
    rosa: '#ec4899', 'rosa claro': '#f9a8d4', 'rosa choque': '#ff1f8f', pink: '#ec4899', magenta: '#d946ef',
    roxo: '#7c3aed', lilas: '#a78bfa', violeta: '#8b5cf6', lavanda: '#c4b5fd',
    laranja: '#f97316', amarelo: '#facc15', mostarda: '#d4a017', dourado: '#c9a227', ouro: '#c9a227', prata: '#c0c0c0', bronze: '#b0703c', cobre: '#b87333',
    bege: '#d6c3a5', nude: '#e8c9b0', creme: '#f5efe1', 'off white': '#f4f1ea', marrom: '#7c4a2d', chocolate: '#5b3a29', terracota: '#c8693e', caramelo: '#c47f3b',
    cinza: '#6b7280', 'cinza claro': '#d1d5db', 'cinza escuro': '#374151', grafite: '#374151', preto: '#0a0a0a', branco: '#ffffff',
  };
  // gera plurais e femininos: verdes, azuis, vermelha, douradas...
  const COLORS = {};
  Object.entries(COLOR_BASE).forEach(([k, v]) => {
    const forms = new Set([k]);
    const parts = k.split(' ');
    const w = parts[0];
    const rest = parts.slice(1).join(' ');
    const alt = [w + 's'];
    if (w.endsWith('o')) alt.push(w.slice(0, -1) + 'a', w.slice(0, -1) + 'as', w.slice(0, -1) + 'os');
    if (w.endsWith('l')) alt.push(w.slice(0, -1) + 'is');
    if (w.endsWith('m')) alt.push(w.slice(0, -1) + 'ns');
    alt.forEach((a) => forms.add(rest ? a + ' ' + rest : a));
    forms.forEach((f) => (COLORS[f] = v));
  });
  const COLOR_KEYS = Object.keys(COLORS).sort((a, b) => b.length - a.length);

  const SECTION_WORDS = [
    ['sistema de agendamento', 'sys-agenda'], ['agendamento online', 'sys-agenda'], ['agendamentos', 'sys-agenda'], ['agendamento', 'sys-agenda'], ['agenda online', 'sys-agenda'], ['marcar horario', 'sys-agenda'], ['horarios livres', 'sys-agenda'],
    ['reserva de mesa', 'sys-mesa'], ['reservas de mesa', 'sys-mesa'], ['reservar mesa', 'sys-mesa'],
    ['reserva de quarto', 'sys-estadia'], ['reserva de estadia', 'sys-estadia'], ['reserva de hospedagem', 'sys-estadia'], ['reservas de hotel', 'sys-estadia'], ['check-in', 'sys-estadia'],
    ['sistema de reservas', 'sys-reserva'], ['reservas', 'sys-reserva'], ['reserva', 'sys-reserva'],
    ['pedidos online', 'sys-order'], ['pedido online', 'sys-order'], ['carrinho', 'sys-order'], ['loja online', 'sys-order'], ['delivery', 'sys-order'], ['sistema de pedidos', 'sys-order'],
    ['pedido de orcamento', 'sys-quote'], ['orcamentos', 'sys-quote'], ['orcamento', 'sys-quote'],
    ['loja com sacola', 'sys-shop'], ['sacola', 'sys-shop'], ['vitrine de produtos', 'sys-shop'],
    ['calculadora', 'sys-calc'], ['simulador de preco', 'sys-calc'],
    ['atendimento automatico', 'sys-chat'], ['chat automatico', 'sys-chat'], ['chatbot', 'sys-chat'],
    ['inscricao', 'sys-form-inscricao'], ['inscricoes', 'sys-form-inscricao'], ['renovacao de matricula', 'sys-form-renovacao'], ['renovacao', 'sys-form-renovacao'], ['transferencia escolar', 'sys-form-transferencia'], ['transferencia', 'sys-form-transferencia'], ['matricula', 'sys-form-matricula'], ['matriculas', 'sys-form-matricula'], ['pre-matricula', 'sys-form-matricula'], ['pre matricula', 'sys-form-matricula'],
    ['lista vip', 'sys-form-vip'], ['pesquisa de satisfacao', 'sys-form-pesquisa'], ['trabalhe conosco', 'sys-form-vagas'], ['formulario personalizado', 'sys-form-livre'],
    ['galeria 3d', 'gallery3d'], ['galeria curva', 'gallery3d'], ['carrossel 3d', 'gallery3d'], ['carrossel', 'gallery3d'],
    ['tabela de precos', 'catalog'], ['tabela de preco', 'catalog'], ['cardapio', 'catalog'], ['catalogo', 'catalog'], ['agenda de shows', 'catalog'], ['lista de precos', 'catalog'], ['precos', 'catalog'], ['preco', 'catalog'], ['servicos e precos', 'catalog'],
    ['planos', 'pricing'], ['plano', 'pricing'], ['assinatura', 'pricing'], ['pacotes', 'pricing'], ['valores', 'pricing'], ['mensalidade', 'pricing'], ['mensalidades', 'pricing'],
    ['secao de video', 'video'], ['video com play', 'video'], ['video mp4', 'video'], ['um video', 'video'], ['videos', 'video'],
    ['galeria', 'gallery'], ['fotos', 'gallery'], ['portfolio', 'gallery'], ['trabalhos', 'gallery'],
    ['depoimentos', 'testimonials'], ['depoimento', 'testimonials'], ['avaliacoes', 'testimonials'], ['avaliacao', 'testimonials'], ['clientes falam', 'testimonials'],
    ['perguntas frequentes', 'faq'], ['perguntas', 'faq'], ['duvidas', 'faq'], ['faq', 'faq'],
    ['equipe', 'team'], ['time', 'team'], ['profissionais', 'team'],
    ['passo a passo', 'process'], ['como funciona', 'process'], ['etapas', 'process'], ['processo', 'process'],
    ['estatisticas', 'stats'], ['numeros', 'stats'],
    ['escolha seu andar', 'selector'], ['seletor', 'selector'], ['interativo', 'selector'],
    ['produto', 'product'], ['aneis', 'product'], ['hud', 'product'],
    ['paginas cinematograficas', 'pages'], ['paginas', 'pages'],
    ['video controlado pelo scroll', 'scrub'], ['video controlado', 'scrub'], ['video no scroll', 'scrub'], ['scrub', 'scrub'],
    ['manifesto', 'manifesto'], ['texto que acende', 'manifesto'],
    ['scroll telling', 'pages'], ['scrollytelling', 'pages'], ['storytelling', 'pages'], ['historia', 'story'], ['scroll cinematografico', 'story'], ['cenas', 'story'], ['experiencia', 'story'],
    ['texto gigante', 'marquee'], ['letreiro', 'marquee'], ['faixa', 'marquee'], ['marquee', 'marquee'],
    ['chamada final', 'cta'], ['chamada', 'cta'], ['cta', 'cta'],
    ['servicos', 'services'], ['servico', 'services'], ['recursos', 'services'], ['beneficios', 'services'],
    ['quem somos', 'about'], ['sobre', 'about'],
    ['contato', 'contact'], ['formulario', 'contact'],
    ['capa', 'hero'], ['topo', 'hero'], ['banner', 'hero'], ['hero', 'hero'],
    ['rodape', 'footer'], ['menu', 'nav'],
  ];
  const EFFECT_WORDS = [
    ['cursor', 'cursor'], ['fibras', 'particles'], ['fibra', 'particles'], ['particulas', 'particles'], ['fios de luz', 'particles'], ['luzes', 'particles'],
    ['tela de abertura', 'preloader'], ['tela de carregamento', 'preloader'], ['preloader', 'preloader'], ['abertura', 'preloader'],
    ['parallax', 'parallax'], ['zoom', 'heroZoom'], ['numeros animados', 'counters'], ['contadores', 'counters'], ['contador', 'counters'],
    ['textura', 'grain'], ['granulado', 'grain'], ['efeito de filme', 'grain'],
    ['cores por secao', 'colorShift'], ['cor que muda', 'colorShift'], ['mudanca de cor', 'colorShift'],
    ['botoes magneticos', 'magnetic'], ['magnetico', 'magnetic'], ['cartoes 3d', 'tilt'], ['efeito 3d', 'tilt'], ['tilt', 'tilt'],
    ['whatsapp flutuante', 'whatsappFloat'], ['botao flutuante', 'whatsappFloat'], ['botao do whatsapp', 'whatsappFloat'],
    ['palavra a palavra', 'splitText'], ['letra a letra', 'splitText'], ['titulos animados', 'splitText'],
    ['animacoes', 'reveal'], ['animacao', 'reveal'], ['efeitos', '*'],
  ];
  const STYLE_WORDS = [
    ['cinematografico', 'cinematico'], ['cinematico', 'cinematico'], ['noturno', 'cinematico'],
    ['luxuoso', 'luxo'], ['luxuosa', 'luxo'], ['luxo', 'luxo'], ['elegante', 'luxo'], ['sofisticado', 'luxo'], ['sofisticada', 'luxo'], ['premium', 'luxo'],
    ['minimalista', 'minimal'], ['minimal', 'minimal'], ['clean', 'minimal'],
    ['editorial', 'editorial'], ['industrial', 'editorial'], ['concreto', 'editorial'],
    ['futurista', 'tech'], ['tecnologico', 'tech'], ['tecnologica', 'tech'], ['tech', 'tech'], ['neon', 'tech'],
    ['vibrante', 'vibrante'], ['colorido', 'vibrante'], ['colorida', 'vibrante'], ['pop', 'vibrante'], ['chamativo', 'vibrante'],
    ['natural', 'organico'], ['organico', 'organico'], ['aconchegante', 'organico'], ['acolhedor', 'organico'], ['rustico', 'organico'],
    ['corporativo', 'corporativo'], ['profissional', 'corporativo'], ['serio', 'corporativo'], ['confiavel', 'corporativo'],
    ['artistico', 'artistico'], ['artistica', 'artistico'], ['galeria de arte', 'artistico'],
  ];
  const LEVEL_WORDS = [
    ['personalizado', 'personalizado'], ['personalizada', 'personalizado'],
    ['intermediario', 'intermediario'], ['completo', 'intermediario'], ['medio', 'intermediario'],
    ['avancado', 'avancado'], ['agencia', 'avancado'], ['profissional de agencia', 'avancado'], ['top', 'avancado'], ['incrivel', 'avancado'],
    ['basico', 'basico'], ['simples', 'basico'], ['basica', 'basico'], ['simples e rapido', 'basico'],
    ['awwwards', 'personalizado'], ['awwards', 'personalizado'], ['awwads', 'personalizado'], ['awwwads', 'personalizado'], ['scroll telling', 'personalizado'], ['scrollytelling', 'personalizado'], ['storytelling', 'personalizado'], ['videos de fundo', 'personalizado'], ['video de fundo', 'personalizado'], ['cinematografico', 'personalizado'], ['cinematografica', 'personalizado'],
  ];
  const HERO_WORDS = [['dividida', 'split'], ['dividido', 'split'], ['centralizada', 'centered'], ['central', 'centered'], ['cinematografica', 'cinematic'], ['tela cheia', 'cinematic'], ['cheia', 'cinematic'], ['de produto', 'product'], ['produto', 'product']];

  const has = (t, w) => new RegExp('(^| )' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '( |$)').test(t);
  const findWord = (t, list) => {
    for (const [w, v] of list) if (has(t, w)) return v;
    return null;
  };
  // frases que pedem um sistema mesmo sem “com” na frente
  const STRONG_SYS = ['sistema de agendamento', 'agendamento online', 'agendamentos', 'agendamento', 'agenda online', 'marcar horario', 'reserva de mesa', 'reservas de mesa', 'reservar mesa', 'reserva de quarto', 'reserva de estadia', 'reserva de hospedagem', 'reservas de hotel', 'sistema de reservas', 'pedidos online', 'pedido online', 'sistema de pedidos', 'pedido de orcamento', 'lista vip', 'pesquisa de satisfacao', 'trabalhe conosco', 'formulario personalizado'];
  const findAll = (t, list) => {
    const out = [];
    for (const [w, v] of list) if (has(t, w) && !out.includes(v)) out.push(v);
    return out;
  };
  function findColor(raw, t) {
    const hex = String(raw).match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/i);
    if (hex) {
      let h = hex[0];
      if (h.length === 4) h = '#' + h.slice(1).split('').map((c) => c + c).join('');
      return { hex: h.toLowerCase(), name: h };
    }
    for (const k of COLOR_KEYS) {
      if (!has(t, k)) continue;
      // "loja de chocolate", "adega de vinho", "joalheria de ouro": é o produto, não a cor do site
      const ke = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const asProduct = new RegExp('(?:^|\\s)(?:de|do|da|dos|das|com|e)\\s+' + ke + '\\b').test(t) && !new RegExp('\\b(?:cor|cores|tom|tons|fundo|paleta|estilo|detalhes?|site)\\s+(?:\\w+\\s+){0,2}(?:de|do|da|dos|das|com|e)?\\s*' + ke + '\\b').test(t) && !new RegExp('\\b(?:cor|cores|tons?|fundo|paleta)\\b[^,.;]*\\b' + ke + '\\b').test(t);
      if (asProduct) continue;
      return { hex: COLORS[k], name: k };
    }
    return null;
  }
  const clean = (s) => String(s || '').trim().replace(/^["“'«]+|["”'»]+$/g, '').replace(/[.;]+$/, '').trim();
  function valueOf(raw) {
    const m = String(raw).match(/:\s*([\s\S]+)$/) || String(raw).match(/\s(?:para|pra|por)\s+([\s\S]+)$/i);
    return m ? clean(m[1]) : '';
  }

  // ---------- paletas a partir de uma cor ----------
  function tintTheme(theme, hex, target) {
    const C = theme.colors;
    if (target === 'bg') {
      C.bg = hex;
      const dark = u.isDark(hex);
      C.text = dark ? '#f4f4f5' : '#111215';
      C.surface = u.mix(hex, C.text, 0.06);
      C.border = u.mix(hex, C.text, 0.14);
      C.muted = u.mix(C.text, hex, 0.45);
      if (Math.abs(u.luminance(C.primary) - u.luminance(hex)) < 0.12) C.primary = dark ? '#ffffff' : '#111215';
      return;
    }
    if (target === 'text') {
      C.text = hex;
      C.muted = u.mix(hex, C.bg, 0.4);
      return;
    }
    if (target === 'accent') {
      C.accent = hex;
      return;
    }
    // principal: cor de destaque + leve tom no fundo e superfícies
    const dark = u.isDark(C.bg);
    C.primary = hex;
    C.accent = dark ? u.mix(hex, '#ffffff', 0.28) : u.mix(hex, '#000000', 0.18);
    C.bg = u.mix(C.bg, hex, dark ? 0.06 : 0.05);
    C.surface = u.mix(C.surface, hex, 0.08);
    C.border = u.mix(C.border, hex, 0.12);
  }
  function setMode(theme, dark) {
    const C = theme.colors;
    if (u.isDark(C.bg) === dark) return false;
    const p = C.primary;
    C.bg = dark ? u.mix('#0b0c10', p, 0.05) : u.mix('#f7f6f2', p, 0.04);
    C.text = dark ? '#f2f2f4' : '#121317';
    C.surface = u.mix(C.bg, C.text, 0.06);
    C.border = u.mix(C.bg, C.text, 0.14);
    C.muted = u.mix(C.text, C.bg, 0.45);
    if (Math.abs(u.luminance(C.primary) - u.luminance(C.bg)) < 0.15) C.primary = dark ? '#ffffff' : '#121317';
    return true;
  }

  // ---------- divisão em comandos ----------
  const VERB = /^(mude|muda|mudar|troque|troca|trocar|altere|altera|coloque|coloca|poe|ponha|bota|adicione|adiciona|acrescente|inclua|inclui|crie|cria|remova|remove|tire|tira|apague|apaga|exclua|exclui|delete|deleta|esconda|esconde|oculte|oculta|mostre|mostra|exiba|mova|move|suba|sobe|desca|desce|leve|passe|ative|ativa|ligue|liga|desative|desativa|desligue|desliga|deixe|deixa|use|usa|faca|aumente|diminua|escureca|clareie|desfaca|desfaz|desfazer|reescreva|gere|gera)\b/;
  const NOUN = /^(titulo|subtitulo|botao|slogan|frase|texto|nome|whatsapp|whats|zap|telefone|email|e mail|instagram|insta|endereco|cidade|fundo|cor|cores|estilo|fonte|nivel|capa|fotos|imagens|botoes|cantos|tema|modo)\b/;
  function splitCommands(raw) {
    const out = [];
    String(raw)
      .split(/\n|;/)
      .forEach((line) => {
        const parts = line.split(/(,\s*|\s+e\s+|\.\s+)/i);
        let cur = '';
        for (let i = 0; i < parts.length; i += 2) {
          const chunk = parts[i] || '';
          const nc = N(chunk);
          const noun = NOUN.test(nc) && (chunk.includes(':') || nc.split(' ').length >= 2) && !cur.includes(':');
          if (cur && (VERB.test(nc) || noun)) {
            out.push(cur);
            cur = chunk;
          } else cur = cur ? cur + (parts[i - 1] || ' ') + chunk : chunk;
        }
        if (cur.trim()) out.push(cur);
      });
    return out.map((s) => s.trim()).filter(Boolean);
  }

  // ---------- comandos de edição ----------
  const FIELD = { titulo: 'title', subtitulo: 'subtitle', frase: 'subtitle', slogan: 'subtitle', descricao: 'text', texto: 'text', botao: 'button', chamada: 'button' };
  const SEC_PT = Object.fromEntries(Object.entries(F.gen.SECTIONS).map(([k, v]) => [k, v.name]));
  Object.assign(SEC_PT, { 'sys-agenda': 'Agendamento de horários', 'sys-mesa': 'Reserva de mesa', 'sys-estadia': 'Reserva de estadia', 'sys-reserva': 'Sistema de reservas', 'sys-order': 'Pedidos online', 'sys-quote': 'Pedido de orçamento', 'sys-shop': 'Loja com sacola', 'sys-calc': 'Calculadora de preço', 'sys-chat': 'Atendimento automático', 'sys-form-matricula': 'Pré-matrícula escolar', 'sys-form-renovacao': 'Renovação de matrícula', 'sys-form-transferencia': 'Transferência escolar', 'sys-form-inscricao': 'Inscrição / matrícula', 'sys-form-vip': 'Lista VIP', 'sys-form-pesquisa': 'Pesquisa de satisfação', 'sys-form-vagas': 'Trabalhe conosco', 'sys-form-livre': 'Formulário personalizado' });
  const SYS_TYPE = { agenda: 'booking', mesa: 'booking', estadia: 'booking', reserva: 'booking', order: 'order', quote: 'quote', shop: 'shop', calc: 'calc', chat: 'chat', 'form-matricula': 'form', 'form-renovacao': 'form', 'form-transferencia': 'form', 'form-inscricao': 'form', 'form-vip': 'form', 'form-pesquisa': 'form', 'form-vagas': 'form', 'form-livre': 'form' };
  SEC_PT.nav = 'Menu';
  SEC_PT.footer = 'Rodapé';

  // ---------- comandos do app e do banco de dados ----------
  const APP_T = [
    [/\b(conversas?|chat|bate-?papo|mensagens? (?:diretas?|privadas?|entre)|direct)\b/, 'chat'],
    [/\bgrupos?\b/, 'groups'],
    [/\b(mural|feed|publicac\w*|postage\w*|linha do tempo)\b/, 'feed'],
    [/\bcurtid\w*/, 'likes'],
    [/\bcomentari\w*/, 'comments'],
    [/\bnotificac\w*/, 'notifs'],
    [/\bfotos? (?:nas? conversas?|no chat|no mural)\b/, 'photos'],
    [/\b(login|contas?|area do cliente|minha area|entrar com senha)\b/, 'login'],
    [/\b(avisos?|comunicados?)\b/, 'notices'],
    [/\b(barra (?:de baixo|de navegacao|inferior|de abas)|abas (?:de baixo|embaixo))\b/, 'tabs'],
    [/\b(tela inicial|atalhos)\b/, 'home'],
  ];
  const APP_N = { chat: 'Conversas', groups: 'Grupos', feed: 'Mural', likes: 'Curtidas', comments: 'Comentários', notifs: 'Notificações', photos: 'Fotos nas conversas e no mural', login: 'Login no app', notices: 'Avisos para todos', tabs: 'Barra de baixo do app', home: 'Tela inicial com atalhos', app: 'Aplicativo (instala no celular)', notify: 'Aviso no seu e-mail a cada pedido' };
  function appCmd(raw, t) {
    const off = /^(?:tir\w*|remov\w*|deslig\w*|desativ\w*|sem|apag\w*|exclu\w*|escond\w*|ocult\w*|desabilit\w*|nao quero)\b/.test(t);
    const on = /^(?:adicion\w*|acrescent\w*|coloc\w*|coloqu\w*|insir\w*|insira|avis\w*|notifiqu\w*|receb\w*|mand\w*|envi\w*|ponha|poe|bot\w*|lig\w*|ativ\w*|quero|inclu\w*|cri\w*|tenha|habilit\w*|mostr\w*|transform\w*|vir\w*|torn\w*|faz\w*|deix\w*)\b/.test(t);
    const ops = [];
    const v = !off;
    // só a equipe / clientes criam conta / quem cria grupos / quem publica
    if (/\b(?:so|somente|apenas) (?:a |para a )?equipe\b.*\b(?:login|conta|entra|acesso)|\blogin (?:so|somente|apenas) (?:da|para a) equipe\b|\buso interno\b/.test(t)) ops.push(['loginMode', 'staff']);
    else if (/\b(?:clientes|todos|qualquer um|qualquer pessoa) (?:podem |pode )?(?:criar|crie|cria|fazer) (?:a |uma )?conta/.test(t)) ops.push(['loginMode', 'all']);
    const gq = t.match(/\b(qualquer um|qualquer pessoa|todos|todo mundo|so a equipe|a equipe|so a administracao|so a direcao|so o dono)\b[^.]{0,20}\bcri\w* grupos?/);
    if (gq) ops.push(['gruposQuem', /equipe/.test(gq[1]) ? 'equipe' : /administracao|direcao|dono/.test(gq[1]) ? 'admin' : 'todos']);
    const pq = t.match(/\b(qualquer um|qualquer pessoa|todos|todo mundo|so a equipe|a equipe|so a administracao|so a direcao|so o dono)\b[^.]{0,20}\b(?:post|public)\w*/);
    if (pq) ops.push(['postarQuem', /equipe/.test(pq[1]) ? 'equipe' : /administracao|direcao|dono/.test(pq[1]) ? 'admin' : 'todos']);
    const cq = t.match(/\b(?:clientes?|alunos?|pais) (?:so |apenas )?(?:conversa|fala)\w* (?:so |apenas )?com a equipe|\btodos? conversa\w* com todos\b|\bchat (?:so|somente) (?:da|entre a) equipe\b/);
    if (cq) ops.push(['chatModo', /todos? conversa/.test(cq[0]) ? 'todos' : /chat/.test(cq[0]) ? 'interno' : 'equipe']);
    if (ops.length) return { a: 'app', ops, desc: ops.map(([k, x]) => ({ loginMode: x === 'staff' ? 'Login só da equipe' : 'Clientes também criam conta', gruposQuem: 'Quem cria grupos: ' + { todos: 'todo mundo', equipe: 'a equipe', admin: 'a administração' }[x], postarQuem: 'Quem publica no mural: ' + { todos: 'todo mundo', equipe: 'a equipe', admin: 'a administração' }[x], chatModo: 'Conversas: ' + { todos: 'todo mundo com todo mundo', equipe: 'cada cliente só com a equipe', interno: 'só a equipe' }[x] }[k])).join(' · ') };
    if (!on && !off) return null;
    // "transforme em app", "vire aplicativo", "tire o app"
    if (/\b(?:em |num |um |o |de )?(?:app|aplicativo)\b/.test(t) && !/\b(?:nome|cor|titulo|icone|tela inicial|barra) d[oe] (?:app|aplicativo)\b|\bno app\b|\bdo app\b/.test(t)) ops.push(['app', v]);
    // aviso por e-mail
    if (/\be-?mail\b/.test(t) && /\b(?:avis\w*|notific\w*|receb\w*|mand\w*|envi\w*|cada|quando|novo|pedido)/.test(t)) ops.push(['notify', v]);
    // cadastros (tabelas do banco de dados)
    if (/\bcadastr\w*|\btabelas?\b/.test(t)) {
      if (off) {
        const nm = String(raw).replace(/^[\s\S]*?\b(?:cadastros?|tabelas?)\s+(?:de |dos |das |do |da )?/i, '').trim();
        if (nm) ops.push(['untable', nm]);
      } else {
        const tb = F.parts ? F.parts.parseDb(String(raw).replace(/^\s*\S+\s+(?:um |uma |o |a )?/, '')).tables : [];
        if (tb.length) ops.push(['tables', tb]);
      }
    }
    if (!ops.some((o) => o[0] === 'notify' || o[0] === 'tables' || o[0] === 'untable'))
      APP_T.forEach(([re, k]) => {
        if (re.test(t) && !(k === 'login' && ops.some((o) => o[0] === 'app'))) ops.push([k, v]);
      });
    if (!ops.length) return null;
    const desc = ops.map(([k, x]) => (k === 'tables' ? 'Cadastros: ' + x.map((y) => y.name).join(', ') : k === 'untable' ? 'Tirar o cadastro “' + x + '”' : (APP_N[k] || k) + (x ? ' → ligado' : ' → desligado'))).join(' · ');
    return { a: 'app', ops, desc };
  }

  function parseOne(raw) {
    const t = N(raw);
    const val = valueOf(raw);
    if (!t) return null;
    if (/^(desfaz|desfaca|desfazer|volta|voltar|desfaz isso)\b/.test(t)) return { a: 'undo', desc: 'Desfazer a última alteração' };
    // app, conversas, mural, login, avisos, cadastros, aviso por e-mail
    const ap = appCmd(raw, t);
    if (ap) return ap;

    // dados do negócio
    const metaM = t.match(/^(?:(?:mude|muda|troque|troca|altere|altera|coloque|coloca|poe|ponha|use|usa|defina|o|a|meu|minha|nosso|nossa)\s+)*(?:o |a |meu |minha )?(nome|whatsapp|whats|zap|wpp|telefone|fone|celular|email|e mail|instagram|insta|endereco|cidade)\b/);
    if (metaM) {
      const k = { nome: 'name', whatsapp: 'whatsapp', whats: 'whatsapp', zap: 'whatsapp', wpp: 'whatsapp', telefone: 'phone', fone: 'phone', celular: 'phone', email: 'email', 'e mail': 'email', instagram: 'instagram', insta: 'instagram', endereco: 'address', cidade: 'city' }[metaM[1]];
      let v = val;
      if (!v) {
        if (k === 'email') v = (String(raw).match(/[\w.+-]+@[\w-]+\.[\w.]+/) || [''])[0];
        else if (k === 'instagram') v = (String(raw).match(/@?([a-z0-9_.]{2,30})\s*$/i) || ['', ''])[1];
        else if (k === 'whatsapp' || k === 'phone') v = (String(raw).match(/\+?[\d\s().-]{8,}\d/) || [''])[0].trim();
        else v = clean(String(raw).replace(/^[\s\S]*?\b(nome|endere[cç]o|cidade)\b\s*(d[eoa]\s+(neg[oó]cio|empresa|marca|site)\s*)?(é|e|:)?\s*/i, ''));
      }
      if (!v) return { a: 'fail', text: raw, hint: 'Faltou o valor. Ex.: "nome: Navalha de Ouro"' };
      if (k === 'instagram') v = v.replace(/^@/, '');
      return { a: 'meta', key: k, value: v, desc: `${{ name: 'Nome', whatsapp: 'WhatsApp', phone: 'Telefone', email: 'E-mail', instagram: 'Instagram', address: 'Endereço', city: 'Cidade' }[k]} → ${v}` };
    }

    // textos (título, subtítulo, texto, botão)
    const fieldM = t.match(/^(?:(?:mude|muda|troque|troca|altere|altera|coloque|coloca|poe|ponha|edite|escreva|o|a)\s+)*(titulo|subtitulo|frase|slogan|descricao|texto|botao)\b/);
    if (fieldM && val) {
      const before = N(String(raw).split(/:|\s(?:para|pra)\s/i)[0]);
      const rest = before.replace(/^.*?(titulo|subtitulo|frase|slogan|descricao|texto|botao)\b/, '');
      const sec = findWord(rest, SECTION_WORDS);
      const field = FIELD[fieldM[1]];
      return { a: 'text', sec, field, slogan: fieldM[1] === 'slogan', value: val, desc: `${u.cap(fieldM[1].replace('titulo', 'título').replace('subtitulo', 'subtítulo').replace('botao', 'botão').replace('descricao', 'descrição'))}${sec ? ' de “' + SEC_PT[sec] + '”' : ''} → “${val}”` };
    }

    // nível
    const lvM = t.match(/\bnivel\s+(basico|intermediario|avancado|personalizado)\b/) || t.match(/^(?:deixe|deixa|mude|muda|troque|faca|transforme)\b.*\b(?:mais\s+)?(basico|simples|intermediario|avancado)\b/);
    if (lvM) {
      const lv = findWord(lvM[1], LEVEL_WORDS) || lvM[1];
      if (F.gen.LEVELS[lv]) return { a: 'level', level: lv, desc: 'Nível → ' + F.gen.LEVELS[lv].name };
    }

    // capa (layout)
    if (/\b(capa|topo|hero|banner)\b/.test(t) && !/\b(foto|imagem|titulo|texto|botao)\b/.test(t)) {
      const hv = findWord(t, HERO_WORDS);
      if (hv) return { a: 'heroVariant', v: hv, desc: 'Layout da capa → ' + { split: 'dividida', centered: 'central', cinematic: 'cinematográfica', product: 'produto' }[hv] };
    }

    // mais páginas no scroll-telling
    const pgM = t.match(/^(?:adicione|adiciona|acrescente|coloque|coloca|crie|cria|quero|mais|bota|ponha|poe|inclua)\b.*?(\d+|uma|duas|tres|quatro|cinco|mais)?\s*paginas?\b/);
    if (pgM && !/\bsecao\b/.test(t)) {
      const W = { uma: 1, duas: 2, tres: 3, quatro: 4, cinco: 5, mais: 1 };
      const n = Math.max(1, Math.min(20, +pgM[1] || W[pgM[1]] || 1));
      return { a: 'addPage', n, desc: `Adicionar ${n} página${n > 1 ? 's' : ''} ao scroll-telling` };
    }

    // variações
    if (/\b(outr[oa]s?|nov[oa]s?|troque|troca|trocar|mude|muda)\b.*\b(imagens|fotos|imagem)\b/.test(t) && !/\b(escur|clar|preto e branco|colorid|vibrant|quent|natura)/.test(t)) return { a: 'vary', kind: 'images', desc: 'Trocar as imagens' };
    if (/\b(outros|novos|reescreva|reescrever|troque os|troca os|mude os)\b.*\btextos?\b/.test(t)) return { a: 'vary', kind: 'texts', desc: 'Gerar outros textos' };
    if (/\b(outra|nova)\s+paleta\b|\boutras cores\b/.test(t)) return { a: 'vary', kind: 'palette', desc: 'Outra paleta de cores' };
    if (/\b(outro|novo)\s+estilo\b|\bestilo diferente\b/.test(t)) return { a: 'vary', kind: 'style', desc: 'Outro estilo' };
    if (/\b(nova versao|outra versao|refaca o site|refazer o site|gere de novo)\b/.test(t)) return { a: 'vary', kind: 'all', desc: 'Nova versão completa' };

    // fotos: escurecer/clarear/filtro
    if (/\b(fotos?|imagens?)\b/.test(t)) {
      if (/\bpreto e branco|p b\b|cinza/.test(t)) return { a: 'photos', filter: 'grayscale(1) contrast(1.05)', desc: 'Fotos em preto e branco' };
      if (/\bescur/.test(t)) return { a: 'photos', overlay: 0.15, desc: 'Fotos mais escuras' };
      if (/\bclar/.test(t)) return { a: 'photos', overlay: -0.15, desc: 'Fotos mais claras' };
      if (/\bvibrant|colorid|saturad/.test(t)) return { a: 'photos', filter: 'saturate(1.2)', desc: 'Fotos mais vibrantes' };
      if (/\bquent/.test(t)) return { a: 'photos', filter: 'saturate(1.05) sepia(.08)', desc: 'Fotos com tom quente' };
      if (/\bnatura|normal|sem filtro/.test(t)) return { a: 'photos', filter: 'none', desc: 'Fotos naturais' };
    }

    // fontes e maiúsculas
    if (/\bfonte|letra\b|tipografia/.test(t)) {
      const all = F.styles.FONT_CHOICES.display.concat(F.styles.FONT_CHOICES.body);
      let font = all.find((f) => has(t, N(f)));
      if (!font && val) font = val.replace(/\b\w/g, (c) => c.toUpperCase());
      if (font) {
        const which = /\b(texto|textos|corpo|paragrafo)\b/.test(t) ? 'body' : 'display';
        return { a: 'font', which, name: font, desc: `Fonte ${which === 'body' ? 'dos textos' : 'dos títulos'} → ${font}` };
      }
    }
    if (/\bmaiuscul/.test(t)) {
      const off = /\b(sem|tire|tira|remova|desative|normal|minuscul)/.test(t);
      return { a: 'case', upper: !off, desc: off ? 'Títulos sem maiúsculas' : 'Títulos em MAIÚSCULAS' };
    }

    // botões e cantos
    const btnM = t.match(/\bbot(?:ao|oes)\b.*\b(redondos?|arredondados?|pilula|retos?|quadrados?|suaves?)\b/);
    if (btnM) {
      const v = /redond|arredond|pilula/.test(btnM[1]) ? 'pill' : /suave/.test(btnM[1]) ? 'soft' : 'square';
      return { a: 'button', v, desc: 'Botões → ' + { pill: 'arredondados', soft: 'suaves', square: 'retos' }[v] };
    }
    const radM = t.match(/\b(cantos|bordas|cartoes|caixas)\b.*\b(retos?|quadrados?|arredondados?|redondos?)\b/);
    if (radM) {
      const v = /arredond|redond/.test(radM[2]) ? 22 : 0;
      return { a: 'radius', v, desc: 'Cantos → ' + (v ? 'arredondados' : 'retos') };
    }

    // efeitos
    const fxOff = /^(desative|desativa|desligue|desliga|tire|tira|remova|remove|sem|retire|apague|exclua)\b/.test(t) || /\bsem\b/.test(t);
    const fx = findWord(t, EFFECT_WORDS);
    if (fx && (!/\b(secao|secoes)\b/.test(t) || fx === '*')) {
      if (fx === '*') return { a: 'fx', key: '*', on: !fxOff, desc: fxOff ? 'Desligar todos os efeitos' : 'Ligar todos os efeitos' };
      const name = F.gen.EFFECTS[fx].name;
      return { a: 'fx', key: fx, on: !fxOff, desc: `${fxOff ? 'Desligar' : 'Ligar'} efeito “${name}”` };
    }

    // estilo
    if (/\bestilo\b/.test(t) || /^(deixe|deixa|faca|torne)\b/.test(t)) {
      const st = findWord(t, STYLE_WORDS);
      if (st) return { a: 'style', id: st, desc: 'Estilo → ' + F.styles.STYLES[st].name };
    }

    // modo claro/escuro
    if (/\b(modo|tema|deixe|deixa|fundo|site|mais)\b.*\b(escuro|dark|noturno)\b|^(escuro|modo escuro)$/.test(t) && !/\bfundo\s+(preto|azul|verde|vermelho|roxo|marrom|cinza)/.test(t)) return { a: 'mode', dark: true, desc: 'Tema escuro' };
    if (/\b(modo|tema|deixe|deixa|fundo|site|mais)\b.*\b(claro|light)\b|^(claro|modo claro)$/.test(t) && !findColor(raw, t)) return { a: 'mode', dark: false, desc: 'Tema claro' };

    // cores
    const col = findColor(raw, t);
    if (col && /\b(cor|cores|tons?|paleta|fundo|texto|letras?|destaque|principal|deixe|deixa|mude|muda|troque|troca|use|usa|coloque|em)\b/.test(t)) {
      const target = /\bfundo\b/.test(t) ? 'bg' : /\b(texto|letras?|fonte)\b/.test(t) ? 'text' : /\b(destaque|secundaria|detalhes)\b/.test(t) ? 'accent' : 'primary';
      return { a: 'color', target, hex: col.hex, name: col.name, desc: `${{ bg: 'Fundo', text: 'Texto', accent: 'Cor de destaque', primary: 'Cor principal' }[target]} → ${col.name}` };
    }

    // seções: mover, esconder, mostrar, remover, adicionar
    const secs = findAll(t, SECTION_WORDS).filter((s) => !['nav', 'footer'].includes(s) || /^(esconda|esconde|oculte|oculta|mostre|mostra)/.test(t));
    if (secs.length) {
      const s = secs[0];
      if (/^(mova|move|suba|sobe|desca|desce|leve|leva|passe|passa|coloque|coloca|ponha)\b/.test(t) && /\b(topo|cima|inicio|primeir|baixo|final|fim|ultim|antes|depois|acima|abaixo|suba|sobe|desca|desce)\b/.test(t)) {
        let where = /\b(suba|sobe)\b/.test(t) ? 'up' : /\b(desca|desce)\b/.test(t) ? 'down' : /\b(topo|inicio|primeir)\b/.test(t) ? 'top' : /\b(final|fim|ultim)\b/.test(t) ? 'bottom' : null;
        const ref = secs[1];
        if (!where && ref) where = /\b(antes|acima)\b/.test(t) ? { before: ref } : /\b(depois|abaixo|apos)\b/.test(t) ? { after: ref } : null;
        if (!where) where = /\bcima\b/.test(t) ? 'up' : 'down';
        const wd = typeof where === 'string' ? { up: 'uma posição para cima', down: 'uma posição para baixo', top: 'para o topo', bottom: 'para o final' }[where] : (where.before ? 'antes de “' + SEC_PT[where.before] + '”' : 'depois de “' + SEC_PT[where.after] + '”');
        return { a: 'moveSec', type: s, where, desc: `Mover “${SEC_PT[s]}” ${wd}` };
      }
      if (/^(esconda|esconde|oculte|oculta)\b/.test(t)) return { a: 'hideSec', type: s, hidden: true, desc: `Ocultar “${SEC_PT[s]}”` };
      if (/^(mostre|mostra|exiba|reexiba|volte)\b/.test(t)) return { a: 'hideSec', type: s, hidden: false, desc: `Mostrar “${SEC_PT[s]}”` };
      if (/^(remova|remove|tire|tira|apague|apaga|exclua|exclui|delete|deleta|retire|sem)\b/.test(t)) return { a: 'delSec', type: s, desc: `Remover “${SEC_PT[s]}”` };
      if (/^(adicione|adiciona|acrescente|inclua|inclui|crie|cria|coloque|coloca|poe|ponha|bota|quero|com|insira|insere|faca)\b/.test(t)) return { a: 'addSec', type: s, desc: `Adicionar “${SEC_PT[s]}”` };
    }
    // estilo sem a palavra "estilo"
    const st2 = findWord(t, STYLE_WORDS);
    if (st2 && /^(mude|muda|troque|troca|use|usa|quero)\b/.test(t)) return { a: 'style', id: st2, desc: 'Estilo → ' + F.styles.STYLES[st2].name };
    return { a: 'fail', text: raw };
  }

  function parseEdit(text) {
    return splitCommands(text).map(parseOne).filter(Boolean);
  }

  /* Aplica as ações síncronas ao site. Retorna as ações assíncronas que sobraram
     (nível e variações) para quem chamou executar. */
  function apply(site, actions) {
    const later = [];
    // "galeria" vale para a galeria comum e a 3D
    const PAIR = ['gallery', 'gallery3d'];
    const typeIn = (type) => {
      if (site.sections.some((s) => s.type === type)) return type;
      if (PAIR.includes(type)) return PAIR.find((t) => site.sections.some((s) => s.type === t)) || type;
      return type;
    };
    actions.forEach((ac) => {
      if (/^sys-/.test(ac.type || '') && ac.a !== 'addSec') ac.type = SYS_TYPE[ac.type.slice(4)];
      if (['delSec', 'hideSec', 'moveSec'].includes(ac.a)) ac.type = typeIn(ac.type);
    });
    const L = () => site.sections;
    const firstOf = (type) => L().find((s) => s.type === type);
    const done = [];
    actions.forEach((ac) => {
      let ok = true;
      switch (ac.a) {
        case 'meta': {
          const old = site.meta[ac.key];
          site.meta[ac.key] = ac.value;
          if (ac.key === 'name') {
            const nav = firstOf('nav');
            if (nav && (!nav.data.brand || nav.data.brand === old)) nav.data.brand = ac.value;
          }
          break;
        }
        case 'text': {
          const sec = ac.sec ? firstOf(ac.sec) : ac.field === 'text' ? firstOf('about') || firstOf('hero') : firstOf('hero');
          if (!sec) {
            ok = false;
            ac.hint = 'Essa seção não existe no site. Adicione antes: "adicione ' + SEC_PT[ac.sec] + '"';
            break;
          }
          const d = sec.data;
          const pick = { title: ['title', 'brand'], subtitle: ['subtitle', 'text'], text: ['text', 'subtitle'], button: ['button', 'cta1', 'cta'] }[ac.field];
          const key = pick.find((k) => k in d) || pick[0];
          d[key] = ac.value;
          if (ac.field === 'button' && sec.type === 'hero') {
            const nav = firstOf('nav');
            if (nav) nav.data.cta = ac.value;
          }
          if (ac.slogan) {
            const ft = firstOf('footer');
            if (ft) ft.data.text = ac.value;
          }
          break;
        }
        case 'heroVariant': {
          const h = firstOf('hero');
          if (h) h.variant = ac.v;
          else ok = false;
          break;
        }
        case 'photos':
          if (ac.overlay != null) site.theme.overlay = Math.max(0, Math.min(0.85, +(site.theme.overlay + ac.overlay).toFixed(2)));
          if (ac.filter) site.theme.imgFilter = ac.filter;
          break;
        case 'font':
          site.theme.fonts[ac.which] = ac.name;
          break;
        case 'case':
          site.theme.displayCase = ac.upper ? 'uppercase' : 'none';
          break;
        case 'button':
          site.theme.button = ac.v;
          break;
        case 'radius':
          site.theme.radius = ac.v;
          break;
        case 'fx':
          if (ac.key === '*') Object.keys(F.gen.EFFECTS).forEach((k) => (site.effects[k] = ac.on && k !== 'colorShift' ? true : ac.on ? site.effects[k] : false));
          else site.effects[ac.key] = ac.on;
          break;
        case 'style': {
          const prev = (F.styles.STYLES[site.theme.style] || {}).heroVariant;
          site.theme = F.styles.themeFromStyle(ac.id, 0);
          const h = firstOf('hero');
          if (h && (!h.variant || h.variant === prev)) h.variant = F.styles.STYLES[ac.id].heroVariant;
          break;
        }
        case 'mode':
          ok = setMode(site.theme, ac.dark);
          if (!ok) ac.hint = 'O site já está ' + (ac.dark ? 'escuro' : 'claro') + '.';
          break;
        case 'color':
          tintTheme(site.theme, ac.hex, ac.target);
          break;
        case 'addSec': {
          if (/^sys-/.test(ac.type)) {
            let k = ac.type.slice(4);
            if (k === 'reserva') k = ['hospitality', 'travel'].includes(site.meta.archetype) ? 'estadia' : 'mesa';
            const had = L().find((x) => F.sys.TYPES.includes(x.type) && F.sys.kindOf(x) === k);
            if (had) {
              had.hidden = false;
              ac.sid = had.id;
              ac.desc = (ac.desc || '') + ' (já existia — mantido)';
              break;
            }
            ac.sid = F.sys.addTo(site, k).id;
            break;
          }
          const same = (x) => x.type === ac.type || (['gallery', 'gallery3d'].includes(ac.type) && ['gallery', 'gallery3d'].includes(x.type));
          const exist = L().find(same);
          if (exist && !ac.dup) {
            if (exist.hidden) exist.hidden = false;
            ac.sid = exist.id;
            ac.desc = (ac.desc || '') + ' (já existia — mantida)';
            break;
          }
          const s = F.gen.newSection(site, ac.type);
          if (ac.type === 'hero') {
            s.variant = F.styles.STYLES[site.theme.style].heroVariant;
            L().splice(1, 0, s);
          } else {
            // entra no lugar natural da página (ex.: "como funciona" antes dos depoimentos), senão antes do contato
            const ORD = ['hero', 'pages', 'manifesto', 'about', 'story', 'services', 'scrub', 'selector', 'product', 'stats', 'gallery', 'gallery3d', 'marquee', 'process', 'catalog', 'pricing', 'testimonials', 'team', 'faq', 'cta', 'contact'];
            const my = ORD.indexOf(ac.type);
            let at = my >= 0 ? L().findIndex((x, i) => i > 0 && ORD.indexOf(x.type) > my) : -1;
            if (at < 0) at = L().findIndex((x) => x.type === 'contact');
            L().splice(at > 0 ? at : L().length - 1, 0, s);
          }
          ac.sid = s.id;
          if ((F.gen.REAL_ONLY || []).includes(ac.type)) ac.desc = (ac.desc || '') + ' — vazia: preencha só com dados reais (sem conteúdo, não aparece no site)';
          site._needImages = true;
          break;
        }
        case 'delSec': {
          const before = L().length;
          site.sections = L().filter((s) => s.type !== ac.type);
          ok = site.sections.length < before;
          if (!ok) ac.hint = 'O site não tem essa seção.';
          break;
        }
        case 'hideSec': {
          const list = L().filter((s) => s.type === ac.type);
          list.forEach((s) => (s.hidden = ac.hidden));
          ok = list.length > 0;
          if (!ok) ac.hint = 'O site não tem essa seção.';
          break;
        }
        case 'moveSec': {
          const list = L();
          const i = list.findIndex((s) => s.type === ac.type);
          if (i < 0) {
            ok = false;
            ac.hint = 'O site não tem essa seção.';
            break;
          }
          const [m] = list.splice(i, 1);
          const w = ac.where;
          let to;
          const heroI = list.findIndex((s) => s.type === 'hero');
          if (w === 'up') to = Math.max(1, i - 1);
          else if (w === 'down') to = Math.min(list.length - 1, i + 1);
          else if (w === 'top') to = (heroI >= 0 ? heroI : 0) + 1;
          else if (w === 'bottom') to = Math.max(1, list.findIndex((s) => s.type === 'contact'));
          else if (w.before) to = list.findIndex((s) => s.type === w.before);
          else if (w.after) to = list.findIndex((s) => s.type === w.after) + 1;
          if (to == null || to < 1) to = Math.max(1, i);
          list.splice(Math.min(to, list.length - 1), 0, m);
          break;
        }
        case 'addPage': {
          let sec = firstOf('pages');
          if (!sec) {
            sec = F.gen.newSection(site, 'pages');
            sec.data.pages = sec.data.pages.slice(0, 0);
            const hi = L().findIndex((x) => x.type === 'hero');
            L().splice(hi + 1, 0, sec);
          }
          const det = F.niches.detect(site.meta.niche);
          const pack = F.niches.packFor(det);
          const ctx = { name: site.meta.name, niche: site.meta.nicheLabel.toLowerCase(), Niche: site.meta.nicheLabel, city: site.meta.city, em_city: site.meta.city ? ' em ' + site.meta.city : '', q: site.meta.q };
          for (let k = 0; k < ac.n; k++) sec.data.pages.push(F.gen.pageContent(pack, (v) => u.fill(v, ctx), sec.data.pages.length));
          site._needImages = true;
          break;
        }
        case 'level':
        case 'vary':
        case 'undo':
          later.push(ac);
          break;
        case 'app': {
          const m = site.meta;
          const so = Object.assign({ chat: false, groups: false, feed: false, likes: true, comments: true, photos: true, notifs: false, chatModo: 'todos', gruposQuem: 'admin', postarQuem: 'todos' }, m.social || {});
          let soCh = false,
            home = null;
          ac.ops.forEach(([k, v]) => {
            if (['chat', 'groups', 'feed', 'likes', 'comments', 'notifs', 'photos'].includes(k)) {
              so[k] = v;
              if (k === 'groups' && v) so.chat = true;
              if (k === 'chat' && !v) so.groups = false;
              if (k === 'feed') so.notifs = v;
              soCh = true;
            } else if (['gruposQuem', 'chatModo', 'postarQuem'].includes(k)) {
              so[k] = v;
              if (k === 'gruposQuem') so.groups = true;
              soCh = !!(so.chat || so.feed);
            } else if (k === 'login') {
              m.login = v;
              if (v && !m.loginMode) m.loginMode = 'all';
              if (!v) {
                so.chat = so.feed = so.groups = false;
                soCh = true;
              }
            } else if (k === 'loginMode') Object.assign(m, { login: true, loginMode: v });
            else if (k === 'notices') {
              m.notices = v;
              if (v && !m.login) Object.assign(m, { login: true, loginMode: 'staff' });
            } else if (k === 'tabs') m.appStyle = v;
            else if (k === 'app') Object.assign(m, { app: v, appStyle: v });
            else if (k === 'home') home = v;
            else if (k === 'notify') m.notify = v;
            else if (k === 'tables') {
              m.tables = (m.tables || []).filter((x) => !v.some((y) => y.name === x.name)).concat(v);
              if (!m.login) Object.assign(m, { login: true, loginMode: 'staff' });
            } else if (k === 'untable') m.tables = (m.tables || []).filter((x) => !N(v).includes(N(x.name)));
          });
          if (soCh) {
            m.social = so.chat || so.feed ? so : null;
            if (m.social) {
              m.login = true;
              if (m.loginMode !== 'staff') m.loginMode = 'all';
              if (!m.app) Object.assign(m, { app: true, appStyle: true });
            }
          }
          // tela inicial do app: liga/desliga e refaz os atalhos
          let hs = firstOf('apphome');
          if (home === false || m.app === false) {
            if (hs) site.sections = site.sections.filter((s) => s !== hs);
          } else if (F.parts && (home === true || m.app)) {
            if (!hs) {
              hs = F.parts.buildHome(site, [], false);
              hs.only = 'm';
              const at = L().findIndex((s) => s.type === 'hero');
              L().splice(at < 0 ? 1 : at + 1, 0, hs);
            } else hs.data.tiles = F.parts.tilesFor(site, []);
          }
          if ((m.login || m.notify || (m.tables || []).length) && !(site.db && site.db.url)) ac.hint = 'Pronto na prévia. Para funcionar no app publicado: Sistemas → Banco de dados.';
          break;
        }
        case 'note':
          break;
        default:
          ok = false;
      }
      ac.ok = ok && ac.a !== 'fail';
      done.push(ac);
    });
    return later;
  }

  /* ---------- criação por comando ---------- */

  // ================= prompt detalhado (briefing longo, com títulos e listas) =================
  const isLong = (raw) => {
    const s = String(raw || '');
    // briefing = texto com várias linhas (títulos, listas) ou muito longo; prompts de uma linha seguem o leitor normal
    const lines = s.split(/\n/).filter((l) => l.trim()).length;
    return (lines >= 4 && s.length > 300) || s.length > 1200;
  };
  const CAPW = '[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-záéíóúâêôãõçà\'’-]+';
  const ROMAN = '[IVX]{1,4}';
  const NAME_STOP = /^(ensino|l[ií]ngua|educa[cç][aã]o|nova|p[aá]gina|row|diretor|coordena|nossa|nosso|conhe[cç]a|fa[cç]a|google|react|tailwind|supabase|gsap|scroll|demais|aulas|estrutura|quadra|espa[cç]os?|ambiente|atividades|desenvolvimento|identidade|design|tipografia|imagens|transi[cç]|anima|elementos|microintera|navega|bot[aã]o|telefone|whats|e-?mail|endere[cç]o|localiza|formul[aá]rio|logo|links|redes|pol[ií]tica|direitos|matr[ií]cul|renova|transfer|dashboard|painel|perfis|total|novas)/i;
  function nameOf(raw) {
    // 1) depois de uma palavra do tipo de negócio: "instituição de ensino Dom Fernando I", "escola Horizonte"
    const kw = /(institui[cç][aã]o de ensino|institui[cç][aã]o|escola|col[eé]gio|instituto|creche|empresa|marca|loja|cl[ií]nica|restaurante|pizzaria|hamburgueria|cafeteria|padaria|academia|hotel|pousada|igreja|consult[oó]rio|escrit[oó]rio|est[uú]dio|barbearia|sal[aã]o|ag[eê]ncia|construtora|imobili[aá]ria|oficina|farm[aá]cia|pet ?shop)[ \t]+(?:chamad[oa][ \t]+|de nome[ \t]+)?/gi;
    const seq = new RegExp('^((?:' + CAPW + '|' + ROMAN + ')(?:[ \\t]+(?:(?:de|da|do|dos|das|e|di|del|della|du|des|la|le|van|von)[ \\t]+)?(?:' + CAPW + '|' + ROMAN + '|\\d{1,3}))*)');
    const found = {};
    let m;
    while ((m = kw.exec(raw))) {
      const after = raw.slice(m.index + m[0].length, m.index + m[0].length + 90);
      // "restaurante italiano Casa di Nonna": pula até 2 palavras minúsculas antes do nome (sem ignorar maiúsculas)
      const s = after.match(seq) || after.replace(/^(?:[a-záéíóúâêôãõç][a-záéíóúâêôãõç-]*[ \t]+){1,2}/, '').match(seq);
      if (s && !NAME_STOP.test(s[1])) found[s[1].trim()] = (found[s[1].trim()] || 0) + 3;
    }
    // 2) nomes próprios que se repetem no texto ("Dom Fernando I" aparece várias vezes)
    const rep = new RegExp('(?:^|[^\\wÀ-ÿ])(' + CAPW + '(?:[ \\t]+(?:(?:de|da|do|dos|das|e|di|del|della|du|des|la|le)[ \\t]+)?(?:' + CAPW + '|' + ROMAN + '\\b))+)', 'g');
    while ((m = rep.exec(raw))) {
      const nm = m[1].trim();
      if (!NAME_STOP.test(nm) && nm.split(/\s+/).length <= 5) found[nm] = (found[nm] || 0) + 1;
    }
    const best = Object.entries(found).sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)[0];
    return best && best[1] >= 2 ? best[0] : '';
  }
  function nicheOf(raw) {
    // vota frase por frase (títulos em MAIÚSCULAS não contam)
    const tally = {};
    String(raw)
      .split(/[\n.!?;:]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 3 && s !== s.toUpperCase())
      .forEach((s) => {
        const d = F.niches.detect(s.slice(0, 220));
        if (d.niche) tally[d.niche.label] = (tally[d.niche.label] || 0) + 2;
        else if (d.known) tally['@' + d.archetype] = (tally['@' + d.archetype] || 0) + 1;
      });
    const top = Object.entries(tally).sort((a, b) => b[1] - a[1])[0];
    if (!top) return '';
    if (top[0][0] !== '@') return top[0].toLowerCase();
    const arch = top[0].slice(1);
    const A = F.niches.ARCH[arch];
    return A ? String(A.kw && A.kw[0] ? A.kw[0] : A.label).toLowerCase() : '';
  }
  // linhas -> blocos (título numerado, subtítulo, rótulo "X:" e itens "- y")
  function blocksOf(raw) {
    const out = [];
    let head = '', sub = '', label = '';
    String(raw)
      .split(/\n/)
      .map((l) => l.trim())
      .forEach((l) => {
        if (!l) return;
        const item = l.match(/^(?:[-•*–]|\d{1,2}[.)])\s+(.+)$/);
        const isHead = /^\d{1,2}[.)]\s+[A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9 ,/&-]{4,}$/.test(l) || (l === l.toUpperCase() && /[A-Z]/.test(l) && l.length > 6 && !item);
        if (isHead) {
          head = l.replace(/^\d{1,2}[.)]\s+/, '');
          sub = label = '';
          return;
        }
        if (item && !/^\d/.test(l)) return out.push({ head, sub, label, text: item[1].replace(/[.;]\s*$/, '').trim() });
        if (item && /^\d/.test(l) && label) return out.push({ head, sub, label, text: item[1].replace(/[.;]\s*$/, '').trim() });
        if (/:\s*$/.test(l)) {
          label = l.replace(/:\s*$/, '');
          return;
        }
        if (l.length <= 42 && !/[.!?]$/.test(l)) {
          sub = l;
          label = '';
          return;
        }
        out.push({ head, sub, label, prose: l });
      });
    return out;
  }
  const clip = (s) => String(s || '').replace(/\s*\((?:opcional|edit[aá]vel)\)\s*/gi, ' ').replace(/[.;]\s*$/, '').trim();
  function fieldOf(label, ctx) {
    const raw = String(label);
    const l = N(raw);
    const optional = /opcional/i.test(raw) || /adiciona|observa|apresenta/.test(l);
    const f = { label: clip(raw), type: 'texto', options: '', required: !optional };
    if (/e-?\s?mail/.test(l)) f.type = 'e-mail';
    else if (/telefone|whats|celular|contato/.test(l)) f.type = 'telefone';
    else if (/data de nasc|^data\b/.test(l)) f.type = 'data';
    else if (/ano escolar|serie|turma/.test(l) && ctx.grades.length) (f.type = 'opções'), (f.options = ctx.grades.join(', '));
    else if (/turno/.test(l) && ctx.turnos.length) (f.type = 'opções'), (f.options = ctx.turnos.join(', '));
    else if (/confirma|interesse/.test(l) && ctx.choices.length) (f.type = 'opções'), (f.options = ctx.choices.join(', '));
    else if (/motivo|informac(?:ao|oes) adicionais|observac|mensagem|apresentac/.test(l)) f.type = 'texto longo';
    return f;
  }
  function briefOf(raw) {
    const B = blocksOf(raw);
    const t = N(raw);
    const items = (fn) => B.filter((b) => b.text && fn(b)).map((b) => b.text);
    const uniq = (a) => a.filter((x, i) => x && a.indexOf(x) === i);
    const H = (re) => (b) => re.test(N(b.head));
    const brief = {};
    // séries/anos atendidos
    brief.grades = uniq(items((b) => /\b\d{1,2}\s*[ºo°]?\s*ano\b/i.test(b.text) && /ensino|fundamental|medio|médio/i.test(b.text)).map((x) => x.replace(/\s+/g, ' ')));
    // disciplinas
    const dis = items((b) => /disciplina/.test(N(b.label)));
    brief.disciplines = dis.filter((x) => !/^demais/i.test(x) && !/espanhol/i.test(x));
    brief.moreDisciplines = dis.some((x) => /^demais/i.test(x));
    // turnos
    brief.turnos = uniq(items((b) => /^(matutino|vespertino|noturno|integral|manh[aã]|tarde|noite)$/i.test(b.text)).map((x) => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()));
    brief.noNight = /nao oferece turno noturno|sem turno noturno|nao ha turno noturno/.test(t);
    // espaços da estrutura (galeria)
    brief.spaces = uniq(items((b) => H(/estrutura|espacos|instalac/)(b) && !/site|banco|seguran|pagina/.test(N(b.head))));
    // páginas institucionais ("Nossa história", "Nossa missão"…)
    brief.pages = uniq(items((b) => /^(nossa|nosso)\s/i.test(b.text) && !/estrutura/i.test(b.text))).map((title) => ({ title }));
    // seções especiais pelos títulos
    const heads = uniq(B.map((b) => b.head));
    heads.forEach((h) => {
      const nh = N(h);
      const pros = B.filter((b) => b.head === h && b.prose).map((b) => b.prose).join(' ');
      const bul = B.filter((b) => b.head === h && b.text).map((b) => b.text);
      const title = h.charAt(0) + h.slice(1).toLowerCase();
      if (/tecnolog|digital|chromebook/.test(nh) || /chromebook/i.test(pros)) brief.pages.push({ title, kind: 'tech', text: /chromebook/i.test(pros) ? 'Os Chromebooks fazem parte das atividades de ensino online e do ambiente de aprendizagem dos estudantes.' : '', q: 'students laptops classroom technology' });
      else if (/esporte|educacao fisica/.test(nh)) brief.pages.push({ title, kind: 'sport', text: bul.length ? bul.map((x, i) => (i && !/^Educa/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x)).join(', ').replace(/, ([^,]*)$/, ' e $1') + '.' : '', q: 'school sports court students' });
    });
    // professores
    brief.teachers = /professores|corpo docente|equipe pedag/.test(t);
    brief.team = brief.teachers || heads.some((h) => /equipe|time|profissionais|dentistas|medicos|especialistas|nossos (?:barbeiros|advogados|corretores)/.test(N(h))) || /apresentar (?:os|as|a|o) (?:dentistas|medicos|profissionais|especialistas|advogados|barbeiros|corretores|equipe)/.test(t);
    // serviços/tratamentos/cursos listados viram os cartões de serviços
    brief.services = brief.grades.length ? [] : uniq(items((b) => /servic|tratamento|especialidade|procedimento|produto|curso|modalidade|solucoes|o que fazemos/.test(N(b.head) + ' ' + N(b.label))));
    brief.noInvent = /nao inventar|ficticio|demonstrativ|demonstrac/.test(t);
    const soon = String(raw).match(/["“]([^"”]{10,160}em breve[^"”]*)["”]/i);
    brief.comingSoon = soon ? soon[1].trim() : /data de abertura .{0,40}nao (esta )?definida/.test(t) ? 'As informações sobre a abertura das matrículas serão divulgadas em breve.' : '';
    const ch = String(raw).match(/(Fa[cç]a parte d[oa]s?\s+[^.\n]{2,60})/);
    brief.choiceTitle = ch ? ch[1].trim() : '';
    brief.heroButtons = uniq((String(raw).match(/Bot[aã]o\s+([^.\n]{3,40})/g) || []).map((x) => x.replace(/^Bot[aã]o\s+/i, '').trim()));
    // formulários com os campos pedidos
    const ctx = { grades: brief.grades, turnos: brief.turnos.filter((x) => !/noturno/i.test(x) || !brief.noNight), choices: [] };
    const forms = [];
    const subs = uniq(B.filter((b) => /campos/.test(N(b.label))).map((b) => b.sub || b.head));
    subs.forEach((sub) => {
      const fields = B.filter((b) => (b.sub || b.head) === sub && /campos/.test(N(b.label)) && b.text).map((b) => b.text);
      ctx.choices = B.filter((b) => (b.sub || b.head) === sub && /op[cç][oõ]es|alternativas/.test(N(b.label)) && b.text).map((b) => b.text);
      const ns = N(sub);
      const kind = /renova/.test(ns) ? 'renovacao' : /transfer/.test(ns) ? 'transferencia' : /matricul|inscri/.test(ns) ? 'matricula' : 'livre';
      const nice = sub === sub.toUpperCase() ? sub.charAt(0) + sub.slice(1).toLowerCase() : sub;
      forms.push({ kind, title: nice, fields: fields.map((f) => fieldOf(f, ctx)) });
    });
    brief.forms = forms.filter((f) => f.fields.length);
    brief.wantContactForm = /formulario de contato/.test(t);
    return brief;
  }
  function parseLong(raw) {
    const t = N(raw);
    const name = (String(raw).match(/["“«]([^"”»]{2,60})["”»]/) || [])[1] || nameOf(raw);
    const niche = nicheOf(raw) || 'negócio';
    const LVW = { basico: 'básico', intermediario: 'intermediário', avancado: 'avançado', personalizado: 'personalizado' };
    let lv = '';
    const lvM = t.match(/\b(?:nivel|site)\s+(basico|intermediario|avancado|personalizado)\b/);
    if (lvM) lv = lvM[1];
    else if (/cinematograf|awwwards|scroll ?storytelling|gsap|scrolltrigger|parallax|premium/.test(t)) lv = 'personalizado';
    const city = (String(raw).slice(0, 700).match(/\b(?:na cidade de|cidade:|localizad[ao] em|fica em)\s+([A-ZÁÉÍÓÚÂÊÔÃÕÇ][\wÀ-ÿ]+(?:\s+(?:de|do|da)?\s*[A-ZÁÉÍÓÚÂÊÔÃÕÇ][\wÀ-ÿ]+)*)/) || [])[1] || '';
    let short = `Site ${lv ? LVW[lv] + ' ' : ''}para ${niche.replace(/"/g, '')}${name ? ' "' + name.replace(/"/g, '') + '"' : ''}${city ? ' em ' + city : ''}`;
    const r = parseCreate(short);
    if (/banco de dados|base de dados|planilha|supabase/.test(t) && !/\b(?:sem|nao) (?:usar )?(?:o |um )?(?:banco de dados|planilha)\b/.test(t)) r.input.wantDb = true;
    if (/\b(?:sem|nao) (?:usar )?(?:o |um )?(?:banco de dados|planilha)\b/.test(t)) r.input.noDb = true;
    if (/\b(?:aplicativo|app)\b/.test(t) && !/\b(?:sem|nao) (?:app|aplicativo)\b/.test(t)) r.input.kind = 'app';
    if (/\b(?:login|autenticacao|area (?:do cliente|do aluno|dos professores|restrita|administrativa)|painel administrativo|perfis de acesso)\b/.test(t) && !/\bsem login\b/.test(t)) Object.assign(r.input, { login: true, kind: 'app', wantDb: true });
    const em = String(raw).match(/[\w.+-]+@[\w-]+\.[\w.]+/);
    if (em) r.input.email = em[0];
    const wa = String(raw).match(/whats\s?app[^\d(+\n]{0,25}((?:\+?\d{2}\s?)?\(?\d{2}\)?\s?\d{4,5}[\s.-]?\d{4})/i);
    if (wa) r.input.whatsapp = wa[1].trim();
    const tel = String(raw).match(/telefone[^\d(+\n]{0,25}((?:\+?\d{2}\s?)?\(?\d{2}\)?\s?\d{4,5}[\s.-]?\d{4})/i);
    if (tel) r.input.phone = tel[1].trim();
    const ig = String(raw).match(/instagram[^@\n]{0,15}@([a-z0-9_.]{2,30})/i);
    if (ig) r.input.instagram = ig[1];
    const ad = String(raw).match(/endere[cç]o\s*:\s*([^\n]{6,120})/i);
    if (ad) r.input.address = ad[1].trim();
    const cor = t.match(/\bcor(?:es)?\s+(?:principal\s+)?([a-z ]{3,20}?)\b(?=[,.;\n]|$)/);
    if (cor) {
      const c2 = parseCreate('Site para teste com cor ' + cor[1]);
      c2.actions.filter((a) => a.a === 'color').forEach((a) => r.actions.push(a));
    }
    const brief = briefOf(raw);
    r.input.brief = brief;
    r.input.long = true;
    // seções pedidas no briefing
    const add = (type, desc) => r.actions.some((a) => a.type === type) || r.actions.push({ a: 'addSec', type, desc });
    if (brief.team) add('team', brief.teachers ? 'Com “Professores”' : 'Com “Equipe”');
    if (/galeria/.test(t) || brief.spaces.length) add('gallery', 'Com “Galeria”');
    if (/perguntas frequentes|duvidas frequentes|\bfaq\b/.test(t)) add('faq', 'Com “Perguntas frequentes”');
    if (/agendamento|agendar visita/.test(t)) add('sys-agenda', 'Com “Agendamento”');
    if (brief.forms.length) r.actions.push({ a: 'note', desc: `Formulários: ${brief.forms.map((f) => f.title).join(', ')}` });
    if (brief.grades.length) r.actions.push({ a: 'note', desc: `Ensino: ${brief.grades.length} séries/anos` });
    if (brief.noInvent) r.actions.push({ a: 'note', desc: 'Sem números e depoimentos inventados' });
    return r;
  }

  function parseCreate(raw) {
    if (isLong(raw)) return parseLong(String(raw));
    raw = String(raw || '').trim().replace(/\b(Dr|Dra|Sr|Sra|Prof|Profa|Pe|St)\.\s/g, '$1\u2024 ');
    let t = N(raw);
    const input = {};
    const actions = [];
    let rest = ' ' + raw + ' ';
    const cut = (s) => s && (rest = rest.replace(s, ' '));

    // "com login", "área do cliente/aluno", "área restrita": app com login (precisa de banco de dados)
    if (/\b(?:com |e )?(?:login|área do (?:cliente|aluno|responsável|paciente)|area do (?:cliente|aluno|responsavel|paciente)|área restrita|area restrita|cadastro de usu[aá]rios|entrar com senha)\b/i.test(raw) && !/\bsem login\b/i.test(raw)) {
      input.login = true;
      input.kind = 'app';
      input.wantDb = true;
    }
    // "app"/"aplicativo": cria como app; "sem banco de dados": sem planilha
    if (/\b(?:um |o |em |como |e )?(?:app|aplicativo)\b/i.test(raw) && !/\b(?:sem|nao|não) (?:app|aplicativo)\b/i.test(raw)) input.kind = 'app';
    const nodb = /\b(?:sem|nao|não)\s+(?:usar\s+)?(?:o\s+|um\s+)?(?:banco de dados|planilha)\b/i;
    if (nodb.test(raw)) {
      input.noDb = true;
      raw = raw.replace(nodb, ' ');
      t = N(raw);
      rest = ' ' + raw + ' ';
    }
    // "com banco de dados" / "planilha": liga o banco de dados do site
    const dbre = /(?:\s*,?\s*(?:e|com)\s+)?(?:um\s+|o\s+)?\b(banco de dados|base de dados|planilha(?: do google)?)\b/i;
    if (dbre.test(raw)) {
      input.wantDb = true;
      raw = raw.replace(dbre, ' ');
      t = N(raw);
      rest = ' ' + raw + ' ';
    }
    // "vídeo de crianças brincando no pátio": é o assunto do vídeo que a Forja vai buscar
    const vre = /(?:com\s+(?:um\s+|o\s+|os\s+)?)?\bv[ií]deos?\s+(?:de|do|da|dos|das|sobre|mostrando)\s+(?!fundo\b|capa\b)([^,;.\n]+?)(?=\s+(?:com|sem|cor|estilo|n[ií]vel|whatsapp|instagram)\b|[,;.\n]|$)/i;
    const vm = raw.match(vre);
    if (vm && vm[1].trim().length > 2) {
      input.videoQ = vm[1].trim().replace(/^(?:o|a|os|as|um|uma)\s+/i, '').slice(0, 80);
      raw = raw.replace(vm[0], ' ');
      t = N(raw);
      rest = ' ' + raw + ' ';
    }

    // capa: "capa com vídeo no scroll", "capa cinema", "capa normal"
    const cp = t.match(/\bcapa\s+(?:com\s+)?(?:o\s+|um\s+)?(video no scroll|video controlado pelo scroll|scroll|cinema|videos em sequencia|normal)\b/);
    if (cp) {
      input.hero = /scroll/.test(cp[1]) ? 'scroll' : /normal/.test(cp[1]) ? 'cinematic' : 'film';
      t = t.replace(cp[0], ' ');
      rest = rest.replace(/\bcapa\s+(?:com\s+)?(?:o\s+|um\s+)?(v[ií]deo no scroll|v[ií]deo controlado pelo scroll|scroll|cinema|v[ií]deos em sequ[eê]ncia|normal)\b/i, ' ');
    }
    // idioma do site: "em inglês", "em espanhol", "in english"
    const lg = t.match(/\b(?:em|in|en|idioma)\s+(ingles|english|espanhol|espanol|spanish)\b/);
    if (lg) {
      input.lang = /^(ingles|english)$/.test(lg[1]) ? 'en' : 'es';
      rest = rest.replace(/\b(em|in|en|idioma)\s+(ingl[eê]s|english|espanhol|español|espanol|spanish)\b/i, ' ');
    }
    const email = raw.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
    if (email) {
      input.email = email[0];
      cut(email[0]);
    }
    const insta = rest.match(/(?:instagram|insta)?\s*:?\s*(?<![\w.])@([a-z0-9_.]{2,30})/i) || rest.match(/(?:instagram|insta)\s*:?\s*([a-z0-9_.]{2,30})/i);
    if (insta) {
      input.instagram = insta[1];
      cut(insta[0]);
    }
    const phoneRe = /(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{2,3}\)?[\s.-]?)?\d{4,5}[\s.-]?\d{4}/g;
    const phones = rest.match(phoneRe) || [];
    if (phones.length) {
      const wIdx = rest.search(/whats|zap|wpp/i);
      const tIdx = rest.search(/telefone|fone|tel\b|celular/i);
      if (phones.length === 1) {
        if (tIdx >= 0 && wIdx < 0) input.phone = phones[0].trim();
        else input.whatsapp = phones[0].trim();
      } else {
        input.whatsapp = phones[0].trim();
        input.phone = phones[1].trim();
        if (tIdx >= 0 && wIdx >= 0 && tIdx < wIdx) [input.whatsapp, input.phone] = [phones[1].trim(), phones[0].trim()];
      }
      phones.forEach(cut);
      rest = rest.replace(/\b(whats\s?app|whats|zap|wpp|telefone|fone|tel|celular)\b\s*:?/gi, ' ');
    }
    const addr = rest.match(/(?:endere[cç]o|fica (?:na|no|em)|localizad[oa] (?:na|no|em))\s*:?\s*([^;\n]+?)(?=\s*(?:[;\n]|,\s*(?:estilo|n[ií]vel|cor|com|sem|instagram|insta|e-?mail)\b|\s+(?:estilo|n[ií]vel|com|sem)\s|$))/i);
    if (addr) {
      input.address = clean(addr[1]);
      cut(addr[0]);
    }
    const quoted = rest.match(/["“«']([^"”»']{2,60})["”»']/);
    const named = rest.match(/(?:chamad[oa]|de nome|com o nome|nome(?:\s+(?:é|e|da empresa|do neg[oó]cio))?\s*:|marca\s*:)\s*([^,;.\n]+?)(?=\s+(?:em|no|na|com|sem|estilo|n[ií]vel|cor|cores)\s|[,;.\n]|\s*$)/i);
    if (quoted) {
      input.name = clean(quoted[1]);
      cut(quoted[0]);
    } else if (named) {
      input.name = clean(named[1]);
      cut(named[0]);
    }
    const CITY = /\s(?:[Ee]m|na cidade de|cidade\s*:?)\s+((?:[A-ZÁÉÍÓÚÂÊÔÃÕÇ][\wÀ-ÿ'’-]*)(?:\s+(?:de|do|da|dos|das)?\s*[A-ZÁÉÍÓÚÂÊÔÃÕÇ][\wÀ-ÿ'’-]*)*(?:\s*[-,/]\s*[A-Z]{2}\b)?)/g;
    let city = CITY.exec(rest);
    if (city) {
      // “Academia Corpo em Forma em Natal”: um “em …” logo depois do outro → vale o último (o primeiro faz parte do nome)
      // (“clínica em Natal especialista em Ortodontia” continua Natal)
      let nx;
      while ((nx = CITY.exec(rest)) && !rest.slice(city.index + city[0].length, nx.index).trim()) city = nx;
    }
    if (city) {
      input.city = clean(city[1]);
      cut(city[0]);
    }
    // nível, estilo, cores, seções e efeitos
    const lvM = t.match(/\bnivel\s+(\w+)/);
    const lv = (lvM && findWord(lvM[1], LEVEL_WORDS)) || findWord(t.replace(/\b(sem|com)\s+\w+/g, ''), LEVEL_WORDS.filter(([w]) => !['completo', 'top', 'medio', 'incrivel'].includes(w) || has(t, 'site ' + w)));
    if (lv) input.level = lv;
    const stM = t.match(/\bestilo\s+([a-z ]+?)(?=$| com | sem | cor | nivel | e )/);
    const st = (stM && findWord(stM[1], STYLE_WORDS)) || findWord(t, STYLE_WORDS.filter(([w]) => !['profissional', 'premium', 'natural', 'pop', 'top'].includes(w)));
    if (stM && /\b(escuro|dark)\b/.test(stM[1]) && !st) input.style = 'cinematico';
    else if (st) input.style = st;
    if (/\b(escuro|dark)\b/.test(t) && !input.style) input.style = 'cinematico';
    if (/\b(claro|light)\b/.test(t) && !input.style && !findColor(raw, t)) input.style = 'minimal';
    const col = findColor(raw, t);
    if (col) {
      const target = /\bfundo\s+\w*\s*(?:#|\b)/.test(t) && new RegExp('fundo\\s+(\\w+\\s+)?' + N(col.name)).test(t) ? 'bg' : 'primary';
      actions.push({ a: 'color', target, hex: col.hex, name: col.name, desc: (target === 'bg' ? 'Fundo → ' : 'Cor principal → ') + col.name });
    }
    const withM = t.match(/\bcom\s+(.+?)(?=\bsem\b|$)/g) || [];
    const withoutM = t.match(/\bsem\s+(.+?)(?=\bcom\b|$)/g) || [];
    const fxOn = [], fxOff = [];
    withM.forEach((chunk) => {
      findAll(chunk, SECTION_WORDS).forEach((s) => !['nav', 'footer', 'hero', 'contact'].includes(s) && actions.push({ a: 'addSec', type: s, desc: `Com “${SEC_PT[s]}”` }));
      findAll(chunk, EFFECT_WORDS).forEach((f) => f !== '*' && fxOn.push(f));
    });
    withoutM.forEach((chunk) => {
      findAll(chunk, SECTION_WORDS).forEach((s) => !['nav', 'footer', 'hero', 'contact'].includes(s) && actions.push({ a: 'delSec', type: s, desc: `Sem “${SEC_PT[s]}”` }));
      findAll(chunk, EFFECT_WORDS).forEach((f) => fxOff.push(f));
    });
    // sistema pedido no meio da frase, sem “com” (ex.: “restaurante Sabor, reservas de mesa das 18h às 23h”)
    const tPos = withoutM.reduce((s, c) => s.replace(c, ' '), t);
    SECTION_WORDS.forEach(([w, v]) => {
      if (!STRONG_SYS.includes(w) || actions.some((a) => a.type === v)) return;
      const i = tPos.search(new RegExp('(?:^|[^a-z0-9])' + w.replace(/-/g, '\\-') + '(?![a-z0-9])'));
      if (i < 0) return;
      // “não precisa de agendamento” / “não fazemos reserva de mesa”: tira (o tipo de negócio podia colocar sozinho)
      if (/\bnao\b[^,.;]*$/.test(tPos.slice(Math.max(0, i - 30), i + 1))) actions.push({ a: 'delSec', type: v, desc: `Sem “${SEC_PT[v]}”` });
      else if (!/\bsem\b[^,.;]*$/.test(tPos.slice(Math.max(0, i - 30), i + 1))) actions.push({ a: 'addSec', type: v, desc: `Com “${SEC_PT[v]}”` });
    });
    if (actions.some((a) => a.type === 'sys-mesa' || a.type === 'sys-estadia')) for (let k = actions.length - 1; k >= 0; k--) if (actions[k].type === 'sys-reserva') actions.splice(k, 1);
    // "sem preços / sem valores / sem mensalidade": tira a tabela de preços E os planos
    if (actions.some((a) => a.a === 'delSec' && (a.type === 'catalog' || a.type === 'pricing'))) ['catalog', 'pricing'].forEach((ty) => actions.some((a) => a.a === 'delSec' && a.type === ty) || actions.push({ a: 'delSec', type: ty, desc: `Sem “${SEC_PT[ty]}”` }));
    fxOn.forEach((f) => actions.push({ a: 'fx', key: f, on: true, desc: `Efeito “${F.gen.EFFECTS[f].name}”` }));
    fxOff.forEach((f) => actions.push({ a: 'fx', key: f, on: false, desc: f === '*' ? 'Sem efeitos' : `Sem “${F.gen.EFFECTS[f].name}”` }));

    const pgN = t.match(/\b(\d{1,2})\s*(?:paginas|secoes|telas)\b/);
    if (pgN) input.pages = Math.max(1, Math.min(30, +pgN[1]));

    // nicho
    let niche = '';
    const restClean = rest.replace(/\s+/g, ' ');
    const m = restClean.match(/(?:site|p[aá]gina|landing(?:\s*page)?|loja virtual|portf[oó]lio)\s+(?:[\wÀ-ÿ]+\s+){0,2}?(?:de|do|da|para|pra|p\/)\s+(?:(?:um|uma|o|a|meu|minha|nosso|nossa)\s+)?([^,;.\n]+)/i);
    niche = m ? m[1] : restClean.replace(/^\s*(?:(?:crie|cria|criar|faça|faca|faz|fazer|gere|gera|monte|quero|preciso de|eu quero)\s+)?(?:(?:um|uma|o|a|meu|minha)\s+)?(?:site|p[aá]gina|landing page)?\s*/i, '').split(/[,;.\n]/)[0];
    // corta palavras de configuração
    const CUT = /\s+(com|sem|estilo|n[ií]vel|cor|cores|tons?|paleta|whats\w*|tel\w*|insta\w*|e-?mail|endere[cç]o)\b/gi;
    for (let mm; (mm = CUT.exec(niche)); ) {
      if (/^(?:Estilo|Cor|Cores|Tons?|Paleta)$/.test(mm[1]) && /^\s+[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(niche.slice(mm.index + mm[0].length))) continue;
      niche = niche.slice(0, mm.index);
      break;
    }
    niche = niche
      .replace(/\b(?:b[aá]sico|simples|intermedi[aá]rio|avan[cç]ado|personalizado|completo|moderno|bonito|profissional|premium|lindo|top|incr[ií]vel)\b/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    // "barbearia Navalha de Ouro" -> nicho + nome
    if (!input.name) {
      const words = niche.split(' ');
      const k = words.findIndex((w, i) => i > 0 && /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9]/.test(w) && !/^(de|do|da|dos|das|e)$/i.test(w));
      // “clínica especialista em Ortodontia”: depois de “em/para/com” é especialidade, não nome
      if (k > 0 && /^[a-zà-ÿ]/.test(words[0]) && !/^(?:em|para|pra|com|no|na|nos|nas|ao|à)$/i.test(words[k - 1])) {
        input.name = words.slice(k).join(' ');
        niche = words.slice(0, k).join(' ');
      }
    }
    // só a parte “tipo de negócio” de um nome (“Restaurante Sabor” → restaurante, “Condomínio Vila Verde” → condomínio)
    const baseNiche = (n) => {
      const low = n.toLowerCase();
      const det = F.niches.detect(low);
      const kw = det.niche && det.niche._kw.filter((k) => u.norm(low).startsWith(k)).sort((a, b) => b.length - a.length)[0];
      if (kw) return low.split(/\s+/).slice(0, kw.split(' ').length).join(' ');
      if (det.niche) return det.niche.label.toLowerCase();
      const w0 = low.split(/\s+/)[0];
      return F.niches.detect(w0).known ? w0 : '';
    };
    // "Barbearia do Zé" -> nome do negócio inteiro, nicho "Barbearia"
    if (!input.name) {
      const dm = niche.match(/^(.+?)\s+(?:do|da|dos|das)\s+([A-ZÁÉÍÓÚÂÊÔÃÕÇ].*)$/);
      if (dm && F.niches.detect(dm[1]).known) {
        input.name = niche;
        niche = baseNiche(dm[1]) || dm[1];
      }
    }
    // "Escola Municipal Horizonte", "Colégio Santa Clara": nome próprio inteiro vira o nome; o nicho é a parte comum
    if (!input.name && /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(niche) && niche.split(/\s+/).length >= 2) {
      const caps = niche.split(/\s+/).filter((w) => /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(w)).length;
      const low = niche.toLowerCase();
      const det = F.niches.detect(low);
      if (caps >= 2 && det.niche) {
        const kw = det.niche._kw.filter((k) => u.norm(low).startsWith(k)).sort((a, b) => b.length - a.length)[0];
        if (kw && u.norm(low) !== kw) {
          input.name = niche;
          niche = low.split(/\s+/).slice(0, kw.split(' ').length).join(' ');
        }
      }
      // tipo conhecido só pela família (“Condomínio Vila Verde”) ou desconhecido com nome próprio (“Studio Bella”)
      const ws = niche.split(/\s+/);
      if (!input.name && caps >= 2 && ws.every((w) => /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9&]/.test(w) || /^(?:de|do|da|dos|das|e|em)$/i.test(w))) {
        input.name = niche;
        niche = baseNiche(niche) || ws[0].toLowerCase();
      }
    }
    niche = niche.replace(/\s+(?:de|do|da|para|pra|em|e)$/i, '').trim();
    if (!niche) {
      const det = F.niches.detect(raw);
      niche = det.niche ? det.niche.label : det.known ? det.def.label : raw.slice(0, 60);
    }
    input.niche = niche.replace(/\u2024/g, '.');
    Object.keys(input).forEach((k) => typeof input[k] === 'string' && (input[k] = input[k].replace(/\u2024/g, '.')));
    return { input, actions };
  }

  // lista de exemplos (para ajuda)
  const EXAMPLES_EDIT = [
    'transforme em app',
    'adicione conversas e grupos',
    'adicione o mural',
    'ligue o login',
    'adicione avisos',
    'adicione cadastro de alunos (nome, turma, telefone)',
    'avisar no meu e-mail a cada pedido',
    'qualquer um pode criar grupos',
    'tire a barra de baixo',
    'mude a cor para verde',
    'fundo preto',
    'deixe o site claro',
    'estilo luxo',
    'adicione uma seção de planos',
    'adicione 3 páginas',
    'remova a galeria',
    'mova a galeria para o topo',
    'título: Bem-vindo à nossa casa',
    'subtítulo: O melhor da cidade desde 1998',
    'botão: Agendar agora',
    'título dos serviços: O que fazemos',
    'nome: Navalha de Ouro',
    'whatsapp (11) 99999-8888',
    'endereço: Av. Paulista, 1000, São Paulo',
    'fonte dos títulos Playfair Display',
    'títulos em maiúsculas',
    'botões arredondados',
    'fotos mais escuras',
    'troque as imagens',
    'ative o cursor e desligue a tela de abertura',
    'capa dividida',
    'nível básico',
    'desfazer',
  ];
  const EXAMPLES_CREATE = [
    'Site básico para escola de surf "Onda Livre" em Florianópolis, cor azul, Instagram @ondalivre',
    'Site intermediário para clínica odontológica "Sorriso Pleno" em Recife, estilo corporativo, com agendamento de consulta e galeria',
    'Site avançado para barbearia "Navalha de Ouro" em São Paulo, estilo escuro, cor dourada, WhatsApp (11) 99999-8888, com planos, galeria e agendamento online',
    'Site personalizado para hotel boutique "Amélia" em Salvador, estilo luxo, capa com vídeo no scroll, com reserva de estadia e galeria',
  ];

  F.cmd = { briefOf, isLong, parseEdit, parseCreate, apply, splitCommands, tintTheme, setMode, COLORS, EXAMPLES_EDIT, EXAMPLES_CREATE };
})();
