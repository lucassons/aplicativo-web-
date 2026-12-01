import { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Download, Star, Trash2 } from 'lucide-react';
import type { MediaItem } from '../../../shared/types';
import { IMAGE_PROVIDER_LABELS, type ImageProviderId } from '../../../shared/options';
import { api, errorMessage } from '../lib/api';
import { formatBytes, formatDateTime } from '../lib/format';
import { invalidateData, useCampaigns, useInfluencers } from '../lib/queries';
import { Modal, useFeedback } from './feedback';
import { MediaImage, MediaKindBadge } from './media';
import { Badge, Button, Checkbox, Field } from './ui';

/** Visualização ampliada de uma imagem com informações da geração e ações. */
export function MediaViewer({ media, onClose }: { media: MediaItem | null; onClose: () => void }) {
  const { toast, confirm } = useFeedback();
  const influencers = useInfluencers('all');
  const campaigns = useCampaigns();
  const [current, setCurrent] = useState<MediaItem | null>(media);
  const [refAuthorized, setRefAuthorized] = useState(false);

  useEffect(() => {
    setCurrent(media);
    setRefAuthorized(false);
  }, [media]);

  const update = useMutation({
    mutationFn: (patch: Record<string, unknown>) => api.patch<{ media: MediaItem }>(`/api/media/${current!.id}`, patch),
    onSuccess: async ({ media: m }) => {
      setCurrent(m);
      toast('success', 'Imagem atualizada');
      await invalidateData();
    },
    onError: (err) => toast('error', 'Não foi possível atualizar', errorMessage(err)),
  });

  const setMain = useMutation({
    mutationFn: () => api.put(`/api/influencers/${current!.influencerId}/main-image`, { mediaId: current!.id }),
    onSuccess: async () => {
      toast('success', 'Imagem principal definida');
      await invalidateData();
    },
    onError: (err) => toast('error', 'Falha', errorMessage(err)),
  });

  const remove = useMutation({
    mutationFn: () => api.del(`/api/media/${current!.id}`),
    onSuccess: async () => {
      toast('success', 'Imagem excluída');
      await invalidateData();
      onClose();
    },
    onError: (err) => toast('error', 'Não foi possível excluir', errorMessage(err)),
  });

  if (!current) return null;
  const influencer = influencers.data?.find((i) => i.id === current.influencerId);
  const isMain = influencer?.mainImageId === current.id;
  const gen = current.generation;

  return (
    <Modal open={Boolean(media)} onClose={onClose} size="xl" title="Detalhes da imagem" description={formatDateTime(current.createdAt)}>
      <div className="viewer">
        <div className="viewer-image">
          <MediaImage mediaId={current.id} alt={current.caption || 'Imagem da galeria'} eager />
        </div>
        <div className="viewer-info stack">
          <div className="row">
            <MediaKindBadge media={current} />
            {current.isReference && <Badge tone="success">Referência autorizada</Badge>}
            {isMain && (
              <Badge tone="accent" icon={<Star />}>
                Principal
              </Badge>
            )}
          </div>

          <dl className="kv">
            <dt>Dimensões</dt>
            <dd>{current.width && current.height ? `${current.width} × ${current.height}px` : '—'}</dd>
            <dt>Arquivo</dt>
            <dd>
              {current.mimeType.replace('image/', '').toUpperCase()} · {formatBytes(current.sizeBytes)}
            </dd>
            {gen && (
              <>
                <dt>Provedor</dt>
                <dd>{IMAGE_PROVIDER_LABELS[gen.provider as ImageProviderId] ?? gen.provider}</dd>
                <dt>Modelo</dt>
                <dd className="mono">{gen.model}</dd>
                <dt>Formato</dt>
                <dd>{gen.aspectRatio}</dd>
                <dt>Referências usadas</dt>
                <dd>{gen.referenceCount}</dd>
              </>
            )}
            {current.caption && (
              <>
                <dt>Legenda</dt>
                <dd>{current.caption}</dd>
              </>
            )}
          </dl>

          <Field label="Personagem" htmlFor="mv-inf">
            <select
              id="mv-inf"
              className="select"
              value={current.influencerId ?? ''}
              disabled={update.isPending}
              onChange={(e) => update.mutate({ influencerId: e.target.value || null })}
            >
              <option value="">Nenhum</option>
              {influencers.data?.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.stageName}
                  {i.status === 'archived' ? ' (arquivado)' : ''}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Campanha" htmlFor="mv-camp">
            <select
              id="mv-camp"
              className="select"
              value={current.campaignId ?? ''}
              disabled={update.isPending}
              onChange={(e) => update.mutate({ campaignId: e.target.value || null })}
            >
              <option value="">Nenhuma</option>
              {campaigns.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.productName}
                </option>
              ))}
            </select>
          </Field>

          {current.influencerId && (
            <div className="stack" style={{ gap: 10 }}>
              {current.isReference ? (
                <Button size="sm" onClick={() => update.mutate({ isReference: false })} loading={update.isPending}>
                  Deixar de usar como referência
                </Button>
              ) : (
                <>
                  <Checkbox checked={refAuthorized} onChange={setRefAuthorized}>
                    Tenho autorização para usar esta imagem como referência do personagem fictício.
                  </Checkbox>
                  <Button
                    size="sm"
                    disabled={!refAuthorized}
                    loading={update.isPending}
                    onClick={() => update.mutate({ isReference: true, referenceAuthorized: true })}
                  >
                    Marcar como referência de identidade
                  </Button>
                </>
              )}
              {!isMain && (
                <Button size="sm" icon={<Star />} loading={setMain.isPending} onClick={() => setMain.mutate()}>
                  Definir como imagem principal
                </Button>
              )}
            </div>
          )}

          {gen?.prompt && (
            <details className="details">
              <summary>Prompt utilizado</summary>
              <pre className="code-block">{gen.prompt}</pre>
            </details>
          )}

          <div className="row" style={{ marginTop: 'auto', paddingTop: 8 }}>
            <a className="btn btn-sm" href={`${current.url}?download=1`} download>
              <Download aria-hidden /> Baixar
            </a>
            <Button
              size="sm"
              variant="danger"
              icon={<Trash2 />}
              loading={remove.isPending}
              onClick={async () => {
                const { confirmed } = await confirm({
                  title: 'Excluir imagem?',
                  message: 'O arquivo será removido permanentemente da biblioteca privada. Conteúdos que usam esta imagem ficarão sem imagem.',
                  confirmLabel: 'Excluir imagem',
                });
                if (confirmed) remove.mutate();
              }}
            >
              Excluir
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
