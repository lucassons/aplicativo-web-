# Forja — análise do código: defeitos e não defeitos

Revisão completa feita por leitura do código, análise automática (ESLint), ataques de segurança simulados, checagem de acessibilidade (axe + contraste), testes de falha (internet caindo, banco fora do ar, navegador sem espaço) e clique em tudo (computador e celular).

**Tamanho:** 35 arquivos de código (≈ 18.500 linhas de JavaScript), 1,8 MB em um arquivo só (`forja.html`), mais de 35 testes automáticos.

## Resumo em 5 linhas

1. Achei e **corrigi 55 defeitos**, 4 deles sérios de segurança (qualquer pessoa podia virar administrador do app de um cliente; um código malicioso digitado num formulário podia rodar dentro do site gerado).
2. Nada que eu encontrei ficou sem teste: cada correção tem um teste que falha se o defeito voltar.
3. **Novidades nesta rodada:** Firebase como 3º banco de reserva, painel de vendas, proposta pronta para o WhatsApp, backup/restaurar de tudo, salvamento honesto.
4. Análise estática: **0 erros e 0 avisos** (o ESLint começou com 4 avisos de variáveis sem uso; limpei).
5. O que **ainda não foi provado na vida real** (só em simulação): Pix de verdade, Supabase/Firebase/Planilha reais, GitHub/Netlify reais e as IAs reais. O primeiro uso de verdade é o teste final — veja o roteiro no fim.

---

## 1. Defeitos encontrados (e o que foi feito)

| # | Gravidade | O que era | Risco na prática | Correção | Prova |
|---|---|---|---|---|---|
| 1 | **Alta** | Texto com `</script>` digitado em formulários/dados era colocado dentro do código do site gerado | Um visitante mal-intencionado poderia rodar código no site do seu cliente | Todo dado embutido no site passa por um escape (`jsonJs`) | 12 tipos de página × 3 ataques, nenhum executa |
| 2 | **Alta** | Quem soubesse o e-mail do administrador conseguia criar a conta de administrador do app | Roubo do painel e dos dados do cliente | Chave do administrador (só você tem); o código da planilha passou para a **versão 5** | `seguranca.cjs` nos dois bancos |
| 3 | **Alta** | Um cliente podia listar os registros de outras pessoas (`mine` sem filtro de dono) | Vazamento de nome/telefone/pedidos | Cada pessoa só vê o que é dela | `seguranca.cjs` |
| 4 | **Média** | O limite de pedidos por minuto era compartilhado entre todos os sites da mesma planilha | Um site cheio derrubava os outros | Limite por site | `seguranca.cjs` |
| 5 | **Alta** | O editor mostrava **"Salvo"** mesmo quando o navegador não conseguia salvar | Perder o trabalho sem saber | Aviso vermelho "O navegador não deixou salvar… toque para baixar um backup" | `backup.cjs` |
| 6 | **Média** | Texto branco sobre laranja/amarelo com contraste 2,6:1 (difícil de ler) | Botões ilegíveis para quem enxerga mal | Cálculo de contraste (mínimo 4,5:1) escolhe a cor do texto | `seguranca.cjs` |
| 7 | **Baixa** | Faltavam marcações de acessibilidade (`<main>`, nome das abas, rolagem por teclado nas galerias) | Leitor de tela e teclado | Adicionadas | `seguranca.cjs` (axe) |
| 8 | **Alta** | Site da escola → app da advocacia saía como app da **escola** | Entregar o negócio errado ao cliente | Cada criação só usa o que foi pedido nela | `vazamento.cjs` |
| 9 | **Média** | Palavra "App" no texto era lida como nicho de tecnologia e apagava o que o usuário escreveu | Texto do usuário sumia | Regra endurecida (só com nicho concreto) | `vazamento.cjs` |
| 10 | **Média** | Restaurar backup falhava ("dbsSave is not a function") | Restauração quebrada | Função exportada | `backup.cjs` |
| 11 | **Média** | Não havia backup: tudo fica só no navegador do aparelho | Perder todos os clientes se limpasse o navegador | **Backup de tudo / Restaurar** (zip com fotos e vídeos) | `backup.cjs` |
| 12 | **Média** | Se a planilha falhasse, pedido e agendamento se perdiam; a 2ª reserva só existia em Supabase | Cliente sem resposta, horário vendido duas vezes | Reserva em cadeia: **Planilha → Supabase → Firebase**, com vaga única por horário | `banco-reserva.cjs`, `firebase.cjs` |

### Achados na comparação com os vídeos de referência (olhando as telas)

Estes só aparecem olhando a tela (o site abria sem erro, então os testes automáticos não pegavam):

