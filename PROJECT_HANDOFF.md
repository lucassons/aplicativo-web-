# PROJECT_HANDOFF — NEXUS AI INFLUENCERS

> Documento de passagem para a próxima IA ou desenvolvedor (Google AI Studio ou outra ferramenta).
> **Leia inteiro antes de alterar o projeto.** Ele descreve o que existe, o que falta e as regras que precisam ser preservadas.

Última atualização: 2026-12-01 · Versão `0.1.0` (primeira etapa)

---

## 1. Resumo do estado atual

A primeira versão **funcional** está pronta:

- Website responsivo e privado (proprietário único), com tema escuro premium.
- Backend Node/Hono com SQLite, autenticação real, API REST completa e armazenamento privado de imagens.
- Frontend React com Dashboard, Influenciadores, Perfil, Criador (6 etapas), Galeria, Conteúdo, Afiliados e Configurações.
- Serviço de geração de imagens com provedores **Google Gemini** e **OpenAI**, ficha de identidade persistente e imagens de referência.
- Verificações: **40 testes automatizados passando**, typecheck limpo nos 3 pacotes, build de produção OK, verificação manual com Playwright em desktop e celular (sem erros de console e sem rolagem horizontal).

**Não houve chave de API disponível durante o desenvolvimento.** Os adaptadores Gemini e OpenAI seguem o formato REST documentado e foram testados só com `fetch` simulado. A primeira ação ao receber uma chave é validá-los de verdade (veja a seção 6).

---

## 2. Como rodar

```bash
npm install
cp .env.example .env
npm run owner:setup      # cria usuário/senha do proprietário
npm run dev              # http://localhost:5173 (API em :8787)
npm run check            # typecheck + testes + build
```

Produção: `npm run build && NODE_ENV=production HOST=0.0.0.0 npm start` (exige HTTPS e disco persistente para `data/`).

---

## 3. Arquitetura em uma página

```
shared/  (@nexus/shared)  opções do Criador, schemas Zod, tipos da API, montagem da ficha e do prompt
server/  (@nexus/server)  Hono + better-sqlite3 + armazenamento em disco + provedores de IA
client/  (@nexus/client)  React 19 + Vite + Tailwind 4 + TanStack Query + React Router 7
```

- O navegador só fala com `/api` do próprio servidor, via cookie de sessão `httpOnly`.
- Chaves de IA ficam **só** no `.env` do servidor.
- Imagens só são servidas com sessão (`/api/images/:id/file`).
- Detalhes, modelo de dados e lista completa de endpoints: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

Arquivos-chave:

| Assunto | Arquivo |
|---|---|
| Opções do Criador (adicionar estilos, cores, nichos) | `shared/src/options.ts` |
| Validações (front e back) | `shared/src/schemas.ts` |
| Ficha de identidade e prompt | `shared/src/prompt.ts` |
| Migrações do banco | `server/src/db/migrations.ts` |
| Montagem do app, segurança e rotas públicas | `server/src/app.ts` |
| Serviço de geração | `server/src/services/generation.ts` |
| Adaptadores de IA | `server/src/providers/{gemini,openai,registry}.ts` |
| Armazenamento | `server/src/storage/{types,local}.ts` |
| Contrato futuro de afiliados | `server/src/integrations/affiliates/` |
| Hooks de dados do frontend | `client/src/lib/queries.ts` |
| Páginas | `client/src/pages/*` |
| Design tokens / temas | `client/src/styles.css` |

---

## 4. Regras que DEVEM ser preservadas

1. **Website apenas.** Não transformar em app Android/iOS nem preparar para Play Store. O PWA privado já é suportado pelo manifesto.
2. **Proprietário único e acesso privado.** Nenhuma rota pública além de `health` e `auth/*`. Nenhuma função social pública.
3. **Nenhuma chave no frontend.** Mesmo que a ferramenta de desenvolvimento sugira usar a chave do Gemini no navegador, **não faça isso**: mantenha as chamadas no backend (`server/src/providers`).
4. **Nada simulado.** Sem provedor configurado, a geração responde `503 PROVIDER_NOT_CONFIGURED` e a interface explica como configurar. Não mostrar imagens aleatórias como se fossem geradas.
5. **Números reais.** O dashboard e a central de afiliados mostram apenas dados do banco. Não inventar vendas, comissões ou conversões.
6. **Personagens fictícios e adultos.** Idade mínima de 18 anos validada no banco (`CHECK`), no schema e na interface. O prompt inclui regras de conteúdo seguro e de não semelhança com pessoas reais. Não remover.
7. **Sem senha fixa no código.** O proprietário é criado por `npm run owner:setup` ou por `SETUP_TOKEN`.
8. **Não prometer consistência perfeita.** A interface avisa que referências aumentam a semelhança, sem garantia.
9. **Não versionar dados ou segredos** (`data/` e `.env` estão no `.gitignore`). Atenção: o repositório no GitHub estava **público** no momento da entrega.
10. **Migrações só por acréscimo.** Nunca editar uma migração já aplicada; criar a próxima versão.
11. **Ids das opções são estáveis.** Não renomear nem remover ids de `shared/src/options.ts` (personagens salvos dependem deles). Para mudar um texto, altere `label` ou `prompt`.

---

## 5. Funcionalidades implementadas (checklist)

