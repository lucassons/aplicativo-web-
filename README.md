# Forja: gerador de sites para qualquer nicho

Forja é um aplicativo web que cria sites completos para **qualquer nicho do mundo**, em quatro níveis: **Básico, Intermediário, Avançado e Personalizado**. Todo site gerado tem o botão **"Editar site"**: dá para mudar textos, imagens, cores, fontes, seções e efeitos.

**Funciona 100% sem IA.** Você cria e edita de três jeitos: por **comando de texto**, **preenchendo os campos** ou **clicando direto no site**. A IA (Claude) é só um extra opcional.

As técnicas visuais foram tiradas dos 9 vídeos de referência (sites premiados mostrados no TikTok) e viraram estilos, seções e efeitos que o gerador combina sozinho.

---


> **Quer editar o Forja sozinho?** Veja o guia [COMO-EDITAR.md](COMO-EDITAR.md): ferramentas grátis, onde fica cada coisa, como testar e como gerar o `forja.html`.

## Baixar o app

- **Arquivo único:** [`dist/forja.html`](dist/forja.html) é o app inteiro em um só arquivo. Baixe e abra com dois cliques no computador, ou pelo Chrome no Android. Para criar e editar não precisa de internet; as fotos e as fontes carregam quando houver conexão.
- **Instalar como aplicativo:** quando o Forja estiver publicado num link (GitHub Pages ou Netlify), o botão **Baixar app** do topo permite instalar no celular ou no computador, com ícone na tela inicial e funcionando offline. No iPhone: Safari → Compartilhar → "Adicionar à Tela de Início".
- **Projeto completo:** baixe ou clone este repositório e abra o `index.html`.

### "Não foi possível acessar seu arquivo" (Android)

Abrindo o forja.html pelos **Downloads** do Android, o Chrome recebe uma permissão temporária (endereço `content://`). Se ele tira a aba da memória em segundo plano, ao voltar aparece "Não foi possível acessar seu arquivo". Isso é do Android, não do Forja. A solução é **instalar o Forja num endereço https** (Baixar app → App de verdade no GitHub): ele abre como app e esse erro some. Enquanto isso o Forja avisa no topo, guarda o rascunho do prompt e a categoria, e mostra **Continuar editando** com o último site aberto.

### Ícone na tela do celular

O Chrome só mostra **Instalar app** quando o Forja está num endereço de internet (https); abrindo o arquivo forja.html ou o link do Claude, não aparece. Em **Baixar app → App de verdade, grátis, no seu GitHub**, escolha o arquivo forja.html: a Forja publica o app em `seu-usuario.github.io/forja-app` com manifesto, ícones e service worker. Abrindo esse endereço no Chrome, aparece **Instalar** (ícone na tela inicial, tela cheia e funciona sem internet). Para atualizar, é só fazer de novo com o forja.html novo. Sem GitHub: **Sem GitHub: baixar o app em .zip (Netlify Drop)** gera o pacote do app; arraste o .zip em `app.netlify.com/drop` e abra o link no Chrome. No app instalado aparece o botão **Instalar** no topo assim que o Chrome libera a instalação.

**Cores:** o Forja e os sites gerados usam fundos neutros (preto, grafite ou off-white). Nada de roxo ou marrom, a não ser que você peça a cor no comando ("cor roxa", "tons de marrom"). Palavras do produto não viram cor: "loja de chocolate" ou "adega de vinho" não deixam o site marrom/vinho.

## Como usar

**Por prompt (sem IA):** na caixa "Criar por prompt", **1.** toque na categoria (**Básico**, **Intermediário**, **Avançado** ou **Personalizado**), **2.** toque em **Gerador de prompt** e depois em **Usar este prompt** (o prompt vai para a caixa), **3.** toque em **Criar site**. Trocar a categoria depois troca o nível no prompt. Também dá para escrever ou colar o seu prompt. Exemplo:

> Site avançado para barbearia Navalha de Ouro em São Paulo, estilo escuro, cor dourada, WhatsApp (11) 99999-8888, com planos e galeria

O app entende o nicho, o nome, a cidade, o nível, o estilo, as cores, o WhatsApp, o telefone, o e-mail, o Instagram, o endereço e as seções ou efeitos que você pediu ("com …" ou "sem …"). Ele também preenche os campos abaixo da caixa, para você corrigir o que quiser.

**Manualmente:** toque em **Montar passo a passo** (fica fechado para a tela começar curta no celular; o Forja lembra se você deixou aberto e abre sozinho quando precisa), digite o nicho, escolha o nível e o estilo, preencha os dados do negócio e clique em **Gerar site**.

No estúdio, clique em **Editar site** para ajustar tudo. Depois use **Exportar → Baixar site (.html)**.

### Comandos de texto no editor (sem IA)

Na aba **Comandos** do editor, escreva o que quer mudar. Dá para juntar vários pedidos numa frase só ("mude a cor para verde e adicione uma seção de planos"):

