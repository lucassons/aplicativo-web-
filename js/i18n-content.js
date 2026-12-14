/* Forja — textos prontos em inglês e espanhol (sem IA).
   Para sites em outro idioma, o Forja usa este conjunto de textos (serve para qualquer nicho,
   com o nome do nicho traduzido). Com a IA ligada, os textos são escritos sob medida. */
(function () {
  'use strict';
  const F = (window.F = window.F || {});

  const GENERIC = {
    en: {
      hero: { titles: ['{Niche}, done right.', '{Niche}{em_city}, with care in every detail.', '{Niche} with a personal touch.', '{Niche} the way it should be.'], subs: ['{name}: {niche} with personal service and everything agreed upfront.', 'Meet {name} and message us on WhatsApp.'], cta1: 'Contact us', cta2: 'Learn more' },
      about: { title: 'About {name}', text: '{name} works with {niche}{em_city}. Our commitment is to serve you with transparency, a personal touch and care in every detail.', hl: ['Personalized service', 'Everything agreed upfront', 'Message us on WhatsApp'] },
      services: { title: 'What we offer', sub: '{Niche} solutions for you.', items: [['message', 'Personal service', 'You talk to the people who get it done.'], ['edit', 'Quote', 'Price agreed before we start.'], ['calendar', 'Booking', 'Pick the day and time that suit you.'], ['map-pin', 'Where we work', 'Get in touch to confirm your area.'], ['shield', 'Transparency', 'Everything explained, no surprises.'], ['whatsapp', 'WhatsApp', 'Ask us anything by message.']] },
      stats: [[10, '+', 'years of experience'], [5, 'k', 'happy clients'], [98, '%', 'satisfaction'], [24, 'h', 'to reply']],
      story: [['The conversation.', 'First, we understand what you need.', '{q} detail'], ['The work.', 'Care and skill at every step.', '{q} work process'], ['The delivery.', 'Just as we agreed.', '{q} result happy client']],
      selector: { title: 'Choose the best option', sub: 'Compare and find the right one for you.', unit: 'Option', options: [['Essential', 'Essential Plan', 'What you need, done very well.', '{q}'], ['Complete', 'Complete Plan', 'More for those who need more.', '{q} premium'], ['Premium', 'Premium Plan', 'The full, exclusive experience.', '{q} luxury']] },
      product: { title: 'Every detail matters', sub: 'Why we are different.', features: [['Precision', 'Attention to every detail.'], ['Innovation', 'Modern methods and tools.'], ['Trust', 'Transparency from start to finish.'], ['Results', 'Focused on what matters to you.']] },
      pricing: { title: 'Plans', plans: [['Essential', '$99', '/month', ['Standard service', 'Email support'], false], ['Complete', '$199', '/month', ['Everything in Essential', 'Priority service', 'Reports'], true], ['Premium', 'On request', '', ['Custom solution', 'Dedicated manager'], false]] },
      process: { title: 'How it works', steps: [['Contact', 'Reach us on WhatsApp or through the form.'], ['Assessment', 'We understand your needs in detail.'], ['Execution', 'We put everything into practice.'], ['Delivery', 'We check everything with you.']] },
      faq: [['How can I hire you?', 'Contact us on WhatsApp or through the form on this site.'], ['Which areas do you serve?', 'Get in touch to check availability in your area.'], ['What payment methods do you accept?', 'Credit card, bank transfer and other usual methods.']],
      testimonials: [['Excellent service and results beyond expectations.', 'Client'], ['Serious, committed professionals. Highly recommend!', 'Client'], ['I will always come back. 10 out of 10!', 'Loyal client']],
      cta: { title: 'Ready to start?', text: 'Talk to us and get personalized service.', button: 'Talk now' },
      marquee: ['Personal service', 'Everything agreed upfront', 'Message us on WhatsApp'],
    },
    es: {
      hero: { titles: ['{Niche} con cuidado en cada detalle.', '{Niche}{em_city}, bien hecho.', '{Niche} con atención cercana.', '{Niche}, como debe ser.'], subs: ['{name}: {niche} con atención cercana y todo acordado antes.', 'Conoce {name} y escríbenos por WhatsApp.'], cta1: 'Contáctanos', cta2: 'Saber más' },
      about: { title: 'Sobre {name}', text: '{name} trabaja con {niche}{em_city}. Nuestro compromiso es atenderte con transparencia, cercanía y atención a cada detalle.', hl: ['Atención personalizada', 'Todo acordado antes', 'Escríbenos por WhatsApp'] },
      services: { title: 'Lo que ofrecemos', sub: 'Soluciones en {niche} para ti.', items: [['message', 'Atención cercana', 'Hablas con quien resuelve.'], ['edit', 'Presupuesto', 'Precio acordado antes de empezar.'], ['calendar', 'Reservas', 'Elige el día y la hora.'], ['map-pin', 'Dónde atendemos', 'Escríbenos para confirmar tu zona.'], ['shield', 'Transparencia', 'Todo explicado, sin sorpresas.'], ['whatsapp', 'WhatsApp', 'Resuelve tus dudas por mensaje.']] },
      stats: [[10, '+', 'años de experiencia'], [5, 'mil', 'clientes atendidos'], [98, '%', 'de satisfacción'], [24, 'h', 'para responder']],
      story: [['La conversación.', 'Primero, entendemos lo que necesitas.', '{q} detail'], ['El trabajo.', 'Cuidado y técnica en cada etapa.', '{q} work process'], ['La entrega.', 'Tal como lo acordamos.', '{q} result happy client']],
      selector: { title: 'Elige la mejor opción', sub: 'Compara y encuentra la ideal para ti.', unit: 'Opción', options: [['Esencial', 'Plan Esencial', 'Lo necesario, muy bien hecho.', '{q}'], ['Completo', 'Plan Completo', 'Más para quien necesita más.', '{q} premium'], ['Premium', 'Plan Premium', 'Una experiencia completa y exclusiva.', '{q} luxury']] },
      product: { title: 'Cada detalle importa', sub: 'Por qué somos diferentes.', features: [['Precisión', 'Atención a cada detalle.'], ['Innovación', 'Métodos y herramientas actuales.'], ['Confianza', 'Transparencia de principio a fin.'], ['Resultado', 'Enfoque en lo que te importa.']] },
      pricing: { title: 'Planes', plans: [['Esencial', '$ 99', '/mes', ['Atención estándar', 'Soporte por correo'], false], ['Completo', '$ 199', '/mes', ['Todo lo del Esencial', 'Atención prioritaria', 'Informes'], true], ['Premium', 'A consultar', '', ['Solución personalizada', 'Gestor dedicado'], false]] },
      process: { title: 'Cómo funciona', steps: [['Contacto', 'Escríbenos por WhatsApp o por el formulario.'], ['Diagnóstico', 'Entendemos tu necesidad en detalle.'], ['Ejecución', 'Ponemos todo en práctica.'], ['Entrega', 'Revisamos todo contigo.']] },
      faq: [['¿Cómo puedo contratar?', 'Escríbenos por WhatsApp o por el formulario del sitio.'], ['¿En qué zona atienden?', 'Escríbenos para confirmar la disponibilidad en tu zona.'], ['¿Qué formas de pago aceptan?', 'Tarjeta, transferencia y otros medios habituales.']],
      testimonials: [['Atención excelente y un resultado mejor de lo esperado.', 'Cliente'], ['Profesionales serios y comprometidos. ¡Los recomiendo!', 'Cliente'], ['Siempre volveré. ¡Un 10!', 'Cliente fiel']],
      cta: { title: '¿Empezamos?', text: 'Habla con nosotros y recibe atención personalizada.', button: 'Hablar ahora' },
      marquee: ['Atención cercana', 'Todo acordado antes', 'Escríbenos por WhatsApp'],
    },
  };

  // nomes dos nichos: português -> [inglês, espanhol]
  const LABELS = {
    Hospitalidade: ['Hospitality', 'Hospitalidad'], Gastronomia: ['Restaurant', 'Gastronomía'], 'Café & Confeitaria': ['Café & Bakery', 'Café y Pastelería'], 'Bares & Bebidas': ['Bar & Drinks', 'Bares y Bebidas'],
    Saúde: ['Health', 'Salud'], 'Beleza & Estética': ['Beauty & Aesthetics', 'Belleza y Estética'], Barbearia: ['Barbershop', 'Barbería'], 'Fitness & Esporte': ['Fitness & Sports', 'Fitness y Deporte'],
    'Bem-estar': ['Wellness', 'Bienestar'], Imobiliário: ['Real Estate', 'Inmobiliaria'], 'Construção & Engenharia': ['Construction & Engineering', 'Construcción e Ingeniería'], 'Serviços Profissionais': ['Professional Services', 'Servicios Profesionales'],
    Tecnologia: ['Technology', 'Tecnología'], 'Produto & Marca': ['Product & Brand', 'Producto y Marca'], 'Moda & Joias': ['Fashion & Jewelry', 'Moda y Joyas'], 'Criativo & Portfólio': ['Creative & Portfolio', 'Creativo y Portafolio'],
    'Música & Entretenimento': ['Music & Entertainment', 'Música y Entretenimiento'], Educação: ['Education', 'Educación'], 'Eventos & Casamentos': ['Events & Weddings', 'Eventos y Bodas'], 'Turismo & Viagens': ['Tourism & Travel', 'Turismo y Viajes'],
    Automotivo: ['Automotive', 'Automotriz'], Pets: ['Pets', 'Mascotas'], 'Comunidade & Causas': ['Community & Causes', 'Comunidad y Causas'], Comércio: ['Retail', 'Comercio'],
    'Serviços Residenciais': ['Home Services', 'Servicios para el Hogar'], 'Agro & Campo': ['Farming & Agriculture', 'Agro y Campo'], 'Energia & Sustentabilidade': ['Energy & Sustainability', 'Energía y Sostenibilidad'], 'Marca Pessoal': ['Personal Brand', 'Marca Personal'],
    'Games & E-sports': ['Games & E-sports', 'Videojuegos y E-sports'], Negócio: ['Business', 'Negocio'],
    'Resort de esqui': ['Ski resort', 'Estación de esquí'], 'Hotel boutique': ['Boutique hotel', 'Hotel boutique'], Pousada: ['Guesthouse', 'Posada'], 'Chalés & glamping': ['Cabins & glamping', 'Cabañas y glamping'],
    Restaurante: ['Restaurant', 'Restaurante'], Pizzaria: ['Pizzeria', 'Pizzería'], Hamburgueria: ['Burger joint', 'Hamburguesería'], 'Restaurante japonês': ['Japanese restaurant', 'Restaurante japonés'],
    Churrascaria: ['Steakhouse', 'Parrilla'], Cafeteria: ['Coffee shop', 'Cafetería'], Padaria: ['Bakery', 'Panadería'], Confeitaria: ['Patisserie', 'Pastelería'],
    'Bar & coquetelaria': ['Cocktail bar', 'Bar de cócteles'], 'Cervejaria artesanal': ['Craft brewery', 'Cervecería artesanal'], Vinícola: ['Winery', 'Bodega'], 'Clínica médica': ['Medical clinic', 'Clínica médica'],
    Dentista: ['Dentist', 'Dentista'], 'Psicólogo(a)': ['Psychologist', 'Psicólogo(a)'], Nutricionista: ['Nutritionist', 'Nutricionista'], Fisioterapia: ['Physiotherapy', 'Fisioterapia'],
    'Clínica veterinária': ['Veterinary clinic', 'Clínica veterinaria'], 'Pet shop': ['Pet shop', 'Tienda de mascotas'], 'Salão de beleza': ['Beauty salon', 'Salón de belleza'], 'Clínica de estética': ['Aesthetic clinic', 'Clínica estética'],
    'Estúdio de tatuagem': ['Tattoo studio', 'Estudio de tatuajes'], Academia: ['Gym', 'Gimnasio'], CrossFit: ['CrossFit', 'CrossFit'], 'Personal trainer': ['Personal trainer', 'Entrenador personal'],
    'Artes marciais': ['Martial arts', 'Artes marciales'], 'Studio de yoga': ['Yoga studio', 'Estudio de yoga'], 'Studio de pilates': ['Pilates studio', 'Estudio de pilates'], Spa: ['Spa', 'Spa'],
    Imobiliária: ['Real estate agency', 'Inmobiliaria'], 'Torre residencial de luxo': ['Luxury residential tower', 'Torre residencial de lujo'], Construtora: ['Construction company', 'Constructora'], Reformas: ['Renovations', 'Reformas'],
    'Arquitetura & interiores': ['Architecture & interiors', 'Arquitectura e interiores'], 'Marcenaria & planejados': ['Custom carpentry', 'Carpintería a medida'], 'Escritório de advocacia': ['Law firm', 'Despacho de abogados'], Contabilidade: ['Accounting', 'Contabilidad'],
    'Consultoria empresarial': ['Business consulting', 'Consultoría empresarial'], 'Corretora de seguros': ['Insurance broker', 'Corredora de seguros'], 'Investimentos & finanças': ['Investments & finance', 'Inversiones y finanzas'], 'Startup SaaS': ['SaaS startup', 'Startup SaaS'],
    Aplicativo: ['App', 'Aplicación'], 'Agência digital': ['Digital agency', 'Agencia digital'], 'Inteligência artificial': ['Artificial intelligence', 'Inteligencia artificial'], Cibersegurança: ['Cybersecurity', 'Ciberseguridad'],
    'Fones & eletrônicos': ['Headphones & electronics', 'Auriculares y electrónica'], 'Marca de bebidas': ['Beverage brand', 'Marca de bebidas'], 'Cosméticos & skincare': ['Cosmetics & skincare', 'Cosméticos y skincare'], 'Tênis & streetwear': ['Sneakers & streetwear', 'Zapatillas y streetwear'],
    Relógios: ['Watches', 'Relojes'], Suplementos: ['Supplements', 'Suplementos'], 'Loja de roupas': ['Clothing store', 'Tienda de ropa'], Joalheria: ['Jewelry store', 'Joyería'],
    'Fotógrafo(a)': ['Photographer', 'Fotógrafo(a)'], 'Videomaker & produtora': ['Video production', 'Productora audiovisual'], 'Estúdio de design': ['Design studio', 'Estudio de diseño'], 'Artista / galeria': ['Artist / gallery', 'Artista / galería'],
    'Banda / músico': ['Band / musician', 'Banda / músico'], DJ: ['DJ', 'DJ'], Podcast: ['Podcast', 'Podcast'], Escola: ['School', 'Escuela'],
    'Escola de idiomas': ['Language school', 'Escuela de idiomas'], 'Curso online': ['Online course', 'Curso en línea'], Autoescola: ['Driving school', 'Autoescuela'], Casamentos: ['Weddings', 'Bodas'],
    'Buffet & festas': ['Catering & parties', 'Catering y fiestas'], 'Agência de viagens': ['Travel agency', 'Agencia de viajes'], 'Passeios & aventura': ['Tours & adventure', 'Paseos y aventura'], 'Oficina mecânica': ['Auto repair shop', 'Taller mecánico'],
    'Concessionária & seminovos': ['Car dealership', 'Concesionario'], 'Estética automotiva': ['Car detailing', 'Estética automotriz'], Igreja: ['Church', 'Iglesia'], 'ONG / projeto social': ['Nonprofit / social project', 'ONG / proyecto social'],
    Floricultura: ['Florist', 'Floristería'], 'Mercado & empório': ['Market & deli', 'Mercado y almacén'], Ótica: ['Optician', 'Óptica'], 'Limpeza profissional': ['Professional cleaning', 'Limpieza profesional'],
    Eletricista: ['Electrician', 'Electricista'], Encanador: ['Plumber', 'Fontanero'], Climatização: ['Air conditioning', 'Climatización'], 'Assistência técnica': ['Repair service', 'Servicio técnico'],
    'Fazenda & agro': ['Farm & agribusiness', 'Hacienda y agro'], 'Café especial': ['Specialty coffee', 'Café de especialidad'], 'Energia solar': ['Solar energy', 'Energía solar'], 'Coach / mentor': ['Coach / mentor', 'Coach / mentor'],
    'Portfólio pessoal': ['Personal portfolio', 'Portafolio personal'], 'Influenciador(a)': ['Influencer', 'Influencer'], 'Arena gamer / e-sports': ['Gaming arena / e-sports', 'Arena gamer / e-sports'], 'Escape room & lazer': ['Escape room & fun', 'Escape room y ocio'],
    'Metaverso / Web3': ['Metaverse / Web3', 'Metaverso / Web3'],
  };
  const I = { en: 0, es: 1 };
  // nome do nicho no idioma do site
  function label(pt, lang) {
    const L = F.i18n.code(lang);
    if (L === 'pt-BR') {
      for (const k in LABELS) if (LABELS[k].includes(pt)) return k;
      return pt;
    }
    if (LABELS[pt]) return LABELS[pt][I[L]];
    for (const k in LABELS) if (LABELS[k].includes(pt)) return LABELS[k][I[L]];
    return pt;
  }

  Object.assign(F.i18n, { GENERIC, LABELS, label });
})();
