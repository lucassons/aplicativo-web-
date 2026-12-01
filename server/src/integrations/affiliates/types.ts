/**
 * Contrato PREPARADO para futuras integrações com plataformas de afiliados.
 * Nenhuma implementação existe nesta etapa — veja README.md nesta pasta.
 *
 * Regra do projeto: nunca exibir vendas, comissões ou conversões que não
 * venham de uma API oficial e autorizada da plataforma.
 */
export interface AffiliateReportRow {
  campaignId: string;
  periodStart: string;
  periodEnd: string;
  clicks: number | null;
  orders: number | null;
  commissionCents: number | null;
  currency: string | null;
  /** Identificador da plataforma de origem (ex.: "amazon", "shopee", "hotmart"). */
  source: string;
}

export interface AffiliatePlatform {
  readonly id: string;
  readonly name: string;
  /** Variáveis de ambiente exigidas (credenciais ficam só no servidor). */
  readonly requiredEnv: string[];
  isConfigured(): boolean;
  /** Valida/normaliza um link de afiliado desta plataforma. */
  validateLink?(url: string): { ok: boolean; message?: string };
  /** Busca métricas oficiais de um período. */
  fetchReport?(campaignId: string, from: Date, to: Date): Promise<AffiliateReportRow[]>;
}
