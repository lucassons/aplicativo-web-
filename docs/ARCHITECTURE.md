# Arquitetura — NEXUS AI INFLUENCERS

## Visão geral

Monorepo TypeScript com três pacotes (*npm workspaces*):

| Pacote | Papel |
|---|---|
| `@nexus/shared` | Fonte única de **opções**, **validação (Zod)**, **tipos da API** e **montagem do prompt/ficha de identidade**. Importado como código TypeScript pelos outros dois pacotes. |
| `@nexus/server` | API privada (Hono sobre Node). É dono do banco, do armazenamento, da autenticação e das chamadas de IA. |
| `@nexus/client` | SPA React. Só conversa com `/api` do próprio servidor. |

Em desenvolvimento, o Vite (porta 5173) repassa `/api` para o backend (porta 8787). Em produção, o backend serve `client/dist` e a API na mesma origem.

## Camadas do backend

```
routes/*        → recebe HTTP, valida com schemas de @nexus/shared, chama repositórios/serviços
services/*      → regras com várias etapas (geração de imagem)
repositories/*  → SQL (better-sqlite3), mapeia linhas ↔ DTOs
providers/*     → adaptadores de IA (Gemini, OpenAI) atrás da interface ImageProvider
storage/*       → arquivos privados atrás da interface StorageDriver
auth/*, middleware/* → sessão, senha, limite de tentativas, proteção de origem
bootstrap.ts    → cria e injeta tudo (facilita testes e troca de implementações)
```

As dependências são criadas uma vez em `createDeps()` e passadas às rotas. Não há estado global, exceto o contador de gerações simultâneas no serviço.

## Fluxo de autenticação

1. `GET /api/auth/status` → informa se existe proprietário, se a configuração pelo navegador está habilitada e se há sessão.
2. `POST /api/auth/login` → verifica a senha com scrypt (tempo constante, hash fictício quando o usuário não confere), cria a sessão e grava o cookie `httpOnly; SameSite=Strict; Secure` (em produção).
3. O cookie guarda o token aleatório. O banco guarda só `sha256(token)`. A sessão tem validade deslizante (`SESSION_TTL_DAYS`).
4. Middleware global: toda rota `/api/*` fora da lista pública exige sessão. Requisições que alteram dados precisam ter `Origin` igual ao `Host` (ou estar em `APP_ORIGINS`).

## Fluxo de geração de imagem

```
Cliente: POST /api/generations { influencerId, scene, shot, aspectRatio, useReferences, contentId?, campaignId?, setAsMain? }
  └─ services/generation.ts
       1. provedor ativo? (registry.active()) — se não: 503 PROVIDER_NOT_CONFIGURED (nada é simulado)
       2. carrega o personagem (rawInput) e valida conteúdo/campanha
       3. lê até N imagens de referência (is_reference = 1) do storage, se o provedor suportar
       4. buildImagePrompt(personagem, { scene, shot, aspectRatio, referenceCount })  ← @nexus/shared
       5. insere generations (status = running)
       6. provider.generate(...) com timeout
       7. detectImage() valida bytes/tipo/dimensões → storage.put()
       8. insere images (source = generated, influencer_id, campaign_id, generation_id)
       9. marca a geração como succeeded; vincula ao conteúdo; define a imagem principal (se pedido ou se for a primeira)
     Em erro: marca a geração como failed (com mensagem) e responde 422/429/502 com código PROVIDER_*
```

`POST /api/generations/preview` faz os passos 1 a 4 e devolve o prompt exato, **sem** chamar o provedor.

### Escolha do provedor ativo
1. Provedor escolhido em Configurações (tabela `settings`, chave `image.provider`), se tiver chave.
2. `IMAGE_PROVIDER` do `.env`, se tiver chave (`none` desativa a geração).
3. Primeiro provedor com chave.

O modelo segue a mesma lógica: valor salvo em Configurações, depois a variável `*_IMAGE_MODEL` e, por fim, o padrão do adaptador.

## Modelo de dados (SQLite)

```
owner(id=1, username, password_hash, created_at, updated_at)
sessions(id = sha256(token), created_at, last_seen_at, expires_at, user_agent, ip)

influencers(id, name, handle UNIQUE NOCASE, bio, age CHECK 18..99, niche, niche_details,
            personality JSON, appearance JSON, identity_notes, status active|archived,
            main_image_id → images, created_at, updated_at)

images(id, storage_key UNIQUE, mime_type, size_bytes, width, height, source generated|upload,
       title, is_reference, influencer_id → influencers, campaign_id → campaigns,
       generation_id, created_at)

generations(id, status running|succeeded|failed, influencer_id, campaign_id, content_id,
            provider, model, prompt, scene, shot, aspect_ratio, reference_count,
            image_id → images, error, duration_ms, created_at)

contents(id, title, influencer_id, campaign_id, description, prompt, image_id → images,
         category, status draft|in_production|done|archived, created_at, updated_at)

campaigns(id, product_name, brand, category, affiliate_url, influencer_id, description,
          status planned|in_production|published|ended, created_at, updated_at)

settings(key, value JSON, updated_at)   -- preferências e escolha de provedor/modelo (sem segredos)
```

