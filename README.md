# NEXUS AI INFLUENCERS

Estúdio **privado** de influenciadores virtuais gerados por IA. Crie personagens **fictícios e adultos (18+)**, salve a ficha de identidade visual de cada um, gere imagens com um provedor de IA configurável e organize conteúdos e campanhas de afiliados — tudo em um website responsivo, acessível apenas pelo proprietário.

> Website (não é app Android/iOS). Funciona em computador, tablet e celular; já tem manifesto para ser instalado como PWA privada no futuro.

---

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Como executar](#como-executar)
- [Primeiro acesso](#primeiro-acesso-conta-do-proprietário)
- [Configurar a geração de imagens](#configurar-a-geração-de-imagens)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Scripts](#scripts)
- [Testes](#testes)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Banco de dados e armazenamento](#banco-de-dados-e-armazenamento-de-imagens)
- [Publicação (deploy)](#publicação-deploy)
- [Segurança](#segurança)
- [Pendências e próximos passos](#pendências-e-próximos-passos)

Documentação complementar: [`PROJECT_HANDOFF.md`](PROJECT_HANDOFF.md) · [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · [`docs/AI_PROVIDERS.md`](docs/AI_PROVIDERS.md) · [`docs/SECURITY.md`](docs/SECURITY.md) · [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)

---

## Funcionalidades

| Área | O que já funciona |
| --- | --- |
| **Dashboard** | Totais reais de influenciadores, imagens, conteúdos e campanhas; personagens editados recentemente; projetos recentes; imagens recentes; atalhos; aviso quando a geração não está configurada. |
| **Influenciadores** | Biblioteca privada com busca e filtro (ativos/arquivados/todos). Criar, editar, visualizar perfil, duplicar, arquivar/restaurar e excluir (com confirmação e opção de apagar as imagens). |
| **Criador** | Assistente em 6 etapas (identidade → rosto → cabelo → corpo e estilo → personalidade/fotografia → revisão), com prévia esquemática ao vivo, descrição livre, ficha de identidade e prévia do prompt. “Salvar e gerar imagem”. |
| **Ficha de identidade** | Salva por personagem e reutilizada em toda geração: rosto, aparência geral, cabelo, olhos, estilo visual, fotografia, descrição de identidade e imagens de referência **autorizadas**. |
| **Geração de imagens** | Serviço no backend: ficha → prompt → provedor (Google Gemini/Imagen ou OpenAI) → validação → biblioteca privada → associação ao personagem/campanha/conteúdo. Sem provedor configurado, **nada é simulado**: a interface explica como configurar. |
| **Galeria privada** | Filtros por personagem, campanha e tipo; visualização ampliada; informações da geração (provedor, modelo, prompt, referências); associar a personagem/campanha; marcar referência; definir imagem principal; baixar; excluir. Envio de imagens próprias. |
| **Conteúdo** | Itens com título, personagem, campanha, descrição, prompt, imagem, categoria e status (Rascunho, Em produção, Concluído, Arquivado). Visualização em galeria ou agrupada por personagem/campanha. Gerar imagem direto do conteúdo. |
| **Afiliados** | Cadastro manual de campanhas (produto, marca, categoria, link, rede, personagem, descrição, status Planejada/Em produção/Publicada/Encerrada). **Sem métricas inventadas** e sem publicação automática. Estrutura pronta para conectores futuros. |
| **Configurações** | Tema (escuro/claro/sistema), cor de destaque, formato padrão; provedor de IA ativo, modelo e “Testar conexão”; status das integrações (chave mascarada); troca de senha; encerrar outras sessões; uso do banco/armazenamento; exportar metadados em JSON. |
| **Segurança** | Conta única do proprietário, sessão em cookie HttpOnly, rotas privadas, CSRF, CSP, limite de tentativas, imagens servidas só com sessão, chaves apenas no servidor. |

---

## Tecnologias

- **TypeScript** em todo o projeto.
- **Frontend:** React 19, React Router 7, TanStack Query 5, Vite 8, CSS próprio com design tokens (sem framework de UI), ícones `lucide-react`, fontes Inter e Space Grotesk servidas localmente (`@fontsource`).
- **Backend:** Node.js ≥ 22.13, [Hono](https://hono.dev) + `@hono/node-server`, validação com **zod** (schemas compartilhados com o frontend).
- **Banco:** SQLite embutido no Node (`node:sqlite`) — sem dependências nativas para compilar.
- **Imagens:** armazenamento local privado (fora de qualquer pasta pública), atrás de uma interface `StorageDriver` substituível.
- **Testes:** Vitest (API, segurança, provedores com `fetch` simulado, prompt e utilitários).

---

## Como executar

Pré-requisito: **Node.js 22.13 ou superior** (`node --version`).

```bash
# 1. Instalar dependências
npm install

# 2. Criar o arquivo de configuração
cp .env.example .env
#    → edite .env e defina OWNER_SETUP_TOKEN (e, se quiser, GEMINI_API_KEY)

# 3. Desenvolvimento (backend em :8787 + frontend em :5173 com recarga automática)
npm run dev
#    abra http://localhost:5173

# 4. Produção (um único servidor serve API + site)
npm run build
NODE_ENV=production npm start
#    abra http://localhost:8787
```

Para abrir pelo celular na mesma rede Wi‑Fi em desenvolvimento, use o endereço “Network” que o Vite mostra no terminal. Em produção, publique com HTTPS (veja [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)).

## Primeiro acesso (conta do proprietário)

A plataforma tem **uma única conta**: a do proprietário. Não existe senha fixa no código. Duas formas de criá-la:

1. **Pela web:** defina `OWNER_SETUP_TOKEN` no `.env` (mínimo 16 caracteres), reinicie o servidor e abra o site. Informe o token, escolha usuário e senha (mín. 10 caracteres). Gere um token com:
   ```bash
   node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"
   ```
2. **Pelo terminal do servidor:** `npm run owner:reset` (também serve para **redefinir a senha** esquecida; encerra todas as sessões).

Depois de criada, a conta não pode ser recriada pela web — o token pode ser removido do `.env`.

## Configurar a geração de imagens

1. Crie uma chave em **Google AI Studio** → <https://aistudio.google.com/apikey> (ou uma chave da OpenAI).
2. No `.env` do servidor: `GEMINI_API_KEY=...` (ou `OPENAI_API_KEY=...`).
3. Reinicie o servidor → **Configurações** → selecione o provedor → **Testar conexão**.

Modelo padrão: `gemini-2.5-flash-image`, que aceita **imagens de referência** (ajuda a manter o mesmo rosto). Detalhes, custos, limitações de consistência e como adicionar outros provedores: [docs/AI_PROVIDERS.md](docs/AI_PROVIDERS.md).

> As integrações com Gemini/Imagen e OpenAI foram implementadas conforme a documentação pública das APIs REST e testadas com respostas simuladas. **Elas ainda não foram validadas com uma chave real** — faça o teste de conexão e uma geração ao configurar.

## Variáveis de ambiente

| Variável | Padrão | Descrição |
| --- | --- | --- |
| `NODE_ENV` | `development` | `production` faz o backend servir o frontend compilado. |
| `PORT` / `HOST` | `8787` / `127.0.0.1` | Porta e interface. Use `HOST=0.0.0.0` em Docker/rede. |
| `DATA_DIR` | `./data` | Pasta privada com `nexus.db` e `media/`. **Faça backup.** |
| `OWNER_SETUP_TOKEN` | — | Token para criar a conta pela web no primeiro acesso (≥ 16 caracteres). |
| `SESSION_TTL_DAYS` | `30` | Validade da sessão (renovada com o uso). |
| `COOKIE_SECURE` | `auto` | `auto` (Secure em HTTPS), `always` ou `never`. |
| `TRUST_PROXY` | `false` | `true` apenas atrás de um proxy reverso seu (usa `X-Forwarded-*`). |
| `MAX_UPLOAD_MB` | `10` | Tamanho máximo de upload. |
| `IMAGE_PROVIDER` | automático | `none`, `gemini` ou `openai`. Vazio = primeiro provedor com chave. |
| `GEMINI_API_KEY` / `GEMINI_IMAGE_MODEL` | — / `gemini-2.5-flash-image` | Google Gemini / Imagen. |
| `OPENAI_API_KEY` / `OPENAI_IMAGE_MODEL` | — / `gpt-image-1` | OpenAI Images. |
| `GENERATION_TIMEOUT_MS` | `120000` | Tempo máximo por geração. |

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Backend (`tsx watch`) + frontend (Vite) com recarga automática. |
| `npm run build` | Compila frontend (`dist/client`) e backend (`dist/server/index.js`). |
| `npm start` | Inicia o servidor compilado (use com `NODE_ENV=production`). |
| `npm test` | Executa a suíte de testes (Vitest). |
| `npm run typecheck` | Checagem de tipos do backend e do frontend. |
| `npm run check` | Typecheck + testes + build (use antes de publicar). |
| `npm run owner:reset` | Cria ou redefine a conta do proprietário pelo terminal. |

## Testes

```bash
npm test          # 59 testes
npm run check     # typecheck + testes + build
```

Cobertura atual: autenticação (configuração inicial, login, bloqueio por tentativas, troca de senha, logout), CSRF e cabeçalhos de segurança, CRUD de personagens (validação de idade ≥ 18, termos proibidos, identificador único, duplicar/arquivar/excluir), upload privado (detecção real do formato, autorização de referência, acesso negado sem sessão), geração (sem provedor = erro explicativo; com provedor simulado = ficha + referências + salvamento; falhas registradas), contrato das APIs Gemini/Imagen/OpenAI com `fetch` simulado, conteúdos, campanhas, dashboard, configurações (chave nunca exposta) e exportação.

A interface foi verificada manualmente com Playwright em desktop (1440×900) e celular Android (Pixel 7): fluxo completo de primeiro acesso → criador → perfil → upload → galeria → campanha → conteúdo → configurações, sem erros no console e sem rolagem horizontal.

## Estrutura de pastas

```
client/                 Frontend (React + Vite)
  index.html            HTML base (CSP-friendly, sem scripts inline)
  public/               Manifesto PWA, ícone, robots.txt, theme-init.js
  src/
    App.tsx             Rotas + portão de autenticação
    components/         Componentes reutilizáveis (UI, modais, prévia, galeria, geração)
    pages/              Páginas (Dashboard, Influenciadores, Criador, Galeria, Conteúdo, Afiliados, Configurações)
    lib/                Cliente da API, hooks de dados, formatação, tema
    styles/             tokens.css, base.css, layout.css, components.css, pages.css
server/                 Backend (Hono)
  index.ts              Ponto de entrada
  app.ts                Middlewares, rotas, SPA, tratamento de erros
  context.ts            Injeção de dependências (repositórios + serviços)
  config.ts             Leitura das variáveis de ambiente
  db/database.ts        SQLite + migrações
  repositories/         Acesso a dados (único lugar com SQL)
  services/             Autenticação, mídia, geração de imagens
  providers/            Provedores de IA (Gemini/Imagen, OpenAI) + contrato
  storage/local.ts      Armazenamento privado de imagens
  integrations/         Contrato para redes de afiliados (futuro)
  routes/               Endpoints da API
  scripts/              owner-reset (CLI)
shared/                 Código compartilhado frontend/backend
  options.ts            Catálogo de opções do criador (rótulos pt-BR + prompt em inglês)
  schemas.ts            Validação zod
  prompt.ts             Ficha de identidade + construtor de prompt
  safety.ts             Regras 18+ / termos proibidos
  types.ts              Tipos das respostas da API
tests/                  Testes (Vitest)
docs/                   Arquitetura, provedores de IA, segurança, deploy
scripts/                dev.mjs, build-server.mjs
```

## Banco de dados e armazenamento de imagens

- **Banco:** `DATA_DIR/nexus.db` (SQLite, modo WAL). Migrações automáticas na inicialização (`server/db/database.ts`, controladas por `PRAGMA user_version`).
- **Imagens:** `DATA_DIR/media/AAAA/MM/<id>.<ext>`, com permissão `600`. Só são entregues por `GET /api/media/:id/file`, que exige sessão.
- **Backup:** copie a pasta `DATA_DIR` inteira (com o servidor parado ou usando a cópia de segurança do SQLite). Em **Configurações → Exportar** você baixa os metadados em JSON.
- **Trocar por nuvem (futuro):** implemente `StorageDriver` (ex.: Google Cloud Storage) e/ou novos repositórios (ex.: Postgres/Supabase/Firestore). Rotas e serviços não precisam mudar. Ver [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Publicação (deploy)

Requisito: um servidor Node com **disco persistente** (o SQLite e as imagens ficam em disco). Opções e passo a passo (VPS/Google Compute Engine com Docker, Railway/Fly/Render com volume, HTTPS com Caddy) em [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Há um `Dockerfile` pronto (ainda não testado neste ambiente — veja o handoff).

> GitHub Pages **não serve**: é hospedagem estática e não pode guardar chaves nem executar o backend.

## Segurança

Resumo (detalhes em [docs/SECURITY.md](docs/SECURITY.md)):

- Conta única; senha com hash **scrypt**; sessão aleatória de 256 bits em cookie `HttpOnly` + `SameSite=Strict` (+ `Secure` em HTTPS); no banco fica só o SHA‑256 do token.
- Todas as rotas de dados e imagens exigem sessão; sem endpoint administrativo aberto.
- Proteção CSRF (cabeçalho obrigatório + checagem de origem), CSP restritiva, `X-Frame-Options: DENY`, `noindex`.
- Limite de 5 tentativas de login por IP a cada 15 min.
- Validação de todas as entradas com zod; uploads verificados pelo conteúdo real (PNG/JPEG/WEBP), com limite de tamanho.
- Chaves de API somente em variáveis de ambiente do servidor; a interface mostra apenas os 4 últimos caracteres.
- Apenas personagens adultos fictícios: idade mínima 18 (validada no frontend, backend e banco), bloqueio de termos que remetem a menores, regras no prompt e confirmação de autorização para imagens de referência.

## Pendências e próximos passos

Lista completa e priorizada em [`PROJECT_HANDOFF.md`](PROJECT_HANDOFF.md#funcionalidades-pendentes). Destaques: validar as integrações de IA com chave real, service worker para PWA, armazenamento em nuvem, conectores de redes de afiliados, 2FA, testes de interface automatizados.
