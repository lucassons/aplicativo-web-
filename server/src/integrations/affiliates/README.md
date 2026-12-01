# Integrações com plataformas de afiliados (planejado)

**Status:** não implementado. A Central de afiliados funciona com **cadastro manual**
(produto, marca, categoria, link, personagem, descrição e status).

## Por que ainda não há integração
- Cada plataforma (Amazon Associates, Shopee Afiliados, Mercado Livre, Hotmart,
  Awin, etc.) tem API, regras de acesso e aprovação próprias.
- O projeto **não inventa** vendas, comissões ou conversões: só exibirá números
  que vierem de uma API oficial, com credenciais do proprietário.

## Como adicionar uma plataforma
1. Confirme que a plataforma oferece API oficial e que sua conta tem acesso.
2. Implemente `AffiliatePlatform` (arquivo `types.ts`) em um novo arquivo, ex.:
   `server/src/integrations/affiliates/hotmart.ts`.
3. Credenciais **somente** em variáveis de ambiente (`.env`), lidas em `src/config.ts`.
4. Crie uma migração em `src/db/migrations.ts` para uma tabela de métricas, ex.:
   `affiliate_reports (id, campaign_id, source, period_start, period_end, clicks, orders, commission_cents, currency, fetched_at)`.
5. Exponha rotas autenticadas em `src/routes/campaigns.ts` (ex.: `POST /api/campaigns/:id/sync`).
6. Mostre os dados na página `client/src/pages/AffiliatesPage.tsx`, sempre com a
   origem e a data da última sincronização.
7. Adicione testes com `fetch` simulado (veja `server/test/generation.test.ts`).

## Publicação em redes sociais
Fora do escopo desta etapa, por decisão do projeto. Ao publicar manualmente,
identifique publicidade (#publi) e informe que o personagem/imagens são gerados
por IA, conforme regras das plataformas e do CONAR.
