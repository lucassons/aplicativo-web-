import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Clapperboard, ImageIcon, ImagePlus, Pencil, Plus, Sparkles, Trash2, X } from 'lucide-react';
import {
  CONTENT_CATEGORIES,
  CONTENT_STATUSES,
  CONTENT_STATUS_LABELS,
  labelOf,
  type ContentCategory,
  type ContentStatus,
} from '../../../shared/options';
import { contentInputSchema } from '../../../shared/schemas';
import type { ContentItem, MediaItem } from '../../../shared/types';
import { Modal, useFeedback } from '../components/feedback';
import { GenerateDialog } from '../components/GenerateDialog';
import { MediaImage } from '../components/media';
import { ActionMenu, Badge, Button, Card, EmptyState, ErrorState, Field, PageHeader, SearchInput, Segmented } from '../components/ui';
import { api, ApiError, errorMessage } from '../lib/api';
import { timeAgo } from '../lib/format';
import { invalidateData, useCampaigns, useContents, useInfluencers, useMedia } from '../lib/queries';
import { StatusBadge } from './shared';

type GroupBy = 'none' | 'influencer' | 'campaign';

export default function ContentPage() {
  const [params, setParams] = useSearchParams();
  const [influencerId, setInfluencerId] = useState('');
  const [campaignId, setCampaignId] = useState('');
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [groupBy, setGroupBy] = useState<GroupBy>('none');
  const [editing, setEditing] = useState<ContentItem | 'new' | null>(null);
  const [generateFor, setGenerateFor] = useState<ContentItem | null>(null);
  const { toast, confirm } = useFeedback();

  useEffect(() => {
    if (params.get('novo') === '1') {
      setEditing('new');
      params.delete('novo');
      setParams(params, { replace: true });
    }
  }, [params, setParams]);

  const influencers = useInfluencers('all');
  const campaigns = useCampaigns();
  const { data, isLoading, error, refetch } = useContents({
    influencerId: influencerId || undefined,
    campaignId: campaignId || undefined,
    status: status || undefined,
    q: q || undefined,
  });
  const nameOf = (id: string | null) => influencers.data?.find((i) => i.id === id)?.stageName;
  const campaignOf = (id: string | null) => campaigns.data?.find((c) => c.id === id)?.productName;

  const quickUpdate = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<ContentItem> }) => api.patch(`/api/contents/${id}`, patch),
    onSuccess: async () => {
      toast('success', 'Conteúdo atualizado');
      await invalidateData();
    },
    onError: (err) => toast('error', 'Falha', errorMessage(err)),
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.del(`/api/contents/${id}`),
    onSuccess: async () => {
      toast('success', 'Conteúdo excluído');
      await invalidateData();
    },
    onError: (err) => toast('error', 'Não foi possível excluir', errorMessage(err)),
  });

  const groups = useMemo(() => {
    const items = data ?? [];
    if (groupBy === 'none') return [{ key: 'all', title: '', items }];
    const map = new Map<string, ContentItem[]>();
    for (const item of items) {
      const key = (groupBy === 'influencer' ? item.influencerId : item.campaignId) ?? '__none';
      map.set(key, [...(map.get(key) ?? []), item]);
    }
    return [...map.entries()].map(([key, list]) => ({
      key,
      title:
        key === '__none'
          ? groupBy === 'influencer'
            ? 'Sem personagem'
            : 'Sem campanha'
          : ((groupBy === 'influencer' ? nameOf(key) : campaignOf(key)) ?? '—'),
      items: list,
    }));
  }, [data, groupBy, influencers.data, campaigns.data]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <Clapperboard size={13} aria-hidden /> Estúdio de conteúdo
          </>
        }
        title="Conteúdo"
        description="Organize posts, stories e reviews por personagem e campanha — do rascunho ao concluído."
        actions={
          <Button variant="primary" icon={<Plus />} onClick={() => setEditing('new')}>
            Novo conteúdo
          </Button>
        }
      />

      <div className="toolbar">
        <SearchInput value={q} onChange={setQ} placeholder="Buscar conteúdo" />
        <select className="select" aria-label="Filtrar por personagem" value={influencerId} onChange={(e) => setInfluencerId(e.target.value)}>
          <option value="">Todos os personagens</option>
          {influencers.data?.map((i) => (
            <option key={i.id} value={i.id}>
              {i.stageName}
            </option>
          ))}
        </select>
        <select className="select" aria-label="Filtrar por campanha" value={campaignId} onChange={(e) => setCampaignId(e.target.value)}>
          <option value="">Todas as campanhas</option>
          {campaigns.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.productName}
            </option>
          ))}
        </select>
        <select className="select" aria-label="Filtrar por status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Todos os status</option>
          {CONTENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {CONTENT_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <Segmented
          label="Agrupar"
          value={groupBy}
          onChange={setGroupBy}
          options={[
            { value: 'none', label: 'Galeria' },
            { value: 'influencer', label: 'Por personagem' },
            { value: 'campaign', label: 'Por campanha' },
          ]}
        />
      </div>

      {error && <ErrorState error={error} onRetry={() => refetch()} />}

      {isLoading ? (
        <div className="content-grid">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton" style={{ height: 300 }} />
          ))}
        </div>
      ) : data && data.length === 0 ? (
        <EmptyState icon={<Clapperboard />} title="Nenhum conteúdo encontrado" actions={<Button variant="primary" icon={<Plus />} onClick={() => setEditing('new')}>Criar conteúdo</Button>}>
          Crie um item para planejar uma publicação: título, personagem, prompt, imagem e status.
        </EmptyState>
      ) : (
        groups.map((g) => (
          <section key={g.key}>
            {g.title && (
              <div className="section-title">
                <h2>
                  {g.title} <span className="subtle">· {g.items.length}</span>
                </h2>
              </div>
            )}
            <div className="content-grid">
              {g.items.map((item) => (
                <Card key={item.id} className="content-card card-interactive">
                  <button type="button" className="content-cover" onClick={() => setEditing(item)} aria-label={`Editar ${item.title}`}>
                    {item.mediaId ? (
                      <MediaImage mediaId={item.mediaId} alt={item.title} />
                    ) : (
                      <div className="content-placeholder">
                        <ImageIcon aria-hidden />
                        <span>Sem imagem</span>
                      </div>
                    )}
                    <div className="cover-badges">
                      <StatusBadge status={item.status} label={CONTENT_STATUS_LABELS[item.status]} />
                    </div>
                  </button>
                  <div className="content-body">
                    <div className="row-between" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                      <h3 className="clamp-2" title={item.title}>
                        {item.title}
                      </h3>
                      <ActionMenu label={`Ações de ${item.title}`}>
                        {(close) => (
                          <>
                            <button role="menuitem" onClick={() => { close(); setEditing(item); }}>
                              <Pencil aria-hidden /> Editar
                            </button>
                            <button role="menuitem" disabled={!item.influencerId} onClick={() => { close(); setGenerateFor(item); }}>
                              <Sparkles aria-hidden /> Gerar imagem
                            </button>
                            <hr />
                            {CONTENT_STATUSES.filter((s) => s !== item.status).map((s) => (
                              <button key={s} role="menuitem" onClick={() => { close(); quickUpdate.mutate({ id: item.id, patch: { status: s } }); }}>
                                Mover para “{CONTENT_STATUS_LABELS[s]}”
                              </button>
                            ))}
                            <hr />
                            <button
                              role="menuitem"
                              className="danger"
                              onClick={async () => {
                                close();
                                const { confirmed } = await confirm({
                                  title: 'Excluir conteúdo?',
                                  message: `“${item.title}” será excluído. A imagem associada continua na galeria.`,
                                  confirmLabel: 'Excluir',
                                });
                                if (confirmed) remove.mutate(item.id);
                              }}
                            >
                              <Trash2 aria-hidden /> Excluir
                            </button>
                          </>
                        )}
                      </ActionMenu>
                    </div>
                    <div className="row" style={{ gap: 6 }}>
                      <Badge tone="outline">{labelOf(CONTENT_CATEGORIES, item.category)}</Badge>
                      {nameOf(item.influencerId) && <Badge tone="accent">{nameOf(item.influencerId)}</Badge>}
                      {campaignOf(item.campaignId) && <Badge>{campaignOf(item.campaignId)}</Badge>}
                    </div>
                    {item.description && <p className="content-desc">{item.description}</p>}
                    <div className="subtle" style={{ fontSize: 12, marginTop: 'auto' }}>
                      Atualizado {timeAgo(item.updatedAt)}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        ))
      )}

      <ContentForm
        item={editing}
        onClose={() => setEditing(null)}
        defaults={{ influencerId, campaignId }}
        onGenerate={(item) => {
          setEditing(null);
          setGenerateFor(item);
        }}
      />
      <GenerateDialog
        open={Boolean(generateFor)}
        onClose={() => setGenerateFor(null)}
        influencerId={generateFor?.influencerId}
        campaignId={generateFor?.campaignId}
        contentId={generateFor?.id}
        defaultScene={generateFor?.prompt ?? ''}
      />
    </>
  );
}

