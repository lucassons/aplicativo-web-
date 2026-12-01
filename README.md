# NEXUS AI INFLUENCERS

Estúdio **privado** de influenciadores virtuais gerados por IA. Com ele você cria personagens fictícios **adultos (18+)**, salva a identidade visual de cada um, gera imagens consistentes por um provedor de IA configurável e organiza conteúdos e campanhas de afiliados.

> Website responsivo (com manifesto PWA), feito para um único usuário: o proprietário. Não é app de loja (Android/iOS) e não tem funções sociais públicas.

---

## Sumário
1. [Funcionalidades](#funcionalidades)
2. [Tecnologias](#tecnologias)
3. [Arquitetura](#arquitetura)
4. [Estrutura de pastas](#estrutura-de-pastas)
5. [Como executar (desenvolvimento)](#como-executar-desenvolvimento)
6. [Variáveis de ambiente](#variáveis-de-ambiente)
7. [Autenticação do proprietário](#autenticação-do-proprietário)
8. [Banco de dados](#banco-de-dados)
9. [Armazenamento de imagens](#armazenamento-de-imagens)
10. [Provedor de IA (geração de imagens)](#provedor-de-ia-geração-de-imagens)
11. [Produção e deploy](#produção-e-deploy)
12. [Testes](#testes)
13. [Segurança](#segurança)
14. [Funcionalidades pendentes e próximos passos](#funcionalidades-pendentes-e-próximos-passos)

Documentos complementares: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) (arquitetura e referência da API) e [`PROJECT_HANDOFF.md`](PROJECT_HANDOFF.md) (estado atual e guia para a próxima IA/desenvolvedor).

---

## Funcionalidades

| Área | O que já funciona |
|---|---|
| **Dashboard** | Totais reais do banco: influenciadores ativos e arquivados, imagens geradas e enviadas, conteúdos por status, campanhas por status. Também mostra personagens editados recentemente, projetos recentes, últimas imagens e atalhos. |
| **Influenciadores** | Biblioteca com busca, filtro por nicho e status. Ações: criar, editar, ver perfil, duplicar, arquivar/restaurar e excluir com confirmação (opção de apagar as imagens junto). |
| **Criador** | Assistente em 6 etapas: perfil, rosto, cabelo, corpo e estilo, foto e personalidade, revisão. Tem prévia ilustrativa vetorial em tempo real, prévia do prompt, rascunho automático, validação por etapa e idade mínima de 18 anos. |
| **Ficha de identidade** | Montada a partir dos atributos salvos e reutilizada em toda geração: rosto, aparência, cabelo, olhos, estilo, fotografia, notas de identidade e imagens de referência autorizadas. |
| **Geração de imagens** | Serviço no backend que monta o prompt, anexa referências, chama o provedor (Gemini ou OpenAI), valida, salva e associa a imagem ao personagem, conteúdo e campanha. Registra histórico, inclusive de falhas. **Sem chave configurada, nada é simulado.** |
| **Galeria privada** | Filtros por personagem, campanha, origem e referência. Visualização ampliada, dados da geração (prompt, modelo, duração), associação a personagem e campanha, marcação de referência, definição de imagem principal, download e exclusão. Upload de imagem exige confirmação de autorização. |
| **Conteúdo** | Galeria de conteúdos por personagem e campanha, com título, descrição, prompt, imagem, categoria e status (Rascunho, Em produção, Concluído, Arquivado). Permite gerar a imagem direto do conteúdo. |
| **Afiliados** | Cadastro manual de campanhas: produto, marca, categoria, link (validado), personagem, descrição e status (Planejada, Em produção, Publicada, Encerrada). Não há métricas inventadas. |
| **Configurações** | Tema escuro/claro/sistema, cor de destaque e reduzir animações. Provedor de IA: status, chave mascarada, modelo, provedor ativo e teste de conexão. Também mostra o status das integrações, troca de senha, sessões ativas e backup JSON. |

---

## Tecnologias

- **TypeScript** em todo o projeto (monorepo com *npm workspaces*).
- **Frontend:** React 19, Vite 7, Tailwind CSS 4, TanStack Query 5, React Router 7, lucide-react (ícones), fontes Inter e Sora auto-hospedadas.
- **Backend:** Node.js 20+ com [Hono](https://hono.dev) (`@hono/node-server`).
- **Banco:** SQLite via `better-sqlite3`, com migrações versionadas.
- **Validação:** Zod 4, com os mesmos schemas no frontend e no backend (pacote `@nexus/shared`).
- **IA:** Google Gemini (geração nativa de imagens) e OpenAI Images (`gpt-image-*`), chamados **somente pelo backend**.
- **Testes:** Vitest (40 testes de API, autenticação, geração com provedores simulados, validação e prompt).

---

## Arquitetura

```
Navegador (React SPA)  ──cookie httpOnly──▶  Backend Hono (Node)
                                              ├─ Autenticação do proprietário (sessões)
                                              ├─ API REST /api/*
                                              ├─ Serviço de geração ──▶ Gemini / OpenAI (chaves no .env)
                                              ├─ SQLite (data/nexus.db)
                                              └─ Armazenamento privado (data/images/)
```

- O frontend **nunca** fala com provedores de IA e não tem chaves.
- Imagens são servidas por `/api/images/:id/file`, **somente com sessão válida**.
- Em produção, o próprio backend serve o frontend compilado (um único processo e uma única porta).
- Detalhes, fluxo de geração, modelo de dados e lista de endpoints: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

---

## Estrutura de pastas

```
.
├── shared/                 # @nexus/shared — usado por frontend e backend
│   ├── src/options.ts      # catálogo de opções do Criador (ids, rótulos pt-BR, trechos de prompt)
│   ├── src/schemas.ts      # schemas Zod (validação única para front e back)
│   ├── src/prompt.ts       # ficha de identidade + montagem do prompt visual
│   ├── src/types.ts        # tipos dos DTOs da API
│   └── src/defaults.ts     # valores iniciais do Criador
├── server/                 # @nexus/server — API privada
│   ├── src/index.ts        # inicialização do servidor HTTP
│   ├── src/app.ts          # montagem do app (segurança, rotas, estáticos, erros)
│   ├── src/bootstrap.ts    # injeção de dependências (db, storage, provedores...)
│   ├── src/config.ts       # leitura/validação das variáveis de ambiente
│   ├── src/auth/           # senha (scrypt), sessões, limite de tentativas
│   ├── src/middleware/     # autenticação, proteção de origem (CSRF), no-store
│   ├── src/db/             # conexão SQLite e migrações
│   ├── src/repositories/   # acesso a dados por entidade
│   ├── src/routes/         # rotas REST
│   ├── src/services/       # serviço de geração de imagens
│   ├── src/providers/      # adaptadores Gemini/OpenAI + registro do provedor ativo
│   ├── src/storage/        # interface de armazenamento + driver de disco local
│   ├── src/integrations/   # contratos preparados (afiliados)
│   ├── src/scripts/        # CLI owner:setup
│   └── test/               # testes de API (Vitest)
├── client/                 # @nexus/client — interface web
│   ├── public/             # manifesto PWA, ícones, robots.txt
│   └── src/
│       ├── pages/          # Dashboard, Influenciadores, Perfil, Criador, Galeria, Conteúdo, Afiliados, Configurações, Login
│       ├── components/     # UI reutilizável, layout, diálogos (gerar, upload, imagem), prévia ilustrativa
│       ├── lib/            # cliente HTTP, hooks de dados (React Query), formatação
│       └── providers/      # tema e notificações (toasts)
├── docs/ARCHITECTURE.md
├── PROJECT_HANDOFF.md
├── .env.example
└── package.json            # scripts da raiz
```

---

## Como executar (desenvolvimento)

**Requisitos:** Node.js **20.19+** (recomendado 22 LTS) e npm 10+.

```bash
# 1. Instalar dependências
npm install

# 2. Criar o arquivo de ambiente
cp .env.example .env          # Windows: copy .env.example .env

# 3. Criar o proprietário (usuário + senha) — pergunta no terminal
npm run owner:setup

# 4. Subir backend (8787) + frontend (5173)
npm run dev
```

Abra **http://localhost:5173** e entre com o usuário criado.

> Para acessar pelo celular na mesma rede durante o desenvolvimento, rode o Vite com `--host` (`npm run dev -w client -- --host 0.0.0.0`) e acesse pelo IP do computador. Para uso real no celular, prefira o deploy com HTTPS (veja abaixo).

### Scripts úteis

| Comando | O que faz |
|---|---|
| `npm run dev` | Backend (tsx watch) + frontend (Vite) juntos |
| `npm run build` | Compila o frontend (`client/dist`) e empacota o backend (`server/dist`) |
| `npm start` | Inicia o servidor de produção (serve API + frontend) |
| `npm run owner:setup` | Cria o proprietário. Com `-- --reset`, redefine usuário e senha e encerra as sessões |
| `npm test` | Roda os testes (Vitest) |
| `npm run typecheck` | Checagem de tipos de todos os pacotes |
| `npm run check` | typecheck + testes + build |

---

## Variáveis de ambiente

Todas ficam no arquivo **`.env` na raiz** (nunca versionado). Modelo completo: [`.env.example`](.env.example).

| Variável | Padrão | Descrição |
|---|---|---|
| `NODE_ENV` | `development` | `production` em produção |
| `HOST` | `127.0.0.1` | Use `0.0.0.0` em contêiner/servidor |
| `PORT` | `8787` | Porta HTTP |
| `DATA_DIR` | `./data` | Pasta privada do banco e das imagens |
| `SETUP_TOKEN` | — | Habilita criar o proprietário pelo navegador (mínimo de 16 caracteres). Remova depois de usar |
| `COOKIE_SECURE` | `auto` | `auto` liga o atributo *Secure* em produção (exige HTTPS) |
| `SESSION_TTL_DAYS` | `30` | Validade da sessão (renovada com o uso) |
| `TRUST_PROXY` | `false` | `true` atrás de proxy reverso (usa `X-Forwarded-For` e `X-Forwarded-Host`) |
| `APP_ORIGINS` | — | Origens extras aceitas em requisições de escrita (separadas por vírgula) |
| `MAX_UPLOAD_MB` | `10` | Limite de upload de imagem |
| `IMAGE_PROVIDER` | — | `gemini`, `openai` ou `none`. Vazio usa o primeiro provedor com chave |
| `IMAGE_GENERATION_TIMEOUT_MS` | `180000` | Tempo máximo de uma geração |
| `GEMINI_API_KEY` | — | Chave do Google AI Studio |
| `GEMINI_IMAGE_MODEL` | `gemini-2.5-flash-image` | Modelo de imagem do Gemini |
| `OPENAI_API_KEY` | — | Chave da OpenAI |
| `OPENAI_IMAGE_MODEL` | `gpt-image-1` | Modelo de imagem da OpenAI |
| `OPENAI_IMAGE_QUALITY` | `auto` | `low`, `medium`, `high` ou `auto` |

---

## Autenticação do proprietário

A plataforma tem **um único usuário: o proprietário**. Não existe senha fixa no código.

- **Opção 1 (recomendada), pelo terminal do servidor:** `npm run owner:setup`. Em produção, depois do build, `node server/dist/owner-setup.js`.
  - Modo não interativo: `echo -n 'sua-senha' | npm run owner:setup -- --username dono --password-stdin`
  - Para redefinir: `npm run owner:setup -- --reset`
- **Opção 2, pelo navegador:** defina `SETUP_TOKEN` no `.env` (gere com `openssl rand -hex 24`) e reinicie. Na primeira visita aparece a tela de configuração, que pede o token. Ela só funciona enquanto não existir proprietário. **Depois, remova o `SETUP_TOKEN`.**

Como funciona por dentro: a senha é guardada com hash **scrypt**. A sessão usa um token aleatório de 256 bits em cookie `httpOnly`, `SameSite=Strict` e `Secure` em produção, e no banco fica só o hash SHA-256 do token. Há limite de tentativas de login (por IP e global), proteção de origem contra CSRF, troca de senha que encerra as outras sessões e lista de sessões ativas.

---

## Banco de dados

- **SQLite** em `DATA_DIR/nexus.db`, com modo WAL e chaves estrangeiras ativas.
- As migrações ficam em `server/src/db/migrations.ts` e são aplicadas automaticamente na inicialização (versão em `PRAGMA user_version`).
- Para evoluir o schema, **adicione** uma nova migração ao final do array. Nunca edite uma migração já aplicada.
- Tabelas: `owner`, `sessions`, `influencers`, `images`, `generations`, `contents`, `campaigns`, `settings`.
- **Backup:** pare o servidor e copie a pasta `data/` inteira. A tela Configurações → Dados também exporta um JSON, sem senhas, sessões ou chaves.

> Para trocar por PostgreSQL, Firestore ou Supabase no futuro, reimplemente os arquivos de `server/src/repositories/`. As rotas e os serviços dependem só dessas funções.

---

## Armazenamento de imagens

- Os arquivos ficam em `DATA_DIR/images/AAAA/MM/<uuid>.<ext>`, com permissões restritas, **fora** de qualquer pasta pública.
- São servidos apenas por `GET /api/images/:id/file`, com sessão válida, `Cache-Control: private` e `nosniff`.
- O tipo real do arquivo é detectado pelos *magic bytes*. Só PNG, JPEG e WEBP são aceitos; SVG e HTML nunca.
- Para usar nuvem (Google Cloud Storage, S3, Firebase Storage), implemente a interface `StorageDriver` (`server/src/storage/types.ts`) e troque a instância em `server/src/bootstrap.ts`. Mantenha o bucket **privado** e continue servindo pelo backend (ou por URLs assinadas de curta duração).

---

## Provedor de IA (geração de imagens)

A geração acontece **somente no backend**. Sem chave configurada, a interface mostra o aviso "Geração de imagens não configurada", o botão de gerar fica desativado e **nenhuma imagem é simulada**.

### Google Gemini (recomendado)
1. Crie uma chave em **https://aistudio.google.com/apikey**.
2. No `.env`: `GEMINI_API_KEY=...` (e, se quiser, `GEMINI_IMAGE_MODEL=...`).
3. Reinicie o servidor e use **Configurações → Provedor → Testar conexão**.

O adaptador usa `POST https://generativelanguage.googleapis.com/v1beta/models/{modelo}:generateContent` com `responseModalities: ["TEXT","IMAGE"]` e `imageConfig.aspectRatio`. Envia até 3 imagens de referência como `inlineData`.

### OpenAI
1. Crie uma chave em **https://platform.openai.com/api-keys**.
2. No `.env`: `OPENAI_API_KEY=...` (opcionalmente `OPENAI_IMAGE_MODEL` e `OPENAI_IMAGE_QUALITY`).

Sem referências, usa `POST /v1/images/generations`. Com referências, usa `POST /v1/images/edits` (multipart, campo `image[]`, até 4 imagens).

### Consistência do personagem
Toda geração usa a **ficha de identidade** salva. As imagens marcadas como **referência** são enviadas junto, o que aumenta a semelhança, mas **nenhum modelo garante rosto idêntico** em todas as imagens. A interface informa isso ao usuário.

### Importante
- Os adaptadores seguem o formato REST documentado pelos provedores e estão cobertos por testes com `fetch` simulado. **Ainda não foram executados contra as APIs reais** neste ambiente, porque nenhuma chave foi fornecida. Ao configurar a sua chave, rode **Testar conexão** e uma geração de teste. Se a API mudou, ajuste `server/src/providers/gemini.ts` ou `openai.ts`.
- A geração é cobrada pelo provedor na sua conta.
- Para adicionar outro provedor (Imagen, Stability, Replicate...), implemente `ImageProvider` (`server/src/providers/types.ts`) e registre-o em `registry.ts`.

---

## Produção e deploy

```bash
npm ci
npm run build
NODE_ENV=production HOST=0.0.0.0 PORT=8787 npm start
```

Requisitos de hospedagem:
- **Disco persistente** para `DATA_DIR`, onde ficam o banco e as imagens. Plataformas sem disco persistente (como o Cloud Run padrão) perdem os dados ao reiniciar. Nesse caso, use um volume ou troque o storage e o banco por serviços gerenciados.
- **HTTPS obrigatório** em produção, para o cookie *Secure* funcionar. Atrás de proxy (Nginx, Caddy, Render, Railway, Fly.io), defina `TRUST_PROXY=true`.
- **Uma instância só.** O limite de tentativas de login fica em memória e o SQLite é local.
- Opções que atendem esses requisitos: VPS com Caddy/Nginx, Fly.io com volume, Railway com volume, Render com disco persistente.

**PWA:** já existem manifesto e ícones, então o site pode ser "instalado" pelo Chrome do Android (*Adicionar à tela inicial*) quando servido em HTTPS. Não há service worker, de propósito: dados privados não ficam em cache offline.

---

## Testes

```bash
npm test              # 40 testes (Vitest)
npm run typecheck     # tipos de shared, server e client
npm run check         # tudo + build
```

O que é coberto:
- **Autenticação:** configuração com token, login, limite de tentativas, cookie seguro, hash da sessão, CSRF, troca de senha e proteção de todas as rotas privadas e arquivos.
- **Domínio:** CRUD de personagens, duplicar, arquivar, buscar, regra de idade mínima, upload validado, galeria, associação de imagens, conteúdos, campanhas, dashboard, preferências, backup sem segredos e estado do sistema.
- **Geração:** mensagem sem provedor (sem simulação), Gemini com referências, OpenAI com `generations` e `edits`, bloqueio de segurança, chave inválida, resposta sem imagem, chave mascarada e troca de provedor.
- **Utilitários:** detecção de PNG, JPEG e WEBP, ficha de identidade e prompt.

A interface foi verificada manualmente com Playwright em desktop (1440×900) e celular (Pixel 7): fluxo completo, sem erros de console e sem rolagem horizontal.

---

## Segurança

- Chaves de API **apenas** no `.env` do servidor. A interface mostra só os 4 últimos caracteres.
- Todas as rotas `/api/*` exigem sessão, exceto `health`, `auth/status`, `auth/login`, `auth/setup` e `auth/logout`.
- Os cabeçalhos incluem CSP restritiva, `X-Frame-Options`, `Referrer-Policy`, `noindex`, `Cache-Control: no-store` na API e HSTS.
- Toda entrada é validada com Zod no backend. Há limite de tamanho do corpo e do upload.
- O repositório **não contém** dados nem segredos: `data/` e `.env` estão no `.gitignore`.
- Personagens são sempre **fictícios e adultos**: idade mínima validada no banco, na API e na interface, e o prompt inclui regras de conteúdo seguro e de não semelhança com pessoas reais.

---

## Funcionalidades pendentes e próximos passos

Veja a lista priorizada em [`PROJECT_HANDOFF.md`](PROJECT_HANDOFF.md#próximas-etapas-recomendadas).
