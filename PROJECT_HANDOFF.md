# PROJECT_HANDOFF — NEXUS AI INFLUENCERS

> **Para a próxima IA/ferramenta de desenvolvimento (ex.: Google AI Studio):** leia este arquivo inteiro antes de alterar qualquer coisa. Ele descreve o estado real do projeto em **01/12/2026**, o que já funciona, o que foi testado, o que falta e as regras que devem ser preservadas.

---

## 1. Resumo do estado atual

**Primeira versão funcional e testada** de um website privado (não é app de loja) para criar e gerenciar influenciadores virtuais **fictícios e adultos**. Full‑stack em TypeScript:

- **Backend** Node.js 22 + Hono, SQLite embutido (`node:sqlite`), armazenamento privado de imagens em disco.
- **Frontend** React 19 + Vite 8 + React Router 7 + TanStack Query, CSS próprio (tema escuro premium, azul elétrico), responsivo.
- **Shared**: schemas zod, catálogo de opções, construtor de prompt e regras de segurança usados pelos dois lados.

| Verificação | Resultado |
| --- | --- |
| `npm run typecheck` (backend + frontend) | ✅ sem erros |
| `npm test` | ✅ 59/59 testes |
| `npm run build` | ✅ `dist/client` + `dist/server/index.js` |
| Fluxo completo no navegador (Playwright, desktop 1440×900 e Pixel 7) | ✅ sem erros de console, sem rolagem horizontal |
| `npm run dev` (backend + proxy do Vite) | ✅ |
| Geração real de imagem com chave Gemini/OpenAI | ⚠️ **não validada** — não havia chave. Contratos testados com `fetch` simulado. |
| `docker build` | ⚠️ **não testado** — o daemon Docker não estava disponível no ambiente. |

## 2. Regras que NÃO podem ser quebradas

1. **Chaves de API só no backend.** Nunca chame Gemini/OpenAI direto do navegador e nunca coloque chaves em código do `client/`, em `VITE_*` ou no bundle. (Atenção: templates do AI Studio costumam chamar o Gemini no frontend com a chave — **não faça isso aqui**; use `POST /api/generations`.)
2. **Nada de geração simulada.** Sem provedor configurado, a API responde `503 PROVIDER_NOT_CONFIGURED` e a interface orienta a configurar. Não exiba imagens aleatórias como se fossem geradas.
3. **Somente personagens adultos fictícios.** Idade ≥ 18 é validada em `shared/schemas.ts`, no banco (`CHECK (age >= 18)`) e no prompt. `shared/safety.ts` bloqueia termos que remetem a menores. Não remova essas barreiras.
4. **Imagens privadas.** Arquivos ficam em `DATA_DIR/media` e só saem por `GET /api/media/:id/file` (com sessão). Nunca mova para `client/public` nem sirva `DATA_DIR` estaticamente.
5. **Conta única do proprietário**, sem senha fixa no código. Não crie cadastro público nem funcionalidades sociais públicas.
6. **Sem dados inventados.** Dashboard e afiliados mostram apenas dados reais do banco. Não exiba vendas/comissões/cliques fictícios.
7. **Toda escrita na API exige o cabeçalho `X-Nexus-Request: 1`** (CSRF). O cliente `client/src/lib/api.ts` já envia — use-o.
8. Mantenha `npm run check` passando antes de entregar qualquer mudança.

## 3. Arquitetura

```
Navegador (React SPA) ──fetch /api (cookie HttpOnly + X-Nexus-Request)──▶ Hono (Node)
                                                                         ├─ middlewares: segurança, CSRF, limite de corpo, auth
                                                                         ├─ routes/*  → validação zod (shared/schemas)
                                                                         ├─ services/ → auth, mídia, geração
                                                                         │     └─ providers/ → Gemini/Imagen | OpenAI (fetch, timeout)
                                                                         ├─ repositories/ → SQLite (DATA_DIR/nexus.db)
                                                                         └─ storage/local → DATA_DIR/media (privado)
```