| # | Gravidade | O que era | Correção | Prova |
|---|---|---|---|---|
| 13 | **Alta** | Nos blocos de números ("12 anos", "98% de avaliações") o número ficava pequeno e apagado; só o símbolo aparecia grande. Em todo site acima do Básico | A regra de estilo do rótulo passou a valer só para o rótulo | `nicho-conteudo.cjs` |
| 14 | **Alta** | O Personalizado de hotel vinha com "Planos: Essencial R$ 99/mês" genérico (a lista padrão de seções ignorava o nicho) | Sem mexer na lista, o Forja escolhe pelo nicho (tarifas de hotel, cardápio…) | `nicho-conteudo.cjs` |
| 15 | **Média** | 10 tipos de negócio (imobiliária, viagens, agro, mentor, portfólio…) recebiam o "Contato → Diagnóstico → Execução" genérico | Passos próprios | varredura de 94 nichos × 3 níveis |
| 16 | **Média** | App de hotel: "reservar a estadia" virava "Agende seu horário" de 60 minutos | Vira reserva de estadia (entrada, saída); aba e menu dizem "Reservar" | `nicho-conteudo.cjs` |
| 17 | **Média** | "Master R$ 1.380 a noite" virava o nome da suíte, sem preço | Lê o preço com "a noite", "por sessão", "/hora" | `nicho-conteudo.cjs` |

### Achados depois que você usou (dezembro)

