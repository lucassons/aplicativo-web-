# Arquitetura — NEXUS AI INFLUENCERS

## Visão geral

```
┌──────────────────────────── Navegador (somente o proprietário) ────────────────────────────┐
│ React SPA (client/)                                                                         │
│  App.tsx ── portão de autenticação ── AppShell ── páginas                                   │
│  lib/api.ts: fetch same-origin, cookie HttpOnly, cabeçalho X-Nexus-Request: 1               │
│  lib/queries.ts: TanStack Query (cache + invalidação após mutações)                         │
└───────────────────────────────────────────┬─────────────────────────────────────────────────┘
                                            │ HTTPS  /api/*
┌───────────────────────────────────────────▼─────────────────────────────────────────────────┐
│ Hono (server/app.ts)                                                                        │
│  securityHeaders → csrfGuard → bodyLimit → [auth pública] → requireAuth → rotas             │
│  routes/*  ── valida com zod (shared/schemas.ts) ── chama repositórios/serviços             │
│  services/generation.ts ── shared/prompt.ts ── providers/* ── (Gemini | OpenAI via fetch)   │
│  services/media.ts ── lib/imageInfo.ts ── storage/local.ts (DATA_DIR/media)                 │
│  repositories/* ── node:sqlite (DATA_DIR/nexus.db)                                          │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

Princípios:

- **Separação clara**: o navegador nunca conhece chaves nem fala com provedores de IA.
- **Código compartilhado** (`shared/`) garante que frontend e backend usem as mesmas regras de validação, as mesmas opções e o mesmo construtor de prompt (a prévia do prompt é idêntica ao que é enviado).
- **Camadas substituíveis**: repositórios (banco), `StorageDriver` (arquivos), `ImageProvider` (IA), `AffiliateNetworkConnector` (afiliados).
- **Injeção de dependências** simples em `server/context.ts`; os testes criam um app isolado com banco em memória e provedores falsos.

## Modelo de dados (SQLite)

| Tabela | Campos principais | Observações |
| --- | --- | --- |
| `users` | id, username (único), password_hash (scrypt), role=`owner` | Conta única. |
| `sessions` | id = SHA‑256 do token, user_id, expires_at, last_seen_at | O token real só existe no cookie. |
| `influencers` | stage_name, handle (único), bio, age (CHECK ≥ 18), niche, niche_detail, personality_traits (JSON), personality_notes, appearance (JSON), free_description, identity_notes, status (`active`/`archived`), main_image_id, datas | `appearance` é validado por `appearanceSchema`. |
| `media` | kind (`generated`/`upload`), storage_key, mime_type, width, height, size_bytes, sha256, influencer_id, campaign_id, caption, is_reference, reference_authorized_at, generation (JSON) | `generation` guarda provedor, modelo, prompt, formato, nº de referências e snapshot da ficha. |
| `contents` | title, influencer_id, campaign_id, description, prompt, media_id, category, status (`draft`/`in_production`/`done`/`archived`) | |
| `campaigns` | product_name, brand, category, network, affiliate_url, influencer_id, description, status (`planned`/`in_production`/`published`/`ended`), external_id | `external_id` reservado para integrações. |
| `generations` | influencer_id, status (`pending`/`succeeded`/`failed`), provider, model, prompt, error, media_id | Auditoria de tentativas e custos. |
| `settings` | key, value (JSON) | theme, accent, imageProvider, geminiModel, openaiModel, defaultAspectRatio. |

Relações com `ON DELETE SET NULL`: excluir um personagem não apaga conteúdos/campanhas, apenas desassocia (as imagens podem ser apagadas junto, por opção).

## API

Todas as respostas de erro seguem `{ "error": { "code", "message", "details?" } }`. Toda escrita exige `X-Nexus-Request: 1`.

### Públicas
| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/api/health` | Verificação de saúde. |
| GET | `/api/auth/status` | `{ authenticated, setupRequired, setupTokenConfigured, user }` |
| POST | `/api/auth/setup` | Cria a conta do proprietário (exige `OWNER_SETUP_TOKEN`). |
| POST | `/api/auth/login` | Login (limite de tentativas). |
| POST | `/api/auth/logout` | Encerra a sessão atual. |

