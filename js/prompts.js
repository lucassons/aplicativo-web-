/* Forja — Gerador de prompts (tudo em português), no nível dos sites das referências.
   Monta pedidos completos para a sua IA de vídeo ou de imagem: cena do nicho, movimento de câmera,
   luz, estilo, composição com espaço para o texto do site, qualidade de cinema e o que evitar. */
(function () {
  'use strict';
  const F = (window.F = window.F || {});
  const u = F.u;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = u.esc;
  const I = (n) => F.icon(n, 'class="ic"');

  // cenas de cada tipo de negócio: [o que aparece] — sem dizer o movimento de câmera (ele é escolhido à parte)
  const CENAS = {
    construction: { assunto: 'construtora e obras de casas modernas', cam: 'timelapse', scroll: 'uma casa moderna sendo construída: começa no terreno vazio, surgem a fundação, a estrutura de concreto e as paredes, e termina na casa pronta com as luzes acesas', fotos: ['terreno vazio e limpo, pronto para a obra', 'o mesmo terreno com a estrutura de concreto e os andaimes da casa em construção', 'a mesma vista com a casa moderna pronta, luzes acesas ao entardecer'], cinema: ['engenheiro analisando a planta da obra, close nas mãos e no capacete', 'operários levantando a estrutura, poeira dourada e raios de sol', 'a casa pronta ao entardecer, vista de longe'], capa: 'casa moderna recém-construída ao entardecer, arquitetura limpa, luzes quentes nas janelas', produto: 'acabamento ou material de construção de alto padrão' },
    realestate: { assunto: 'imóveis de alto padrão', cam: 'drone', scroll: 'a fachada de vidro de uma torre residencial de luxo, subindo andar por andar até chegar à sala da cobertura com vista da cidade', fotos: ['a torre de luxo vista de longe ao pôr do sol', 'mais perto, a fachada com varandas de vidro', 'dentro da cobertura, sala ampla com vista da cidade'], cinema: ['fachada de vidro refletindo o céu ao entardecer', 'sala de estar ampla com luz natural entrando', 'varanda com vista panorâmica da cidade à noite'], capa: 'sala de estar de alto padrão com janelas do chão ao teto e vista da cidade', produto: 'detalhe de acabamento de um apartamento de luxo' },
    hospitality: { assunto: 'hotel boutique e hospedagem de luxo', cam: 'porta', scroll: 'um corredor elegante de hotel com luz quente; a porta da suíte se abre e revela o quarto, até a janela com vista para o mar ao pôr do sol', fotos: ['porta de madeira fechada de uma suíte de hotel de luxo num corredor de luz quente', 'a mesma porta entreaberta mostrando a suíte iluminada', 'dentro da suíte, de frente para a vista panorâmica do mar ao pôr do sol'], cinema: ['cortina leve balançando com a brisa dentro da suíte', 'piscina de borda infinita ao entardecer', 'café da manhã sendo servido na varanda com vista'], capa: 'suíte de hotel boutique com cama impecável e vista para o mar', produto: 'detalhe de enxoval e amenities de hotel de luxo' },
    travel: { assunto: 'turismo e viagens', cam: 'drone', scroll: 'montanhas e um lago cristalino na hora dourada, avançando até um mirante de tirar o fôlego', fotos: ['estrada sinuosa entre montanhas ao amanhecer', 'a mesma paisagem mais perto, o lago aparece', 'o mirante com vista para o lago e as montanhas'], cinema: ['estrada sinuosa entre montanhas vista de cima', 'pessoa de costas no mirante olhando a paisagem', 'barco atravessando águas cristalinas'], capa: 'paisagem de tirar o fôlego com montanhas, lago e céu dourado', produto: 'mala e acessórios de viagem' },
    fitness: { assunto: 'academia e treino', cam: 'orbita', scroll: 'atleta levantando uma barra pesada numa academia escura, pó de magnésio flutuando no ar, músculos e suor em detalhe', fotos: ['academia escura, atleta passando magnésio nas mãos', 'o mesmo atleta levantando a barra pesada, pó de magnésio no ar', 'o atleta em pé, forte, depois do levantamento, luz de recorte dramática'], cinema: ['close no suor e na respiração do atleta', 'corda naval batendo no chão, gotas e poeira em câmera lenta', 'pessoas treinando juntas com energia na academia'], capa: 'atleta treinando numa academia moderna e escura com luz dramática', produto: 'suplemento ou acessório de treino' },
    wellness: { assunto: 'yoga, pilates e bem-estar', cam: 'avancar', scroll: 'mulher fazendo uma sequência lenta e fluida de yoga ao amanhecer num estúdio calmo de madeira clara', fotos: ['estúdio de yoga vazio ao amanhecer', 'aluna começando a sequência no tapete', 'aluna em postura de equilíbrio, serena, luz suave'], cinema: ['respiração calma de perto, luz da manhã', 'movimento lento e fluido de yoga', 'mãos em posição de meditação'], capa: 'estúdio de bem-estar calmo, luz natural e plantas', produto: 'tapete de yoga e acessórios' },
    beauty: { assunto: 'salão de beleza e estética', cam: 'parada', scroll: 'close de cabelos em movimento e pele iluminada, luz suave de estúdio, transformação do antes para o depois', fotos: ['cliente sentada na cadeira do salão, visual natural', 'a profissional finalizando o cabelo da mesma cliente', 'o visual final glamouroso, luz suave de estúdio'], cinema: ['secador movimentando o cabelo em câmera lenta', 'pincel de maquiagem aplicando iluminador na pele', 'cliente sorrindo diante do espelho'], capa: 'salão de beleza sofisticado com luz suave e espelhos', produto: 'produto de cuidado com cabelo ou pele' },
    barber: { assunto: 'barbearia', cam: 'parada', scroll: 'o barbeiro fazendo o degradê e a barba na navalha, fios caindo, espuma, luz quente e sombria', fotos: ['cliente na cadeira de barbeiro antiga, cabelo bagunçado', 'o barbeiro fazendo o degradê com a máquina', 'o corte finalizado, preciso, luz quente e sombria'], cinema: ['navalha deslizando na barba com espuma', 'máquina fazendo o degradê, fios caindo', 'cliente se olhando no espelho, satisfeito'], capa: 'barbearia clássica com cadeiras de couro e luz quente', produto: 'pomada, óleo de barba ou navalha' },
    health: { assunto: 'clínica e saúde', cam: 'avancar', scroll: 'clínica moderna e calma, do corredor iluminado até o consultório onde o médico conversa com o paciente', fotos: ['recepção moderna e calma da clínica', 'o médico conversando com o paciente no consultório', 'o paciente sorrindo na saída, aliviado'], cinema: ['médico ouvindo o paciente com atenção', 'close em equipamento médico moderno', 'paciente saindo feliz da clínica'], capa: 'consultório moderno, claro e acolhedor', produto: 'equipamento ou produto de saúde' },
    food: { assunto: 'restaurante e gastronomia', cam: 'parada', scroll: 'um chef preparando e montando um prato sofisticado, dos ingredientes crus até o prato final, visto de cima', fotos: ['ingredientes frescos sobre uma mesa de madeira escura', 'o chef cozinhando os mesmos ingredientes com chamas', 'o prato final sofisticado sobre a mesma mesa'], cinema: ['chef cortando ingredientes frescos com a faca, close', 'chamas subindo da frigideira, óleo brilhando', 'o prato sendo finalizado com pinça, molho escorrendo'], capa: 'mesa posta em restaurante aconchegante, luz quente, prato principal em destaque', produto: 'prato do cardápio fotografado de cima' },
    cafe: { assunto: 'cafeteria e confeitaria', cam: 'parada', scroll: 'grãos de café torrando, o espresso sendo extraído e o leite formando a arte no cappuccino', fotos: ['grãos de café crus sobre o balcão', 'o espresso escorrendo na xícara', 'o cappuccino pronto com arte no leite'], cinema: ['grãos de café caindo em câmera lenta', 'espresso escorrendo na xícara', 'arte com leite sendo desenhada no cappuccino'], capa: 'cafeteria aconchegante com luz da manhã e doces na vitrine', produto: 'bolo, doce ou café em close' },
    bar: { assunto: 'bar e coquetelaria', cam: 'parada', scroll: 'um drink sendo batido na coqueteleira, servido sobre o gelo e finalizado num bar escuro e elegante', fotos: ['balcão do bar com garrafas e luz baixa', 'o bartender servindo o drink sobre o gelo', 'o drink finalizado com casca de laranja, brilho e reflexos'], cinema: ['gelo caindo no copo em câmera lenta', 'bartender servindo o drink com precisão', 'brinde entre amigos à noite'], capa: 'bar elegante e escuro com luzes quentes', produto: 'drink autoral em close' },
    tech: { assunto: 'tecnologia e software', cam: 'orbita', scroll: 'partículas de luz se juntando no escuro até formar um aparelho elegante, com detalhes que se acendem em azul', fotos: ['um aparelho elegante flutuando no escuro', 'o mesmo aparelho se abrindo em componentes brilhantes', 'o aparelho montado com luz de recorte azul'], cinema: ['linhas de luz azul em movimento no escuro', 'close de um chip com luz azul pulsando', 'pessoa usando o produto digital no notebook'], capa: 'ambiente tecnológico escuro com luzes azuis', produto: 'aparelho tecnológico em fundo escuro' },
    product: { assunto: 'produto e marca', cam: 'orbita', scroll: 'o produto girando devagar sobre um fundo escuro, depois se separando em partes e se montando de novo', fotos: ['o produto sobre um pedestal escuro', 'o mesmo produto girando, as peças se separando', 'o produto montado sob um foco de luz'], cinema: ['o produto girando sob um feixe de luz', 'detalhe da textura do produto', 'mão pegando o produto'], capa: 'o produto em destaque sobre fundo escuro e elegante', produto: 'o produto principal da marca' },
    fashion: { assunto: 'moda e roupas', cam: 'avancar', scroll: 'editorial de moda: o tecido balançando com o vento enquanto a modelo caminha em direção à câmera', fotos: ['arara com as peças da coleção num estúdio claro', 'a modelo vestindo a peça, de pé', 'a modelo caminhando, o tecido em movimento'], cinema: ['tecido leve balançando em câmera lenta', 'modelo caminhando em direção à câmera', 'detalhe de costura e acessórios'], capa: 'editorial de moda com modelo e luz natural', produto: 'peça de roupa da coleção' },
    retail: { assunto: 'loja', cam: 'avancar', scroll: 'a entrada numa loja elegante, passeando pelas araras, prateleiras e vitrines', fotos: ['a vitrine da loja vista de fora', 'o interior da loja com as araras', 'detalhe dos produtos em destaque'], cinema: ['cliente escolhendo peças na arara', 'sacola sendo entregue no caixa', 'vitrine iluminada à noite'], capa: 'interior de loja elegante e bem iluminada', produto: 'produto da loja' },
    creative: { assunto: 'estúdio criativo e portfólio', cam: 'parada', scroll: 'retrato de uma pessoa virando o rosto devagar enquanto o cabelo e a pele se desfazem em milhares de fios de fibra ótica brilhantes, fundo branco gelo', fotos: ['retrato de perfil sobre fundo branco gelo', 'o mesmo retrato começando a se desfazer em fios de luz', 'o retrato transformado em milhares de fibras brilhantes'], cinema: ['tinta colorida se espalhando na água em câmera lenta', 'mãos desenhando num papel grande', 'artista olhando a própria obra'], capa: 'estúdio criativo com luz natural e obras na parede', produto: 'peça de design ou arte' },
    personal: { assunto: 'marca pessoal', cam: 'parada', scroll: 'retrato de uma pessoa virando o rosto devagar para a câmera, luz de janela, olhar confiante', fotos: ['retrato de perfil, luz de janela', 'a mesma pessoa virando o rosto', 'a pessoa olhando para a câmera, sorriso confiante'], cinema: ['pessoa caminhando na cidade', 'trabalhando no notebook num café', 'falando para uma plateia'], capa: 'retrato profissional com luz natural e fundo neutro', produto: 'livro, curso ou produto da pessoa' },
    music: { assunto: 'música e shows', cam: 'avancar', scroll: 'as luzes do palco acendendo enquanto a plateia levanta as mãos', fotos: ['palco escuro antes do show', 'as luzes acendendo, a banda aparece', 'o show lotado, plateia com as mãos para cima'], cinema: ['mãos tocando guitarra de perto', 'luzes do palco piscando no ritmo', 'plateia cantando junto'], capa: 'palco iluminado com plateia', produto: 'disco, ingresso ou camiseta da banda' },
    events: { assunto: 'eventos e casamentos', cam: 'avancar', scroll: 'um salão de festa se iluminando ao entardecer, passando entre as mesas decoradas e as luzes penduradas', fotos: ['o salão vazio ao entardecer', 'o mesmo salão com as mesas decoradas', 'o salão iluminado, cheio de convidados'], cinema: ['detalhe das flores e taças na mesa', 'noivos dançando sob as luzes', 'brinde dos convidados'], capa: 'salão de festa decorado e iluminado ao entardecer', produto: 'decoração ou doce de festa' },
    auto: { assunto: 'carros e estética automotiva', cam: 'orbita', scroll: 'um carro esportivo num estúdio escuro enquanto um feixe de luz percorre toda a lataria', fotos: ['carro coberto por uma capa no estúdio escuro', 'a capa deslizando e revelando o carro', 'o carro totalmente revelado com luz dramática'], cinema: ['detalhe do farol acendendo', 'carro andando numa estrada ao entardecer', 'espuma e água no carro sendo lavado'], capa: 'carro esportivo em estúdio escuro com luz dramática', produto: 'peça ou produto automotivo' },
    pets: { assunto: 'pet shop e veterinária', cam: 'parada', scroll: 'um cachorro feliz correndo em direção à câmera, orelhas balançando, luz dourada', fotos: ['cachorro sujinho chegando ao pet shop', 'o mesmo cachorro tomando banho com espuma', 'o cachorro limpinho e feliz, de laço'], cinema: ['cachorro correndo na grama', 'gato brincando com um brinquedo', 'banho com espuma no pet shop'], capa: 'cachorro feliz no colo do tutor, luz quente', produto: 'ração ou brinquedo para pet' },
    agro: { assunto: 'fazenda e agronegócio', cam: 'drone', scroll: 'plantações ao amanhecer vistas de cima, descendo até as mãos colhendo', fotos: ['o campo ao amanhecer com névoa', 'a plantação crescendo verde', 'a colheita, mãos segurando os grãos'], cinema: ['trator trabalhando no campo ao pôr do sol', 'mãos colhendo frutos', 'gado no pasto com névoa'], capa: 'plantação vista de cima ao amanhecer', produto: 'produto da fazenda em close' },
    energy: { assunto: 'energia solar', cam: 'timelapse', scroll: 'o sol nascendo sobre placas solares no telhado de uma casa moderna', fotos: ['telhado sem placas ao amanhecer', 'técnicos instalando as placas solares no mesmo telhado', 'a mesma casa coberta de placas solares ao pôr do sol'], cinema: ['sol refletindo nas placas solares', 'técnico instalando uma placa', 'casa iluminada à noite com energia limpa'], capa: 'casa moderna com placas solares ao pôr do sol', produto: 'placa solar ou inversor' },
    education: { assunto: 'escola e cursos', cam: 'porta', scroll: 'o corredor de uma escola moderna, a porta da sala se abre e mostra os alunos participando da aula', fotos: ['a sala de aula vazia de manhã', 'a aula começando, professor na frente', 'alunos participando, levantando as mãos'], cinema: ['mãos escrevendo no caderno', 'professor explicando no quadro', 'alunos comemorando juntos'], capa: 'sala de aula moderna e iluminada com alunos', produto: 'material ou apostila do curso' },
    professional: { assunto: 'escritório e serviços profissionais', cam: 'drone', scroll: 'o horizonte da cidade ao entardecer, avançando até o escritório envidraçado onde a equipe trabalha', fotos: ['a cidade vista de longe ao entardecer', 'o prédio de escritórios com as luzes acesas', 'a equipe reunida na sala de reunião'], cinema: ['aperto de mãos numa reunião', 'pessoa analisando gráficos no notebook', 'equipe rindo junta no escritório'], capa: 'escritório moderno com vista da cidade', produto: 'documento ou ferramenta de trabalho' },
    homeservices: { assunto: 'reformas e serviços para casa', cam: 'timelapse', scroll: 'um cômodo sendo reformado, do antes bagunçado até ficar pronto e iluminado', fotos: ['o cômodo antes da reforma', 'o mesmo cômodo durante a reforma', 'o mesmo cômodo pronto e iluminado'], cinema: ['profissional trabalhando com ferramentas', 'parede recebendo a pintura nova', 'família feliz no cômodo novo'], capa: 'cômodo reformado, claro e aconchegante', produto: 'ferramenta ou material' },
    gaming: { assunto: 'games e e-sports', cam: 'avancar', scroll: 'um setup gamer com luzes neon acendendo num quarto escuro, reflexos coloridos', fotos: ['o setup gamer apagado no escuro', 'as luzes neon acendendo', 'o jogador concentrado, tela brilhando'], cinema: ['mãos rápidas no teclado e mouse', 'teclado com luzes RGB', 'equipe comemorando a vitória'], capa: 'setup gamer com luzes neon', produto: 'periférico gamer com luz RGB' },
    community: { assunto: 'projeto social e comunidade', cam: 'avancar', scroll: 'voluntários trabalhando juntos ao ar livre, passando entre eles', fotos: ['o espaço da comunidade antes da ação', 'voluntários trabalhando juntos', 'pessoas sorrindo com o resultado'], cinema: ['mãos se unindo', 'crianças brincando', 'voluntários carregando doações'], capa: 'voluntários sorrindo juntos ao ar livre', produto: 'produto ou camiseta do projeto' },
  };
  const ESTILO = {
    cinematico: 'tons frios de azul noturno, clima sombrio e alto contraste, cores tratadas como num filme',
    luxo: 'luz dourada e quente, clima luxuoso e elegante, tons de champanhe e madeira',
    minimal: 'luz do dia suave, visual limpo e minimalista, tons claros e muito espaço vazio',
    editorial: 'luz natural, visual arquitetônico, estilo de fotografia de revista',
    tech: 'fundo escuro com luz de recorte azul elétrico, visual futurista',
    vibrante: 'cores fortes e saturadas, luz de estúdio marcante, muita energia',
    organico: 'tons terrosos e naturais, luz suave da manhã, clima aconchegante',
    corporativo: 'luz clara e profissional, tons neutros de azul e cinza',
    artistico: 'cores ousadas e artísticas, composição criativa e surpreendente',
  };
  const CAMERA = {
    avancar: 'A câmera avança devagar e sem parar (dolly in), do começo ao fim',
    drone: 'Drone subindo e avançando devagar, movimento estável e contínuo',
    porta: 'A câmera atravessa a porta e entra no ambiente, como se a pessoa estivesse chegando',
    orbita: 'A câmera gira devagar em volta do assunto (órbita de 180°)',
    parada: 'Câmera parada no tripé, só o assunto se move, em câmera lenta',
    timelapse: 'Câmera fixa sempre no mesmo ângulo, em time-lapse, mostrando a transformação do começo ao fim',
  };
  const CAMNOME = { avancar: 'Avançando devagar', drone: 'Drone subindo', porta: 'Atravessando a porta', orbita: 'Girando em volta', parada: 'Parada, câmera lenta', timelapse: 'Time-lapse (o tempo passa)' };
  const LUZ = { dourada: 'hora dourada do pôr do sol', noite: 'noite com as luzes acesas e reflexos', amanhecer: 'amanhecer suave com névoa leve', estudio: 'luz de estúdio controlada sobre fundo escuro', dia: 'dia claro e ensolarado' };
  const LUZNOME = { dourada: 'Pôr do sol', noite: 'Noite', amanhecer: 'Amanhecer', estudio: 'Estúdio', dia: 'Dia claro' };
  const FORMATO = { h: '16:9, horizontal (site no computador)', v: '9:16, vertical (celular)' };
  const QUAL = 'Realista, nível de filme de cinema, 4K, lente de 35 mm, profundidade de campo rasa, granulação de filme sutil, cores tratadas de cinema';
  const NEG = 'sem texto, sem letras, sem logotipos, sem marca d’água, sem cortes de cena, sem tremor de câmera, sem pessoas deformadas, sem mãos estranhas, sem distorções, sem aparência de desenho';
  const TIPOS = [
    ['scroll', 'film', 'Vídeo do scroll', 'Um plano contínuo que anda com a rolagem (como as referências)'],
    ['fotos', 'image', '3 fotos → vídeo', 'Fotos do mesmo ângulo que o Forja transforma em vídeo (grátis)'],
    ['cinema', 'play', 'Vídeos da capa cinema', '3 cenas curtas que passam uma depois da outra'],
    ['paginas', 'layers', 'Fotos das páginas', 'Uma foto para cada página do scroll-telling'],
    ['produto', 'bag', 'Fotos de produtos', 'Para a loja ou o cardápio'],
    ['capa', 'star', 'Foto de capa', 'A imagem principal do site'],
  ];

  const lumOf = (style) => ({ cinematico: 'noite', tech: 'estudio', minimal: 'dia', corporativo: 'dia', organico: 'amanhecer', vibrante: 'estudio' }[style] || 'dourada');
  function cena(site) {
    const a = site.meta.archetype;
    const nome = String(site.meta.nicheLabel || 'negócio').toLowerCase();
    return (
      CENAS[a] || {
        assunto: nome,
        cam: 'avancar',
        scroll: `o ambiente de ${nome}: o espaço, as pessoas trabalhando e o resultado final`,
        fotos: [`o espaço de ${nome} vazio, antes de abrir`, `o mesmo espaço em plena atividade, com pessoas`, `o resultado final do trabalho, no mesmo espaço`],
        cinema: [`detalhe das mãos trabalhando em ${nome}`, `o ambiente de ${nome} em movimento`, `o cliente satisfeito com o resultado`],
        capa: `ambiente acolhedor e profissional de ${nome}`,
        produto: `produto de ${nome}`,
      }
    );
  }
  // estado do gerador (o que a pessoa escolheu)
  const st = { tipo: 'scroll', estilo: '', cam: '', luz: '', fmt: 'h', dur: '8 a 10', assunto: '', extra: '' };
  function reset(site) {
    const c = cena(site);
    st.estilo = site.theme.style in ESTILO ? site.theme.style : 'cinematico';
    st.cam = c.cam;
    st.luz = lumOf(st.estilo);
    st.assunto = `${site.meta.name ? site.meta.name + ' — ' : ''}${c.assunto}${site.meta.city ? ', em ' + site.meta.city : ''}`;
    st.extra = '';
  }
  const comp = (tipo) => (tipo === 'produto' ? 'Produto centralizado, com fundo liso e sombra natural' : 'Composição com espaço livre do lado esquerdo para o texto do site');
  const extra = () => (st.extra.trim() ? ` Detalhes importantes: ${st.extra.trim()}.` : '');

  // monta os prompts (cada um com o "o que evitar")
  function build(site, tipo = st.tipo) {
    const c = cena(site);
    const est = ESTILO[st.estilo] || ESTILO.cinematico;
    const luz = LUZ[st.luz] || LUZ.dourada;
    const fmt = FORMATO[st.fmt] || FORMATO.h;
    const ctx = `Para o site de ${st.assunto}.`;
    const out = [];
    if (tipo === 'scroll')
      out.push({ titulo: 'Vídeo do scroll (um plano só)', onde: 'Cole na sua IA de vídeo (Kling, Hailuo, Pika, Veo, Higgsfield…).', p: `Vídeo cinematográfico de ${st.dur} segundos, em um único plano contínuo, sem nenhum corte: ${c.scroll}. ${CAMERA[st.cam] || CAMERA.avancar}. O movimento é constante do primeiro ao último quadro, sem pausas, porque o site vai tocar o vídeo para frente e para trás conforme a pessoa rola a página. Luz: ${luz}. Estilo: ${est}. ${comp(tipo)}. ${QUAL}. Formato ${fmt}. ${ctx}${extra()}` });
    if (tipo === 'fotos') {
      out.push({ titulo: 'As 3 fotos de uma vez', onde: 'Cole na sua IA de imagem (Gemini, ChatGPT, Bing, Leonardo…). Depois envie as 3 fotos em “Forjar o vídeo com fotos”.', p: `Crie 3 fotos com EXATAMENTE a mesma posição de câmera, a mesma lente e o mesmo enquadramento — só a cena muda, como num time-lapse: (1) ${c.fotos[0]}; (2) ${c.fotos[1]}; (3) ${c.fotos[2]}. Luz: ${luz}. Estilo: ${est}. ${comp(tipo)}. Fotografia realista, 4K, lente de 35 mm, nitidez alta. Formato ${fmt}. ${ctx}${extra()}` });
      c.fotos.forEach((f, i) => out.push({ titulo: `Foto ${i + 1} de 3 (se a IA fizer uma por vez)`, p: `Foto ${i + 1} de uma sequência de 3, sempre com a mesma câmera, a mesma lente e o mesmo enquadramento das outras: ${f}. Luz: ${luz}. Estilo: ${est}. ${comp(tipo)}. Fotografia realista, 4K, lente de 35 mm. Formato ${fmt}. ${ctx}${extra()}` }));
    }
    if (tipo === 'cinema')
      c.cinema.forEach((cn, i) => out.push({ titulo: `Vídeo ${i + 1} de 3`, onde: i === 0 ? 'Gere os 3 e envie em “Enviar vídeos para a capa”. Eles passam um depois do outro.' : '', p: `Vídeo de 5 a 8 segundos para o fundo da capa de um site, em loop suave: ${cn}. Câmera lenta, movimento suave e elegante, cena ${i === 0 ? 'de abertura' : i === 1 ? 'do meio' : 'final'} de um mini-filme de 3 cenas com a mesma luz e as mesmas cores. Luz: ${luz}. Estilo: ${est}. Composição com espaço no centro para o nome da marca. ${QUAL}. Formato ${fmt}. ${ctx}${extra()}` }));
    if (tipo === 'paginas') {
      const ps = site.sections.find((s) => s.type === 'pages');
      const pages = ps ? ps.data.pages : [];
      (pages.length ? pages : [{ title: c.capa, text: '' }]).forEach((pg, i) => out.push({ titulo: `Página ${i + 1}: ${pg.title}`, p: `Foto em tela cheia para a página “${pg.title}” do site${pg.text ? ` (${pg.text})` : ''}: uma cena real de ${c.assunto} que mostre exatamente essa ideia. Luz: ${luz}. Estilo: ${est}. ${comp(tipo)}. Fotografia realista, 4K, lente de 35 mm, profundidade de campo rasa. Formato ${fmt}. ${ctx}${extra()}` }));
    }
    if (tipo === 'produto') {
      const shop = site.sections.find((s) => s.type === 'shop' || s.type === 'order' || s.type === 'catalog');
      const items = shop ? shop.data.items || [] : [];
      (items.length ? items.slice(0, 8) : [{ name: c.produto }]).forEach((it) => out.push({ titulo: it.name, p: `Foto de produto para loja online: ${it.name}${it.desc ? ` (${it.desc})` : ''}. ${comp('produto')}, luz de estúdio suave, cores fiéis, nítida e detalhada, formato 4:5. Estilo: ${est}.${extra()}` }));
    }
    if (tipo === 'capa') out.push({ titulo: 'Foto de capa', p: `Fotografia de capa para site: ${c.capa}. Luz: ${luz}. Estilo: ${est}. ${comp(tipo)}. ${QUAL}. Formato ${fmt}. ${ctx}${extra()}` });
    out.forEach((o) => (o.neg = NEG));
    return out;
  }

  // ---------- janela do gerador ----------
  function dialog() {
    let d = $('#dlg-prompt');
    if (d) return d;
    d = document.createElement('dialog');
    d.id = 'dlg-prompt';
    d.className = 'dlg dlg-wide';
    document.body.appendChild(d);
    d.addEventListener('click', onClick);
    d.addEventListener('change', onChange);
    d.addEventListener('input', (e) => {
      if (e.target.id === 'gp-assunto') st.assunto = e.target.value;
      if (e.target.id === 'gp-extra') st.extra = e.target.value;
      if (['gp-assunto', 'gp-extra'].includes(e.target.id)) out();
    });
    return d;
  }
  const seg = (key, map, cur) => `<div class="gp-seg">${Object.entries(map).map(([k, v]) => `<button type="button" data-gp="${key}" data-v="${k}" class="${cur === k ? 'on' : ''}">${esc(v)}</button>`).join('')}</div>`;
  function render() {
    const site = F.editor.site;
    const d = dialog();
    const ESTNOME = Object.fromEntries(Object.keys(ESTILO).map((k) => [k, (F.styles.STYLES[k] || { name: k }).name]));
    const video = ['scroll', 'cinema'].includes(st.tipo);
    d.innerHTML = `<div class="dlg-in">
<header><h2>${I('wand')}Prompts para fotos e vídeos</h2><button class="ib" data-close title="Fechar">${I('x')}</button></header>
<p class="hint">Escolha o que vai criar e o Forja escreve o pedido completo, em português, no nível dos sites das referências: cena, câmera, luz, estilo, espaço para o texto do site e o que a IA deve evitar.</p>
<div class="gp-tipos">${TIPOS.map(([k, ic, n, ds]) => `<button type="button" class="gp-t${st.tipo === k ? ' on' : ''}" data-gp="tipo" data-v="${k}">${I(ic)}<b>${esc(n)}</b><small>${esc(ds)}</small></button>`).join('')}</div>
<section class="gp-opts">
<label class="fld">Sobre o quê (pode mudar)<input id="gp-assunto" class="inp" value="${esc(st.assunto)}"></label>
<div class="fld">Estilo${seg('estilo', ESTNOME, st.estilo)}</div>
${video ? `<div class="fld">Movimento da câmera${seg('cam', CAMNOME, st.cam)}</div>` : ''}
${st.tipo !== 'produto' ? `<div class="fld">Luz${seg('luz', LUZNOME, st.luz)}</div><div class="fld">Formato${seg('fmt', { h: 'Horizontal 16:9 (computador)', v: 'Vertical 9:16 (celular)' }, st.fmt)}</div>` : ''}
${st.tipo === 'scroll' ? `<div class="fld">Duração${seg('dur', { '5 a 6': '5 a 6 s', '8 a 10': '8 a 10 s', '10 a 12': '10 a 12 s' }, st.dur)}</div>` : ''}
<label class="fld">Detalhes extras (opcional)<input id="gp-extra" class="inp" value="${esc(st.extra)}" placeholder="ex.: cores preto e dourado, pessoas sorrindo, fachada de tijolinho"></label>
</section>
<div id="gp-out" class="gp-out"></div>
<div class="gp-use">${st.tipo === 'scroll' ? `<label class="btn-gen">${I('upload')}Já gerei: enviar o vídeo<input type="file" accept="video/*" data-gpup="scroll" class="vh-file"></label>` : st.tipo === 'fotos' ? `<label class="btn-gen">${I('upload')}Já gerei: enviar as fotos<input type="file" accept="image/*" multiple data-gpup="fotos" class="vh-file"></label>` : st.tipo === 'cinema' ? `<label class="btn-gen">${I('upload')}Já gerei: enviar os vídeos<input type="file" accept="video/*" multiple data-gpup="cinema" class="vh-file"></label>` : ''}<p class="hint">Dica: se a sua IA entender melhor inglês, cole o prompt e peça “traduza para o inglês e gere”.</p></div>
</div>`;
    out();
  }
  function out() {
    const box = $('#gp-out');
    if (!box) return;
    const list = build(F.editor.site);
    box.innerHTML = list
      .map((o, i) => `<div class="gp-card"><div class="gp-h"><b>${esc(o.titulo)}</b><button type="button" class="btn-s primary" data-gpcopy="${i}">${I('copy')}Copiar</button></div>${o.onde ? `<small class="gp-onde">${esc(o.onde)}</small>` : ''}<p>${esc(o.p)}</p><details><summary>O que a IA deve evitar (prompt negativo)</summary><p>${esc(o.neg)}</p><button type="button" class="btn-s" data-gpneg="${i}">${I('copy')}Copiar</button></details></div>`)
      .join('');
    box._list = list;
  }
  async function copy(t) {
    try {
      await navigator.clipboard.writeText(t);
      u.toast('Prompt copiado ✓ Cole na sua IA.');
    } catch (e) {
      u.toast('Segure no texto → Selecionar tudo → Copiar.', 'warn', 4500);
    }
  }
  function onClick(e) {
    const d = dialog();
    if (e.target.closest('[data-close]') || e.target === d) return d.close();
    const b = e.target.closest('[data-gp]');
    if (b) {
      st[b.dataset.gp] = b.dataset.v;
      return render();
    }
    const c = e.target.closest('[data-gpcopy]');
    if (c) return copy($('#gp-out')._list[+c.dataset.gpcopy].p);
    const n = e.target.closest('[data-gpneg]');
    if (n) return copy($('#gp-out')._list[+n.dataset.gpneg].neg);
  }
  async function onChange(e) {
    const el = e.target;
    if (!el.dataset.gpup || !el.files) return;
    const ed = F.editor;
    const files = Array.from(el.files);
    el.value = '';
    const hero = ed.site.sections.find((s) => s.type === 'hero');
    dialog().close();
    try {
      if (el.dataset.gpup === 'scroll') {
        ed.change(() => (hero.variant = 'scroll'), '', true);
        const id = await F.media.put(files[0]);
        await ed.seqFor(hero, 'media:' + id);
      } else if (el.dataset.gpup === 'fotos') {
        if (files.length < 2) return u.toast('Envie pelo menos 2 fotos.', 'warn');
        const refs = [];
        for (const f of files.slice(0, 8)) refs.push('media:' + (await F.media.put(await ed.fileToBlob(f, 1600))));
        ed.change(() => (hero.variant = 'scroll'), '', true);
        await ed.seqFromImages(hero, refs);
      } else if (el.dataset.gpup === 'cinema') {
        const refs = [];
        for (const f of files) refs.push('media:' + (await F.media.put(f)));
        ed.change(() => {
          hero.data.videos = (hero.data.videos || []).concat(refs);
          hero.data.video = hero.data.videos[0];
          hero.variant = 'film';
        }, '', true);
        u.toast(`${refs.length} ${refs.length > 1 ? 'vídeos' : 'vídeo'} na capa cinema ✓`);
      }
    } catch (err) {
      u.toast('Não consegui usar: ' + err.message, 'err', 6000);
    }
  }
  function open(tipo) {
    if (!F.editor || !F.editor.site) return;
    reset(F.editor.site);
    if (tipo) st.tipo = tipo;
    render();
    dialog().showModal();
  }

  // prompts em português para os lugares de mídia (aba Mídias e janela de trocar imagem)
  function slot(site, sl) {
    const c = cena(site);
    const est = ESTILO[site.theme.style] || ESTILO.cinematico;
    const luz = LUZ[lumOf(site.theme.style)];
    const s = site.sections.find((x) => x.id === sl.sid) || { type: '' };
    const what = s.type === 'hero' || s.type === 'cta' ? c.capa : s.type === 'scrub' ? c.scroll : s.type === 'about' ? `a equipe e o ambiente de ${c.assunto}` : `${sl.label.replace(/^[^·]*·\s*/, '')} — ${c.assunto}`;
    const v = s.type === 'scrub' ? `Vídeo cinematográfico de 8 a 10 segundos, em um único plano contínuo, sem cortes: ${what}. ${CAMERA[c.cam]}. Movimento constante do primeiro ao último quadro (o site toca o vídeo com o scroll). Luz: ${luz}. Estilo: ${est}. ${QUAL}. Formato 16:9. Evite: ${NEG}.` : `Vídeo cinematográfico de 6 a 8 segundos para fundo de site, em loop suave: ${what}. Câmera lenta e suave. Luz: ${luz}. Estilo: ${est}. ${QUAL}. Formato 16:9. Evite: ${NEG}.`;
    const i = `Fotografia cinematográfica: ${what}. Luz: ${luz}. Estilo: ${est}. Composição com espaço livre para o texto do site. Realista, 4K, lente de 35 mm, profundidade de campo rasa. Formato 16:9. Evite: ${NEG}.`;
    return { v, i };
  }
  function page(site, pg) {
    const c = cena(site);
    const est = ESTILO[site.theme.style] || ESTILO.cinematico;
    const luz = LUZ[lumOf(site.theme.style)];
    return {
      one: `Foto em tela cheia para a página “${pg.title}” do site de ${c.assunto}${pg.text ? ` (${pg.text})` : ''}. Luz: ${luz}. Estilo: ${est}. Composição com espaço livre do lado esquerdo para o texto. Fotografia realista, 4K, lente de 35 mm. Formato 16:9. Evite: ${NEG}.`,
      seq: `Crie 3 fotos da MESMA cena, com a mesma câmera, a mesma lente e o mesmo enquadramento, mostrando uma evolução do começo ao fim (foto 1: começo, foto 2: meio, foto 3: resultado final), para a página “${pg.title}” do site de ${c.assunto}. Luz: ${luz}. Estilo: ${est}. Fotografia realista, 4K. Formato 16:9. Evite: ${NEG}.`,
    };
  }

  F.prompts = { open, build, slot, page, CENAS, scroll: (site) => (reset(site), build(site, 'scroll')[0].p), fotos: (site) => (reset(site), build(site, 'fotos')[0].p) };
})();
