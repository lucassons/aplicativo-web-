# Como editar o Forja sozinho (sem depender do Claude)

O Forja é **seu**: são arquivos de texto (HTML, CSS e JavaScript). Ele funciona sem o Claude, sem internet e sem pagar nada. Este guia mostra como mudar ou adicionar coisas por conta própria.

## 1. Guarde o código

- O código completo está no **.zip** que você recebeu (pasta `aplicativo-web-`).
- Guarde também no Google Drive ou num pendrive.
- Se o seu GitHub estiver ligado ao projeto, ele também fica lá (repositório `aplicativo-web-`).

## 2. Ferramentas grátis

| Onde | Ferramenta | Para quê |
|---|---|---|
| Computador | **VS Code** (code.visualstudio.com) | Editor de código grátis. Abra a pasta do Forja nele. |
| Computador | **Node.js** (nodejs.org, versão LTS) | Só para gerar o arquivo único `forja.html` e rodar os testes. |
| Navegador | **github.dev** | No seu repositório do GitHub, aperte a tecla **.** (ponto): abre um editor no navegador, sem instalar nada. |
| Celular Android | **Acode** (Play Store, grátis) | Para mudanças pequenas de texto. |
| Ajuda de IA | **Claude grátis**, **ChatGPT grátis**, **Gemini grátis** ou **GitHub Copilot Free** (dentro do VS Code) | Mande para a IA este guia e o arquivo que você quer mudar, e peça a mudança. |

## 3. Onde fica cada coisa

| Quero mudar… | Arquivo |
|---|---|
| Textos de cada nicho (títulos, serviços, tarifas) e criar nichos novos. Depoimentos, perguntas e números **não** são inventados (veja `REAL_ONLY` em `js/generator.js`) | `js/niches.js` |
| Cores e fontes dos estilos (Luxo, Cinematográfico, Minimalista…) | `js/styles.js` |
| Quais seções cada nível tem (Básico, Intermediário, Avançado, Personalizado) e os efeitos ligados | `js/generator.js` |
| Como cada seção aparece no site (HTML e CSS das seções) | `js/renderer.js` |
| Animações dos sites (**Forja Motion**: rolagem suave, revelar imagens, cortina…) | `js/runtime.js` |
| Sistemas (agenda, pedidos, loja, orçamento, formulários, chat) | `js/systems.js`, `js/systems2.js`, `js/sysruntime.js` |
| O que o prompt entende ("com galeria", "cor azul", "vídeo de…") | `js/commands.js` |
| Gerador de prompt | `js/fprompt.js` |
| Textos em inglês e espanhol dos sites | `js/i18n.js`, `js/i18n-content.js` |
| Publicar (GitHub, Netlify, .zip) | `js/publish.js` |
| Trava de pagamento (Pix): tela do cliente, "copia e cola", QR | `js/lock.js` e `js/pix.js` |
| Visual do próprio Forja (cores, botões, layout) | `assets/app.css` |
| Telas do Forja (botões, textos da tela de criar) | `index.html` |
| Editor (ferramentas, painéis) | `js/editor.js` |
| Quais IAs o Forja aceita (Gemini, Groq, ChatGPT, Claude…), como reconhece a chave, modelo automático | `js/ai.js` (lista `PROV`) |
| Banco de dados: código da planilha | `js/sysui.js` (função `script`) e `js/social-gs.js` |
| Banco de dados no Supabase (SQL e função) | `js/supa-gs.js` |
| Firebase (a terceira reserva): regras, teste e mensagens de erro | `js/firebase.js` (o envio dos pedidos fica no começo de `js/sysruntime.js`) |
| Painel de vendas e proposta pronta | `js/vendas.js` |
| Backup e restaurar tudo | `js/backup.js` |
| Perguntas do Forja ("O Forja quer saber mais") | `js/ask.js` |
| Abas e cartões de Sites, Apps, Sistemas e Bancos | `js/parts.js` (tipos) e `js/app.js` (lista) |
| Tela de criar e geração do site | `js/app.js` |

## 4. Como testar uma mudança

1. Faça uma **cópia da pasta** antes de mexer (se algo quebrar, é só voltar a cópia).
2. Edite e salve o arquivo.
3. Abra o **`index.html`** da pasta no Chrome do computador. Ele já usa os arquivos que você mudou, sem precisar gerar nada.
4. Deu algo estranho? Aperte **F12** → aba **Console**: os erros aparecem em vermelho, com o nome do arquivo e a linha.

## 5. Gerar o arquivo único (forja.html)

No computador, com o Node.js instalado, abra o terminal dentro da pasta do Forja e rode:

```
node tools/build.mjs
```

O arquivo novo sai em **`dist/forja.html`**. É ele que você manda para o celular ou publica como app (Baixar app → App de verdade no GitHub).

