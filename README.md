# Forja: gerador de sites para qualquer nicho

Forja é um aplicativo web que cria sites completos para **qualquer nicho do mundo**, em quatro níveis: **Básico, Intermediário, Avançado e Personalizado**. Todo site gerado tem o botão **"Editar site"**: dá para mudar textos, imagens, cores, fontes, seções e efeitos, ou pedir mudanças à IA em linguagem natural.

As técnicas visuais foram tiradas dos 9 vídeos de referência (sites premiados mostrados no TikTok) e viraram estilos, seções e efeitos que o gerador combina sozinho.

---

## Como usar

1. Baixe ou clone este repositório.
2. Abra o arquivo **`index.html`** no navegador (Chrome, Edge, Firefox ou Safari). Não precisa instalar nada nem rodar servidor.
3. Digite o nicho (ex.: *resort de esqui*, *barbearia*, *marca de energético*, *escola de surf*), escolha o nível e o estilo, preencha os dados do negócio (opcional) e clique em **Gerar site**.
4. No estúdio, clique em **Editar site** para ajustar tudo. Depois use **Exportar → Baixar site (.html)**.

> Para usar o próprio app pela internet, ative o GitHub Pages neste repositório (Settings → Pages → branch) e abra o endereço gerado.

---

## Níveis

| Nível | O que vem |
|---|---|
| **Básico** | Página única e rápida: capa, sobre, serviços e contato, com animações suaves e botão de WhatsApp. |
| **Intermediário** | Site completo: números animados, galeria, depoimentos, perguntas frequentes, chamada final e cardápio, planos ou etapas, conforme o nicho. Parallax e zoom na capa. |
| **Avançado** | Nível agência: história cinematográfica no scroll, seletor interativo ou produto com anéis HUD, galeria 3D curva, faixa de texto gigante, tela de abertura, cursor personalizado, botões magnéticos, cartões 3D, fibras de luz e cores por seção. |
| **Personalizado** | Você escolhe cada seção e efeito, suas cores e fontes. Com IA, descreve o que quiser. |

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

## Botão "Editar site"

- **Clique em qualquer texto** do site para escrever direto nele.
- **Clique em qualquer imagem** para trocar: enviar do celular ou computador, colar um link, escolher do banco ou buscar.
- **Painel de seções**: reordenar (arrastando ou com as setas), ocultar, duplicar, excluir, adicionar novas seções e editar cada campo.
- **Design**: estilo, paleta, cores uma a uma, fontes, maiúsculas, formato dos botões, arredondamento, escurecimento e filtro das fotos, nível do site e CSS personalizado.
- **Efeitos**: liga e desliga os 13 efeitos.
- **Negócio**: nome, WhatsApp, telefone, e-mail, Instagram e endereço (gera o mapa).
- **IA**: "deixe mais luxuoso", "mude para tons de verde", "adicione uma seção de planos", "traduza para inglês"…
- **Variar**: nova versão completa, só textos, só imagens, outra paleta ou outro estilo.
- **Desfazer/Refazer** (Ctrl+Z / Ctrl+Shift+Z) e **salvamento automático** em "Meus sites".
- Pré-visualização em **computador, tablet e celular**.

## IA (Claude): opcional

1. Crie uma chave em **console.anthropic.com**.
2. No app, vá em **Configurações** e cole a chave. Escolha o modelo (padrão: Claude Opus 5.5) e o esforço. Clique em **Testar conexão**.
3. Ative **"Escrever com IA"** na etapa "Textos com inteligência artificial" do assistente, ou use a aba **IA** no editor.

Como funciona: o app usa o SDK oficial `@anthropic-ai/sdk`, empacotado em `vendor/anthropic-sdk.min.js` e carregado só quando a IA é usada. A resposta vem em streaming, com **saída estruturada (JSON Schema)**, e a IA preenche exatamente as seções do site. O fallback de recusa do servidor (`fallbacks: "default"`) fica ligado nos modelos Opus 5.5 e Sonnet 5.5.

**Privacidade:** a chave fica salva só no seu navegador e vai direto para a Anthropic. Não use em computador compartilhado. O uso da API é cobrado pela Anthropic na sua conta.

## Imagens

Em **Configurações → Imagens**:

- **Banco curado** (padrão): cerca de 200 fotos profissionais gratuitas do Unsplash, separadas por categoria.
- **Unsplash ou Pexels por palavra-chave**: busca a foto exata do nicho. Precisa de uma chave gratuita do serviço.
- **Geradas por IA** (Pollinations, grátis, experimental).
- **Sem fotos**: arte em degradê com as cores do site.

Se uma foto não carregar, o site mostra um degradê bonito com as cores do tema, nunca uma imagem quebrada.

## Exportar e publicar

- **Baixar site (.html)**: um arquivo único e completo, com SEO (título, descrição, Open Graph, dados estruturados), responsivo e acessível (respeita "reduzir movimento").
- **Exportar projeto (.json)**: para continuar editando em outro navegador (use **Meus sites → Importar projeto**).
- **Como publicar**: arraste o arquivo para o **Netlify Drop** (app.netlify.com/drop), ou use GitHub Pages, Vercel ou Cloudflare Pages, com domínio próprio se quiser.

O formulário de contato do site abre o WhatsApp (ou o e-mail) com a mensagem já preenchida.

---

## Estrutura do código

```
index.html            app (assistente, estúdio, meus sites, diálogos)
assets/app.css        visual do app
js/util.js            utilitários (aleatório com semente, cores, armazenamento)
js/icons.js           112 ícones SVG
js/styles.js          9 estilos visuais, paletas e fontes
js/images.js          banco de fotos, busca Unsplash/Pexels, imagens por IA
js/niches.js          30 arquétipos + 94 nichos, detecção de nicho
js/generator.js       níveis, seções, efeitos e montagem do modelo do site
js/renderer.js        modelo → HTML/CSS completo de cada seção
js/runtime.js         efeitos que rodam dentro do site gerado + ponte de edição
js/ai.js              integração com a Claude (SDK oficial)
js/storage.js         projetos salvos (IndexedDB)
js/editor.js          estúdio: pré-visualização, painel, edição direta, histórico
js/app.js             fluxo do app
vendor/anthropic-sdk.min.js   SDK oficial da Anthropic empacotado para o navegador
tests/smoke.mjs       teste automático com Playwright
```

Tudo em JavaScript puro, sem etapa de build: funciona abrindo o `index.html`.

## Testes

```bash
npm install
npx playwright install chromium
npm test
```

O teste gera sites para 20 nichos, alternando os 4 níveis, abre cada um no computador (1366 px) e no celular (390 px), rola a página inteira e falha se houver erro de JavaScript ou rolagem lateral no celular.