| # | Gravidade | O que era | Correção | Prova |
|---|---|---|---|---|
| 18 | **Alta** | Todo site vinha com **avaliações de clientes, perguntas frequentes, números ("98% de satisfação", "12 anos") e equipe inventados** (com nomes e fotos de desconhecidos). Avaliação falsa engana o cliente do seu cliente e pode dar problema legal | Esses blocos só entram com **dado real**: Google Maps (nota, total e comentários reais), perguntas montadas só com fatos (endereço, horário, como reservar, contato) ou o que a pessoa preencher no editor. Seção vazia nasce vazia e **não vai para o site publicado**. A IA é proibida de inventar e ignorada se tentar. O horário de funcionamento também deixou de ser inventado | `dados-reais.cjs` (94 nichos × 3 níveis) |
| 19 | **Alta** | Dois sites do mesmo nicho (dois hotéis) saíam com **as mesmas fotos**: o banco de hotel tinha só 9 fotos | O banco de cada nicho "empresta" fotos só de cenários que combinam (hotel: + interiores e imóveis; **nunca** viagem) e a foto usada nos últimos sites vai para o fim da fila; busca online pega 30 resultados e sorteia por site. Dois hotéis seguidos: **a capa nunca repete** e só 2 a 4 de 13 fotos ficam em comum, todas de quarto (antes quase todas). O banco curado tem 9 fotos de quarto de hotel e o Forja prefere repetir um quarto a mostrar foto fora do assunto; com a chave do Pixabay cada site busca as suas. Aviso na criação e antes de publicar: fotos, preços e textos são de exemplo até serem trocados | `dados-reais.cjs` |
| 20 | **Média** | No editor, "Adicionar" numa seção que nasce vazia (depoimentos, perguntas, números, equipe) criava um texto solto "Novo", sem os campos de nome e texto, e o site podia mostrar "Novo" como se fosse um depoimento | O primeiro item já vem com os campos certos; todo item novo nasce em branco; item deixado em branco não vai para o site publicado | `dados-reais.cjs` |
| 21 | **Baixa** | Colar a ficha do Google Maps criando só Sistema ou só Banco de dados colocava nota e avaliações do Google dentro deles | Esses blocos só são criados quando existe a parte Site (a vitrine) | `dados-reais.cjs` |
| 22 | **Baixa** | Os cartões de nível na tela de criar prometiam "9 a 11 seções" (Intermediário) e "12+ seções" e "números" (Avançado), o que deixou de ser verdade quando os blocos inventados saíram | Textos com as contagens reais medidas nos 94 nichos: Básico 4–6, Intermediário 7–8, Avançado 9–10, Personalizado 10–12 | medição nos 94 nichos |
| 23 | **Alta** | Na galeria do hotel, a legenda **"Gastronomia autoral" aparecia sobre uma foto de mapa, câmera e caderno** (foto de viagem), "Suítes" podia vir com foto de casa vista de fora e "Spa" com foto de academia: as fotos eram sorteadas do banco do nicho inteiro, sem olhar a legenda | Cada foto com legenda agora vem **só do assunto da legenda**: Gastronomia/Restaurante = prato, Bar = drinques, Café = café, Spa = bem-estar, Suítes = quarto de hotel, Piscina = hotel, Transfer = carro, Wi-Fi = escritório, Experiências = natureza, e assim por diante (25 assuntos). O hotel não usa mais fotos de viagem | `video-scroll.cjs` (6 hotéis), conferido também em restaurante, clínica, academia e advocacia |
| 24 | **Alta** | A capa **"vídeo no scroll" sem vídeo disponível era montada com as fotos de exemplo do site em sequência**: parecia vídeo, mas eram fotos jogadas | O Forja **não finge mais**: a capa usa um **vídeo de verdade** (Pixabay, pelo assunto do site, ou o vídeo que você enviar). Sem vídeo, a capa fica com uma foto (com zoom suave) e ele avisa o que fazer. Se o celular não deixar tirar os quadros do vídeo, o site toca **o próprio vídeo** acompanhando a rolagem (antes voltava para as fotos). Vale também para o bloco de vídeo no meio da página e para quando você escolhe essa capa no editor: sem vídeo, **uma foto só** com zoom (antes trocava várias fotos do site). O botão do editor "Forjar com as fotos que já estão no site" (que fazia o mesmo vídeo de mentira) saiu; mandar **o seu vídeo** em Páginas funciona até no celular que não deixa tirar quadros (antes dava erro). No link do Claude, onde a busca de vídeos é bloqueada, o aviso diz para enviar o seu vídeo ou criar pelo `forja.html` baixado. Fotos só viram a capa se **você** mandar 2 a 6 fotos suas do mesmo ângulo | `video-scroll.cjs` |
| 25 | **Média** | Algumas legendas puxavam foto de outro assunto por causa de palavras com dois sentidos: "Estética automotiva" pegava foto de salão de beleza, "Cozinhas planejadas" (marcenaria) pegava foto de prato, "Medição" pegava foto de clínica (lia "medic"), "Escape room" pegava foto de quarto de hotel, "Obras originais" (galeria de arte) pegava foto de obra de construção, "Terapia individual" (psicólogo) pegava foto de spa e "Cabelo" numa barbearia podia vir com foto de salão | Regras de assunto revistas: as mais específicas primeiro (pets, carro, saúde, barbearia), palavras soltas que enganavam saíram, e cômodos (cozinha, quarto, banheiro, closet) viram **ambiente** só em negócio de casa/obra: num restaurante "cozinha" continua sendo prato e num hotel "quarto" continua sendo suíte. Quando um assunto serve a dois grupos (cabelo → salão ou barbearia), vale o do próprio negócio | `textos-nichos.cjs` + auditoria das 770 legendas dos 94 nichos: as que pegam outro grupo agora são só as de assunto certo ("Bebidas" = drinques, "Eventos" = evento, "Café da manhã" = comida) |
| 26 | **Alta** | **45 nichos mostravam texto de outro negócio**, herdado do tipo "pai": estúdio de tatuagem com **corte de cabelo e manicure** nos preços, marcenaria com **fundação e vigas**, pizzaria **sem pizza** no cardápio, autoescola com matrícula escolar, eletricista com desentupimento, concessionária com troca de óleo, igreja com "Plano Premium" | Texto **próprio** para cada um dos 45 (serviços, preços de exemplo, páginas, seletor, etapas, chamada final) e também **o vídeo que o Forja busca, as legendas do vídeo e os prompts para IA de vídeo e de fotos** (pizzaria busca forno de pizza, tatuagem pede fotos de tatuagem). O seletor "Plano Essencial / Completo / Premium" genérico saiu: onde o nicho não tem seletor próprio, ele mostra **os serviços do próprio negócio**. Textos simples, sem prêmio nem número inventado | `textos-nichos.cjs` (94 nichos × 3 níveis, com 24 nichos conferidos palavra por palavra) |
| 27 | **Média** | Ainda sobravam **frases inventadas** em textos de exemplo: "Bartenders premiados", "Projetos premiados", "O mais escolhido pelos nossos clientes", "Mais vendido da semana", e na loja de produtos "Sustentável: embalagens recicláveis" e "Feito com amor: cada lote é revisado à mão" | Trocadas por frases neutras que não afirmam nada que o cliente não disse (ex.: "Troca fácil", "Pedido pelo WhatsApp", "Oferta da semana") | `textos-nichos.cjs` procura essas frases nos 282 sites |
| 28 | **Média** | A capa e as páginas de **26 tipos de negócio** (advocacia, contabilidade, seguros, floricultura, ótica, mercado, oficina, concessionária, pet shop, barbearia, energia solar, lojas…) mostravam o texto genérico "Começa com uma ideia. / Ganha forma. / E entrega resultado." | Cada ramo ganhou a sua sequência (ex.: barbearia "A cadeira. / A navalha. / O acabamento."; ótica "A receita. / A armação. / As lentes."; advocacia "A conversa. / O plano. / O acompanhamento.") | medição nos 94 nichos × 4 níveis: 0 sites com o texto genérico (eram 48) |
| 29 | **Média** | Textos de exemplo **prometiam coisas que o cliente talvez não ofereça**: "retorno garantido" e "25 anos de garantia" (energia solar), "14 dias grátis sem cartão", "frete grátis", "entrega no mesmo dia", "para todo o Brasil", "profissionais certificados", "ganhe benefícios exclusivos", "aula experimental grátis"; o modelo para negócio desconhecido dizia "O melhor em…", "Referência em…", "Qualidade garantida", "Equipe experiente", e os sites em inglês e espanhol "The best…", "Lo mejor…" | Frases neutras que não prometem nada que o dono não disse (ex.: "Envie sua conta de luz e receba uma simulação", "Combine a entrega pelo WhatsApp", "Tudo combinado antes"). Prazos, brindes e garantias ficam para o dono escrever | `textos-nichos.cjs` (282 sites) e `google-velocidade.cjs` (pt, en, es) |
| 30 | **Média** | No **app gerado**, no celular, apareciam **botões repetidos**: o WhatsApp flutuante junto com a aba WhatsApp da barra de baixo, e o botão flutuante de compartilhar junto com o atalho "Compartilhar" da tela inicial. No app só de sistema, o botão flutuante ainda ficava por cima do texto | O botão flutuante some quando a mesma coisa já está na barra de abas ou nos atalhos. O atalho "Compartilhar" continua abrindo o mesmo painel com link e QR Code, que no app diz "Compartilhe este **app**" | `interface.cjs` |
| 31 | **Baixa** | Na conta da administração do app, as abas "Minhas solicitações / Comunicados / **Cadastros**" não cabiam no celular: "Cadastros" ficava cortada na borda (dava para arrastar, mas ninguém percebe) | As abas quebram em duas linhas quando não cabem | `interface.cjs` |
| 32 | **Baixa** | App **só de sistema** (ex.: agendamento da barbearia): os 2 atalhos ocupavam 2 de 3 colunas e deixavam um buraco do lado, seguido de um espaço vazio grande | Com 1, 2 ou 4 atalhos o celular usa 2 colunas (ocupam a largura toda) e o espaço abaixo dos atalhos ficou menor | `interface.cjs` |
| 33 | **Média** | Ainda havia **fatos inventados** nos textos de exemplo: barbearia com "cerveja e café por conta" e "videogame", academia "aberta das 5h às 23h" com "metodologia comprovada", hotel com "concierge 24 horas", agência "suporte 24h", construtora "orçamento em até 48h", escola com "vagas limitadas", e "resultados comprovados", "testamos à exaustão", "especialistas experientes", "horários disputados", "montagem inclusa", "40h de bateria" | Frases neutras (ex.: "Corte, barba e aquele papo bom, no seu horário", "Planos para cada rotina", "Peça seu orçamento sem compromisso"). Horários, brindes, prazos e garantias ficam para o dono escrever | `textos-nichos.cjs` procura essas frases nos 282 sites |
| 34 | **Baixa** | No Forja, os **avisos não fechavam com um toque**: o de 9 segundos ("fotos de exemplo") tapava a prévia no celular, e na tela de criar os avisos ficavam **por cima do botão Criar** | Um toque fecha qualquer aviso (os longos mostram um ×) e, fora do editor, eles aparecem acima da barra de criar | `interface.cjs` |