## 6. Testes automáticos (conferir se nada quebrou)

Uma vez só, instale o navegador de testes:

```
npm install
npx playwright install chromium
```

Depois de cada mudança:

```
node tools/build.mjs
node tests/smoke.mjs
node tests/clicar-tudo.cjs
node tests/varredura.cjs
node tests/partes.cjs
node tests/app-completo.cjs
node tests/app-social.cjs
node tests/planilha-social.cjs
node tests/perguntas.cjs
node tests/bancos.cjs
node tests/banco-reserva.cjs
node tests/google-maps.cjs
node tests/divulgar.cjs
node tests/supabase.cjs
node tests/supabase-ui.cjs
FORJA_MOTOR=supabase node tests/planilha-social.cjs
node tests/ia-varias.cjs
node tests/trava.cjs
node tests/modelo-pronto.cjs
node tests/vazamento.cjs
```

- `smoke.mjs`: gera sites de vários nichos e níveis e procura erros.
- `clicar-tudo.cjs`: clica em todos os botões do Forja (criar, editor, janelas) e mostra qualquer erro.
- `varredura.cjs`: gera 100 sites, abre como publicados no computador e no celular e procura erros, textos quebrados ("undefined", "{nome}") e página mais larga que a tela.
- `partes.cjs`: cria pela tela as combinações das 4 partes (só site, só app, só sistema, só banco de dados, as 4 juntas…) e confere cada resultado.
- `app-completo.cjs` (rode depois do `partes.cjs`): o app com as 4 partes conversando com uma planilha simulada (`planilha-simulada.cjs`): cadastros, avisos, aviso no e-mail, equipe e “Pedir acesso”.
- `app-social.cjs`: duas pessoas em dois celulares usando o app social com a planilha simulada (conversa, foto, visto, grupo, mural, curtida, comentário, notificações, perfil).
- `planilha-social.cjs`: 40 conferências do código da planilha (permissões, privacidade, grupos, mural).
- `perguntas.cjs`: as perguntas do Forja e se as respostas entram no app criado.
- `bancos.cjs`: dois bancos de dados salvos, escolher e trocar.
- `google-maps.cjs`: cola a ficha do Google Maps com fotos → site + sistema; depois outro negócio (nada do anterior passa).
- `divulgar.cjs`: os botões de divulgar depois de publicar.
- `supabase.cjs` / `supabase-ui.cjs`: o banco no Supabase (função, tela e app). `FORJA_MOTOR=supabase` roda os testes sociais da planilha contra o Supabase.
- `rotulos.cjs`: cada tipo (site, app, sistema, banco) usa o texto certo nos botões e na janela de publicar.
- `modelo-pronto.cjs`: app, sistema e banco de dados em branco saem completos pelo tipo de negócio (7 negócios, inclusive um que o Forja não conhece), criando direto e sem aviso velho.
- `vazamento.cjs`: nada do negócio anterior vaza para o próximo (site da escola → app de advocacia; boutique, casamento, jogos, barbearia em sequência).
- `trava.cjs`: o link real travado até o cliente pagar o Pix (só a tela de pagamento vai para o ar; liberar publica o site; a tela do cliente abre sozinha).
- `ia-varias.cjs`: várias IAs (Gemini, Groq, OpenRouter, ChatGPT) simuladas: reconhecer a chave, escolher o modelo e passar para a reserva.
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
- `banco-reserva.cjs`: o banco principal cai e o agendamento vai para o reserva (as perguntas do Forja aparecem; rode com elas puladas ou responda).

Se aparecer **no errors** em tudo, pode usar.

## 7. Exemplo: criar um nicho novo

Em `js/niches.js`, procure a linha da Pizzaria:

```js
{ label: 'Pizzaria', a: 'food', kw: ['pizzaria', 'pizza'], style: 'vibrante', over: { hero: { titles: ['…'] } } },
```

Copie a linha, cole embaixo e troque:

- `label`: o nome do nicho;
- `a`: o tipo de negócio parecido (`food`, `health`, `beauty`, `education`, `fitness`, `retail`…);
- `kw`: as palavras que a pessoa escreve (sem acento);
- `style`: o estilo (`luxo`, `cinematico`, `minimal`, `editorial`, `tech`, `vibrante`, `organico`, `corporativo`, `artistico`);
- `titles`: os títulos da capa.

Salve, abra o `index.html` e crie um site com esse nicho para ver.

## 8. Dicas para pedir ajuda a uma IA grátis

- Mande **só o arquivo** que precisa mudar (não o projeto inteiro) e diga onde fica, usando a tabela do item 3.
- Peça: "mude só isto e me devolva o arquivo inteiro".
- Teste com o `index.html` e rode os testes do item 6 antes de gerar o `forja.html`.
