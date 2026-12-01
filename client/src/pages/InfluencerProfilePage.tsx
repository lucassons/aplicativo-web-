import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Fingerprint,
  ImagePlus,
  Images,
  Pencil,
  ShieldCheck,
  Sparkles,
  Trash2,
  XCircle,
  Clock,
} from 'lucide-react';
import { NICHES, PERSONALITY_TRAITS, PRESENTATIONS, labelOf } from '../../../shared/options';
import type { MediaItem } from '../../../shared/types';
import { CharacterPreview } from '../components/CharacterPreview';
import { GenerateDialog } from '../components/GenerateDialog';
import { MediaImage, MediaKindBadge } from '../components/media';
import { MediaViewer } from '../components/MediaViewer';
import { UploadDialog } from '../components/UploadDialog';
import { ActionMenu, Alert, Badge, Button, Card, EmptyState, ErrorState, Loading } from '../components/ui';
import { ApiError } from '../lib/api';
import { formatDateTime, timeAgo } from '../lib/format';
import { useInfluencer } from '../lib/queries';
import { useInfluencerActions } from './shared';

export default function InfluencerProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useInfluencer(id);
  const { duplicate, setArchived, confirmRemove } = useInfluencerActions();
  const [generateOpen, setGenerateOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [viewing, setViewing] = useState<MediaItem | null>(null);

  if (isLoading) return <Loading />;
  if (error instanceof ApiError && error.status === 404) {
    return (
      <EmptyState icon={<XCircle />} title="Personagem não encontrado" actions={<Link to="/influenciadores" className="btn">Voltar à biblioteca</Link>}>
        Ele pode ter sido excluído.
      </EmptyState>
    );
  }
  if (error || !data) return <ErrorState error={error} onRetry={() => refetch()} />;

  const { influencer: inf, identitySheet: sheet, references, images, generations } = data;
  const archived = inf.status === 'archived';

  return (
    <>
      <Link to="/influenciadores" className="btn btn-ghost btn-sm back-link">
        <ArrowLeft aria-hidden /> Influenciadores
      </Link>

      <section className="profile-hero card">
        <div className="profile-portrait">
          {inf.mainImageId ? (
            <button type="button" onClick={() => setViewing(images.find((m) => m.id === inf.mainImageId) ?? null)} aria-label="Ampliar imagem principal">
              <MediaImage mediaId={inf.mainImageId} alt={inf.stageName} eager />
            </button>
          ) : (
            <>
              <CharacterPreview appearance={inf.appearance} name={inf.stageName} />
              <span className="cover-tag">Prévia esquemática — ainda sem imagem</span>
            </>
          )}
        </div>
        <div className="profile-info">
          <div className="row" style={{ gap: 8 }}>
            {archived ? <Badge>Arquivado</Badge> : <Badge tone="success">Ativo</Badge>}
            <Badge tone="accent">{labelOf(NICHES, inf.niche)}</Badge>
            <Badge>{inf.age} anos · adulto fictício</Badge>
            <Badge>{labelOf(PRESENTATIONS, inf.appearance.presentation)}</Badge>
          </div>
          <h1>{inf.stageName}</h1>
          <div className="profile-handle mono">@{inf.handle}</div>
          {inf.bio ? <p className="profile-bio">{inf.bio}</p> : <p className="subtle">Sem biografia.</p>}
          <div className="profile-stats">
            <div>
              <strong>{inf.imageCount}</strong>
              <span>imagens</span>
            </div>
            <div>
              <strong>{inf.referenceCount}</strong>
              <span>referências</span>
            </div>
            <div>
              <strong>{inf.contentCount}</strong>
              <span>conteúdos</span>
            </div>
            <div>
              <strong>{inf.campaignCount}</strong>
              <span>campanhas</span>
            </div>
          </div>
          <div className="row" style={{ marginTop: 'auto' }}>
            <Button variant="primary" icon={<Sparkles />} onClick={() => setGenerateOpen(true)} disabled={archived} title={archived ? 'Restaure o personagem para gerar' : undefined}>
              Gerar imagem
            </Button>
            <Link to={`/criador/${inf.id}`} className="btn">
              <Pencil aria-hidden /> Editar
            </Link>
            <ActionMenu label="Mais ações do personagem">
              {(close) => (
                <>
                  <button role="menuitem" onClick={() => { close(); duplicate.mutate(inf); }}>
                    <Copy aria-hidden /> Duplicar
                  </button>
                  <button role="menuitem" onClick={() => { close(); setArchived.mutate({ inf, archived: !archived }); }}>
                    {archived ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />} {archived ? 'Restaurar' : 'Arquivar'}
                  </button>
                  <hr />
                  <button role="menuitem" className="danger" onClick={() => { close(); void confirmRemove(inf, () => navigate('/influenciadores')); }}>
                    <Trash2 aria-hidden /> Excluir
                  </button>
                </>
              )}
            </ActionMenu>
          </div>
        </div>
      </section>

      <div className="profile-grid">
        <Card>
          <div className="card-header">
            <h2 className="row" style={{ gap: 8 }}>
              <Fingerprint size={17} aria-hidden /> Ficha de identidade
            </h2>
            <Badge tone="info">Reutilizada em toda geração</Badge>
          </div>
          <div className="card-body">
            <dl className="kv">
              <dt>Aparência geral</dt>
              <dd>{sheet.generalAppearance}</dd>
              <dt>Características faciais</dt>
              <dd>{sheet.facialFeatures}</dd>
              <dt>Olhos</dt>
              <dd>{sheet.eyes}</dd>
              <dt>Cabelo</dt>
              <dd>{sheet.hair}</dd>
              <dt>Estilo visual</dt>
              <dd>{sheet.visualStyle}</dd>
              <dt>Fotografia</dt>
              <dd>{sheet.photography}</dd>
              <dt>Descrição de identidade</dt>
              <dd style={{ whiteSpace: 'pre-wrap' }}>{sheet.identityDescription || <span className="subtle">Não informada</span>}</dd>
              <dt>Referências autorizadas</dt>
              <dd>{sheet.referenceImages}</dd>
            </dl>
            <div style={{ marginTop: 16 }}>
              <Alert tone="info">
                A consistência entre imagens depende do modelo de IA. Modelos que aceitam imagens de referência (ex.: Gemini de imagem) recebem a imagem
                principal e as referências autorizadas; os demais usam apenas esta ficha textual — o rosto pode variar.
              </Alert>
            </div>
          </div>
        </Card>

        <div className="stack">
          <Card>
            <div className="card-header">
              <h2>Personalidade</h2>
            </div>
            <div className="card-body stack" style={{ gap: 12 }}>
              <div className="chips">
                {inf.personalityTraits.length ? (
                  inf.personalityTraits.map((t) => (
                    <span key={t} className="badge badge-outline">
                      {labelOf(PERSONALITY_TRAITS, t)}
                    </span>
                  ))
                ) : (
                  <span className="subtle">Nenhum traço selecionado.</span>
                )}
              </div>
              {inf.personalityNotes && <p className="muted" style={{ fontSize: 14 }}>{inf.personalityNotes}</p>}
              {inf.nicheDetail && (
                <p style={{ fontSize: 14 }}>
                  <span className="subtle">Foco do nicho:</span> {inf.nicheDetail}
                </p>
              )}
            </div>
          </Card>
          <Card>
            <div className="card-header">
              <h2>Registro</h2>
            </div>
            <div className="card-body">
              <dl className="kv">
                <dt>Identificador</dt>
                <dd className="mono">{inf.id}</dd>
                <dt>Criado em</dt>
                <dd>{formatDateTime(inf.createdAt)}</dd>
                <dt>Atualizado em</dt>
                <dd>{formatDateTime(inf.updatedAt)}</dd>
              </dl>
            </div>
          </Card>
        </div>
      </div>

      <div className="section-title">
        <h2 className="row" style={{ gap: 8 }}>
          <ShieldCheck size={18} aria-hidden /> Imagens de referência autorizadas
        </h2>
        <Button size="sm" icon={<ImagePlus />} onClick={() => setUploadOpen(true)}>
          Adicionar referência
        </Button>
      </div>
      {references.length === 0 ? (
        <EmptyState icon={<ShieldCheck />} title="Nenhuma referência ainda">
          Envie imagens do próprio personagem (geradas aqui ou criadas por você) para reforçar a identidade nas próximas gerações. Use apenas imagens
          que você tem direito de usar.
        </EmptyState>
      ) : (
        <div className="media-grid compact">
          {references.map((m) => (
            <MediaTile key={m.id} media={m} onOpen={() => setViewing(m)} isMain={m.id === inf.mainImageId} />
          ))}
        </div>
      )}

      <div className="section-title">
        <h2 className="row" style={{ gap: 8 }}>
          <Images size={18} aria-hidden /> Imagens do personagem
        </h2>
        <Link to={`/galeria?influencerId=${inf.id}`} className="btn btn-ghost btn-sm">
          Abrir na galeria
        </Link>
      </div>
      {images.length === 0 ? (
        <EmptyState
          icon={<Images />}
          title="Nenhuma imagem"
          actions={
            <Button variant="primary" icon={<Sparkles />} onClick={() => setGenerateOpen(true)} disabled={archived}>
              Gerar a primeira
            </Button>
          }
        >
          As imagens geradas para este personagem ficam salvas na biblioteca privada.
        </EmptyState>
      ) : (
        <div className="media-grid">
          {images.map((m) => (
            <MediaTile key={m.id} media={m} onOpen={() => setViewing(m)} isMain={m.id === inf.mainImageId} />
          ))}
        </div>
      )}

      {generations.length > 0 && (
        <>
          <div className="section-title">
            <h2 className="row" style={{ gap: 8 }}>
              <Clock size={18} aria-hidden /> Histórico de gerações
            </h2>
          </div>
          <Card>
            <div className="card-body list">
              {generations.map((g) => (
                <div key={g.id} className="list-item">
                  {g.status === 'succeeded' ? (
                    <CheckCircle2 size={18} style={{ color: 'var(--success)', flex: 'none' }} aria-label="Sucesso" />
                  ) : g.status === 'failed' ? (
                    <XCircle size={18} style={{ color: 'var(--danger)', flex: 'none' }} aria-label="Falhou" />
                  ) : (
                    <span className="spinner" aria-label="Em andamento" />
                  )}
                  <div className="grow">
                    <div className="title truncate">
                      {g.provider} · <span className="mono">{g.model}</span>
                    </div>
                    <div className="meta">{g.error ?? (g.status === 'succeeded' ? 'Imagem salva na galeria' : 'Em andamento')}</div>
                  </div>
                  <span className="meta nowrap">{timeAgo(g.createdAt)}</span>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}

      <GenerateDialog open={generateOpen} onClose={() => setGenerateOpen(false)} influencerId={inf.id} />
      <UploadDialog open={uploadOpen} onClose={() => setUploadOpen(false)} influencerId={inf.id} asReference />
      <MediaViewer media={viewing} onClose={() => setViewing(null)} />
    </>
  );
}

export function MediaTile({ media, onOpen, isMain, label }: { media: MediaItem; onOpen: () => void; isMain?: boolean; label?: string }) {
  return (
    <button type="button" className="media-tile" onClick={onOpen} aria-label={label ?? 'Abrir imagem'}>
      <MediaImage mediaId={media.id} alt={media.caption || 'Imagem'} />
      <div className="media-tile-overlay">
        <MediaKindBadge media={media} />
        {isMain && <span className="badge badge-accent">Principal</span>}
        {media.isReference && <span className="badge badge-success">Ref.</span>}
      </div>
    </button>
  );
}