### Achados na caça de erros (horários, nomes e backup)
| # | Gravidade | O que estava errado | O que foi feito | Teste que garante |
|---|---|---|---|---|
| 35 | **Alta** | Prompt do sistema com horário que passa da meia-noite (“das 18h às 2h”, “até meia-noite”) virava **9h às 18h** | O Forja entende o horário da madrugada | `horarios.cjs` |
| 36 | **Média** | Negócio que fecha depois da meia-noite: às 19h o “Hoje” não aparecia; um horário marcado depois da meia-noite **não ficava ocupado** para a próxima pessoa; o lembrete (.ics) caía no dia errado; a planilha deixava marcar dois horários que se cruzam na virada da meia-noite | Tudo conta a madrugada como parte do dia que começou à noite. Código da planilha **v6** (o Forja avisa no Testar se a planilha tiver o código antigo e a agenda passar da meia-noite) | `horarios.cjs` (sexta 19h, 23h50, 21h30, domingo, 31/12 às 22h) |
| 37 | **Média** | Hospedagem: aceitava **data de entrada que já passou**, e a saída podia ficar antes da entrada | Entrada no passado é recusada com aviso; ao escolher a entrada, a saída vai sozinha para o dia seguinte | `horarios.cjs` |
| 38 | **Média** | (revisão) App com o atalho “Compartilhar” marcado **só no computador** escondia também o botão de compartilhar no **celular** | O botão só some na tela em que o atalho aparece | `interface.cjs` |
| 39 | **Baixa** | (revisão) Campo errado (ex.: e-mail) dentro de “Montar passo a passo” fechado: o botão Gerar não fazia nada e não dizia por quê | Abre o bloco e leva até o campo | `interface.cjs` |
| 40 | **Baixa** | Depois das 21h, o nome do arquivo de backup e a data do mapa do site (sitemap) saíam com a **data de amanhã** (usavam a hora de Londres) | Usam a data do aparelho | revisão do código |
| 41 | **Média** | **Backup recompactado** por outro programa (o celular/computador zipou de novo, ou com uma pasta por fora) não abria | Agora abre os dois jeitos | `backup.cjs` |
| 42 | **Alta** | Horário e dias escritos no **prompt do site** eram ignorados: “barbearia… agendamento das 10h às 20h de terça a sábado” saía 9h–20h de segunda a sábado; veterinária “24 horas” saía 9h–18h; bar “de quinta a sábado das 20h às 3h” saía 18h–23h30 de terça a sábado | O horário, os dias e o intervalo do prompt do site vão para a agenda (o prompt do sistema, se tiver, continua mandando) | `horarios.cjs` |
| 43 | **Média** | “Restaurante…, **reservas de mesa** das 18h às 23h” (sem a palavra “com”) saía **sem reserva**; “não precisa de agendamento” não tirava a agenda que o tipo de negócio coloca | Frases claras de sistema valem em qualquer parte do prompt; “não precisa de / não fazemos” tira | `horarios.cjs` |
| 44 | **Média** | Leitura de horário falhava em “24 horas”, “meio-dia”, “das 9 às 17” (sem o h) e **dois turnos** (“das 8h às 12h e das 14h às 18h” perdia a tarde) | Entende todos; nos dois turnos a agenda vai das 8h às 18h e **pula a pausa do almoço** (campo novo “Pausa sem horários” no editor). Quantidades como “de 2 a 5 pessoas” não viram horário | `horarios.cjs` |
| 45 | **Alta** | **Nome do negócio perdido** quando escrito com maiúscula: “Site para o Condomínio Vila Verde” saía com nome inventado (“Lume Condomínio”, “Solare”…); “Academia Corpo em Forma em Natal” ficava com a cidade “Forma”; “Loja de Roupas Estilo Fino” perdia o nome por causa da palavra “Estilo”; “Mercadinho do Zé” e “Studio Bella” ficavam sem nome; em “clínica… especialista em Ortodontia”, “Ortodontia” virava o nome | Nome inteiro, tipo e cidade certos nesses e em outros jeitos de escrever (“em Natal… aulas em Inglês” continua Natal) | `nomes.cjs` (17 casos) |
| 46 | **Baixa** | Login do app gerado: 0,06 s depois de abrir, o cursor pulava para o 1º campo; quem já estava digitando (ou o preenchimento automático do celular) tinha o texto jogado no campo errado. Era a causa do teste do app social que falhava às vezes | O cursor só vai para o 1º campo se ninguém estiver digitando | `app-social.cjs` (5 de 5 seguidas; antes falhava ≈ 1 em 3) |

