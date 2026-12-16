/* Forja — idiomas dos sites gerados (português, inglês e espanhol).
   Traduz tudo o que é fixo no site: menus, botões, formulários, sistemas
   (agendamento, pedidos, orçamento), compartilhar e a faixa de demonstração. */
(function () {
  'use strict';
  const F = (window.F = window.F || {});

  const LANGS = {
    'pt-BR': { name: 'Português', flag: 'BR', locale: 'pt-BR', cur: 'R$' },
    en: { name: 'English', flag: 'US', locale: 'en-US', cur: 'US$' },
    es: { name: 'Español', flag: 'ES', locale: 'es-ES', cur: '$' },
  };
  const IDX = { 'pt-BR': 0, en: 1, es: 2 };

  // [português, inglês, espanhol]
  const S = {
    // site
    waHello: ['Olá! Vim pelo site e gostaria de mais informações.', "Hi! I found your website and I'd like more information.", '¡Hola! Vi su sitio web y me gustaría más información.'],
    waInterest: ['Olá! Tenho interesse em: ', "Hi! I'm interested in: ", '¡Hola! Me interesa: '],
    contact: ['Contato', 'Contact', 'Contacto'],
    openMenu: ['Abrir menu', 'Open menu', 'Abrir menú'],
    mainNav: ['Principal', 'Main', 'Principal'],
    scrollHint: ['Role para explorar', 'Scroll to explore', 'Desliza para explorar'],
    prev: ['Anterior', 'Previous', 'Anterior'],
    next: ['Próximo', 'Next', 'Siguiente'],
    option: ['Opção', 'Option', 'Opción'],
    wantMore: ['Quero saber mais', 'Tell me more', 'Quiero saber más'],
    dragRotate: ['Arraste para girar', 'Drag to rotate', 'Arrastra para girar'],
    popular: ['Mais escolhido', 'Most popular', 'Más elegido'],
    choose: ['Escolher', 'Choose', 'Elegir'],
    phone: ['Telefone', 'Phone', 'Teléfono'],
    email: ['E-mail', 'Email', 'Correo'],
    address: ['Endereço', 'Address', 'Dirección'],
    hours: ['Horário', 'Hours', 'Horario'],
    fillForm: ['Preencha o formulário ao lado', 'Fill in the form', 'Completa el formulario'],
    map: ['Mapa', 'Map', 'Mapa'],
    yourName: ['Seu nome', 'Your name', 'Tu nombre'],
    namePh: ['Como podemos te chamar?', 'What should we call you?', '¿Cómo te llamamos?'],
    contactField: ['WhatsApp ou e-mail', 'WhatsApp or email', 'WhatsApp o correo'],
    contactPh: ['Para retornarmos', 'So we can get back to you', 'Para responderte'],
    message: ['Mensagem', 'Message', 'Mensaje'],
    messagePh: ['Conte o que você precisa', 'Tell us what you need', 'Cuéntanos qué necesitas'],
    sendMsg: ['Enviar mensagem', 'Send message', 'Enviar mensaje'],
    thanks: ['Obrigado! Abrimos seu app de mensagens para concluir o envio.', 'Thank you! We opened your messaging app to finish sending.', '¡Gracias! Abrimos tu app de mensajes para completar el envío.'],
    thanksDb: ['Obrigado! Recebemos sua mensagem e vamos responder em breve.', 'Thank you! We got your message and will reply soon.', '¡Gracias! Recibimos tu mensaje y responderemos pronto.'],
    rights: ['Todos os direitos reservados.', 'All rights reserved.', 'Todos los derechos reservados.'],
    rating: ['avaliação dos clientes', 'customer rating', 'valoración de clientes'],
    chatWa: ['Conversar no WhatsApp', 'Chat on WhatsApp', 'Chatear por WhatsApp'],
    in: [' em ', ' in ', ' en '],
    formHello: ['Olá! Meu nome é ', 'Hi! My name is ', '¡Hola! Me llamo '],
    formContact: ['Contato: ', 'Contact: ', 'Contacto: '],
    formSubject: ['Contato pelo site', 'Website contact', 'Contacto desde el sitio'],
    // sistemas
    service: ['Serviço', 'Service', 'Servicio'],
    room: ['Acomodação', 'Room', 'Habitación'],
    day: ['Dia', 'Day', 'Día'],
    time: ['Horário', 'Time', 'Hora'],
    today: ['Hoje', 'Today', 'Hoy'],
    tomorrow: ['Amanhã', 'Tomorrow', 'Mañana'],
    chooseService: ['Escolha o serviço', 'Choose a service', 'Elige el servicio'],
    chooseRoom: ['Escolha a acomodação', 'Choose a room', 'Elige la habitación'],
    chooseDates: ['Escolha as datas', 'Choose your dates', 'Elige las fechas'],
    howMany: ['Quantas pessoas?', 'How many people?', '¿Cuántas personas?'],
    chooseItems: ['Escolha os itens', 'Choose your items', 'Elige los productos'],
    perPerson: ['por pessoa', 'per person', 'por persona'],
    onRequest: ['Sob consulta', 'On request', 'A consultar'],
    dateSoon: ['A data de saída precisa ser depois da entrada.', 'Check-out must be after check-in.', 'La salida debe ser después de la entrada.'],
    datePast: ['A data de entrada já passou. Escolha hoje ou um dia depois.', 'The check-in date has passed. Choose today or a later day.', 'La fecha de entrada ya pasó. Elige hoy o un día posterior.'],
    chooseDay: ['Escolha o dia', 'Choose a day', 'Elige el día'],
    chooseTime: ['Escolha o horário', 'Choose a time', 'Elige la hora'],
    pickDayFirst: ['Escolha um dia para ver os horários.', 'Pick a day to see the times.', 'Elige un día para ver los horarios.'],
    noSlots: ['Sem horários livres neste dia. Tente outro.', 'No free times on this day. Try another.', 'No hay horarios libres este día. Prueba otro.'],
    loadingSlots: ['Carregando horários…', 'Loading times…', 'Cargando horarios…'],
    yourData: ['Seus dados', 'Your details', 'Tus datos'],
    phoneWa: ['WhatsApp / telefone', 'WhatsApp / phone', 'WhatsApp / teléfono'],
    notes: ['Observações', 'Notes', 'Observaciones'],
    notesPh: ['Algo que devemos saber?', 'Anything we should know?', '¿Algo que debamos saber?'],
    people: ['Pessoas', 'People', 'Personas'],
    guests: ['Hóspedes', 'Guests', 'Huéspedes'],
    checkin: ['Entrada', 'Check-in', 'Entrada'],
    checkout: ['Saída', 'Check-out', 'Salida'],
    nights: ['noites', 'nights', 'noches'],
    night: ['noite', 'night', 'noche'],
    nightsLbl: ['Noites', 'Nights', 'Noches'],
    perNight: ['por noite', 'per night', 'por noche'],
    min: ['min', 'min', 'min'],
    total: ['Total', 'Total', 'Total'],
    summary: ['Resumo', 'Summary', 'Resumen'],
    confirm: ['Confirmar', 'Confirm', 'Confirmar'],
    sending: ['Enviando…', 'Sending…', 'Enviando…'],
    missing: ['Complete: ', 'Please fill in: ', 'Completa: '],
    taken: ['Esse horário acabou de ser reservado. Escolha outro, por favor.', 'That time was just booked. Please choose another.', 'Ese horario acaba de reservarse. Elige otro, por favor.'],
    booked: ['Pedido de agendamento enviado!', 'Booking request sent!', '¡Solicitud de reserva enviada!'],
    bookedTxt: ['Vamos confirmar pelo WhatsApp. Guarde o resumo abaixo.', "We'll confirm on WhatsApp. Keep the summary below.", 'Confirmaremos por WhatsApp. Guarda el resumen.'],
    addCal: ['Salvar na agenda', 'Add to calendar', 'Guardar en el calendario'],
    openWa: ['Abrir WhatsApp', 'Open WhatsApp', 'Abrir WhatsApp'],
    newBooking: ['Novo agendamento', 'New booking', 'Nueva cita'],
    newTable: ['Nova reserva de mesa', 'New table reservation', 'Nueva reserva de mesa'],
    newStay: ['Nova reserva de estadia', 'New stay reservation', 'Nueva reserva de estancia'],
    newOrder: ['Novo pedido', 'New order', 'Nuevo pedido'],
    newQuote: ['Pedido de orçamento', 'Quote request', 'Solicitud de presupuesto'],
    noContact: ['Este site ainda não tem WhatsApp configurado.', "This site doesn't have WhatsApp set up yet.", 'Este sitio aún no tiene WhatsApp configurado.'],
    again: ['Fazer outro', 'Make another', 'Hacer otro'],
    add: ['Adicionar', 'Add', 'Agregar'],
    cart: ['Seu pedido', 'Your order', 'Tu pedido'],
    items: ['itens', 'items', 'artículos'],
    item1: ['item', 'item', 'artículo'],
    checkoutBtn: ['Finalizar pedido', 'Checkout', 'Finalizar pedido'],
    emptyCart: ['Seu carrinho está vazio.', 'Your cart is empty.', 'Tu carrito está vacío.'],
    delivery: ['Entrega', 'Delivery', 'Entrega'],
    pickup: ['Retirada', 'Pickup', 'Recoger'],
    deliveryFee: ['Taxa de entrega', 'Delivery fee', 'Costo de envío'],
    minOrder: ['Pedido mínimo', 'Minimum order', 'Pedido mínimo'],
    payment: ['Pagamento', 'Payment', 'Pago'],
    subtotal: ['Subtotal', 'Subtotal', 'Subtotal'],
    ordered: ['Pedido enviado!', 'Order sent!', '¡Pedido enviado!'],
    orderedTxt: ['Recebemos seu pedido. Vamos confirmar pelo WhatsApp.', "We got your order. We'll confirm on WhatsApp.", 'Recibimos tu pedido. Confirmaremos por WhatsApp.'],
    whatNeed: ['O que você precisa?', 'What do you need?', '¿Qué necesitas?'],
    urgency: ['Para quando?', 'When do you need it?', '¿Para cuándo?'],
    urg1: ['O quanto antes', 'As soon as possible', 'Lo antes posible'],
    urg2: ['Nos próximos 30 dias', 'Within 30 days', 'En los próximos 30 días'],
    urg3: ['Só pesquisando', 'Just researching', 'Solo estoy investigando'],
    describe: ['Descreva o que você precisa', 'Describe what you need', 'Describe lo que necesitas'],
    quoted: ['Pedido de orçamento enviado!', 'Quote request sent!', '¡Solicitud enviada!'],
    quotedTxt: ['Vamos responder com uma proposta em breve.', "We'll get back to you with a proposal soon.", 'Te responderemos con una propuesta pronto.'],
    name: ['Nome', 'Name', 'Nombre'],
    // compartilhar
    share: ['Compartilhar', 'Share', 'Compartir'],
    shareTitle: ['Compartilhe este site', 'Share this website', 'Comparte este sitio'],
    copyLink: ['Copiar link', 'Copy link', 'Copiar enlace'],
    copied: ['Link copiado!', 'Link copied!', '¡Enlace copiado!'],
    qrHint: ['Aponte a câmera para abrir o site', 'Point your camera to open the site', 'Apunta la cámara para abrir el sitio'],
    moreApps: ['Mais apps', 'More apps', 'Más apps'],
    close: ['Fechar', 'Close', 'Cerrar'],
    shareMsg: ['Olha que site legal: ', 'Check out this website: ', 'Mira este sitio: '],
    shareTitleApp: ['Compartilhe este app', 'Share this app', 'Comparte esta app'],
    shareMsgApp: ['Olha que app legal: ', 'Check out this app: ', 'Mira esta app: '],
    // demonstração
    demoTag: ['Demonstração', 'Demo', 'Demostración'],
    demoTxt: ['Prévia criada por {agency}. Este ainda não é o site oficial de {name}.', 'Preview made by {agency}. This is not yet the official website of {name}.', 'Vista previa creada por {agency}. Este aún no es el sitio oficial de {name}.'],
    demoTxt2: ['Prévia de site. Este ainda não é o site oficial de {name}.', 'Website preview. This is not yet the official website of {name}.', 'Vista previa. Este aún no es el sitio oficial de {name}.'],
    demoCta: ['Quero este site', 'I want this website', 'Quiero este sitio'],
    all: ['Todos', 'All', 'Todos'],
    newOnly: ['Novidades', 'New in', 'Novedades'],
    newTag: ['Novo', 'New', 'Nuevo'],
    soldOutTag: ['Esgotado', 'Sold out', 'Agotado'],
    sortLbl: ['Ordenar', 'Sort', 'Ordenar'],
    sortRel: ['Destaques', 'Featured', 'Destacados'],
    sortLow: ['Menor preço', 'Lowest price', 'Menor precio'],
    sortHigh: ['Maior preço', 'Highest price', 'Mayor precio'],
    bag: ['Sua sacola', 'Your bag', 'Tu bolsa'],
    size: ['Tamanho', 'Size', 'Talla'],
    color: ['Cor', 'Color', 'Color'],
    qty: ['Quantidade', 'Quantity', 'Cantidad'],
    addBag: ['Adicionar à sacola', 'Add to bag', 'Agregar a la bolsa'],
    added: ['Na sacola ✓', 'In your bag ✓', 'En la bolsa ✓'],
    pickSize: ['Escolha o tamanho', 'Choose a size', 'Elige la talla'],
    chooseOption: ['Escolha a opção', 'Choose an option', 'Elige la opción'],
    extrasLbl: ['Adicionais', 'Add-ons', 'Adicionales'],
    estimate: ['Estimativa', 'Estimate', 'Estimación'],
    newCalc: ['Nova simulação de orçamento', 'New price estimate', 'Nueva simulación'],
    calcDone: ['Simulação enviada!', 'Estimate sent!', '¡Simulación enviada!'],
    calcDoneTxt: ['Vamos confirmar os detalhes e o valor final com você.', 'We will confirm the details and final price with you.', 'Confirmaremos los detalles y el precio final contigo.'],
    newForm: ['Novo formulário', 'New form', 'Nuevo formulario'],
    formDone: ['Enviado! Obrigado.', 'Sent! Thank you.', '¡Enviado! Gracias.'],
    appBar: ['Instale o app {name} no seu celular.', 'Install the {name} app on your phone.', 'Instala la app {name} en tu celular.'],
    appInstall: ['Instalar', 'Install', 'Instalar'],
    home: ['Início', 'Home', 'Inicio'],
    auEnter: ['Entrar', 'Sign in', 'Entrar'],
    appInstallFull: ['Instalar app', 'Install app', 'Instalar app'],
    appOffline: ['Sem internet. O app continua abrindo; os envios funcionam quando a internet voltar.', 'No internet. The app still opens; sending works again when you are back online.', 'Sin internet. La app sigue abriendo; los envíos funcionan cuando vuelva la conexión.'],
    teamArea: ['Área da equipe', 'Team area', 'Área del equipo'],
    notices: ['Avisos', 'Notices', 'Avisos'],
    appIos: ['No iPhone: toque em Compartilhar e depois em “Adicionar à Tela de Início”.', 'On iPhone: tap Share, then “Add to Home Screen”.', 'En iPhone: toca Compartir y luego “Agregar a inicio”.'],
    appOther: ['No Chrome: menu ⋮ → “Instalar app” ou “Adicionar à tela inicial”.', 'In Chrome: menu ⋮ → “Install app” or “Add to Home screen”.', 'En Chrome: menú ⋮ → “Instalar app” o “Agregar a inicio”.'],
    privacyFoot: ['Privacidade: os dados enviados pelo site são usados só para responder a sua solicitação (LGPD).', 'Privacy: data sent through this site is only used to answer your request.', 'Privacidad: los datos enviados solo se usan para responder tu solicitud.'],
    privacy: ['Seus dados são usados só para responder você.', 'Your details are only used to reply to you.', 'Tus datos solo se usan para responderte.'],
    formDoneTxt: ['Recebemos suas respostas e vamos falar com você em breve.', 'We got your answers and will get back to you soon.', 'Recibimos tus respuestas y te contactaremos pronto.'],
    chatTitle: ['Atendimento', 'Support', 'Atención'],
    online: ['Respondemos na hora', 'Instant answers', 'Respuestas al instante'],
    chatPh: ['Escreva sua pergunta…', 'Type your question…', 'Escribe tu pregunta…'],
    send: ['Enviar', 'Send', 'Enviar'],
    talkHuman: ['Falar no WhatsApp', 'Chat on WhatsApp', 'Hablar por WhatsApp'],
    tooMany: ['Muitos envios seguidos. Espere alguns minutos, por favor.', 'Too many submissions in a row. Please wait a few minutes.', 'Demasiados envíos seguidos. Espera unos minutos, por favor.'],
    demoWa: ['Olá! Vi a demonstração do site de {name} e quero saber mais.', 'Hi! I saw the website demo for {name} and want to know more.', '¡Hola! Vi la demostración del sitio de {name} y quiero saber más.'],
  };

  // rótulos que o gerador grava no site (o usuário pode editar depois)
  const G = {
    about: ['Sobre', 'About', 'Nosotros'],
    experience: ['A experiência', 'The experience', 'La experiencia'],
    manifesto: ['Manifesto', 'Manifesto', 'Manifiesto'],
    startEnd: ['Do começo ao fim', 'From start to finish', 'De principio a fin'],
    explore: ['Explore', 'Explore', 'Explora'],
    featured: ['Destaque', 'Featured', 'Destacado'],
    gallery: ['Galeria', 'Gallery', 'Galería'],
    prices: ['Preços', 'Prices', 'Precios'],
    plans: ['Planos', 'Plans', 'Planes'],
    choosePlan: ['Escolha o plano ideal para você.', 'Choose the right plan for you.', 'Elige el plan ideal para ti.'],
    process: ['Processo', 'Process', 'Proceso'],
    contact: ['Contato', 'Contact', 'Contacto'],
    team: ['Equipe', 'Team', 'Equipo'],
    testimonials: ['Depoimentos', 'Testimonials', 'Testimonios'],
    faq: ['Dúvidas', 'FAQ', 'Preguntas'],
    scrollHint: ['Role para explorar', 'Scroll to explore', 'Desliza para explorar'],
    testiTitle: ['Quem conhece, recomenda', 'Loved by our clients', 'Quien nos conoce, nos recomienda'],
    teamTitle: ['Quem faz acontecer', 'The people behind it', 'Quienes lo hacen posible'],
    faqTitle: ['Perguntas frequentes', 'Frequently asked questions', 'Preguntas frecuentes'],
    ctTitle: ['Vamos conversar?', "Let's talk", '¿Hablamos?'],
    ctText: ['Fale com a gente pelo canal que preferir. Respondemos rápido.', 'Reach us on whichever channel you prefer. We reply fast.', 'Escríbenos por el canal que prefieras. Respondemos rápido.'],
    ctHours: ['Seg a sex, 9h–18h · Sáb, 9h–13h', 'Mon–Fri, 9am–6pm · Sat, 9am–1pm', 'Lun a vie, 9–18 h · Sáb, 9–13 h'],
  };
  const ROLES = [['Fundador(a)', 'Founder', 'Fundador(a)'], ['Diretor(a)', 'Director', 'Director(a)'], ['Especialista sênior', 'Senior specialist', 'Especialista sénior'], ['Coordenador(a)', 'Coordinator', 'Coordinador(a)'], ['Atendimento', 'Customer care', 'Atención al cliente'], ['Gerente de projetos', 'Project manager', 'Gerente de proyectos']];
  const NAV = {
    about: ['Sobre', 'About', 'Nosotros'],
    pages: ['Experiência', 'Experience', 'Experiencia'],
    manifesto: ['Manifesto', 'Manifesto', 'Manifiesto'],
    scrub: ['Processo', 'Process', 'Proceso'],
    services: ['Serviços', 'Services', 'Servicios'],
    story: ['Experiência', 'Experience', 'Experiencia'],
    selector: ['Explorar', 'Explore', 'Explorar'],
    product: ['Destaque', 'Featured', 'Destacado'],
    gallery: ['Galeria', 'Gallery', 'Galería'],
    gallery3d: ['Galeria', 'Gallery', 'Galería'],
    catalog: ['Preços', 'Prices', 'Precios'],
    pricing: ['Planos', 'Plans', 'Planes'],
    process: ['Como funciona', 'How it works', 'Cómo funciona'],
    testimonials: ['Depoimentos', 'Reviews', 'Opiniones'],
    team: ['Equipe', 'Team', 'Equipo'],
    faq: ['Dúvidas', 'FAQ', 'Preguntas'],
    contact: ['Contato', 'Contact', 'Contacto'],
    booking: ['Agendar', 'Book', 'Reservar'],
    order: ['Pedir', 'Order', 'Pedir'],
    quote: ['Orçamento', 'Quote', 'Presupuesto'],
  };

  const code = (lang) => {
    const l = String(lang || 'pt-BR');
    if (l in IDX) return l;
    if (/^pt/i.test(l)) return 'pt-BR';
    if (/^es/i.test(l)) return 'es';
    return 'en';
  };
  const idx = (lang) => IDX[code(lang)];
  function t(lang, key, vars) {
    const row = S[key] || G[key];
    let s = row ? row[idx(lang)] : key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
    return s;
  }
  const g = (lang, key) => (G[key] ? G[key][idx(lang)] : key);
  const nav = (lang, type) => (NAV[type] ? NAV[type][idx(lang)] : '');
  // pacote só com as frases do idioma escolhido (vai dentro do site publicado)
  function pack(lang) {
    const i = idx(lang);
    const out = {};
    for (const k in S) out[k] = S[k][i];
    return out;
  }
  const info = (lang) => LANGS[code(lang)];
  const roles = (lang) => ROLES.map((r) => r[idx(lang)]);
  // troca os rótulos que o gerador escreveu (menu, “Sobre”, “Contato”…) para outro idioma,
  // sem mexer no que a pessoa escreveu à mão
  function relabel(site, from, to) {
    const a = idx(from),
      b = idx(to);
    if (a === b) return;
    const sw = (obj, key, row) => {
      if (row && obj[key] === row[a]) obj[key] = row[b];
    };
    const lab = { about: 'about', pages: 'experience', story: 'experience', manifesto: 'manifesto', scrub: 'startEnd', selector: 'explore', product: 'featured', gallery: 'gallery', gallery3d: 'gallery', catalog: 'prices', pricing: 'plans', process: 'process', testimonials: 'testimonials', team: 'team', faq: 'faq', contact: 'contact' };
    const titles = { testimonials: 'testiTitle', team: 'teamTitle', faq: 'faqTitle', contact: 'ctTitle' };
    site.sections.forEach((s) => {
      const d = s.data || {};
      sw(d, 'nav', NAV[s.type]);
      sw(d, 'label', G[lab[s.type]]);
      sw(d, 'title', G[titles[s.type]]);
      if (s.type === 'hero') sw(d, 'hint', G.scrollHint);
      if (s.type === 'pricing') sw(d, 'subtitle', G.choosePlan);
      if (s.type === 'contact') {
        sw(d, 'text', G.ctText);
        sw(d, 'hours', G.ctHours);
      }
      if (s.type === 'team') (d.items || []).forEach((it) => ROLES.forEach((r) => it.role === r[a] && (it.role = r[b])));
      if (F.sys && F.sys.TX) {
        const k = s.type === 'booking' ? s.variant || 'agenda' : s.type;
        const tx = F.sys.TX[k];
        if (tx) ['label', 'title', 'subtitle', 'button', 'payment'].forEach((f) => sw(d, f, tx[f]));
        if (s.type === 'order' && d.currency === LANGS[code(from)].cur) d.currency = LANGS[code(to)].cur;
      }
    });
    // nome do nicho (ex.: Barbearia -> Barbershop)
    if (F.i18n.label && site.meta.nicheLabel) {
      const back = F.i18n.label(site.meta.nicheLabel, 'pt-BR');
      if (F.i18n.label(back, from) === site.meta.nicheLabel) site.meta.nicheLabel = F.i18n.label(back, to);
    }
  }

  F.i18n = { LANGS, t, g, nav, pack, code, info, roles, relabel };
})();