### Privadas (sessão obrigatória)
| Método | Rota | Descrição |
| --- | --- | --- |
| POST | `/api/auth/change-password` | Troca a senha e encerra as outras sessões. |
| POST | `/api/auth/logout-others` | Encerra as outras sessões. |
| GET | `/api/dashboard` | Indicadores reais e recentes. |
| GET/POST | `/api/influencers` | Listar (`?status=active|archived|all&q=`) / criar. |
| GET/PATCH/DELETE | `/api/influencers/:id` | Perfil (com ficha, referências, imagens, gerações) / editar / excluir (`?deleteMedia=1`). |
| POST | `/api/influencers/:id/duplicate` · `/archive` · `/restore` | Ações. |
| PUT | `/api/influencers/:id/main-image` | Define a imagem principal. |
| GET/POST | `/api/media` | Listar (`influencerId`, `campaignId`, `kind`, `reference`, `limit`, `offset`) / enviar (multipart). |
| GET/PATCH/DELETE | `/api/media/:id` | Metadados / associar e marcar referência / excluir. |
| GET | `/api/media/:id/file` | Arquivo da imagem (privado; `?download=1`). |
| POST | `/api/generations` | Gera imagem com o provedor ativo. |
| POST | `/api/generations/preview` | Mostra o prompt sem chamar o provedor. |
| GET | `/api/generations` | Histórico (`?influencerId=`). |
| GET/POST, GET/PATCH/DELETE | `/api/contents`, `/api/contents/:id` | Conteúdos (`influencerId`, `campaignId`, `status`, `category`, `q`). |
| GET/POST, GET/PATCH/DELETE | `/api/campaigns`, `/api/campaigns/:id` | Campanhas de afiliados (`status`, `influencerId`, `q`). |
| GET/PATCH | `/api/settings` | Preferências. |
| GET | `/api/integrations` | Status de provedores (chave mascarada), armazenamento, banco, sessões. |
| POST | `/api/integrations/:provider/test` | Testa chave/modelo (sem gerar imagem). |
| GET | `/api/data/export` | Exporta metadados em JSON. |

## Fluxo de geração de imagem

1. `POST /api/generations` com `{ influencerId, scene, aspectRatio, useReferences, setAsMain, campaignId?, contentId? }`.
2. `GenerationService` resolve o provedor ativo (`settings.imageProvider` + chave no ambiente). Sem provedor → `503 PROVIDER_NOT_CONFIGURED`.
3. Valida personagem (existe, não arquivado), vínculos e segurança do texto (`shared/safety.ts`).
4. Se o modelo aceita referências: carrega até N imagens (`is_reference=1` primeiro, depois a principal).
5. Monta o prompt com `buildImagePrompt` (ficha + cena + fotografia + formato + regras 18+).
6. Registra `generations` como `pending` → chama o provedor com timeout → valida os bytes retornados.
7. Salva o arquivo (`MediaService.store`) com metadados e snapshot da ficha; marca `succeeded`.
8. Define a imagem principal se solicitado ou se o personagem ainda não tem; associa ao conteúdo, se informado.
9. Em erro: marca `failed` com a mensagem e devolve código específico (`PROVIDER_AUTH`, `PROVIDER_BLOCKED`, `PROVIDER_RATE_LIMIT`, `PROVIDER_TIMEOUT`…).

## Frontend

- **Estado do servidor** com TanStack Query; após mutações, `invalidateData()` revalida o necessário.
- **Componentes base** em `components/ui.tsx` (Button, Field, OptionChips, MultiChips, Segmented, Badge, Alert, EmptyState, ActionMenu) e `components/feedback.tsx` (Modal com trap de foco, Toasts, diálogo de confirmação).
- **Design tokens** em `styles/tokens.css` (tema escuro padrão, claro e cores de destaque via `data-theme`/`data-accent`).
- **Responsivo**: barra lateral vira gaveta abaixo de 960px; modais viram “bottom sheet” no celular; ações do criador ficam fixas no rodapé.
- **Páginas carregadas sob demanda** (`React.lazy`) para reduzir o carregamento inicial.

## Pontos de extensão

| Quero… | Onde |
| --- | --- |
| Adicionar um provedor de IA | `server/providers/<nome>.ts` implementando `ImageProvider` + registrar em `providers/index.ts` + opção em `shared/options.ts` (`IMAGE_PROVIDERS`). |
| Guardar imagens na nuvem | Nova classe `StorageDriver` + trocar em `server/index.ts`. |
| Trocar o banco | Reimplementar `server/repositories/*` com as mesmas assinaturas. |
| Nova opção no criador | `shared/options.ts` (rótulo + fragmento de prompt) + `appearanceSchema` + passo em `CreatorPage.tsx`. |
| Integrar rede de afiliados | `server/integrations/affiliates.ts`. |