### Achados ao organizar as opções e medir a fluidez dos sites (dezembro)
Medido com um celular simulado (processador 4× mais lento, tela de 390 px) e um computador (1366 px), em sites de 6 tipos nos 4 níveis.

| # | Gravidade | O que estava errado | O que foi feito | Teste que garante |
|---|---|---|---|---|
| 47 | **Média** | **Tela de abertura** dos sites Personalizado prendia a rolagem por **≈ 1,9 s** em toda visita (e voltava a cada página recarregada) | Abertura de 0,85 s; um toque, a roda do mouse ou uma tecla pulam; na mesma visita ela não aparece de novo. A rolagem fica livre em ≈ 1,1 s (na 2ª vez, na hora) | `fluidez.cjs` |
| 48 | **Média** | O **motor de efeitos rodava sem parar** com a página parada: 50 a 80 ms de processamento por segundo no celular (bateria e aquecimento), em todos os níveis | O que depende da rolagem só roda enquanto rola; parado, o motor dorme e acorda ao rolar. Agora **0 ms por segundo** parado (sites e apps) | `fluidez.cjs` |
| 49 | **Média** | Personalizado no celular com **22 a 27 telas de altura**, ≈ 15 delas "presas" (vídeo no scroll 6,9 telas, páginas 5,4, manifesto 2,4): muitos deslizes para passar de uma parte | Esses trechos ficam com ≈ 62% da altura no celular e ≈ 82% no computador (vídeo no scroll 4,3 telas no celular; o site caiu para 17–21 telas) | `fluidez.cjs` |
| 50 | **Média** | Rolagem do Personalizado no celular a **≈ 30 quadros por segundo** (metade dos quadros atrasava) | Com o motor fazendo só o necessário: **≈ 60 quadros por segundo** no celular simulado | medição (`fluid-probe`) |
| 51 | **Baixa** | Rolagem suave do computador: a inércia mudava com a tela (60 Hz × 120 Hz), demorava ≈ 0,8 s para parar, ficava por cima do **touchpad** (pesada) e não parava com teclado/barra; a cada giro da roda o navegador recalculava estilos de vários elementos | Inércia por tempo (igual em qualquer tela), para em ≈ 0,4 s; touchpad, teclado e barra ficam nativos; a checagem de "caixa com rolagem própria" é guardada por um instante | `fluidez.cjs` |
| 52 | **Baixa** | Cortina entre seções (links do menu) levava ≈ 1,45 s; a faixa de texto que passa sozinha andava mesmo fora da tela; o tracinho "role para explorar" refazia o layout 60 vezes por segundo para sempre | Cortina em ≈ 1 s; a faixa só anda na tela; o tracinho anima sem refazer o layout | `fluidez.cjs` + medição |
| 53 | **Baixa** | Menu do celular aberto só fechava pelo X; o app social não fechava com Esc no computador | Esc ou um toque no espaço vazio fecham o menu; Esc fecha o app social (sem apagar o que a pessoa está escrevendo) | `fluidez.cjs` (sem erros) + `app-social.cjs` |
| 54 | **Baixa** | **Editor**: 9 abas não cabiam na barra do celular (tinha que arrastar para o lado); "Páginas", "Design", "Animações" e "Referência" separadas confundiam; no computador a dica "clique em qualquer texto" ficava **por cima** do aviso "Site criado!" | 6 abas (Seções, Visual, Mídia, Sistemas, Negócio, Comandos) com **sub-abas** (Visual: Cores e fontes · Animações · Referência; Mídia: Fotos e vídeos · Capa e fundo); a dica desceu para perto da barra de comando | `interface.cjs`, `clicar-tudo.cjs` |
| 55 | **Baixa** | **Tela de criar**: Referência, Suas imagens e IA ficavam **depois** do botão Criar (quem cria direto nem via); 10 botões de referência sempre abertos. **Configurações**: o Pixabay aparecia em dois lugares e as 11 IAs ficavam todas abertas | **Extras (opcional)** antes do botão Criar, cada um fechado com um resumo (“nenhuma”, “2 arquivos”, “ligada”); tela de 3.715 → 2.512 px no celular. Configurações: **Fotos e vídeos** num bloco só e as IAs pagas em **Mais IAs** (2.952 → 1.768 px) | `interface.cjs` |

