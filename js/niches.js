/* Forja — base de conhecimento de nichos.
   Arquétipos trazem textos prontos, serviços, depoimentos, perguntas frequentes etc.
   Nichos específicos apontam para um arquétipo e ajustam rótulo, imagens e estilo.
   Qualquer nicho desconhecido é adaptado automaticamente (arquétipo mais próximo ou genérico). */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;

  // [ícone, título, texto]
  const A = {
    hospitality: {
      label: 'Hospitalidade', style: 'luxo', images: ['hospitality'], q: 'luxury hotel interior',
      kw: ['hotel', 'pousada', 'resort', 'hostel', 'hospedagem', 'airbnb', 'chale', 'glamping', 'inn', 'lodge', 'flat', 'suites', 'cabana'],
      hero: {
        titles: ['Onde o tempo desacelera.', 'Seu refúgio, do seu jeito.', 'Luxo silencioso em cada detalhe.', 'Fique. O resto pode esperar.'],
        subs: ['Suítes pensadas para o descanso, gastronomia autoral e um atendimento que lembra o seu nome.', 'Uma estadia que começa antes do check-in e continua na memória muito depois.'],
        cta1: 'Reservar estadia', cta2: 'Ver acomodações',
      },
      about: { title: 'Uma casa para quem viaja sem pressa', text: '{name} nasceu do desejo de receber bem. Cada ambiente foi desenhado para criar pausas: luz natural, materiais nobres, silêncio e vistas que pedem contemplação{em_city}.', hl: ['Check-in personalizado', 'Café da manhã artesanal', 'Concierge 24 horas'] },
      services: { title: 'Comodidades', sub: 'Tudo o que você precisa para não precisar de nada.', items: [['bed', 'Suítes exclusivas', 'Enxoval de algodão egípcio, travesseiros sob medida e blackout total.'], ['utensils', 'Gastronomia autoral', 'Menu sazonal com ingredientes locais, do café ao jantar.'], ['waves', 'Spa & piscina', 'Piscina aquecida, sauna e massagens relaxantes.'], ['wifi', 'Wi‑Fi de alta velocidade', 'Conexão estável em todos os ambientes para quem precisa.'], ['car', 'Transfer & estacionamento', 'Buscamos você e cuidamos do seu carro.'], ['sparkles', 'Experiências locais', 'Roteiros guiados pelo melhor da região.']] },
      stats: [[12, '+', 'anos recebendo hóspedes'], [98, '%', 'de avaliações 5 estrelas'], [42, '', 'suítes e chalés'], [24, 'h', 'de concierge']],
      story: [['Chegue devagar.', 'A porta se abre e a cidade fica para trás.', 'hotel entrance door warm light'], ['Seu quarto, sua vista.', 'Janelas do chão ao teto para acordar com a luz certa.', 'luxury hotel room view'], ['Fique o quanto quiser.', 'Porque bons lugares não têm pressa de terminar.', 'hotel lounge fireplace night']],
      selector: { title: 'Escolha sua acomodação', sub: 'Use os botões para conhecer cada categoria.', unit: 'Categoria', options: [['Superior', 'Suíte Superior', '32 m² com varanda, cama king e banheira.', 'hotel suite bed'], ['Deluxe', 'Suíte Deluxe', '45 m² com sala de estar e vista panorâmica.', 'luxury suite living room'], ['Master', 'Suíte Master', '70 m², banheira de imersão e terraço privativo.', 'luxury bathroom bathtub view'], ['Villa', 'Villa Privativa', 'Casa completa com piscina e serviço exclusivo.', 'private villa pool']] },
      catalog: { title: 'Tarifas de referência', sub: 'Valores por noite, café da manhã incluso.', items: [['Suíte Superior', 'Até 2 hóspedes', 'R$ 690'], ['Suíte Deluxe', 'Até 3 hóspedes', 'R$ 940'], ['Suíte Master', 'Até 4 hóspedes', 'R$ 1.380'], ['Villa Privativa', 'Até 6 hóspedes', 'R$ 2.900']] },
      process: { title: 'Sua estadia em 4 passos', steps: [['Reserve', 'Escolha datas e acomodação online ou pelo WhatsApp.'], ['Personalize', 'Conte suas preferências: travesseiro, flores, jantar.'], ['Chegue', 'Transfer opcional e check-in sem filas.'], ['Aproveite', 'Nós cuidamos de todo o resto.']] },
      faq: [['Qual o horário de check-in e check-out?', 'Check-in a partir das 15h e check-out até 12h. Consulte early check-in.'], ['Aceitam pets?', 'Sim, em categorias selecionadas, mediante aviso prévio.'], ['O café da manhã está incluso?', 'Sim, em todas as tarifas diretas pelo nosso site.']],
      testimonials: [['Do primeiro e-mail ao check-out, tudo impecável. Voltaremos todo ano.', 'Hóspede'], ['O silêncio, a vista e o café da manhã… um sonho.', 'Hóspede'], ['Atendimento que lembra do seu nome e do seu café preferido.', 'Hóspede frequente']],
      cta: { title: 'Sua próxima pausa começa aqui.', text: 'Reserve direto conosco e ganhe benefícios exclusivos.', button: 'Reservar agora' },
      marquee: ['Descanso', 'Vista', 'Silêncio', 'Experiência'],
      extras: ['story', 'selector', 'catalog'],
    },
    food: {
      label: 'Gastronomia', style: 'luxo', images: ['food'], q: 'restaurant food plating',
      kw: ['restaurante', 'pizzaria', 'hamburgueria', 'burger', 'sushi', 'japones', 'churrascaria', 'cozinha', 'bistro', 'lanchonete', 'food truck', 'marmita', 'comida', 'delivery', 'gastronomia', 'chef', 'cantina', 'trattoria', 'taqueria', 'acai', 'sorveteria', 'pastelaria', 'esfiharia', 'bar e restaurante', 'steakhouse', 'vegano', 'poke'],
      hero: { titles: ['Sabor que vira memória.', 'Feito no fogo, servido com alma.', 'A mesa está posta para você.'], subs: ['Ingredientes frescos, receitas autorais e aquele cuidado que se sente na primeira garfada.', 'Uma cozinha honesta, um ambiente acolhedor e pratos que dão vontade de voltar.'], cta1: 'Ver cardápio', cta2: 'Reservar mesa' },
      about: { title: 'Nossa cozinha, nossa história', text: 'No {name}, cada prato começa na escolha do ingrediente. Trabalhamos com produtores locais, técnicas cuidadosas e muito respeito pelo sabor{em_city}.', hl: ['Ingredientes frescos todos os dias', 'Receitas autorais', 'Ambiente para todas as ocasiões'] },
      services: { title: 'Experiências', sub: 'Do almoço rápido ao jantar especial.', items: [['utensils', 'Salão & reservas', 'Ambiente acolhedor para casais, famílias e grupos.'], ['truck', 'Delivery próprio', 'Seu prato chega quentinho, embalado com cuidado.'], ['wine', 'Carta de bebidas', 'Vinhos, drinks autorais e opções sem álcool.'], ['cake', 'Eventos & encomendas', 'Cardápios especiais para aniversários e empresas.'], ['leaf', 'Opções especiais', 'Pratos veganos, vegetarianos e sem glúten.'], ['award', 'Chef em destaque', 'Menu degustação assinado pelo nosso chef.']] },
      stats: [[15, 'mil', 'pratos servidos por mês'], [4.9, '★', 'nota média dos clientes'], [30, '+', 'receitas autorais'], [8, '', 'anos de história']],
      story: [['Escolhemos cada ingrediente.', 'Feira cedo, produtor conhecido, frescor garantido.', 'fresh ingredients kitchen'], ['O fogo faz a sua parte.', 'Técnica, tempo e paciência em cada preparo.', 'chef cooking flames'], ['E a mesa faz o resto.', 'Boa comida é melhor quando é compartilhada.', 'restaurant table dinner friends']],
      catalog: { title: 'Cardápio', sub: 'Uma seleção dos favoritos da casa.', items: [['Entrada da casa', 'Pão de fermentação natural, manteiga temperada e azeite.', 'R$ 32'], ['Prato do chef', 'Proteína do dia com legumes da estação.', 'R$ 78'], ['Massa artesanal', 'Massa fresca com molho de tomates assados.', 'R$ 64'], ['Risoto cremoso', 'Arroz arbóreo, parmesão e cogumelos.', 'R$ 72'], ['Sobremesa da casa', 'Doce do dia preparado na nossa cozinha.', 'R$ 29'], ['Drink autoral', 'Pergunte pela criação do nosso bar.', 'R$ 36']] },
      selector: { title: 'Monte sua experiência', sub: 'Escolha o momento ideal.', unit: 'Menu', options: [['Almoço', 'Almoço executivo', 'Entrada, prato principal e sobremesa em um preço especial.', 'lunch plate restaurant'], ['Jantar', 'Jantar à la carte', 'Pratos autorais e carta de vinhos completa.', 'fine dining dinner'], ['Degustação', 'Menu degustação', 'Sete etapas que contam a história do chef.', 'tasting menu fine dining']] },
      faq: [['Vocês aceitam reservas?', 'Sim! Reserve pelo WhatsApp ou pelo formulário do site.'], ['Fazem delivery?', 'Sim, entregamos em toda a região pelo nosso delivery próprio e aplicativos.'], ['Tem opções vegetarianas?', 'Temos pratos vegetarianos, veganos e sem glúten sinalizados no cardápio.']],
      testimonials: [['Melhor jantar que tive este ano. Atendimento impecável.', 'Cliente'], ['Pedimos delivery toda sexta — chega perfeito.', 'Cliente fiel'], ['O prato do chef é inesquecível.', 'Cliente']],
      cta: { title: 'Bateu a fome?', text: 'Reserve sua mesa ou peça agora pelo WhatsApp.', button: 'Pedir agora' },
      marquee: ['Sabor', 'Fogo', 'Frescor', 'Afeto'],
      extras: ['catalog', 'story', 'selector'],
    },
    cafe: {
      label: 'Café & Confeitaria', style: 'organico', images: ['coffee'], q: 'coffee shop latte art',
      kw: ['cafe', 'cafeteria', 'padaria', 'confeitaria', 'doceria', 'bolo', 'brigadeiro', 'doces', 'patisserie', 'brunch', 'chocolate', 'bakery', 'pao'],
      hero: { titles: ['Seu momento favorito do dia.', 'Café fresco, forno quente, gente boa.', 'Doce é a vida com o café certo.'], subs: ['Grãos especiais, fornadas o dia inteiro e um cantinho feito para ficar.', 'Receitas de família, ingredientes de verdade e aquele cheirinho que chama.'], cta1: 'Ver cardápio', cta2: 'Encomendar' },
      about: { title: 'Feito à mão, todos os dias', text: 'O {name} começou com uma receita de família e muita vontade de reunir pessoas. Hoje, servimos cafés especiais, pães de fermentação natural e doces feitos com carinho{em_city}.', hl: ['Grãos especiais torrados localmente', 'Fornadas o dia inteiro', 'Encomendas para festas'] },
      services: { title: 'Do balcão para você', sub: 'Para comer aqui, levar ou presentear.', items: [['coffee', 'Cafés especiais', 'Espresso, coado, cold brew e métodos filtrados.'], ['cake', 'Bolos & tortas', 'Inteiros ou em fatias, para qualquer ocasião.'], ['gift', 'Encomendas', 'Kits, cestas e doces para festas e empresas.'], ['leaf', 'Opções leves', 'Integrais, sem lactose e sem açúcar.'], ['truck', 'Delivery', 'Entregamos fresquinho na sua porta.'], ['wifi', 'Espaço para trabalhar', 'Tomadas, Wi‑Fi e refil de café.']] },
      stats: [[12, 'mil', 'cafés por mês'], [40, '+', 'receitas da casa'], [5, '★', 'no Google'], [6, '', 'anos de forno quente']],
      story: [['Grão escolhido a dedo.', 'Torra média, notas de chocolate e caramelo.', 'coffee beans roasting'], ['Forno ligado desde cedo.', 'Fermentação natural e paciência.', 'bakery bread oven'], ['Uma mesa te esperando.', 'Fique o quanto quiser.', 'cozy cafe interior']],
      catalog: { title: 'Cardápio', sub: 'Os queridinhos da casa.', items: [['Espresso', 'Blend da casa, notas de chocolate.', 'R$ 7'], ['Cappuccino', 'Com leite vaporizado e canela.', 'R$ 14'], ['Pão de queijo', 'Fornada quentinha a cada hora.', 'R$ 9'], ['Croissant', 'Folhado na manteiga.', 'R$ 13'], ['Fatia de bolo', 'Sabor do dia.', 'R$ 16'], ['Brunch completo', 'Ovos, pães, frutas e café.', 'R$ 49']] },
      faq: [['Fazem bolos por encomenda?', 'Sim, com 48h de antecedência. Fale conosco pelo WhatsApp.'], ['Têm opções sem glúten?', 'Temos opções sem glúten e sem lactose diariamente.'], ['Posso trabalhar no café?', 'Claro! Temos Wi‑Fi, tomadas e um ambiente tranquilo.']],
      testimonials: [['O melhor cappuccino da cidade, sem exagero.', 'Cliente'], ['Encomendei o bolo de aniversário e foi um sucesso.', 'Cliente'], ['Virou meu escritório favorito.', 'Cliente fiel']],
      cta: { title: 'O café está passando.', text: 'Venha nos visitar ou faça sua encomenda.', button: 'Fazer encomenda' },
      marquee: ['Café', 'Forno', 'Afeto', 'Receita'],
      extras: ['catalog', 'story'],
    },
    bar: {
      label: 'Bares & Bebidas', style: 'vibrante', images: ['drinks'], q: 'cocktail bar night',
      kw: ['bar', 'pub', 'boteco', 'cervejaria', 'chopp', 'adega', 'vinho', 'vinicola', 'drinks', 'coquetel', 'balada', 'casa noturna', 'lounge', 'tabacaria', 'whisky', 'destilaria', 'cachaca'],
      hero: { titles: ['A noite começa aqui.', 'Brinde ao que importa.', 'Drinks autorais, noites memoráveis.'], subs: ['Coquetelaria criativa, música boa e o clima perfeito para encontrar quem você gosta.', 'Rótulos selecionados, petiscos de respeito e um balcão que é palco.'], cta1: 'Reservar mesa', cta2: 'Ver carta' },
      about: { title: 'Mais que um bar, um ponto de encontro', text: '{name} é onde histórias começam. Bartenders premiados, uma carta que muda com as estações e um ambiente feito para celebrar{em_city}.', hl: ['Drinks autorais', 'Música ao vivo', 'Petiscos da casa'] },
      services: { title: 'O que te espera', sub: 'Para começar a noite ou terminar bem o dia.', items: [['wine', 'Carta de drinks', 'Clássicos impecáveis e criações da casa.'], ['music', 'Música ao vivo', 'Shows e DJs de quinta a sábado.'], ['utensils', 'Petiscos', 'Porções para dividir e harmonizar.'], ['users', 'Eventos privados', 'Feche o espaço para sua celebração.'], ['star', 'Happy hour', 'Preços especiais de segunda a sexta.'], ['gift', 'Experiências', 'Aulas de coquetelaria e degustações.']] },
      stats: [[60, '+', 'rótulos na carta'], [12, '', 'drinks autorais'], [4.8, '★', 'avaliação média'], [3, '', 'noites de música por semana']],
      story: [['A luz baixa.', 'O som sobe. O gelo trinca no copo.', 'bar counter night lights'], ['O bartender cria.', 'Cada drink é uma pequena performance.', 'bartender making cocktail'], ['E a noite acontece.', 'Com quem você quiser.', 'friends toasting drinks']],
      selector: { title: 'Escolha seu drink', sub: 'Conheça os destaques da carta.', unit: 'Drink', options: [['Cítrico', 'Sunset Sour', 'Gin, limão siciliano, mel de laranjeira e espuma de gengibre.', 'citrus cocktail'], ['Intenso', 'Old Fashioned da Casa', 'Bourbon, bitter aromático e laranja queimada.', 'old fashioned cocktail'], ['Refrescante', 'Garden Tonic', 'Gin, pepino, manjericão e tônica artesanal.', 'gin tonic glass'], ['Sem álcool', 'Virgin Garden', 'Frutas vermelhas, hortelã e soda.', 'mocktail colorful']] },
      catalog: { title: 'Carta', sub: 'Seleção da casa.', items: [['Gin tônica', 'Tônica artesanal e botânicos.', 'R$ 34'], ['Negroni', 'Gin, vermute e Campari.', 'R$ 38'], ['Caipirinha premium', 'Cachaça envelhecida e limão.', 'R$ 29'], ['Chopp artesanal', '400 ml, rótulo da semana.', 'R$ 22'], ['Tábua de frios', 'Queijos, embutidos e pães.', 'R$ 79'], ['Bolinho da casa', 'Porção com 8 unidades.', 'R$ 39']] },
      faq: [['Precisa reservar?', 'Recomendamos reserva às sextas e sábados.'], ['Tem música ao vivo?', 'Sim, de quinta a sábado. Veja a agenda no Instagram.'], ['Fazem eventos fechados?', 'Sim, com cardápio personalizado.']],
      testimonials: [['Os drinks são outro nível. Virou nosso lugar.', 'Cliente'], ['Ambiente incrível e atendimento rápido.', 'Cliente'], ['Fizemos meu aniversário lá — perfeito!', 'Cliente']],
      cta: { title: 'Hoje tem.', text: 'Garanta sua mesa antes que lote.', button: 'Reservar agora' },
      marquee: ['Drinks', 'Música', 'Noite', 'Brinde'],
      extras: ['selector', 'catalog', 'story'],
    },
    health: {
      label: 'Saúde', style: 'corporativo', images: ['health'], q: 'modern medical clinic',
      kw: ['clinica', 'medico', 'medica', 'consultorio', 'saude', 'hospital', 'fisioterapia', 'fisioterapeuta', 'psicologo', 'psicologa', 'psicologia', 'nutricionista', 'nutricao', 'dermatologia', 'cardiologia', 'pediatra', 'ortopedia', 'oftalmologia', 'laboratorio', 'exames', 'farmacia', 'terapia', 'fonoaudiologia', 'ginecologia', 'odontologia', 'dentista', 'ortodontia', 'enfermagem', 'home care', 'quiropraxia', 'acupuntura'],
      hero: { titles: ['Cuidado de verdade começa com escuta.', 'Saúde com ciência e acolhimento.', 'Você em boas mãos.'], subs: ['Atendimento humanizado, especialistas experientes e estrutura moderna para cuidar de você e da sua família.', 'Agende sua consulta em minutos e seja atendido sem filas e sem pressa.'], cta1: 'Agendar consulta', cta2: 'Conhecer especialidades' },
      about: { title: 'Medicina próxima, moderna e humana', text: 'Na {name}, acreditamos que cada paciente é único. Unimos protocolos atualizados, tecnologia e tempo de consulta de verdade para cuidar de você de forma completa{em_city}.', hl: ['Profissionais especializados', 'Atendimento pontual', 'Aceitamos convênios'] },
      services: { title: 'Especialidades', sub: 'Cuidado completo em um só lugar.', items: [['stethoscope', 'Consultas', 'Avaliação completa com tempo para ouvir você.'], ['activity', 'Exames', 'Diagnóstico rápido com equipamentos modernos.'], ['heart', 'Prevenção', 'Check-ups e acompanhamento contínuo.'], ['users', 'Equipe multidisciplinar', 'Especialistas que conversam entre si.'], ['calendar', 'Agendamento online', 'Marque e remarque pelo celular.'], ['shield', 'Convênios', 'Trabalhamos com os principais planos de saúde.']] },
      stats: [[20, 'mil', 'pacientes atendidos'], [15, '+', 'especialistas'], [98, '%', 'de satisfação'], [10, '', 'anos de cuidado']],
      story: [['Primeiro, escutamos.', 'Sua história importa para o diagnóstico.', 'doctor talking with patient'], ['Depois, investigamos.', 'Exames precisos, tecnologia de ponta.', 'medical technology lab'], ['E cuidamos juntos.', 'Um plano claro, do seu jeito.', 'happy patient doctor']],
      process: { title: 'Como funciona', steps: [['Agende', 'Escolha o especialista e o melhor horário.'], ['Consulte', 'Atendimento sem pressa, com escuta ativa.'], ['Trate', 'Plano de cuidado claro e personalizado.'], ['Acompanhe', 'Retornos e suporte pelo WhatsApp.']] },
      pricing: { title: 'Planos de cuidado', plans: [['Consulta avulsa', 'R$ 280', 'por consulta', ['Avaliação completa', 'Retorno em 30 dias', 'Receita digital'], false], ['Check-up completo', 'R$ 690', 'pacote', ['Consulta + exames', 'Relatório detalhado', 'Retorno incluso', 'Prioridade na agenda'], true], ['Acompanhamento', 'R$ 390', 'por mês', ['2 consultas/mês', 'Suporte por mensagem', 'Plano personalizado'], false]] },
      faq: [['Vocês aceitam convênio?', 'Sim, atendemos os principais convênios. Consulte o seu pelo WhatsApp.'], ['Como agendo uma consulta?', 'Pelo botão de agendamento, WhatsApp ou telefone.'], ['Fazem teleconsulta?', 'Sim, para retornos e algumas especialidades.']],
      testimonials: [['Fui ouvida de verdade. Nunca tive um atendimento assim.', 'Paciente'], ['Pontualidade e cuidado impecáveis.', 'Paciente'], ['Estrutura moderna e equipe muito atenciosa.', 'Paciente']],
      cta: { title: 'Cuide-se hoje.', text: 'Agende sua consulta em menos de 1 minuto.', button: 'Agendar agora' },
      marquee: ['Cuidado', 'Ciência', 'Escuta', 'Saúde'],
      extras: ['process', 'pricing', 'story'],
    },
    beauty: {
      label: 'Beleza & Estética', style: 'luxo', images: ['beauty'], q: 'beauty salon interior',
      kw: ['salao', 'cabeleireiro', 'cabelo', 'estetica', 'manicure', 'unhas', 'nail', 'maquiagem', 'makeup', 'sobrancelha', 'cilios', 'depilacao', 'spa', 'massagem', 'harmonizacao', 'skincare', 'beleza', 'micropigmentacao', 'lash', 'bronzeamento', 'tatuagem', 'tattoo', 'piercing'],
      hero: { titles: ['Sua melhor versão, todos os dias.', 'Beleza que cuida.', 'Um ritual só seu.'], subs: ['Profissionais experientes, produtos premium e um ambiente feito para você relaxar.', 'Técnicas atuais, atendimento personalizado e resultados que encantam.'], cta1: 'Agendar horário', cta2: 'Ver serviços' },
      about: { title: 'Um espaço para se cuidar', text: 'No {name}, cada atendimento é um momento seu. Combinamos técnica, produtos de alta performance e um olhar atento para realçar o que você tem de mais bonito{em_city}.', hl: ['Profissionais certificadas', 'Produtos premium', 'Ambiente acolhedor'] },
      services: { title: 'Serviços', sub: 'Escolha o seu ritual.', items: [['scissors', 'Cabelo', 'Corte, coloração, tratamentos e penteados.'], ['sparkles', 'Estética facial', 'Limpeza de pele, peelings e skincare.'], ['droplet', 'Corpo', 'Massagens, drenagem e tratamentos corporais.'], ['star', 'Unhas', 'Manicure, pedicure e alongamento.'], ['eye', 'Olhar', 'Design de sobrancelhas e cílios.'], ['gift', 'Pacotes & noivas', 'Dia da noiva e pacotes especiais.']] },
      stats: [[8, 'mil', 'clientes atendidas'], [12, '', 'profissionais'], [4.9, '★', 'avaliação média'], [30, '+', 'tratamentos']],
      story: [['Respire fundo.', 'Aqui, o tempo é seu.', 'spa relaxing interior'], ['Mãos que entendem.', 'Técnica e cuidado em cada detalhe.', 'beauty treatment hands'], ['Saia brilhando.', 'E com vontade de voltar.', 'woman smiling beauty']],
      catalog: { title: 'Tabela de serviços', sub: 'Valores a partir de.', items: [['Corte & finalização', 'Com lavagem e escova.', 'R$ 120'], ['Coloração', 'Produtos sem amônia.', 'R$ 220'], ['Limpeza de pele', 'Profunda, com extração.', 'R$ 180'], ['Massagem relaxante', '60 minutos.', 'R$ 160'], ['Manicure & pedicure', 'Esmaltação tradicional.', 'R$ 70'], ['Design de sobrancelha', 'Com henna opcional.', 'R$ 55']] },
      faq: [['Como agendo?', 'Pelo WhatsApp ou pelo botão de agendamento.'], ['Posso cancelar?', 'Sim, com até 24h de antecedência sem custo.'], ['Vocês atendem noivas?', 'Sim! Temos pacotes completos para o grande dia.']],
      testimonials: [['Saí me sentindo outra pessoa. Amei!', 'Cliente'], ['Ambiente lindo e profissionais incríveis.', 'Cliente'], ['Minha pele nunca esteve tão bonita.', 'Cliente fiel']],
      cta: { title: 'Reserve seu momento.', text: 'Horários disputados — garanta o seu.', button: 'Agendar agora' },
      marquee: ['Beleza', 'Cuidado', 'Ritual', 'Brilho'],
      extras: ['catalog', 'story'],
    },
    barber: {
      label: 'Barbearia', style: 'editorial', images: ['barber'], q: 'barbershop vintage',
      kw: ['barbearia', 'barbeiro', 'barber', 'barba'],
      hero: { titles: ['Corte afiado. Estilo de sobra.', 'Tradição na navalha.', 'O seu corte, no seu tempo.'], subs: ['Barbeiros experientes, toalha quente, cerveja gelada e aquele papo bom.', 'Clássicos e tendências com acabamento impecável.'], cta1: 'Agendar horário', cta2: 'Ver serviços' },
      about: { title: 'Barbearia de verdade', text: 'A {name} une a tradição da barbearia clássica com técnicas modernas. Aqui você relaxa, sai alinhado e com vontade de voltar{em_city}.', hl: ['Agendamento sem espera', 'Toalha quente e navalha', 'Cerveja e café por conta'] },
      services: { title: 'Serviços', sub: 'Do clássico ao moderno.', items: [['scissors', 'Corte', 'Degradê, clássico, tesoura ou máquina.'], ['flame', 'Barba', 'Toalha quente, navalha e balm.'], ['sparkles', 'Tratamentos', 'Hidratação, pigmentação e relaxamento.'], ['user', 'Pai & filho', 'Pacote especial para dois.'], ['crown', 'Dia do noivo', 'Experiência completa para o grande dia.'], ['coffee', 'Lounge', 'Café, cerveja e videogame enquanto espera.']] },
      stats: [[25, 'mil', 'cortes realizados'], [6, '', 'barbeiros'], [4.9, '★', 'no Google'], [10, '', 'anos de navalha']],
      catalog: { title: 'Tabela', sub: 'Preços justos, trabalho caprichado.', items: [['Corte', 'Com lavagem e finalização.', 'R$ 55'], ['Barba', 'Toalha quente e navalha.', 'R$ 40'], ['Corte + barba', 'O combo mais pedido.', 'R$ 85'], ['Pigmentação', 'Barba ou cabelo.', 'R$ 45'], ['Sobrancelha', 'Na navalha.', 'R$ 20'], ['Pai & filho', 'Dois cortes.', 'R$ 95']] },
      pricing: { title: 'Clube da barba', plans: [['Mensal', 'R$ 119', '/mês', ['Cortes ilimitados', 'Agendamento prioritário'], false], ['Mensal + barba', 'R$ 169', '/mês', ['Corte e barba ilimitados', 'Bebida cortesia', 'Prioridade total'], true], ['Trimestral', 'R$ 429', '/trimestre', ['Tudo do plano completo', 'Economia de 15%'], false]] },
      faq: [['Precisa agendar?', 'Recomendamos agendar pelo WhatsApp para não esperar.'], ['Aceitam cartão?', 'Sim, cartão, Pix e dinheiro.'], ['Atendem crianças?', 'Sim, a partir de 3 anos.']],
      testimonials: [['Melhor degradê da região. Sem discussão.', 'Cliente'], ['Ambiente top, barbeiros que entendem.', 'Cliente fiel'], ['O clube compensa demais.', 'Assinante']],
      cta: { title: 'Bora dar um tapa no visual?', text: 'Agende em segundos pelo WhatsApp.', button: 'Agendar agora' },
      marquee: ['Corte', 'Barba', 'Navalha', 'Estilo'],
      extras: ['catalog', 'pricing'],
    },
    fitness: {
      label: 'Fitness & Esporte', style: 'vibrante', images: ['fitness'], q: 'modern gym training',
      kw: ['academia', 'crossfit', 'personal', 'treino', 'musculacao', 'funcional', 'luta', 'jiu jitsu', 'muay thai', 'boxe', 'artes marciais', 'natacao', 'corrida', 'esporte', 'beach tennis', 'futebol', 'tenis', 'escalada', 'ciclismo', 'gym', 'box'],
      hero: { titles: ['Mais forte a cada treino.', 'Seu limite é só o começo.', 'Treine com propósito.'], subs: ['Estrutura completa, professores que acompanham de perto e uma comunidade que motiva.', 'Planos flexíveis, aulas para todos os níveis e resultados que aparecem.'], cta1: 'Aula experimental grátis', cta2: 'Ver planos' },
      about: { title: 'Muito mais que uma academia', text: 'A {name} é um lugar para evoluir. Equipamentos modernos, metodologia comprovada e professores que conhecem você pelo nome{em_city}.', hl: ['Avaliação física inclusa', 'Aulas coletivas todos os dias', 'Aberto das 5h às 23h'] },
      services: { title: 'Modalidades', sub: 'Escolha como quer evoluir.', items: [['dumbbell', 'Musculação', 'Equipamentos modernos e acompanhamento.'], ['activity', 'Funcional', 'Treinos dinâmicos em grupo.'], ['flame', 'HIIT', 'Alta intensidade, máximo resultado.'], ['user', 'Personal trainer', 'Treino 100% individualizado.'], ['heart', 'Saúde & mobilidade', 'Alongamento, pilates e mobilidade.'], ['target', 'Avaliação', 'Bioimpedância e plano de metas.']] },
      stats: [[2, 'mil', 'alunos ativos'], [40, '+', 'aulas por semana'], [18, 'h', 'abertos por dia'], [95, '%', 'renovam o plano']],
      story: [['Comece.', 'O primeiro treino é o mais importante.', 'gym workout start'], ['Persista.', 'A constância transforma.', 'athlete training intense'], ['Evolua.', 'E descubra do que você é capaz.', 'fitness achievement']],
      pricing: { title: 'Planos', plans: [['Mensal', 'R$ 129', '/mês', ['Musculação livre', 'Avaliação física', 'App de treino'], false], ['Anual', 'R$ 99', '/mês', ['Tudo do mensal', 'Aulas coletivas ilimitadas', 'Leve um amigo 1x/mês', '1 sessão com personal'], true], ['Premium', 'R$ 249', '/mês', ['Tudo do anual', '4 sessões de personal', 'Nutricionista'], false]] },
      faq: [['Tem aula experimental?', 'Sim! A primeira aula é grátis. Agende pelo WhatsApp.'], ['Tem fidelidade?', 'O plano mensal não tem fidelidade.'], ['Iniciantes podem treinar?', 'Claro, nossos professores adaptam tudo para você.']],
      testimonials: [['Perdi 12 kg em 6 meses com acompanhamento de verdade.', 'Aluna'], ['Os professores fazem toda a diferença.', 'Aluno'], ['A energia das aulas é contagiante!', 'Aluna']],
      cta: { title: 'Seu primeiro treino é por nossa conta.', text: 'Agende uma aula experimental gratuita.', button: 'Quero treinar' },
      marquee: ['Força', 'Foco', 'Disciplina', 'Evolução'],
      extras: ['pricing', 'story', 'selector'],
      selector: { title: 'Escolha sua modalidade', sub: 'Conheça cada treino.', unit: 'Modalidade', options: [['Força', 'Musculação', 'Ganho de massa e força com acompanhamento.', 'weight training gym'], ['Cardio', 'HIIT & Bike', 'Queima de calorias e condicionamento.', 'spinning class'], ['Mente', 'Yoga & Mobilidade', 'Flexibilidade, respiração e equilíbrio.', 'yoga class studio']] },
    },
    wellness: {
      label: 'Bem-estar', style: 'organico', images: ['yoga'], q: 'yoga studio calm',
      kw: ['yoga', 'pilates', 'meditacao', 'reiki', 'terapia holistica', 'bem estar', 'wellness', 'retiro', 'mindfulness', 'ayurveda', 'massoterapia', 'aromaterapia', 'doula', 'coach de vida'],
      hero: { titles: ['Volte para você.', 'Corpo em movimento, mente em paz.', 'Respire. Você chegou.'], subs: ['Práticas que equilibram corpo e mente, com turmas pequenas e atenção individual.', 'Um espaço tranquilo para desacelerar, fortalecer e se reconectar.'], cta1: 'Aula experimental', cta2: 'Ver horários' },
      about: { title: 'Um refúgio no meio da rotina', text: 'O {name} nasceu para ser uma pausa. Nossas práticas unem tradição e ciência para ajudar você a viver com mais leveza{em_city}.', hl: ['Turmas reduzidas', 'Instrutores certificados', 'Ambiente silencioso'] },
      services: { title: 'Práticas', sub: 'Para cada momento da sua jornada.', items: [['leaf', 'Yoga', 'Hatha, vinyasa e restaurativo.'], ['activity', 'Pilates', 'Solo e aparelhos, para todas as idades.'], ['sun', 'Meditação', 'Práticas guiadas para foco e calma.'], ['droplet', 'Terapias', 'Massoterapia, reiki e aromaterapia.'], ['users', 'Retiros', 'Imersões de fim de semana na natureza.'], ['heart', 'Gestantes', 'Práticas seguras para a gestação.']] },
      stats: [[1500, '+', 'alunos'], [25, '', 'aulas por semana'], [8, '', 'instrutores'], [10, '', 'anos de prática']],
      story: [['Pare.', 'Perceba a respiração.', 'calm meditation sunrise'], ['Mova-se.', 'Com consciência e sem pressa.', 'yoga flow studio'], ['Sinta.', 'A leveza que fica.', 'peaceful nature light']],
      pricing: { title: 'Planos', plans: [['1x por semana', 'R$ 190', '/mês', ['4 aulas/mês', 'Acesso ao app'], false], ['2x por semana', 'R$ 320', '/mês', ['8 aulas/mês', 'Meditação livre', 'Avaliação postural'], true], ['Livre', 'R$ 450', '/mês', ['Aulas ilimitadas', 'Desconto em retiros', 'Terapia mensal'], false]] },
      faq: [['Nunca pratiquei. Posso começar?', 'Sim! Temos turmas para iniciantes.'], ['Preciso levar tapete?', 'Não, fornecemos todo o material.'], ['Tem aula experimental?', 'Sim, agende pelo WhatsApp.']],
      testimonials: [['Minhas dores nas costas sumiram.', 'Aluna'], ['Meu momento favorito da semana.', 'Aluno'], ['Ambiente lindo e instrutores incríveis.', 'Aluna']],
      cta: { title: 'Seu corpo agradece.', text: 'Agende uma aula experimental.', button: 'Agendar aula' },
      marquee: ['Respire', 'Equilíbrio', 'Presença', 'Leveza'],
      extras: ['pricing', 'story'],
    },
    realestate: {
      label: 'Imobiliário', style: 'minimal', images: ['realestate'], q: 'modern luxury home exterior',
      kw: ['imobiliaria', 'imovel', 'imoveis', 'corretor', 'corretora', 'apartamento', 'condominio', 'incorporadora', 'loteamento', 'casas', 'aluguel', 'lancamento', 'empreendimento', 'residencial', 'torre', 'cobertura', 'real estate'],
      hero: { titles: ['Viva acima do comum.', 'O endereço que você merece.', 'Seu próximo capítulo começa aqui.'], subs: ['Imóveis selecionados, curadoria especializada e atendimento do primeiro clique às chaves.', 'Localizações privilegiadas, arquitetura assinada e acabamento impecável.'], cta1: 'Ver imóveis', cta2: 'Falar com corretor' },
      about: { title: 'Curadoria de imóveis com propósito', text: 'A {name} conecta pessoas aos lugares certos. Avaliamos cada imóvel com rigor e acompanhamos você em todas as etapas da negociação{em_city}.', hl: ['Imóveis verificados', 'Assessoria jurídica', 'Financiamento facilitado'] },
      services: { title: 'Como ajudamos', sub: 'Comprar, vender ou alugar sem dor de cabeça.', items: [['home', 'Compra', 'Encontramos o imóvel ideal para o seu perfil.'], ['key', 'Locação', 'Aluguel rápido, seguro e sem burocracia.'], ['trending', 'Venda', 'Avaliação gratuita e marketing de alto padrão.'], ['scale', 'Jurídico', 'Contratos e documentação revisados.'], ['dollar', 'Financiamento', 'Simulação com os principais bancos.'], ['building', 'Lançamentos', 'Acesso antecipado a novos empreendimentos.']] },
      stats: [[1200, '+', 'imóveis negociados'], [15, '', 'anos de mercado'], [300, 'mi', 'em VGV'], [97, '%', 'clientes satisfeitos']],
      story: [['A vista certa.', 'Do alto, a cidade parece outra.', 'skyline view apartment window'], ['Espaços que respiram.', 'Plantas inteligentes e luz natural.', 'modern apartment living room'], ['Detalhes que encantam.', 'Acabamento de alto padrão em cada metro.', 'luxury bathroom design']],
      selector: { title: 'Escolha seu andar', sub: 'Use + e − para navegar pelas plantas disponíveis.', unit: 'Andar', numeric: true, options: [['8', 'Garden & lazer', 'Plantas de 2 suítes com terraço e acesso direto ao lazer.', 'apartment terrace garden'], ['14', 'Vista para o parque', '3 suítes, 128 m², sala ampla e varanda gourmet.', 'apartment balcony view'], ['22', 'Alto padrão', '4 suítes, 186 m² e vista panorâmica.', 'luxury penthouse living'], ['30', 'Cobertura', 'Duplex com piscina privativa e 320 m².', 'penthouse rooftop pool']] },
      gallery: { title: 'Imóveis em destaque' },
      process: { title: 'Da conversa às chaves', steps: [['Conversa', 'Entendemos seu momento, orçamento e o bairro que você quer.'], ['Curadoria', 'Selecionamos só imóveis que combinam com você.'], ['Visitas', 'Agendamos no seu horário, presencial ou por vídeo.'], ['Chaves', 'Cuidamos de proposta, financiamento e documentação.']] },
      faq: [['Vocês ajudam com financiamento?', 'Sim, simulamos com vários bancos e cuidamos da papelada.'], ['A avaliação do meu imóvel é paga?', 'Não, a avaliação é gratuita.'], ['Posso agendar visita no fim de semana?', 'Sim, atendemos de segunda a domingo.']],
      testimonials: [['Encontraram exatamente o que buscávamos em duas semanas.', 'Cliente'], ['Venderam meu apartamento acima do preço esperado.', 'Cliente'], ['Assessoria impecável do início ao fim.', 'Cliente']],
      cta: { title: 'Vamos encontrar seu lugar?', text: 'Fale com um corretor agora mesmo.', button: 'Falar com corretor' },
      marquee: ['Morar', 'Investir', 'Viver', 'Valorizar'],
      extras: ['selector', 'story'],
    },
    construction: {
      label: 'Construção & Engenharia', style: 'editorial', images: ['construction'], q: 'modern house construction',
      kw: ['construtora', 'construcao', 'engenharia', 'reforma', 'reformas', 'obra', 'obras', 'arquitetura', 'arquiteto', 'interiores', 'marcenaria', 'serralheria', 'vidracaria', 'pintura', 'pintor', 'gesso', 'drywall', 'pedreiro', 'empreiteira', 'telhado', 'piscinas', 'paisagismo', 'impermeabilizacao', 'terraplanagem', 'construction', 'moveis planejados'],
      hero: { titles: ['Feito para durar.', 'Do terreno à chave.', 'Construímos o que você imagina.'], subs: ['Projetos residenciais e comerciais com prazo, transparência e acabamento que dura gerações.', 'Engenharia precisa, gestão de obra clara e equipe própria do início ao fim.'], cta1: 'Solicitar orçamento', cta2: 'Ver projetos' },
      about: { title: 'Solidez em cada etapa', text: 'A {name} entrega obras com planejamento rigoroso, materiais certificados e comunicação transparente. Você acompanha tudo e recebe exatamente o que foi combinado{em_city}.', hl: ['Prazo em contrato', 'Equipe própria', 'Garantia estendida'] },
      services: { title: 'Serviços', sub: 'Soluções completas para sua obra.', items: [['home', 'Construção residencial', 'Casas de alto padrão do projeto à entrega.'], ['building', 'Obras comerciais', 'Lojas, escritórios e galpões.'], ['hammer', 'Reformas', 'Renovação completa ou por ambiente.'], ['ruler', 'Projetos', 'Arquitetura, estrutural e complementares.'], ['hard-hat', 'Gestão de obra', 'Cronograma, compras e fiscalização.'], ['shield', 'Laudos & regularização', 'Documentação e aprovações legais.']] },
      stats: [[350, '+', 'obras entregues'], [20, '', 'anos de experiência'], [0, '', 'obras atrasadas em 2025'], [10, 'anos', 'de garantia estrutural']],
      story: [['O terreno.', 'Todo grande projeto começa no chão.', 'empty land construction site'], ['A estrutura.', 'Precisão de engenharia em cada viga.', 'house frame construction'], ['A entrega.', 'Pronto para viver por gerações.', 'modern finished house exterior']],
      selector: { title: 'Acompanhe cada fase', sub: 'Do terreno vazio à chave na mão — use + e −.', unit: 'Fase', options: [['01', 'Fundação', 'Topografia, sondagem e fundação calculada para o seu terreno.', 'construction site foundation'], ['02', 'Estrutura', 'Vigas, lajes e alvenaria com controle tecnológico.', 'house frame construction'], ['03', 'Acabamento', 'Revestimentos, esquadrias e instalações de alto padrão.', 'interior finishing construction'], ['04', 'Entrega', 'Vistoria, limpeza final e chaves na sua mão.', 'modern finished house exterior']] },
      process: { title: 'Como trabalhamos', steps: [['Briefing', 'Entendemos sua necessidade, terreno e orçamento.'], ['Projeto', 'Desenvolvemos o projeto e o cronograma detalhado.'], ['Execução', 'Equipe própria com relatórios semanais e fotos.'], ['Entrega', 'Vistoria final, manual do proprietário e garantia.']] },
      gallery: { title: 'Projetos recentes' },
      faq: [['Vocês fazem o projeto também?', 'Sim, temos arquitetos e engenheiros na equipe.'], ['Como acompanho a obra?', 'Relatórios semanais com fotos e acesso ao cronograma online.'], ['Qual a garantia?', 'Garantia estrutural de 10 anos e 2 anos de acabamento.']],
      testimonials: [['Entregaram no prazo e dentro do orçamento. Raro!', 'Cliente'], ['A transparência na obra fez toda a diferença.', 'Cliente'], ['Acabamento impecável. Recomendo de olhos fechados.', 'Cliente']],
      cta: { title: 'Vamos tirar seu projeto do papel?', text: 'Orçamento sem compromisso em até 48h.', button: 'Solicitar orçamento' },
      marquee: ['Projeto', 'Estrutura', 'Precisão', 'Entrega'],
      extras: ['story', 'selector', 'process'],
    },
    professional: {
      label: 'Serviços Profissionais', style: 'corporativo', images: ['office'], q: 'professional office meeting',
      kw: ['advocacia', 'advogado', 'advogada', 'escritorio', 'contabilidade', 'contador', 'contabil', 'consultoria', 'consultor', 'seguros', 'seguradora', 'corretora de seguros', 'financas', 'investimentos', 'planejamento financeiro', 'auditoria', 'despachante', 'cartorio', 'rh', 'recrutamento', 'juridico', 'tributario', 'banco', 'credito', 'fintech', 'imposto', 'previdencia'],
      hero: { titles: ['Segurança para decidir. Clareza para crescer.', 'Estratégia que gera resultado.', 'Seu negócio em boas mãos.'], subs: ['Atendimento consultivo, especialistas experientes e soluções sob medida para pessoas e empresas.', 'Transparência, ética e agilidade para resolver o que importa.'], cta1: 'Agendar conversa', cta2: 'Nossas áreas' },
      about: { title: 'Experiência que inspira confiança', text: 'A {name} reúne especialistas comprometidos com resultados reais. Atuamos de forma próxima, transparente e estratégica, entendendo cada caso a fundo{em_city}.', hl: ['Atendimento personalizado', 'Equipe especializada', 'Sigilo e ética'] },
      services: { title: 'Áreas de atuação', sub: 'Soluções completas para você e sua empresa.', items: [['briefcase', 'Consultoria estratégica', 'Diagnóstico e plano de ação claros.'], ['scale', 'Assessoria', 'Orientação preventiva para decidir com segurança.'], ['chart', 'Gestão & finanças', 'Indicadores, planejamento e economia.'], ['shield', 'Compliance', 'Conformidade e redução de riscos.'], ['users', 'Pessoas físicas', 'Atendimento individual e humanizado.'], ['globe', 'Atendimento online', 'Reuniões por vídeo em todo o Brasil.']] },
      stats: [[18, '', 'anos de atuação'], [2500, '+', 'clientes atendidos'], [96, '%', 'de êxito'], [12, '', 'especialistas']],
      process: { title: 'Como funciona', steps: [['Conversa inicial', 'Entendemos seu caso sem compromisso.'], ['Diagnóstico', 'Análise detalhada e proposta clara.'], ['Execução', 'Atuação estratégica com relatórios.'], ['Acompanhamento', 'Suporte contínuo e transparente.']] },
      pricing: { title: 'Formas de contratação', plans: [['Consulta', 'R$ 350', 'por sessão', ['Reunião de 1h', 'Parecer resumido'], false], ['Assessoria mensal', 'R$ 1.900', '/mês', ['Atendimento ilimitado', 'Relatórios mensais', 'Prioridade'], true], ['Projeto', 'Sob consulta', '', ['Escopo personalizado', 'Equipe dedicada'], false]] },
      faq: [['A primeira conversa é paga?', 'Não, a conversa inicial de diagnóstico é gratuita.'], ['Atendem online?', 'Sim, atendemos clientes de todo o Brasil por vídeo.'], ['Como são definidos os honorários?', 'De forma transparente, após o diagnóstico do seu caso.']],
      testimonials: [['Resolveram em semanas o que se arrastava há anos.', 'Cliente'], ['Profissionalismo e clareza em cada etapa.', 'Empresário'], ['Me senti seguro do início ao fim.', 'Cliente']],
      cta: { title: 'Vamos conversar?', text: 'Agende uma conversa inicial gratuita.', button: 'Agendar agora' },
      marquee: ['Estratégia', 'Confiança', 'Resultado', 'Ética'],
      extras: ['process', 'pricing'],
    },
    tech: {
      label: 'Tecnologia', style: 'tech', images: ['tech'], q: 'technology abstract digital',
      kw: ['tecnologia', 'software', 'startup', 'saas', 'app', 'aplicativo', 'plataforma', 'ti', 'informatica', 'desenvolvimento', 'sistemas', 'inteligencia artificial', 'ia', 'dados', 'cloud', 'ciberseguranca', 'seguranca digital', 'automacao', 'robotica', 'web3', 'blockchain', 'cripto', 'hardware', 'telecom', 'internet', 'provedor', 'site', 'agencia digital'],
      hero: { titles: ['O futuro roda aqui.', 'Tecnologia que simplifica.', 'Escale sem limites.'], subs: ['Soluções inteligentes que automatizam processos, conectam pessoas e aceleram resultados.', 'Infraestrutura robusta, design impecável e suporte de quem entende.'], cta1: 'Começar agora', cta2: 'Ver demonstração' },
      about: { title: 'Construído para performance', text: '{name} combina engenharia de ponta e foco obsessivo na experiência do usuário. Criamos produtos que resolvem problemas reais, com segurança e escala{em_city}.', hl: ['Implantação em dias', 'Segurança de nível bancário', 'Suporte humano 24/7'] },
      services: { title: 'Recursos', sub: 'Tudo o que você precisa, em uma plataforma.', items: [['zap', 'Automação', 'Elimine tarefas repetitivas e ganhe tempo.'], ['chart', 'Analytics', 'Dados em tempo real para decisões rápidas.'], ['lock', 'Segurança', 'Criptografia de ponta a ponta e LGPD.'], ['cpu', 'Inteligência artificial', 'Modelos que aprendem com o seu negócio.'], ['globe', 'Integrações', 'Conecte com as ferramentas que você já usa.'], ['users', 'Colaboração', 'Times alinhados em um só lugar.']] },
      stats: [[99.9, '%', 'de disponibilidade'], [10, 'mil', 'empresas usam'], [3, 'x', 'mais produtividade'], [24, '/7', 'de suporte']],
      story: [['Conecte.', 'Integre seus sistemas em minutos.', 'digital network connections'], ['Automatize.', 'Deixe a máquina fazer o trabalho repetitivo.', 'futuristic technology interface'], ['Escale.', 'Cresça sem trocar de ferramenta.', 'data center servers light']],
      product: { title: 'Engenharia que você sente', sub: 'Cada detalhe pensado para performance.', features: [['Latência mínima', 'Respostas em milissegundos em qualquer lugar.'], ['Escala automática', 'Do primeiro usuário ao milionésimo.'], ['Segurança ativa', 'Monitoramento contínuo de ameaças.'], ['API aberta', 'Construa em cima da nossa plataforma.']] },
      pricing: { title: 'Planos', plans: [['Starter', 'R$ 0', '/mês', ['Até 3 usuários', 'Recursos essenciais', 'Suporte por e-mail'], false], ['Pro', 'R$ 149', '/mês', ['Usuários ilimitados', 'Automação avançada', 'Integrações', 'Suporte prioritário'], true], ['Enterprise', 'Sob consulta', '', ['SLA dedicado', 'SSO e auditoria', 'Gerente de conta'], false]] },
      faq: [['Tem período de teste?', 'Sim, 14 dias grátis sem cartão de crédito.'], ['Meus dados estão seguros?', 'Usamos criptografia e seguimos a LGPD.'], ['Posso cancelar quando quiser?', 'Sim, sem multa e sem burocracia.']],
      testimonials: [['Reduzimos 40% do tempo operacional no primeiro mês.', 'CEO'], ['A melhor decisão de tecnologia que tomamos.', 'CTO'], ['Suporte rápido e produto que só melhora.', 'Gerente de operações']],
      cta: { title: 'Pronto para acelerar?', text: 'Teste grátis por 14 dias. Sem cartão.', button: 'Criar conta grátis' },
      marquee: ['Automação', 'Dados', 'Escala', 'Futuro'],
      extras: ['product', 'pricing', 'story'],
    },
    product: {
      label: 'Produto & Marca', style: 'vibrante', images: ['product'], q: 'product photography studio',
      kw: ['loja online', 'ecommerce', 'e commerce', 'marca', 'produto', 'refrigerante', 'energetico', 'bebida', 'suco', 'cerveja artesanal', 'cosmeticos', 'perfume', 'skincare', 'eletronicos', 'fone', 'relogio', 'tenis', 'sneaker', 'oculos', 'acessorios', 'gadget', 'suplementos', 'whey', 'cafe em capsula', 'brand', 'lata', 'garrafa', 'vela', 'sabonete'],
      hero: { titles: ['Feito para ser lembrado.', 'Sinta a diferença.', 'Design que você sente.'], subs: ['Um produto criado nos mínimos detalhes para quem não aceita o comum.', 'Qualidade premium, design autoral e entrega para todo o Brasil.'], cta1: 'Comprar agora', cta2: 'Conhecer a linha' },
      about: { title: 'Por trás de cada detalhe', text: '{name} nasceu para entregar mais. Selecionamos os melhores materiais, testamos à exaustão e só lançamos o que nós mesmos usaríamos todos os dias.', hl: ['Frete grátis acima de R$ 199', 'Troca fácil em 30 dias', 'Garantia de 1 ano'] },
      services: { title: 'Por que escolher', sub: 'O que faz a diferença.', items: [['gem', 'Qualidade premium', 'Materiais selecionados e acabamento impecável.'], ['truck', 'Entrega rápida', 'Enviamos para todo o Brasil.'], ['shield', 'Compra segura', 'Pagamento protegido e garantia.'], ['leaf', 'Sustentável', 'Embalagens recicláveis e produção responsável.'], ['heart', 'Feito com amor', 'Cada lote é revisado à mão.'], ['message', 'Atendimento real', 'Gente de verdade te responde.']] },
      stats: [[50, 'mil', 'clientes felizes'], [4.9, '★', 'avaliação média'], [48, 'h', 'para envio'], [30, 'dias', 'para troca']],
      product: { title: 'Cada detalhe importa', sub: 'Engenharia, design e sensação em equilíbrio.', features: [['Design autoral', 'Linhas pensadas para encantar.'], ['Materiais nobres', 'Escolhidos para durar.'], ['Performance', 'Testado em condições reais.'], ['Experiência', 'Do unboxing ao uso diário.']] },
      selector: { title: 'Escolha o seu favorito', sub: 'Navegue pela linha completa.', unit: 'Versão', options: [['Original', 'Edição Original', 'O clássico que começou tudo.', 'product hero studio red'], ['Intenso', 'Edição Intensa', 'Mais presença, mais personalidade.', 'product studio dark dramatic'], ['Leve', 'Edição Leve', 'Equilíbrio perfeito para o dia a dia.', 'product studio pastel'], ['Limitada', 'Edição Limitada', 'Poucas unidades. Muita história.', 'product studio gold luxury']] },
      catalog: { title: 'Linha completa', sub: 'Escolha o seu.', items: [['Edição Original', 'O mais vendido.', 'R$ 89'], ['Edição Intensa', 'Para quem quer mais.', 'R$ 99'], ['Edição Leve', 'Equilíbrio diário.', 'R$ 89'], ['Kit Degustação', '3 versões em um kit.', 'R$ 229']] },
      faq: [['Qual o prazo de entrega?', 'De 2 a 7 dias úteis, dependendo da região.'], ['Posso trocar?', 'Sim, em até 30 dias, sem burocracia.'], ['Quais as formas de pagamento?', 'Pix, cartão em até 6x e boleto.']],
      testimonials: [['Superou todas as expectativas. Já comprei o segundo.', 'Cliente'], ['A embalagem é linda e chegou super rápido.', 'Cliente'], ['Qualidade que você sente no primeiro uso.', 'Cliente']],
      cta: { title: 'Garanta o seu.', text: 'Frete grátis por tempo limitado.', button: 'Comprar agora' },
      marquee: ['Design', 'Qualidade', 'Energia', 'Estilo'],
      extras: ['product', 'selector', 'catalog'],
    },
    fashion: {
      label: 'Moda & Joias', style: 'artistico', images: ['fashion'], q: 'fashion editorial model',
      kw: ['moda', 'roupa', 'roupas', 'boutique', 'loja de roupas', 'brecho', 'joias', 'joalheria', 'semijoias', 'bijuteria', 'bolsas', 'calcados', 'sapatos', 'lingerie', 'moda praia', 'streetwear', 'alfaiataria', 'costura', 'atelie', 'fashion'],
      hero: { titles: ['Vista o que você sente.', 'Estilo não se explica.', 'Peças que contam histórias.'], subs: ['Coleções autorais, produção consciente e caimento que valoriza você.', 'Curadoria de peças atemporais para todos os momentos.'], cta1: 'Ver coleção', cta2: 'Lookbook' },
      about: { title: 'Moda com assinatura', text: 'A {name} cria peças para durar — no armário e na memória. Tecidos nobres, modelagem precisa e produção em pequena escala{em_city}.', hl: ['Produção local', 'Tecidos selecionados', 'Edições limitadas'] },
      services: { title: 'Universo da marca', sub: 'Mais que roupas, uma forma de viver.', items: [['bag', 'Coleções', 'Lançamentos sazonais e cápsulas.'], ['gem', 'Acessórios', 'Joias e complementos exclusivos.'], ['scissors', 'Sob medida', 'Ajustes e peças personalizadas.'], ['truck', 'Envio nacional', 'Receba em casa com embalagem presente.'], ['user', 'Personal stylist', 'Consultoria de estilo individual.'], ['leaf', 'Consciente', 'Produção ética e sustentável.']] },
      stats: [[12, '', 'coleções lançadas'], [30, 'mil', 'clientes'], [100, '%', 'produção nacional'], [4.9, '★', 'avaliação']],
      gallery: { title: 'Lookbook' },
      catalog: { title: 'Destaques', sub: 'Peças mais desejadas.', items: [['Vestido Aurora', 'Linho natural.', 'R$ 489'], ['Blazer Essencial', 'Alfaiataria.', 'R$ 629'], ['Colar Lua', 'Banho de ouro 18k.', 'R$ 259'], ['Bolsa Atelier', 'Couro legítimo.', 'R$ 790']] },
      faq: [['Como sei meu tamanho?', 'Cada peça tem tabela de medidas detalhada.'], ['Posso trocar?', 'Sim, em até 30 dias.'], ['Têm loja física?', 'Sim, venha nos visitar no nosso showroom.']],
      testimonials: [['Caimento perfeito e tecido maravilhoso.', 'Cliente'], ['Recebo elogios toda vez que uso.', 'Cliente'], ['Atendimento impecável e embalagem linda.', 'Cliente']],
      cta: { title: 'Nova coleção disponível.', text: 'Peças limitadas. Garanta a sua.', button: 'Comprar agora' },
      marquee: ['Estilo', 'Atitude', 'Essência', 'Coleção'],
      extras: ['gallery', 'catalog', 'gallery3d'],
    },
    creative: {
      label: 'Criativo & Portfólio', style: 'artistico', images: ['creative'], q: 'creative studio art design',
      kw: ['fotografo', 'fotografia', 'videomaker', 'video', 'filmmaker', 'designer', 'design', 'agencia', 'agencia criativa', 'marketing', 'publicidade', 'branding', 'ilustrador', 'ilustracao', 'artista', 'arte', 'galeria', 'estudio', 'animacao', '3d', 'motion', 'social media', 'produtora', 'portfolio', 'tatuador'],
      hero: { titles: ['Ideias que movem pessoas.', 'Criamos o que ainda não existe.', 'Arte com intenção.'], subs: ['Estratégia, estética e execução impecável para marcas que querem ser lembradas.', 'Projetos autorais que conectam emoção e resultado.'], cta1: 'Ver trabalhos', cta2: 'Iniciar projeto' },
      about: { title: 'Um estúdio movido por curiosidade', text: '{name} transforma ideias em experiências visuais memoráveis. Trabalhamos lado a lado com cada cliente, do conceito à entrega final{em_city}.', hl: ['Projetos premiados', 'Processo colaborativo', 'Entrega no prazo'] },
      services: { title: 'O que fazemos', sub: 'Do conceito à execução.', items: [['palette', 'Identidade visual', 'Marcas com personalidade e consistência.'], ['camera', 'Fotografia', 'Ensaios, produtos e campanhas.'], ['film', 'Vídeo & motion', 'Filmes, animações e conteúdo.'], ['code', 'Web & digital', 'Sites e experiências interativas.'], ['target', 'Estratégia', 'Posicionamento e narrativa de marca.'], ['sparkles', 'Direção de arte', 'Conceito visual para campanhas.']] },
      stats: [[180, '+', 'projetos entregues'], [14, '', 'prêmios'], [60, '+', 'marcas atendidas'], [9, '', 'anos criando']],
      story: [['Curiosidade.', 'Todo projeto começa com uma pergunta.', 'artist studio sketch'], ['Conexões.', 'Ideias se encontram e viram algo novo.', 'abstract light fibers'], ['Impacto.', 'E o resultado fala por si.', 'creative exhibition gallery']],
      gallery: { title: 'Trabalhos selecionados' },
      process: { title: 'Processo', steps: [['Imersão', 'Entendemos sua marca, público e objetivos.'], ['Conceito', 'Apresentamos caminhos criativos.'], ['Criação', 'Desenvolvemos com revisões colaborativas.'], ['Entrega', 'Arquivos finais e guia de uso.']] },
      faq: [['Qual o prazo médio de um projeto?', 'Entre 2 e 8 semanas, conforme o escopo.'], ['Atendem fora da cidade?', 'Sim, trabalhamos com clientes do mundo todo.'], ['Como é feito o orçamento?', 'Após uma conversa inicial gratuita.']],
      testimonials: [['Entenderam nossa marca melhor que nós mesmos.', 'Diretora de marketing'], ['Criatividade com método. Resultado incrível.', 'Fundador'], ['Superaram todas as expectativas.', 'Cliente']],
      cta: { title: 'Tem uma ideia?', text: 'Vamos transformá-la em algo inesquecível.', button: 'Iniciar projeto' },
      marquee: ['Criar', 'Conectar', 'Inspirar', 'Impactar'],
      extras: ['gallery3d', 'story', 'process'],
    },
    music: {
      label: 'Música & Entretenimento', style: 'vibrante', images: ['music'], q: 'concert stage lights',
      kw: ['musica', 'musico', 'banda', 'cantor', 'cantora', 'dj', 'show', 'shows', 'estudio de gravacao', 'escola de musica', 'produtor musical', 'festival', 'podcast', 'radio', 'teatro', 'cinema', 'humorista', 'artista musical'],
      hero: { titles: ['Sinta o som.', 'Ao vivo é outra coisa.', 'A música que move você.'], subs: ['Shows, lançamentos e experiências que transformam noites comuns em histórias.', 'Ouça, assista e venha viver isso de perto.'], cta1: 'Ver agenda', cta2: 'Ouvir agora' },
      about: { title: 'Por trás do palco', text: '{name} vive de música. Cada apresentação é pensada para criar conexão real com o público — do primeiro acorde ao último bis.', hl: ['Shows por todo o Brasil', 'Repertório autoral', 'Produção completa'] },
      services: { title: 'Experiências', sub: 'Para palcos, eventos e fones de ouvido.', items: [['music', 'Shows', 'Apresentações completas com banda e luz.'], ['mic', 'Eventos privados', 'Casamentos, festas e corporativos.'], ['headphones', 'Lançamentos', 'Novos singles em todas as plataformas.'], ['ticket', 'Ingressos', 'Garanta seu lugar na próxima data.'], ['film', 'Clipes', 'Assista aos vídeos oficiais.'], ['bag', 'Loja', 'Merch oficial e edições especiais.']] },
      stats: [[300, '+', 'shows realizados'], [5, 'mi', 'de streams'], [80, 'mil', 'seguidores'], [3, '', 'álbuns']],
      story: [['As luzes apagam.', 'O público segura a respiração.', 'stage dark lights'], ['O som explode.', 'E todo mundo canta junto.', 'concert crowd lights'], ['Fica a memória.', 'Até o próximo show.', 'music festival night']],
      catalog: { title: 'Agenda', sub: 'Próximas datas.', items: [['São Paulo', 'Casa de shows — 21h', '12 DEZ'], ['Rio de Janeiro', 'Arena — 22h', '19 DEZ'], ['Belo Horizonte', 'Festival — 20h', '09 JAN'], ['Curitiba', 'Teatro — 21h', '23 JAN']] },
      faq: [['Como contratar para eventos?', 'Envie uma mensagem com data e local pelo WhatsApp.'], ['Onde comprar ingressos?', 'Na seção Agenda, com links oficiais.'], ['Tem kit imprensa?', 'Sim, solicite pelo e-mail de contato.']],
      testimonials: [['Melhor show da minha vida!', 'Fã'], ['Contratamos para o casamento — foi épico.', 'Cliente'], ['Energia que contagia do começo ao fim.', 'Produtor de eventos']],
      cta: { title: 'Bora pro próximo show?', text: 'Garanta seu ingresso ou contrate para seu evento.', button: 'Ver agenda' },
      marquee: ['Ao vivo', 'Som', 'Luz', 'Energia'],
      extras: ['catalog', 'story', 'gallery3d'],
    },
    education: {
      label: 'Educação', style: 'corporativo', images: ['education'], q: 'students learning classroom',
      kw: ['escola', 'colegio', 'curso', 'cursos', 'idiomas', 'ingles', 'faculdade', 'universidade', 'educacao', 'professor', 'aulas', 'reforco', 'creche', 'bercario', 'educacao infantil', 'autoescola', 'treinamento', 'mentoria', 'preparatorio', 'concurso', 'vestibular', 'ead', 'infoproduto', 'curso online'],
      hero: { titles: ['Aprender transforma.', 'O futuro começa na sala de aula.', 'Conhecimento que abre portas.'], subs: ['Metodologia moderna, professores apaixonados e acompanhamento próximo de cada aluno.', 'Turmas reduzidas, material próprio e resultados comprovados.'], cta1: 'Agendar visita', cta2: 'Ver cursos' },
      about: { title: 'Educação com propósito', text: 'Na {name}, cada aluno é acompanhado de perto. Unimos excelência acadêmica, tecnologia e valores para formar pessoas preparadas para o mundo{em_city}.', hl: ['Turmas reduzidas', 'Professores especialistas', 'Plataforma digital'] },
      services: { title: 'Cursos & programas', sub: 'Para cada fase da jornada.', items: [['book', 'Ensino regular', 'Base sólida com metodologia ativa.'], ['globe', 'Idiomas', 'Inglês e espanhol com foco em conversação.'], ['graduation', 'Preparatório', 'Vestibulares, ENEM e concursos.'], ['code', 'Tecnologia', 'Programação, robótica e pensamento lógico.'], ['users', 'Mentoria', 'Orientação individual de estudos.'], ['monitor', 'Online', 'Aulas ao vivo e gravadas.']] },
      stats: [[3000, '+', 'alunos formados'], [92, '%', 'de aprovação'], [45, '', 'professores'], [25, '', 'anos de história']],
      process: { title: 'Como ingressar', steps: [['Conheça', 'Agende uma visita ou aula experimental.'], ['Avalie', 'Fazemos um diagnóstico de nível.'], ['Matricule-se', 'Escolha o plano e a turma ideal.'], ['Evolua', 'Acompanhamento contínuo e relatórios.']] },
      pricing: { title: 'Investimento', plans: [['Regular', 'R$ 390', '/mês', ['2 aulas/semana', 'Material incluso'], false], ['Intensivo', 'R$ 590', '/mês', ['4 aulas/semana', 'Mentoria mensal', 'Simulados'], true], ['Online', 'R$ 190', '/mês', ['Aulas ao vivo', 'Acesso às gravações'], false]] },
      faq: [['Tem aula experimental?', 'Sim, agende uma aula gratuita.'], ['Qual o tamanho das turmas?', 'No máximo 12 alunos por turma.'], ['Emite certificado?', 'Sim, ao final de cada módulo.']],
      testimonials: [['Meu filho passou a amar estudar.', 'Mãe de aluno'], ['Aprovado na federal graças ao preparatório!', 'Ex-aluno'], ['Professores muito dedicados.', 'Aluna']],
      cta: { title: 'Matrículas abertas.', text: 'Vagas limitadas para o próximo semestre.', button: 'Garantir vaga' },
      marquee: ['Aprender', 'Crescer', 'Descobrir', 'Conquistar'],
      extras: ['process', 'pricing'],
    },
    events: {
      label: 'Eventos & Casamentos', style: 'luxo', images: ['events'], q: 'wedding event decoration',
      kw: ['casamento', 'casamentos', 'eventos', 'evento', 'buffet', 'festa', 'festas', 'cerimonial', 'decoracao', 'assessoria de eventos', 'espaco de eventos', 'debutante', 'formatura', 'aniversario', 'wedding', 'noiva', 'convites', 'locacao de mesas'],
      hero: { titles: ['O dia que vocês vão lembrar para sempre.', 'Celebrações com alma.', 'Cada detalhe, uma emoção.'], subs: ['Planejamento completo, fornecedores selecionados e uma equipe que cuida de tudo para você só aproveitar.', 'Do intimista ao grandioso, criamos eventos com a sua história.'], cta1: 'Solicitar orçamento', cta2: 'Ver eventos' },
      about: { title: 'Transformamos sonhos em celebração', text: '{name} assina eventos que emocionam. Cuidamos de cada etapa com sensibilidade, organização e muito carinho{em_city}.', hl: ['Assessoria completa', 'Fornecedores selecionados', 'Equipe no dia do evento'] },
      services: { title: 'Serviços', sub: 'Tudo para o seu grande dia.', items: [['heart', 'Casamentos', 'Do pedido à festa, tudo planejado.'], ['cake', 'Aniversários & debutantes', 'Festas personalizadas e marcantes.'], ['briefcase', 'Corporativos', 'Convenções, lançamentos e confraternizações.'], ['sparkles', 'Decoração', 'Cenografia, flores e iluminação.'], ['utensils', 'Buffet', 'Cardápios assinados por chefs.'], ['music', 'Som & luz', 'DJs, bandas e estrutura completa.']] },
      stats: [[600, '+', 'eventos realizados'], [15, '', 'anos de experiência'], [100, '%', 'noivas indicam'], [50, '+', 'fornecedores parceiros']],
      story: [['O sim.', 'Um momento que muda tudo.', 'wedding ceremony emotional'], ['A festa.', 'Gente querida, luz bonita, música boa.', 'wedding reception lights'], ['A memória.', 'Para contar por toda a vida.', 'wedding couple sunset']],
      gallery: { title: 'Eventos realizados' },
      process: { title: 'Como trabalhamos', steps: [['Encontro', 'Conhecemos vocês e o evento dos sonhos.'], ['Proposta', 'Orçamento claro e cronograma.'], ['Planejamento', 'Fornecedores, degustações e provas.'], ['Celebração', 'Nossa equipe cuida de tudo no dia.']] },
      faq: [['Com quanto tempo de antecedência devo contratar?', 'Para casamentos, recomendamos de 8 a 12 meses.'], ['Vocês têm espaço próprio?', 'Atendemos em nosso espaço ou no local de sua escolha.'], ['Fazem eventos pequenos?', 'Sim, de 20 a 800 convidados.']],
      testimonials: [['Foi o dia mais lindo das nossas vidas. Obrigada!', 'Noiva'], ['Não precisei me preocupar com nada.', 'Cliente'], ['Os convidados elogiam até hoje.', 'Noivo']],
      cta: { title: 'Vamos celebrar juntos?', text: 'Conte sua ideia e receba uma proposta.', button: 'Solicitar orçamento' },
      marquee: ['Amor', 'Festa', 'Detalhe', 'Emoção'],
      extras: ['story', 'process', 'gallery'],
    },
    travel: {
      label: 'Turismo & Viagens', style: 'cinematico', images: ['travel', 'nature'], q: 'travel destination landscape',
      kw: ['viagem', 'viagens', 'turismo', 'agencia de viagens', 'passeio', 'passeios', 'excursao', 'transfer', 'intercambio', 'cruzeiro', 'mergulho', 'trilha', 'ecoturismo', 'aventura', 'camping', 'safari', 'esqui', 'ski', 'neve', 'guia turistico', 'rafting', 'balonismo'],
      hero: { titles: ['O mundo está esperando.', 'Viaje para sentir.', 'Destinos que mudam você.'], subs: ['Roteiros sob medida, experiências exclusivas e suporte do embarque ao retorno.', 'Paisagens de tirar o fôlego, planejamento sem estresse.'], cta1: 'Planejar viagem', cta2: 'Ver destinos' },
      about: { title: 'Viagens desenhadas para você', text: '{name} cria experiências que vão além do turismo. Conhecemos cada destino de perto para oferecer roteiros autênticos, seguros e inesquecíveis.', hl: ['Roteiros personalizados', 'Suporte 24h na viagem', 'Parceiros locais'] },
      services: { title: 'Experiências', sub: 'Escolha sua próxima história.', items: [['plane', 'Pacotes completos', 'Aéreo, hotel e passeios em um só lugar.'], ['compass', 'Roteiros sob medida', 'Viagens desenhadas para o seu perfil.'], ['mountain', 'Aventura', 'Trilhas, esqui, mergulho e expedições.'], ['heart', 'Lua de mel', 'Destinos românticos e surpresas.'], ['users', 'Grupos', 'Viagens em família e corporativas.'], ['shield', 'Seguro viagem', 'Tranquilidade em qualquer destino.']] },
      stats: [[80, '+', 'destinos'], [15, 'mil', 'viajantes'], [4.9, '★', 'avaliação'], [24, 'h', 'de suporte']],
      story: [['Parta.', 'A melhor parte começa no embarque.', 'airplane window clouds'], ['Explore.', 'Paisagens que ficam na alma.', 'mountain landscape adventure'], ['Volte diferente.', 'Toda viagem muda alguma coisa.', 'sunset travel beach']],
      selector: { title: 'Escolha seu destino', sub: 'Inspire-se com nossos roteiros.', unit: 'Destino', options: [['Montanhas', 'Alpes & neve', 'Chalés aconchegantes, esqui e paisagens brancas.', 'snowy mountains chalet'], ['Praia', 'Caribe & ilhas', 'Águas cristalinas e resorts pé na areia.', 'tropical beach turquoise'], ['Cultura', 'Europa clássica', 'Museus, gastronomia e cidades históricas.', 'european city old town'], ['Natureza', 'Patagônia', 'Glaciares, trilhas e céu infinito.', 'patagonia landscape']] },
      process: { title: 'Sua viagem em 4 passos', steps: [['Conte o sonho', 'Destino, datas e quem vai com você.'], ['Roteiro sob medida', 'Montamos aéreo, hotel e passeios e enviamos a proposta.'], ['Reserva tranquila', 'Cuidamos de reservas, documentos e pagamento parcelado.'], ['Boa viagem', 'Suporte 24h durante toda a viagem.']] },
      faq: [['Vocês emitem passagens?', 'Sim, cuidamos de aéreo, hotel e passeios.'], ['Posso parcelar?', 'Sim, em até 12x no cartão.'], ['E se algo der errado na viagem?', 'Nosso suporte 24h resolve para você.']],
      testimonials: [['Viagem perfeita, cada detalhe planejado.', 'Viajante'], ['Lua de mel dos sonhos!', 'Casal'], ['Suporte rápido quando precisamos.', 'Família']],
      cta: { title: 'Para onde vamos?', text: 'Fale com um especialista e receba um roteiro.', button: 'Planejar minha viagem' },
      marquee: ['Explorar', 'Sentir', 'Descobrir', 'Viver'],
      extras: ['story', 'selector'],
    },
    auto: {
      label: 'Automotivo', style: 'tech', images: ['auto'], q: 'car garage dramatic',
      kw: ['oficina', 'mecanica', 'mecanico', 'carro', 'carros', 'auto', 'automotivo', 'concessionaria', 'revenda', 'seminovos', 'lava jato', 'lava rapido', 'estetica automotiva', 'funilaria', 'auto pecas', 'pneus', 'moto', 'motos', 'locadora de veiculos', 'guincho', 'blindagem', 'som automotivo', 'detailing'],
      hero: { titles: ['Performance que se sente.', 'Seu carro em mãos especialistas.', 'Potência, precisão, confiança.'], subs: ['Diagnóstico preciso, peças originais e atendimento transparente.', 'Tecnologia de ponta e equipe certificada para cuidar do que te leva longe.'], cta1: 'Agendar serviço', cta2: 'Ver serviços' },
      about: { title: 'Paixão por máquinas', text: 'A {name} cuida do seu veículo com o rigor que ele merece. Equipamentos modernos, profissionais certificados e orçamento sem surpresas{em_city}.', hl: ['Orçamento transparente', 'Peças com garantia', 'Leva e traz'] },
      services: { title: 'Serviços', sub: 'Tudo para seu veículo.', items: [['wrench', 'Mecânica geral', 'Motor, câmbio, suspensão e freios.'], ['cpu', 'Diagnóstico eletrônico', 'Scanner de última geração.'], ['droplet', 'Troca de óleo', 'Rápida, com filtros e checklist.'], ['sparkles', 'Estética automotiva', 'Polimento, vitrificação e higienização.'], ['shield', 'Revisão preventiva', 'Evite gastos maiores no futuro.'], ['truck', 'Leva e traz', 'Buscamos e entregamos seu carro.']] },
      stats: [[10, 'mil', 'carros atendidos'], [15, '', 'anos'], [6, 'meses', 'de garantia'], [4.9, '★', 'avaliação']],
      product: { title: 'Precisão em cada detalhe', sub: 'Tecnologia a serviço do seu carro.', features: [['Scanner avançado', 'Leitura completa da central.'], ['Peças originais', 'Qualidade de fábrica.'], ['Garantia', 'Seis meses em todos os serviços.'], ['Relatório', 'Fotos e vídeo do serviço.']] },
      catalog: { title: 'Serviços mais pedidos', sub: 'Valores a partir de.', items: [['Troca de óleo', 'Com filtro e checklist.', 'R$ 189'], ['Alinhamento + balanceamento', '4 rodas.', 'R$ 129'], ['Revisão completa', '40 itens verificados.', 'R$ 390'], ['Polimento técnico', 'Remoção de riscos leves.', 'R$ 450']] },
      faq: [['Fazem orçamento sem compromisso?', 'Sim, diagnóstico e orçamento transparentes.'], ['Têm garantia?', 'Seis meses em peças e serviços.'], ['Atendem todas as marcas?', 'Sim, nacionais e importados.']],
      testimonials: [['Honestidade rara em oficina. Recomendo!', 'Cliente'], ['Meu carro voltou parecendo novo.', 'Cliente'], ['Rápidos e com preço justo.', 'Cliente']],
      cta: { title: 'Seu carro merece.', text: 'Agende seu serviço pelo WhatsApp.', button: 'Agendar agora' },
      marquee: ['Potência', 'Precisão', 'Confiança', 'Velocidade'],
      extras: ['product', 'catalog'],
    },
    pets: {
      label: 'Pets', style: 'organico', images: ['pets'], q: 'happy dog pet',
      kw: ['pet', 'pets', 'pet shop', 'petshop', 'veterinario', 'veterinaria', 'clinica veterinaria', 'banho e tosa', 'adestramento', 'hotel para caes', 'creche canina', 'racao', 'cachorro', 'gato', 'dog walker', 'aquario'],
      hero: { titles: ['Amor de quatro patas.', 'Cuidamos de quem você ama.', 'Felicidade em forma de rabinho abanando.'], subs: ['Banho, tosa, veterinário e produtos com todo o carinho que seu pet merece.', 'Profissionais apaixonados por animais e estrutura completa.'], cta1: 'Agendar banho', cta2: 'Nossos serviços' },
      about: { title: 'Feito por quem ama animais', text: 'No {name}, cada pet é tratado como da família. Ambiente seguro, profissionais treinados e muito carinho{em_city}.', hl: ['Equipe apaixonada por pets', 'Ambiente monitorado', 'Leva e traz'] },
      services: { title: 'Serviços', sub: 'Tudo para seu melhor amigo.', items: [['droplet', 'Banho & tosa', 'Produtos hipoalergênicos e muito carinho.'], ['stethoscope', 'Veterinário', 'Consultas, vacinas e exames.'], ['home', 'Hotel & creche', 'Diversão e segurança enquanto você viaja.'], ['target', 'Adestramento', 'Educação positiva para cães.'], ['bag', 'Loja', 'Rações, brinquedos e acessórios.'], ['truck', 'Leva e traz', 'Buscamos seu pet em casa.']] },
      stats: [[8, 'mil', 'pets atendidos'], [4.9, '★', 'avaliação'], [12, '', 'profissionais'], [7, '', 'anos de amor']],
      catalog: { title: 'Tabela', sub: 'Valores a partir de.', items: [['Banho porte pequeno', 'Com secagem e perfume.', 'R$ 55'], ['Banho & tosa', 'Tosa higiênica ou na máquina.', 'R$ 90'], ['Consulta veterinária', 'Clínico geral.', 'R$ 150'], ['Diária hotel', 'Com recreação.', 'R$ 85']] },
      faq: [['Precisa de carteira de vacinação?', 'Sim, para banho, hotel e creche.'], ['Vocês buscam o pet?', 'Sim, temos leva e traz na região.'], ['Atendem gatos?', 'Sim, com horários exclusivos para felinos.']],
      testimonials: [['Minha cachorra ama ir lá!', 'Tutora'], ['Cuidado e carinho de verdade.', 'Tutor'], ['O melhor banho e tosa da cidade.', 'Tutora']],
      cta: { title: 'Seu pet merece o melhor.', text: 'Agende pelo WhatsApp.', button: 'Agendar agora' },
      marquee: ['Amor', 'Cuidado', 'Carinho', 'Diversão'],
      extras: ['catalog'],
    },
    community: {
      label: 'Comunidade & Causas', style: 'organico', images: ['community'], q: 'community volunteers together',
      kw: ['igreja', 'ministerio', 'comunidade', 'ong', 'instituto', 'associacao', 'projeto social', 'voluntariado', 'fundacao', 'causa', 'templo', 'paroquia', 'centro espirita', 'movimento', 'coletivo', 'sindicato', 'politico', 'candidato', 'campanha'],
      hero: { titles: ['Juntos somos mais.', 'Transformando vidas, todos os dias.', 'Um lugar para pertencer.'], subs: ['Uma comunidade de pessoas que acreditam no poder de cuidar umas das outras.', 'Conheça nossos projetos e faça parte dessa história.'], cta1: 'Participar', cta2: 'Conheça os projetos' },
      about: { title: 'Nossa missão', text: '{name} existe para servir. Atuamos com transparência e amor, conectando pessoas, recursos e esperança{em_city}.', hl: ['Transparência total', 'Voluntários engajados', 'Impacto comprovado'] },
      services: { title: 'Como atuamos', sub: 'Frentes de trabalho.', items: [['heart', 'Acolhimento', 'Escuta e apoio a quem precisa.'], ['users', 'Grupos & encontros', 'Momentos de partilha e crescimento.'], ['book', 'Educação', 'Cursos, oficinas e reforço escolar.'], ['gift', 'Doações', 'Alimentos, roupas e itens essenciais.'], ['sun', 'Eventos', 'Celebrações abertas à comunidade.'], ['globe', 'Parcerias', 'Empresas e instituições que somam.']] },
      stats: [[5, 'mil', 'pessoas impactadas'], [200, '+', 'voluntários'], [12, '', 'projetos ativos'], [20, '', 'anos de história']],
      process: { title: 'Como participar', steps: [['Conheça', 'Visite-nos ou participe de um encontro.'], ['Escolha', 'Encontre a frente que combina com você.'], ['Participe', 'Seja voluntário ou doador.'], ['Transforme', 'Acompanhe o impacto da sua ajuda.']] },
      faq: [['Como posso doar?', 'Via Pix, transferência ou itens físicos na sede.'], ['Preciso de experiência para ser voluntário?', 'Não, oferecemos formação.'], ['Onde ficam?', 'Veja o endereço na seção de contato.']],
      testimonials: [['Encontrei uma família aqui.', 'Membro'], ['Ser voluntário mudou minha vida.', 'Voluntária'], ['Trabalho sério e transparente.', 'Doador']],
      cta: { title: 'Faça parte.', text: 'Sua presença e sua ajuda transformam vidas.', button: 'Quero participar' },
      marquee: ['Amor', 'Fé', 'Cuidado', 'Comunidade'],
      extras: ['process'],
    },
    retail: {
      label: 'Comércio', style: 'organico', images: ['retail'], q: 'boutique store interior',
      kw: ['loja', 'mercado', 'supermercado', 'mercearia', 'emporio', 'hortifruti', 'floricultura', 'flores', 'papelaria', 'otica', 'moveis', 'decoracao', 'livraria', 'brinquedos', 'presentes', 'utilidades', 'material de construcao', 'farmacia de manipulacao', 'acougue', 'conveniencia', 'atacado', 'distribuidora'],
      hero: { titles: ['Tudo o que você procura, num só lugar.', 'Qualidade que você leva para casa.', 'Feito para o seu dia a dia.'], subs: ['Variedade, preço justo e atendimento de quem conhece você pelo nome.', 'Produtos selecionados, entrega rápida e ofertas toda semana.'], cta1: 'Ver produtos', cta2: 'Pedir pelo WhatsApp' },
      about: { title: 'Perto de você', text: 'O {name} nasceu para facilitar a sua rotina. Selecionamos produtos de qualidade com preços justos e um atendimento que faz diferença{em_city}.', hl: ['Entrega no mesmo dia', 'Ofertas semanais', 'Pague como preferir'] },
      services: { title: 'Por que comprar aqui', sub: 'Vantagens para você.', items: [['bag', 'Variedade', 'Centenas de produtos selecionados.'], ['truck', 'Entrega rápida', 'Receba no mesmo dia.'], ['dollar', 'Preço justo', 'Ofertas toda semana.'], ['message', 'Pedido no WhatsApp', 'Peça sem sair de casa.'], ['gift', 'Presentes', 'Embalagem presente grátis.'], ['star', 'Clube fidelidade', 'Ganhe pontos e descontos.']] },
      stats: [[2, 'mil', 'produtos'], [15, 'mil', 'clientes'], [4.8, '★', 'avaliação'], [12, '', 'anos no bairro']],
      catalog: { title: 'Destaques da semana', sub: 'Ofertas por tempo limitado.', items: [['Produto destaque', 'Mais vendido da semana.', 'R$ 29,90'], ['Kit especial', 'Combo com desconto.', 'R$ 79,90'], ['Novidade', 'Acabou de chegar.', 'R$ 49,90'], ['Oferta relâmpago', 'Só hoje.', 'R$ 19,90']] },
      faq: [['Fazem entrega?', 'Sim, entregamos na região no mesmo dia.'], ['Quais formas de pagamento?', 'Pix, cartão e dinheiro.'], ['Qual o horário?', 'Segunda a sábado, das 8h às 20h.']],
      testimonials: [['Atendimento nota 10 e entrega rápida.', 'Cliente'], ['Sempre encontro o que preciso.', 'Cliente'], ['Preços ótimos e produtos de qualidade.', 'Cliente']],
      cta: { title: 'Peça agora.', text: 'Faça seu pedido pelo WhatsApp e receba hoje.', button: 'Pedir pelo WhatsApp' },
      marquee: ['Qualidade', 'Variedade', 'Preço', 'Confiança'],
      extras: ['catalog'],
    },
    homeservices: {
      label: 'Serviços Residenciais', style: 'corporativo', images: ['services'], q: 'home cleaning service',
      kw: ['limpeza', 'faxina', 'diarista', 'lavanderia', 'mudancas', 'jardinagem', 'jardineiro', 'dedetizacao', 'chaveiro', 'eletricista', 'encanador', 'hidraulica', 'ar condicionado', 'climatizacao', 'manutencao', 'marido de aluguel', 'seguranca', 'portaria', 'cameras', 'alarmes', 'vidros', 'desentupidora', 'piscineiro', 'zeladoria', 'conserto', 'assistencia tecnica', 'celular'],
      hero: { titles: ['Resolvido. Do jeito certo.', 'Sua casa em boas mãos.', 'Serviço rápido, sem dor de cabeça.'], subs: ['Profissionais verificados, orçamento na hora e garantia em todos os serviços.', 'Atendimento ágil, preço justo e acabamento caprichado.'], cta1: 'Pedir orçamento', cta2: 'Ver serviços' },
      about: { title: 'Confiança em cada visita', text: 'A {name} atende com pontualidade, limpeza e transparência. Nossos profissionais são treinados, uniformizados e comprometidos com o resultado{em_city}.', hl: ['Profissionais verificados', 'Garantia no serviço', 'Atendimento no mesmo dia'] },
      services: { title: 'Serviços', sub: 'O que podemos resolver por você.', items: [['wrench', 'Manutenção', 'Reparos elétricos, hidráulicos e gerais.'], ['sparkles', 'Limpeza', 'Residencial, pós-obra e comercial.'], ['shield', 'Segurança', 'Câmeras, alarmes e fechaduras.'], ['leaf', 'Jardim & áreas externas', 'Jardinagem, piscina e paisagismo.'], ['zap', 'Instalações', 'Ar-condicionado, chuveiros e iluminação.'], ['clock', 'Emergências', 'Atendimento rápido quando você precisa.']] },
      stats: [[7, 'mil', 'atendimentos'], [2, 'h', 'tempo médio de chegada'], [90, 'dias', 'de garantia'], [4.9, '★', 'avaliação']],
      process: { title: 'Como funciona', steps: [['Chame', 'Mande uma mensagem com fotos do problema.'], ['Orçamento', 'Receba o valor antes de qualquer serviço.'], ['Execução', 'Profissional pontual e equipado.'], ['Garantia', 'Algo deu errado? Voltamos sem custo.']] },
      faq: [['O orçamento é gratuito?', 'Sim, sem compromisso.'], ['Atendem aos fins de semana?', 'Sim, inclusive emergências.'], ['Os serviços têm garantia?', 'Sim, 90 dias em todos os serviços.']],
      testimonials: [['Chegaram no horário e resolveram rápido.', 'Cliente'], ['Preço justo e serviço caprichado.', 'Cliente'], ['Já indiquei para todo o condomínio.', 'Cliente']],
      cta: { title: 'Precisa de ajuda agora?', text: 'Fale com a gente pelo WhatsApp.', button: 'Chamar no WhatsApp' },
      marquee: ['Rápido', 'Seguro', 'Garantido', 'Confiável'],
      extras: ['process'],
    },
    agro: {
      label: 'Agro & Campo', style: 'organico', images: ['agro'], q: 'farm field sunrise',
      kw: ['fazenda', 'agro', 'agronegocio', 'agricultura', 'pecuaria', 'gado', 'cafe especial', 'sitio', 'haras', 'cavalos', 'organicos', 'hortalicas', 'cooperativa', 'sementes', 'fertilizantes', 'maquinas agricolas', 'apicultura', 'mel', 'queijo artesanal', 'laticinios', 'vinicola', 'olivais'],
      hero: { titles: ['Da terra para a sua mesa.', 'Tradição que brota do campo.', 'Cultivado com respeito.'], subs: ['Produção responsável, qualidade certificada e o sabor de quem conhece a terra.', 'Gerações de experiência e tecnologia a serviço do campo.'], cta1: 'Conheça a produção', cta2: 'Fale conosco' },
      about: { title: 'Raízes profundas', text: '{name} cultiva com cuidado e respeito à natureza. Unimos tradição familiar e técnicas modernas para entregar produtos de excelência{em_city}.', hl: ['Produção sustentável', 'Rastreabilidade', 'Qualidade certificada'] },
      services: { title: 'O que oferecemos', sub: 'Do campo para o mercado.', items: [['leaf', 'Produção própria', 'Controle total da origem.'], ['sun', 'Sustentabilidade', 'Manejo responsável do solo e da água.'], ['truck', 'Distribuição', 'Logística para todo o país.'], ['award', 'Certificações', 'Qualidade comprovada.'], ['users', 'Turismo rural', 'Visitas e experiências na fazenda.'], ['package', 'Venda direta', 'Compre direto do produtor.']] },
      stats: [[3, 'gerações', 'no campo'], [800, 'ha', 'cultivados'], [20, '+', 'produtos'], [100, '%', 'rastreável']],
      story: [['Amanhece no campo.', 'O trabalho começa antes do sol.', 'farm sunrise field'], ['A terra responde.', 'Cuidado vira colheita.', 'harvest crops hands'], ['Chega até você.', 'Fresco, honesto, de origem.', 'farm fresh produce table']],
      process: { title: 'Do campo à sua mesa', steps: [['Cultivo', 'Manejo com respeito à terra e ao tempo de cada cultura.'], ['Colheita', 'No ponto certo, selecionada com cuidado.'], ['Beneficiamento', 'Processo que preserva sabor e qualidade.'], ['Entrega', 'Do campo até a sua casa, com rastreabilidade.']] },
      faq: [['Vendem direto ao consumidor?', 'Sim, pela loja online e na fazenda.'], ['Recebem visitas?', 'Sim, agende uma visita guiada.'], ['Atendem revendedores?', 'Sim, fale com nosso comercial.']],
      testimonials: [['Qualidade que se sente no sabor.', 'Cliente'], ['Visita incrível com as crianças.', 'Família'], ['Parceiro confiável há anos.', 'Revendedor']],
      cta: { title: 'Prove a diferença.', text: 'Compre direto de quem produz.', button: 'Fale conosco' },
      marquee: ['Terra', 'Origem', 'Colheita', 'Tradição'],
      extras: ['story'],
    },
    energy: {
      label: 'Energia & Sustentabilidade', style: 'tech', images: ['solar'], q: 'solar panels sunset',
      kw: ['energia solar', 'solar', 'fotovoltaica', 'energia', 'sustentabilidade', 'eolica', 'carregador eletrico', 'reciclagem', 'meio ambiente', 'eficiencia energetica'],
      hero: { titles: ['Energia limpa. Conta leve.', 'O sol trabalha para você.', 'Economize até 95% na conta de luz.'], subs: ['Projetos solares completos, do estudo à instalação e monitoramento.', 'Tecnologia de ponta, financiamento facilitado e retorno garantido.'], cta1: 'Simular economia', cta2: 'Como funciona' },
      about: { title: 'Energia que transforma', text: 'A {name} leva energia solar para casas, empresas e propriedades rurais com engenharia própria e equipamentos de primeira linha{em_city}.', hl: ['Engenharia própria', 'Equipamentos tier 1', 'Monitoramento por app'] },
      services: { title: 'Soluções', sub: 'Para cada necessidade.', items: [['home', 'Residencial', 'Economia na conta da sua casa.'], ['building', 'Comercial', 'Reduza custos operacionais.'], ['leaf', 'Rural', 'Energia para o agro.'], ['battery', 'Baterias', 'Armazenamento e backup.'], ['zap', 'Carregadores', 'Para veículos elétricos.'], ['chart', 'Monitoramento', 'Acompanhe a geração em tempo real.']] },
      stats: [[1500, '+', 'sistemas instalados'], [95, '%', 'de economia'], [25, 'anos', 'de garantia'], [12, 'mil', 't de CO₂ evitadas']],
      product: { title: 'Tecnologia que rende', sub: 'Painéis e inversores de alta eficiência.', features: [['Alta eficiência', 'Painéis de última geração.'], ['App de monitoramento', 'Geração em tempo real.'], ['25 anos de garantia', 'Performance garantida.'], ['Instalação rápida', 'Em poucos dias.']] },
      process: { title: 'Como funciona', steps: [['Simulação', 'Envie sua conta de luz.'], ['Projeto', 'Engenharia dimensiona o sistema ideal.'], ['Instalação', 'Equipe própria e homologação.'], ['Economia', 'Comece a gerar sua própria energia.']] },
      faq: [['Quanto vou economizar?', 'Até 95% da conta, conforme o consumo.'], ['Tem financiamento?', 'Sim, com parcelas menores que a economia.'], ['Funciona em dias nublados?', 'Sim, com geração reduzida.']],
      testimonials: [['Minha conta caiu de R$ 800 para R$ 60.', 'Cliente'], ['Instalação rápida e equipe muito profissional.', 'Empresa'], ['Investimento que se paga sozinho.', 'Produtor rural']],
      cta: { title: 'Pare de pagar caro.', text: 'Simule sua economia gratuitamente.', button: 'Simular agora' },
      marquee: ['Sol', 'Economia', 'Futuro', 'Energia'],
      extras: ['product', 'process'],
    },
    personal: {
      label: 'Marca Pessoal', style: 'artistico', images: ['portraits', 'creative'], q: 'professional portrait studio',
      kw: ['portfolio pessoal', 'curriculo', 'influencer', 'influenciador', 'palestrante', 'coach', 'mentor', 'consultor pessoal', 'escritor', 'autor', 'blog', 'youtuber', 'creator', 'freelancer', 'personal branding', 'link na bio'],
      hero: { titles: ['Prazer, {name}.', 'Ideias que geram movimento.', 'Conecte-se com quem faz acontecer.'], subs: ['Ajudo pessoas e empresas a irem mais longe com estratégia, conteúdo e experiência real.', 'Palestras, mentorias e conteúdos que transformam.'], cta1: 'Vamos conversar', cta2: 'Conheça meu trabalho' },
      about: { title: 'Minha história', text: 'Sou {name}. Há anos ajudo pessoas a transformarem potencial em resultado. Meu trabalho une experiência prática, estudo constante e muita escuta.', hl: ['+10 anos de experiência', 'Milhares de pessoas impactadas', 'Conteúdo semanal'] },
      services: { title: 'Como posso ajudar', sub: 'Formatos de trabalho.', items: [['mic', 'Palestras', 'Para eventos e empresas.'], ['target', 'Mentoria', 'Acompanhamento individual.'], ['book', 'Cursos', 'Conteúdo aprofundado no seu ritmo.'], ['users', 'Workshops', 'Experiências práticas em grupo.'], ['message', 'Consultoria', 'Estratégia para o seu desafio.'], ['film', 'Conteúdo', 'Vídeos e artigos semanais.']] },
      stats: [[200, '+', 'palestras'], [50, 'mil', 'seguidores'], [1500, '+', 'mentorados'], [12, '', 'anos de carreira']],
      gallery: { title: 'Na mídia & eventos' },
      process: { title: 'Como trabalhamos juntos', steps: [['Conversa', 'Entendo seu objetivo, sem compromisso.'], ['Proposta', 'Desenho o formato ideal, com escopo e prazo claros.'], ['Acompanhamento', 'Entregas e retornos frequentes, de perto.'], ['Resultado', 'Revisamos o que funcionou e damos o próximo passo.']] },
      faq: [['Como contratar uma palestra?', 'Envie data, local e público pelo formulário.'], ['A mentoria é online?', 'Sim, por videochamada.'], ['Tem conteúdo gratuito?', 'Sim, no Instagram e YouTube.']],
      testimonials: [['Mudou minha forma de enxergar a carreira.', 'Mentorado'], ['Palestra incrível, equipe saiu inspirada.', 'RH'], ['Conteúdo direto ao ponto.', 'Seguidor']],
      cta: { title: 'Vamos fazer acontecer?', text: 'Entre em contato e vamos conversar.', button: 'Falar comigo' },
      marquee: ['Inspirar', 'Ensinar', 'Conectar', 'Transformar'],
      extras: ['gallery'],
    },
    gaming: {
      label: 'Games & E-sports', style: 'tech', images: ['gaming'], q: 'gaming setup neon',
      kw: ['games', 'game', 'jogos', 'e sports', 'esports', 'gamer', 'lan house', 'streamer', 'twitch', 'realidade virtual', 'vr', 'escape room', 'boliche', 'kart', 'paintball', 'parque', 'fliperama', 'rpg'],
      hero: { titles: ['Entre no jogo.', 'Level up na vida real.', 'Pronto para a próxima fase?'], subs: ['Equipamentos de ponta, campeonatos e uma comunidade que joga junto.', 'Experiências imersivas para jogar, competir e se divertir.'], cta1: 'Jogar agora', cta2: 'Ver experiências' },
      about: { title: 'Feito por gamers, para gamers', text: '{name} é o ponto de encontro de quem leva diversão a sério. Estrutura de ponta, eventos frequentes e uma comunidade incrível.', hl: ['Equipamentos de última geração', 'Campeonatos mensais', 'Comunidade ativa'] },
      services: { title: 'Experiências', sub: 'Escolha sua missão.', items: [['gamepad', 'Arena gamer', 'PCs e consoles de última geração.'], ['award', 'Campeonatos', 'Competições com premiação.'], ['users', 'Festas & eventos', 'Aniversários e corporativos.'], ['headphones', 'Streaming', 'Estúdio para criadores.'], ['zap', 'Realidade virtual', 'Imersão total.'], ['coffee', 'Lounge', 'Snacks e bebidas.']] },
      stats: [[40, '', 'máquinas'], [120, '+', 'torneios'], [15, 'mil', 'jogadores'], [24, 'h', 'nos fins de semana']],
      product: { title: 'Setup de outro nível', sub: 'Performance competitiva.', features: [['240 Hz', 'Monitores de alta taxa.'], ['RTX', 'Placas de última geração.'], ['Fibra', 'Latência mínima.'], ['Periféricos pro', 'Teclado, mouse e headset.']] },
      pricing: { title: 'Pacotes', plans: [['Avulso', 'R$ 15', '/hora', ['Qualquer máquina', 'Sem cadastro'], false], ['Passe mensal', 'R$ 199', '/mês', ['60h de jogo', 'Desconto em torneios', 'Reserva de máquina'], true], ['Festa', 'R$ 890', '/evento', ['3h de arena exclusiva', 'Até 15 pessoas', 'Snacks'], false]] },
      faq: [['Precisa reservar?', 'Nos fins de semana, recomendamos.'], ['Tem idade mínima?', 'A partir de 10 anos, menores acompanhados.'], ['Como participar dos campeonatos?', 'Inscrições pelo nosso Discord.']],
      testimonials: [['Melhor setup que já joguei.', 'Jogador'], ['Fiz meu aniversário lá — épico.', 'Cliente'], ['Campeonatos muito bem organizados.', 'Competidor']],
      cta: { title: 'Seu lugar no jogo.', text: 'Reserve sua máquina agora.', button: 'Reservar' },
      marquee: ['Play', 'Compete', 'Win', 'Level up'],
      extras: ['product', 'pricing'],
    },
    generic: {
      label: 'Negócio', style: 'cinematico', images: ['abstract', 'office'], q: '',
      kw: [],
      hero: { titles: ['{Niche} com excelência.', 'O melhor em {niche}{em_city}.', 'Referência em {niche}.', '{Niche}, do jeito que deveria ser.'], subs: ['{name} entrega {niche} com qualidade, agilidade e atendimento que faz a diferença.', 'Experiência, dedicação e resultados que falam por si. Conheça {name}.'], cta1: 'Fale conosco', cta2: 'Saiba mais' },
      about: { title: 'Sobre {name}', text: '{name} é especialista em {niche}. Nosso compromisso é entregar um serviço impecável, com transparência, proximidade e atenção a cada detalhe{em_city}.', hl: ['Atendimento personalizado', 'Qualidade garantida', 'Equipe experiente'] },
      services: { title: 'O que oferecemos', sub: 'Soluções em {niche} para você.', items: [['star', 'Qualidade superior', 'Padrão elevado em tudo o que fazemos.'], ['users', 'Atendimento próximo', 'Você fala com quem resolve.'], ['zap', 'Agilidade', 'Prazos curtos e compromisso cumprido.'], ['shield', 'Garantia', 'Segurança e tranquilidade para você.'], ['award', 'Experiência', 'Anos de atuação em {niche}.'], ['message', 'Suporte', 'Estamos sempre por perto.']] },
      stats: [[10, '+', 'anos de experiência'], [5, 'mil', 'clientes atendidos'], [98, '%', 'de satisfação'], [24, 'h', 'para responder']],
      story: [['Começa com uma ideia.', 'Entendemos exatamente o que você precisa.', '{q} detail'], ['Ganha forma.', 'Cuidado e técnica em cada etapa.', '{q} work process'], ['E entrega resultado.', 'Do jeito que você imaginou — ou melhor.', '{q} result happy client']],
      selector: { title: 'Escolha a melhor opção', sub: 'Compare e encontre a ideal para você.', unit: 'Opção', options: [['Essencial', 'Plano Essencial', 'O necessário, muito bem feito.', '{q}'], ['Completo', 'Plano Completo', 'O mais escolhido pelos nossos clientes.', '{q} premium'], ['Premium', 'Plano Premium', 'Experiência completa e exclusiva.', '{q} luxury']] },
      product: { title: 'Cada detalhe importa', sub: 'Por que somos diferentes.', features: [['Precisão', 'Atenção a cada detalhe.'], ['Inovação', 'Métodos e ferramentas atuais.'], ['Confiança', 'Transparência do início ao fim.'], ['Resultado', 'Foco no que importa para você.']] },
      pricing: { title: 'Planos', plans: [['Essencial', 'R$ 99', '/mês', ['Atendimento padrão', 'Suporte por e-mail'], false], ['Completo', 'R$ 199', '/mês', ['Tudo do Essencial', 'Atendimento prioritário', 'Relatórios'], true], ['Premium', 'Sob consulta', '', ['Solução personalizada', 'Gerente dedicado'], false]] },
      process: { title: 'Como funciona', steps: [['Contato', 'Fale com a gente pelo WhatsApp ou formulário.'], ['Diagnóstico', 'Entendemos sua necessidade em detalhes.'], ['Execução', 'Colocamos tudo em prática com qualidade.'], ['Entrega', 'Resultado final e acompanhamento.']] },
      faq: [['Como posso contratar?', 'Entre em contato pelo WhatsApp ou formulário do site.'], ['Atendem em qual região?', 'Atendemos{em_city} e região. Consulte disponibilidade.'], ['Quais as formas de pagamento?', 'Pix, cartão de crédito e transferência.']],
      testimonials: [['Atendimento excelente e resultado acima do esperado.', 'Cliente'], ['Profissionais sérios e comprometidos. Recomendo!', 'Cliente'], ['Voltarei sempre. Nota 10!', 'Cliente fiel']],
      cta: { title: 'Vamos começar?', text: 'Fale com a gente e receba atendimento personalizado.', button: 'Falar agora' },
      marquee: ['Qualidade', 'Confiança', 'Excelência', 'Resultado'],
      extras: ['process', 'selector', 'story'],
    },
  };

  // nichos específicos (rótulo, palavras-chave, arquétipo e ajustes)
  const N = [
    { label: 'Resort de esqui', a: 'hospitality', kw: ['esqui', 'ski', 'neve', 'ski resort', 'estacao de esqui'], images: ['ski'], style: 'cinematico', q: 'ski resort chalet snow mountains', over: { hero: { titles: ['Acima das nuvens.', 'A montanha é sua.', 'Neve, silêncio e lareira.'] }, marquee: ['Neve', 'Montanha', 'Lareira', 'Altitude'], story: [['Chegue à montanha.', 'O ar muda. O tempo também.', 'snowy mountain chalet night'], ['Desça a pista.', 'Neve perfeita, pistas para todos os níveis.', 'skiing slope snow'], ['Volte para a lareira.', 'Chocolate quente e vista para os picos.', 'chalet fireplace interior snow view']] } },
    { label: 'Hotel boutique', a: 'hospitality', kw: ['hotel boutique', 'hotel', 'hoteis'] },
    { label: 'Pousada', a: 'hospitality', kw: ['pousada', 'pousadas'], style: 'organico' },
    { label: 'Chalés & glamping', a: 'hospitality', kw: ['chale', 'chales', 'glamping', 'cabana', 'cabanas'], images: ['nature', 'hospitality'], style: 'cinematico' },
    { label: 'Restaurante', a: 'food', kw: ['restaurante'] },
    { label: 'Pizzaria', a: 'food', kw: ['pizzaria', 'pizza'], style: 'vibrante', over: { hero: { titles: ['Massa de longa fermentação. Forno a lenha.', 'A pizza que você merece.', 'Pizza de verdade, sem pressa.'] }, marquee: ['Forno', 'Massa', 'Queijo', 'Lenha'] } },
    { label: 'Hamburgueria', a: 'food', kw: ['hamburgueria', 'burger', 'hamburguer', 'smash'], style: 'vibrante', over: { hero: { titles: ['Smash, suculento, inesquecível.', 'Hambúrguer de respeito.', 'Mordida que vicia.'] } } },
    { label: 'Restaurante japonês', a: 'food', kw: ['sushi', 'japones', 'japonesa', 'temaki', 'poke', 'ramen'], style: 'cinematico' },
    { label: 'Churrascaria', a: 'food', kw: ['churrascaria', 'churrasco', 'steakhouse', 'parrilla'] },
    { label: 'Cafeteria', a: 'cafe', kw: ['cafeteria', 'cafe', 'coffee'] },
    { label: 'Padaria', a: 'cafe', kw: ['padaria', 'panificadora', 'pao'] },
    { label: 'Confeitaria', a: 'cafe', kw: ['confeitaria', 'doceria', 'bolos', 'doces', 'brigadeiro'], style: 'luxo' },
    { label: 'Bar & coquetelaria', a: 'bar', kw: ['bar', 'coquetelaria', 'drinks', 'pub'] },
    { label: 'Cervejaria artesanal', a: 'bar', kw: ['cervejaria', 'cerveja artesanal', 'chopp', 'brewery'], style: 'editorial' },
    { label: 'Vinícola', a: 'agro', kw: ['vinicola', 'vinho', 'vinhos', 'adega', 'enoturismo'], images: ['drinks', 'agro'], style: 'luxo' },
    { label: 'Clínica médica', a: 'health', kw: ['clinica', 'clinica medica', 'medico', 'consultorio'] },
    { label: 'Dentista', a: 'health', kw: ['dentista', 'odontologia', 'odontologica', 'ortodontia', 'implante dentario', 'clareamento'], over: { services: { title: 'Tratamentos', items: [['tooth', 'Clínico geral', 'Limpeza, restaurações e prevenção.'], ['sparkles', 'Clareamento', 'Sorriso mais branco com segurança.'], ['smile', 'Ortodontia', 'Aparelhos fixos e alinhadores invisíveis.'], ['shield', 'Implantes', 'Reabilitação com tecnologia 3D.'], ['heart', 'Odontopediatria', 'Atendimento lúdico para crianças.'], ['star', 'Lentes de contato dental', 'Estética com naturalidade.']] }, hero: { titles: ['Seu sorriso, nossa obra-prima.', 'Sorria sem medo.', 'Odontologia moderna e sem dor.'] } } },
    { label: 'Psicólogo(a)', a: 'health', kw: ['psicologo', 'psicologa', 'psicologia', 'terapia', 'psicoterapia', 'psiquiatra'], style: 'organico', over: { hero: { titles: ['Um espaço seguro para ser você.', 'Cuidar da mente é cuidar da vida.', 'Vamos conversar?'] } } },
    { label: 'Nutricionista', a: 'health', kw: ['nutricionista', 'nutricao', 'dieta', 'emagrecimento'], style: 'organico', images: ['food', 'health'] },
    { label: 'Fisioterapia', a: 'health', kw: ['fisioterapia', 'fisioterapeuta', 'rpg', 'quiropraxia', 'osteopatia'] },
    { label: 'Clínica veterinária', a: 'pets', kw: ['veterinario', 'veterinaria', 'clinica veterinaria', 'hospital veterinario'], style: 'corporativo' },
    { label: 'Pet shop', a: 'pets', kw: ['pet shop', 'petshop', 'banho e tosa'] },
    { label: 'Salão de beleza', a: 'beauty', kw: ['salao', 'salao de beleza', 'cabeleireiro', 'cabeleireira'] },
    { label: 'Clínica de estética', a: 'beauty', kw: ['estetica', 'harmonizacao', 'botox', 'clinica de estetica', 'dermato'], style: 'minimal', images: ['beauty', 'cosmetics'] },
    { label: 'Estúdio de tatuagem', a: 'beauty', kw: ['tatuagem', 'tattoo', 'tatuador', 'piercing'], style: 'editorial', images: ['creative', 'beauty'], over: { hero: { titles: ['Arte que fica na pele.', 'Sua história, nosso traço.', 'Tinta, técnica e atitude.'] } } },
    { label: 'Barbearia', a: 'barber', kw: ['barbearia', 'barbeiro', 'barber shop'] },
    { label: 'Academia', a: 'fitness', kw: ['academia', 'gym', 'musculacao'] },
    { label: 'CrossFit', a: 'fitness', kw: ['crossfit', 'box', 'funcional'], style: 'editorial' },
    { label: 'Personal trainer', a: 'fitness', kw: ['personal', 'personal trainer'], style: 'tech' },
    { label: 'Artes marciais', a: 'fitness', kw: ['jiu jitsu', 'muay thai', 'boxe', 'karate', 'judo', 'mma', 'luta', 'artes marciais'], style: 'editorial' },
    { label: 'Studio de yoga', a: 'wellness', kw: ['yoga', 'ioga'] },
    { label: 'Studio de pilates', a: 'wellness', kw: ['pilates'] },
    { label: 'Spa', a: 'wellness', kw: ['spa', 'day spa', 'massagem', 'massoterapia'], style: 'luxo', images: ['beauty', 'yoga'] },
    { label: 'Imobiliária', a: 'realestate', kw: ['imobiliaria', 'corretor', 'corretora de imoveis', 'imoveis'] },
    { label: 'Torre residencial de luxo', a: 'realestate', kw: ['torre', 'empreendimento', 'lancamento', 'incorporadora', 'cobertura', 'condominio de luxo', 'residencial'], images: ['tower', 'realestate'], style: 'minimal' },
    { label: 'Construtora', a: 'construction', kw: ['construtora', 'construcao', 'construction', 'engenharia civil'] },
    { label: 'Reformas', a: 'construction', kw: ['reforma', 'reformas', 'empreiteira', 'pedreiro'] },
    { label: 'Arquitetura & interiores', a: 'construction', kw: ['arquitetura', 'arquiteto', 'arquiteta', 'interiores', 'design de interiores'], style: 'minimal', images: ['realestate', 'construction'], over: { hero: { titles: ['Espaços que contam histórias.', 'Arquitetura que acolhe.', 'Projetar é cuidar de quem vai viver.'] } } },
    { label: 'Marcenaria & planejados', a: 'construction', kw: ['marcenaria', 'moveis planejados', 'marceneiro', 'planejados'], style: 'organico', images: ['realestate'] },
    { label: 'Escritório de advocacia', a: 'professional', kw: ['advocacia', 'advogado', 'advogada', 'juridico', 'direito'], images: ['law'], style: 'luxo', over: { services: { title: 'Áreas de atuação', items: [['scale', 'Direito civil', 'Contratos, família e sucessões.'], ['briefcase', 'Empresarial', 'Societário, contratos e compliance.'], ['users', 'Trabalhista', 'Defesa de empresas e trabalhadores.'], ['dollar', 'Tributário', 'Planejamento e recuperação de tributos.'], ['shield', 'Consumidor', 'Seus direitos garantidos.'], ['home', 'Imobiliário', 'Compra, venda e regularização.']] }, hero: { titles: ['Defendemos o que é seu.', 'Justiça com estratégia.', 'Seu direito, nossa causa.'] } } },
    { label: 'Contabilidade', a: 'professional', kw: ['contabilidade', 'contador', 'contadora', 'contabil', 'imposto de renda', 'mei'], images: ['finance', 'office'] },
    { label: 'Consultoria empresarial', a: 'professional', kw: ['consultoria', 'consultor', 'gestao empresarial'] },
    { label: 'Corretora de seguros', a: 'professional', kw: ['seguros', 'seguro', 'seguradora', 'corretora de seguros'] },
    { label: 'Investimentos & finanças', a: 'professional', kw: ['investimentos', 'financas', 'financeiro', 'planejamento financeiro', 'assessoria de investimentos', 'fintech', 'banco digital'], style: 'tech', images: ['finance', 'tech'] },
    { label: 'Startup SaaS', a: 'tech', kw: ['saas', 'startup', 'plataforma', 'software'] },
    { label: 'Aplicativo', a: 'tech', kw: ['app', 'aplicativo', 'mobile'] },
    { label: 'Agência digital', a: 'creative', kw: ['agencia digital', 'agencia de marketing', 'marketing digital', 'social media', 'trafego pago'], style: 'tech' },
    { label: 'Inteligência artificial', a: 'tech', kw: ['inteligencia artificial', 'ia', 'ai', 'machine learning', 'dados'], style: 'artistico', images: ['tech', 'abstract'] },
    { label: 'Cibersegurança', a: 'tech', kw: ['ciberseguranca', 'seguranca da informacao', 'cyber'] },
    { label: 'Fones & eletrônicos', a: 'product', kw: ['fone', 'fones', 'eletronicos', 'headphone', 'earbuds', 'gadget', 'caixa de som'], style: 'tech', images: ['product', 'tech'], q: 'wireless earbuds product dark', over: { hero: { titles: ['Som que você sente.', 'Silêncio quando quiser. Música quando precisar.', 'Power Core. Pura energia.'] }, product: { title: 'Sub Alphatonic Power Core', sub: 'Engenharia acústica em cada milímetro.', features: [['Controles intuitivos', 'Toque, deslize e pronto.'], ['Cancelamento ativo', 'Silêncio total em um toque.'], ['40h de bateria', 'Do primeiro ao último beat.'], ['Áudio espacial', 'Som em 360°.']] } } },
    { label: 'Marca de bebidas', a: 'product', kw: ['refrigerante', 'energetico', 'bebida', 'bebidas', 'suco', 'kombucha', 'lata', 'soda', 'drink pronto', 'agua'], style: 'vibrante', images: ['drinks', 'product'], q: 'soda can product splash', over: { hero: { titles: ['Sabor que acende.', 'Abra. Sinta. Repita.', 'Energia em cada gole.'] }, selector: { title: 'Escolha seu sabor', sub: 'Cada lata, uma personalidade.', unit: 'Sabor', options: [['Original', 'Clássico', 'O sabor que começou tudo.', 'red soda can studio'], ['Frutas vermelhas', 'Berry Rush', 'Intenso, ácido na medida.', 'berry drink can studio'], ['Cítrico', 'Citrus Wave', 'Refrescante do primeiro ao último gole.', 'citrus drink can studio'], ['Zero', 'Zero Açúcar', 'Todo o sabor, sem açúcar.', 'black soda can studio']] }, marquee: ['Sabor', 'Energia', 'Gelado', 'Agora'] } },
    { label: 'Cosméticos & skincare', a: 'product', kw: ['cosmeticos', 'skincare', 'perfume', 'perfumaria', 'maquiagem marca', 'cremes', 'sabonete'], style: 'minimal', images: ['cosmetics', 'product'] },
    { label: 'Tênis & streetwear', a: 'fashion', kw: ['tenis', 'sneaker', 'sneakers', 'streetwear'], style: 'vibrante', images: ['product', 'fashion'] },
    { label: 'Relógios', a: 'product', kw: ['relogio', 'relogios', 'watch'], style: 'luxo', images: ['product'] },
    { label: 'Suplementos', a: 'product', kw: ['suplementos', 'whey', 'creatina', 'suplemento'], style: 'vibrante', images: ['fitness', 'product'] },
    { label: 'Loja de roupas', a: 'fashion', kw: ['loja de roupas', 'moda', 'roupas', 'boutique', 'moda feminina', 'moda masculina'] },
    { label: 'Joalheria', a: 'fashion', kw: ['joias', 'joalheria', 'semijoias', 'aliancas'], style: 'luxo' },
    { label: 'Fotógrafo(a)', a: 'creative', kw: ['fotografo', 'fotografa', 'fotografia', 'ensaio'] },
    { label: 'Videomaker & produtora', a: 'creative', kw: ['videomaker', 'produtora', 'filmmaker', 'audiovisual', 'filmagem'], style: 'cinematico' },
    { label: 'Estúdio de design', a: 'creative', kw: ['designer', 'design', 'branding', 'estudio criativo'] },
    { label: 'Artista / galeria', a: 'creative', kw: ['artista', 'galeria', 'arte', 'pintor artistico', 'escultor', 'ilustrador'] },
    { label: 'Banda / músico', a: 'music', kw: ['banda', 'musico', 'cantor', 'cantora', 'artista musical'] },
    { label: 'DJ', a: 'music', kw: ['dj', 'djs', 'produtor musical'], style: 'tech' },
    { label: 'Podcast', a: 'music', kw: ['podcast', 'videocast'], style: 'editorial' },
    // escola: site da coordenação para trazer matrículas (sem preços, sem "planos")
    {
      label: 'Escola', a: 'education', style: 'organico', images: ['education'], q: 'school students classroom', autoSys: ['form-matricula'],
      booking: { label: 'Visitas', nav: 'Visitas', title: 'Agende uma visita', subtitle: 'Venha conhecer a escola e conversar com a coordenação. Escolha o dia e o horário.', button: 'Confirmar visita', services: [['Visita à escola', 40], ['Conversa com a coordenação', 30], ['Entrevista de matrícula', 45]], hours: ['07:30', '17:00', 'seg ter qua qui sex'], step: 30 },
      kw: ['escola', 'colegio', 'educacao infantil', 'creche', 'professores', 'coordenacao', 'coordenacao pedagogica', 'escola publica', 'escola estadual', 'escola municipal', 'escola particular', 'ensino fundamental', 'ensino medio', 'matriculas', 'secretaria escolar'],
      over: {
        hero: { titles: ['Matrículas abertas.', 'Onde seu filho aprende e é feliz.', 'Educação que acompanha de perto.'], subs: ['Da Educação Infantil ao Ensino Médio, com professores que conhecem cada aluno pelo nome.', 'Ensino de qualidade, valores e uma escola perto da família. Venha conhecer a {name}.'], cta1: 'Fazer pré-matrícula', cta2: 'Agendar visita', eyebrow: 'Escola' },
        about: { title: 'Nossa proposta pedagógica', text: 'Na {name}, cada aluno é visto por inteiro. Unimos ensino de qualidade, valores e acolhimento para formar crianças e jovens preparados para o futuro{em_city}.', hl: ['Professores qualificados', 'Coordenação presente', 'Família perto da escola'] },
        services: { title: 'Etapas de ensino', sub: 'Uma jornada completa, do primeiro dia à formatura.', items: [['heart', 'Educação Infantil', 'Rotina acolhedora para brincar, descobrir e conviver.'], ['book', 'Ensino Fundamental I', '1º ao 5º ano: alfabetização sólida e leitura todos os dias.'], ['graduation', 'Ensino Fundamental II', '6º ao 9º ano: professores especialistas e projetos.'], ['star', 'Ensino Médio', 'Preparação para o ENEM, vestibulares e para a vida.'], ['sun', 'Integral e contraturno', 'Tarefa orientada, esportes, artes e idiomas.'], ['users', 'Acompanhamento', 'Coordenação e família caminhando juntas.']] },
        stats: [[30, '', 'anos educando'], [800, '+', 'alunos'], [60, '', 'professores'], [98, '%', 'das famílias recomendam']],
        story: [['O primeiro dia.', 'Acolhimento desde a chegada: cada aluno é recebido pelo nome.', 'school entrance students arriving morning'], ['A sala de aula.', 'Turmas acompanhadas de perto por professores dedicados.', 'teacher and students in classroom'], ['O recreio.', 'Esporte, arte e amizade também ensinam.', 'children playing school courtyard'], ['As conquistas.', 'Feiras, olimpíadas e projetos que mostram do que eles são capazes.', 'students science fair project'], ['A formatura.', 'Prontos para a próxima etapa e para a vida.', 'graduation students celebrating']],
        selector: { title: 'Encontre a etapa do seu filho', sub: 'Toque e veja como é cada fase na {name}.', unit: 'Etapa', options: [['Infantil', 'Educação Infantil', 'Brincar, descobrir e conviver. Rotina acolhedora, desenvolvimento integral e muito carinho.', 'kindergarten children playing classroom'], ['Fundamental I', 'Ensino Fundamental I', '1º ao 5º ano. Alfabetização sólida, leitura, matemática e curiosidade científica.', 'elementary school children reading'], ['Fundamental II', 'Ensino Fundamental II', '6º ao 9º ano. Autonomia, projetos e professores especialistas por disciplina.', 'middle school students classroom project'], ['Médio', 'Ensino Médio', 'Preparação para o ENEM e vestibulares, com orientação para a escolha da profissão.', 'high school students studying']] },
        gallery: { title: 'Nossa estrutura', items: ['Salas de aula', 'Biblioteca', 'Laboratório', 'Quadra', 'Pátio', 'Refeitório', 'Sala de informática', 'Parquinho'] },
        process: { title: 'Como fazer a matrícula', steps: [['Venha nos conhecer', 'Agende uma visita com a coordenação e conheça a escola.'], ['Faça a pré-matrícula', 'Preencha o formulário aqui no site. Leva 2 minutos.'], ['Entregue os documentos', 'A secretaria confirma a vaga e diz o que levar.'], ['Bem-vindo!', 'Matrícula confirmada: agora ele faz parte da {name}.']] },
        faq: [['As matrículas estão abertas?', 'Sim! Faça a pré-matrícula pelo site e a secretaria entra em contato para confirmar a vaga.'], ['Quais documentos preciso levar?', 'Certidão de nascimento do aluno, RG e CPF do responsável, comprovante de residência, cartão de vacina e histórico ou declaração escolar.'], ['Posso visitar a escola antes?', 'Claro. Agende uma visita com a coordenação pelo WhatsApp.'], ['Quais são os turnos?', 'Manhã, tarde e integral, conforme a etapa de ensino.'], ['Como a escola acompanha meu filho?', 'Com reuniões de pais, boletins e contato direto com a coordenação.']],
        testimonials: [['Meu filho chega em casa feliz, contando tudo o que aprendeu.', 'Família do 2º ano'], ['A coordenação sempre nos ouve. A escola é perto da família.', 'Família do 6º ano'], ['Estudei aqui do infantil ao médio e saí preparado para a faculdade.', 'Ex-aluno(a)']],
        cta: { title: 'Matrículas abertas.', text: 'Garanta a vaga do seu filho para o próximo ano letivo. As vagas por turma são limitadas.', button: 'Fazer pré-matrícula' },
        contact: { title: 'Fale com a secretaria', text: 'Tire dúvidas sobre matrículas, visitas e documentos. Respondemos rápido.', hours: 'Seg a sex, 7h–17h' },
        marquee: ['Aprender', 'Conviver', 'Descobrir', 'Crescer'],
        extras: ['process', 'selector'],
        noPrices: true,
        mustHave: ['process'],
      },
    },
    { label: 'Escola de idiomas', a: 'education', kw: ['idiomas', 'ingles', 'espanhol', 'curso de ingles'] },
    { label: 'Curso online', a: 'education', kw: ['curso online', 'infoproduto', 'ead', 'mentoria online', 'treinamento online'], style: 'tech' },
    { label: 'Autoescola', a: 'education', kw: ['autoescola', 'cfc', 'habilitacao'], images: ['auto', 'education'] },
    { label: 'Casamentos', a: 'events', kw: ['casamento', 'casamentos', 'wedding', 'noivas', 'cerimonial'] },
    { label: 'Buffet & festas', a: 'events', kw: ['buffet', 'festa infantil', 'festas', 'aniversario'], style: 'vibrante' },
    { label: 'Agência de viagens', a: 'travel', kw: ['agencia de viagens', 'viagens', 'turismo', 'pacotes de viagem'] },
    { label: 'Passeios & aventura', a: 'travel', kw: ['passeios', 'aventura', 'ecoturismo', 'trilhas', 'mergulho', 'rafting', 'expedicao'] },
    { label: 'Oficina mecânica', a: 'auto', kw: ['oficina', 'mecanica', 'mecanico', 'auto center'] },
    { label: 'Concessionária & seminovos', a: 'auto', kw: ['concessionaria', 'seminovos', 'revenda de carros', 'loja de carros', 'veiculos'], style: 'cinematico' },
    { label: 'Estética automotiva', a: 'auto', kw: ['estetica automotiva', 'lava jato', 'lava rapido', 'detailing', 'polimento', 'vitrificacao'] },
    { label: 'Igreja', a: 'community', kw: ['igreja', 'ministerio', 'paroquia', 'templo', 'comunidade crista'], style: 'cinematico' },
    { label: 'ONG / projeto social', a: 'community', kw: ['ong', 'projeto social', 'instituto', 'fundacao', 'voluntariado'] },
    { label: 'Floricultura', a: 'retail', kw: ['floricultura', 'flores', 'buque', 'florista'], images: ['flowers'], style: 'luxo' },
    { label: 'Mercado & empório', a: 'retail', kw: ['mercado', 'supermercado', 'emporio', 'mercearia', 'hortifruti'] },
    { label: 'Ótica', a: 'retail', kw: ['otica', 'oculos'], images: ['product', 'retail'], style: 'minimal' },
    { label: 'Limpeza profissional', a: 'homeservices', kw: ['limpeza', 'faxina', 'diarista', 'higienizacao'] },
    { label: 'Eletricista', a: 'homeservices', kw: ['eletricista', 'eletrica', 'instalacoes eletricas'] },
    { label: 'Encanador', a: 'homeservices', kw: ['encanador', 'hidraulica', 'desentupidora', 'vazamento'] },
    { label: 'Climatização', a: 'homeservices', kw: ['ar condicionado', 'climatizacao', 'refrigeracao'] },
    { label: 'Assistência técnica', a: 'homeservices', kw: ['assistencia tecnica', 'conserto de celular', 'celular', 'notebook', 'informatica'], style: 'tech', images: ['tech', 'services'] },
    { label: 'Fazenda & agro', a: 'agro', kw: ['fazenda', 'agro', 'agronegocio', 'agricultura', 'pecuaria'] },
    { label: 'Café especial', a: 'agro', kw: ['cafe especial', 'torrefacao', 'fazenda de cafe'], images: ['coffee', 'agro'] },
    { label: 'Energia solar', a: 'energy', kw: ['energia solar', 'solar', 'fotovoltaica', 'placas solares'] },
    { label: 'Coach / mentor', a: 'personal', kw: ['coach', 'mentor', 'mentora', 'palestrante'] },
    { label: 'Portfólio pessoal', a: 'personal', kw: ['portfolio', 'curriculo', 'freelancer', 'pessoal'] },
    { label: 'Influenciador(a)', a: 'personal', kw: ['influencer', 'influenciador', 'influenciadora', 'creator', 'youtuber', 'streamer'], style: 'vibrante' },
    { label: 'Arena gamer / e-sports', a: 'gaming', kw: ['games', 'gamer', 'e sports', 'esports', 'lan house', 'arena gamer'] },
    { label: 'Escape room & lazer', a: 'gaming', kw: ['escape room', 'boliche', 'kart', 'paintball', 'parque de diversoes'], style: 'vibrante' },
    { label: 'Metaverso / Web3', a: 'tech', kw: ['metaverso', 'web3', 'nft', 'blockchain', 'cripto'], style: 'minimal', images: ['tower', 'abstract'], over: { hero: { titles: ['Seu próprio andar no metaverso.', 'Uma oportunidade de US$ 5 trilhões.', 'O futuro tem endereço.'] } } },
  ];

  const POPULAR = ['Resort de esqui', 'Hotel boutique', 'Restaurante', 'Barbearia', 'Clínica médica', 'Dentista', 'Academia', 'Imobiliária', 'Torre residencial de luxo', 'Construtora', 'Escritório de advocacia', 'Startup SaaS', 'Marca de bebidas', 'Fones & eletrônicos', 'Loja de roupas', 'Fotógrafo(a)', 'Casamentos', 'Agência de viagens', 'Pet shop', 'Energia solar', 'Cafeteria', 'Igreja', 'Arena gamer / e-sports', 'Coach / mentor'];

  // pré-processa palavras-chave
  N.forEach((n) => (n._kw = n.kw.map(u.norm).concat([u.norm(n.label)])));
  Object.keys(A).forEach((k) => (A[k]._kw = A[k].kw.map(u.norm)));

  function matchScore(text, kw) {
    let best = 0;
    for (const k of kw) {
      if (!k) continue;
      const re = new RegExp('(^| )' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '( |$)');
      if (re.test(text)) best = Math.max(best, k.length + 2);
      else if (k.length >= 5 && text.includes(k)) best = Math.max(best, k.length);
    }
    return best;
  }

  /* Detecta o nicho a partir de qualquer texto livre (em qualquer formato). */
  function detect(raw) {
    const text = u.norm(raw);
    if (!text) return { known: false, label: '', archetype: 'generic', def: A.generic };
    let best = null,
      bestScore = 0;
    for (const n of N) {
      const s = matchScore(text, n._kw);
      if (s > bestScore) {
        best = n;
        bestScore = s;
      }
    }
    let arch = null,
      archScore = 0;
    for (const k of Object.keys(A)) {
      const s = matchScore(text, A[k]._kw);
      if (s > archScore) {
        arch = k;
        archScore = s;
      }
    }
    if (best && bestScore >= archScore) {
      const exact = u.norm(best.label) === text || best._kw.includes(text);
      return { known: true, exact, label: exact ? best.label : u.cap(String(raw).trim()), niche: best, archetype: best.a, def: A[best.a] };
    }
    if (arch) return { known: true, exact: false, label: u.cap(String(raw).trim()), niche: null, archetype: arch, def: A[arch] };
    return { known: false, exact: false, label: u.cap(String(raw).trim()), niche: null, archetype: 'generic', def: A.generic };
  }

  // mescla profunda simples (arrays substituem)
  function merge(base, over) {
    if (!over) return base;
    const out = Array.isArray(base) ? base.slice() : Object.assign({}, base);
    for (const k in over) {
      const v = over[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && base && typeof base[k] === 'object' && !Array.isArray(base[k])) out[k] = merge(base[k], v);
      else out[k] = v;
    }
    return out;
  }

  /* Retorna o "pacote" completo de conteúdo para o nicho detectado. */
  function packFor(det, lang) {
    const base = A[det.archetype] || A.generic;
    let pack = merge(A.generic, base); // garante todos os campos
    if (det.niche) pack = merge(pack, det.niche.over || {});
    pack = Object.assign({}, pack);
    pack.images = (det.niche && det.niche.images) || base.images || ['abstract'];
    pack.style = (det.niche && det.niche.style) || base.style || 'cinematico';
    pack.q = (det.niche && det.niche.q) || base.q || det.label;
    pack.archetype = det.archetype;
    pack.archetypeLabel = base.label;
    // site em inglês ou espanhol: textos prontos traduzidos (mesmas fotos, estilo e seções do nicho)
    const L = F.i18n ? F.i18n.code(lang) : 'pt-BR';
    if (L !== 'pt-BR' && F.i18n.GENERIC && F.i18n.GENERIC[L]) {
      const tr = merge(A.generic, F.i18n.GENERIC[L]);
      ['images', 'style', 'q', 'archetype', 'archetypeLabel', 'extras', 'kw', 'label'].forEach((k) => (tr[k] = pack[k]));
      delete tr.catalog;
      tr.lang = L;
      return tr;
    }
    return pack;
  }

  const NAMES = ['Ana Beatriz', 'Carlos Mendes', 'Juliana Rocha', 'Rafael Lima', 'Mariana Costa', 'Pedro Henrique', 'Camila Alves', 'Lucas Ferreira', 'Fernanda Dias', 'Gabriel Souza', 'Larissa Martins', 'Thiago Ribeiro', 'Beatriz Nunes', 'Diego Carvalho', 'Patrícia Gomes', 'Bruno Araújo'];
  const ROLES = ['Fundador(a)', 'Diretor(a)', 'Especialista sênior', 'Coordenador(a)', 'Atendimento', 'Gerente de projetos'];

  // nomes de marca sugeridos quando o usuário não informa
  function suggestName(det, seed) {
    const r = u.rng(seed || det.label);
    const pre = ['Aurora', 'Altana', 'Nobre', 'Vértice', 'Lume', 'Prisma', 'Solare', 'Atlas', 'Oásis', 'Raiz', 'Nexo', 'Brisa', 'Marco', 'Origem', 'Essenza', 'Vila', 'Norte', 'Ária'];
    const word = det.label.split(/[ /&()]/).filter((w) => w.length > 2)[0] || det.label;
    return u.pick(r, [u.pick(r, pre) + ' ' + u.cap(word.toLowerCase()), u.cap(word.toLowerCase()) + ' ' + u.pick(r, pre), u.pick(r, pre)]);
  }

  F.niches = { ARCH: A, LIST: N, POPULAR, detect, packFor, NAMES, ROLES, suggestName, merge };
})();
