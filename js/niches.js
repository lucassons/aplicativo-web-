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
      services: { title: 'Comodidades', sub: 'Tudo o que você precisa para não precisar de nada.', items: [['bed', 'Suítes exclusivas', 'Enxoval de algodão egípcio, travesseiros sob medida e blackout total.'], ['utensils', 'Gastronomia autoral', 'Menu sazonal com ingredientes locais, do café ao jantar.'], ['waves', 'Spa & piscina', 'Piscina aquecida, sauna e massagens relaxantes.'], ['wifi', 'Wi‑Fi de alta velocidade', 'Conexão estável em todos os ambientes para quem precisa.'], ['car', 'Transfer & estacionamento', 'Buscamos você e cuidamos do seu carro.'], ['sparkles', 'Experiências locais', 'Passeios e dicas da região.']] },
      stats: [[12, '+', 'anos recebendo hóspedes'], [98, '%', 'de avaliações 5 estrelas'], [42, '', 'suítes e chalés'], [24, 'h', 'de concierge']],
      story: [['Chegue devagar.', 'A porta se abre e a cidade fica para trás.', 'hotel entrance door warm light'], ['Seu quarto, sua vista.', 'Janelas do chão ao teto para acordar com a luz certa.', 'luxury hotel room view'], ['Fique o quanto quiser.', 'Porque bons lugares não têm pressa de terminar.', 'hotel lounge fireplace night']],
      selector: { title: 'Escolha sua acomodação', sub: 'Use os botões para conhecer cada categoria.', unit: 'Categoria', options: [['Superior', 'Suíte Superior', '32 m² com varanda, cama king e banheira.', 'hotel suite bed'], ['Deluxe', 'Suíte Deluxe', '45 m² com sala de estar e vista panorâmica.', 'luxury suite living room'], ['Master', 'Suíte Master', '70 m², banheira de imersão e terraço privativo.', 'luxury bathroom bathtub view'], ['Villa', 'Villa Privativa', 'Casa completa com piscina e serviço exclusivo.', 'private villa pool']] },
      catalog: { title: 'Tarifas de referência', sub: 'Valores por noite, café da manhã incluso.', items: [['Suíte Superior', 'Até 2 hóspedes', 'R$ 690'], ['Suíte Deluxe', 'Até 3 hóspedes', 'R$ 940'], ['Suíte Master', 'Até 4 hóspedes', 'R$ 1.380'], ['Villa Privativa', 'Até 6 hóspedes', 'R$ 2.900']] },
      process: { title: 'Sua estadia em 4 passos', steps: [['Reserve', 'Escolha datas e acomodação online ou pelo WhatsApp.'], ['Personalize', 'Conte suas preferências: travesseiro, flores, jantar.'], ['Chegue', 'Transfer opcional e check-in sem filas.'], ['Aproveite', 'Nós cuidamos de todo o resto.']] },
      faq: [['Qual o horário de check-in e check-out?', 'Check-in a partir das 15h e check-out até 12h. Consulte early check-in.'], ['Aceitam pets?', 'Sim, em categorias selecionadas, mediante aviso prévio.'], ['O café da manhã está incluso?', 'Sim, em todas as tarifas diretas pelo nosso site.']],
      testimonials: [['Do primeiro e-mail ao check-out, tudo impecável. Voltaremos todo ano.', 'Hóspede'], ['O silêncio, a vista e o café da manhã… um sonho.', 'Hóspede'], ['Atendimento que lembra do seu nome e do seu café preferido.', 'Hóspede frequente']],
      cta: { title: 'Sua próxima pausa começa aqui.', text: 'Reserve direto com a gente, pelo site ou pelo WhatsApp.', button: 'Reservar agora' },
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
      story: [['Escolhemos cada ingrediente.', 'Ingredientes frescos, escolhidos com cuidado.', 'fresh ingredients kitchen'], ['O fogo faz a sua parte.', 'Técnica, tempo e paciência em cada preparo.', 'chef cooking flames'], ['E a mesa faz o resto.', 'Boa comida é melhor quando é compartilhada.', 'restaurant table dinner friends']],
      catalog: { title: 'Cardápio', sub: 'Uma seleção da casa.', items: [['Entrada da casa', 'Pão de fermentação natural, manteiga temperada e azeite.', 'R$ 32'], ['Prato do chef', 'Proteína do dia com legumes da estação.', 'R$ 78'], ['Massa artesanal', 'Massa fresca com molho de tomates assados.', 'R$ 64'], ['Risoto cremoso', 'Arroz arbóreo, parmesão e cogumelos.', 'R$ 72'], ['Sobremesa da casa', 'Doce do dia preparado na nossa cozinha.', 'R$ 29'], ['Drink autoral', 'Pergunte pela criação do nosso bar.', 'R$ 36']] },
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
      catalog: { title: 'Cardápio', sub: 'Uma seleção da casa.', items: [['Espresso', 'Blend da casa, notas de chocolate.', 'R$ 7'], ['Cappuccino', 'Com leite vaporizado e canela.', 'R$ 14'], ['Pão de queijo', 'Fornada quentinha a cada hora.', 'R$ 9'], ['Croissant', 'Folhado na manteiga.', 'R$ 13'], ['Fatia de bolo', 'Sabor do dia.', 'R$ 16'], ['Brunch completo', 'Ovos, pães, frutas e café.', 'R$ 49']] },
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
      about: { title: 'Mais que um bar, um ponto de encontro', text: '{name} é onde histórias começam. Bartenders atentos a cada detalhe, uma carta que muda com as estações e um ambiente feito para celebrar{em_city}.', hl: ['Drinks autorais', 'Música ao vivo', 'Petiscos da casa'] },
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
      hero: { titles: ['Cuidado de verdade começa com escuta.', 'Saúde com ciência e acolhimento.', 'Você em boas mãos.'], subs: ['Atendimento humanizado, especialistas experientes e estrutura moderna para cuidar de você e da sua família.', 'Agende sua consulta pelo site ou WhatsApp e seja atendido com calma.'], cta1: 'Agendar consulta', cta2: 'Conhecer especialidades' },
      about: { title: 'Medicina próxima, moderna e humana', text: 'Na {name}, acreditamos que cada paciente é único. Unimos protocolos atualizados, tecnologia e tempo de consulta de verdade para cuidar de você de forma completa{em_city}.', hl: ['Profissionais especializados', 'Atendimento pontual', 'Aceitamos convênios'] },
      services: { title: 'Especialidades', sub: 'Cuidado completo em um só lugar.', items: [['stethoscope', 'Consultas', 'Avaliação completa com tempo para ouvir você.'], ['activity', 'Exames', 'Diagnóstico rápido com equipamentos modernos.'], ['heart', 'Prevenção', 'Check-ups e acompanhamento contínuo.'], ['users', 'Equipe multidisciplinar', 'Especialistas que conversam entre si.'], ['calendar', 'Agendamento online', 'Marque e remarque pelo celular.'], ['shield', 'Convênios', 'Consulte os planos aceitos.']] },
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
      hero: { titles: ['Sua melhor versão, todos os dias.', 'Beleza que cuida.', 'Um ritual só seu.'], subs: ['Hora marcada, atendimento de perto e um ambiente feito para você relaxar.', 'Técnicas atuais, atendimento personalizado e resultados que encantam.'], cta1: 'Agendar horário', cta2: 'Ver serviços' },
      about: { title: 'Um espaço para se cuidar', text: 'No {name}, cada atendimento é um momento seu. Combinamos técnica, produtos de alta performance e um olhar atento para realçar o que você tem de mais bonito{em_city}.', hl: ['Hora marcada', 'Produtos de qualidade', 'Ambiente acolhedor'] },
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
      story: [['A cadeira.', 'Senta que a gente cuida do resto.', 'barber chair barbershop'], ['A navalha.', 'Corte e barba no detalhe.', 'barber shaving beard razor'], ['O acabamento.', 'Pronto para sair.', 'man fresh haircut mirror']],
      kw: ['barbearia', 'barbeiro', 'barber', 'barba'],
      hero: { titles: ['Corte afiado. Estilo de sobra.', 'Tradição na navalha.', 'O seu corte, no seu tempo.'], subs: ['Barbeiros experientes, toalha quente, cerveja gelada e aquele papo bom.', 'Clássicos e tendências com acabamento impecável.'], cta1: 'Agendar horário', cta2: 'Ver serviços' },
      about: { title: 'Barbearia de verdade', text: 'A {name} une a tradição da barbearia clássica com técnicas modernas. Aqui você relaxa, sai alinhado e com vontade de voltar{em_city}.', hl: ['Agendamento sem espera', 'Toalha quente e navalha', 'Cerveja e café por conta'] },
      services: { title: 'Serviços', sub: 'Do clássico ao moderno.', items: [['scissors', 'Corte', 'Degradê, clássico, tesoura ou máquina.'], ['flame', 'Barba', 'Toalha quente, navalha e balm.'], ['sparkles', 'Tratamentos', 'Hidratação, pigmentação e relaxamento.'], ['user', 'Pai & filho', 'Pacote especial para dois.'], ['crown', 'Dia do noivo', 'Experiência completa para o grande dia.'], ['coffee', 'Lounge', 'Café, cerveja e videogame enquanto espera.']] },
      stats: [[25, 'mil', 'cortes realizados'], [6, '', 'barbeiros'], [4.9, '★', 'no Google'], [10, '', 'anos de navalha']],
      catalog: { title: 'Tabela', sub: 'Preços justos, trabalho caprichado.', items: [['Corte', 'Com lavagem e finalização.', 'R$ 55'], ['Barba', 'Toalha quente e navalha.', 'R$ 40'], ['Corte + barba', 'Corte e barba juntos.', 'R$ 85'], ['Pigmentação', 'Barba ou cabelo.', 'R$ 45'], ['Sobrancelha', 'Na navalha.', 'R$ 20'], ['Pai & filho', 'Dois cortes.', 'R$ 95']] },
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
      hero: { titles: ['Mais forte a cada treino.', 'Seu limite é só o começo.', 'Treine com propósito.'], subs: ['Estrutura completa, professores que acompanham de perto e uma comunidade que motiva.', 'Planos flexíveis, aulas para todos os níveis e resultados que aparecem.'], cta1: 'Aula experimental', cta2: 'Ver planos' },
      about: { title: 'Muito mais que uma academia', text: 'A {name} é um lugar para evoluir. Equipamentos modernos, metodologia comprovada e professores que conhecem você pelo nome{em_city}.', hl: ['Avaliação física inclusa', 'Aulas coletivas todos os dias', 'Aberto das 5h às 23h'] },
      services: { title: 'Modalidades', sub: 'Escolha como quer evoluir.', items: [['dumbbell', 'Musculação', 'Equipamentos modernos e acompanhamento.'], ['activity', 'Funcional', 'Treinos dinâmicos em grupo.'], ['flame', 'HIIT', 'Alta intensidade, máximo resultado.'], ['user', 'Personal trainer', 'Treino 100% individualizado.'], ['heart', 'Saúde & mobilidade', 'Alongamento, pilates e mobilidade.'], ['target', 'Avaliação', 'Bioimpedância e plano de metas.']] },
      stats: [[2, 'mil', 'alunos ativos'], [40, '+', 'aulas por semana'], [18, 'h', 'abertos por dia'], [95, '%', 'renovam o plano']],
      story: [['Comece.', 'O primeiro treino é o mais importante.', 'gym workout start'], ['Persista.', 'A constância transforma.', 'athlete training intense'], ['Evolua.', 'E descubra do que você é capaz.', 'fitness achievement']],
      pricing: { title: 'Planos', plans: [['Mensal', 'R$ 129', '/mês', ['Musculação livre', 'Avaliação física', 'App de treino'], false], ['Anual', 'R$ 99', '/mês', ['Tudo do mensal', 'Aulas coletivas ilimitadas', 'Leve um amigo 1x/mês', '1 sessão com personal'], true], ['Premium', 'R$ 249', '/mês', ['Tudo do anual', '4 sessões de personal', 'Nutricionista'], false]] },
      faq: [['Tem aula experimental?', 'Sim! A primeira aula é grátis. Agende pelo WhatsApp.'], ['Tem fidelidade?', 'O plano mensal não tem fidelidade.'], ['Iniciantes podem treinar?', 'Claro, nossos professores adaptam tudo para você.']],
      testimonials: [['Perdi 12 kg em 6 meses com acompanhamento de verdade.', 'Aluna'], ['Os professores fazem toda a diferença.', 'Aluno'], ['A energia das aulas é contagiante!', 'Aluna']],
      cta: { title: 'Seu primeiro treino é por nossa conta.', text: 'Agende uma aula experimental.', button: 'Quero treinar' },
      marquee: ['Força', 'Foco', 'Disciplina', 'Evolução'],
      extras: ['pricing', 'story', 'selector'],
      selector: { title: 'Escolha sua modalidade', sub: 'Conheça cada treino.', unit: 'Modalidade', options: [['Força', 'Musculação', 'Ganho de massa e força com acompanhamento.', 'weight training gym'], ['Cardio', 'HIIT & Bike', 'Queima de calorias e condicionamento.', 'spinning class'], ['Mente', 'Yoga & Mobilidade', 'Flexibilidade, respiração e equilíbrio.', 'yoga class studio']] },
    },
    wellness: {
      label: 'Bem-estar', style: 'organico', images: ['yoga'], q: 'yoga studio calm',
      kw: ['yoga', 'pilates', 'meditacao', 'reiki', 'terapia holistica', 'bem estar', 'wellness', 'retiro', 'mindfulness', 'ayurveda', 'massoterapia', 'aromaterapia', 'doula', 'coach de vida'],
      hero: { titles: ['Volte para você.', 'Corpo em movimento, mente em paz.', 'Respire. Você chegou.'], subs: ['Práticas que equilibram corpo e mente, com turmas pequenas e atenção individual.', 'Um espaço tranquilo para desacelerar, fortalecer e se reconectar.'], cta1: 'Aula experimental', cta2: 'Ver horários' },
      about: { title: 'Um refúgio no meio da rotina', text: 'O {name} nasceu para ser uma pausa. Nossas práticas unem tradição e ciência para ajudar você a viver com mais leveza{em_city}.', hl: ['Turmas reduzidas', 'Acompanhamento de perto', 'Ambiente silencioso'] },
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
      services: { title: 'Como ajudamos', sub: 'Comprar, vender ou alugar sem dor de cabeça.', items: [['home', 'Compra', 'Encontramos o imóvel ideal para o seu perfil.'], ['key', 'Locação', 'Aluguel com contrato claro e acompanhamento.'], ['trending', 'Venda', 'Avaliação do imóvel e divulgação cuidadosa.'], ['scale', 'Jurídico', 'Contratos e documentação revisados.'], ['dollar', 'Financiamento', 'Simulação com os principais bancos.'], ['building', 'Lançamentos', 'Acesso antecipado a novos empreendimentos.']] },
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
      about: { title: 'Solidez em cada etapa', text: 'A {name} entrega obras com planejamento rigoroso, materiais de qualidade e comunicação transparente. Você acompanha tudo e recebe exatamente o que foi combinado{em_city}.', hl: ['Prazo em contrato', 'Equipe própria', 'Garantia em contrato'] },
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
      story: [['A conversa.', 'Primeiro, entendemos o seu caso.', '{q} meeting client'], ['O plano.', 'Um caminho claro, explicado por escrito.', '{q} documents planning desk'], ['O acompanhamento.', 'Você sabe em que pé está cada etapa.', '{q} handshake office']],
      kw: ['advocacia', 'advogado', 'advogada', 'escritorio', 'contabilidade', 'contador', 'contabil', 'consultoria', 'consultor', 'seguros', 'seguradora', 'corretora de seguros', 'financas', 'investimentos', 'planejamento financeiro', 'auditoria', 'despachante', 'cartorio', 'rh', 'recrutamento', 'juridico', 'tributario', 'banco', 'credito', 'fintech', 'imposto', 'previdencia'],
      hero: { titles: ['Segurança para decidir. Clareza para crescer.', 'Estratégia que gera resultado.', 'Seu negócio em boas mãos.'], subs: ['Atendimento consultivo, especialistas experientes e soluções sob medida para pessoas e empresas.', 'Transparência, ética e agilidade para resolver o que importa.'], cta1: 'Agendar conversa', cta2: 'Nossas áreas' },
      about: { title: 'Experiência que inspira confiança', text: 'A {name} reúne especialistas comprometidos com resultados reais. Atuamos de forma próxima, transparente e estratégica, entendendo cada caso a fundo{em_city}.', hl: ['Atendimento personalizado', 'Equipe especializada', 'Sigilo e ética'] },
      services: { title: 'Áreas de atuação', sub: 'Soluções completas para você e sua empresa.', items: [['briefcase', 'Consultoria estratégica', 'Diagnóstico e plano de ação claros.'], ['scale', 'Assessoria', 'Orientação preventiva para decidir com segurança.'], ['chart', 'Gestão & finanças', 'Indicadores, planejamento e economia.'], ['shield', 'Compliance', 'Conformidade e redução de riscos.'], ['users', 'Pessoas físicas', 'Atendimento individual e humanizado.'], ['globe', 'Atendimento online', 'Reuniões presenciais ou por vídeo.']] },
      stats: [[18, '', 'anos de atuação'], [2500, '+', 'clientes atendidos'], [96, '%', 'de êxito'], [12, '', 'especialistas']],
      process: { title: 'Como funciona', steps: [['Conversa inicial', 'Entendemos seu caso sem compromisso.'], ['Diagnóstico', 'Análise detalhada e proposta clara.'], ['Execução', 'Atuação estratégica com relatórios.'], ['Acompanhamento', 'Suporte contínuo e transparente.']] },
      pricing: { title: 'Formas de contratação', plans: [['Consulta', 'R$ 350', 'por sessão', ['Reunião de 1h', 'Parecer resumido'], false], ['Assessoria mensal', 'R$ 1.900', '/mês', ['Atendimento ilimitado', 'Relatórios mensais', 'Prioridade'], true], ['Projeto', 'Sob consulta', '', ['Escopo personalizado', 'Equipe dedicada'], false]] },
      faq: [['A primeira conversa é paga?', 'Não, a conversa inicial de diagnóstico é gratuita.'], ['Atendem online?', 'Sim, atendemos clientes de todo o Brasil por vídeo.'], ['Como são definidos os honorários?', 'De forma transparente, após o diagnóstico do seu caso.']],
      testimonials: [['Resolveram em semanas o que se arrastava há anos.', 'Cliente'], ['Profissionalismo e clareza em cada etapa.', 'Empresário'], ['Me senti seguro do início ao fim.', 'Cliente']],
      cta: { title: 'Vamos conversar?', text: 'Agende uma conversa inicial.', button: 'Agendar agora' },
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
      cta: { title: 'Pronto para acelerar?', text: 'Fale com a gente e conheça a plataforma.', button: 'Quero conhecer' },
      marquee: ['Automação', 'Dados', 'Escala', 'Futuro'],
      extras: ['product', 'pricing', 'story'],
    },
    product: {
      label: 'Produto & Marca', style: 'vibrante', images: ['product'], q: 'product photography studio',
      story: [['O produto.', 'Escolhido com cuidado.', '{q} product detail'], ['O detalhe.', 'Veja de perto o que importa.', '{q} close up'], ['Na sua mão.', 'Peça pelo WhatsApp ou pelo site.', '{q} lifestyle']],
      kw: ['loja online', 'ecommerce', 'e commerce', 'marca', 'produto', 'refrigerante', 'energetico', 'bebida', 'suco', 'cerveja artesanal', 'cosmeticos', 'perfume', 'skincare', 'eletronicos', 'fone', 'relogio', 'tenis', 'sneaker', 'oculos', 'acessorios', 'gadget', 'suplementos', 'whey', 'cafe em capsula', 'brand', 'lata', 'garrafa', 'vela', 'sabonete'],
      hero: { titles: ['Feito para ser lembrado.', 'Sinta a diferença.', 'Design que você sente.'], subs: ['Um produto criado nos mínimos detalhes para quem não aceita o comum.', 'Design autoral e atendimento de perto. Peça pelo WhatsApp.'], cta1: 'Comprar agora', cta2: 'Conhecer a linha' },
      about: { title: 'Por trás de cada detalhe', text: '{name} nasceu para entregar mais. Selecionamos os melhores materiais, testamos à exaustão e só lançamos o que nós mesmos usaríamos todos os dias.', hl: ['Pedido pelo WhatsApp', 'Envio combinado', 'Garantia'] },
      services: { title: 'Por que escolher', sub: 'O que faz a diferença.', items: [['gem', 'Qualidade', 'Produtos escolhidos com cuidado.'], ['truck', 'Entrega', 'Combine o envio com a gente.'], ['shield', 'Compra segura', 'Pagamento protegido e garantia.'], ['shuffle', 'Troca fácil', 'Não gostou? Fale com a gente para trocar.'], ['bag', 'Pedido pelo WhatsApp', 'Tire dúvidas e compre direto com a gente.'], ['message', 'Atendimento real', 'Gente de verdade te responde.']] },
      stats: [[50, 'mil', 'clientes felizes'], [4.9, '★', 'avaliação média'], [48, 'h', 'para envio'], [30, 'dias', 'para troca']],
      product: { title: 'Cada detalhe importa', sub: 'Engenharia, design e sensação em equilíbrio.', features: [['Design autoral', 'Linhas pensadas para encantar.'], ['Materiais nobres', 'Escolhidos para durar.'], ['Performance', 'Testado em condições reais.'], ['Experiência', 'Do unboxing ao uso diário.']] },
      selector: { title: 'Escolha o seu favorito', sub: 'Navegue pela linha completa.', unit: 'Versão', options: [['Original', 'Edição Original', 'O clássico que começou tudo.', 'product hero studio red'], ['Intenso', 'Edição Intensa', 'Mais presença, mais personalidade.', 'product studio dark dramatic'], ['Leve', 'Edição Leve', 'Equilíbrio perfeito para o dia a dia.', 'product studio pastel'], ['Limitada', 'Edição Limitada', 'Poucas unidades. Muita história.', 'product studio gold luxury']] },
      catalog: { title: 'Linha completa', sub: 'Escolha o seu.', items: [['Edição Original', 'A receita clássica.', 'R$ 89'], ['Edição Intensa', 'Para quem quer mais.', 'R$ 99'], ['Edição Leve', 'Equilíbrio diário.', 'R$ 89'], ['Kit Degustação', '3 versões em um kit.', 'R$ 229']] },
      faq: [['Qual o prazo de entrega?', 'De 2 a 7 dias úteis, dependendo da região.'], ['Posso trocar?', 'Sim, em até 30 dias, sem burocracia.'], ['Quais as formas de pagamento?', 'Pix, cartão em até 6x e boleto.']],
      testimonials: [['Superou todas as expectativas. Já comprei o segundo.', 'Cliente'], ['A embalagem é linda e chegou super rápido.', 'Cliente'], ['Qualidade que você sente no primeiro uso.', 'Cliente']],
      cta: { title: 'Garanta o seu.', text: 'Peça pelo WhatsApp e combine a entrega.', button: 'Comprar agora' },
      marquee: ['Design', 'Qualidade', 'Energia', 'Estilo'],
      extras: ['product', 'selector', 'catalog'],
    },
    fashion: {
      label: 'Moda & Joias', style: 'artistico', images: ['fashion'], q: 'fashion editorial model',
      story: [['A coleção.', 'Peças escolhidas para a estação.', '{q} clothing rack boutique'], ['O caimento.', 'Prove com calma e veja como fica.', '{q} fitting room'], ['O seu estilo.', 'Do jeito que você usa.', '{q} street style']],
      kw: ['moda', 'roupa', 'roupas', 'boutique', 'loja de roupas', 'brecho', 'joias', 'joalheria', 'semijoias', 'bijuteria', 'bolsas', 'calcados', 'sapatos', 'lingerie', 'moda praia', 'streetwear', 'alfaiataria', 'costura', 'atelie', 'fashion'],
      hero: { titles: ['Vista o que você sente.', 'Estilo não se explica.', 'Peças que contam histórias.'], subs: ['Coleções autorais, produção consciente e caimento que valoriza você.', 'Curadoria de peças atemporais para todos os momentos.'], cta1: 'Ver coleção', cta2: 'Lookbook' },
      about: { title: 'Moda com assinatura', text: 'A {name} cria peças para durar — no armário e na memória. Tecidos nobres, modelagem precisa e produção em pequena escala{em_city}.', hl: ['Produção local', 'Tecidos selecionados', 'Edições limitadas'] },
      services: { title: 'Universo da marca', sub: 'Mais que roupas, uma forma de viver.', items: [['bag', 'Coleções', 'Lançamentos sazonais e cápsulas.'], ['gem', 'Acessórios', 'Joias e complementos exclusivos.'], ['scissors', 'Sob medida', 'Ajustes e peças personalizadas.'], ['truck', 'Envio nacional', 'Receba em casa com embalagem presente.'], ['user', 'Personal stylist', 'Consultoria de estilo individual.'], ['leaf', 'Consciente', 'Produção ética e sustentável.']] },
      stats: [[12, '', 'coleções lançadas'], [30, 'mil', 'clientes'], [100, '%', 'produção nacional'], [4.9, '★', 'avaliação']],
      gallery: { title: 'Lookbook' },
      catalog: { title: 'Destaques', sub: 'Algumas peças da coleção.', items: [['Vestido Aurora', 'Linho natural.', 'R$ 489'], ['Blazer Essencial', 'Alfaiataria.', 'R$ 629'], ['Colar Lua', 'Banho de ouro 18k.', 'R$ 259'], ['Bolsa Atelier', 'Couro legítimo.', 'R$ 790']] },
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
      about: { title: 'Um estúdio movido por curiosidade', text: '{name} transforma ideias em experiências visuais memoráveis. Trabalhamos lado a lado com cada cliente, do conceito à entrega final{em_city}.', hl: ['Projetos sob medida', 'Processo colaborativo', 'Entrega no prazo'] },
      services: { title: 'O que fazemos', sub: 'Do conceito à execução.', items: [['palette', 'Identidade visual', 'Marcas com personalidade e consistência.'], ['camera', 'Fotografia', 'Ensaios, produtos e campanhas.'], ['film', 'Vídeo & motion', 'Filmes, animações e conteúdo.'], ['code', 'Web & digital', 'Sites e experiências interativas.'], ['target', 'Estratégia', 'Posicionamento e narrativa de marca.'], ['sparkles', 'Direção de arte', 'Conceito visual para campanhas.']] },
      stats: [[180, '+', 'projetos entregues'], [14, '', 'prêmios'], [60, '+', 'marcas atendidas'], [9, '', 'anos criando']],
      story: [['Curiosidade.', 'Todo projeto começa com uma pergunta.', 'artist studio sketch'], ['Conexões.', 'Ideias se encontram e viram algo novo.', 'abstract light fibers'], ['Impacto.', 'E o resultado fala por si.', 'creative exhibition gallery']],
      gallery: { title: 'Trabalhos selecionados' },
      process: { title: 'Processo', steps: [['Imersão', 'Entendemos sua marca, público e objetivos.'], ['Conceito', 'Apresentamos caminhos criativos.'], ['Criação', 'Desenvolvemos com revisões colaborativas.'], ['Entrega', 'Arquivos finais e guia de uso.']] },
      faq: [['Qual o prazo médio de um projeto?', 'Entre 2 e 8 semanas, conforme o escopo.'], ['Atendem fora da cidade?', 'Sim, trabalhamos com clientes do mundo todo.'], ['Como é feito o orçamento?', 'Após uma conversa inicial.']],
      testimonials: [['Entenderam nossa marca melhor que nós mesmos.', 'Diretora de marketing'], ['Criatividade com método. Resultado incrível.', 'Fundador'], ['Superaram todas as expectativas.', 'Cliente']],
      cta: { title: 'Tem uma ideia?', text: 'Vamos transformá-la em algo inesquecível.', button: 'Iniciar projeto' },
      marquee: ['Criar', 'Conectar', 'Inspirar', 'Impactar'],
      extras: ['gallery3d', 'story', 'process'],
    },
    music: {
      label: 'Música & Entretenimento', style: 'vibrante', images: ['music'], q: 'concert stage lights',
      kw: ['musica', 'musico', 'banda', 'cantor', 'cantora', 'dj', 'show', 'shows', 'estudio de gravacao', 'escola de musica', 'produtor musical', 'festival', 'podcast', 'radio', 'teatro', 'cinema', 'humorista', 'artista musical'],
      hero: { titles: ['Sinta o som.', 'Ao vivo é outra coisa.', 'A música que move você.'], subs: ['Shows, lançamentos e experiências que transformam noites comuns em histórias.', 'Ouça, assista e venha viver isso de perto.'], cta1: 'Ver agenda', cta2: 'Ouvir agora' },
      about: { title: 'Por trás do palco', text: '{name} vive de música. Cada apresentação é pensada para criar conexão real com o público — do primeiro acorde ao último bis.', hl: ['Agenda de shows', 'Repertório autoral', 'Produção completa'] },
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
      story: [['A chegada.', 'Conheça o espaço e a equipe.', '{q} school entrance students'], ['A aula.', 'Aprender com acompanhamento de perto.', '{q} classroom learning'], ['O próximo passo.', 'Cada etapa vencida conta.', '{q} students graduation']],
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
      story: [['O carro chega.', 'Olhamos com calma e explicamos tudo.', '{q} car garage'], ['O serviço.', 'Feito com as ferramentas certas.', '{q} mechanic working'], ['Pronto para rodar.', 'Você recebe o carro com tudo explicado.', '{q} car keys handover']],
      kw: ['oficina', 'mecanica', 'mecanico', 'carro', 'carros', 'auto', 'automotivo', 'concessionaria', 'revenda', 'seminovos', 'lava jato', 'lava rapido', 'estetica automotiva', 'funilaria', 'auto pecas', 'pneus', 'moto', 'motos', 'locadora de veiculos', 'guincho', 'blindagem', 'som automotivo', 'detailing'],
      hero: { titles: ['Performance que se sente.', 'Seu carro em mãos especialistas.', 'Potência, precisão, confiança.'], subs: ['Diagnóstico preciso, peças originais e atendimento transparente.', 'Equipe dedicada para cuidar do que te leva longe.'], cta1: 'Agendar serviço', cta2: 'Ver serviços' },
      about: { title: 'Paixão por máquinas', text: 'A {name} cuida do seu veículo com o rigor que ele merece. Diagnóstico explicado e orçamento antes do serviço{em_city}.', hl: ['Orçamento transparente', 'Peças com garantia', 'Leva e traz'] },
      services: { title: 'Serviços', sub: 'Tudo para seu veículo.', items: [['wrench', 'Mecânica geral', 'Motor, câmbio, suspensão e freios.'], ['cpu', 'Diagnóstico eletrônico', 'Scanner de última geração.'], ['droplet', 'Troca de óleo', 'Rápida, com filtros e checklist.'], ['sparkles', 'Estética automotiva', 'Polimento, vitrificação e higienização.'], ['shield', 'Revisão preventiva', 'Evite gastos maiores no futuro.'], ['truck', 'Leva e traz', 'Buscamos e entregamos seu carro.']] },
      stats: [[10, 'mil', 'carros atendidos'], [15, '', 'anos'], [6, 'meses', 'de garantia'], [4.9, '★', 'avaliação']],
      product: { title: 'Precisão em cada detalhe', sub: 'Tecnologia a serviço do seu carro.', features: [['Scanner avançado', 'Leitura completa da central.'], ['Peças originais', 'Qualidade de fábrica.'], ['Garantia', 'Seis meses em todos os serviços.'], ['Relatório', 'Fotos e vídeo do serviço.']] },
      catalog: { title: 'Serviços', sub: 'Valores a partir de.', items: [['Troca de óleo', 'Com filtro e checklist.', 'R$ 189'], ['Alinhamento + balanceamento', '4 rodas.', 'R$ 129'], ['Revisão completa', '40 itens verificados.', 'R$ 390'], ['Polimento técnico', 'Remoção de riscos leves.', 'R$ 450']] },
      faq: [['Fazem orçamento sem compromisso?', 'Sim, diagnóstico e orçamento transparentes.'], ['Têm garantia?', 'Seis meses em peças e serviços.'], ['Atendem todas as marcas?', 'Sim, nacionais e importados.']],
      testimonials: [['Honestidade rara em oficina. Recomendo!', 'Cliente'], ['Meu carro voltou parecendo novo.', 'Cliente'], ['Rápidos e com preço justo.', 'Cliente']],
      cta: { title: 'Seu carro merece.', text: 'Agende seu serviço pelo WhatsApp.', button: 'Agendar agora' },
      marquee: ['Potência', 'Precisão', 'Confiança', 'Velocidade'],
      extras: ['product', 'catalog'],
    },
    pets: {
      label: 'Pets', style: 'organico', images: ['pets'], q: 'happy dog pet',
      story: [['A chegada.', 'Recebido com carinho.', 'happy dog pet shop'], ['O cuidado.', 'Do focinho ao rabo.', 'dog grooming bath'], ['De volta para casa.', 'Cheiroso e feliz.', 'happy dog owner']],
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
      story: [['O encontro.', 'Portas abertas para quem chega.', '{q} people gathering'], ['A ação.', 'Gente que faz junto.', '{q} volunteers together'], ['A comunidade.', 'Cada pessoa faz diferença.', '{q} community hands']],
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
      story: [['A seleção.', 'Produtos escolhidos com cuidado.', '{q} store shelves'], ['O atendimento.', 'Tire dúvidas com quem entende.', '{q} shop assistant customer'], ['Na sua casa.', 'Peça pelo WhatsApp.', '{q} delivery bag']],
      kw: ['loja', 'mercado', 'supermercado', 'mercearia', 'emporio', 'hortifruti', 'floricultura', 'flores', 'papelaria', 'otica', 'moveis', 'decoracao', 'livraria', 'brinquedos', 'presentes', 'utilidades', 'material de construcao', 'farmacia de manipulacao', 'acougue', 'conveniencia', 'atacado', 'distribuidora'],
      hero: { titles: ['Tudo o que você procura, num só lugar.', 'Qualidade que você leva para casa.', 'Feito para o seu dia a dia.'], subs: ['Variedade, preço justo e atendimento de quem conhece você pelo nome.', 'Produtos selecionados e atendimento de perto.'], cta1: 'Ver produtos', cta2: 'Pedir pelo WhatsApp' },
      about: { title: 'Perto de você', text: 'O {name} nasceu para facilitar a sua rotina. Selecionamos produtos de qualidade com preços justos e um atendimento que faz diferença{em_city}.', hl: ['Entrega na região', 'Ofertas semanais', 'Pague como preferir'] },
      services: { title: 'Por que comprar aqui', sub: 'Vantagens para você.', items: [['bag', 'Variedade', 'Centenas de produtos selecionados.'], ['truck', 'Entrega', 'Combine a entrega pelo WhatsApp.'], ['dollar', 'Preço justo', 'Ofertas toda semana.'], ['message', 'Pedido no WhatsApp', 'Peça sem sair de casa.'], ['gift', 'Presentes', 'Embalagem para presente.'], ['star', 'Clube fidelidade', 'Avisamos das novidades.']] },
      stats: [[2, 'mil', 'produtos'], [15, 'mil', 'clientes'], [4.8, '★', 'avaliação'], [12, '', 'anos no bairro']],
      catalog: { title: 'Destaques da semana', sub: 'Valores de exemplo: troque pelos seus.', items: [['Produto destaque', 'Oferta da semana.', 'R$ 29,90'], ['Kit especial', 'Itens que combinam.', 'R$ 79,90'], ['Novidade', 'Acabou de chegar.', 'R$ 49,90'], ['Oferta relâmpago', 'Só hoje.', 'R$ 19,90']] },
      faq: [['Fazem entrega?', 'Sim, entregamos na região no mesmo dia.'], ['Quais formas de pagamento?', 'Pix, cartão e dinheiro.'], ['Qual o horário?', 'Segunda a sábado, das 8h às 20h.']],
      testimonials: [['Atendimento nota 10 e entrega rápida.', 'Cliente'], ['Sempre encontro o que preciso.', 'Cliente'], ['Preços ótimos e produtos de qualidade.', 'Cliente']],
      cta: { title: 'Peça agora.', text: 'Faça seu pedido pelo WhatsApp e receba hoje.', button: 'Pedir pelo WhatsApp' },
      marquee: ['Qualidade', 'Variedade', 'Preço', 'Confiança'],
      extras: ['catalog'],
    },
    homeservices: {
      label: 'Serviços Residenciais', style: 'corporativo', images: ['services'], q: 'home cleaning service',
      story: [['O chamado.', 'Conte o problema e mande uma foto.', '{q} phone message'], ['A visita.', 'Avaliamos e passamos o valor antes.', '{q} technician home'], ['Resolvido.', 'Serviço feito e local limpo.', '{q} finished work home']],
      kw: ['limpeza', 'faxina', 'diarista', 'lavanderia', 'mudancas', 'jardinagem', 'jardineiro', 'dedetizacao', 'chaveiro', 'eletricista', 'encanador', 'hidraulica', 'ar condicionado', 'climatizacao', 'manutencao', 'marido de aluguel', 'seguranca', 'portaria', 'cameras', 'alarmes', 'vidros', 'desentupidora', 'piscineiro', 'zeladoria', 'conserto', 'assistencia tecnica', 'celular'],
      hero: { titles: ['Resolvido. Do jeito certo.', 'Sua casa em boas mãos.', 'Serviço rápido, sem dor de cabeça.'], subs: ['Orçamento antes do serviço, horário combinado e garantia no serviço.', 'Atendimento ágil, preço justo e acabamento caprichado.'], cta1: 'Pedir orçamento', cta2: 'Ver serviços' },
      about: { title: 'Confiança em cada visita', text: 'A {name} atende com pontualidade, limpeza e transparência. Nossos profissionais são treinados, uniformizados e comprometidos com o resultado{em_city}.', hl: ['Orçamento antes', 'Garantia no serviço', 'Hora marcada'] },
      services: { title: 'Serviços', sub: 'O que podemos resolver por você.', items: [['wrench', 'Manutenção', 'Reparos elétricos, hidráulicos e gerais.'], ['sparkles', 'Limpeza', 'Residencial, pós-obra e comercial.'], ['shield', 'Segurança', 'Câmeras, alarmes e fechaduras.'], ['leaf', 'Jardim & áreas externas', 'Jardinagem, piscina e paisagismo.'], ['zap', 'Instalações', 'Ar-condicionado, chuveiros e iluminação.'], ['clock', 'Emergências', 'Atendimento rápido quando você precisa.']] },
      stats: [[7, 'mil', 'atendimentos'], [2, 'h', 'tempo médio de chegada'], [90, 'dias', 'de garantia'], [4.9, '★', 'avaliação']],
      process: { title: 'Como funciona', steps: [['Chame', 'Mande uma mensagem com fotos do problema.'], ['Orçamento', 'Receba o valor antes de qualquer serviço.'], ['Execução', 'Profissional pontual e equipado.'], ['Garantia', 'Algo deu errado? Fale com a gente.']] },
      faq: [['O orçamento é gratuito?', 'Sim, sem compromisso.'], ['Atendem aos fins de semana?', 'Sim, inclusive emergências.'], ['Os serviços têm garantia?', 'Sim, 90 dias em todos os serviços.']],
      testimonials: [['Chegaram no horário e resolveram rápido.', 'Cliente'], ['Preço justo e serviço caprichado.', 'Cliente'], ['Já indiquei para todo o condomínio.', 'Cliente']],
      cta: { title: 'Precisa de ajuda agora?', text: 'Fale com a gente pelo WhatsApp.', button: 'Chamar no WhatsApp' },
      marquee: ['Rápido', 'Seguro', 'Garantido', 'Confiável'],
      extras: ['process'],
    },
    agro: {
      label: 'Agro & Campo', style: 'organico', images: ['agro'], q: 'farm field sunrise',
      kw: ['fazenda', 'agro', 'agronegocio', 'agricultura', 'pecuaria', 'gado', 'cafe especial', 'sitio', 'haras', 'cavalos', 'organicos', 'hortalicas', 'cooperativa', 'sementes', 'fertilizantes', 'maquinas agricolas', 'apicultura', 'mel', 'queijo artesanal', 'laticinios', 'vinicola', 'olivais'],
      hero: { titles: ['Da terra para a sua mesa.', 'Tradição que brota do campo.', 'Cultivado com respeito.'], subs: ['Produção cuidadosa e o sabor de quem conhece a terra.', 'Gerações de experiência e tecnologia a serviço do campo.'], cta1: 'Conheça a produção', cta2: 'Fale conosco' },
      about: { title: 'Raízes profundas', text: '{name} cultiva com cuidado e respeito à natureza. Unimos tradição familiar e técnicas modernas para entregar produtos de excelência{em_city}.', hl: ['Produção sustentável', 'Rastreabilidade', 'Origem conhecida'] },
      services: { title: 'O que oferecemos', sub: 'Do campo para o mercado.', items: [['leaf', 'Produção própria', 'Controle total da origem.'], ['sun', 'Sustentabilidade', 'Manejo responsável do solo e da água.'], ['truck', 'Distribuição', 'Logística para todo o país.'], ['award', 'Origem', 'Saiba de onde vem cada produto.'], ['users', 'Turismo rural', 'Visitas e experiências na fazenda.'], ['package', 'Venda direta', 'Compre direto do produtor.']] },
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
      story: [['O telhado.', 'Avaliamos o seu espaço e a sua conta.', 'house roof sunny'], ['A instalação.', 'Placas instaladas por equipe técnica.', 'solar panel installation workers'], ['A geração.', 'Acompanhe a energia que o sistema produz.', 'solar panels house sunset']],
      kw: ['energia solar', 'solar', 'fotovoltaica', 'energia', 'sustentabilidade', 'eolica', 'carregador eletrico', 'reciclagem', 'meio ambiente', 'eficiencia energetica'],
      hero: { titles: ['Energia limpa. Conta leve.', 'O sol trabalha para você.', 'Economize até 95% na conta de luz.'], subs: ['Projetos solares completos, do estudo à instalação e monitoramento.', 'Projeto, instalação e acompanhamento do seu sistema solar.'], cta1: 'Simular economia', cta2: 'Como funciona' },
      about: { title: 'Energia que transforma', text: 'A {name} leva energia solar para casas, empresas e propriedades rurais com engenharia própria e equipamentos de primeira linha{em_city}.', hl: ['Engenharia própria', 'Equipamentos tier 1', 'Monitoramento por app'] },
      services: { title: 'Soluções', sub: 'Para cada necessidade.', items: [['home', 'Residencial', 'Economia na conta da sua casa.'], ['building', 'Comercial', 'Reduza custos operacionais.'], ['leaf', 'Rural', 'Energia para o agro.'], ['battery', 'Baterias', 'Armazenamento e backup.'], ['zap', 'Carregadores', 'Para veículos elétricos.'], ['chart', 'Monitoramento', 'Acompanhe a geração em tempo real.']] },
      stats: [[1500, '+', 'sistemas instalados'], [95, '%', 'de economia'], [25, 'anos', 'de garantia'], [12, 'mil', 't de CO₂ evitadas']],
      product: { title: 'Tecnologia que rende', sub: 'Painéis e inversores de alta eficiência.', features: [['Alta eficiência', 'Painéis de última geração.'], ['App de monitoramento', 'Geração em tempo real.'], ['Garantia do fabricante', 'Conforme cada equipamento.'], ['Instalação', 'Prazo combinado no orçamento.']] },
      process: { title: 'Como funciona', steps: [['Simulação', 'Envie sua conta de luz.'], ['Projeto', 'Engenharia dimensiona o sistema ideal.'], ['Instalação', 'Equipe própria e homologação.'], ['Economia', 'Comece a gerar sua própria energia.']] },
      faq: [['Quanto vou economizar?', 'Até 95% da conta, conforme o consumo.'], ['Tem financiamento?', 'Sim, com parcelas menores que a economia.'], ['Funciona em dias nublados?', 'Sim, com geração reduzida.']],
      testimonials: [['Minha conta caiu de R$ 800 para R$ 60.', 'Cliente'], ['Instalação rápida e equipe muito profissional.', 'Empresa'], ['Investimento que se paga sozinho.', 'Produtor rural']],
      cta: { title: 'Pare de pagar caro.', text: 'Envie sua conta de luz e receba uma simulação.', button: 'Simular agora' },
      marquee: ['Sol', 'Economia', 'Futuro', 'Energia'],
      extras: ['product', 'process'],
    },
    personal: {
      label: 'Marca Pessoal', style: 'artistico', images: ['portraits', 'creative'], q: 'professional portrait studio',
      story: [['A história.', 'De onde eu venho.', '{q} portrait'], ['O trabalho.', 'O que eu faço hoje.', '{q} working'], ['Com você.', 'Como posso ajudar.', '{q} meeting smiling']],
      kw: ['portfolio pessoal', 'curriculo', 'influencer', 'influenciador', 'palestrante', 'coach', 'mentor', 'consultor pessoal', 'escritor', 'autor', 'blog', 'youtuber', 'creator', 'freelancer', 'personal branding', 'link na bio'],
      hero: { titles: ['Prazer, {name}.', 'Ideias que geram movimento.', 'Conecte-se com quem faz acontecer.'], subs: ['Ajudo pessoas e empresas a irem mais longe com estratégia, conteúdo e experiência real.', 'Palestras, mentorias e conteúdos que transformam.'], cta1: 'Vamos conversar', cta2: 'Conheça meu trabalho' },
      about: { title: 'Minha história', text: 'Sou {name}. Há anos ajudo pessoas a transformarem potencial em resultado. Meu trabalho une experiência prática, estudo constante e muita escuta.', hl: ['Atendimento próximo', 'Milhares de pessoas impactadas', 'Conteúdo semanal'] },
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
      story: [['O setup.', 'Máquinas prontas para jogar.', 'gaming setup neon'], ['A partida.', 'Com os amigos ou em campeonato.', 'esports players team'], ['O próximo nível.', 'Treine, jogue e volte.', 'gamer celebrating']],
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
      hero: { titles: ['{Niche} com cuidado em cada detalhe.', '{Niche}{em_city}, do jeito certo.', '{Niche} com atendimento de perto.', '{Niche}, do jeito que deveria ser.'], subs: ['{name}: {niche} com atendimento próximo e tudo combinado antes.', 'Conheça {name} e fale com a gente pelo WhatsApp.'], cta1: 'Fale conosco', cta2: 'Saiba mais' },
      about: { title: 'Sobre {name}', text: '{name} trabalha com {niche}{em_city}. Nosso compromisso é atender com transparência, proximidade e atenção a cada detalhe.', hl: ['Atendimento personalizado', 'Tudo combinado antes', 'Fale pelo WhatsApp'] },
      services: { title: 'O que oferecemos', sub: 'Soluções em {niche} para você.', items: [['message', 'Atendimento próximo', 'Você fala com quem resolve.'], ['edit', 'Orçamento', 'Valor combinado antes de começar.'], ['calendar', 'Agendamento', 'Escolha o melhor dia e horário.'], ['map-pin', 'Onde atendemos', 'Fale com a gente para confirmar a sua região.'], ['shield', 'Transparência', 'Tudo explicado, sem surpresa.'], ['whatsapp', 'WhatsApp', 'Tire dúvidas por mensagem.']] },
      stats: [[10, '+', 'anos de experiência'], [5, 'mil', 'clientes atendidos'], [98, '%', 'de satisfação'], [24, 'h', 'para responder']],
      story: [['A conversa.', 'Primeiro, entendemos o que você precisa.', '{q} detail'], ['O trabalho.', 'Cuidado e técnica em cada etapa.', '{q} work process'], ['A entrega.', 'Do jeito que foi combinado.', '{q} result happy client']],
      selector: { title: 'Escolha a melhor opção', sub: 'Compare e encontre a ideal para você.', unit: 'Opção', options: [['Essencial', 'Plano Essencial', 'O necessário, muito bem feito.', '{q}'], ['Completo', 'Plano Completo', 'Mais itens para quem precisa de mais.', '{q} premium'], ['Premium', 'Plano Premium', 'Experiência completa e exclusiva.', '{q} luxury']] },
      product: { title: 'Cada detalhe importa', sub: 'Por que somos diferentes.', features: [['Precisão', 'Atenção a cada detalhe.'], ['Inovação', 'Métodos e ferramentas atuais.'], ['Confiança', 'Transparência do início ao fim.'], ['Resultado', 'Foco no que importa para você.']] },
      pricing: { title: 'Planos', plans: [['Essencial', 'R$ 99', '/mês', ['Atendimento padrão', 'Suporte por e-mail'], false], ['Completo', 'R$ 199', '/mês', ['Tudo do Essencial', 'Atendimento prioritário', 'Relatórios'], true], ['Premium', 'Sob consulta', '', ['Solução personalizada', 'Gerente dedicado'], false]] },
      process: { title: 'Como funciona', steps: [['Contato', 'Fale com a gente pelo WhatsApp ou formulário.'], ['Diagnóstico', 'Entendemos sua necessidade em detalhes.'], ['Execução', 'Colocamos tudo em prática.'], ['Entrega', 'Conferimos tudo com você.']] },
      faq: [['Como posso contratar?', 'Entre em contato pelo WhatsApp ou formulário do site.'], ['Atendem em qual região?', 'Atendemos{em_city} e região. Consulte disponibilidade.'], ['Quais as formas de pagamento?', 'Pix, cartão de crédito e transferência.']],
      testimonials: [['Atendimento excelente e resultado acima do esperado.', 'Cliente'], ['Profissionais sérios e comprometidos. Recomendo!', 'Cliente'], ['Voltarei sempre. Nota 10!', 'Cliente fiel']],
      cta: { title: 'Vamos começar?', text: 'Fale com a gente e receba atendimento personalizado.', button: 'Falar agora' },
      marquee: ['Atendimento próximo', 'Tudo combinado antes', 'Fale pelo WhatsApp'],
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



  /* Textos PRÓPRIOS dos nichos que antes herdavam o texto de outro negócio
     (ex.: estúdio de tatuagem saía com "corte de cabelo e manicure"; marcenaria com "fundação e vigas";
     pizzaria sem pizza no cardápio). Além do texto: busca de fotos (q), vídeos (vq), legendas do vídeo
     do scroll (scrub) e prompts das 3 fotos do "time-lapse" (seqp). Sem números, prêmios ou avaliações inventados. */
  const OWN = {
    'Estúdio de tatuagem': {
      q: 'tattoo artist studio', vq: ['tattoo artist working', 'tattoo machine close up', 'tattoo studio interior'],
      scrub: { q: 'slow motion close-up of a tattoo artist drawing a fine line tattoo on skin, ink and needle, moody studio light', caps: [['O traço.', 'Tudo começa no desenho.'], ['A tinta.', 'Precisão em cada linha.'], ['A arte.', 'Para levar com você.']] },
      seqp: ['a clean pencil sketch of a tattoo design on paper on the artist table', 'the same design being tattooed on an arm, stencil and first lines', 'the finished healed tattoo on the same arm, soft light'],
      over: {
        hero: { subs: ['Desenhos autorais, técnica apurada e biossegurança em cada sessão.', 'Do primeiro rascunho à última linha: sua ideia vira arte na pele.'], cta1: 'Pedir orçamento', cta2: 'Ver trabalhos' },
        about: { title: 'Arte que fica na pele', text: 'No {name}, cada tatuagem começa numa conversa. Criamos o desenho com você e trabalhamos com material descartável e ambiente esterilizado{em_city}.', hl: ['Desenho exclusivo', 'Material descartável', 'Ambiente esterilizado'] },
        services: { title: 'Estilos e serviços', sub: 'Escolha o seu traço.', items: [['edit', 'Tatuagem autoral', 'Desenho exclusivo criado a partir da sua ideia.'], ['layers', 'Fine line & blackwork', 'Traços finos, sombras e preto sólido.'], ['palette', 'Colorida & aquarela', 'Cores vivas com acabamento suave.'], ['redo', 'Cobertura & retoque', 'Cobrimos ou renovamos tatuagens antigas.'], ['sparkles', 'Piercing', 'Aplicação com joias de titânio.'], ['shield', 'Biossegurança', 'Agulhas descartáveis e autoclave.']] },
        story: [['O traço.', 'Sua ideia vira desenho.', 'tattoo sketch drawing'], ['A sessão.', 'Técnica e calma em cada linha.', 'tattoo artist working'], ['A arte.', 'Para levar com você.', 'finished tattoo arm']],
        catalog: { title: 'Valores de referência', sub: 'O valor final depende do tamanho e do desenho.', items: [['Tatuagem pequena', 'Até 5 cm, traço simples.', 'R$ 250'], ['Tatuagem média', 'Até 15 cm.', 'R$ 600'], ['Fechamento por sessão', 'Sessão de até 4 horas.', 'R$ 900'], ['Cobertura', 'Avaliação presencial.', 'Sob consulta'], ['Piercing', 'Com joia de titânio.', 'R$ 120'], ['Retoque', 'Até 60 dias depois.', 'Sem custo']] },
        cta: { title: 'Tem uma ideia?', text: 'Mande a referência e receba o orçamento.', button: 'Pedir orçamento' },
        marquee: ['Traço', 'Tinta', 'Arte', 'Pele'],
      },
    },
    'Clínica de estética': {
      q: 'aesthetic clinic facial treatment', vq: ['facial skincare treatment', 'aesthetic clinic', 'skin care routine close up'],
      scrub: { q: 'slow motion close-up of a facial skincare treatment in a bright aesthetic clinic, glowing skin, soft light', caps: [['A avaliação.', 'Cada pele é única.'], ['O tratamento.', 'Técnica e segurança.'], ['O resultado.', 'Natural, como você.']] },
      seqp: ['a woman in a bright aesthetic clinic before a facial treatment, natural skin', 'the same woman during a facial treatment with a professional', 'the same woman after, glowing healthy skin, soft light'],
      over: {
        hero: { subs: ['Tratamentos faciais e corporais com avaliação individual e resultados naturais.', 'Técnica, segurança e um plano feito para a sua pele.'], cta1: 'Agendar avaliação', cta2: 'Ver tratamentos' },
        about: { title: 'Estética com responsabilidade', text: 'Na {name}, todo tratamento começa com uma avaliação. Indicamos só o que faz sentido para você, com protocolos seguros e acompanhamento{em_city}.', hl: ['Avaliação individual', 'Protocolos seguros', 'Resultados naturais'] },
        services: { title: 'Tratamentos', sub: 'Faciais e corporais.', items: [['sparkles', 'Limpeza de pele', 'Profunda, com extração e hidratação.'], ['droplet', 'Peelings', 'Renovação e uniformização da pele.'], ['star', 'Harmonização facial', 'Com profissional habilitado.'], ['activity', 'Corporal', 'Drenagem, modeladora e tecnologias.'], ['sun', 'Manchas & melasma', 'Protocolos para clarear com segurança.'], ['heart', 'Depilação a laser', 'Sessões com tecnologia moderna.']] },
        story: [['A avaliação.', 'Entendemos sua pele.', 'aesthetic clinic consultation'], ['O cuidado.', 'Protocolo feito para você.', 'facial skincare treatment'], ['O resultado.', 'Natural, como você.', 'woman glowing skin']],
        catalog: { title: 'Tabela de tratamentos', sub: 'Valores a partir de.', items: [['Avaliação', 'Com plano de tratamento.', 'R$ 80'], ['Limpeza de pele', 'Profunda, com extração.', 'R$ 180'], ['Peeling', 'Sessão.', 'R$ 250'], ['Drenagem linfática', '60 minutos.', 'R$ 150'], ['Depilação a laser', 'Por área.', 'R$ 120'], ['Pacote facial', '4 sessões.', 'R$ 620']] },
        cta: { title: 'Comece pela avaliação.', text: 'Agende e receba um plano feito para você.', button: 'Agendar avaliação' },
        marquee: ['Pele', 'Cuidado', 'Natural', 'Bem-estar'],
      },
    },
    'Marcenaria & planejados': {
      q: 'custom furniture woodworking', vq: ['woodworking carpentry', 'custom kitchen cabinets', 'carpenter workshop wood'],
      scrub: { q: 'slow continuous shot in a carpentry workshop: raw wood planks, a carpenter cutting and assembling, ending on a finished custom kitchen', caps: [['A madeira.', 'Escolhida peça por peça.'], ['A oficina.', 'Corte e montagem sob medida.'], ['O ambiente.', 'Feito para a sua casa.']] },
      seqp: ['an empty kitchen with bare walls, natural light', 'the same kitchen with custom wood cabinets being installed by a carpenter', 'the same kitchen finished with custom cabinets, warm light'],
      over: {
        hero: { titles: ['Móveis feitos para a sua casa.', 'Sob medida, do projeto à montagem.', 'Madeira, técnica e cuidado.'], subs: ['Cozinhas, closets e móveis planejados com projeto, fabricação própria e montagem.', 'Cada ambiente medido, desenhado e montado para durar.'], cta1: 'Pedir orçamento', cta2: 'Ver projetos' },
        about: { title: 'Feito sob medida', text: 'A {name} projeta, fabrica e monta móveis planejados. Medimos cada ambiente, mostramos o projeto antes e cuidamos da montagem até o fim{em_city}.', hl: ['Projeto antes da produção', 'Fabricação própria', 'Montagem inclusa'] },
        services: { title: 'O que fazemos', sub: 'Do projeto à montagem.', items: [['utensils', 'Cozinhas planejadas', 'Armários, ilhas e bancadas sob medida.'], ['bed', 'Quartos & closets', 'Guarda-roupas, closets e cabeceiras.'], ['sofa', 'Salas & home office', 'Painéis, estantes e mesas de trabalho.'], ['droplet', 'Banheiros', 'Gabinetes e nichos resistentes à umidade.'], ['building', 'Comercial', 'Lojas, consultórios e escritórios.'], ['hammer', 'Restauração', 'Recuperamos móveis de madeira.']] },
        story: [['A medida.', 'Cada centímetro conta.', 'measuring room interior'], ['A oficina.', 'Corte e montagem sob medida.', 'carpenter workshop wood'], ['O ambiente.', 'Pronto para usar.', 'custom kitchen cabinets wood']],
        selector: { title: 'Do projeto à montagem', sub: 'Veja cada etapa — use + e −.', unit: 'Etapa', options: [['01', 'Medição', 'Visita técnica e medidas do ambiente.', 'measuring tape room'], ['02', 'Projeto 3D', 'Você vê o móvel antes de produzir.', 'interior design 3d plan'], ['03', 'Fabricação', 'Corte e acabamento na nossa oficina.', 'carpenter workshop wood'], ['04', 'Montagem', 'Instalação limpa e ajustes finais.', 'custom kitchen cabinets wood']] },
        process: { title: 'Como trabalhamos', steps: [['Medição', 'Visitamos o ambiente e entendemos o uso.'], ['Projeto', 'Projeto 3D com materiais e valores.'], ['Fabricação', 'Produção na oficina no prazo combinado.'], ['Montagem', 'Instalação e ajustes finais.']] },
        gallery: { title: 'Projetos recentes' },
        cta: { title: 'Vamos planejar o seu ambiente?', text: 'Mande as medidas ou agende a visita técnica.', button: 'Pedir orçamento' },
        marquee: ['Madeira', 'Projeto', 'Sob medida', 'Montagem'],
      },
    },
    'Arquitetura & interiores': {
      q: 'interior design architecture living room', vq: ['interior design living room', 'architect drawing plan', 'modern interior home'],
      scrub: { q: 'slow continuous camera glide through a beautifully designed modern living room and kitchen, natural light, architectural details', caps: [['A ideia.', 'Tudo começa numa conversa.'], ['O projeto.', 'Luz, espaço e função.'], ['O lar.', 'Feito para quem vai viver.']] },
      seqp: ['an empty apartment room with bare walls and concrete floor', 'the same room with an architect sketch overlay and materials samples', 'the same room fully designed and furnished, warm natural light'],
      over: {
        about: { title: 'Projetar é cuidar', text: 'O {name} cria projetos de arquitetura e interiores a partir de quem vai viver ou trabalhar no espaço. Luz, circulação e materiais pensados juntos{em_city}.', hl: ['Projeto completo', 'Acompanhamento de obra', 'Atendimento próximo'] },
        services: { title: 'Serviços', sub: 'Do conceito ao último detalhe.', items: [['home', 'Arquitetura residencial', 'Casas e reformas completas.'], ['sofa', 'Design de interiores', 'Ambientes, mobiliário e iluminação.'], ['building', 'Comercial', 'Lojas, escritórios e consultórios.'], ['ruler', 'Projeto executivo', 'Detalhamento para a obra.'], ['eye', 'Visualização 3D', 'Veja o ambiente antes de construir.'], ['hard-hat', 'Acompanhamento de obra', 'Visitas e ajustes durante a execução.']] },
        story: [['A ideia.', 'Começa numa conversa.', 'architect meeting client'], ['O projeto.', 'Luz, espaço e função.', 'architect drawing plan'], ['O lar.', 'Feito para quem vai viver.', 'modern interior home']],
        selector: { title: 'Etapas do projeto', sub: 'Do primeiro encontro à obra — use + e −.', unit: 'Etapa', options: [['01', 'Briefing', 'Entendemos rotina, gosto e orçamento.', 'architect meeting client'], ['02', 'Estudo', 'Layout e conceito com referências.', 'floor plan sketch'], ['03', 'Projeto 3D', 'Imagens realistas de cada ambiente.', 'interior 3d render'], ['04', 'Obra', 'Detalhamento e acompanhamento.', 'modern interior home']] },
        process: { title: 'Como trabalhamos', steps: [['Briefing', 'Conversa sobre rotina, estilo e orçamento.'], ['Estudo', 'Layout e conceito para aprovar.'], ['Projeto', 'Desenhos, 3D e lista de materiais.'], ['Obra', 'Acompanhamento até a entrega.']] },
        cta: { title: 'Vamos desenhar o seu espaço?', text: 'Agende uma conversa sem compromisso.', button: 'Agendar conversa' },
        marquee: ['Luz', 'Espaço', 'Forma', 'Lar'],
      },
    },
    'Reformas': {
      q: 'home renovation interior', vq: ['home renovation', 'painting wall renovation', 'renovated modern interior'],
      scrub: { q: 'time-lapse of an old room being renovated: old walls, workers painting and installing floor, ending on a bright renovated room', caps: [['O antes.', 'Todo ambiente tem jeito.'], ['A reforma.', 'Organizada e limpa.'], ['O depois.', 'Pronto para usar.']] },
      seqp: ['an old worn room with stained walls and old floor', 'the same room during renovation, workers painting and new floor', 'the same room renovated, bright and modern'],
      over: {
        about: { title: 'Reforma sem dor de cabeça', text: 'A {name} cuida da sua reforma do orçamento à limpeza final. Cronograma claro, equipe organizada e você informado em cada etapa{em_city}.', hl: ['Orçamento detalhado', 'Cronograma combinado', 'Limpeza no final'] },
        services: { title: 'Serviços', sub: 'Reforma completa ou por ambiente.', items: [['utensils', 'Cozinhas', 'Revestimentos, bancadas e instalações.'], ['droplet', 'Banheiros', 'Troca de piso, louças e impermeabilização.'], ['palette', 'Pintura', 'Interna e externa, com acabamento.'], ['layers', 'Pisos & revestimentos', 'Porcelanato, vinílico e madeira.'], ['zap', 'Elétrica & hidráulica', 'Troca e adequação das instalações.'], ['home', 'Reforma completa', 'Apartamentos e casas.']] },
        story: [['O antes.', 'Todo ambiente tem jeito.', 'old room before renovation'], ['A reforma.', 'Organizada e limpa.', 'home renovation workers'], ['O depois.', 'Pronto para usar.', 'renovated modern interior']],
        selector: { title: 'Etapas da reforma', sub: 'Use + e − para ver cada fase.', unit: 'Fase', options: [['01', 'Visita', 'Medição e lista do que fazer.', 'measuring room interior'], ['02', 'Orçamento', 'Valores e prazo por etapa.', 'renovation plan'], ['03', 'Execução', 'Obra com equipe organizada.', 'home renovation workers'], ['04', 'Entrega', 'Limpeza e vistoria final.', 'renovated modern interior']] },
        cta: { title: 'Vamos reformar?', text: 'Mande fotos do ambiente e receba o orçamento.', button: 'Pedir orçamento' },
        marquee: ['Reforma', 'Acabamento', 'Cuidado', 'Entrega'],
      },
    },
    'Pizzaria': {
      q: 'pizza wood fired oven', vq: ['pizza wood fired oven', 'pizza dough stretching', 'pizza cheese pull'],
      scrub: { q: 'top-down slow motion of a pizza being made: dough stretched, sauce, cheese and toppings, then baked in a wood fired oven', caps: [['A massa.', 'Fermentação sem pressa.'], ['O forno.', 'Lenha e fogo alto.'], ['A pizza.', 'Direto para a sua mesa.']] },
      seqp: ['a ball of pizza dough and fresh ingredients on a floured wooden table', 'the same pizza stretched with tomato sauce and mozzarella going into a wood fired oven', 'the finished pizza on the same table, cheese melting'],
      over: {
        about: { title: 'Pizza de verdade', text: 'Na {name}, a massa descansa o tempo que precisa e cada pizza sai do forno na hora. Ingredientes frescos e receita da casa{em_city}.', hl: ['Massa de longa fermentação', 'Ingredientes frescos', 'Delivery e salão'] },
        services: { title: 'O que servimos', sub: 'Do forno para você.', items: [['flame', 'Forno a lenha', 'Borda leve e crocante.'], ['package', 'Delivery', 'Peça pelo WhatsApp e receba quentinha.'], ['utensils', 'Salão', 'Ambiente para família e amigos.'], ['leaf', 'Opções veggie', 'Sabores sem carne e sem lactose.'], ['cake', 'Sobremesas', 'Pizzas doces para fechar a noite.'], ['gift', 'Festas & eventos', 'Rodízio e encomendas para grupos.']] },
        story: [['A massa.', 'Fermentação sem pressa.', 'pizza dough hands'], ['O forno.', 'Lenha e fogo alto.', 'pizza wood fired oven'], ['A mesa.', 'Melhor dividida.', 'friends sharing pizza']],
        catalog: { title: 'Cardápio', sub: 'Pizzas grandes, 8 fatias.', items: [['Margherita', 'Molho de tomate, mussarela e manjericão.', 'R$ 59'], ['Calabresa', 'Calabresa artesanal e cebola roxa.', 'R$ 62'], ['Quatro queijos', 'Mussarela, gorgonzola, parmesão e catupiry.', 'R$ 69'], ['Portuguesa', 'Presunto, ovo, cebola e azeitona.', 'R$ 66'], ['Pepperoni', 'Pepperoni e mussarela.', 'R$ 72'], ['Chocolate com morango', 'Pizza doce.', 'R$ 58']] },
        selector: { title: 'Como você quer?', sub: 'Escolha o seu jeito.', unit: 'Opção', options: [['Delivery', 'Delivery', 'Peça pelo WhatsApp e receba em casa.', 'pizza delivery box'], ['Salão', 'No salão', 'Mesa reservada e pizza saindo do forno.', 'pizzeria interior'], ['Rodízio', 'Rodízio', 'Sabores à vontade para a turma.', 'pizza slices table']] },
        cta: { title: 'Bateu a fome?', text: 'Peça agora pelo WhatsApp.', button: 'Pedir agora' },
      },
    },
    'Hamburgueria': {
      q: 'gourmet burger', vq: ['burger grill smash', 'gourmet burger close up', 'french fries burger'],
      scrub: { q: 'slow motion of a smash burger on a hot grill, cheese melting, then the burger assembled and served with fries', caps: [['A chapa.', 'Carne prensada na hora.'], ['O queijo.', 'Derretendo no ponto.'], ['O lanche.', 'Pronto para a mordida.']] },
      seqp: ['fresh beef patties, buns and toppings on a dark wooden board', 'the same patties on a hot grill with melting cheese', 'the finished burger with fries on the same board'],
      over: {
        about: { title: 'Hambúrguer de respeito', text: 'Na {name}, o blend é feito aqui e cada lanche é montado na hora. Pão macio, carne suculenta e molhos da casa{em_city}.', hl: ['Blend da casa', 'Montado na hora', 'Delivery e salão'] },
        services: { title: 'O que servimos', sub: 'Do jeito que você gosta.', items: [['flame', 'Na chapa', 'Smash e burgers altos.'], ['package', 'Delivery', 'Peça pelo WhatsApp.'], ['utensils', 'Salão', 'Ambiente para a galera.'], ['leaf', 'Veggie', 'Opções sem carne.'], ['wine', 'Bebidas', 'Refrigerantes, sucos e cervejas.'], ['gift', 'Combos', 'Lanche, batata e bebida.']] },
        story: [['A chapa.', 'Carne prensada na hora.', 'burger grill smash'], ['A montagem.', 'Camada por camada.', 'burger assembling'], ['A mordida.', 'Vale a espera.', 'gourmet burger close up']],
        catalog: { title: 'Cardápio', sub: 'Favoritos da casa.', items: [['Clássico', 'Blend 150 g, queijo e salada.', 'R$ 34'], ['Smash duplo', 'Dois smash, cheddar e cebola.', 'R$ 39'], ['Bacon', 'Blend, bacon crocante e barbecue.', 'R$ 42'], ['Veggie', 'Hambúrguer de grão-de-bico.', 'R$ 36'], ['Batata frita', 'Porção individual.', 'R$ 18'], ['Milk-shake', '400 ml.', 'R$ 22']] },
        selector: { title: 'Como você quer?', sub: 'Escolha o seu jeito.', unit: 'Opção', options: [['Delivery', 'Delivery', 'Peça pelo WhatsApp e receba em casa.', 'burger delivery bag'], ['Salão', 'No salão', 'Lanche saindo da chapa.', 'burger restaurant interior'], ['Combo', 'Combo', 'Lanche, batata e bebida.', 'burger fries drink']] },
        cta: { title: 'Bateu a fome?', text: 'Peça agora pelo WhatsApp.', button: 'Pedir agora' },
        marquee: ['Chapa', 'Blend', 'Queijo', 'Fome'],
      },
    },
    'Restaurante japonês': {
      q: 'sushi japanese restaurant', vq: ['sushi chef preparing', 'sushi platter', 'japanese restaurant interior'],
      scrub: { q: 'slow motion close-up of a sushi chef slicing fresh fish and shaping nigiri, then plating a sushi platter', caps: [['O peixe.', 'Fresco, escolhido cedo.'], ['A faca.', 'Precisão do itamae.'], ['O prato.', 'Simples e perfeito.']] },
      seqp: ['fresh salmon and tuna on a wooden sushi counter', 'a sushi chef slicing the fish and shaping rice', 'the finished sushi platter on the same counter'],
      over: {
        about: { title: 'Cozinha japonesa', text: 'No {name}, o peixe chega fresco e cada peça é preparada na hora, no balcão. Tradição japonesa com o toque da casa{em_city}.', hl: ['Peixe fresco', 'Preparado na hora', 'Delivery e salão'] },
        services: { title: 'O que servimos', sub: 'Do balcão para você.', items: [['utensils', 'Sushi & sashimi', 'Cortes preparados no balcão.'], ['flame', 'Pratos quentes', 'Lámen, yakisoba e tempurá.'], ['star', 'Combinados', 'Seleções para uma ou mais pessoas.'], ['package', 'Delivery', 'Peça pelo WhatsApp.'], ['users', 'Rodízio', 'Peças à vontade.'], ['wine', 'Bebidas', 'Saquê, chás e drinks.']] },
        story: [['O peixe.', 'Fresco, escolhido cedo.', 'fresh fish sushi'], ['O balcão.', 'Precisão em cada corte.', 'sushi chef preparing'], ['A mesa.', 'Simples e perfeito.', 'sushi platter table']],
        catalog: { title: 'Cardápio', sub: 'Uma seleção da casa.', items: [['Combinado 20 peças', 'Sushis, sashimis e uramakis.', 'R$ 89'], ['Sashimi de salmão', '10 fatias.', 'R$ 54'], ['Temaki', 'Salmão com cream cheese.', 'R$ 32'], ['Hot roll', '10 unidades.', 'R$ 36'], ['Lámen', 'Caldo da casa, chashu e ovo.', 'R$ 48'], ['Rodízio', 'Por pessoa.', 'R$ 129']] },
        selector: { title: 'Como você quer?', sub: 'Escolha o seu jeito.', unit: 'Opção', options: [['Rodízio', 'Rodízio', 'Peças à vontade, preparadas na hora.', 'sushi platter'], ['À la carte', 'À la carte', 'Escolha do cardápio.', 'japanese food table'], ['Delivery', 'Delivery', 'Combinados para receber em casa.', 'sushi delivery box']] },
        marquee: ['Peixe', 'Arroz', 'Faca', 'Tradição'],
      },
    },
    'Churrascaria': {
      q: 'brazilian steakhouse churrasco', vq: ['churrasco grill meat', 'steak grill fire', 'barbecue meat slicing'],
      scrub: { q: 'slow motion of skewers of meat over a charcoal fire, then a cut of picanha being sliced on a wooden board', caps: [['A brasa.', 'Fogo de chão, no tempo certo.'], ['O corte.', 'Carnes selecionadas.'], ['A mesa.', 'Para comer sem pressa.']] },
      seqp: ['raw cuts of beef on a wooden board with coarse salt', 'the same meat on skewers over glowing charcoal', 'the grilled picanha sliced on the same board'],
      over: {
        about: { title: 'Carne no ponto', text: 'Na {name}, a carne é selecionada, temperada com sal grosso e assada devagar na brasa. Do jeito que churrasco tem que ser{em_city}.', hl: ['Carnes selecionadas', 'Assadas na brasa', 'Ambiente para família'] },
        services: { title: 'Como servimos', sub: 'Brasa, sal grosso e tempo.', items: [['flame', 'Rodízio', 'Cortes passando na mesa.'], ['utensils', 'À la carte', 'Cortes nobres para dividir.'], ['leaf', 'Buffet de saladas', 'Saladas e acompanhamentos.'], ['wine', 'Carta de bebidas', 'Vinhos, cervejas e drinks.'], ['users', 'Grupos & confraternizações', 'Espaço reservado para grupos.'], ['package', 'Para levar', 'Kits de churrasco.']] },
        story: [['A brasa.', 'Fogo no tempo certo.', 'charcoal fire grill'], ['O corte.', 'Carnes selecionadas.', 'churrasco grill meat'], ['A mesa.', 'Para comer sem pressa.', 'steakhouse dinner table']],
        catalog: { title: 'Cardápio', sub: 'Uma seleção da casa.', items: [['Rodízio completo', 'Por pessoa, com buffet.', 'R$ 129'], ['Picanha na brasa', 'Para 2 pessoas.', 'R$ 149'], ['Costela fogo de chão', 'Assada por horas.', 'R$ 98'], ['Fraldinha', 'Para 2 pessoas.', 'R$ 119'], ['Linguiça artesanal', 'Porção.', 'R$ 39'], ['Pão de alho', 'Porção.', 'R$ 22']] },
        selector: { title: 'Escolha sua experiência', sub: 'Do rodízio ao corte para dividir.', unit: 'Opção', options: [['Rodízio', 'Rodízio', 'Cortes passando na mesa, buffet incluso.', 'churrasco skewers'], ['À la carte', 'À la carte', 'Cortes nobres para dividir.', 'steak sliced board'], ['Grupos', 'Grupos & eventos', 'Espaço reservado para confraternizações.', 'steakhouse dinner table']] },
        marquee: ['Brasa', 'Corte', 'Sal grosso', 'Mesa'],
      },
    },
    'Cervejaria artesanal': {
      q: 'craft beer brewery', vq: ['craft beer pouring tap', 'brewery tanks', 'beer glass foam'],
      scrub: { q: 'slow motion of craft beer being poured from a tap into a glass, foam rising, brewery tanks in the background', caps: [['O malte.', 'Ingredientes escolhidos.'], ['A brassagem.', 'Tempo e paciência.'], ['O copo.', 'Gelado, do jeito certo.']] },
      over: {
        hero: { titles: ['Cerveja feita aqui.', 'Do tanque para o seu copo.', 'Brinde com quem faz.'], subs: ['Rótulos próprios, chope fresco e petiscos para acompanhar.', 'Cervejas artesanais feitas com tempo e ingredientes selecionados.'], cta1: 'Reservar mesa', cta2: 'Ver rótulos' },
        about: { title: 'Cerveja com assinatura', text: 'Na {name}, cada rótulo nasce na nossa fábrica. Malte, lúpulo e paciência para servir a cerveja mais fresca possível{em_city}.', hl: ['Rótulos próprios', 'Chope fresco', 'Petiscos da casa'] },
        services: { title: 'O que oferecemos', sub: 'Do tanque para o seu copo.', items: [['wine', 'Chope fresco', 'Direto da torneira.'], ['package', 'Growler & latas', 'Leve para casa.'], ['utensils', 'Petiscos', 'Para acompanhar a cerveja.'], ['users', 'Visita à fábrica', 'Conheça a produção.'], ['music', 'Música ao vivo', 'Em dias especiais.'], ['gift', 'Eventos', 'Espaço para grupos.']] },
        story: [['O malte.', 'Ingredientes escolhidos.', 'malt hops brewing'], ['A brassagem.', 'Tempo e paciência.', 'brewery tanks'], ['O copo.', 'Gelado, do jeito certo.', 'craft beer pouring tap']],
        catalog: { title: 'Rótulos', sub: 'Chope 400 ml.', items: [['Pilsen', 'Leve e refrescante.', 'R$ 18'], ['IPA', 'Lupulada e aromática.', 'R$ 24'], ['Weiss', 'Trigo, notas de banana.', 'R$ 22'], ['Stout', 'Escura, café e chocolate.', 'R$ 24'], ['Growler 1 L', 'Para levar.', 'R$ 45'], ['Tábua de petiscos', 'Para dividir.', 'R$ 69']] },
        selector: { title: 'Escolha sua cerveja', sub: 'Conheça os rótulos da casa.', unit: 'Rótulo', options: [['Leve', 'Pilsen', 'Clara, leve e refrescante.', 'pilsner beer glass'], ['Lupulada', 'IPA', 'Amargor e aroma de lúpulo.', 'ipa beer glass'], ['Trigo', 'Weiss', 'Turva, suave, notas frutadas.', 'wheat beer glass'], ['Escura', 'Stout', 'Torrada, café e chocolate.', 'stout beer glass']] },
        cta: { title: 'Hoje tem chope fresco.', text: 'Reserve sua mesa.', button: 'Reservar agora' },
        marquee: ['Malte', 'Lúpulo', 'Chope', 'Brinde'],
      },
    },
    'Tênis & streetwear': {
      q: 'sneakers streetwear store', vq: ['sneakers close up', 'streetwear fashion urban', 'sneaker store'],
      scrub: { q: 'slow motion of a sneaker rotating on a dark background, then someone lacing it up and walking on a city street', caps: [['O modelo.', 'Escolhido a dedo.'], ['O detalhe.', 'Cada costura conta.'], ['A rua.', 'Feito para andar.']] },
      over: {
        about: { title: 'Estilo de rua', text: 'A {name} reúne tênis e roupas para quem vive a cidade. Modelos selecionados, numeração completa e novidades toda semana{em_city}.', hl: ['Produtos originais', 'Troca facilitada', 'Novidades toda semana'] },
        services: { title: 'O que você encontra', sub: 'Do pé à cabeça.', items: [['star', 'Tênis', 'Lançamentos e clássicos.'], ['layers', 'Streetwear', 'Camisetas, moletons e calças.'], ['crown', 'Bonés & acessórios', 'Para fechar o visual.'], ['truck', 'Envio nacional', 'Consulte o envio para a sua cidade.'], ['shuffle', 'Troca fácil', 'Não serviu? A gente troca.'], ['bell', 'Lançamentos', 'Avisamos quando chegar.']] },
        story: [['O modelo.', 'Escolhido a dedo.', 'sneakers close up'], ['O visual.', 'Do pé à cabeça.', 'streetwear fashion urban'], ['A rua.', 'Feito para andar.', 'sneakers walking city']],
        catalog: { title: 'Destaques', sub: 'Alguns modelos.', items: [['Tênis casual', 'Couro, solado de borracha.', 'R$ 399'], ['Tênis de corrida', 'Leve e amortecido.', 'R$ 549'], ['Camiseta oversized', 'Algodão.', 'R$ 129'], ['Moletom', 'Com capuz.', 'R$ 259']] },
        cta: { title: 'Chegou novidade.', text: 'Garanta o seu número.', button: 'Comprar agora' },
        marquee: ['Tênis', 'Rua', 'Estilo', 'Drop'],
      },
    },
    'Joalheria': {
      q: 'jewelry rings necklace', vq: ['jewelry close up', 'diamond ring rotating', 'jeweler crafting'],
      scrub: { q: 'macro slow motion of a gold ring rotating under soft light, sparkles on the stone, dark velvet background', caps: [['O metal.', 'Ouro e prata selecionados.'], ['A pedra.', 'Lapidação que brilha.'], ['A joia.', 'Para guardar a história.']] },
      over: {
        about: { title: 'Joias que contam histórias', text: 'A {name} cria e seleciona joias para marcar momentos. Peças em ouro e prata, alianças e presentes com acabamento cuidadoso{em_city}.', hl: ['Garantia nas peças', 'Alianças sob medida', 'Embalagem para presente'] },
        services: { title: 'O que fazemos', sub: 'Para cada momento.', items: [['gem', 'Alianças', 'Noivado e casamento sob medida.'], ['sparkles', 'Anéis', 'Solitários e anéis com pedras.'], ['star', 'Colares & brincos', 'Peças para o dia a dia e festas.'], ['gift', 'Presentes', 'Embalagem especial.'], ['wrench', 'Ajustes & consertos', 'Aumentamos, diminuímos e polimos.'], ['shield', 'Garantia', 'Pergunte sobre a garantia de cada peça.']] },
        story: [['O metal.', 'Ouro e prata selecionados.', 'jeweler crafting'], ['A pedra.', 'Lapidação que brilha.', 'diamond ring close up'], ['A joia.', 'Para guardar a história.', 'jewelry necklace elegant']],
        catalog: { title: 'Destaques', sub: 'Algumas peças.', items: [['Par de alianças', 'Ouro 18k.', 'R$ 2.900'], ['Anel solitário', 'Ouro 18k e zircônia.', 'R$ 1.490'], ['Colar ponto de luz', 'Ouro 18k.', 'R$ 890'], ['Brinco argola', 'Prata 925.', 'R$ 290']] },
        cta: { title: 'Um presente para sempre.', text: 'Fale com a gente e escolha a sua joia.', button: 'Falar com a joalheria' },
        marquee: ['Ouro', 'Brilho', 'Alianças', 'História'],
      },
    },
    'Fones & eletrônicos': {
      over: {
        catalog: { title: 'Linha completa', sub: 'Escolha o seu.', items: [['Fone sem fio', 'Cancelamento de ruído.', 'R$ 799'], ['Fone esportivo', 'Resistente ao suor.', 'R$ 399'], ['Caixa de som', 'Bluetooth, à prova d’água.', 'R$ 499'], ['Carregador rápido', 'USB-C.', 'R$ 129']] },
        selector: { title: 'Escolha o seu', sub: 'Compare os modelos.', unit: 'Modelo', options: [['Sem fio', 'Fone sem fio', 'Cancelamento de ruído e bateria para o dia todo.', 'wireless headphones studio'], ['Esporte', 'Fone esportivo', 'Leve, firme e resistente ao suor.', 'sport earbuds'], ['Som', 'Caixa de som', 'Som potente em qualquer lugar.', 'bluetooth speaker'], ['Carregar', 'Carregador rápido', 'Carga completa em pouco tempo.', 'usb c charger']] },
      },
    },
    'Relógios': {
      q: 'luxury watch', vq: ['luxury watch close up', 'watch mechanism gears', 'wrist watch rotating'],
      scrub: { q: 'macro slow motion of a luxury wristwatch rotating, then the mechanism gears moving inside, dark background', caps: [['O mostrador.', 'Design atemporal.'], ['O mecanismo.', 'Precisão em cada engrenagem.'], ['O pulso.', 'Para todos os dias.']] },
      seqp: ['a luxury wristwatch on a dark pedestal', 'the same watch with its case open showing the gears', 'the same watch on a wrist under soft light'],
      over: {
        about: { title: 'Tempo com estilo', text: 'A {name} seleciona relógios para todos os momentos. Modelos clássicos e esportivos, com garantia e assistência{em_city}.', hl: ['Garantia', 'Assistência técnica', 'Embalagem para presente'] },
        services: { title: 'O que você encontra', sub: 'Para todos os momentos.', items: [['clock', 'Clássicos', 'Para o trabalho e eventos.'], ['activity', 'Esportivos', 'Resistentes e práticos.'], ['smartphone', 'Smartwatches', 'Conectados ao seu celular.'], ['wrench', 'Assistência', 'Troca de bateria e ajustes.'], ['gift', 'Presentes', 'Embalagem especial.'], ['shield', 'Garantia', 'Em todos os modelos.']] },
        catalog: { title: 'Linha completa', sub: 'Escolha o seu.', items: [['Clássico', 'Pulseira de couro.', 'R$ 690'], ['Esportivo', 'Resistente à água.', 'R$ 590'], ['Automático', 'Mecanismo visível.', 'R$ 1.890'], ['Smartwatch', 'Saúde e notificações.', 'R$ 990']] },
        selector: { title: 'Escolha o seu', sub: 'Compare os modelos.', unit: 'Modelo', options: [['Clássico', 'Clássico', 'Mostrador limpo e pulseira de couro.', 'classic watch leather'], ['Esporte', 'Esportivo', 'Resistente à água e ao dia a dia.', 'sport watch'], ['Automático', 'Automático', 'Mecanismo visível pelo fundo.', 'automatic watch mechanism'], ['Smart', 'Smartwatch', 'Notificações e saúde no pulso.', 'smartwatch wrist']] },
        marquee: ['Tempo', 'Precisão', 'Estilo', 'Clássico'],
      },
    },
    'Cosméticos & skincare': {
      q: 'skincare products cosmetics', vq: ['skincare product texture', 'cosmetics bottle studio', 'woman applying skincare'],
      scrub: { q: 'macro slow motion of a skincare serum dropping and spreading, cream texture swirl, then the bottle on a clean pastel background', caps: [['A fórmula.', 'Ativos escolhidos.'], ['A textura.', 'Leve na pele.'], ['O ritual.', 'Seu momento do dia.']] },
      seqp: ['a skincare bottle on a pastel pedestal', 'a drop of serum falling from the dropper, texture close-up', 'the bottle with flowers and soft light'],
      over: {
        about: { title: 'Cuidado que se sente', text: 'A {name} cria produtos para uma rotina simples de cuidado. Fórmulas com ativos selecionados e texturas leves{em_city}.', hl: ['Ativos selecionados', 'Texturas leves', 'Envio'] },
        services: { title: 'Nossas linhas', sub: 'Para a sua rotina.', items: [['droplet', 'Limpeza', 'Géis e espumas suaves.'], ['sparkles', 'Séruns', 'Vitamina C, ácido hialurônico e mais.'], ['heart', 'Hidratantes', 'Para cada tipo de pele.'], ['sun', 'Protetor solar', 'Uso diário.'], ['gift', 'Kits', 'Rotina completa.'], ['truck', 'Envio', 'Consulte o envio para a sua cidade.']] },
        catalog: { title: 'Produtos', sub: 'Escolha o seu.', items: [['Gel de limpeza', '150 ml.', 'R$ 59'], ['Sérum vitamina C', '30 ml.', 'R$ 119'], ['Hidratante facial', '50 g.', 'R$ 89'], ['Kit rotina', 'Limpeza, sérum e hidratante.', 'R$ 229']] },
        selector: { title: 'Monte sua rotina', sub: 'Um passo de cada vez.', unit: 'Passo', options: [['1', 'Limpar', 'Gel de limpeza suave.', 'facial cleanser'], ['2', 'Tratar', 'Sérum com ativos.', 'serum dropper bottle'], ['3', 'Hidratar', 'Hidratante leve.', 'face cream jar'], ['4', 'Proteger', 'Protetor solar diário.', 'sunscreen bottle']] },
        marquee: ['Pele', 'Ritual', 'Fórmula', 'Cuidado'],
      },
    },
    'Suplementos': {
      q: 'protein supplements fitness', vq: ['protein shake gym', 'supplements powder scoop', 'athlete training'],
      over: {
        about: { title: 'Para o seu treino', text: 'A {name} oferece suplementos para quem treina e quer cuidar da alimentação. Rótulos claros e orientação para usar do jeito certo{em_city}.', hl: ['Rótulos claros', 'Envio', 'Atendimento pelo WhatsApp'] },
        services: { title: 'Nossas linhas', sub: 'Para cada objetivo.', items: [['dumbbell', 'Proteínas', 'Whey e proteínas vegetais.'], ['zap', 'Pré-treino', 'Energia para treinar.'], ['activity', 'Creatina', 'Força e desempenho.'], ['pill', 'Vitaminas', 'Para o dia a dia.'], ['gift', 'Kits', 'Combinações por objetivo.'], ['truck', 'Envio', 'Consulte o envio para a sua cidade.']] },
        catalog: { title: 'Produtos', sub: 'Valores de exemplo: troque pelos seus.', items: [['Whey protein', '900 g.', 'R$ 149'], ['Creatina', '300 g.', 'R$ 99'], ['Pré-treino', '300 g.', 'R$ 119'], ['Multivitamínico', '60 cápsulas.', 'R$ 59']] },
        selector: { title: 'Qual é o seu objetivo?', sub: 'Veja o que combina com você.', unit: 'Objetivo', options: [['Massa', 'Ganho de massa', 'Proteína e creatina.', 'protein shake gym'], ['Energia', 'Mais energia', 'Pré-treino para render mais.', 'athlete training'], ['Saúde', 'Saúde no dia a dia', 'Vitaminas e minerais.', 'vitamins capsules'], ['Kit', 'Kit completo', 'Tudo junto, com desconto.', 'supplements set']] },
      },
    },
    'Concessionária & seminovos': {
      q: 'car dealership showroom', vq: ['car dealership showroom', 'car driving road', 'car keys handover'],
      over: {
        story: [['A escolha.', 'Veja os carros com calma.', 'car dealership showroom'], ['O test drive.', 'Sinta o carro antes de decidir.', 'test drive car road'], ['As chaves.', 'Documentação cuidada até a entrega.', 'car keys handover dealership']],
        about: { title: 'O carro certo para você', text: 'A {name} seleciona carros revisados e ajuda você a trocar, financiar e sair dirigindo. Tudo explicado antes de assinar{em_city}.', hl: ['Carros revisados', 'Financiamento facilitado', 'Aceitamos seu usado'] },
        services: { title: 'Como atendemos', sub: 'Da escolha à entrega das chaves.', items: [['car', 'Seminovos revisados', 'Procedência e laudo cautelar.'], ['dollar', 'Financiamento', 'Simulação com vários bancos.'], ['shuffle', 'Troca', 'Avaliamos o seu usado.'], ['shield', 'Garantia', 'Em todos os veículos.'], ['key', 'Test drive', 'Agende e dirija antes.'], ['book', 'Documentação', 'Transferência sem dor de cabeça.']] },
        catalog: { title: 'Estoque em destaque', sub: 'Valores de referência.', items: [['Hatch completo', 'Revisado, com garantia.', 'R$ 59.900'], ['Sedã automático', 'Baixa quilometragem.', 'R$ 89.900'], ['SUV compacto', 'Único dono.', 'R$ 109.900'], ['Picape', 'Revisada.', 'R$ 139.900']] },
        cta: { title: 'Vamos achar o seu carro?', text: 'Fale com um consultor pelo WhatsApp.', button: 'Falar com consultor' },
      },
    },
    'Estética automotiva': {
      q: 'car detailing polishing', vq: ['car detailing polishing', 'car wash foam', 'car paint shine'],
      seqp: ['a dusty dull car in a detailing studio', 'the same car covered in foam being polished', 'the same car shining after detailing, dramatic light'],
      over: {
        story: [['A lavagem.', 'Tudo começa com a limpeza certa.', 'car wash foam detailing'], ['O polimento.', 'Riscos leves e manchas tratados.', 'car polishing machine'], ['O brilho.', 'Proteção que dura.', 'shiny car paint reflection']],
        about: { title: 'Seu carro como novo', text: 'A {name} cuida da pintura e do interior do seu carro com produtos próprios para cada superfície e atenção a cada detalhe{em_city}.', hl: ['Produtos profissionais', 'Agendamento com hora marcada', 'Leva e traz'] },
        services: { title: 'Serviços', sub: 'Por fora e por dentro.', items: [['droplet', 'Lavagem detalhada', 'Externa e interna, a mão.'], ['sparkles', 'Polimento', 'Remove riscos leves e devolve o brilho.'], ['shield', 'Vitrificação', 'Proteção duradoura da pintura.'], ['sofa', 'Higienização interna', 'Bancos, carpetes e teto.'], ['sun', 'Película', 'Controle de calor e privacidade.'], ['car', 'Leva e traz', 'Buscamos o seu carro.']] },
        catalog: { title: 'Tabela', sub: 'Valores a partir de.', items: [['Lavagem detalhada', 'Carro pequeno.', 'R$ 120'], ['Polimento técnico', 'Remoção de riscos leves.', 'R$ 450'], ['Vitrificação', 'Proteção da pintura.', 'R$ 1.200'], ['Higienização interna', 'Bancos e carpetes.', 'R$ 280']] },
        cta: { title: 'Agende o cuidado do seu carro.', text: 'Horários com hora marcada.', button: 'Agendar' },
        marquee: ['Brilho', 'Proteção', 'Detalhe', 'Cuidado'],
      },
    },
    'Autoescola': {
      q: 'driving school lesson car', images: ['auto', 'education'], vq: ['driving lesson car', 'student driver', 'car driving city'],
      over: {
        hero: { titles: ['Sua carteira começa aqui.', 'Dirija com confiança.', 'Da primeira aula à aprovação.'], subs: ['Aulas teóricas e práticas com instrutores pacientes e horários flexíveis.', 'Carro e moto, do zero à prova do Detran.'], cta1: 'Fazer matrícula', cta2: 'Ver categorias' },
        about: { title: 'Aprender a dirigir sem medo', text: 'Na {name}, cada aluno aprende no seu ritmo. Instrutores pacientes, carros conservados e acompanhamento até o dia da prova{em_city}.', hl: ['Instrutores pacientes', 'Horários flexíveis', 'Acompanhamento até a prova'] },
        services: { title: 'Categorias e aulas', sub: 'Escolha a sua habilitação.', items: [['car', 'Categoria B', 'Carro: teoria e prática.'], ['activity', 'Categoria A', 'Moto: teoria e prática.'], ['plus', 'Adição de categoria', 'Já tem carteira? Adicione A ou B.'], ['user', 'Aulas avulsas', 'Para perder o medo de dirigir.'], ['book', 'Aulas teóricas', 'Legislação e direção defensiva.'], ['calendar', 'Agendamento', 'Marque as aulas no seu horário.']] },
        story: [['A teoria.', 'Entenda as regras.', 'classroom driving theory'], ['A prática.', 'No seu ritmo.', 'driving lesson car'], ['A carteira.', 'Aprovado e confiante.', 'happy new driver car keys']],
        process: { title: 'Como tirar a carteira', steps: [['Matrícula', 'Traga seus documentos.'], ['Exames', 'Médico e psicológico.'], ['Aulas', 'Teóricas e práticas.'], ['Provas', 'Teórica e de direção no Detran.']] },
        cta: { title: 'Vamos tirar sua carteira?', text: 'Fale com a gente e veja os horários.', button: 'Fazer matrícula' },
        marquee: ['Aula', 'Volante', 'Confiança', 'Carteira'],
      },
    },
    'Escola de idiomas': {
      q: 'language class students', vq: ['language class students', 'english lesson teacher', 'students talking conversation'],
      over: {
        about: { title: 'Fale com confiança', text: 'Na {name}, você aprende conversando desde a primeira aula. Turmas por nível, professores atentos e material atualizado{em_city}.', hl: ['Turmas por nível', 'Conversação desde o início', 'Aulas presenciais e online'] },
        services: { title: 'Cursos', sub: 'Para cada objetivo.', items: [['globe', 'Inglês', 'Do básico ao avançado.'], ['globe', 'Espanhol', 'Do básico ao avançado.'], ['message', 'Conversação', 'Para destravar a fala.'], ['briefcase', 'Para o trabalho', 'Reuniões, e-mails e entrevistas.'], ['smile', 'Kids & teens', 'Aulas para crianças e adolescentes.'], ['monitor', 'Online', 'Aulas ao vivo de onde você estiver.']] },
        story: [['A primeira aula.', 'Você já fala.', 'language class students'], ['A prática.', 'Conversa de verdade.', 'students talking conversation'], ['O mundo.', 'Mais perto de você.', 'travel city people']],
        cta: { title: 'Faça uma aula experimental.', text: 'Descubra seu nível sem compromisso.', button: 'Agendar aula' },
        marquee: ['Inglês', 'Espanhol', 'Conversa', 'Mundo'],
      },
    },
    'Curso online': {
      q: 'online course learning laptop', vq: ['online learning laptop', 'person studying laptop', 'video course recording'],
      over: {
        about: { title: 'Aprenda no seu ritmo', text: 'O {name} reúne aulas em vídeo, materiais e exercícios para você aprender de onde estiver, no seu tempo.', hl: ['Acesso pelo celular', 'Aulas em vídeo', 'Certificado de conclusão'] },
        services: { title: 'O que você recebe', sub: 'Tudo para aprender.', items: [['play', 'Aulas em vídeo', 'Curtas e diretas.'], ['book', 'Materiais', 'Apostilas e modelos para baixar.'], ['message', 'Comunidade', 'Tire dúvidas com outros alunos.'], ['award', 'Certificado', 'Ao concluir o curso.'], ['smartphone', 'No celular', 'Assista onde estiver.'], ['redo', 'Atualizações', 'Conteúdo sempre revisado.']] },
        story: [['Comece.', 'Primeira aula liberada.', 'online learning laptop'], ['Pratique.', 'Exercícios e materiais.', 'person studying notes'], ['Conquiste.', 'Certificado na mão.', 'happy student laptop']],
        cta: { title: 'Comece hoje.', text: 'Acesso imediato depois da inscrição.', button: 'Quero me inscrever' },
        marquee: ['Aula', 'Prática', 'Ritmo', 'Certificado'],
      },
    },
    'Eletricista': {
      q: 'electrician working', vq: ['electrician working panel', 'electrical wiring', 'light installation'],
      over: {
        about: { title: 'Elétrica segura', text: 'A {name} faz instalações e consertos elétricos com segurança e dentro das normas. Orçamento antes de começar{em_city}.', hl: ['Dentro das normas', 'Orçamento antes', 'Hora marcada'] },
        services: { title: 'Serviços', sub: 'Residencial e comercial.', items: [['zap', 'Instalações', 'Tomadas, interruptores e circuitos.'], ['sun', 'Iluminação', 'Lustres, spots e fitas de LED.'], ['layers', 'Quadro de energia', 'Troca e organização de disjuntores.'], ['shield', 'Aterramento', 'Proteção para a casa e aparelhos.'], ['wrench', 'Manutenção', 'Curto-circuito e quedas de energia.'], ['bell', 'Emergências', 'Combine o melhor horário.']] },
        story: [['O problema.', 'Mande uma foto.', 'electrical panel problem'], ['O serviço.', 'Seguro e organizado.', 'electrician working panel'], ['A luz.', 'Tudo funcionando.', 'home lights on']],
        marquee: ['Energia', 'Segurança', 'Luz', 'Confiança'],
      },
    },
    'Encanador': {
      q: 'plumber repair pipes', vq: ['plumber repair pipes', 'water faucet repair', 'bathroom plumbing'],
      over: {
        about: { title: 'Sem vazamento, sem dor de cabeça', text: 'A {name} resolve vazamentos, entupimentos e instalações hidráulicas com orçamento antes do serviço e limpeza no final{em_city}.', hl: ['Orçamento antes', 'Hora marcada', 'Limpeza no final'] },
        services: { title: 'Serviços', sub: 'Residencial e comercial.', items: [['droplet', 'Vazamentos', 'Localização e conserto.'], ['wrench', 'Desentupimento', 'Pias, ralos e vasos.'], ['layers', 'Instalações', 'Torneiras, chuveiros e louças.'], ['flame', 'Aquecedores', 'Instalação e manutenção.'], ['home', 'Caixa d’água', 'Limpeza e reparos.'], ['bell', 'Emergências', 'Combine o melhor horário.']] },
        story: [['O problema.', 'Mande uma foto.', 'leaking pipe'], ['O conserto.', 'Rápido e limpo.', 'plumber repair pipes'], ['Resolvido.', 'Água no lugar certo.', 'clean bathroom faucet']],
        marquee: ['Água', 'Conserto', 'Rapidez', 'Confiança'],
      },
    },
    'Climatização': {
      q: 'air conditioning installation', vq: ['air conditioner installation', 'hvac technician', 'cool room air conditioning'],
      over: {
        about: { title: 'Ar no ponto certo', text: 'A {name} instala e cuida de ar-condicionado com técnicos preparados, orçamento antes do serviço e limpeza no final{em_city}.', hl: ['Técnicos preparados', 'Orçamento antes', 'Garantia no serviço'] },
        services: { title: 'Serviços', sub: 'Residencial e comercial.', items: [['snowflake', 'Instalação', 'Split, piso-teto e cassete.'], ['droplet', 'Limpeza & higienização', 'Ar mais saudável.'], ['wrench', 'Manutenção', 'Preventiva e corretiva.'], ['zap', 'Carga de gás', 'Verificação e recarga.'], ['building', 'Contratos', 'Manutenção para empresas.'], ['bell', 'Emergências', 'Chame pelo WhatsApp e combine o horário.']] },
        story: [['O calor.', 'A gente resolve.', 'hot summer room'], ['A instalação.', 'Técnica e cuidado.', 'air conditioner installation'], ['O conforto.', 'Temperatura certa.', 'cool room air conditioning']],
        marquee: ['Conforto', 'Ar', 'Técnica', 'Frescor'],
      },
    },
    'Assistência técnica': {
      q: 'electronics repair technician', images: ['tech', 'services'], vq: ['phone repair technician', 'electronics repair', 'laptop repair'],
      over: {
        about: { title: 'Conserto com transparência', text: 'A {name} conserta celulares, computadores e eletrônicos com diagnóstico antes do serviço, peças de qualidade e garantia{em_city}.', hl: ['Diagnóstico antes', 'Garantia no conserto', 'Prazo combinado'] },
        services: { title: 'Serviços', sub: 'Diagnóstico e conserto.', items: [['smartphone', 'Celulares', 'Tela, bateria e conector.'], ['monitor', 'Computadores', 'Formatação, peças e limpeza.'], ['tablet', 'Tablets', 'Tela e bateria.'], ['gamepad', 'Videogames', 'Limpeza e reparos.'], ['shield', 'Garantia', 'Em todos os consertos.'], ['truck', 'Coleta', 'Buscamos o aparelho.']] },
        story: [['O problema.', 'Conte o que aconteceu.', 'broken phone screen'], ['O conserto.', 'Diagnóstico e peças certas.', 'phone repair technician'], ['Funcionando.', 'Como deveria.', 'person using phone']],
        marquee: ['Conserto', 'Garantia', 'Técnica', 'Confiança'],
      },
    },
    'Limpeza profissional': {
      q: 'professional cleaning service', vq: ['house cleaning service', 'office cleaning', 'clean shiny floor'],
      over: {
        about: { title: 'Limpeza bem feita', text: 'A {name} cuida da limpeza de casas, escritórios e pós-obra com equipe treinada e produtos adequados para cada superfície{em_city}.', hl: ['Equipe treinada', 'Produtos adequados', 'Agenda flexível'] },
        services: { title: 'Serviços', sub: 'Residencial e comercial.', items: [['home', 'Residencial', 'Limpeza completa ou de manutenção.'], ['building', 'Escritórios', 'Rotina diária ou semanal.'], ['hammer', 'Pós-obra', 'Remoção de pó e resíduos.'], ['sofa', 'Estofados', 'Sofás, colchões e tapetes.'], ['droplet', 'Vidros', 'Janelas e fachadas.'], ['calendar', 'Planos', 'Visitas semanais ou mensais.']] },
        story: [['O antes.', 'A gente cuida.', 'messy room before cleaning'], ['A limpeza.', 'Cada canto.', 'house cleaning service'], ['O depois.', 'Brilhando.', 'clean shiny living room']],
        marquee: ['Limpeza', 'Cuidado', 'Brilho', 'Confiança'],
      },
    },
    'Psicólogo(a)': {
      q: 'therapy session calm office', vq: ['calm therapy office', 'person talking therapist', 'peaceful nature light'],
      scrub: { q: 'slow calm camera glide through a cozy therapy office with plants and soft daylight, two armchairs facing each other', caps: [['A chegada.', 'Um espaço seguro.'], ['A conversa.', 'Sem julgamentos.'], ['O caminho.', 'No seu tempo.']] },
      over: {
        about: { title: 'Um espaço para você', text: 'No consultório {name}, cada sessão é um espaço seguro para falar, ser ouvido(a) e se entender melhor, no seu tempo{em_city}.', hl: ['Sigilo', 'Atendimento presencial e online', 'Escuta sem julgamentos'] },
        services: { title: 'Atendimentos', sub: 'Presencial e online.', items: [['user', 'Terapia individual', 'Adultos e adolescentes.'], ['users', 'Terapia de casal', 'Diálogo e acordos.'], ['monitor', 'Atendimento online', 'De onde você estiver.'], ['heart', 'Ansiedade & estresse', 'Estratégias para o dia a dia.'], ['compass', 'Orientação profissional', 'Escolhas de carreira.'], ['calendar', 'Agendamento', 'Horários flexíveis.']] },
        story: [['A chegada.', 'Um espaço seguro.', 'calm therapy office'], ['A conversa.', 'Sem julgamentos.', 'person talking therapist'], ['O caminho.', 'No seu tempo.', 'peaceful nature light']],
        process: { title: 'Como funciona', steps: [['Contato', 'Mande uma mensagem e tire dúvidas.'], ['Primeira sessão', 'Conversa para entender o que você busca.'], ['Acompanhamento', 'Sessões semanais ou quinzenais.'], ['Online ou presencial', 'Do jeito que for melhor para você.']] },
        cta: { title: 'Dê o primeiro passo.', text: 'Agende sua primeira sessão.', button: 'Agendar sessão' },
        marquee: ['Escuta', 'Cuidado', 'Tempo', 'Você'],
      },
    },
    'Nutricionista': {
      q: 'nutritionist healthy food', vq: ['healthy meal preparation', 'nutritionist consultation', 'fresh vegetables'],
      over: {
        about: { title: 'Comer bem, sem sofrimento', text: 'No consultório {name}, o plano alimentar é feito para a sua rotina, seu gosto e seu objetivo, com acompanhamento de perto{em_city}.', hl: ['Plano individual', 'Presencial e online', 'Acompanhamento'] },
        services: { title: 'Atendimentos', sub: 'Para cada objetivo.', items: [['user', 'Consulta nutricional', 'Avaliação e plano alimentar.'], ['activity', 'Emagrecimento', 'Sem dietas impossíveis.'], ['dumbbell', 'Esportiva', 'Para quem treina.'], ['heart', 'Saúde & exames', 'Colesterol, glicemia e mais.'], ['smile', 'Infantil', 'Alimentação das crianças.'], ['monitor', 'Online', 'Consultas de onde você estiver.']] },
        story: [['A conversa.', 'Sua rotina, seu gosto.', 'nutritionist consultation'], ['O plano.', 'Feito para você.', 'healthy meal preparation'], ['O resultado.', 'Saúde no dia a dia.', 'happy healthy person']],
        cta: { title: 'Vamos montar o seu plano?', text: 'Agende sua consulta.', button: 'Agendar consulta' },
        marquee: ['Alimentação', 'Saúde', 'Rotina', 'Equilíbrio'],
      },
    },
    'Fisioterapia': {
      q: 'physiotherapy session', vq: ['physiotherapy session', 'physical therapy exercise', 'rehabilitation clinic'],
      over: {
        about: { title: 'Movimento sem dor', text: 'Na {name}, o tratamento começa com uma avaliação e segue um plano de exercícios e técnicas para você voltar a se mexer sem dor{em_city}.', hl: ['Avaliação individual', 'Plano de tratamento', 'Atendimento próximo'] },
        services: { title: 'Tratamentos', sub: 'Do diagnóstico à alta.', items: [['activity', 'Ortopédica', 'Coluna, joelho, ombro e mais.'], ['dumbbell', 'Esportiva', 'Lesões e retorno ao esporte.'], ['heart', 'Pilates clínico', 'Fortalecimento e postura.'], ['user', 'RPG', 'Reeducação postural.'], ['home', 'Domiciliar', 'Atendimento em casa.'], ['calendar', 'Agendamento', 'Horários flexíveis.']] },
        story: [['A avaliação.', 'Entender a sua dor.', 'physiotherapist assessment'], ['O tratamento.', 'Exercícios e técnicas.', 'physical therapy exercise'], ['O movimento.', 'De volta à rotina.', 'person walking happy']],
        cta: { title: 'Vamos cuidar dessa dor?', text: 'Agende sua avaliação.', button: 'Agendar avaliação' },
        marquee: ['Movimento', 'Postura', 'Cuidado', 'Recuperação'],
      },
    },
    'Spa': {
      q: 'spa massage relaxation', vq: ['spa massage', 'spa hot stones', 'spa candles relaxing'],
      scrub: { q: 'slow calm camera through a spa: candles, hot stones, a massage table and a relaxing pool, soft warm light', caps: [['A chegada.', 'O mundo fica lá fora.'], ['O ritual.', 'Mãos que cuidam.'], ['A leveza.', 'Para levar com você.']] },
      over: {
        about: { title: 'Uma pausa para você', text: 'O {name} é um lugar para desacelerar. Massagens, rituais e banhos pensados para relaxar o corpo e a mente{em_city}.', hl: ['Ambiente silencioso', 'Terapeutas preparados', 'Pacotes para casais'] },
        services: { title: 'Rituais', sub: 'Escolha o seu momento.', items: [['heart', 'Massagens', 'Relaxante, modeladora e drenagem.'], ['flame', 'Pedras quentes', 'Calor que relaxa os músculos.'], ['droplet', 'Banhos & ofurô', 'Sais e óleos aromáticos.'], ['sparkles', 'Facial', 'Limpeza e hidratação.'], ['users', 'Day spa a dois', 'Para casais e amigas.'], ['gift', 'Vale-presente', 'Para presentear quem você ama.']] },
        story: [['A chegada.', 'O mundo fica lá fora.', 'spa candles relaxing'], ['O ritual.', 'Mãos que cuidam.', 'spa massage'], ['A leveza.', 'Para levar com você.', 'woman relaxed spa robe']],
        cta: { title: 'Reserve seu ritual.', text: 'Horários com hora marcada.', button: 'Reservar' },
        marquee: ['Pausa', 'Ritual', 'Leveza', 'Cuidado'],
      },
    },
    'Clínica veterinária': {
      q: 'veterinarian clinic dog cat', vq: ['veterinarian examining dog', 'vet clinic cat', 'happy dog owner'],
      over: {
        about: { title: 'Cuidado de verdade', text: 'A {name} cuida da saúde do seu pet com consultas, vacinas e exames, sempre explicando tudo para você{em_city}.', hl: ['Veterinários dedicados', 'Vacinas e exames', 'Atendimento com carinho'] },
        services: { title: 'Serviços', sub: 'Saúde do focinho ao rabo.', items: [['stethoscope', 'Consultas', 'Clínico geral e retornos.'], ['shield', 'Vacinas', 'Calendário completo.'], ['activity', 'Diagnóstico', 'Exames de laboratório e de imagem.'], ['heart', 'Cirurgias', 'Castração e procedimentos.'], ['paw', 'Banho & tosa', 'Com cuidado e higiene.'], ['bell', 'Emergências', 'Atendimento quando precisar.']] },
        story: [['A chegada.', 'Recebido com carinho.', 'vet clinic reception dog'], ['O cuidado.', 'Exame sem pressa.', 'veterinarian examining dog'], ['A volta.', 'Saudável e feliz.', 'happy dog owner']],
        catalog: { title: 'Tabela', sub: 'Valores a partir de.', items: [['Consulta', 'Clínico geral.', 'R$ 150'], ['Vacina V10', 'Dose.', 'R$ 110'], ['Castração', 'Gatos.', 'R$ 450'], ['Banho', 'Porte pequeno.', 'R$ 55']] },
        cta: { title: 'Seu pet merece.', text: 'Agende a consulta pelo WhatsApp.', button: 'Agendar consulta' },
      },
    },
    'Floricultura': {
      q: 'florist flower bouquet', vq: ['florist arranging bouquet', 'flowers close up', 'flower shop'],
      over: {
        story: [['As flores.', 'Escolhidas no dia.', 'fresh flowers florist'], ['O arranjo.', 'Montado à mão.', 'florist making bouquet'], ['A entrega.', 'No endereço e na hora combinados.', 'flower bouquet gift delivery']],
        about: { title: 'Flores para cada momento', text: 'A {name} monta buquês e arranjos com flores frescas e entrega com cuidado para quem você quer surpreender{em_city}.', hl: ['Flores frescas', 'Entrega na região', 'Cartão personalizado'] },
        services: { title: 'O que fazemos', sub: 'Flores para dizer tudo.', items: [['leaf', 'Buquês', 'Rosas, girassóis e flores do campo.'], ['gift', 'Cestas & presentes', 'Com chocolates e cartão.'], ['heart', 'Datas especiais', 'Dia das Mães, Namorados e mais.'], ['star', 'Casamentos & eventos', 'Decoração floral.'], ['leaf', 'Plantas', 'Vasos para casa e escritório.'], ['truck', 'Entrega', 'No endereço e no horário combinados.']] },
        catalog: { title: 'Destaques', sub: 'Alguns arranjos.', items: [['Buquê de rosas', '12 rosas.', 'R$ 159'], ['Girassóis', 'Buquê com 6.', 'R$ 129'], ['Cesta café da manhã', 'Com flores.', 'R$ 219'], ['Orquídea', 'Em vaso.', 'R$ 99']] },
        cta: { title: 'Surpreenda hoje.', text: 'Peça pelo WhatsApp e entregamos.', button: 'Pedir flores' },
        marquee: ['Flores', 'Afeto', 'Cores', 'Presente'],
      },
    },
    'Ótica': {
      q: 'optical store eyeglasses', vq: ['eyeglasses store', 'eye exam optometry', 'person trying glasses'],
      over: {
        story: [['A receita.', 'Comece pelo exame certo.', 'eye exam optometrist'], ['A armação.', 'Prove com calma.', 'trying glasses optical store'], ['As lentes.', 'Montadas para a sua visão.', 'eyeglasses lenses close up']],
        about: { title: 'Enxergar bem, com estilo', text: 'A {name} ajuda você a escolher a armação e as lentes certas para a sua receita e o seu dia a dia{em_city}.', hl: ['Lentes para cada receita', 'Ajuste de armação', 'Atendimento atencioso'] },
        services: { title: 'O que você encontra', sub: 'Óculos para cada momento.', items: [['eye', 'Óculos de grau', 'Armações e lentes.'], ['sun', 'Óculos de sol', 'Proteção com estilo.'], ['layers', 'Lentes', 'Multifocais, antirreflexo e mais.'], ['droplet', 'Lentes de contato', 'Diárias, mensais e coloridas.'], ['wrench', 'Ajustes & consertos', 'Parafusos, plaquetas e solda.'], ['smile', 'Infantil', 'Armações resistentes.']] },
        catalog: { title: 'Destaques', sub: 'Valores a partir de.', items: [['Armação + lentes', 'Visão simples.', 'R$ 390'], ['Multifocal', 'Armação + lentes.', 'R$ 990'], ['Óculos de sol', 'Com proteção UV.', 'R$ 290'], ['Lentes de contato', 'Caixa mensal.', 'R$ 149']] },
        cta: { title: 'Traga sua receita.', text: 'Ajudamos você a escolher.', button: 'Falar com a ótica' },
        marquee: ['Visão', 'Estilo', 'Lentes', 'Conforto'],
      },
    },
    'Contabilidade': {
      q: 'accountant office finance', vq: ['accountant working office', 'business finance documents', 'office teamwork'],
      over: {
        about: { title: 'Contas em dia', text: 'A {name} cuida da contabilidade da sua empresa e das suas obrigações com o fisco, explicando tudo de um jeito simples{em_city}.', hl: ['Atendimento próximo', 'Prazos em dia', 'Tudo explicado'] },
        services: { title: 'Serviços', sub: 'Para empresas e pessoas.', items: [['briefcase', 'Abertura de empresa', 'MEI, ME e outros tipos.'], ['chart', 'Contabilidade mensal', 'Balanços e obrigações.'], ['users', 'Folha de pagamento', 'Admissões, férias e rescisões.'], ['dollar', 'Impostos', 'Planejamento tributário.'], ['user', 'Imposto de renda', 'Pessoa física.'], ['shuffle', 'Troca de contador', 'Mudamos sem dor de cabeça.']] },
        cta: { title: 'Vamos organizar suas contas?', text: 'Fale com um contador.', button: 'Falar com contador' },
        marquee: ['Contas', 'Impostos', 'Prazos', 'Clareza'],
      },
    },
    'Corretora de seguros': {
      q: 'insurance agent family', vq: ['insurance agent meeting', 'family home safe', 'car road safe'],
      over: {
        about: { title: 'Proteção do jeito certo', text: 'A {name} compara seguradoras e ajuda você a escolher a proteção certa, com acompanhamento quando você mais precisar{em_city}.', hl: ['Várias seguradoras', 'Cotação sem compromisso', 'Ajuda no sinistro'] },
        services: { title: 'Seguros', sub: 'Para você, sua família e sua empresa.', items: [['car', 'Auto', 'Carro, moto e caminhão.'], ['home', 'Residencial', 'Casa e apartamento.'], ['heart', 'Vida', 'Proteção para a família.'], ['stethoscope', 'Saúde', 'Planos individuais e empresariais.'], ['building', 'Empresarial', 'Patrimônio e responsabilidade.'], ['plane', 'Viagem', 'Assistência no exterior.']] },
        cta: { title: 'Faça uma cotação.', text: 'Comparamos para você.', button: 'Pedir cotação' },
        marquee: ['Proteção', 'Tranquilidade', 'Família', 'Confiança'],
      },
    },
    'Fotógrafo(a)': {
      q: 'photographer camera photoshoot', vq: ['photographer shooting', 'camera lens close up', 'photo studio lights'],
      over: {
        about: { title: 'Momentos que ficam', text: '{name} fotografa pessoas, eventos e marcas com um olhar atento e natural, do ensaio à entrega das fotos tratadas{em_city}.', hl: ['Fotos tratadas', 'Galeria online', 'Atendimento próximo'] },
        services: { title: 'Ensaios e coberturas', sub: 'Escolha o seu.', items: [['camera', 'Ensaios', 'Individual, casal e família.'], ['heart', 'Casamentos', 'Do making of à festa.'], ['gift', 'Eventos', 'Aniversários e corporativos.'], ['briefcase', 'Marcas', 'Produtos e fotos para redes sociais.'], ['smile', 'Newborn & infantil', 'Com calma e segurança.'], ['image', 'Álbuns', 'Impressos e digitais.']] },
        story: [['O encontro.', 'Conversamos antes.', 'photographer client meeting'], ['O clique.', 'Natural, sem pose forçada.', 'photographer shooting'], ['A memória.', 'Para guardar.', 'photo album prints']],
        cta: { title: 'Vamos marcar seu ensaio?', text: 'Veja datas disponíveis.', button: 'Agendar ensaio' },
        marquee: ['Luz', 'Olhar', 'Momento', 'Memória'],
      },
    },
    'Videomaker & produtora': {
      q: 'video production camera crew', vq: ['film crew camera', 'video editing timeline', 'cinema camera rig'],
      over: {
        about: { title: 'Histórias em vídeo', text: 'A {name} produz vídeos para marcas, eventos e redes sociais, do roteiro à edição final{em_city}.', hl: ['Roteiro ao final', 'Equipe completa', 'Entrega no prazo'] },
        services: { title: 'Produções', sub: 'Do roteiro à edição.', items: [['film', 'Institucionais', 'Apresente sua empresa.'], ['play', 'Redes sociais', 'Vídeos curtos e reels.'], ['heart', 'Casamentos & eventos', 'Filmes do grande dia.'], ['mic', 'Entrevistas', 'Depoimentos e podcasts.'], ['rocket', 'Drone', 'Imagens aéreas.'], ['edit', 'Edição', 'Cor, som e legendas.']] },
        story: [['O roteiro.', 'Tudo começa na ideia.', 'storyboard script'], ['A gravação.', 'Equipe e equipamento.', 'film crew camera'], ['A edição.', 'Pronto para o mundo.', 'video editing timeline']],
        cta: { title: 'Vamos gravar?', text: 'Conte sua ideia e receba a proposta.', button: 'Pedir proposta' },
        marquee: ['Roteiro', 'Câmera', 'Edição', 'História'],
      },
    },
    'Artista / galeria': {
      q: 'art gallery paintings', vq: ['artist painting canvas', 'art gallery exhibition', 'paint brush strokes'],
      over: {
        about: { title: 'Arte com intenção', text: '{name} reúne obras originais, exposições e encomendas. Cada peça nasce de um processo próprio e pode ir para a sua parede{em_city}.', hl: ['Obras originais', 'Obras assinadas', 'Envio com cuidado'] },
        services: { title: 'Obras e serviços', sub: 'Arte para viver junto.', items: [['palette', 'Obras originais', 'Pinturas e técnicas mistas.'], ['image', 'Gravuras', 'Tiragens numeradas.'], ['edit', 'Encomendas', 'Obras sob medida.'], ['eye', 'Exposições', 'Agenda de mostras.'], ['book', 'Aulas & oficinas', 'Para iniciantes e artistas.'], ['truck', 'Envio', 'Embalagem segura.']] },
        story: [['O ateliê.', 'Onde tudo começa.', 'artist studio canvas'], ['O processo.', 'Camada por camada.', 'paint brush strokes'], ['A obra.', 'Para viver com você.', 'painting on living room wall']],
        cta: { title: 'Conheça as obras.', text: 'Fale com a gente sobre peças e encomendas.', button: 'Falar com o ateliê' },
        marquee: ['Arte', 'Cor', 'Processo', 'Obra'],
      },
    },
    'Podcast': {
      q: 'podcast studio microphone', vq: ['podcast studio microphone', 'podcast recording', 'headphones microphone'],
      scrub: { q: 'slow camera move around a podcast studio, microphones, headphones and soft neon light, hosts talking', caps: [['O microfone.', 'Tudo começa numa conversa.'], ['O papo.', 'Sem roteiro engessado.'], ['O episódio.', 'No seu fone.']] },
      over: {
        hero: { titles: ['Conversas que valem o play.', 'Aperte o play.', 'Um papo por semana.'], subs: ['Episódios novos toda semana, com convidados e histórias.', 'Ouça no seu app favorito ou assista no YouTube.'], cta1: 'Ouvir agora', cta2: 'Ver episódios' },
        about: { title: 'Por trás do microfone', text: '{name} é um podcast de conversas sinceras, com convidados e histórias que fazem pensar.', hl: ['Episódios semanais', 'Convidados especiais', 'Em áudio e vídeo'] },
        services: { title: 'Ouça e participe', sub: 'Onde você estiver.', items: [['headphones', 'Episódios', 'Toda semana.'], ['play', 'Vídeo', 'Assista no YouTube.'], ['mic', 'Seja convidado', 'Mande sua história.'], ['briefcase', 'Patrocínio', 'Anuncie no podcast.'], ['users', 'Comunidade', 'Converse com outros ouvintes.'], ['bell', 'Novidades', 'Avisos de episódios.']] },
        story: [['O microfone.', 'Tudo começa numa conversa.', 'podcast studio microphone'], ['O papo.', 'Sem roteiro engessado.', 'podcast recording'], ['O episódio.', 'No seu fone.', 'person listening headphones']],
        catalog: { title: 'Últimos episódios', sub: 'Ouça agora.', items: [['Episódio 1', 'Como tudo começou.', '45 min'], ['Episódio 2', 'Convidado especial.', '52 min'], ['Episódio 3', 'Perguntas dos ouvintes.', '38 min'], ['Episódio 4', 'Bastidores.', '41 min']] },
        cta: { title: 'Aperte o play.', text: 'Novo episódio toda semana.', button: 'Ouvir agora' },
        marquee: ['Conversa', 'Play', 'Histórias', 'Microfone'],
      },
    },
    'Escape room & lazer': {
      q: 'escape room friends game', vq: ['escape room friends', 'puzzle game room', 'friends having fun'],
      over: {
        about: { title: 'Diversão em grupo', text: 'O {name} tem salas temáticas e desafios para jogar com amigos, família ou equipe de trabalho{em_city}.', hl: ['Salas temáticas', 'Para grupos', 'Eventos e aniversários'] },
        services: { title: 'Experiências', sub: 'Escolha o seu desafio.', items: [['key', 'Escape room', 'Resolva os enigmas antes do tempo acabar.'], ['users', 'Grupos & empresas', 'Integração de equipes.'], ['cake', 'Aniversários', 'Pacotes para festas.'], ['star', 'Salas temáticas', 'Mistério, terror e aventura.'], ['calendar', 'Reservas', 'Agende o seu horário.'], ['gift', 'Vale-presente', 'Para presentear.']] },
        story: [['A porta fecha.', 'O tempo começa.', 'escape room door'], ['As pistas.', 'Trabalho em equipe.', 'puzzle game room'], ['A saída.', 'Vitória do grupo.', 'friends celebrating']],
        cta: { title: 'Topa o desafio?', text: 'Reserve sua sala.', button: 'Reservar sala' },
        marquee: ['Desafio', 'Equipe', 'Enigma', 'Diversão'],
      },
    },
    'Artes marciais': {
      q: 'martial arts training', vq: ['martial arts training', 'jiu jitsu class', 'boxing training'],
      scrub: { q: 'slow motion martial arts training in a dojo: a kick, a throw, students bowing, dramatic light', caps: [['O tatame.', 'Respeito em primeiro lugar.'], ['O treino.', 'Técnica e disciplina.'], ['A faixa.', 'Cada conquista conta.']] },
      over: {
        about: { title: 'Disciplina e respeito', text: 'Na {name}, você aprende técnica, disciplina e confiança com professores graduados e turmas para todas as idades{em_city}.', hl: ['Turmas por idade', 'Professores graduados', 'Aula experimental'] },
        services: { title: 'Modalidades', sub: 'Escolha a sua.', items: [['shield', 'Jiu-jitsu', 'Técnica e defesa pessoal.'], ['activity', 'Muay thai', 'Condicionamento e golpes.'], ['target', 'Boxe', 'Velocidade e precisão.'], ['star', 'Karatê & judô', 'Tradição e disciplina.'], ['smile', 'Kids', 'Para crianças a partir de 4 anos.'], ['users', 'Defesa pessoal', 'Para o dia a dia.']] },
        story: [['O tatame.', 'Respeito em primeiro lugar.', 'martial arts dojo'], ['O treino.', 'Técnica e disciplina.', 'martial arts training'], ['A faixa.', 'Cada conquista conta.', 'martial arts belt ceremony']],
        selector: { title: 'Escolha sua modalidade', sub: 'Conheça cada treino.', unit: 'Modalidade', options: [['Chão', 'Jiu-jitsu', 'Técnica, alavancas e defesa pessoal.', 'jiu jitsu class'], ['Em pé', 'Muay thai', 'Socos, chutes e condicionamento.', 'muay thai training'], ['Kids', 'Turma kids', 'Disciplina e confiança para crianças.', 'kids martial arts class']] },
        cta: { title: 'Faça uma aula experimental.', text: 'Venha conhecer o tatame.', button: 'Agendar aula' },
        marquee: ['Tatame', 'Disciplina', 'Respeito', 'Técnica'],
      },
    },
    'Chalés & glamping': {
      q: 'glamping cabin nature', vq: ['glamping tent nature', 'wooden cabin forest', 'campfire night stars'],
      scrub: { q: 'slow camera move through a forest at golden hour arriving at a cozy wooden cabin with warm lights and a hot tub', caps: [['A trilha.', 'A cidade fica para trás.'], ['O chalé.', 'Madeira, lareira e silêncio.'], ['A noite.', 'Céu estrelado.']] },
      over: {
        about: { title: 'Natureza com conforto', text: '{name} é um refúgio no meio da natureza. Chalés aconchegantes, silêncio e paisagem para desligar{em_city}.', hl: ['Chalés privativos', 'Café da manhã', 'Pet friendly'] },
        services: { title: 'Comodidades', sub: 'Para desligar de verdade.', items: [['home', 'Chalés privativos', 'Cama confortável e varanda.'], ['flame', 'Lareira & fogueira', 'Noites aconchegantes.'], ['waves', 'Hidromassagem', 'Em chalés selecionados.'], ['coffee', 'Café da manhã', 'Servido no chalé.'], ['mountain', 'Trilhas', 'Paisagens ao redor.'], ['paw', 'Pet friendly', 'Seu pet também é bem-vindo.']] },
        story: [['A chegada.', 'A cidade fica para trás.', 'forest road golden hour'], ['O chalé.', 'Madeira, lareira e silêncio.', 'wooden cabin forest'], ['A noite.', 'Céu estrelado.', 'campfire night stars']],
        catalog: { title: 'Tarifas de referência', sub: 'Valores por noite.', items: [['Chalé casal', 'Até 2 pessoas.', 'R$ 480'], ['Chalé com hidro', 'Até 2 pessoas.', 'R$ 620'], ['Domo glamping', 'Até 2 pessoas.', 'R$ 540'], ['Chalé família', 'Até 5 pessoas.', 'R$ 790']] },
        selector: { title: 'Escolha sua hospedagem', sub: 'Use os botões para conhecer cada uma.', unit: 'Hospedagem', options: [['Casal', 'Chalé casal', 'Cama king, lareira e varanda.', 'wooden cabin interior'], ['Hidro', 'Chalé com hidro', 'Hidromassagem com vista.', 'cabin hot tub view'], ['Domo', 'Domo glamping', 'Teto transparente para ver as estrelas.', 'glamping dome night'], ['Família', 'Chalé família', 'Dois quartos e cozinha.', 'family cabin forest']] },
        marquee: ['Natureza', 'Silêncio', 'Lareira', 'Estrelas'],
      },
    },
    'Passeios & aventura': {
      q: 'adventure tour hiking', vq: ['hiking adventure group', 'waterfall trail', 'kayak river adventure'],
      over: {
        about: { title: 'Aventura com segurança', text: '{name} leva você a trilhas, cachoeiras e passeios com guias que conhecem cada caminho e equipamentos de segurança{em_city}.', hl: ['Guias locais', 'Equipamentos de segurança', 'Grupos pequenos'] },
        services: { title: 'Passeios', sub: 'Escolha a sua aventura.', items: [['mountain', 'Trilhas', 'Do leve ao desafiador.'], ['droplet', 'Cachoeiras', 'Banho e paisagem.'], ['waves', 'Rafting & caiaque', 'Aventura na água.'], ['compass', 'Rapel & tirolesa', 'Para quem gosta de altura.'], ['users', 'Grupos & excursões', 'Passeios sob medida.'], ['camera', 'Fotos do passeio', 'Lembrança garantida.']] },
        selector: { title: 'Escolha seu passeio', sub: 'Do leve ao radical.', unit: 'Passeio', options: [['Leve', 'Trilha da cachoeira', 'Caminhada fácil até a queda d’água.', 'waterfall trail'], ['Água', 'Rafting', 'Corredeiras com instrutor.', 'rafting river'], ['Altura', 'Rapel', 'Descida com equipamento completo.', 'rappelling cliff'], ['Desafio', 'Travessia', 'Dia inteiro de trilha.', 'hiking mountain ridge']] },
        cta: { title: 'Bora para a aventura?', text: 'Reserve sua vaga.', button: 'Reservar passeio' },
      },
    },
    'Igreja': {
      q: 'church community worship', vq: ['church worship', 'community people together', 'church interior light'],
      over: {
        about: { title: 'Um lugar para pertencer', text: 'A {name} é uma comunidade de fé que acolhe pessoas e famílias. Venha nos visitar{em_city}.', hl: ['Acolhimento', 'Para toda a família', 'Grupos durante a semana'] },
        services: { title: 'Participe', sub: 'Venha participar.', items: [['heart', 'Cultos', 'Confira os horários das celebrações.'], ['users', 'Grupos & células', 'Encontros durante a semana.'], ['smile', 'Kids & jovens', 'Atividades para cada idade.'], ['music', 'Louvor', 'Música e adoração.'], ['gift', 'Ação social', 'Doações e voluntariado.'], ['calendar', 'Eventos', 'Encontros e conferências.']] },
        cta: { title: 'Venha nos visitar.', text: 'Você é bem-vindo(a).', button: 'Ver horários' },
        story: [['O encontro.', 'Portas abertas para quem chega.', 'church community gathering'], ['A palavra.', 'Mensagens para o dia a dia.', 'church worship service'], ['A comunidade.', 'Gente que caminha junto.', 'people together community']],
      },
      scrub: { q: 'a slow continuous camera move through a warm church hall filling with people', caps: [['O encontro.', 'Portas abertas para quem chega.'], ['A palavra.', 'Mensagens para o dia a dia.'], ['A comunidade.', 'Gente que caminha junto.']] },
    },
    'ONG / projeto social': {
      over: {
        story: [['A causa.', 'Tudo começa com uma necessidade real.', 'volunteers helping community'], ['A ação.', 'Voluntários e parceiros em campo.', 'volunteers working together'], ['A mudança.', 'Cada apoio faz diferença.', 'people together community']],
      },
    },
    'Cibersegurança': {
      q: 'cybersecurity network', vq: ['cybersecurity hacker screen', 'data center servers', 'network security lock'],
      over: {
        about: { title: 'Segurança para o seu negócio', text: 'A {name} protege empresas contra ataques e vazamentos com diagnóstico, monitoramento e resposta rápida.', hl: ['Diagnóstico de riscos', 'Monitoramento', 'Resposta a incidentes'] },
        services: { title: 'Serviços', sub: 'Proteção de ponta a ponta.', items: [['shield', 'Diagnóstico', 'Testes e análise de vulnerabilidades.'], ['eye', 'Monitoramento', 'Alertas contra ataques.'], ['lock', 'Proteção de dados', 'LGPD e controle de acessos.'], ['zap', 'Resposta a incidentes', 'Ação rápida quando algo acontece.'], ['users', 'Treinamento', 'Equipe preparada contra golpes.'], ['database', 'Backup', 'Cópias seguras e recuperação.']] },
        marquee: ['Proteção', 'Dados', 'Segurança', 'Confiança'],
      },
    },
    'Vinícola': {
      q: 'vineyard winery wine', vq: ['vineyard aerial', 'wine pouring glass', 'wine barrels cellar'],
      over: {
        about: { title: 'Do vinhedo à taça', text: 'A {name} cultiva as uvas, produz e envelhece os vinhos no próprio terroir. Venha conhecer{em_city}.', hl: ['Vinhos próprios', 'Visitas guiadas', 'Degustações'] },
        services: { title: 'O que oferecemos', sub: 'Do vinhedo à taça.', items: [['wine', 'Vinhos', 'Tintos, brancos e espumantes.'], ['users', 'Visitas guiadas', 'Vinhedo e cantina.'], ['star', 'Degustações', 'Harmonizações com o enólogo.'], ['utensils', 'Restaurante', 'Gastronomia com vista.'], ['gift', 'Kits & presentes', 'Caixas especiais.'], ['truck', 'Envio', 'Receba em casa.']] },
        marquee: ['Uva', 'Terroir', 'Vinho', 'Taça'],
      },
    },
    'Café especial': {
      q: 'coffee farm beans', vq: ['coffee farm harvest', 'coffee beans roasting', 'coffee cup pouring'],
      over: {
        about: { title: 'Do pé à xícara', text: 'A {name} cultiva, colhe e torra cafés especiais com cuidado em cada etapa{em_city}.', hl: ['Produção própria', 'Torra artesanal', 'Rastreabilidade'] },
        services: { title: 'Nossos cafés', sub: 'Do pé à xícara.', items: [['coffee', 'Cafés especiais', 'Grãos e moídos.'], ['flame', 'Torra artesanal', 'Torra no ponto de cada lote.'], ['users', 'Visitas à fazenda', 'Conheça a produção.'], ['gift', 'Assinatura', 'Café novo todo mês.'], ['building', 'Para empresas', 'Cafeterias e escritórios.'], ['truck', 'Envio', 'Consulte o envio para a sua cidade.']] },
        marquee: ['Grão', 'Torra', 'Aroma', 'Xícara'],
      },
    },
  };
  Object.keys(OWN).forEach((label) => {
    const n = N.find((x) => x.label === label);
    if (!n) return;
    const o = OWN[label];
    ['q', 'vq', 'scrub', 'seqp', 'images'].forEach((k) => o[k] && (n[k] = o[k]));
    if (o.over) n.over = merge(n.over || {}, o.over);
  });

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
    // vídeo, legendas do vídeo e prompts próprios do nicho (senão, os do tipo de negócio)
    ['vq', 'scrub', 'seqp'].forEach((k) => det.niche && det.niche[k] && (pack[k] = det.niche[k]));
    pack.archetype = det.archetype;
    pack.archetypeLabel = base.label;
    // sem seletor próprio (nicho ou tipo): as opções são os serviços DESTE negócio, não "planos" genéricos
    if (!((det.niche && det.niche.over && det.niche.over.selector) || base.selector) && pack.services && (pack.services.items || []).length >= 3)
      pack.selector = { title: 'O que você procura?', sub: 'Toque nas setas para ver cada opção.', unit: 'Opção', options: pack.services.items.slice(0, 4).map((it, i) => [String(i + 1).padStart(2, '0'), it[1], it[2], '{q}']) };
    // site em inglês ou espanhol: textos prontos traduzidos (mesmas fotos, estilo e seções do nicho)
    const L = F.i18n ? F.i18n.code(lang) : 'pt-BR';
    if (L !== 'pt-BR' && F.i18n.GENERIC && F.i18n.GENERIC[L]) {
      const tr = merge(A.generic, F.i18n.GENERIC[L]);
      ['images', 'style', 'q', 'archetype', 'archetypeLabel', 'extras', 'kw', 'label', 'vq', 'scrub', 'seqp'].forEach((k) => pack[k] !== undefined && (tr[k] = pack[k]));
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