### Pequenas limpezas
- 4 variáveis sem uso removidas (backup, gerador de prompts, deslizar da galeria, app social).
- Atualização do service worker (`forja-v8`) para o app instalado pegar a versão nova.

---

## 2. Limites que continuam (honestos)

Nada abaixo é erro escondido: são limites do jeito que o Forja foi feito ou coisas que só dá para confirmar com contas reais.

| Limite | O que significa | Como lidar |
|---|---|---|
| **Só testado em simulação** | Pix, Supabase, Firebase, GitHub, Netlify, planilha e IAs foram testados com "bancos de mentira" fiéis ao comportamento real, mas não com as contas de verdade | Faça o roteiro de teste real abaixo (≈ 30 min) antes da primeira venda |
| **Link do Claude bloqueia a internet** | Dentro do link do Claude não dá para publicar, usar IA nem buscar no Pixabay | Use o `forja.html` baixado no Chrome |
| **Dados ficam no aparelho** | Criações ficam no navegador (IndexedDB). Limpar dados do navegador apaga | Use **Backup de tudo** toda semana (o Forja lembra) |
| **Chaves de IA ficam no aparelho** | Quem usar o seu celular desbloqueado vê as chaves em Configurações | Bloqueie o aparelho; as chaves **não** entram no backup |
| **Liberação do Pix é manual** | O Forja não vê o banco; você toca em "Cliente pagou — liberar" | Confira o app do banco antes (comprovante pode ser falso) |
| **Demonstração tem o site inteiro** | Enquanto a demo está no ar, o cliente poderia copiar | Encerre a demo quando ele fechar (botão pronto) |
| **Planilhas antigas** | Quem já instalou o código antigo precisa colar o v6 (senão o aviso "código antigo" aparece; a diferença do v6 é a agenda que passa da meia-noite) | O Forja avisa no teste e diz o que fazer |
| **Firebase só guarda pedidos e horários** | Login, conversas e mural ficam só no banco principal | Normal: contas não podem ficar divididas |
| **Firebase é aberto para criar** | Sem a trava por e-mail/IP da planilha; as regras só aceitam o formato certo e tamanho limitado | Se alguém spammar, é só trocar a chave no console |
| **Aviso por e-mail** | Só existe na planilha do Google | Supabase/Firebase: veja no painel |
| **Textos de apresentação, serviços e preços de exemplo** | O "Sobre", os serviços (ex.: "Suíte com varanda") e as tarifas são **modelos do nicho**, iguais entre sites do mesmo nicho. O Forja avisa; o cliente precisa revisar | Troque pelos do cliente, use o Google Maps (traz dados reais) ou a IA para reescrever |
| **Fotos de banco são de exemplo** | Sem as fotos do cliente, o site usa fotos gratuitas de banco (agora variadas, mas ainda de banco) | Envie as fotos do cliente: o site usa só elas |
| **Agenda com um horário só** | A agenda usa o mesmo horário em todos os dias abertos (com uma pausa opcional). “Segunda a sexta 8h às 18h, sábado 8h às 12h” fica de segunda a sexta | Ligue o sábado no editor se quiser e combine o horário menor pelo WhatsApp, ou faça uma 2ª agenda só para o sábado |
| **Firebase confere só o mesmo horário** | No Firebase de reserva, dois horários que se cruzam (ex.: 14h de 1 hora e 14h30) só são barrados pela planilha/Supabase | O site já esconde os horários ocupados; o Firebase é só a reserva |
| **Fluidez medida em simulação** | Os números de fluidez (abertura, quadros por segundo, processamento parado) vêm de um celular simulado com processador 4× mais lento e de um navegador de teste **sem placa de vídeo**, não de um celular de verdade | Abra um site Personalizado no seu Android e role de cima a baixo: deve correr sem prender |
| **Efeitos pesados no computador** | No Personalizado, com granulado de filme, desfoque e vídeo no scroll juntos, o navegador de teste ainda perde alguns quadros na rolagem (o JavaScript já não pesa; o que custa é desenhar os efeitos). Com placa de vídeo costuma ser bem mais leve | Se achar pesado, aba **Visual → Animações → Sutil** deixa o site mais leve |
| **GitHub do projeto** | O código está no seu GitHub (`lucassons/aplicativo-web-`, branch `claude/site-generator-app-r9ds2q`); o envio voltou a funcionar em dezembro | Para levar ao ramo principal, abra um pull request no GitHub quando quiser |

