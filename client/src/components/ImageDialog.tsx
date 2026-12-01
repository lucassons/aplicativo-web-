import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Copy, Download, Star, Trash2 } from 'lucide-react';
import { ASPECT_RATIOS, SHOT_TYPES, optionLabel } from '@nexus/shared';
import { errorMessage } from '../lib/api';
import { formatBytes, formatDateTime, formatDuration } from '../lib/format';
import {
  useCampaigns,
  useDeleteImage,
  useImageDetail,
  useInfluencerOptions,
  useSetMainImage,
  useUpdateImage,
} from '../lib/queries';
import { useToast } from '../providers/toast';
import { Button, buttonClass } from './ui/button';
import { Badge, Spinner, StatusBadge } from './ui/feedback';
import { Field, Select, Switch } from './ui/form';
import { DefinitionList } from './ui/layout';
import { Modal, useConfirm } from './ui/overlay';

/** Visualização ampliada de uma imagem + metadados da geração + ações. */
export function ImageDialog({ imageId, onClose }: { imageId: string | null; onClose: () => void }) {
  const toast = useToast();
  const confirm = useConfirm();
  const detail = useImageDetail(imageId);
  const influencers = useInfluencerOptions();
  const campaigns = useCampaigns();
  const update = useUpdateImage();
  const remove = useDeleteImage();
  const setMain = useSetMainImage();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => setLoaded(false), [imageId]);

  const image = detail.data;
  const isMain = !!image?.isMainImageOf.some((i) => i.id === image.influencerId);

  async function patch(p: Parameters<typeof update.mutateAsync>[0]['patch'], message: string) {
    if (!image) return;
    try {
      await update.mutateAsync({ id: image.id, patch: p });
      toast.success(message);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function handleDelete() {
    if (!image) return;
    const usage = [
      image.isMainImageOf.length ? `é a imagem principal de ${image.isMainImageOf.map((i) => i.name).join(', ')}` : '',
      image.usedInContents.length ? `está em ${image.usedInContents.length} conteúdo(s)` : '',
    ].filter(Boolean);
    const { confirmed } = await confirm({
      title: 'Excluir imagem?',
      tone: 'danger',
      confirmLabel: 'Excluir definitivamente',
      message: (
        <>
          O arquivo será apagado do armazenamento privado. Esta ação não pode ser desfeita.
          {usage.length > 0 && <span className="text-warning mt-2 block">Atenção: esta imagem {usage.join(' e ')}.</span>}
        </>
      ),
    });
    if (!confirmed) return;
    try {
      await remove.mutateAsync(image.id);
      toast.success('Imagem excluída.');
      onClose();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  const gen = image?.generation;

  return (
    <Modal open={!!imageId} onClose={onClose} size="xl" title={image?.title || 'Detalhes da imagem'}>
      {detail.isLoading || !image ? (
        <div className="flex min-h-64 items-center justify-center">
          {detail.isError ? <p className="text-danger text-sm">{errorMessage(detail.error)}</p> : <Spinner className="text-accent" />}
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="checker relative flex min-h-64 items-center justify-center overflow-hidden rounded-2xl">
            {!loaded && <Spinner className="text-accent absolute" />}
            <img
              src={image.url}
              alt={image.title || 'Imagem da galeria'}
              onLoad={() => setLoaded(true)}
              className="max-h-[70dvh] w-auto object-contain"
            />
          </div>

          <div className="space-y-5">
            <div className="flex flex-wrap gap-1.5">
              <Badge tone={image.source === 'generated' ? 'accent' : 'neutral'}>
                {image.source === 'generated' ? 'Gerada por IA' : 'Enviada'}
              </Badge>
              {image.isReference && <Badge tone="violet">Referência de identidade</Badge>}
              {isMain && <Badge tone="success">Imagem principal</Badge>}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <a href={`${image.url}?download=1`} className={buttonClass('secondary', 'sm')}>
                <Download className="size-4" />
                Baixar
              </a>
              <Button
                size="sm"
                icon={<Star className="size-4" />}
                disabled={!image.influencerId || isMain}
                loading={setMain.isPending}
                onClick={async () => {
                  try {
                    await setMain.mutateAsync({ influencerId: image.influencerId!, imageId: image.id });
                    toast.success('Definida como imagem principal.');
                  } catch (err) {
                    toast.error(errorMessage(err));
                  }
                }}
              >
                {isMain ? 'Principal' : 'Tornar principal'}
              </Button>
            </div>

            <div className="space-y-3">
              <Field label="Personagem">
                {(p) => (
                  <Select
                    {...p}
                    value={image.influencerId ?? ''}
                    disabled={update.isPending}
                    onChange={(e) => patch({ influencerId: e.target.value || null }, 'Personagem atualizado.')}
                  >
                    <option value="">Nenhum</option>
                    {influencers.data?.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name} (@{i.handle})
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="Campanha">
                {(p) => (
                  <Select
                    {...p}
                    value={image.campaignId ?? ''}
                    disabled={update.isPending}
                    onChange={(e) => patch({ campaignId: e.target.value || null }, 'Campanha atualizada.')}
                  >
                    <option value="">Nenhuma</option>
                    {campaigns.data?.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.productName} · {c.brand}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <div className="border-line bg-surface-2/50 rounded-xl border p-3.5">
                <Switch
                  checked={image.isReference}
                  disabled={!image.influencerId || update.isPending}
                  onChange={(v) =>
                    patch({ isReference: v }, v ? 'Marcada como referência de identidade.' : 'Referência removida.')
                  }
                  label="Referência de identidade"
                  description={
                    image.influencerId
                      ? 'Enviada ao provedor nas próximas gerações deste personagem.'
                      : 'Associe a um personagem para usar como referência.'
                  }
                />
              </div>
            </div>

            <DefinitionList
              items={[
                { label: 'Criada em', value: formatDateTime(image.createdAt) },
                {
                  label: 'Arquivo',
                  value: `${image.mimeType.replace('image/', '').toUpperCase()} · ${image.width ?? '?'}×${image.height ?? '?'} · ${formatBytes(image.sizeBytes)}`,
                },
                ...(image.usedInContents.length
                  ? [
                      {
                        label: 'Usada em',
                        value: (
                          <span className="flex flex-wrap gap-1">
                            {image.usedInContents.map((c) => (
                              <Link key={c.id} to="/conteudo" className="text-accent hover:underline">
                                {c.title}
                              </Link>
                            ))}
                          </span>
                        ),
                      },
                    ]
                  : []),
              ]}
            />

            {gen && (
              <div>
                <h3 className="font-display mb-1 text-sm font-semibold">Informações da geração</h3>
                <DefinitionList
                  items={[
                    { label: 'Status', value: <StatusBadge status={gen.status} label={gen.status === 'succeeded' ? 'Concluída' : gen.status} /> },
                    { label: 'Provedor / modelo', value: `${gen.provider} · ${gen.model}` },
                    { label: 'Duração', value: formatDuration(gen.durationMs) },
                    { label: 'Formato', value: optionLabel(ASPECT_RATIOS, gen.aspectRatio) },
                    ...(gen.shot ? [{ label: 'Enquadramento', value: optionLabel(SHOT_TYPES, gen.shot) }] : []),
                    { label: 'Referências usadas', value: String(gen.referenceCount) },
                    ...(gen.scene ? [{ label: 'Cena', value: gen.scene }] : []),
                  ]}
                />
                <details className="border-line mt-3 rounded-xl border">
                  <summary className="text-muted hover:text-fg cursor-pointer px-3.5 py-2.5 text-xs font-medium">
                    Ver prompt completo
                  </summary>
                  <div className="border-line border-t">
                    <button
                      type="button"
                      className="text-muted hover:text-fg flex items-center gap-1 px-3.5 pt-2 text-xs"
                      onClick={() => navigator.clipboard?.writeText(gen.prompt).then(() => toast.info('Prompt copiado.'))}
                    >
                      <Copy className="size-3.5" /> Copiar
                    </button>
                    <pre className="text-muted max-h-60 overflow-auto p-3.5 font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
                      {gen.prompt}
                    </pre>
                  </div>
                </details>
              </div>
            )}

            <Button variant="danger" className="w-full" icon={<Trash2 className="size-4" />} onClick={handleDelete} loading={remove.isPending}>
              Excluir imagem
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
