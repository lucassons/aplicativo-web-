import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { GalleryVerticalEnd, Lock, Sparkles, Upload } from 'lucide-react';
import type { MediaItem } from '../../../shared/types';
import { GenerateDialog } from '../components/GenerateDialog';
import { MediaViewer } from '../components/MediaViewer';
import { UploadDialog } from '../components/UploadDialog';
import { Button, EmptyState, ErrorState, PageHeader, Segmented } from '../components/ui';
import { useCampaigns, useInfluencers, useMediaPages } from '../lib/queries';
import { MediaTile } from './InfluencerProfilePage';

type Kind = 'all' | 'generated' | 'upload' | 'reference';

export default function GalleryPage() {
  const [params, setParams] = useSearchParams();
  const influencerId = params.get('influencerId') ?? '';
  const campaignId = params.get('campaignId') ?? '';
  const [kind, setKind] = useState<Kind>('all');
  const [viewing, setViewing] = useState<MediaItem | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [generateOpen, setGenerateOpen] = useState(false);

  const influencers = useInfluencers('all');
  const campaigns = useCampaigns();
  const pages = useMediaPages({
    influencerId: influencerId || undefined,
    campaignId: campaignId || undefined,
    kind: kind === 'generated' || kind === 'upload' ? kind : undefined,
    reference: kind === 'reference' || undefined,
  });
  const { isLoading, error, refetch } = pages;
  const items = pages.data?.pages.flatMap((p) => p.items) ?? [];
  const total = pages.data?.pages[0]?.total ?? 0;

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const nameOf = (id: string | null) => influencers.data?.find((i) => i.id === id)?.stageName;
  const filtered = Boolean(influencerId || campaignId || kind !== 'all');

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <Lock size={13} aria-hidden /> Acesso somente com sessão
          </>
        }
        title="Galeria privada"
        description="Todas as imagens geradas e enviadas. Arquivos são entregues apenas para a sua sessão autenticada."
        actions={
          <>
            <Button icon={<Upload />} onClick={() => setUploadOpen(true)}>
              Enviar imagem
            </Button>
            <Button variant="primary" icon={<Sparkles />} onClick={() => setGenerateOpen(true)} disabled={!influencers.data?.some((i) => i.status === 'active')}>
              Gerar imagem
            </Button>
          </>
        }
      />

      <div className="toolbar">
        <select className="select" aria-label="Filtrar por personagem" value={influencerId} onChange={(e) => setFilter('influencerId', e.target.value)}>
          <option value="">Todos os personagens</option>
          <option value="none">Sem personagem</option>
          {influencers.data?.map((i) => (
            <option key={i.id} value={i.id}>
              {i.stageName}
            </option>
          ))}
        </select>
        <select className="select" aria-label="Filtrar por campanha" value={campaignId} onChange={(e) => setFilter('campaignId', e.target.value)}>
          <option value="">Todas as campanhas</option>
          <option value="none">Sem campanha</option>
          {campaigns.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.productName}
            </option>
          ))}
        </select>
        <Segmented
          label="Tipo de imagem"
          value={kind}
          onChange={setKind}
          options={[
            { value: 'all', label: 'Todas' },
            { value: 'generated', label: 'Geradas por IA' },
            { value: 'upload', label: 'Enviadas' },
            { value: 'reference', label: 'Referências' },
          ]}
        />
        {pages.data && (
          <span className="subtle" style={{ fontSize: 13, marginLeft: 'auto' }}>
            {total} {total === 1 ? 'imagem' : 'imagens'}
          </span>
        )}
      </div>

      {error && <ErrorState error={error} onRetry={() => refetch()} />}

      {isLoading ? (
        <div className="media-grid">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="skeleton" style={{ aspectRatio: '3 / 4' }} />
          ))}
        </div>
      ) : pages.data && items.length === 0 ? (
        <EmptyState
          icon={<GalleryVerticalEnd />}
          title={filtered ? 'Nenhuma imagem com esses filtros' : 'A galeria está vazia'}
          actions={
            filtered ? (
              <Button
                onClick={() => {
                  setParams({}, { replace: true });
                  setKind('all');
                }}
              >
                Limpar filtros
              </Button>
            ) : (
              <Button icon={<Upload />} onClick={() => setUploadOpen(true)}>
                Enviar imagem
              </Button>
            )
          }
        >
          {filtered ? 'Ajuste os filtros acima.' : 'Gere imagens a partir de um personagem ou envie imagens próprias autorizadas.'}
        </EmptyState>
      ) : (
        <>
          <div className="media-grid">
            {items.map((m) => (
              <div key={m.id} className="media-cell">
                <MediaTile media={m} onOpen={() => setViewing(m)} label={`Abrir imagem${nameOf(m.influencerId) ? ` de ${nameOf(m.influencerId)}` : ''}`} />
                <div className="media-caption truncate">{nameOf(m.influencerId) ?? <span className="subtle">Sem personagem</span>}</div>
              </div>
            ))}
          </div>
          {pages.hasNextPage && (
            <div className="row" style={{ justifyContent: 'center', marginTop: 24 }}>
              <Button loading={pages.isFetchingNextPage} onClick={() => pages.fetchNextPage()}>
                Carregar mais ({total - items.length} restantes)
              </Button>
            </div>
          )}
        </>
      )}

      <MediaViewer media={viewing} onClose={() => setViewing(null)} />
      <UploadDialog open={uploadOpen} onClose={() => setUploadOpen(false)} influencerId={influencerId && influencerId !== 'none' ? influencerId : undefined} />
      <GenerateDialog
        open={generateOpen}
        onClose={() => setGenerateOpen(false)}
        influencerId={influencerId && influencerId !== 'none' ? influencerId : undefined}
        campaignId={campaignId && campaignId !== 'none' ? campaignId : undefined}
      />
    </>
  );
}