| Você escreve | O que acontece |
|---|---|
| `mude a cor para verde` · `cor de destaque #ff5500` · `fundo preto` | Cores (aceita nomes e códigos #) |
| `deixe o site claro` · `modo escuro` | Tema claro ou escuro |
| `estilo luxo` · `deixe mais minimalista` | Troca o estilo |
| `adicione uma seção de planos` · `remova a galeria` · `esconda a faixa` | Seções |
| `mova a galeria para o topo` · `coloque a galeria depois dos serviços` | Ordem das seções |
| `título: Bem-vindo` · `subtítulo: …` · `botão: Agendar agora` · `título dos serviços: O que fazemos` | Textos |
| `nome: Navalha de Ouro` · `whatsapp (11) 99999-8888` · `endereço: …` | Dados do negócio |
| `fonte dos títulos Playfair Display` · `títulos em maiúsculas` | Tipografia |
| `botões arredondados` · `cantos retos` | Formas |
| `fotos mais escuras` · `fotos preto e branco` · `troque as imagens` | Fotos |
| `ative o cursor` · `desligue a tela de abertura` · `sem efeitos` | Efeitos |
| `capa dividida` · `nível básico` · `outros textos` · `outra paleta` · `desfazer` | Layout, nível e variações |

---

## Níveis

| Nível | O que vem |
|---|---|
| **Básico** | Página única e rápida: capa, sobre, serviços e contato, com animações suaves e botão de WhatsApp. |
| **Intermediário** | Site completo: galeria, chamada final e cardápio, tarifas, planos ou etapas, conforme o nicho. Parallax e zoom na capa. Depoimentos, perguntas e números aparecem **só quando forem reais** (veja "Nada inventado"). |
| **Avançado** | Site completo, bonito e organizado: seletor interativo ou produto com anéis HUD, galeria 3D curva, faixa de texto gigante, tarifas ou planos e animações elegantes. Sem scroll-telling. |
| **Personalizado** | Nível Awwwards, como nos vídeos de referência: **scroll-telling com vídeo de fundo** (as cenas mudam e dão zoom enquanto você rola), **vídeo controlado pelo scroll** (ele avança e volta conforme a rolagem, como a casa sendo construída ou a cabeça que vira fibras), **manifesto** (o texto acende palavra por palavra), galeria com rolagem lateral, tela de abertura, cursor e textura de filme. Você envia suas imagens e vídeos e ainda pode escolher cada seção, efeito, cor e fonte. |

### Adicionar imagens

- **Na tela de criar:** em **Extras → Suas imagens**, a área **"Adicionar imagens"** recebe uma ou várias fotos. Embaixo de cada uma, escolha onde ela vai: **Plano de fundo (vídeo)**, **Capa do site** ou **Página 1 a 10**.
- **No estúdio:** o botão **"Adicionar imagens"** da barra de atalhos abre a galeria do celular ou do computador e coloca as fotos no plano de fundo.
- **Plano de fundo em vídeo:** as imagens do fundo se movem sozinhas (zoom e deslize lento, como uma câmera) e passam de uma para outra em loop, com partículas por cima, atrás do site inteiro. Em **Mídia → Capa e fundo** dá para trocar para "Conforme rola".

### Páginas e plano de fundo (Mídia → Capa e fundo)

- **Páginas do scroll-telling:** o Personalizado começa com 5 páginas; cada uma ocupa a tela inteira enquanto a pessoa rola. O botão **+ Adicionar página** cria quantas você quiser (ex.: 10 páginas para mostrar os pratos de um restaurante). No comando de texto: "com 10 páginas" ou "adicione 3 páginas".
- **Suas imagens em cada página:** envie quantas imagens quiser direto na página escolhida. Com 2 ou mais imagens na mesma página, o Forja cria um "vídeo" entre elas enquanto a pessoa rola, com fusão, zoom e desfoque (ex.: terreno → obra → casa pronta). Cada imagem pode ir para outra página ou para o fundo pelo seletor "Mover para…".
- **Plano de fundo fixo:** fica atrás do site inteiro, do começo ao fim, com partículas de luz por cima. Com várias imagens, ele passa de uma para outra ao longo da rolagem.
- Cada página traz prompts prontos (1 imagem ou sequência de 3 imagens) para gerar na sua IA.

### Mídias (imagens e vídeos da sua IA)

No editor, a aba **Mídias** lista cada lugar de imagem e vídeo do site com um **prompt pronto** para você gerar na sua IA (Veo, Sora, Kling, Runway, Midjourney…). O prompt combina o nicho com o estilo: numa academia, por exemplo, sai um atleta levantando peso em câmera lenta. Copie os prompts (um por um ou todos de uma vez), gere as mídias e envie cada uma no seu lugar. Os vídeos (MP4, de 5 a 10 segundos) ficam guardados no navegador e vão embutidos no site baixado.

**Não vai enviar?** O app busca para você: com uma chave grátis do **Pixabay** (pixabay.com/api/docs, sai na hora) em **Configurações → Fotos e vídeos**, o nível Personalizado já vem com **vídeos reais** de fundo (capa, cenas, vídeo controlado pelo scroll e chamada final), e na aba Mídias há os botões "Vídeos reais da internet" e "Imagens criadas por IA" (Pollinations, grátis). Dentro do link do claude.ai essas buscas ficam bloqueadas pela segurança do Claude; use o app baixado (`dist/forja.html`) ou o `index.html`.

## Estilos visuais (inspirados nas referências)

| Estilo | Referência | Características |
|---|---|---|
| Cinemático Noturno | Resort de esqui "ALTANA" | Foto em tela cheia, tons frios, menu com letras espaçadas |
| Luxo Quente | Hotéis "Chesney" e "Aurelia" | Serifas elegantes, dourado, zoom cinematográfico ao rolar |
| Minimal Claro | "Empire Metaverse Floor" | Céu lavanda, tipografia gigante atrás do objeto |
| Editorial Concreto | Construtora "Built to last" | Rótulos monoespaçados, seletor de fases da obra |
| Tech Futurista | Fones "Sub Alphatonic Power Core" | Fundo escuro, anéis HUD girando, produto em destaque |
| Pop Vibrante | Latas "CIRO" e "Alche" | Cor de fundo que muda por seção, galeria 3D |
| Galeria de Arte | "Over one million curious people" | Off-white, fibras de luz animadas, cursor |
| Natural Acolhedor | (extra) | Bem-estar, comida, natureza |
| Corporativo Confiável | (extra) | Advocacia, saúde, finanças, B2B |

O modo **Automático** escolhe o estilo ideal para o nicho.

## Qualquer nicho

- **94 nichos prontos** (hotel, resort de esqui, restaurante, pizzaria, barbearia, dentista, academia, imobiliária, torre de luxo, construtora, advocacia, SaaS, marca de bebidas, fones, moda, fotógrafo, casamentos, turismo, oficina, pet shop, igreja, energia solar, games e muitos outros), agrupados em **30 arquétipos** com textos, serviços, depoimentos, perguntas frequentes, preços e cenas próprias.
- **Nicho desconhecido?** O app procura o arquétipo mais próximo pelas palavras (ex.: "haras de cavalos" vira Agro; "loja de bicicletas" vira Automotivo/Comércio) ou usa um modelo genérico que se adapta ao nome do nicho.
- **Com IA (opcional)**, os textos são escritos 100% sob medida para o nicho, a cidade e a descrição do negócio, **em 10 idiomas**.

## Estúdio (o editor)

O editor funciona como os editores profissionais de sites: **ferramentas à esquerda** (no celular, na barra de baixo), **painel** ao lado com o título do que você está mexendo e a **prévia em tempo real** no centro, com moldura de computador, tablet ou celular.

- **Barra de cima**: voltar, nome do site, **Salvo** (salvamento automático), aparelho da prévia (computador, tablet, celular, tela cheia) com o tamanho e o zoom, desfazer/refazer (Ctrl+Z / Ctrl+Shift+Z), **Variar**, **Visualizar/Editar** (abre e fecha o painel), **Exportar** e **Publicar**.
- **Ferramentas** (6 abas; as que têm partes mostram **sub-abas** no alto do painel — no celular as 6 cabem na barra de baixo, sem rolar para o lado):
  - **Seções**: reordenar (arrastando ou com as setas), ocultar, duplicar, excluir, layout, cada campo e **Aparece em: Todos / Só computador / Só celular**.
  - **Visual** → **Cores e fontes** (estilo, paleta, cores uma a uma, fontes, botões, arredondamento, fotos, nível e CSS) · **Animações** (predefinições **Sem animação, Sutil, Equilibrado, Cinematográfico** e cada efeito em grupos) · **Referência** (copiar o clima de um vídeo, print ou link).
  - **Mídia** → **Fotos e vídeos** (cada lugar do site, com prompts) · **Capa e fundo** (scroll-telling, capa em vídeo e fundo animado).
  - **Sistemas**: o que o site já tem (agenda, pedidos, loja, pré-matrícula…), **Adicionar sistema** e **Banco de dados**.
  - **Negócio**: nome, WhatsApp, telefone, e-mail, Instagram, endereço, idioma e link.
  - **Comandos**: pedidos em texto, sem IA (e pedidos livres com a chave da Claude).
  - **+ Adicionar**: seção, página do scroll, imagens, sistema, banco de dados e prompts para fotos e vídeos.
- **Barra de comando** embaixo da prévia: escreva "fundo preto", "adicione uma galeria", "estilo luxo"… e aplica na hora.
- **Clique em qualquer texto** do site para escrever direto nele e **em qualquer imagem** para trocar.

### Animações dos sites: Forja Motion

**Forja Motion** é o motor de animação da própria Forja: código nosso, leve, sem licença, sem depender de nada de fora (funciona offline e com a proteção ligada). Ele faz: animações ao rolar com atraso em sequência (stagger), títulos palavra a palavra (text reveal), **imagens que se revelam** (image reveal), parallax, zoom cinematográfico, seções fixas enquanto rola (pin), vídeo controlado pelo scroll, **rolagem suave com inércia** (estilo Lenis), **transição de cortina entre seções** ao tocar no menu, tela de abertura, números animados, cores por seção, cursor, botões magnéticos, cartões 3D, textura de filme e fibras de luz. Tudo respeita quem pede "reduzir movimento" no aparelho.

### Fotos, vídeos e banco de dados pelo prompt

- **Mandou fotos?** O site usa **só as suas fotos** (nada de banco de imagens), também nas seções que você adicionar depois. Pessoas sem foto (depoimentos, equipe) aparecem com as iniciais.
- **Pediu vídeo?** Escreva "com vídeo de crianças brincando no pátio" e a Forja busca vídeos sobre isso (em português) no Pixabay/Pexels. Precisa da chave grátis em Ajustes e do forja.html no Chrome (no link do Claude a internet fica bloqueada). Com fotos próprias e sem pedir vídeo, a Forja não coloca vídeos de banco.
- **Pediu banco de dados?** "com banco de dados" ou "com planilha": se você já ligou sua planilha (marcando "usar em todos os sites"), o site novo já sai ligado; senão, a janela do banco de dados abre para você ligar.
- **Escola com agendamento**: vira "Agende uma visita" (visita à escola, conversa com a coordenação, entrevista de matrícula), sem preço, de segunda a sexta.

### Prompt detalhado (briefing longo)

Pode colar um briefing inteiro, com títulos e listas (até 30.000 caracteres). A Forja lê e usa **só o que você escreveu**:

- nome (ex.: "instituição de ensino Dom Fernando I"), tipo de negócio, nível e "banco de dados";
- séries/anos, disciplinas, turnos ("não oferece turno noturno"), espaços da estrutura (galeria marcada como "imagem ilustrativa"), páginas institucionais (história, missão… com texto reservado para a escola preencher), tecnologia e esportes;
- professores com **dados de demonstração identificados** (sem rostos nem nomes inventados);
- os **formulários com os campos exatos** que você listar (ex.: nova matrícula, renovação, transferência), cada um com validação e envio para o WhatsApp e para o banco de dados (planilha com coluna Status), mais a seção "Faça parte de …" com um cartão para cada formulário;
- "não inventar": sem números, depoimentos, datas ou documentos inventados.

Funciona para qualquer negócio (escola, restaurante, clínica…): nome ("restaurante italiano Casa di Nonna"), contatos, listas de serviços/tratamentos, equipe com dados de demonstração e formulários com os campos que você listar. O que o briefing não disser vem do modelo do nicho e pode ser editado. Testado com briefings de até ~95 mil caracteres (lê em cerca de 1 segundo).

### Colar a ficha do Google Maps

No **Prompt do site**, dá para colar o texto copiado da ficha do negócio no **Google Maps** (no celular ou no computador). O Forja entende: **nome**, **categoria** (vira o tipo de negócio), **endereço**, **cidade**, **telefone**, **WhatsApp** (celular vira WhatsApp sozinho), **Instagram**, **horário de funcionamento** (a tabela de dias vira "Seg a qui 5h30–22h · Sáb 8h–14h · Dom fechado"), a **nota e o número de avaliações** (viram um número no site: "4,7 ★ nota no Google") e os **comentários entre aspas** (viram os depoimentos, como "Cliente no Google"). O que você escrever junto (ex.: "site avançado, com galeria") também vale. Funciona com fichas em português, inglês e espanhol.

Cada prompt é um negócio novo: os campos (WhatsApp, Instagram, endereço…) e as **fotos** do site anterior **não passam** para o próximo. Com **Sistema** marcado e a caixa do sistema em branco, o Forja coloca o sistema certo para o tipo de negócio (academia/barbearia/clínica → agenda; pizzaria/restaurante → pedidos; obras → orçamento…).

### Divulgar depois de publicar

Depois de **Publicar** (e em "Divulgar o site oficial", ao abrir a janela de novo): botões para **WhatsApp, X (Twitter), Facebook, LinkedIn, Telegram, Threads, Pinterest, Reddit e e-mail** (abrem já com o link e um texto), **"Mais apps"** no celular, um **texto pronto para postar** (Instagram, TikTok, Kwai e Stories não aceitam link direto: copie, cole na legenda e coloque o link na bio), o **QR code** e os caminhos para aparecer no **Google** (Search Console + Perfil da Empresa no Google/Maps) e no **Bing**. Postar sozinho nas redes (sem tocar em nada) precisaria das chaves pagas dessas redes, então o Forja deixa tudo pronto e você toca em "Publicar" em cada uma.

### As 4 partes: Site, Aplicativo, Sistema e Banco de dados

Na tela de criar, em **O que você quer criar?**, marque 1, 2, 3 ou as 4 partes. Cada parte marcada abre a **caixa do prompt dela** logo abaixo (com **Ver exemplo**):

| Parte | O prompt dela decide | Exemplo |
|---|---|---|
| **Site** (caixa principal, a do Gerador de prompt) | as páginas, textos, estilo e nível | "Site avançado para escola Horizonte em Recife…" |
| **Aplicativo** | login (sim/não, só equipe), avisos, atalhos da tela inicial, nome do app | "App para os pais acompanharem a matrícula e receberem avisos. Com login." |
| **Sistema** | quais sistemas, dias, horários, intervalo, vagas por horário, serviços e preços, perguntas dos formulários, taxa de entrega, pagamento | "Agendamento de segunda a sexta das 8h às 17h, a cada 30 min. Serviços: corte (R$ 40), barba." |
| **Banco de dados** | os **cadastros** (tabelas com campos) e o **aviso no e-mail** | "Cadastro de alunos (nome, série, turno, telefone). Avisar no meu e-mail quando chegar matrícula." |

Como as partes se combinam:

- **Sem Site**: sai uma página enxuta (sem as seções de apresentação), que abre direto na **tela inicial com atalhos**. A caixa principal vira "Sobre o negócio" (nome, tipo, cidade, WhatsApp) e pode ficar vazia se isso já estiver nos outros prompts.
- **Sistema desligado**: nada de agenda nem formulários extras, a não ser o que o prompt do app pedir. **Sistema ligado sem prompt**: o Forja escolhe pelo tipo de negócio (como antes). Com prompt: entra só o que foi pedido (e o que o prompt do site pedir).
- **Só Banco de dados**: vira o **painel da equipe** (com login, cadastros e atalho "Área da equipe"), que também instala no celular.
- O prompt do site continua ligando as partes que ele pede ("app", "com login", "com banco de dados", sistemas). A escolha fica lembrada para o próximo.

### App social: conversas, grupos, mural, perfis e notificações (estilo WhatsApp e Facebook)

No prompt do **Aplicativo**, escreva por exemplo "nível WhatsApp e Facebook", "conversas", "grupos", "mural", "curtidas e comentários". O app ganha:

- **Conversas** pessoa a pessoa e **em grupo**, com **foto**, hora e **"visto"** (✓✓ azul), número de **não lidas** na barra de baixo e nos atalhos. As mensagens novas chegam sozinhas (a cada 3 segundos com a conversa aberta).
- **Mural** (como o Facebook): publicar texto e foto, **curtir**, **comentar**, apagar (quem publicou ou a administração), "ver mais".
- **Notificações**: quem curtiu e quem comentou as suas publicações.
- **Perfil**: foto, nome e "sobre você"; a lista de **pessoas** para começar uma conversa (sem mostrar e-mails).
- **Regras** (no prompt, nas perguntas ou em **Dados → Conversas e mural**): quem conversa com quem (todos; cliente só com a equipe; só a equipe), quem cria grupos (administração, equipe, todos ou sem grupos), quem publica no mural.
- Privacidade: ninguém lê conversa dos outros (nem a administração pelo app); só participantes leem um grupo.
- Na **prévia do Forja** aparece com conversas e publicações de exemplo, para ver o visual. De verdade funciona no app publicado com o banco de dados (**código da planilha versão 4**).
- Limite honesto: a planilha do Google aguenta bem **dezenas a algumas centenas de pessoas** usando ao mesmo tempo (escola, empresa, condomínio, comunidade). Para muito mais gente, o próximo passo é trocar o banco de dados por um servidor próprio — o app continua o mesmo. Notificação com o app fechado (no celular) ainda não tem.

### Criar direto, sem descrever nada (modelo pronto por tipo de negócio)

Escreva só o nome e o tipo ("Escola Dom Fernando em Recife") e toque em **Criar**: o Forja cria e mostra, sem perguntas. Se você deixar **em branco** o prompt do **aplicativo**, do **sistema** ou do **banco de dados**, ele escreve sozinho o que esse tipo de negócio costuma ter (usando as mesmas palavras que os prompts entendem). Exemplos:

| Negócio | App sai com | Sistema | Banco de dados |
|---|---|---|---|
| Escola | avisos, matrícula, visita, WhatsApp, ligar, compartilhar | pré-matrícula, visitas, atendimento | alunos, professores, turmas |
| Pizzaria / restaurante | pedido, cardápio, reservar mesa, avisos, WhatsApp | pedidos e reserva de mesas | clientes, produtos |
| Barbearia / salão / clínica | agendar, serviços e preços, avisos, WhatsApp | agendamento de horários | clientes / pacientes |
| Loja | loja, pedido, promoções, WhatsApp | loja e pedidos | clientes, produtos, estoque |
| Construtora / serviços | orçamento, serviços, avisos, WhatsApp, ligar | pedidos de orçamento | clientes, contratos |

São 25 tipos de negócio com modelo próprio; para um nicho que o Forja **não conhece** (ex.: "criação de abelhas") ele usa um modelo genérico (serviços, orçamento, avisos, WhatsApp) e, **se você tiver uma chave de IA colocada**, a IA escreve em até 9 segundos o que o app, o sistema e o banco desse negócio devem fazer. Se você escrever o prompt, vale o que você escreveu. Também some qualquer aviso antigo (ex.: "Site criado!") quando você cria outra coisa.

### Cada criação vale só para o que foi pedido nela

Nada do negócio anterior vai para o próximo. Se você criou o site da escola e depois escreveu **advocacia** no prompt do aplicativo, sai o app de advocacia. Como funciona:
- **Depois de criar, os campos são limpos** (caixa principal, prompts do app/sistema/banco, nome, nicho, cidade, contatos, respostas das perguntas, cor e estilo). As fotos que você enviou só ficam se o próximo for do **mesmo negócio** (mesmo nome).
- **Dois negócios diferentes escritos de uma vez** (ex.: escola na caixa principal e advocacia no prompt do app): vale **o que você escreveu por último**; o outro é limpo e um aviso explica. Funciona para qualquer tipo (boutique, casamento, jogos, advocacia…).
- O nome e o tipo são entendidos também em frases como "app de jogos, estúdio Pixel Games" (nome: Pixel Games, negócio: jogos) e "Pixel Games, jogos com ranking".

### Perguntas do Forja

As perguntas vêm **desligadas** (o Forja cria direto). Para ligar, marque **Perguntar antes de criar**, logo acima do botão Criar. Com elas ligadas, ao tocar em **Criar**, se faltar algo nos prompts, o Forja abre **"O Forja quer saber mais"**. As perguntas servem para **entender melhor o que você quer criar**: o **objetivo principal** (vira o botão e o caminho do cliente: "Agendar agora", "Fazer pedido"…), **para quem é**, **quais serviços ou produtos**, **o que torna o negócio especial** e **o jeito de falar** (escolhe o visual). As respostas entram nos textos (botões, "Sobre", serviços, destaques) e ligam o sistema certo. Outras perguntas: nome, quem usa o app, login, quem conversa com quem, grupos, mural, fotos, avisos, **visual, cor principal, claro/escuro**, qual banco de dados, aviso por e-mail, cadastros, dias e horários da agenda, serviços e perguntas dos formulários. Tudo é opcional ("Pular perguntas"). Com os mesmos prompts, ele não pergunta de novo.

### Vários bancos de dados

O Forja guarda **vários bancos de dados com nome** (ex.: "Banco da escola" e "Banco da loja"). Na tela de criar, com **Banco de dados** marcado, escolha qual usar (ou "+ Novo banco"); no prompt do banco também dá: "usar o Banco da loja". Na janela **Banco de dados**: "Usar neste app", "Padrão" (para os próximos), renomear e "Ligar outro banco de dados". O banco que você já tinha virou "Banco 1".

**Banco reserva:** na janela Banco de dados ("Banco reserva deste app"), nas perguntas do Forja ou no prompt do banco ("usar os dois bancos", "backup"). Se o banco principal não responder, der erro do Google ou chegar no limite, os **pedidos, agendamentos, matrículas e formulários vão para o reserva** — nada se perde (e o WhatsApp continua recebendo). A agenda junta os horários ocupados dos dois. O **login, as conversas, o mural e os cadastros ficam só no principal** (as contas e as conversas não podem ficar divididas). Melhor ainda se o reserva estiver numa **conta Google diferente** (os limites do Google são por conta). Durante uma queda do principal, outra pessoa pode ver livre um horário que já tinha sido marcado no principal: a equipe confere os dois e confirma pelo WhatsApp. Em "Recebidos" (no Forja) aparece também o que foi para o reserva.

**Firebase (terceira reserva, opcional):** na mesma janela há a seção **Firebase — terceira reserva**, com os passos (criar projeto, ligar o Firestore, colar as regras de segurança, copiar o *ID do projeto* e a *Chave de API da Web*), botão **Testar** (lê os horários e grava um registro de teste) e **Ligar neste site**. Se a planilha e o Supabase falharem, os **pedidos, agendamentos, orçamentos e mensagens vão para o Firebase** e os horários marcados lá somem da agenda; cada horário vira uma "vaga" que só pode ser criada uma vez, então dois clientes não levam o mesmo horário nem na queda. Não precisa de código no servidor: o site fala direto com o Firestore e as **regras** que o Forja gera deixam o site só **criar** registros (ler, mudar e apagar só você, no console do Firebase). Também funciona sozinho (sem planilha nem Supabase). Marque "usar também nos próximos sites" para todo site novo já nascer com ele. Limites: o Firebase guarda só pedidos e horários (login, conversas e mural ficam no banco principal) e, por ser aberto para criar, não tem a trava por e-mail/IP da planilha — as regras só aceitam registros no formato certo e com tamanho limitado.

### Cada criação no seu espaço

Site, Aplicativo, Sistema e Banco de dados têm **espaço e visual próprios**: em **Minhas criações** há abas (Todos · Sites · Apps · Sistemas · Bancos) com contagem; cada tipo tem seu cartão (o app aparece como um celular, o sistema e o banco como painéis) e mostra o que tem dentro. A tela de espera diz o que está sendo criado ("Forjando seu app…", "…seu sistema…", "…os 4 juntos…"). Ao abrir, o estúdio já vem do jeito certo: app no formato de celular, sistema na aba dos sistemas, banco de dados na aba do negócio. Aba vazia → "Criar" já vem com a parte marcada.

### Vídeo MP4

Aceita **vídeos .mp4 (e .webm/.mov) até 95 MB** no assistente e no editor, sem mexer no arquivo: vira (1) **vídeo de fundo da capa**, (2) **seção de vídeo com play** (nova seção "Vídeo (MP4 com play)", com capa e texto) ou (3) fundo do site/de uma página. No editor: aba **Mídia → Adicionar vídeo MP4**. Ao publicar, o vídeo vai junto em `media/*.mp4`.

### "Executar comando" também para app e banco de dados

Além do site, o comando de texto entende o app: "adicione chat", "ative grupos", "adicione mural", "ligar notificações", "avise todos no app", "login com e-mail", "estilo do app tipo WhatsApp", "criar cadastro de alunos (nome, turma)"… Quando falta o banco de dados, o Forja avisa e abre a janela para ligar. Em **Ver tudo o que dá para pedir** há exemplos.

### Aplicativo: tela inicial, avisos, sem internet

- **Tela inicial com atalhos** (como um app de verdade): Agendar, Matrículas, Fazer pedido, Avisos, Minha conta, WhatsApp, Como chegar, Ligar, Compartilhar… na ordem que o prompt do app citar. No site completo ela aparece só no celular; dá para editar os atalhos em Seções → "Tela inicial do app".
- **Avisos para todos**: a administração publica (Publicar → "Todo mundo que abre o app") e quem tem o app vê um **número de não lidos** no atalho e na barra de baixo, mesmo sem conta. Se o app não tiver login de clientes, a administração entra pela **Área da equipe** (no rodapé).
- **Sem internet**: aparece uma faixa avisando; o app continua abrindo com o que ficou guardado.
- **Nome do app**: "nome do app: Horizonte Gestão" no prompt muda o nome embaixo do ícone.

### Banco de dados: cadastros e aviso por e-mail

- **Cadastros**: cada cadastro do prompt (Alunos, Clientes, Produtos, Pacientes, Pets…) vira **uma aba na planilha** e aparece na área da equipe do app (**Cadastros**: novo, buscar, editar; apagar só a administração). Escreva os campos entre parênteses ou depois de dois-pontos; "turno (manhã, tarde)" vira lista de opções; sem campos ("cadastro de clientes"), o Forja usa campos prontos. Editar depois: **Dados → Cadastros do banco de dados** (um por linha).
- **Aviso no e-mail**: "avisar no meu e-mail…" manda um e-mail para o **e-mail do administrador** a cada pedido, agendamento ou formulário (no máximo 60 por dia). Liga e desliga em **Negócio**.
- **Só a equipe**: no app, "Quem cria conta: Só a equipe" — quem não é da equipe toca em **Pedir acesso** e espera a administração liberar (Usuários → mudar para Equipe). A administração também pode **Adicionar pessoa da equipe** (a senha é gerada na hora).
- Precisa do **código da planilha versão 3 ou mais nova** (hoje é a 4) (Sistemas → Banco de dados → copiar o código → Apps Script → Implantar → Gerenciar implantações → Editar → Nova versão). Na primeira vez o Google pede autorização também para **enviar e-mail** (é o aviso). O código novo continua funcionando com os sites antigos.

### Login no app (opcional)

Na caixa do **Aplicativo** tem **Login no app: Não | Sim** (o prompt do app também liga: "com login", "sem login", "só para a equipe") (o login liga o banco de dados junto, porque é a planilha que guarda as contas). Com login, o app ganha o botão **Entrar** (no menu, no menu do celular e na barra de baixo) e a **Minha área**:

- **Cliente / responsável**: cria conta com nome, e-mail e senha; vê **as próprias solicitações com o andamento** (recebida, em análise, aguardando documentação, aprovada, recusada…) e os comunicados.
- **Equipe**: vê todas as solicitações do site, filtra, busca e **muda o status** (fica registrado no histórico).
- **Administração** (quem criar a conta com o **e-mail do administrador** informado na janela do banco de dados): tudo da equipe, mais **usuários** (transformar em equipe, gerar senha nova, bloquear) e **comunicados** (para todos ou só para a equipe).

Segurança: senhas guardadas protegidas (com sal e hash, nunca em texto), sessão que expira em 6 horas, permissões checadas na planilha a cada pedido (um cliente nunca vê dados de outro), limite de tentativas de senha e de cadastros. Quem já tem a planilha ligada precisa **copiar o código novo** (Sistemas → Banco de dados → passo 2) e publicar uma **nova versão** no Apps Script; o código novo continua funcionando com os sites antigos.

O que ainda não tem: recuperar senha por e-mail (a administração gera uma senha nova), login com Google e painel com gráficos.

### Aplicativo do site

Todo site publicado (GitHub Pages, Netlify ou .zip) também é um **aplicativo**: tem ícone com a inicial na cor do site, abre em tela cheia, funciona sem internet e mostra "Instale o app" para quem visita no celular (Android: botão Instalar; iPhone: instrução de "Adicionar à Tela de Início"). No rodapé também aparece "Instalar app". Dá para desligar em **Dados → Aplicativo**. Para colocar na Play Store: cole o link publicado no **PWABuilder** (grátis) e envie o pacote com uma conta de desenvolvedor do Google Play.

O que o Forja **não** cria: gráficos, painel administrativo avançado ou código em React. O login, o painel da equipe, os cadastros, as conversas e o mural são feitos pelo Forja dentro do app; os dados ficam na planilha do Google ou no Supabase.

### Detalhes de qualidade

- Cada site sai com **ícone na aba do navegador** (a inicial do nome na cor do site).
- Todos os formulários mostram "Seus dados são usados só para responder você." (português, inglês e espanhol).

## IA: qualquer uma, grátis ou paga (opcional)

O Forja **não é preso a nenhuma IA**. Cole a chave de qualquer uma em **Configurações → Inteligência artificial** (as grátis aparecem logo; as pagas e “Outra IA” ficam em **Mais IAs**) e ele reconhece pelo começo da chave:

| Começa com | IA | Grátis? |
|---|---|---|
| `AIza…` | Gemini (Google) | sim — **aistudio.google.com/apikey** |
| `gsk_…` | Groq | sim — **console.groq.com/keys** |
| `sk-or-…` | OpenRouter (centenas de IAs, várias grátis) | sim — **openrouter.ai/keys** |
| `csk-…` | Cerebras | sim — **cloud.cerebras.ai** |
| (32 letras e números) | Mistral | plano grátis — **console.mistral.ai** |
| `sk-…` / `sk-proj-…` | ChatGPT (OpenAI) | paga |
| `sk-ant-…` | Claude (Anthropic) | paga |
| `sk-` + 32 hex | DeepSeek | paga |
| `xai-…` | Grok (xAI) | paga |
| (outras) | Together e **qualquer IA no padrão OpenAI** ("Outra IA": endereço `…/v1` + chave + modelo — inclui Ollama e LM Studio no seu computador) | — |

- Dá para colocar **várias**: se uma falhar, bater o limite grátis ou ficar sem crédito, o Forja usa a próxima automaticamente. "Qual usar primeiro" escolhe a preferida.
- **Modelo em branco = o Forja escolhe sozinho**: pergunta à IA quais modelos ela tem, escolhe um bom e guarda. Se o modelo sumir ou der limite, ele troca por outro da mesma IA. Os nomes de modelos mudam toda hora, por isso nada fica fixo no código.
- **Testar minhas IAs** mostra, para cada uma, se funciona e com qual modelo.
- Respostas de IAs menores (número escrito como texto, lista como objeto, opção inventada, seção esquecida) são consertadas; o que a IA esquecer continua como estava.
- O pedido livre ("deixe mais luxuoso") não apaga agenda, vídeo e sistemas do site.

Como funciona por dentro (`js/ai.js`): a Claude usa o SDK oficial `@anthropic-ai/sdk` (`vendor/anthropic-sdk.min.js`) com saída estruturada (JSON Schema) e streaming; o Gemini usa o endpoint nativo `streamGenerateContent`; todas as outras usam `/chat/completions` (padrão OpenAI) com `response_format: json_object` (tira sozinho se a IA recusar) e streaming. O pedido leva o formato JSON esperado escrito no texto, então funciona até em IA sem "modo JSON".

**Atenção:** a chamada sai **direto do navegador**. Gemini, Groq, OpenRouter, Mistral, ChatGPT e Claude aceitam isso. Se uma IA não aceitar (bloqueio CORS), o Forja avisa e sugere o OpenRouter, que aceita. **Privacidade:** as chaves ficam só neste aparelho e vão direto para a IA escolhida; não use em aparelho dos outros. Dentro do link do Claude a IA usa a sua própria conta Claude, sem chave.

## Imagens

Em **Configurações → Fotos e vídeos** (a chave do Pixabay fica em cima; a escolha abaixo fica em **De onde vêm as fotos**):

- **Banco curado** (padrão): cerca de 200 fotos profissionais gratuitas do Unsplash, separadas por categoria.
- **Pixabay, Unsplash ou Pexels por palavra-chave**: busca a foto exata do nicho. Precisa de uma chave gratuita do serviço. A chave do Pixabay também busca **vídeos reais**; o Forja baixa cada foto e vídeo do Pixabay e guarda no projeto (o Pixabay não permite usar o link direto deles).
- **Geradas por IA** (Pollinations, grátis, experimental).
- **Sem fotos**: arte em degradê com as cores do site.

Se uma foto não carregar, o site mostra um degradê bonito com as cores do tema, nunca uma imagem quebrada.

## Publicar (botão "Pronto? Publicar")

- **Link de demonstração** (o "domínio falso"): para mandar ao cliente antes de fechar, por exemplo um negócio que você achou no Google Maps. O site sai com uma faixa "Demonstração" (com o seu nome e o botão "Quero este site", que abre o **seu** WhatsApp) e com `noindex`, para não aparecer no Google nem ser confundido com o site oficial.
- **Site oficial** (o "domínio real"): sem faixa, com título, descrição, Open Graph, dados estruturados, `canonical`, `robots.txt` e `sitemap.xml`.
  - **Personalizado** → domínio próprio do cliente (ex.: `navalhadeouro.com.br`). Depois de publicar, o Forja mostra os registros de DNS.
  - **Básico, Intermediário e Avançado** → `nome.seudominio.site`, usando um domínio base `.site` seu (comprado uma vez; um registro CNAME `*` no DNS). Sem domínio base, usa o endereço grátis do serviço.
- **Onde**: **GitHub Pages** (automático, grátis, sem créditos; precisa de um token com permissão `repo`), **Netlify** (automático; o plano grátis tem limite mensal de créditos) ou **.zip** para Netlify Drop, Cloudflare Pages, Hostinger, HostGator, Locaweb ou qualquer hospedagem.
- Depois de publicar: copiar link, mandar pelo WhatsApp e QR code.

Também continuam: **Baixar site (.html)**, **Exportar projeto (.json)** e **Copiar código**.

## Trava de pagamento (Pix): o link real só abre depois que o cliente paga

Na janela **Publicar → Site oficial**, a **trava de pagamento já vem ligada**. Funciona para site, aplicativo, sistema e banco de dados (tudo vira um link).

1. Preencha **valor**, **tipo e número da sua chave Pix** (CPF/CNPJ, celular, e-mail ou chave aleatória), **nome de quem recebe**, **cidade** e **seu WhatsApp**. O Forja guarda a chave para os próximos clientes. **Ver como o cliente vai ver** mostra a tela antes de publicar.
2. Toque em **Publicar com trava de pagamento** e mande o link ao cliente (há um botão **Copiar mensagem para o cliente**).
3. O cliente vê a tela "Seu site está pronto" com o **valor, o QR Code, o Pix copia e cola** e o botão **Já paguei — enviar comprovante** (abre o seu WhatsApp com a mensagem pronta e o código do pedido).
4. Quando o dinheiro cair, abra **Publicar** e toque em **Cliente pagou — liberar o site**. O site de verdade vai para o ar **no mesmo link** e a tela do cliente abre o site sozinha (ela confere a cada 20 segundos e quando ele volta para a página).

**Por que não dá para roubar:** enquanto está travado, **nada do site vai para o ar** — nem textos, fotos, vídeos ou código. Só existe a tela do Pix. Não há o que copiar nem "pular a trava" (não é uma trava por cima do site: o site simplesmente não está lá). O código do Pix é o do Banco Central (CRC, valor, nome, cidade e código do pedido) e foi conferido contra uma biblioteca independente.

**Cuidados:**
- **Encerre a demonstração.** O link de demonstração é público e tem o site inteiro; o cliente poderia copiar dele. Depois de publicar travado, o painel mostra **Encerrar a demonstração**, que troca o conteúdo dela por um aviso "demonstração encerrada" com o seu WhatsApp.
- **Confira no app do seu banco** se o dinheiro caiu antes de liberar (comprovante pode ser falso). O Forja não consegue ver o seu banco; por isso a liberação é um toque seu. Liberar sozinho no instante do pagamento exige uma conta num serviço de cobrança Pix (Mercado Pago, Efí, Asaas…) com aviso automático; dá para ligar depois, é um passo à parte.
- **Atualizar agora** num site travado só refaz a tela do Pix. Para hospedagem manual (.zip): o .zip travado tem só a tela de pagamento e **Cliente pagou — liberar** baixa o site completo para você trocar os arquivos.
- Em **Minhas criações**, o cartão mostra "Travado até pagar · R$ …" ou "Liberado".

## Vídeo no scroll (o "scroll film" das referências)

O efeito dos sites premiados: a pessoa rola e o vídeo anda **quadro a quadro**, liso, para frente e para trás (a casa vai sendo construída, a porta do hotel abre, o produto gira), com os textos aparecendo e sumindo no caminho. No fim, o vídeo **encolhe para um quadro** com uma cópia desfocada atrás.

Como funciona: o Forja transforma o vídeo numa sequência de quadros (WebP) dentro do navegador e o site desenha esses quadros num canvas conforme a rolagem, com suavização. Funciona com:

- o vídeo que você enviar (**Páginas e fundo → Enviar o vídeo do scroll**: um plano contínuo de 6 a 12 s, sem cortes);
- um vídeo contínuo do **Pixabay** (com a chave);
- **as suas fotos**: se **você** mandar 2 a 6 fotos do mesmo ângulo (terreno → obra → casa pronta), elas viram um "time-lapse" quadro a quadro. O editor traz o prompt para criar essas fotos numa IA de imagem grátis;
- **sem vídeo de verdade, o Forja não finge**: a capa fica com uma foto (com zoom suave) e ele avisa como ter o vídeo (chave grátis do Pixabay ou enviar um vídeo). Ele **não** mistura as fotos de exemplo para parecer um vídeo.
- Se não der para transformar o vídeo em quadros (acontece em alguns celulares), o site toca o **próprio vídeo** acompanhando a rolagem.

O editor também mostra o **prompt pronto** para criar o vídeo perfeito na sua IA de vídeo (Kling, Veo, Higgsfield…).

### Referência (vídeo, print ou link)

Na tela **Criar** (vale para o comando de texto e para o modo manual) e na aba **Referência** do estúdio: mande um **vídeo** ou um **print** de um site que você gostou, ou cole um **link**. A Forja analisa no próprio aparelho, sem internet e sem IA: cores principais, fundo claro ou escuro, tons quentes ou frios e se o vídeo tem movimento contínuo (→ capa com vídeo no scroll) ou cortes de cena (→ capa cinema). Você escolhe o que usar: cores, estilo, tipo de capa e, se o vídeo for seu, o próprio vídeo na capa. Links de TikTok, Instagram e sites de outras pessoas não podem ser abertos dentro do app (o navegador bloqueia): o link fica salvo e você pode escolher uma das **referências que a Forja já conhece** (hotel com porta que abre, construtora, neve, restaurante escuro, italiano vinho, pizza no fogo, luxo francês, produto tech, criativo claro, torre).

### Site de escola (matrículas)

Para escola, colégio, creche ou "site para os professores/coordenação", a Forja monta um site para **trazer matrículas**, não para vender: "Matrículas abertas", proposta pedagógica, etapas de ensino (Infantil, Fundamental I e II, Médio, integral), nossa estrutura (salas, biblioteca, laboratório, quadra…), como fazer a matrícula, perguntas sobre documentos e turnos, depoimentos de famílias e o formulário de **pré-matrícula** (aluno, data de nascimento, série/ano, turno, escola de origem e responsável). Os botões "Fazer pré-matrícula" levam direto ao formulário, e a pré-matrícula chega no WhatsApp da secretaria como "Nova pré-matrícula". **Sem preços, sem planos, sem mensalidade** em nenhum nível (só aparecem se você pedir "com planos"). Também funciona com o seu próprio prompt: "Site personalizado para a Escola Municipal Horizonte em Recife" já entende o nome da escola. Para tirar preços de qualquer site: "sem preços" (tira a tabela de preços e os planos).

### Gerador de prompt da Forja

Na tela **Criar**, o botão **Gerador de prompt** monta o pedido completo para a própria Forja: nicho, nome, cidade, nível, capa (automática, vídeo no scroll, cinema ou normal), estilo, cor, seções extras, sistemas, número de páginas, idioma, WhatsApp, Instagram e endereço. Tem **ideias prontas** (academia, construtora, hotel, restaurante, barbearia, loja de roupas, clínica, pet shop) e o botão **"Deixar incrível para este nicho"**, que escolhe o melhor que a Forja sabe fazer. A categoria tocada na tela de criar já vem marcada, e as ideias prontas respeitam essa categoria. Embaixo ele mostra o que a Forja entendeu. **Usar este prompt** coloca o prompt na caixa da tela de criar; **Criar site agora** cria na hora.

### Prompts para fotos e vídeos (em português)

Botão **Prompts p/ fotos e vídeos** no estúdio. Você escolhe o que vai criar — **vídeo do scroll**, **3 fotos que viram vídeo**, **vídeos da capa cinema**, **fotos das páginas**, **fotos de produtos** ou **foto de capa** — e ajusta estilo, movimento da câmera, luz, formato, duração e detalhes. O Forja escreve o pedido completo, no nível das referências: cena do nicho, câmera, luz, estilo, espaço livre para o texto do site, qualidade de cinema e o "prompt negativo" (o que a IA deve evitar). Depois de gerar na sua IA, o botão **"Já gerei: enviar"** coloca o resultado direto no site (o vídeo vira quadros; as fotos viram o vídeo do scroll).

### Personalizado escolhe a referência certa para cada nicho

| Tipo de negócio | Capa | Estilo |
|---|---|---|
| Construtora, imobiliária, reformas, energia, agro | vídeo no scroll (a obra sendo construída) | editorial / luxo |
| Hotel, pousada, turismo | vídeo no scroll (a porta abre para o quarto) | luxo / cinematográfico |
| Academia, esporte | vídeo no scroll (atleta em câmera lenta) | cinematográfico |
| Tecnologia, produto, games | vídeo no scroll (o produto girando) | tech |
| Criativo, marca pessoal | vídeo no scroll | minimalista |
| Restaurante, café, bar, beleza, barbearia, moda, eventos | cinema (vídeos em sequência) | luxo / cinematográfico / editorial |

As legendas do vídeo já vêm prontas para cada nicho (ex.: construtora: "O terreno." → "A estrutura." → "A entrega.").

## Capa cinema (vídeo de fundo como nas referências)

No **Personalizado**, a capa é um "filme": vídeos reais na tela inteira, um depois do outro (troca suave), com o **nome do negócio grande no centro**, uma frase pequena, um botão discreto e a linha de "role". Ao rolar, o vídeo aproxima e o texto some. Os vídeos vêm de:

- **Seus vídeos** (mande 2 a 4 vídeos curtos em **Páginas e fundo → Capa em vídeo**, no assistente ou pelo álbum do chat);
- **Pixabay** (com a chave): 3 vídeos de filmagem real em HD, escolhidos para o nicho (ex.: chef cortando → fogo → prato);
- sem vídeo, as imagens do plano de fundo viram o "filme".

Também pode ser ligada em qualquer nível pelo layout **Cinema (vídeo)** da capa.

## Sistemas (botão "Adicionar sistema")

Funcionam dentro do site publicado, organizados por categoria (com busca), e mandam tudo pronto para o WhatsApp do negócio:

- **Agenda e reservas**: agendamento de horários (serviço → dia → horário livre, com "Salvar na agenda"), reserva de mesa e reserva de estadia (total por noites).
- **Vendas**: **Loja / catálogo com sacola** (fotos, preço e preço antigo, tamanhos, cores, categorias, "Novo" e "Esgotado", filtros e ordenação), pedidos online com carrinho e **calculadora de preço** (por m², por convidado, por unidade).
- **Atendimento**: pedido de orçamento e **atendimento automático** (chat que responde sozinho horário, endereço, preços, entrega e pagamento, e passa para o WhatsApp quando não sabe).
- **Cadastros e formulários**: inscrição/matrícula, lista VIP, pesquisa de satisfação (estrelas), trabalhe conosco e **formulário personalizado** (você escolhe as perguntas).

Também por comando: "adicione agendamento", "coloque reserva de mesa", "adicione pedidos online", "remova o orçamento". Precisa de outro sistema? Peça no chat do Claude.

### Loja que muda toda semana

Na seção **Loja**, o botão **"Chegou novidade? Envie as fotos"** transforma cada foto num produto novo (no começo da loja, com "Novo"). É só pôr nome e preço e tocar em **Atualizar site**: a versão nova vai para o mesmo endereço, num clique (GitHub Pages ou Netlify).

## Proteção

Todo site publicado sai com: cadeado HTTPS (ligado automaticamente no GitHub Pages), política de segurança de conteúdo (CSP: bloqueia códigos de fora), proteção contra ser colocado dentro de outro site, links externos seguros (`noopener noreferrer`), campo-armadilha e limite de envios contra robôs nos formulários, limite de tamanho e de envios por minuto na planilha, senha do banco de dados fora do site e, como opção (ligada por padrão), fotos protegidas contra "salvar imagem". Fotos e vídeos publicados viram arquivos separados, o que deixa o site mais leve.

## Nada inventado: avaliações, perguntas e números só reais

O Forja **não inventa** depoimentos, avaliações, números ("98% de satisfação", "12 anos"), equipe nem perguntas frequentes: isso engana o cliente do seu cliente. Esses blocos só entram com dado **real**:

- **Google Maps** (cole a ficha no Prompt do site): a **nota** e o **total de avaliações** viram os números ("4,7★ nota no Google", "312 avaliações no Google") e os **comentários reais** viram os depoimentos (sem foto de desconhecido; a pessoa aparece com as iniciais).
- **Perguntas frequentes** são montadas só com **fatos** do negócio (endereço, horário, como reservar, contato) e só existem com pelo menos 2 fatos.
- **No editor**: "Adicionar seção → Depoimentos / Perguntas / Números / Equipe" cria a seção **vazia**, com um aviso para você preencher com dados reais do cliente. Seção vazia **não aparece no site publicado**.
- **IA**: o pedido à IA proíbe inventar esses blocos, e o Forja ignora se ela tentar.
- O horário no "Contato" também não é mais inventado: só aparece se vier do Google Maps ou do que você escrever.

Os textos de apresentação, serviços e tarifas de exemplo do nicho continuam sendo **modelos para você editar** (ou reescrever com a IA).

### Fotos de exemplo
Sem fotos do cliente, o Forja usa fotos de um banco gratuito (Unsplash/Pixabay) e **avisa** que são de exemplo. Para dois sites do mesmo nicho não saírem iguais, a capa e o "Sobre" usam também fotos de cenários que combinam (um hotel usa também interiores e imóveis, nunca viagem) e a **foto que apareceu nos últimos sites vai para o fim da fila**: dois hotéis seguidos não saem com as mesmas fotos (a capa nunca repete). **Foto com legenda segue a legenda**: na galeria, "Gastronomia" é sempre foto de prato, "Spa" de bem-estar, "Suítes" de quarto de hotel, "Transfer" de carro; nunca uma foto fora do assunto. Com a chave do Pixabay, a busca pega 30 resultados e sorteia por site. **O melhor é enviar as fotos do cliente** (ferramenta Páginas): aí o site usa só elas.

## Banco de dados (botão "Banco de dados")

**Onde guardar:** a janela tem duas opções, no mesmo lugar: **Planilha do Google** (mais fácil) ou **Supabase** (para crescer). Os sites e apps funcionam igual nos dois; o Forja reconhece pelo link colado.

**Supabase** (passo a passo na própria janela, ~10 minutos): (1) criar um projeto grátis em supabase.com, região São Paulo; (2) colar o **SQL** que o Forja mostra no *SQL Editor* e tocar em *Run* (cria as tabelas `forja_abas` e `forja_cache` e a função `forja_salvar`, tudo fechado ao público); (3) criar a **Edge Function** `forja` com o código que o Forja mostra e **desligar "Verify JWT"**; (4) colar o link `…/functions/v1/forja` e **Testar**. O código da função é o mesmo da planilha (`js/sysui.js` + `js/social-gs.js`) mais uma camada (`js/supa-gs.js`) que guarda as "abas" no Postgres: gravações ao mesmo tempo são protegidas por versão (se duas se cruzarem, a função refaz sozinha), e as sessões de login sobrevivem a reinícios da função. O botão **Testar** avisa o que falta: SQL não rodado, "Verify JWT" ligado, senha de outro código.

Limites honestos do Supabase por enquanto: (a) o **aviso por e-mail** de novo pedido só existe na planilha do Google; (b) cada aba (Mensagens, Registros…) é guardada inteira numa linha — ótimo para milhares de registros por app, mas para um app com centenas de milhares de mensagens o próximo passo é criar tabelas próprias (dá para fazer depois, sem mudar os apps).

**Planilha do Google:** um Apps Script gerado pelo Forja (grátis, sem limite de sites). Guarda agendamentos, reservas, pedidos, orçamentos e mensagens do formulário de contato; bloqueia horários já marcados (inclusive dois clientes tentando o mesmo horário ao mesmo tempo); e mostra os registros dentro do Forja. A senha do painel fica só no Forja e no script, nunca no site publicado.

## Vendas: painel e proposta pronta

Em **Minhas criações** aparece o painel **Vendas**: quanto está *aguardando pagamento*, quantos já foram *pagos e liberados*, quanto você *recebeu neste mês* e quantas *demonstrações* estão no ar, com a lista de cada cliente e o atalho **Liberar** (abre a criação já na janela "Cliente pagou — liberar"). O valor só entra em "recebido" quando você toca em liberar (é assim que o Forja sabe que o dinheiro caiu).

**Criar proposta pronta**: escolha a criação, coloque o nome do cliente, o valor, a entrada (30% / 50%), a manutenção mensal (opcional), a entrega e a validade. O Forja monta a mensagem com o que está incluído (lido do que ele montou: seções, agendamento, login, banco…), o link da demonstração e o Pix, para **copiar** ou **mandar no WhatsApp** do cliente. O valor fica guardado na criação e já aparece na trava de pagamento. Arquivo: `js/vendas.js`.

## Backup e restaurar

Em **Minhas criações**: **Backup de tudo** baixa um `.zip` com todas as criações, fotos e vídeos que você enviou, os bancos de dados salvos e o Firebase padrão (as **chaves de IA e os tokens do GitHub/Netlify não entram**). **Restaurar backup** devolve tudo (o que já existe e está mais novo é mantido). Se o navegador não deixar salvar, o Forja avisa na hora ("O navegador não deixou salvar… toque aqui para baixar um backup agora") em vez de dizer "Salvo". Arquivo: `js/backup.js`. O `.zip` é sem compressão; se outro programa recompactar, o Forja avisa para usar o original.

## Idiomas e compartilhar

- **Idioma do site**: português, inglês ou espanhol, inclusive sem IA (menus, botões, formulários, sistemas e textos prontos). Com IA, os textos ficam sob medida e dá para usar outros idiomas.
- **Compartilhar**: todo site ganha um botão com link, WhatsApp, Facebook, Telegram, X, LinkedIn, e-mail e **QR code** (gerado sem internet).

---

## Estrutura do código

```
index.html            app (assistente, estúdio, meus sites, diálogos)
assets/app.css        visual do app
js/util.js            utilitários (aleatório com semente, cores, armazenamento)
js/i18n.js            textos fixos dos sites em português, inglês e espanhol
js/i18n-content.js    textos prontos e nomes de nichos em inglês e espanhol
js/icons.js           112 ícones SVG
js/styles.js          9 estilos visuais, paletas e fontes
js/images.js          banco de fotos, busca Unsplash/Pexels, imagens por IA
js/niches.js          30 arquétipos + 94 nichos, detecção de nicho
js/generator.js       níveis, seções, efeitos e montagem do modelo do site
js/renderer.js        modelo → HTML/CSS completo de cada seção
js/runtime.js         efeitos que rodam dentro do site gerado + ponte de edição
js/systems.js         sistemas: agendamento, reservas, pedidos e orçamento
js/systems2.js        loja, calculadora, formulários e atendimento automático
js/sysruntime.js      código dos sistemas, compartilhar e demonstração dentro do site
js/sysui.js           botões "Adicionar sistema" e "Banco de dados" (planilha do Google ou Supabase) + código do Apps Script
js/social-gs.js       parte social do código da planilha (perfis, conversas, grupos, mural)
js/supa-gs.js         banco no Supabase: SQL + Edge Function (mesma lógica da planilha)
js/firebase.js        Firebase (Firestore): regras de segurança, teste e explicação dos erros (a terceira reserva)
js/vendas.js          painel de vendas e proposta pronta (WhatsApp)
js/backup.js          backup e restauração de tudo (.zip com fotos e vídeos)
js/socialrt.js        o app social dentro do site gerado (conversas, grupos, mural)
js/parts.js           as 4 partes (site, app, sistema, banco) e os tipos de criação
js/ask.js             "O Forja quer saber mais" (perguntas)
js/maps.js            colar a ficha do Google Maps
js/publish.js         publicar: demonstração/oficial, GitHub Pages, Netlify e .zip (com a trava de pagamento)
js/pix.js             Pix: valida a chave e monta o "copia e cola" e o QR Code
js/lock.js            tela de pagamento do link travado e página de "demonstração encerrada"
js/prompts.js         prompts em português para fotos e vídeos (para a sua IA)
js/fprompt.js         gerador de prompt da Forja (monta o comando de criação)
js/ref.js             referência: analisa vídeo/print (cores, luz, movimento) e aplica no site
vendor/qrcode.min.js  gerador de QR code (qrcode-generator, licença MIT)
js/commands.js        comandos de texto sem IA (criar e editar)
js/ai.js              qualquer IA (Gemini, Groq, OpenRouter, ChatGPT, Claude, Mistral, DeepSeek, Grok, Together, outras) com reserva e escolha automática de modelo
js/storage.js         projetos salvos (IndexedDB)
js/seq.js             vídeo → sequência de quadros (vídeo no scroll)
js/editor.js          estúdio: pré-visualização, painel, edição direta, histórico
js/app.js             fluxo do app
vendor/anthropic-sdk.min.js   SDK oficial da Anthropic empacotado para o navegador
tests/smoke.mjs       teste automático com Playwright
tools/build.mjs       gera dist/forja.html (app em um arquivo só)
manifest.webmanifest, sw.js   instalação como aplicativo (PWA) e uso offline
dist/forja.html       o app inteiro em um único arquivo
```

Tudo em JavaScript puro: funciona abrindo o `index.html`. Depois de mudar o código, rode `npm run build` para atualizar o `dist/forja.html`.

Para gerar a versão publicada como link (Artifact do claude.ai), rode `node tools/build.mjs --artifact forja-link.html`. Dentro do link, a IA fica desligada (a rede para a API é bloqueada) e as fotos do banco não aparecem na pré-visualização, mas aparecem no site baixado.

## Testes

```bash
npm install
npx playwright install chromium
npm test
```

O teste gera sites para 20 nichos, alternando os 4 níveis, abre cada um no computador (1366 px) e no celular (390 px), rola a página inteira e falha se houver erro de JavaScript ou rolagem lateral no celular.

Testes específicos (em `tests/`, rode com `node tests/NOME.cjs` depois de `npm run build`):

- `supabase.cjs`: a função do Supabase com um banco de mentira que imita as regras reais — contas, login, agenda, cadastros, **25 pessoas criando conta ao mesmo tempo**, **16 pedindo o mesmo horário** (só 1 consegue), função reiniciando, tabelas faltando, CORS.
- `supabase-ui.cjs`: a janela do Banco de dados pelo Supabase (passos, SQL, código, testar, ligar) e um app gerado conversando com ele.
- `planilha-social.cjs`: as 40 conferências do código; com `FORJA_MOTOR=supabase node tests/planilha-social.cjs` roda as **mesmas 40 no Supabase**.
- `vazamento.cjs`: o caso "site da escola e depois app de advocacia" e outros negócios em sequência: cada criação sai do que foi pedido nela.
- `modelo-pronto.cjs`: sem descrever nada, app/sistema/banco saem completos pelo tipo de negócio; o caso "site da escola e depois o app"; as perguntas só aparecem se ligadas.
- `rotulos.cjs`: cada tipo fala a sua palavra (botão de criar, janela e botão de publicar: site, app, sistema, banco de dados).
- `trava.cjs`: a trava de pagamento de ponta a ponta com o GitHub simulado — Pix igual ao de uma biblioteca independente; publicar travado (só a tela do Pix vai para o ar, nenhum texto do site); encerrar a demonstração; atualizar mantém a trava; liberar publica o site no mesmo repositório; a tela do cliente abre o site sozinha.
- `seguranca.cjs`: segurança e acessibilidade — chave do administrador (ninguém vira administrador só sabendo o e-mail), privacidade dos registros, limites por site, códigos injetados em 12 tipos de página (3 ataques cada), contraste das cores (4,5:1), landmarks e navegação por teclado; roda nos dois bancos.
- `backup.cjs`: faz backup com fotos, apaga tudo, restaura e confere (também o .zip recompactado por outro programa e com uma pasta por fora); erros de arquivo errado/corrompido; aviso quando o navegador não deixa salvar.
- `firebase.cjs`: a janela do Firebase (passos, regras, teste, ligar) e o site publicado mandando para o Firestore (simulado, com as mesmas regras) quando a planilha cai — inclusive dois clientes disputando o mesmo horário.
- `varredura-visual.cjs`: abre cada um dos 94 tipos de negócio no celular e no computador e procura o que o teste normal não vê: rolagem lateral, texto fora do lugar (`{cidade}`, `undefined`), imagem quebrada, texto minúsculo, número de estatística pequeno, texto cortado, seção vazia. Uso: `node tests/varredura-visual.cjs 3 intermediario,personalizado` (os 4 níveis levam uns 20 minutos).
- `dados-reais.cjs`: nada de depoimentos, perguntas, números, equipe nem horário inventados em nenhum dos 94 nichos; o Google Maps entra com nota, comentários e fatos; seção vazia só aparece no editor; uma IA que tenta inventar é ignorada; dois hotéis seguidos não saem com as mesmas fotos (a capa nunca repete).
- `video-scroll.cjs`: a capa "vídeo no scroll" usa vídeo de verdade (Pixabay ou o seu) e o site publicado anda com a rolagem; sem vídeo, fica uma foto só e o Forja avisa (nunca fotos de exemplo trocando para fingir vídeo); se o celular não deixar tirar quadros, toca o próprio vídeo; na galeria, cada foto é do assunto da legenda ("Gastronomia" = prato).
- `textos-nichos.cjs`: os 94 nichos × 3 níveis falam do PRÓPRIO negócio (tatuagem sem corte de cabelo, marcenaria sem fundação, pizzaria com pizza no cardápio), sem {marcadores} sobrando, sem "mais vendido/premiado" inventado, seletor com os serviços do negócio (não "planos" genéricos), ícones que existem, foto que segue a legenda (cozinha planejada ≠ prato; barbearia ≠ salão) e vídeo/legendas/prompts de IA do nicho.
- `google-velocidade.cjs`: o site publicado diz ao Google o TIPO do negócio (barbearia = HairSalon, dentista = Dentist…) e o endereço com rua, cidade e país (sem endereço, só a cidade atendida); foto do banco sai em vários tamanhos para o celular baixar a menor que serve; cartão grande ao compartilhar; textos prontos em pt/en/es sem "o melhor", "qualidade garantida", "14 dias grátis".
- `interface.cjs`: no celular, a tela de criar começa curta (passos manuais guardados em "Montar passo a passo", que abre sozinho quando precisa), um toque fecha os avisos e eles não tapam o botão Criar; no app gerado não há botão flutuante repetido (WhatsApp e Compartilhar), as abas da conta não ficam cortadas e o app só de sistema usa a largura toda.
- `horarios.cjs`: agenda com o fuso de Brasília em horários difíceis: negócio que fecha depois da meia-noite (“das 18h às 2h”, “Hoje” às 19h, horário da madrugada ocupado, lembrete .ics no dia certo, planilha recusa horário que cruza a meia-noite), 23h50 e 21h30 (já é outro dia em UTC), domingo fechado, virada do ano, hospedagem (saída automática, entrada no passado recusada), “24 horas”, “meio-dia”, dois turnos com pausa do almoço e o horário escrito só no prompt do site.
- `nomes.cjs`: nome, tipo de negócio e cidade escritos de vários jeitos no prompt (“Condomínio Vila Verde”, “Academia Corpo em Forma em Natal”, “Loja de Roupas Estilo Fino”, “Mercadinho do Zé”, tudo com maiúscula).
- `fluidez.cjs`: sites lisos e livres: a tela de abertura libera a rolagem em menos de 1,5 s (um toque pula; não volta na mesma visita), parado o motor de efeitos não gasta nada, os trechos parados na tela são mais curtos no celular, a roda do mouse para rápido, o touchpad rola nativo e a cortina do menu não demora.
- `nicho-conteudo.cjs`: o que o cliente vê — número grande nas estatísticas, nada genérico fora do lugar (varredura de 94 nichos × 3 níveis), hotel reserva estadia (app e sistema) e preços com "a noite" lidos certo.
- `vendas.cjs`: painel de vendas (aguardando, pagos, mês, demonstrações), "Liberar", proposta pronta (valor, entrada, manutenção, WhatsApp) e valor indo para a trava.
- `ia-varias.cjs`: Gemini, Groq, OpenRouter, ChatGPT e chave errada, tudo simulado: reconhece a chave, descobre o modelo, passa para a próxima IA quando uma falha.
- `ia-pedido-livre.cjs`: o pedido livre para a IA não apaga agenda nem vídeo.
- `comandos-app.cjs`, `video-mp4.cjs`, `espacos.cjs`, `entender.cjs`: comandos do app, vídeo MP4 do início ao fim, abas e espaço de cada criação, perguntas de entendimento.
