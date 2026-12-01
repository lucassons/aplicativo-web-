import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clapperboard, Handshake, ImageIcon, Images, Settings, Sparkles, Users, Wand2 } from 'lucide-react';
import { CAMPAIGN_STATUS_LABELS, CONTENT_STATUS_LABELS, NICHES, labelOf } from '../../../shared/options';
import type { MediaItem } from '../../../shared/types';
import { GenerateDialog } from '../components/GenerateDialog';
import { InfluencerAvatar, MediaImage } from '../components/media';
import { MediaViewer } from '../components/MediaViewer';
import { Alert, Badge, Button, Card, EmptyState, ErrorState, PageHeader } from '../components/ui';
import { formatNumber, timeAgo } from '../lib/format';
import { useDashboard, useInfluencers } from '../lib/queries';
import { StatusBadge } from './shared';

export default function DashboardPage() {
  const { data, isLoading, error, refetch } = useDashboard();
  const influencers = useInfluencers('all');
  const [generateOpen, setGenerateOpen] = useState(false);
  const [viewing, setViewing] = useState<MediaItem | null>(null);
  const nameOf = (id: string | null) => influencers.data?.find((i) => i.id === id)?.stageName;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <Sparkles size={13} aria-hidden /> Visão geral
          </>
        }
        title={`${greeting}. Seu estúdio em números.`}
        description="Indicadores calculados a partir dos dados reais salvos na plataforma."
        actions={
          <>
            <Button icon={<Sparkles />} onClick={() => setGenerateOpen(true)} disabled={!influencers.data?.length}>
              Gerar conteúdo
            </Button>
            <Link to="/criador" className="btn btn-primary">
              <Wand2 aria-hidden /> Criar influenciador
            </Link>
          </>
        }
      />

      {error && <ErrorState error={error} onRetry={() => refetch()} />}

      <div className="grid grid-4">
        <Stat icon={<Users />} label="Influenciadores" value={data?.totals.influencers} sub={data ? `${data.totals.activeInfluencers} ativos · ${data.totals.archivedInfluencers} arquivados` : ''} loading={isLoading} />
        <Stat icon={<Images />} label="Imagens" value={data?.totals.images} sub={data ? `${data.totals.generatedImages} geradas por IA · ${data.totals.uploadedImages} enviadas` : ''} loading={isLoading} />
        <Stat icon={<Clapperboard />} label="Conteúdos" value={data?.totals.contents} sub={data ? `${data.contentByStatus.in_production} em produção · ${data.contentByStatus.done} concluídos` : ''} loading={isLoading} />
        <Stat icon={<Handshake />} label="Campanhas" value={data?.totals.campaigns} sub={data ? `${data.campaignByStatus.published} publicadas · ${data.campaignByStatus.planned} planejadas` : ''} loading={isLoading} />
      </div>

      {data && !data.generationReady && (
        <div style={{ marginTop: 16 }}>
          <Alert
            tone="info"
            title="Geração de imagens ainda não configurada"
            action={
              <Link to="/configuracoes" className="btn btn-sm">
                <Settings aria-hidden /> Configurar
              </Link>
            }
          >
            Você já pode criar personagens, fichas de identidade, conteúdos e campanhas. Para gerar imagens, conecte um provedor de IA.
          </Alert>
        </div>
      )}

      <div className="dash-grid">
        <Card className="dash-shortcuts">
          <div className="card-header">
            <h2>Atalhos</h2>
          </div>
          <div className="card-body shortcuts">
            <Link to="/criador" className="shortcut">
              <span className="shortcut-icon">
                <Wand2 aria-hidden />
              </span>
              <span>
                <strong>Novo influenciador</strong>
                <small>Criador visual em etapas</small>
              </span>
              <ArrowRight className="shortcut-arrow" aria-hidden />
            </Link>
            <button type="button" className="shortcut" onClick={() => setGenerateOpen(true)} disabled={!influencers.data?.length}>
              <span className="shortcut-icon">
                <Sparkles aria-hidden />
              </span>
              <span>
                <strong>Gerar imagem</strong>
                <small>{influencers.data?.length ? 'Usa a ficha de identidade salva' : 'Crie um personagem primeiro'}</small>
              </span>
              <ArrowRight className="shortcut-arrow" aria-hidden />
            </button>
            <Link to="/conteudo?novo=1" className="shortcut">
              <span className="shortcut-icon">
                <Clapperboard aria-hidden />
              </span>
              <span>
                <strong>Novo conteúdo</strong>
                <small>Organize posts por personagem e campanha</small>
              </span>
              <ArrowRight className="shortcut-arrow" aria-hidden />
            </Link>
            <Link to="/afiliados?nova=1" className="shortcut">
              <span className="shortcut-icon">
                <Handshake aria-hidden />
              </span>
              <span>
                <strong>Nova campanha</strong>
                <small>Cadastre um produto de afiliado</small>
              </span>
              <ArrowRight className="shortcut-arrow" aria-hidden />
            </Link>
          </div>
        </Card>

        <Card className="dash-recent-influencers">
          <div className="card-header">
            <h2>Editados recentemente</h2>
            <Link to="/influenciadores" className="btn btn-ghost btn-sm">
              Ver todos <ArrowRight aria-hidden />
            </Link>
          </div>
          <div className="card-body">
            {data && data.recentInfluencers.length === 0 ? (
              <EmptyState icon={<Users />} title="Nenhum influenciador ainda" actions={<Link to="/criador" className="btn btn-primary btn-sm">Criar o primeiro</Link>}>
                Crie um personagem adulto fictício e salve sua ficha de identidade.
              </EmptyState>
            ) : (
              <div className="list">
                {(data?.recentInfluencers ?? []).map((inf) => (
                  <Link key={inf.id} to={`/influenciadores/${inf.id}`} className="list-item list-link">
                    <InfluencerAvatar influencer={inf} size={42} />
                    <div className="grow">
                      <div className="title truncate">{inf.stageName}</div>
                      <div className="meta truncate">
                        @{inf.handle} · {labelOf(NICHES, inf.niche)} · {inf.imageCount} imagens
                      </div>
                    </div>
                    {inf.status === 'archived' && <Badge>Arquivado</Badge>}
                    <span className="meta nowrap">{timeAgo(inf.updatedAt)}</span>
                  </Link>
                ))}
                {isLoading && [0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 54, margin: '6px 0' }} />)}
              </div>
            )}
          </div>
        </Card>

        <Card className="dash-projects">
          <div className="card-header">
            <h2>Projetos recentes</h2>
          </div>
          <div className="card-body">
            {data && data.recentProjects.length === 0 ? (
              <p className="muted" style={{ fontSize: 14 }}>
                Nenhum conteúdo ou campanha ainda. Use os atalhos para começar.
              </p>
            ) : (
              <div className="list">
                {(data?.recentProjects ?? []).map((p) => (
                  <Link key={`${p.type}-${p.id}`} to={p.type === 'content' ? '/conteudo' : '/afiliados'} className="list-item list-link">
                    <span className="project-icon">{p.type === 'content' ? <Clapperboard aria-hidden /> : <Handshake aria-hidden />}</span>
                    <div className="grow">
                      <div className="title truncate">{p.title}</div>
                      <div className="meta truncate">
                        {p.type === 'content' ? 'Conteúdo' : 'Campanha'}
                        {nameOf(p.influencerId) ? ` · ${nameOf(p.influencerId)}` : ''} · {timeAgo(p.updatedAt)}
                      </div>
                    </div>
                    <StatusBadge
                      status={p.status}
                      label={p.type === 'content' ? CONTENT_STATUS_LABELS[p.status as keyof typeof CONTENT_STATUS_LABELS] : CAMPAIGN_STATUS_LABELS[p.status as keyof typeof CAMPAIGN_STATUS_LABELS]}
                    />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </Card>

        <Card className="dash-images">
          <div className="card-header">
            <h2>Imagens recentes</h2>
            <Link to="/galeria" className="btn btn-ghost btn-sm">
              Galeria <ArrowRight aria-hidden />
            </Link>
          </div>
          <div className="card-body">
            {data && data.recentImages.length === 0 ? (
              <EmptyState icon={<ImageIcon />} title="Galeria vazia">
                As imagens geradas ou enviadas aparecerão aqui.
              </EmptyState>
            ) : (
              <div className="thumb-strip">
                {(data?.recentImages ?? []).map((m) => (
                  <button key={m.id} type="button" className="thumb" onClick={() => setViewing(m)} aria-label="Abrir imagem">
                    <MediaImage mediaId={m.id} alt={m.caption || 'Imagem recente'} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      <GenerateDialog open={generateOpen} onClose={() => setGenerateOpen(false)} />
      <MediaViewer media={viewing} onClose={() => setViewing(null)} />
    </>
  );
}

function Stat({ icon, label, value, sub, loading }: { icon: React.ReactNode; label: string; value?: number; sub: string; loading: boolean }) {
  return (
    <Card className="stat">
      <div className="stat-top">
        <span>{label}</span>
        <span className="stat-icon" aria-hidden>
          {icon}
        </span>
      </div>
      {loading ? <div className="skeleton" style={{ height: 34, width: 70, marginTop: 14 }} /> : <div className="stat-value">{formatNumber(value ?? 0)}</div>}
      <div className="stat-sub">{sub || ' '}</div>
    </Card>
  );
}