function ContentForm({
  item,
  onClose,
  defaults,
  onGenerate,
}: {
  item: ContentItem | 'new' | null;
  onClose: () => void;
  defaults: { influencerId: string; campaignId: string };
  onGenerate: (item: ContentItem) => void;
}) {
  const { toast } = useFeedback();
  const influencers = useInfluencers('all');
  const campaigns = useCampaigns();
  const isNew = item === 'new';
  const [title, setTitle] = useState('');
  const [influencerId, setInfluencerId] = useState('');
  const [campaignId, setCampaignId] = useState('');
  const [category, setCategory] = useState<ContentCategory>('feed');
  const [status, setStatus] = useState<ContentStatus>('draft');
  const [description, setDescription] = useState('');
  const [prompt, setPrompt] = useState('');
  const [mediaId, setMediaId] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!item) return;
    const src = item === 'new' ? null : item;
    setTitle(src?.title ?? '');
    setInfluencerId(src?.influencerId ?? defaults.influencerId);
    setCampaignId(src?.campaignId ?? defaults.campaignId);
    setCategory(src?.category ?? 'feed');
    setStatus(src?.status ?? 'draft');
    setDescription(src?.description ?? '');
    setPrompt(src?.prompt ?? '');
    setMediaId(src?.mediaId ?? null);
    setErrors({});
  }, [item]); // eslint-disable-line react-hooks/exhaustive-deps

  const body = { title, influencerId: influencerId || null, campaignId: campaignId || null, category, status, description, prompt, mediaId };

  const save = useMutation({
    mutationFn: () =>
      isNew ? api.post<{ content: ContentItem }>('/api/contents', body) : api.patch<{ content: ContentItem }>(`/api/contents/${(item as ContentItem).id}`, body),
    onSuccess: async () => {
      toast('success', isNew ? 'Conteúdo criado' : 'Conteúdo salvo');
      await invalidateData();
      onClose();
    },
    onError: (err) => {
      if (err instanceof ApiError) setErrors(err.fields);
      toast('error', 'Não foi possível salvar', errorMessage(err));
    },
  });

  const saveAndGenerate = useMutation({
    mutationFn: () =>
      isNew ? api.post<{ content: ContentItem }>('/api/contents', body) : api.patch<{ content: ContentItem }>(`/api/contents/${(item as ContentItem).id}`, body),
    onSuccess: async ({ content }) => {
      await invalidateData();
      onGenerate(content);
    },
    onError: (err) => toast('error', 'Não foi possível salvar', errorMessage(err)),
  });

  const submit = (generate: boolean) => {
    const parsed = contentInputSchema.safeParse(body);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const i of parsed.error.issues) next[i.path.join('.')] ??= i.message;
      setErrors(next);
      return;
    }
    if (generate) saveAndGenerate.mutate();
    else save.mutate();
  };

  return (
    <>
      <Modal
        open={Boolean(item)}
        onClose={onClose}
        size="lg"
        title={isNew ? 'Novo conteúdo' : 'Editar conteúdo'}
        footer={
          <>
            <Button onClick={onClose}>Cancelar</Button>
            <Button icon={<Sparkles />} disabled={!influencerId} loading={saveAndGenerate.isPending} onClick={() => submit(true)} title={!influencerId ? 'Escolha um personagem' : undefined}>
              Salvar e gerar imagem
            </Button>
            <Button variant="primary" loading={save.isPending} onClick={() => submit(false)}>
              Salvar
            </Button>
          </>
        }
      >
        <div className="form-grid">
          <Field label="Título" error={errors.title} className="span-2" htmlFor="ct-title">
            <input id="ct-title" className="input" maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Look de verão com a bolsa X" />
          </Field>
          <Field label="Personagem" optional htmlFor="ct-inf">
            <select id="ct-inf" className="select" value={influencerId} onChange={(e) => setInfluencerId(e.target.value)}>
              <option value="">Nenhum</option>
              {influencers.data?.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.stageName}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Campanha" optional htmlFor="ct-camp">
            <select id="ct-camp" className="select" value={campaignId} onChange={(e) => setCampaignId(e.target.value)}>
              <option value="">Nenhuma</option>
              {campaigns.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.productName}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Categoria" htmlFor="ct-cat">
            <select id="ct-cat" className="select" value={category} onChange={(e) => setCategory(e.target.value as ContentCategory)}>
              {CONTENT_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Status" htmlFor="ct-status">
            <select id="ct-status" className="select" value={status} onChange={(e) => setStatus(e.target.value as ContentStatus)}>
              {CONTENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {CONTENT_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Descrição / legenda" optional error={errors.description} className="span-2" htmlFor="ct-desc">
            <textarea id="ct-desc" className="textarea" maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Legenda, roteiro, hashtags (lembre de sinalizar #publi e conteúdo gerado por IA)." />
          </Field>
          <Field label="Prompt da cena" optional error={errors.prompt} hint="Usado como cena ao gerar a imagem deste conteúdo." className="span-2" htmlFor="ct-prompt">
            <textarea id="ct-prompt" className="textarea" maxLength={3000} value={prompt} onChange={(e) => setPrompt(e.target.value)} />
          </Field>
          <Field label="Imagem" optional className="span-2">
            <div className="content-image-field">
              {mediaId ? (
                <div className="content-image-preview">
                  <MediaImage mediaId={mediaId} alt="Imagem do conteúdo" />
                </div>
              ) : (
                <div className="content-image-preview empty-preview">
                  <ImageIcon aria-hidden />
                </div>
              )}
              <div className="stack" style={{ gap: 8 }}>
                <Button size="sm" icon={<ImagePlus />} onClick={() => setPickerOpen(true)}>
                  Escolher da galeria
                </Button>
                {mediaId && (
                  <Button size="sm" variant="ghost" icon={<X />} onClick={() => setMediaId(null)}>
                    Remover imagem
                  </Button>
                )}
              </div>
            </div>
          </Field>
        </div>
      </Modal>
      <MediaPicker
        open={pickerOpen}
        influencerId={influencerId || undefined}
        onClose={() => setPickerOpen(false)}
        onPick={(m) => {
          setMediaId(m.id);
          setPickerOpen(false);
        }}
      />
    </>
  );
}

function MediaPicker({ open, onClose, onPick, influencerId }: { open: boolean; onClose: () => void; onPick: (m: MediaItem) => void; influencerId?: string }) {
  const [onlyInfluencer, setOnlyInfluencer] = useState(true);
  const { data, isLoading } = useMedia({ influencerId: onlyInfluencer ? influencerId : undefined }, 120);
  return (
    <Modal open={open} onClose={onClose} size="lg" title="Escolher imagem da galeria">
      {influencerId && (
        <label className="checkbox" style={{ marginBottom: 14 }}>
          <input type="checkbox" checked={onlyInfluencer} onChange={(e) => setOnlyInfluencer(e.target.checked)} />
          <span>Somente imagens deste personagem</span>
        </label>
      )}
      {isLoading ? (
        <div className="loading-block">
          <span className="spinner" />
        </div>
      ) : data?.items.length ? (
        <div className="media-grid compact">
          {data.items.map((m) => (
            <button key={m.id} type="button" className="media-tile" onClick={() => onPick(m)} aria-label="Escolher esta imagem">
              <MediaImage mediaId={m.id} alt={m.caption || 'Imagem'} />
            </button>
          ))}
        </div>
      ) : (
        <p className="muted">Nenhuma imagem disponível.</p>
      )}
    </Modal>
  );
}
