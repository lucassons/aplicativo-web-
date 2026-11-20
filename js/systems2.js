/* Forja — mais sistemas para dentro do site, organizados por categoria:
   Loja (catálogo com sacola, tamanhos e cores), Calculadora de preço,
   Formulários prontos (inscrição, lista VIP, pesquisa, trabalhe conosco, livre)
   e Atendimento automático (chat que responde sozinho). */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;
  const S = F.sys;

  const CATS = [
    ['agenda', 'Agenda e reservas', 'calendar'],
    ['vendas', 'Vendas', 'bag'],
    ['atendimento', 'Atendimento', 'message'],
    ['cadastros', 'Cadastros e formulários', 'edit'],
  ];
  const CAT_OF = { agenda: 'agenda', mesa: 'agenda', estadia: 'agenda', order: 'vendas', quote: 'atendimento' };
  S.KINDS.forEach((k) => (k.cat = CAT_OF[k.id] || 'atendimento'));
  S.KINDS.push(
    { id: 'shop', type: 'shop', icon: 'bag', cat: 'vendas', name: 'Loja / catálogo com sacola', desc: 'Produtos com foto, preço, tamanhos e cores, filtros por categoria, “Novo” e “Esgotado”. Chegou peça nova? Envie as fotos e cada uma vira um produto.' },
    { id: 'calc', type: 'calc', icon: 'chart', cat: 'vendas', name: 'Calculadora de preço', desc: 'O cliente simula o valor (por m², por convidado, por unidade…) e manda a simulação pelo WhatsApp. Obras, pintura, buffet, limpeza.' },
    { id: 'chat', type: 'chat', icon: 'message', cat: 'atendimento', name: 'Atendimento automático (chat)', desc: 'Um chat no canto do site que responde sozinho as perguntas comuns (horário, preço, endereço, entrega), 24 horas, e passa para o WhatsApp quando precisa.' },
    { id: 'form-matricula', type: 'form', mode: 'matricula', icon: 'graduation', cat: 'cadastros', name: 'Pré-matrícula escolar', desc: 'Escolas: dados do aluno, série/ano, turno e responsável. Tudo chega no WhatsApp da secretaria.' },
    { id: 'form-renovacao', type: 'form', mode: 'renovacao', icon: 'redo', cat: 'cadastros', name: 'Renovação de matrícula', desc: 'Escolas: o aluno que já estuda confirma se quer renovar. Vai para análise da secretaria.' },
    { id: 'form-transferencia', type: 'form', mode: 'transferencia', icon: 'external', cat: 'cadastros', name: 'Transferência escolar', desc: 'Escolas: pedido de transferência de quem vem de outra instituição.' },
    { id: 'form-inscricao', type: 'form', mode: 'inscricao', icon: 'graduation', cat: 'cadastros', name: 'Inscrição / matrícula', desc: 'Escolas, cursos, eventos, campeonatos e aulas experimentais.' },
    { id: 'form-vip', type: 'form', mode: 'vip', icon: 'star', cat: 'cadastros', name: 'Lista VIP / novidades', desc: 'O cliente deixa nome e WhatsApp para receber promoções e lançamentos.' },
    { id: 'form-pesquisa', type: 'form', mode: 'pesquisa', icon: 'heart', cat: 'cadastros', name: 'Pesquisa de satisfação', desc: 'Nota de 1 a 5 estrelas, o que gostou e o que melhorar.' },
    { id: 'form-vagas', type: 'form', mode: 'vagas', icon: 'briefcase', cat: 'cadastros', name: 'Trabalhe conosco', desc: 'Candidatos mandam dados, vaga desejada e link do currículo.' },
    { id: 'form-livre', type: 'form', mode: 'livre', icon: 'edit', cat: 'cadastros', name: 'Formulário personalizado', desc: 'Monte qualquer formulário: você escolhe as perguntas (texto, telefone, data, opções, nota…).' },
  );
  Object.assign(S.SUGGEST, {
    fashion: ['shop'], retail: ['shop', 'order'], product: ['shop'], gaming: ['shop', 'order'], agro: ['shop', 'quote'],
    construction: ['quote', 'calc'], homeservices: ['quote', 'calc', 'agenda'], events: ['quote', 'calc', 'mesa'], energy: ['calc', 'quote'],
    education: ['form-inscricao', 'agenda'], community: ['form-vip', 'form-livre'], generic: ['quote', 'chat'],
  });
  const li = (site) => ({ 'pt-BR': 0, en: 1, es: 2 }[F.i18n.code(site.meta.lang)]);
  const tr = (site, arr) => arr[li(site)];

  const TX = {
    shop: { label: ['Loja', 'Shop', 'Tienda'], title: ['Novidades da semana', 'New this week', 'Novedades de la semana'], subtitle: ['Escolha a peça, o tamanho e a cor. A sacola vai prontinha para o nosso WhatsApp.', 'Pick the item, size and color. Your bag goes straight to our WhatsApp.', 'Elige la prenda, la talla y el color. Tu bolsa llega directo a nuestro WhatsApp.'], button: ['Finalizar pelo WhatsApp', 'Checkout on WhatsApp', 'Finalizar por WhatsApp'], nav: ['Loja', 'Shop', 'Tienda'], cats: ['Feminino, Masculino, Infantil, Acessórios', 'Women, Men, Kids, Accessories', 'Mujer, Hombre, Niños, Accesorios'], sizes: ['P, M, G, GG', 'S, M, L, XL', 'S, M, L, XL'], colors: ['Preto, Branco, Bege', 'Black, White, Beige', 'Negro, Blanco, Beige'], payment: ['Pix, Cartão, Dinheiro', 'Card, Cash', 'Tarjeta, Efectivo'] },
    calc: { label: ['Simulador', 'Price calculator', 'Simulador'], title: ['Simule o seu orçamento', 'Estimate your price', 'Simula tu presupuesto'], subtitle: ['Mexa nos valores e veja na hora. Depois é só mandar a simulação pelo WhatsApp.', 'Adjust the values and see it instantly, then send your estimate on WhatsApp.', 'Ajusta los valores y míralo al instante. Luego envía la simulación por WhatsApp.'], note: ['Valor aproximado. O preço final é confirmado depois de conversarmos.', 'Approximate value. The final price is confirmed after we talk.', 'Valor aproximado. El precio final se confirma después de hablar.'], button: ['Enviar simulação', 'Send estimate', 'Enviar simulación'], nav: ['Simular', 'Estimate', 'Simular'] },
    chat: { title: ['Atendimento', 'Support', 'Atención'], greeting: ['Olá! 👋 Sou o atendimento automático. Pergunte o que quiser ou toque numa pergunta abaixo.', 'Hi! 👋 I am the automatic assistant. Ask anything or tap a question below.', '¡Hola! 👋 Soy la atención automática. Pregunta lo que quieras o toca una pregunta abajo.'], fallback: ['Essa eu não sei responder sozinho. Fale com a nossa equipe pelo WhatsApp:', "I can't answer that one on my own. Talk to our team on WhatsApp:", 'Esa no la sé responder. Habla con nuestro equipo por WhatsApp:'] },
  };
  // modelos de formulário: [rótulo pt, en, es], tipo, obrigatória, opções
  const FORMS = {
    renovacao: { wa: ['Renovação de matrícula', 'Enrollment renewal', 'Renovación de matrícula'], label: ['Renovação', 'Renewal', 'Renovación'], title: ['Renovação de matrícula', 'Enrollment renewal', 'Renovación de matrícula'], subtitle: ['Para quem já estuda aqui. A secretaria analisa e responde pelo contato informado.', 'For current students. The office reviews and replies.', 'Para quien ya estudia aquí. La secretaría analiza y responde.'], button: ['Enviar solicitação', 'Send request', 'Enviar solicitud'], fields: [[['Nome completo do estudante', 'Student full name', 'Nombre completo del alumno'], 'texto', 1], [['Ano escolar atual', 'Current grade', 'Grado actual'], 'texto', 1], [['Ano escolar pretendido', 'Next grade', 'Grado siguiente'], 'texto', 1], [['Turno', 'Shift', 'Turno'], 'opções', 1, ['Manhã, Tarde', 'Morning, Afternoon', 'Mañana, Tarde']], [['Nome do responsável', 'Parent / guardian name', 'Nombre del responsable'], 'texto', 1], [['Telefone', 'Phone', 'Teléfono'], 'telefone', 1], [['E-mail', 'Email', 'Correo'], 'e-mail', 0], [['Confirmação de interesse na renovação', 'Renewal confirmation', 'Confirmación de renovación'], 'opções', 1, ['Desejo renovar minha matrícula, Não desejo renovar minha matrícula', 'I want to renew, I do not want to renew', 'Deseo renovar, No deseo renovar']]] },
    transferencia: { wa: ['Transferência escolar', 'School transfer', 'Traslado escolar'], label: ['Transferência', 'Transfer', 'Traslado'], title: ['Transferência escolar', 'School transfer', 'Traslado escolar'], subtitle: ['Vem de outra escola? Envie o pedido e a secretaria entra em contato.', 'Coming from another school? Send your request and we will contact you.', '¿Vienes de otra escuela? Envía la solicitud y te contactamos.'], button: ['Enviar solicitação', 'Send request', 'Enviar solicitud'], fields: [[['Nome do estudante', 'Student name', 'Nombre del alumno'], 'texto', 1], [['Instituição de origem', 'Previous school', 'Institución de origen'], 'texto', 1], [['Ano escolar', 'Grade', 'Grado'], 'texto', 1], [['Turno desejado', 'Preferred shift', 'Turno deseado'], 'opções', 1, ['Manhã, Tarde', 'Morning, Afternoon', 'Mañana, Tarde']], [['Nome do responsável', 'Parent / guardian name', 'Nombre del responsable'], 'texto', 1], [['Telefone', 'Phone', 'Teléfono'], 'telefone', 1], [['E-mail', 'Email', 'Correo'], 'e-mail', 0], [['Motivo da solicitação', 'Reason', 'Motivo'], 'texto longo', 0]] },
    matricula: { wa: ['Nova pré-matrícula', 'New pre-enrollment', 'Nueva pre-matrícula'], label: ['Matrículas', 'Enrollment', 'Matrículas'], title: ['Faça a pré-matrícula', 'Pre-enrollment', 'Haz la pre-matrícula'], subtitle: ['Leva 2 minutos. A secretaria confirma a vaga pelo WhatsApp e explica os próximos passos.', 'It takes 2 minutes. The office confirms the spot on WhatsApp and explains the next steps.', 'Toma 2 minutos. La secretaría confirma la vacante por WhatsApp y explica los próximos pasos.'], button: ['Enviar pré-matrícula', 'Send pre-enrollment', 'Enviar pre-matrícula'], fields: [[['Nome do aluno', 'Student name', 'Nombre del alumno'], 'texto', 1], [['Data de nascimento', 'Date of birth', 'Fecha de nacimiento'], 'data', 1], [['Série / ano pretendido', 'Grade', 'Grado / año'], 'opções', 1, ['Educação Infantil, 1º ano, 2º ano, 3º ano, 4º ano, 5º ano, 6º ano, 7º ano, 8º ano, 9º ano, 1ª série do Médio, 2ª série do Médio, 3ª série do Médio', 'Preschool, 1st grade, 2nd grade, 3rd grade, 4th grade, 5th grade, 6th grade, 7th grade, 8th grade, 9th grade, 10th grade, 11th grade, 12th grade', 'Educación Infantil, 1º, 2º, 3º, 4º, 5º, 6º, 7º, 8º, 9º, 1º de Secundaria, 2º de Secundaria, 3º de Secundaria']], [['Turno', 'Shift', 'Turno'], 'opções', 1, ['Manhã, Tarde, Integral', 'Morning, Afternoon, Full day', 'Mañana, Tarde, Jornada completa']], [['Escola de origem', 'Previous school', 'Escuela de origen'], 'texto', 0], [['Nome do responsável', 'Parent / guardian name', 'Nombre del responsable'], 'texto', 1], [['WhatsApp do responsável', 'Parent WhatsApp', 'WhatsApp del responsable'], 'telefone', 1], [['E-mail', 'Email', 'Correo'], 'e-mail', 0], [['Observações', 'Notes', 'Observaciones'], 'texto longo', 0]] },
    inscricao: { label: ['Inscrições', 'Enrollment', 'Inscripciones'], title: ['Faça sua inscrição', 'Sign up', 'Inscríbete'], subtitle: ['Preencha em menos de um minuto. A gente confirma pelo WhatsApp.', 'It takes less than a minute. We confirm on WhatsApp.', 'Toma menos de un minuto. Confirmamos por WhatsApp.'], button: ['Enviar inscrição', 'Send', 'Enviar inscripción'], fields: [[['Nome completo', 'Full name', 'Nombre completo'], 'texto', 1], [['WhatsApp', 'WhatsApp', 'WhatsApp'], 'telefone', 1], [['E-mail', 'Email', 'Correo'], 'e-mail', 0], [['Data de nascimento', 'Date of birth', 'Fecha de nacimiento'], 'data', 0], [['Curso / turma', 'Course / class', 'Curso / grupo'], 'opções', 1, 'svc'], [['Observações', 'Notes', 'Observaciones'], 'texto longo', 0]] },
    vip: { label: ['Lista VIP', 'VIP list', 'Lista VIP'], title: ['Entre para a lista VIP', 'Join the VIP list', 'Únete a la lista VIP'], subtitle: ['Receba promoções, lançamentos e convites antes de todo mundo.', 'Get deals, launches and invites before everyone else.', 'Recibe promociones, lanzamientos e invitaciones antes que nadie.'], button: ['Quero entrar', 'Join now', 'Quiero entrar'], fields: [[['Nome', 'Name', 'Nombre'], 'texto', 1], [['WhatsApp', 'WhatsApp', 'WhatsApp'], 'telefone', 1], [['Aniversário', 'Birthday', 'Cumpleaños'], 'data', 0], [['Quero receber', 'I want to receive', 'Quiero recibir'], 'opções', 0, ['Promoções, Lançamentos, Eventos', 'Deals, Launches, Events', 'Promociones, Lanzamientos, Eventos']]] },
    pesquisa: { label: ['Sua opinião', 'Feedback', 'Tu opinión'], title: ['Como foi a sua experiência?', 'How was your experience?', '¿Cómo fue tu experiencia?'], subtitle: ['Leva 30 segundos e ajuda muito a gente a melhorar.', 'It takes 30 seconds and helps us a lot.', 'Toma 30 segundos y nos ayuda mucho.'], button: ['Enviar avaliação', 'Send feedback', 'Enviar opinión'], fields: [[['Sua nota', 'Your rating', 'Tu nota'], 'nota', 1], [['O que você mais gostou?', 'What did you like most?', '¿Qué te gustó más?'], 'texto longo', 0], [['O que podemos melhorar?', 'What can we improve?', '¿Qué podemos mejorar?'], 'texto longo', 0], [['Você nos indicaria?', 'Would you recommend us?', '¿Nos recomendarías?'], 'opções', 0, ['Sim, Talvez, Não', 'Yes, Maybe, No', 'Sí, Tal vez, No']], [['Nome (opcional)', 'Name (optional)', 'Nombre (opcional)'], 'texto', 0]] },
    vagas: { label: ['Carreiras', 'Careers', 'Empleo'], title: ['Trabalhe conosco', 'Work with us', 'Trabaja con nosotros'], subtitle: ['Quer fazer parte do time? Mande seus dados.', 'Want to join the team? Send us your details.', '¿Quieres ser parte del equipo? Envíanos tus datos.'], button: ['Enviar candidatura', 'Apply', 'Enviar candidatura'], fields: [[['Nome completo', 'Full name', 'Nombre completo'], 'texto', 1], [['WhatsApp', 'WhatsApp', 'WhatsApp'], 'telefone', 1], [['E-mail', 'Email', 'Correo'], 'e-mail', 1], [['Vaga desejada', 'Position', 'Puesto deseado'], 'texto', 1], [['Link do currículo ou LinkedIn', 'Resume or LinkedIn link', 'Enlace del CV o LinkedIn'], 'texto', 0], [['Conte um pouco sobre você', 'Tell us about yourself', 'Cuéntanos sobre ti'], 'texto longo', 0]] },
    livre: { label: ['Formulário', 'Form', 'Formulario'], title: ['Fale com a gente', 'Get in touch', 'Escríbenos'], subtitle: ['Responda as perguntas abaixo e retornamos rápido.', 'Answer the questions below and we will reply fast.', 'Responde las preguntas y te contestamos rápido.'], button: ['Enviar', 'Send', 'Enviar'], fields: [[['Nome', 'Name', 'Nombre'], 'texto', 1], [['WhatsApp', 'WhatsApp', 'WhatsApp'], 'telefone', 1], [['Sua mensagem', 'Your message', 'Tu mensaje'], 'texto longo', 1]] },
  };
  const CALC = {
    construction: { measure: 'm²', question: 'Tamanho da obra', min: 10, max: 600, jump: 5, startAt: 60, options: [['Pintura', 35], ['Reforma completa', 950], ['Construção', 2600]], extras: [['Material incluso', 25], ['Projeto', 40]] },
    homeservices: { measure: 'm²', question: 'Tamanho do lugar', min: 10, max: 600, jump: 5, startAt: 70, options: [['Limpeza padrão', 5], ['Limpeza pós-obra', 10], ['Vidros e janelas', 8]], extras: [['Produtos inclusos', 1]] },
    events: { measure: 'convidados', question: 'Quantos convidados', min: 20, max: 500, jump: 10, startAt: 80, options: [['Buffet simples', 65], ['Buffet completo', 120], ['Premium', 190]], extras: [['Bebidas', 25], ['Garçons', 15]] },
    food: { measure: 'convidados', question: 'Quantos convidados', min: 10, max: 300, jump: 5, startAt: 40, options: [['Menu do chef', 90], ['Rodízio', 120], ['Degustação', 180]], extras: [['Bebidas', 30]] },
    generic: { measure: 'unidades', question: 'Quantidade', min: 1, max: 100, jump: 1, startAt: 10, options: [['Básico', 90], ['Completo', 150], ['Premium', 240]], extras: [['Urgência', 30]] },
  };
  const GEN_EN = { question: ['Quantity', 'Cantidad'], measure: ['units', 'unidades'], options: [['Basic', 'Básico'], ['Complete', 'Completo'], ['Premium', 'Premium']], extras: [['Rush', 'Urgencia']] };

  const ctxOf = (site) => {
    const det = F.niches.detect(site.meta.niche);
    const pack = F.niches.packFor(det, site.meta.lang);
    const cat = site.sections.find((s) => s.type === 'catalog');
    const svc = site.sections.find((s) => s.type === 'services');
    const fill = (v) => u.fill(v, { name: site.meta.name, niche: String(site.meta.nicheLabel || '').toLowerCase(), Niche: site.meta.nicheLabel, city: site.meta.city || '', em_city: '' });
    const items = cat && cat.data.items && cat.data.items.length ? cat.data.items.map((x) => ({ name: x.name, desc: x.desc, price: x.price })) : pack.catalog && pack.catalog.items ? pack.catalog.items.map((x) => ({ name: fill(x[0]), desc: fill(x[1]), price: fill(x[2]) })) : [];
    const titles = svc && svc.data.items ? svc.data.items.map((x) => x.title) : pack.services.items.map((x) => fill(x[1]));
    return { det, pack, items, titles, arch: site.meta.archetype || det.archetype };
  };

  // ---------- montagem ----------
  S.EXT.shop = (site, K) => {
    const x = ctxOf(site);
    const t = (k) => tr(site, TX.shop[k]);
    const fashion = ['fashion', 'retail'].includes(x.arch);
    const cats = fashion ? t('cats').split(', ') : [];
    const list = x.items.length ? x.items : x.titles.map((n) => ({ name: n, desc: '', price: '' }));
    const items = list.slice(0, 8).map((p, i) => ({ name: p.name, price: S.price(p.price) || 0, oldPrice: 0, category: cats.length ? cats[i % Math.min(2, cats.length)] : '', sizes: fashion ? t('sizes') : '', colors: fashion ? t('colors') : '', image: '', q: (x.pack.q || site.meta.nicheLabel) + ' product', desc: p.desc || '', isNew: i < 3, soldOut: false }));
    return { id: u.uid('s'), type: 'shop', hidden: false, data: { label: t('label'), title: t('title'), subtitle: t('subtitle'), currency: F.i18n.info(site.meta.lang).cur, categories: cats.join(', '), sizesDefault: fashion ? t('sizes') : '', items, delivery: true, pickup: true, fee: 0, minimum: 0, payment: t('payment'), button: t('button'), nav: t('nav') } };
  };
  S.EXT.calc = (site, K) => {
    const x = ctxOf(site);
    const t = (k) => tr(site, TX.calc[k]);
    const L = li(site);
    let p = CALC[x.arch] || (['cafe', 'bar'].includes(x.arch) ? CALC.food : CALC.generic);
    if (L > 0) p = Object.assign({}, CALC.generic, { question: GEN_EN.question[L - 1], measure: GEN_EN.measure[L - 1], options: CALC.generic.options.map((o, i) => [GEN_EN.options[i][L - 1], o[1]]), extras: CALC.generic.extras.map((o, i) => [GEN_EN.extras[i][L - 1], o[1]]) });
    return { id: u.uid('s'), type: 'calc', hidden: false, data: { label: t('label'), title: t('title'), subtitle: t('subtitle'), question: p.question, measure: p.measure, min: p.min, max: p.max, jump: p.jump, startAt: p.startAt, options: p.options.map((o) => ({ name: o[0], price: o[1] })), extras: p.extras.map((o) => ({ name: o[0], price: o[1] })), base: 0, currency: F.i18n.info(site.meta.lang).cur, note: t('note'), button: t('button'), nav: t('nav') } };
  };
  S.EXT.form = (site, K) => {
    const x = ctxOf(site);
    const P = FORMS[K.mode] || FORMS.livre;
    const L = li(site);
    const fields = P.fields.map((f) => ({ label: f[0][L], type: f[1], options: f[3] === 'svc' ? x.titles.slice(0, 6).join(', ') : Array.isArray(f[3]) ? f[3][L] : '', required: !!f[2] }));
    return { id: u.uid('s'), type: 'form', variant: K.mode || 'livre', hidden: false, data: { label: P.label[L], title: P.title[L], subtitle: P.subtitle[L], waTitle: P.wa ? P.wa[L] : '', fields, button: P.button[L], success: F.i18n.t(site.meta.lang, 'formDoneTxt'), nav: P.label[L] } };
  };
  S.EXT.chat = (site, K) => {
    const L = li(site);
    const m = site.meta;
    const qa = [];
    const faq = site.sections.find((s) => s.type === 'faq');
    (faq ? faq.data.items : []).slice(0, 6).forEach((it) => qa.push({ q: it.q, a: it.a, keys: '' }));
    const contact = site.sections.find((s) => s.type === 'contact');
    const Q = (pt, en, es) => [pt, en, es][L];
    if (contact && contact.data.hours) qa.push({ q: Q('Qual o horário de atendimento?', 'What are your opening hours?', '¿Cuál es el horario?'), a: contact.data.hours, keys: Q('horario, hora, abre, fecha, funciona, aberto', 'hours, open, close, time', 'horario, hora, abre, cierra') });
    if (m.address) qa.push({ q: Q('Onde vocês ficam?', 'Where are you located?', '¿Dónde están?'), a: m.address, keys: Q('endereco, onde, local, fica, chegar, mapa, localizacao', 'address, where, location, map', 'direccion, donde, ubicacion, mapa') });
    const cat = site.sections.find((s) => s.type === 'catalog');
    if (cat && (cat.data.items || []).length) qa.push({ q: Q('Quais são os preços?', 'What are your prices?', '¿Cuáles son los precios?'), a: cat.data.items.slice(0, 4).map((i) => `${i.name}: ${i.price}`).join(' · '), keys: Q('preco, valor, quanto, custa, tabela', 'price, cost, how much', 'precio, cuanto, cuesta') });
    if (site.sections.some((s) => s.type === 'booking')) qa.push({ q: Q('Como faço para agendar?', 'How do I book?', '¿Cómo reservo?'), a: Q('É só usar a agenda aqui no site: escolha o serviço, o dia e o horário livre.', 'Just use the booking form on this site: pick the service, day and a free time.', 'Usa la agenda de este sitio: elige el servicio, el día y un horario libre.'), keys: Q('agendar, marcar, agenda, reservar, horario livre', 'book, appointment, schedule, reserve', 'reservar, cita, agendar') });
    if (site.sections.some((s) => s.type === 'order' || s.type === 'shop')) qa.push({ q: Q('Vocês fazem entrega?', 'Do you deliver?', '¿Hacen entregas?'), a: Q('Sim! Escolha os itens aqui no site e finalize pelo WhatsApp, com entrega ou retirada.', 'Yes! Pick your items on this site and check out on WhatsApp, with delivery or pickup.', '¡Sí! Elige los productos en el sitio y finaliza por WhatsApp, con entrega o recogida.'), keys: Q('entrega, delivery, entregam, frete, retirar', 'delivery, deliver, shipping, pickup', 'entrega, envio, domicilio, recoger') });
    qa.push({ q: Q('Quais as formas de pagamento?', 'How can I pay?', '¿Formas de pago?'), a: Q('Pix, cartão de crédito e débito e dinheiro.', 'Credit or debit card and cash.', 'Tarjeta de crédito o débito y efectivo.'), keys: Q('pagamento, pagar, pix, cartao, dinheiro, parcela', 'pay, payment, card, cash', 'pago, pagar, tarjeta, efectivo') });
    return { id: u.uid('s'), type: 'chat', hidden: false, data: { title: tr(site, TX.chat.title), greeting: tr(site, TX.chat.greeting), qa, fallback: tr(site, TX.chat.fallback), nav: '' } };
  };
  // o chat fica no fim (é uma janelinha flutuante, não uma seção)
  const addTo0 = S.addTo;
  S.addTo = function (site, id) {
    if (S.kind(id).type !== 'chat') return addTo0(site, id);
    const s = S.build(site, id);
    const list = site.sections;
    const ft = list.findIndex((x) => x.type === 'footer');
    list.splice(ft < 0 ? list.length : ft, 0, s);
    return s;
  };

  Object.assign(S.LBL, {
    waTitle: 'Título da mensagem no WhatsApp',
    categories: 'Categorias (separe por vírgula)', sizesDefault: 'Tamanhos que aparecem nos produtos novos', oldPrice: 'Preço antigo (promoção)', sizes: 'Tamanhos (separe por vírgula)', colors: 'Cores (separe por vírgula)', isNew: 'Etiqueta “Novo”', soldOut: 'Esgotado',
    question: 'O que o cliente escolhe (ex.: Tamanho da obra)', measure: 'Unidade (ex.: m², convidados)', min: 'Mínimo', max: 'Máximo', jump: 'De quanto em quanto', startAt: 'Valor inicial', extras: 'Adicionais (somam por unidade)', base: 'Valor fixo (soma uma vez)', note: 'Aviso',
    fields: 'Perguntas do formulário', type: 'Tipo: texto, telefone, e-mail, número, data, opções, texto longo, caixinha ou nota', required: 'Obrigatória', success: 'Mensagem depois de enviar',
    greeting: 'Primeira mensagem do chat', qa: 'Perguntas e respostas automáticas', keys: 'Palavras que ativam esta resposta (separe por vírgula)', fallback: 'Quando o chat não souber responder',
  });
  Object.assign(S.ITEM, { fields: 'Pergunta', qa: 'Resposta automática', extras: 'Adicional' });

  // ---------- desenho no site ----------
  function register() {
    const X = F.rx;
    if (!X || X.R.shop) return;
    const { R, T, I, esc } = X;
    const L = (c, k) => F.i18n.t(c.lang, k);
    const head = (s, c, wide) => `<div class="sys-head${wide ? ' wide' : ''}"><div class="label" data-r>${T(c, 'label', s.data.label || '')}</div>${T(c, 'title', s.data.title, 'h2', 'h2', X.split(c))}${T(c, 'subtitle', s.data.subtitle || '', 'p', 'lead', ' data-r style="margin-top:20px"')}</div>`;
    const st = (n, txt) => `<div class="sys-st"><i>${n}</i>${esc(txt)}</div>`;
    const cfg = (o) => ` data-cfg="${esc(JSON.stringify(o))}"`;
    const done = '<div class="sys-done" data-done hidden></div>';
    const hp = '<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">';
    const who = (c, n, notes) => `<div class="sys-step">${st(n, L(c, 'yourData'))}<div class="sys-row2"><label>${esc(L(c, 'name'))}<input name="nome" autocomplete="name" maxlength="80" required></label><label>${esc(L(c, 'phoneWa'))}<input name="tel" type="tel" autocomplete="tel" maxlength="40" required></label></div>${notes !== false ? `<label style="margin-top:12px">${esc(L(c, 'notes'))}<textarea name="obs" rows="2" maxlength="600" placeholder="${esc(L(c, 'notesPh'))}"></textarea></label>` : ''}</div>`;
    const tail = (c, btn) => `<div class="sys-sum" data-sum></div><p class="sys-err" data-err></p><button class="btn btn-primary sys-go" type="submit">${T(c, 'button', btn)}${I('arrow-right')}</button><p class="sys-priv">${esc(F.i18n.t(c.lang, 'privacy'))}</p>`;
    const fmtMoney = (c, cur, v) => cur + ' ' + Number(v).toLocaleString(F.i18n.info(c.lang).locale, { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });

    R.shop = (s, site, c) => {
      const d = s.data;
      const items = d.items || [];
      const cur = d.currency || F.i18n.info(c.lang).cur;
      const cats = String(d.categories || '').split(',').map((x) => x.trim()).filter(Boolean).filter((k) => items.some((p) => p.category === k));
      const hasNew = items.some((p) => p.isNew);
      const chips = [`<button type="button" class="on" data-cat-btn="*">${esc(L(c, 'all'))}</button>`].concat(hasNew ? [`<button type="button" data-cat-btn="#new">${esc(L(c, 'newOnly'))}</button>`] : [], cats.map((k) => `<button type="button" data-cat-btn="${esc(k)}">${esc(k)}</button>`)).join('');
      const cards = items
        .map((p, i) => {
          const pr = +p.price ? fmtMoney(c, cur, p.price) : L(c, 'onRequest');
          return `<article class="shop-it${p.soldOut ? ' out' : ''}" data-i="${i}" data-r style="--d:${i % 4}"><button type="button" class="shop-img" data-view="${i}" aria-label="${esc(p.name)}">${X.IMG(c, `items.${i}.image`, p.image, '', p.name)}${p.isNew && !p.soldOut ? `<span class="shop-tag">${esc(L(c, 'newTag'))}</span>` : ''}${p.soldOut ? `<span class="shop-tag out">${esc(L(c, 'soldOutTag'))}</span>` : ''}</button><div class="shop-tx">${T(c, `items.${i}.name`, p.name, 'b')}<span class="shop-pr">${+p.oldPrice ? `<s>${esc(fmtMoney(c, cur, p.oldPrice))}</s>` : ''}${esc(pr)}</span></div></article>`;
        })
        .join('');
      const pay = String(d.payment || '').split(',').map((x) => x.trim()).filter(Boolean);
      const seg = [d.delivery !== false ? `<label class="sys-chip"><input type="radio" name="mode" value="delivery" checked><span>${esc(L(c, 'delivery'))}</span></label>` : '', d.pickup !== false ? `<label class="sys-chip"><input type="radio" name="mode" value="pickup"${d.delivery === false ? ' checked' : ''}><span>${esc(L(c, 'pickup'))}</span></label>` : ''].join('');
      const conf = { items: items.map((p) => ({ name: p.name, p: +p.price || 0, old: +p.oldPrice || 0, cat: p.category || '', sizes: String(p.sizes || '').split(',').map((x) => x.trim()).filter(Boolean), colors: String(p.colors || '').split(',').map((x) => x.trim()).filter(Boolean), desc: p.desc || '', isNew: !!p.isNew, out: !!p.soldOut })), cur, fee: +d.fee || 0, min: +d.minimum || 0, title: d.title };
      return `<section class="sec sys shop" id="${c.id}" data-sid="${s.id}"><div class="wrap">${head(s, c, true)}
<form class="sys-order" data-shop novalidate${cfg(conf)}>${hp}<div class="shop-bar"><div class="shop-cats">${chips}</div><label class="shop-sort"><span>${esc(L(c, 'sortLbl'))}</span><select data-sort><option value="0">${esc(L(c, 'sortRel'))}</option><option value="1">${esc(L(c, 'sortLow'))}</option><option value="2">${esc(L(c, 'sortHigh'))}</option></select></label></div>
<div class="shop-grid">${cards}</div>
<div class="shop-qv" data-qv hidden></div>
<div class="ord-bar" data-bar hidden><span data-cnt></span><b data-total></b><button type="button" class="btn btn-primary" data-open-co>${esc(L(c, 'checkoutBtn'))}</button></div>
<div class="sys-card ord-co" data-co hidden><div class="sys-step">${st(1, L(c, 'bag'))}<div class="ord-cart" data-cart></div></div>
<div class="sys-step">${st(2, L(c, 'delivery') + ' / ' + L(c, 'pickup'))}<div class="sys-chips">${seg}</div><label style="margin-top:12px" data-addr>${esc(L(c, 'address'))}<input name="addr" maxlength="200" autocomplete="street-address"></label>${pay.length ? `<label style="margin-top:12px">${esc(L(c, 'payment'))}<select name="pay">${pay.map((p) => `<option>${esc(p)}</option>`).join('')}</select></label>` : ''}</div>
${who(c, 3)}${tail(c, d.button)}${done}</div></form></div></section>`;
    };

    R.calc = (s, site, c) => {
      const d = s.data;
      const cur = d.currency || F.i18n.info(c.lang).cur;
      const opts = (d.options || []).map((o, i) => `<label class="sys-svc"><input type="radio" name="opt" value="${i}"${i === 0 ? ' checked' : ''}><span>${T(c, `options.${i}.name`, o.name, 'b')}<small>${esc(fmtMoney(c, cur, +o.price || 0))} / ${esc(d.measure || '')}</small></span></label>`).join('');
      const ex = (d.extras || []).map((o, i) => `<label class="sys-chip"><input type="checkbox" name="ex" value="${i}"><span>+ ${esc(o.name)} (${esc(fmtMoney(c, cur, +o.price || 0))})</span></label>`).join('');
      const conf = { options: (d.options || []).map((o) => ({ name: o.name, p: +o.price || 0 })), extras: (d.extras || []).map((o) => ({ name: o.name, p: +o.price || 0 })), base: +d.base || 0, unit: d.measure || '', what: d.question || '', cur, title: d.title };
      const mn = +d.min || 1, mx = Math.max(mn + 1, +d.max || 100), sv = Math.min(mx, Math.max(mn, +d.startAt || mn));
      let n = 1;
      return `<section class="sec sys" id="${c.id}" data-sid="${s.id}"><div class="wrap sys-wrap">${head(s, c)}<form class="sys-card" data-calc novalidate${cfg(conf)} data-r="scale">${hp}
<div class="sys-step">${st(n++, L(c, 'chooseOption'))}<div class="sys-svcs">${opts}</div></div>
<div class="sys-step">${st(n++, d.question || '')}<div class="calc-range"><input type="range" name="qty" min="${mn}" max="${mx}" step="${Math.max(1, +d.jump || 1)}" value="${sv}" aria-label="${esc(d.question || '')}"><output data-qty>${sv} ${esc(d.measure || '')}</output></div></div>
${ex ? `<div class="sys-step">${st(n++, L(c, 'extrasLbl'))}<div class="sys-chips">${ex}</div></div>` : ''}
<div class="calc-total"><span>${esc(L(c, 'estimate'))}</span><b data-total></b>${d.note ? T(c, 'note', d.note, 'small') : ''}</div>
${who(c, n++)}${tail(c, d.button)}${done}</form></div></section>`;
    };

    const FT = { texto: 'text', telefone: 'tel', 'e-mail': 'email', email: 'email', número: 'number', numero: 'number', data: 'date' };
    R.form = (s, site, c) => {
      const d = s.data;
      const fields = (d.fields || [])
        .map((f, i) => {
          const t = String(f.type || 'texto').toLowerCase().trim();
          const req = f.required ? ' required' : '';
          const lab = esc(f.label || '') + (f.required ? ' *' : '');
          const opts = String(f.options || '').split(',').map((x) => x.trim()).filter(Boolean);
          if (/longo|textarea|mensagem/.test(t)) return `<label>${lab}<textarea name="f${i}" rows="3" maxlength="1500"${req}></textarea></label>`;
          if (/op[cç]/.test(t) && opts.length) return `<label>${lab}<select name="f${i}"${req}><option value="">—</option>${opts.map((o) => `<option>${esc(o)}</option>`).join('')}</select></label>`;
          if (/caix|check|sim\/n/.test(t)) return `<label class="sys-chip ff-check"><input type="checkbox" name="f${i}" value="✓"${req}><span>${lab}</span></label>`;
          if (/nota|estrela|rating/.test(t)) return `<div class="ff-rate"><span>${lab}</span><input type="hidden" name="f${i}"${req}><div class="stars" data-stars="f${i}">${[1, 2, 3, 4, 5].map((k) => `<button type="button" data-star="${k}" aria-label="${k}">★</button>`).join('')}</div></div>`;
          return `<label>${lab}<input name="f${i}" type="${FT[t] || 'text'}" maxlength="200"${req}></label>`;
        })
        .join('');
      const conf = { fields: (d.fields || []).map((f) => ({ label: f.label, type: String(f.type || 'texto').toLowerCase(), req: !!f.required })), title: d.waTitle || d.title, success: d.success || '' };
      return `<section class="sec sys" id="${c.id}" data-sid="${s.id}"><div class="wrap sys-wrap">${head(s, c)}<form class="sys-card ff" data-fform novalidate${cfg(conf)} data-r="scale">${hp}<div class="ff-fields">${fields}</div>${tail(c, d.button)}${done}</form></div></section>`;
    };

    R.chat = (s, site, c) => {
      const d = s.data;
      const conf = { qa: (d.qa || []).filter((x) => x.q && x.a).map((x) => ({ q: x.q, a: x.a, keys: x.keys || '' })), greeting: d.greeting || '', fallback: d.fallback || '', title: d.title || '' };
      return `<div class="chatw" data-sid="${s.id}" data-chatw${cfg(conf)}><button type="button" class="cw-btn" aria-label="${esc(d.title || L(c, 'chatTitle'))}">${I('message')}</button><div class="cw-p" hidden role="dialog" aria-label="${esc(d.title || '')}"><div class="cw-h"><span class="cw-dot"></span><div><b>${T(c, 'title', d.title || L(c, 'chatTitle'))}</b><small>${esc(L(c, 'online'))}</small></div><button type="button" class="cw-x" aria-label="${esc(L(c, 'close'))}">${I('x')}</button></div><div class="cw-log" aria-live="polite"></div><div class="cw-chips"></div><div class="cw-f"><input maxlength="300" placeholder="${esc(L(c, 'chatPh'))}" aria-label="${esc(L(c, 'chatPh'))}"><button type="button" aria-label="${esc(L(c, 'send'))}">${I('arrow-right')}</button></div></div></div>`;
    };
  }

  S.CSS += `
.hp{position:absolute!important;left:-9999px!important;width:1px!important;height:1px!important;opacity:0!important}
.shop-bar{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:22px}
.shop-cats{display:flex;gap:8px;flex-wrap:wrap}
.shop-cats button{border:1px solid var(--line);background:transparent;color:var(--text);border-radius:999px;padding:9px 16px;font-size:13.5px;cursor:pointer;transition:background .25s,border-color .25s}
.shop-cats button.on{background:var(--text);color:var(--bg);border-color:var(--text)}
.shop-sort{display:flex!important;align-items:center;gap:10px!important}
.shop-sort select{width:auto!important;padding:9px 12px!important;font-size:14px!important}
.shop-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(46%,240px),1fr));gap:clamp(12px,2vw,24px)}
.shop-it[hidden]{display:none!important}
.shop-img{position:relative;display:block;width:100%;aspect-ratio:4/5;border:0;padding:0;border-radius:var(--r);overflow:hidden;cursor:pointer;background:var(--surface)}
.shop-img .media{position:absolute;inset:0}
.shop-img img{transition:transform .8s var(--ease)}
.shop-it:hover .shop-img img{transform:scale(1.05)}
.shop-it.out .shop-img img{filter:grayscale(1);opacity:.6}
.shop-tag{position:absolute;left:10px;top:10px;background:var(--accent);color:var(--on-accent);font-family:var(--fl);font-size:10.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;padding:6px 9px;border-radius:999px}
.shop-tag.out{background:#111;color:#fff}
.shop-tx{display:grid;gap:4px;padding:12px 2px 4px}
.shop-tx b{font-weight:600;font-size:15px;line-height:1.3}
.shop-pr{font-weight:600;color:var(--text);display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}
.shop-pr s{color:var(--muted);font-weight:400;font-size:13.5px}
.shop-qv{position:fixed;inset:0;z-index:210;background:rgba(0,0,0,.6);display:grid;place-items:center;padding:16px;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.shop-qv[hidden]{display:none!important}
.qv-in{position:relative;width:min(860px,100%);max-height:calc(100dvh - 32px);overflow:auto;background:var(--surface);color:var(--text);border-radius:calc(var(--r) + 8px);display:grid;grid-template-columns:1fr 1fr}
.qv-img{aspect-ratio:4/5;background:var(--bg);overflow:hidden}
.qv-img img{width:100%;height:100%;object-fit:cover}
.qv-tx{padding:clamp(20px,3vw,34px);display:grid;gap:14px;align-content:start}
.qv-tx h3{font-family:var(--fd);font-size:clamp(24px,2.6vw,32px);line-height:1.1}
.qv-tx p{color:var(--muted);font-size:15px}
.qv-x{position:absolute;right:10px;top:10px;width:38px;height:38px;border-radius:50%;border:0;background:rgba(0,0,0,.55);color:#fff;cursor:pointer;display:grid;place-items:center;z-index:2}
.qv-x svg{width:18px;height:18px}
.qv-q{display:flex;align-items:center;gap:12px}
@media(max-width:700px){.qv-in{grid-template-columns:1fr}.qv-img{aspect-ratio:1}}
.calc-range{display:flex;align-items:center;gap:16px}
.calc-range input{flex:1;accent-color:var(--accent);padding:0!important;border:0!important}
.calc-range output{min-width:110px;text-align:right;font-weight:600;font-variant-numeric:tabular-nums}
.calc-total{display:grid;gap:4px;padding:18px;border-radius:calc(var(--r)*.6 + 6px);background:color-mix(in srgb,var(--accent) 12%,transparent);border:1px solid color-mix(in srgb,var(--accent) 35%,transparent)}
.calc-total span{font-family:var(--fl);font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.calc-total b{font-family:var(--fd);font-size:clamp(30px,3.6vw,46px);line-height:1.05}
.calc-total small{color:var(--muted);font-size:12.5px}
.ff-fields{display:grid;gap:14px}
.ff-check span{display:block;border-radius:12px!important}
.ff-rate{display:grid;gap:8px;font-size:13px;color:var(--muted);font-family:var(--fl)}
.stars{display:flex;gap:6px}
.stars button{font-size:30px;line-height:1;border:0;background:transparent;color:var(--line);cursor:pointer;padding:0 2px;transition:color .2s,transform .2s}
.stars button.on{color:#f5b301}
.stars button:hover{transform:scale(1.12)}
.chatw{position:fixed;right:22px;bottom:92px;z-index:70}
.cw-btn{width:56px;height:56px;border-radius:50%;border:0;background:var(--primary);color:var(--on-primary);display:grid;place-items:center;cursor:pointer;box-shadow:0 16px 40px -14px rgba(0,0,0,.6);transition:transform .3s var(--ease)}
.cw-btn:hover{transform:scale(1.06)}
.cw-btn svg{width:24px;height:24px}
.cw-p{position:absolute;right:0;bottom:68px;width:min(360px,calc(100vw - 32px));height:min(520px,calc(100dvh - 140px));background:var(--surface);color:var(--text);border:1px solid var(--border);border-radius:20px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 70px -20px rgba(0,0,0,.55)}
.cw-p[hidden]{display:none}
.cw-h{display:flex;align-items:center;gap:10px;padding:14px 14px 14px 16px;border-bottom:1px solid var(--line)}
.cw-h div{flex:1;display:grid;line-height:1.25}
.cw-h small{color:var(--muted);font-size:12px}
.cw-dot{width:10px;height:10px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 4px rgba(34,197,94,.18)}
.cw-x{width:34px;height:34px;border:0;background:transparent;color:var(--muted);cursor:pointer;display:grid;place-items:center}
.cw-x svg{width:18px;height:18px}
.cw-log{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:8px}
.cw-m{max-width:85%;padding:10px 13px;border-radius:16px;font-size:14.5px;line-height:1.45;white-space:pre-wrap}
.cw-m.bot{background:color-mix(in srgb,var(--text) 8%,transparent);border-bottom-left-radius:6px;align-self:flex-start}
.cw-m.me{background:var(--primary);color:var(--on-primary);border-bottom-right-radius:6px;align-self:flex-end}
.cw-m a{display:inline-block;margin-top:8px;background:#25d366;color:#05230f;font-weight:700;padding:8px 12px;border-radius:999px}
.cw-chips{display:flex;gap:6px;overflow-x:auto;padding:0 12px 10px;scrollbar-width:none}
.cw-chips button{flex:none;border:1px solid var(--line);background:transparent;color:var(--text);border-radius:999px;padding:7px 12px;font-size:12.5px;cursor:pointer}
.cw-f{display:flex;gap:8px;padding:10px;border-top:1px solid var(--line)}
.cw-f input{flex:1;min-width:0;background:transparent;border:1px solid var(--line);border-radius:999px;padding:11px 14px;font-size:15px;color:var(--text);outline:none}
.cw-f button{width:44px;height:44px;border-radius:50%;border:0;background:var(--primary);color:var(--on-primary);display:grid;place-items:center;cursor:pointer;flex:none}
.cw-f button svg{width:18px;height:18px}
body.has-demo .chatw{bottom:150px}
@media(max-width:640px){body.has-demo .chatw{bottom:196px}}
`;

  register();
  F.sys2 = { CATS, FORMS, CALC };
})();
