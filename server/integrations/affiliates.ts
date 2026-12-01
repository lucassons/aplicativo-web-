/**
 * Estrutura para integrações FUTURAS com redes de afiliados
 * (ex.: Amazon Associates, Shopee Afiliados, Hotmart, Awin, Mercado Livre).
 *
 * Nenhuma integração está implementada nesta versão — a Central de Afiliados
 * funciona com cadastro manual. Não exibimos vendas, cliques ou comissões
 * porque esses dados só existirão quando uma API real e autorizada for conectada.
 *
 * Para adicionar uma rede:
 *  1. implemente `AffiliateNetworkConnector` em server/integrations/<rede>.ts;
 *  2. leia credenciais apenas de variáveis de ambiente (ex.: AMAZON_ASSOCIATES_KEY);
 *  3. registre o conector em AFFILIATE_CONNECTORS;
 *  4. use campaigns.external_id para vincular a campanha local ao ID remoto.
 */
export interface AffiliateCampaignStats {
  clicks: number | null;
  orders: number | null;
  commission: { amount: number; currency: string } | null;
  /** Data da última sincronização com a rede. */
  syncedAt: string;
}

export interface AffiliateNetworkConnector {
  readonly id: string;
  readonly name: string;
  /** true quando as credenciais necessárias estão configuradas no servidor. */
  isConfigured(): boolean;
  /** Cria/valida um link de afiliado para um produto. */
  createLink?(productUrl: string): Promise<{ url: string; externalId: string }>;
  /** Busca métricas reais da campanha na rede de afiliados. */
  fetchStats?(externalId: string): Promise<AffiliateCampaignStats>;
}

/** Conectores registrados (vazio nesta etapa). */
export const AFFILIATE_CONNECTORS: AffiliateNetworkConnector[] = [];