Todas as chaves estrangeiras usam `ON DELETE SET NULL`. Excluir um personagem com `?deleteImages=true` apaga também as imagens dele, no banco e no disco.

`appearance` (JSON) segue `appearanceSchema` em `shared/src/schemas.ts`. Os valores são **ids** das listas em `shared/src/options.ts`. Ao ler, o repositório mescla o JSON com `DEFAULT_APPEARANCE`, para que campos novos não quebrem registros antigos.

## Referência da API

Todas as respostas são JSON. Erros seguem o formato `{ "error": { "code", "message", "details?: [{ path, message }] } }`.

### Públicas
| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/health` | `{ ok: true }` |
| GET | `/api/auth/status` | Estado de autenticação e configuração |
| POST | `/api/auth/setup` | `{ token, username, password }`: cria o proprietário (exige `SETUP_TOKEN`) |
| POST | `/api/auth/login` | `{ username, password }` |
| POST | `/api/auth/logout` | Encerra a sessão atual |

### Privadas (exigem sessão)
| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/auth/change-password` | `{ currentPassword, newPassword }`; encerra as outras sessões |
| GET | `/api/auth/sessions` | Sessões ativas |
| POST | `/api/auth/sessions/revoke-others` | Encerra as outras sessões |
| GET | `/api/dashboard` | Totais e itens recentes |
| GET | `/api/influencers?status=active\|archived\|all&q=&niche=` | Lista |
| POST | `/api/influencers` | Cria (corpo: `influencerInputSchema`) |
| GET | `/api/influencers/:id` | Detalhe + ficha de identidade + estatísticas |
| PUT | `/api/influencers/:id` | Atualiza |
| POST | `/api/influencers/:id/duplicate` | Duplica (sem imagens) |
| POST | `/api/influencers/:id/archive` · `/restore` | Arquiva / restaura |
| PUT | `/api/influencers/:id/main-image` | `{ imageId \| null }` |
| GET | `/api/influencers/:id/generations` | Histórico de gerações |
| DELETE | `/api/influencers/:id?deleteImages=true\|false` | Exclui |
| GET | `/api/images?influencerId=&campaignId=&source=&reference=&unassigned=&limit=&offset=` | `{ items, total }` |
| POST | `/api/images/upload` | Multipart: `file`, `authorized=true`, `influencerId?`, `campaignId?`, `isReference?`, `title?` |
| GET | `/api/images/:id` | Metadados + geração + uso |
| GET | `/api/images/:id/file[?download=1]` | Arquivo (privado) |
| PATCH | `/api/images/:id` | `{ influencerId?, campaignId?, isReference?, title? }` |
| DELETE | `/api/images/:id` | Exclui o registro e o arquivo |
| POST | `/api/generations/preview` | Prompt que seria enviado |
| POST | `/api/generations` | Gera a imagem (veja o fluxo acima) |
| GET | `/api/generations?influencerId=&limit=` | Histórico |
| GET/POST | `/api/contents` | Lista (`influencerId`, `campaignId`, `status`, `category`) / cria |
| GET/PUT/DELETE | `/api/contents/:id` | Lê / atualiza / exclui |
| GET/POST | `/api/campaigns` | Lista (`influencerId`, `status`) / cria |
| GET/PUT/DELETE | `/api/campaigns/:id` | Lê / atualiza / exclui |
| GET | `/api/settings` | Preferências + status dos provedores (chave mascarada) |
| PUT | `/api/settings/preferences` | `{ theme, accent, reduceMotion }` |
| PUT | `/api/settings/image-provider` | `{ provider \| null, model? }` |
| POST | `/api/settings/image-provider/test` | `{ provider }`: testa a chave e o modelo |
| GET | `/api/settings/system` | Banco, storage, contagens, integrações |
| GET | `/api/settings/export` | Backup JSON (sem segredos) |

## Frontend

- **Roteamento:** `App.tsx`. Sem sessão, mostra Login ou Configuração inicial; com sessão, mostra o `AppShell` (barra lateral no desktop, barra superior, menu lateral e navegação inferior no celular).
- **Dados:** `lib/queries.ts` (TanStack Query). Depois de cada mutação, os dados de domínio são invalidados para que contagens e vínculos fiquem sempre corretos.
- **Formulários:** usam os mesmos schemas Zod do backend. Erros por campo da API (`details[].path`) são mapeados nos campos.
- **Tema:** variáveis CSS (`styles.css`) com `data-theme` e `data-accent` no `<html>`. As preferências ficam no servidor e espelhadas no `localStorage`; `public/theme-init.js` evita o "piscar" de tema.
- **Prévia ilustrativa:** `components/CharacterAvatar.tsx` desenha um busto vetorial com as cores e o estilo escolhidos. **Não é uma imagem de IA** e a interface diz isso.

## Decisões de projeto

- **SQLite + disco local:** zero custo e zero dependência externa para a primeira versão de uso pessoal. Repositórios e `StorageDriver` isolam a troca futura.
- **Hono:** leve, com tipagem forte, testável com `app.request()` sem subir servidor.
- **Sem service worker:** evita cache offline de dados privados. O manifesto já permite instalar o site como PWA.
- **Prompt em inglês:** os modelos de imagem seguem melhor instruções em inglês. A interface continua em português, e as descrições livres entram como foram escritas.