---

## 3. Não defeitos — o que está sólido

- **Sem erros no console** em todos os testes (computador e celular), sem rolagem lateral no celular.
- **Cada criação vale só para o que foi pedido nela**; nada do negócio anterior passa para o próximo (testado com escola → advocacia → boutique → casamento → jogos).
- **Qualquer nicho**: 30 arquétipos + 94 nichos, mais um modelo pronto para os que o Forja não conhece.
- **4 partes independentes** (site, aplicativo, sistema, banco de dados) com prompt próprio; saem completas mesmo sem descrever nada.
- **Qualquer IA**: reconhece a chave sozinho, descobre o modelo, passa para a próxima se uma falhar; funciona também sem IA (comandos de texto).
- **Segurança de saída**: política de conteúdo (CSP), HTTPS, links externos seguros, anti-clickjacking, anti-robô nos formulários, senhas protegidas na planilha, limite de pedidos por site.
- **Pix correto**: "copia e cola" confere com uma biblioteca independente (CRC16 e campos do Banco Central); chave validada (CPF/CNPJ/celular/e-mail/aleatória).
- **Trava de pagamento**: antes de pagar só vai para o ar a tela do Pix (nenhum texto do site); liberar põe o site de verdade no mesmo link.
- **Falha de banco não perde pedido**: planilha → Supabase → Firebase; horário marcado no reserva também some da agenda; duas pessoas no mesmo horário: só uma consegue.
- **Vídeo MP4** de ponta a ponta (enviar, buscar no Pixabay pela referência, usar no site).
- **Acessibilidade**: contraste ≥ 4,5:1, marcações de leitor de tela, teclado nas galerias.
- **Funciona offline** e instala como app (service worker, ícone, tela cheia).
- **Código limpo**: ESLint sem erros e sem avisos; textos do site em português, inglês e espanhol.

---

## 4. Novidades desta rodada

1. **Firebase (Firestore) como 3º banco**: passos na própria janela, regras de segurança prontas para copiar, botão Testar (lê e grava um registro de teste), "usar nos próximos sites", entra no backup.
2. **Painel de vendas** em Minhas criações: aguardando pagamento, pagos, recebido no mês, demonstrações no ar, atalho **Liberar**.
3. **Proposta pronta**: valor, entrada 30/50%, manutenção, entrega, validade, itens incluídos (lidos do que o Forja montou), link da demo; copia ou manda no WhatsApp do cliente; o valor já vai para a trava.
4. **Backup e restaurar** tudo, com fotos e vídeos; aviso honesto quando não consegue salvar.
5. **Segurança v5** na planilha e no Supabase (chave do administrador, privacidade, limites por site).
6. **Google entende o negócio**: o site publicado diz o tipo certo (barbearia, dentista, restaurante, hotel, tatuagem, encanador… mais de 50 tipos) e o endereço com rua, cidade e país, o que ajuda a aparecer nas buscas da região. Sem endereço, ele informa só a cidade atendida (não inventa rua).
7. **Sites mais leves no celular**: as fotos de banco saem em 4 tamanhos e o celular baixa a menor que serve (medido num celular comum: o navegador pede a foto de 1.200 px em vez da de 1.600 px, cerca de 40% menos dados por foto; no computador continua a de 1.600 px).
8. **Link compartilhado com foto grande** (WhatsApp, Facebook, X) quando o site tem foto de capa.
9. **Tela de criar mais curta no celular**: nicho, nível, estilo, dados do negócio e sistemas ficam guardados em **"Montar passo a passo"** (um toque abre; o Forja lembra se você deixou aberto e abre sozinho quando precisa, por exemplo em "Só preencher os campos"). A tela inicial caiu de ≈ 8.400 para ≈ 3.800 pixels de altura; o prompt e a IA continuam à vista.
10. **Pausa do almoço na agenda**: “das 8h às 12h e das 14h às 18h” vira uma agenda das 8h às 18h sem horários entre 12h e 14h (e dá para mudar no editor, campo “Pausa sem horários”).
11. **Backup recompactado abre**: se o celular ou o computador zipar o backup de novo, o Forja lê assim mesmo.
12. **Opções organizadas**: editor com 6 abas e sub-abas (tudo cabe na barra do celular); na tela de criar, **Extras** (Referência, Suas imagens, Escrever com IA, Perguntar antes) juntos antes do botão Criar, com o resumo do que está escolhido; Configurações em 2 blocos (Fotos e vídeos · Inteligência artificial).
13. **Sites mais lisos e livres**: abertura curta e que se pula, motor de efeitos que dorme parado, trechos de "vídeo no scroll" e "páginas" mais curtos no celular, rolagem suave que para rápido e deixa o touchpad nativo, menu que fecha com Esc ou tocando fora.