- [x] Autenticação do proprietário (scrypt, sessão httpOnly/SameSite=Strict, limite de tentativas, CSRF por origem, troca de senha, sessões ativas)
- [x] Dashboard com indicadores reais, itens recentes e atalhos
- [x] Biblioteca de influenciadores: criar, editar, ver, duplicar, arquivar/restaurar, excluir com confirmação
- [x] Criador em etapas com todos os atributos pedidos, descrição livre, prévia ilustrativa, prévia de prompt e rascunho automático
- [x] Ficha de identidade persistente reutilizada nas gerações + imagens de referência autorizadas
- [x] Serviço de geração independente (Gemini e OpenAI) com histórico, inclusive falhas
- [x] Galeria privada: filtros, visualização ampliada, metadados da geração, associar a personagem/campanha, referência, imagem principal, download, exclusão, upload autorizado
- [x] Estúdio de conteúdo (status, categoria, vínculo com personagem/campanha, imagem da galeria ou gerada)
- [x] Central de afiliados (cadastro manual, validação de link, status)
- [x] Configurações: tema, cor de destaque, reduzir animações, provedor/modelo/teste, status de integrações, segurança, backup JSON
- [x] Layout responsivo (celular Android verificado), manifesto PWA, ícones
- [x] Testes (Vitest), typecheck, build de produção
- [x] Documentação (README, ARCHITECTURE, este arquivo)

## 6. Pendências conhecidas e limitações

| Item | Situação | O que fazer |
|---|---|---|
| Adaptadores de IA não testados com chave real | Sem acesso a chaves e sem rede para a documentação dos provedores no ambiente de desenvolvimento | Configurar `GEMINI_API_KEY`, usar **Testar conexão** e uma geração real. Se o formato da API mudou, ajustar `server/src/providers/gemini.ts` e o teste correspondente |
| Nome padrão dos modelos | `gemini-2.5-flash-image` e `gpt-image-1` | Trocar pela versão mais recente em Configurações ou no `.env` (`*_IMAGE_MODEL`), sem mudar código |
| Prévia do Criador é ilustrativa | Busto vetorial, não é IA | Opcional: botão "gerar prévia rápida" com modelo barato depois que o personagem é salvo |
| Sem miniaturas | A galeria carrega a imagem original | Gerar thumbnails no upload/geração (ex.: `sharp`) e servir `/file?size=thumb` |
| Limite de login em memória | Válido para uma instância | Usar armazenamento compartilhado se houver mais de uma instância |
| Hospedagem precisa de disco persistente | SQLite + arquivos locais | Para nuvem sem disco: implementar `StorageDriver` (GCS/S3/Firebase Storage) e trocar os repositórios por Postgres/Firestore |
| Sem service worker | Decisão de privacidade | Se quiser offline, cachear apenas o *app shell*, nunca `/api` |
| Importação de backup | Só exportação existe | Criar `POST /api/settings/import` com validação por schema |
| Afiliados sem API | Planejado | Seguir `server/src/integrations/affiliates/README.md` |
| Publicação em redes sociais | Fora do escopo desta etapa | Não implementar sem decisão do proprietário |
| Bundle JS ~530 kB | Funciona bem | Dividir as rotas com `React.lazy` se o tempo de carregamento no celular incomodar |

## 7. Próximas etapas recomendadas

1. **Validar a geração real** com a chave do Gemini (Configurações → Testar conexão → gerar retrato de um personagem). Ajustar o adaptador se necessário.
2. **Deploy com HTTPS e disco persistente** (VPS com Caddy, Fly.io ou Railway com volume) e instalar o PWA no Android.
3. **Tornar o repositório privado** no GitHub.
4. **Miniaturas e compressão** das imagens (desempenho no celular).
5. **Geração em lote** (ex.: 4 variações por cena) e fila assíncrona com status, para não depender de requisição longa.
6. **Edição de imagem** (refinar uma imagem existente mantendo o personagem, usando a imagem como referência).
7. **Calendário de conteúdo** (datas de publicação, legendas, hashtags, `#publi`).
8. **Integração com plataformas de afiliados** que tenham API oficial e autorizada.
9. **Backup/restauração** pela interface (exportar arquivos de imagem em zip; importar JSON).
10. **Divisão de código por rota** e testes de interface (Playwright) no CI.

## 8. Como continuar com segurança (checklist para a próxima IA)

- [ ] Rodou `npm install` e `npm run check` **antes** de mudar qualquer coisa?
- [ ] A mudança mantém as regras da seção 4?
- [ ] Novos campos foram adicionados **primeiro** em `shared/src/schemas.ts` (e em `options.ts`, se forem opções), depois no backend e por fim na interface?
- [ ] Mudou o banco? Criou uma **nova** migração?
- [ ] Novas rotas ficaram sob `/api` e protegidas pelo middleware (não adicionar à lista pública de `app.ts` sem necessidade)?
- [ ] Adicionou ou atualizou testes em `server/test` ou `shared/test`?
- [ ] Rodou `npm run check` no final e verificou a tela no celular (largura ~400px)?

## 9. Contato com o histórico

- Commits na branch `claude/nexus-ai-influencers-4ftjxi` do repositório `lucassons/aplicativo-web-`.
- Linguagem da interface: português do Brasil. Prompts para a IA de imagem: inglês (gerados automaticamente).
