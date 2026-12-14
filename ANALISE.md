# Forja — análise do código: defeitos e não defeitos

Revisão completa feita por leitura do código, análise automática (ESLint), ataques de segurança simulados, checagem de acessibilidade (axe + contraste), testes de falha (internet caindo, banco fora do ar, navegador sem espaço) e clique em tudo (computador e celular).

**Tamanho:** 35 arquivos de código (≈ 18.500 linhas de JavaScript), 1,8 MB em um arquivo só (`forja.html`), mais de 30 testes automáticos.

## Resumo em 5 linhas

1. Achei e **corrigi 34 defeitos**, 4 deles sérios de segurança (qualquer pessoa podia virar administrador do app de um cliente; um código malicioso digitado num formulário podia rodar dentro do site gerado).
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

### Pequenas limpezas
- 4 variáveis sem uso removidas (backup, gerador de prompts, deslizar da galeria, app social).
- Atualização do service worker (`forja-v7`) para o app instalado pegar a versão nova.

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
| **Planilhas antigas** | Quem já instalou o código antigo precisa colar o v5 (senão o aviso "código antigo" aparece) | O Forja avisa no teste e diz o que fazer |
| **Firebase só guarda pedidos e horários** | Login, conversas e mural ficam só no banco principal | Normal: contas não podem ficar divididas |
| **Firebase é aberto para criar** | Sem a trava por e-mail/IP da planilha; as regras só aceitam o formato certo e tamanho limitado | Se alguém spammar, é só trocar a chave no console |
| **Aviso por e-mail** | Só existe na planilha do Google | Supabase/Firebase: veja no painel |
| **Textos de apresentação, serviços e preços de exemplo** | O "Sobre", os serviços (ex.: "Concierge 24 horas") e as tarifas são **modelos do nicho**, iguais entre sites do mesmo nicho. O Forja avisa; o cliente precisa revisar | Troque pelos do cliente, use o Google Maps (traz dados reais) ou a IA para reescrever |
| **Fotos de banco são de exemplo** | Sem as fotos do cliente, o site usa fotos gratuitas de banco (agora variadas, mas ainda de banco) | Envie as fotos do cliente: o site usa só elas |
| **Backup é .zip sem compressão** | Se outro programa recompactar, o Forja não lê | O Forja avisa para usar o arquivo original |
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

---

## 5. Roteiro do primeiro teste de verdade (≈ 30 min, uma vez só)

1. Abra o `forja.html` no **Chrome** (não no link do Claude).
2. **Configurações → IA**: cole a chave da sua IA (qualquer uma). Toque em **Testar**.
3. **Configurações → Pixabay**: cole a chave para fotos e vídeos reais.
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
| Clicar em tudo no computador | **387 cliques, sem erros**, exportação ok (o número varia 1 ou 2 cliques conforme os sites gerados) |
| Clicar em tudo no celular (versão do link do Claude) | **386 cliques, sem erros**, exportação ok |
| Testes do repositório (`tests/`) | **33 de 33 execuções passaram** (32 testes; o da planilha social roda duas vezes, uma com cada motor). Inclui o novo `interface` (18 verificações no celular) e `textos-nichos` com as frases novas proibidas. Na 1ª rodada o `firebase` falhou **por causa da hora** (o teste marcava horário "hoje" às 19h44, quando quase não sobram horários livres): passou com o relógio de manhã, e o teste agora usa o dia seguinte; `firebase` e `banco-reserva` foram refeitos às 19h48 e passaram |
| Varredura visual: 94 tipos de negócio × 4 níveis × (celular e computador) = 752 telas (refeita depois desta rodada) | **0 achados** (rolagem lateral, texto fora do lugar, imagem quebrada, texto minúsculo, número pequeno, texto cortado). Foi testada antes com defeitos plantados de propósito, e os detectou |
| Testes antigos (31 + 32 de fluxo) | **63 de 63 passaram** na revisão anterior (não foram refeitos nesta rodada: os testes do repositório cobrem as mesmas partes) |

Dois testes antigos tiveram de ser ajustados (não eram defeitos do app): `perguntas` esperava os textos ainda nas caixas depois de criar (hoje elas são limpas de propósito, para nada vazar) e passou a conferir que uma criação nova pergunta de novo e que um prompt longo não pergunta.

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