- Em **produção** um único processo serve API (`/api/*`) e o frontend compilado (`dist/client`, com fallback de SPA).
- Em **desenvolvimento** o Vite (5173) faz proxy de `/api` para o backend (8787).
- Detalhes (modelo de dados, endpoints, fluxos): [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

### Estrutura de pastas

```
client/src/App.tsx            rotas + portão de autenticação (Setup → Login → app)
client/src/components/        ui.tsx, feedback.tsx (Modal/Toast/Confirm), AppShell, CharacterPreview (SVG),
                              GenerateDialog, UploadDialog, MediaViewer, media.tsx
client/src/pages/             Dashboard, Influencers, InfluencerProfile, Creator, Gallery, Content, Affiliates,
                              Settings, AuthPages, NotFound, shared.tsx (ações e badges)
client/src/lib/               api.ts (fetch + ApiError), queries.ts (TanStack Query), format.ts, theme.ts
client/src/styles/            tokens.css (cores/tema), base, layout, components, pages
server/app.ts                 composição de middlewares e rotas
server/context.ts             cria repositórios/serviços (injeção de dependências, usada nos testes)
server/config.ts              variáveis de ambiente
server/db/database.ts         abertura do SQLite + MIGRAÇÕES (array MIGRATIONS)
server/repositories/          SQL isolado aqui (users, sessions, influencers, media, contents, campaigns, generations, settings)
server/services/              auth.ts, media.ts, generation.ts
server/providers/             types.ts (contrato), gemini.ts, openai.ts, index.ts (registro)
server/integrations/          affiliates.ts (contrato para redes de afiliados — vazio)
server/routes/                auth, influencers, media, generations, contents, campaigns, dashboard, settings
shared/                       options.ts, schemas.ts, prompt.ts, safety.ts, types.ts
tests/                        Vitest (helpers.ts cria app isolado com banco em memória)
```

## 4. Tecnologias e versões

Node ≥ 22.13 · TypeScript 6.0 · React 19.3 · React Router 7 · TanStack Query 5 · Vite 8 · Hono 4 · @hono/node-server 2 · zod 4 · Vitest 5 · esbuild · lucide-react · @fontsource (Inter, Space Grotesk).

**Atenção zod 4:** `.partial()` ainda aplica valores `.default()`. Para PATCH use `parsePatch()` (`server/http.ts`), que mantém só os campos enviados — senão campos não enviados são apagados.

## 5. Funcionalidades implementadas

- **Autenticação**: primeiro acesso com `OWNER_SETUP_TOKEN` ou `npm run owner:reset`; login; logout; troca de senha; encerrar outras sessões; bloqueio após 5 falhas/15 min por IP.
- **Dashboard**: totais reais, recentes, atalhos, aviso de geração não configurada.
- **Influenciadores**: listar/buscar/filtrar; criar; editar; perfil com ficha de identidade, referências, imagens e histórico de gerações; duplicar; arquivar/restaurar; excluir com confirmação (opcionalmente apagando imagens).
- **Criador** em 6 etapas com prévia esquemática SVG ao vivo (rotulada como “não é imagem de IA”), validação por etapa, prévia do prompt, “Salvar e gerar imagem”.
- **Ficha de identidade persistente** (`shared/prompt.ts → buildIdentitySheet/buildImagePrompt`) reaplicada em toda geração; snapshot salvo junto de cada imagem gerada (`media.generation`).
- **Geração de imagens** (`server/services/generation.ts`): provedor configurável, referências autorizadas + imagem principal enviadas a modelos que aceitam referência, timeout, validação do arquivo, registro de sucesso/falha (`generations`), associação a personagem/campanha/conteúdo, primeira imagem vira principal.
- **Galeria privada**: filtros, paginação, visualizador com dados da geração, associar, marcar referência (com confirmação de autorização), definir principal, baixar, excluir; upload de imagens.
- **Conteúdo**: CRUD, status, categorias, galeria ou agrupado por personagem/campanha, escolher imagem da galeria, gerar imagem a partir do prompt do conteúdo.
- **Afiliados**: CRUD manual com status, link validado (http/https), rede, personagem; contadores reais; nenhuma métrica fictícia.
- **Configurações**: tema/cor/formato padrão; provedor ativo + modelo + teste de conexão; status de integrações com chave mascarada; segurança; uso de dados; exportação JSON.
- **PWA (base)**: `manifest.webmanifest`, ícone, `theme-color`. Sem service worker ainda.

## 6. Funcionalidades pendentes (priorizadas)

1. **Validar a geração com chave real** (Gemini e/ou OpenAI): rodar “Testar conexão” e uma geração; ajustar `server/providers/*.ts` se a API mudou (nomes de modelos mudam com frequência — o modelo é configurável em Configurações).
2. **Testar o `Dockerfile`** e publicar em um servidor com disco persistente e HTTPS ([docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)).
3. **Backup automático** do `DATA_DIR` (ex.: cópia diária via `VACUUM INTO` + sincronização para um bucket privado).
4. **Service worker** para instalação PWA offline (não cachear `/api/*` nem imagens privadas sem cuidado).
5. **Armazenamento em nuvem** opcional: implementar `StorageDriver` para Google Cloud Storage (bucket privado + URLs assinadas curtas ou proxy pela API).
6. **2FA (TOTP)** para a conta do proprietário.
7. **Conectores de redes de afiliados** reais (implementar `AffiliateNetworkConnector` em `server/integrations/`), usando `campaigns.external_id`.
8. **Geração em fila/assíncrona** (hoje a requisição espera até `GENERATION_TIMEOUT_MS`); útil para lotes.
9. **Edição de imagem** (variações a partir de uma imagem existente) e geração em lote por campanha.
10. **Testes de interface automatizados** (Playwright) no repositório; hoje a UI foi verificada manualmente.
11. Importação do JSON exportado; seleção múltipla na galeria.

## 7. Variáveis de ambiente

Ver `.env.example` (comentado) e a tabela no [README](README.md#variáveis-de-ambiente). Obrigatórias na prática: `OWNER_SETUP_TOKEN` (só para o primeiro acesso pela web) e uma chave de provedor (`GEMINI_API_KEY` ou `OPENAI_API_KEY`) para gerar imagens.

## 8. Banco de dados

- SQLite em `DATA_DIR/nexus.db`, WAL, `foreign_keys=ON`.
- Tabelas: `users`, `sessions`, `influencers`, `media`, `contents`, `campaigns`, `generations`, `settings`.
- **Para mudar o esquema**: adicione um novo item ao final do array `MIGRATIONS` em `server/db/database.ts` (nunca edite migrações antigas). A versão fica em `PRAGMA user_version`.
- Para trocar de banco (Postgres/Supabase/Firestore): reimplemente as classes em `server/repositories/` mantendo as mesmas assinaturas.

## 9. Armazenamento de imagens

`server/storage/local.ts` (`LocalStorageDriver`) grava em `DATA_DIR/media/AAAA/MM/<uuid>.<ext>`. O tipo real é detectado pelos bytes (`server/lib/imageInfo.ts`); só PNG/JPEG/WEBP. Excluir mídia remove o arquivo e limpa a referência de imagem principal.

## 10. Provedor de IA

Contrato em `server/providers/types.ts` (`ImageProvider`). Registro em `server/providers/index.ts`. Seleção em Configurações (persistida em `settings`), chaves em variáveis de ambiente. Guia completo: [`docs/AI_PROVIDERS.md`](docs/AI_PROVIDERS.md).

## 11. Como executar e testar

```bash
npm install
cp .env.example .env        # defina OWNER_SETUP_TOKEN
npm run dev                 # http://localhost:5173
npm run check               # typecheck + testes + build
NODE_ENV=production npm start   # após npm run build → http://localhost:8787
```

## 12. Como continuar no Google AI Studio (ou outra ferramenta)

1. Entregue à ferramenta **este repositório completo** (ou o .zip) e peça para ler `PROJECT_HANDOFF.md` primeiro.
2. Mantenha a separação frontend/backend. Se a ferramenta gerar código que chama a API do Gemini no navegador, **mova a chamada para um endpoint do backend** (siga o padrão de `server/routes/generations.ts`).
3. Novas telas: crie em `client/src/pages/`, registre em `client/src/App.tsx` e no menu em `client/src/components/AppShell.tsx`. Reutilize `ui.tsx`/`feedback.tsx` e os tokens de `styles/tokens.css` para manter a identidade visual.
4. Novos dados: schema em `shared/schemas.ts` → migração em `server/db/database.ts` → repositório → rota → hook em `client/src/lib/queries.ts` → teste em `tests/`.
5. Rode `npm run check` ao final de cada alteração.

## 13. Decisões e motivos

- **SQLite + disco local** em vez de Firebase/Supabase: roda e é testável sem contas externas, custo zero, e as camadas de repositório/armazenamento permitem migrar depois. (Firebase Cloud Functions/Storage exigem o plano pago Blaze.)
- **Hono** pela API simples, tipada e testável sem subir servidor (`app.request`).
- **`node:sqlite`** evita dependências nativas que costumam falhar no Windows. Em Node 22 ainda emite `ExperimentalWarning` (silenciado nos scripts).
- **CSS próprio** em vez de framework de UI, para controlar a identidade visual e manter o bundle pequeno.
- **Prévia esquemática em SVG** no criador, claramente rotulada, para dar retorno visual sem simular geração de IA.

## 14. Limitações conhecidas

- Integrações de IA não validadas com chave real (ver seção 1).
- Consistência de rosto depende do modelo: Gemini de imagem/gpt-image-1 recebem referências; Imagen usa só texto. A interface avisa isso.
- O limitador de tentativas de login é em memória (reinicia junto com o servidor).
- A exportação JSON contém apenas metadados; os arquivos de imagem são copiados no backup do `DATA_DIR`.