---

## 5. Roteiro do primeiro teste de verdade (≈ 30 min, uma vez só)

1. Abra o `forja.html` no **Chrome** (não no link do Claude).
2. **Configurações → IA**: cole a chave da sua IA (qualquer uma). Toque em **Testar**.
3. **Configurações → Fotos e vídeos**: cole a chave do Pixabay para fotos e vídeos reais.
4. Crie um site de teste (ex.: barbearia) e abra **Banco de dados**: cole o código na planilha, publique, cole o link, **Testar** (tem que aparecer "Funcionando ✓").
5. (Opcional) **Firebase**: siga os 4 passos, cole as regras, **Testar**. No console do Firebase deve aparecer um registro de teste.
6. **Publicar → Site oficial** com **trava** e valor **R$ 1**: pague com o Pix do seu celular para outra conta sua, confira que o dinheiro caiu e toque em **Cliente pagou — liberar**. O site de verdade aparece no mesmo link.
7. Faça um agendamento de teste no site publicado: ele tem que aparecer na planilha (e o horário some da agenda).
8. Faça um **Backup de tudo** e guarde no Google Drive.

## 6. Resultado dos testes (última revisão, dezembro)

| Bateria | Resultado |
|---|---|
| ESLint (35 arquivos de código) | **0 erros, 0 avisos** |
| Teste rápido geral (`smoke.mjs`) | **40 de 40 verificações** |
| Testes do repositório (`tests/`) | **36 de 36 execuções passaram** (35 testes; a planilha social roda 2 vezes, uma com cada motor), incluindo o novo `fluidez` (14 verificações), `horarios`, `nomes` e `interface` (que agora confere os Extras antes do botão Criar) |
| Clicar em tudo no computador | **372 cliques, sem erros**, exportação ok |
| Clicar em tudo no celular (versão do link do Claude) | **415 cliques, sem erros**, exportação ok (o número muda conforme os sites gerados e as abas novas) |
| Varredura visual (94 tipos de negócio nos 4 níveis, celular e computador) | **376 páginas, 0 achados** (rolagem lateral, texto fora do lugar, imagem quebrada, texto minúsculo ou cortado) |
| Trechos encurtados (vídeo no scroll e páginas) | Em 3 sites Personalizado no celular, **todas as legendas continuam aparecendo** ao rolar (4 de 4 e 5 de 5), só que em menos telas |
| Fluidez, antes → depois (celular simulado, processador 4× mais lento) | Abertura do Personalizado: rolagem presa **1,9 s → 1,1 s** (e 0 s na 2ª visita ou com um toque). Processamento parado: **50–80 → 0 ms por segundo**. Rolagem do Personalizado: **≈ 30 → ≈ 60 quadros por segundo**. Altura do Personalizado: **22–27 → 17–21 telas** |
| Telas do Forja, antes → depois (celular) | Tela de criar **3.715 → 2.512 px**; Configurações **2.952 → 1.768 px**; editor com as 6 abas cabendo na barra de baixo |

## 7. Como rodar os testes

```bash
npm run build                 # gera dist/forja.html
node tests/seguranca.cjs      # segurança + acessibilidade
node tests/backup.cjs         # backup e restaurar
node tests/firebase.cjs       # Firebase de reserva
node tests/vendas.cjs         # painel de vendas e proposta
node tests/banco-reserva.cjs  # planilha cai → reserva
```

A lista completa (arquivos em `tests/`) está no `README.md`, seção **Testes**.
