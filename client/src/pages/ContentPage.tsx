import { useEffect, useState } from 'react';
import { Clapperboard, ImageIcon, Pencil, Plus, Sparkles, Trash2, X } from 'lucide-react';
import {
  CONTENT_CATEGORIES,
  CONTENT_STATUSES,
  contentInputSchema,
  optionLabel,
  type ContentInput,
  type ContentRecord,
  type ContentStatus,
} from '@nexus/shared';
import { GenerateDialog } from '../components/GenerateDialog';
import { Button } from '../components/ui/button';
import { Badge, EmptyState, ErrorState, Skeleton, StatusBadge } from '../components/ui/feedback';
import { Field, Input, Select, Textarea } from '../components/ui/form';
import { PageHeader } from '../components/ui/layout';
import { ActionMenu, Modal, useConfirm } from '../components/ui/overlay';
import { Segmented } from '../components/ui/pickers';
import { ApiError, errorMessage } from '../lib/api';
import { cn } from '../lib/cn';
import { formatRelative } from '../lib/format';
import { useCampaigns, useContents, useDeleteContent, useImages, useInfluencerOptions, useSaveContent } from '../lib/queries';
import { useToast } from '../providers/toast';

type StatusFilter = 'all' | ContentStatus;

export function ContentPage() {
  const [status, setStatus] = useState<StatusFilter>('all');
  const [influencerId, setInfluencerId] = useState('');
  const [campaignId, setCampaignId] = useState('');
  const [editing, setEditing] = useState<ContentRecord | 'new' | null>(null);
  const [generateFor, setGenerateFor] = useState<ContentRecord | null>(null);
  const influencers = useInfluencerOptions();
  const campaigns = useCampaigns();
  const contents = useContents({
    status: status === 'all' ? undefined : status,
    influencerId: influencerId || undefined,
    campaignId: campaignId || undefined,
  });
  const del = useDeleteContent();
  const confirm = useConfirm();
  const toast = useToast();

  async function remove(c: ContentRecord) {
    const { confirmed } = await confirm({
      title: `Excluir "${c.title}"?`,
      tone: 'danger',
      confirmLabel: 'Excluir',
      message: 'O conteúdo será removido. A imagem associada continua na galeria.',
    });
    if (!confirmed) return;
    try {
      await del.mutateAsync(c.id);
      toast.success('Conteúdo excluído.');
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Estúdio"
        title="Conteúdo"
        description="Organize posts, stories e publis por personagem e por campanha, do rascunho à conclusão."
        actions={
          <Button variant="primary" icon={<Plus className="size-4" />} onClick={() => setEditing('new')}>
            Novo conteúdo
          </Button>
        }
      />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="grid flex-1 grid-cols-2 gap-2 lg:max-w-xl">
          <Select value={influencerId} onChange={(e) => setInfluencerId(e.target.value)} aria-label="Filtrar por personagem">
            <option value="">Todos os personagens</option>
            {influencers.data?.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </Select>
          <Select value={campaignId} onChange={(e) => setCampaignId(e.target.value)} aria-label="Filtrar por campanha">
            <option value="">Todas as campanhas</option>
            {campaigns.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.productName}
              </option>
            ))}
          </Select>
        </div>
        <Segmented
          label="Status"
          value={status}
          onChange={setStatus}
          options={[{ id: 'all', label: 'Todos' }, ...CONTENT_STATUSES.map((s) => ({ id: s.id, label: s.label }))]}
        />
      </div>

      {contents.isError ? (
        <ErrorState message={errorMessage(contents.error)} onRetry={() => contents.refetch()} />
      ) : !contents.data ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[4/5] rounded-2xl" />
          ))}
        </div>
      ) : contents.data.length === 0 ? (
        <EmptyState
          icon={<Clapperboard />}
          title={status !== 'all' || influencerId || campaignId ? 'Nenhum conteúdo com estes filtros' : 'Nenhum conteúdo ainda'}
          description="Crie um conteúdo, associe a um personagem e a uma campanha e gere ou escolha a imagem."
          action={
            <Button variant="primary" icon={<Plus className="size-4" />} onClick={() => setEditing('new')}>
              Novo conteúdo
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {contents.data.map((c) => (
            <div key={c.id} className="card group hover:border-accent/40 relative overflow-hidden transition-all hover:-translate-y-0.5">
              <button type="button" className="block w-full text-left" onClick={() => setEditing(c)}>
                <div className="bg-surface-2 relative aspect-[4/5] overflow-hidden">
                  {c.imageId ? (
                    <img src={`/api/images/${c.imageId}/file`} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <div className="text-subtle flex h-full flex-col items-center justify-center gap-2 text-xs">
                      <ImageIcon className="size-6" />
                      Sem imagem
                    </div>
                  )}
                  <div className="absolute bottom-2 left-2">
                    <StatusBadge status={c.status} label={optionLabel(CONTENT_STATUSES, c.status)} />
                  </div>
                </div>
                <div className="p-3 sm:p-4">
                  <p className="truncate text-sm font-semibold">{c.title}</p>
                  <p className="text-muted truncate text-xs">{c.influencerName ?? 'Sem personagem'}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <Badge>{optionLabel(CONTENT_CATEGORIES, c.category)}</Badge>
                    {c.campaignName && <Badge tone="accent">{c.campaignName}</Badge>}
                  </div>
                  <p className="text-subtle mt-2 text-[11px]">Atualizado {formatRelative(c.updatedAt)}</p>
                </div>
              </button>
              <ActionMenu
                className="absolute top-2 right-2"
                items={[
                  { label: 'Editar', icon: <Pencil />, onSelect: () => setEditing(c) },
                  { label: 'Gerar imagem', icon: <Sparkles />, onSelect: () => setGenerateFor(c), hidden: !c.influencerId },
                  { label: 'Excluir', icon: <Trash2 />, tone: 'danger', onSelect: () => remove(c) },
                ]}
              />
            </div>
          ))}
        </div>
      )}

      <ContentEditor
        target={editing}
        onClose={() => setEditing(null)}
        onGenerate={(c) => {
          setEditing(null);
          setGenerateFor(c);
        }}
        defaults={{ influencerId: influencerId || null, campaignId: campaignId || null }}
      />
      <GenerateDialog
        open={!!generateFor}
        onClose={() => setGenerateFor(null)}
        influencerId={generateFor?.influencerId ?? undefined}
        contentId={generateFor?.id}
        campaignId={generateFor?.campaignId}
        defaultScene={generateFor?.description ?? ''}
        title={generateFor ? `Gerar imagem para "${generateFor.title}"` : undefined}
      />
    </div>
  );
}

function emptyContent(defaults: { influencerId: string | null; campaignId: string | null }): ContentInput {
  return {
    title: '',
    influencerId: defaults.influencerId,
    campaignId: defaults.campaignId,
    description: '',
    prompt: '',
    imageId: null,
    category: 'feed-post',
    status: 'draft',
  };
}

function ContentEditor({
  target,
  onClose,
  onGenerate,
  defaults,
}: {
  target: ContentRecord | 'new' | null;
  onClose: () => void;
  onGenerate: (c: ContentRecord) => void;
  defaults: { influencerId: string | null; campaignId: string | null };
}) {
  const toast = useToast();
  const save = useSaveContent();
  const influencers = useInfluencerOptions();
  const campaigns = useCampaigns();
  const [form, setForm] = useState<ContentInput>(() => emptyContent(defaults));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const existing = target && target !== 'new' ? target : null;
  const images = useImages({ influencerId: form.influencerId ?? undefined, limit: 60 }, !!target && !!form.influencerId);

  useEffect(() => {
    if (!target) return;
    setErrors({});
    setForm(
      target === 'new'
        ? emptyContent(defaults)
        : {
            title: target.title,
            influencerId: target.influencerId,
            campaignId: target.campaignId,
            description: target.description,
            prompt: target.prompt,
            imageId: target.imageId,
            category: target.category as ContentInput['category'],
            status: target.status,
          },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  const set = <K extends keyof ContentInput>(key: K, value: ContentInput[K]) => setForm((f) => ({ ...f, [key]: value }));

  async function submit(thenGenerate = false) {
    const parsed = contentInputSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path.join('.'), i.message])));
      return;
    }
    try {
      const saved = await save.mutateAsync({ id: existing?.id, input: parsed.data });
      toast.success(existing ? 'Conteúdo atualizado.' : 'Conteúdo criado.');
      if (thenGenerate) onGenerate(saved);
      else onClose();
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors);
      toast.error(errorMessage(err));
    }
  }

  return (
    <Modal
      open={!!target}
      onClose={onClose}
      size="lg"
      title={existing ? 'Editar conteúdo' : 'Novo conteúdo'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            icon={<Sparkles className="size-4" />}
            onClick={() => submit(true)}
            disabled={!form.influencerId || save.isPending}
            title={form.influencerId ? undefined : 'Escolha um personagem para gerar'}
          >
            Salvar e gerar imagem
          </Button>
          <Button variant="primary" onClick={() => submit(false)} loading={save.isPending}>
            Salvar
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Título" required error={errors.title} className="sm:col-span-2">
          {(p) => <Input {...p} value={form.title} maxLength={120} placeholder="Ex.: Look de verão em Lisboa" onChange={(e) => set('title', e.target.value)} data-autofocus />}
        </Field>
        <Field label="Personagem" error={errors.influencerId}>
          {(p) => (
            <Select
              {...p}
              value={form.influencerId ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, influencerId: e.target.value || null, imageId: null }))}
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
        <Field label="Campanha" error={errors.campaignId}>
          {(p) => (
            <Select {...p} value={form.campaignId ?? ''} onChange={(e) => set('campaignId', e.target.value || null)}>
              <option value="">Nenhuma</option>
              {campaigns.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.productName} · {c.brand}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Categoria" error={errors.category}>
          {(p) => (
            <Select {...p} value={form.category} onChange={(e) => set('category', e.target.value as ContentInput['category'])}>
              {CONTENT_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Status" error={errors.status}>
          {(p) => (
            <Select {...p} value={form.status} onChange={(e) => set('status', e.target.value as ContentStatus)}>
              {CONTENT_STATUSES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Descrição / roteiro" className="sm:col-span-2" error={errors.description} hint="Usada como cena sugerida ao gerar a imagem.">
          {(p) => <Textarea {...p} rows={3} maxLength={2000} value={form.description} onChange={(e) => set('description', e.target.value)} />}
        </Field>
        <Field label="Prompt utilizado" className="sm:col-span-2" error={errors.prompt} hint="Preenchido automaticamente ao gerar a imagem; você pode editar.">
          {(p) => (
            <Textarea {...p} rows={3} maxLength={2000} className="font-mono text-xs" value={form.prompt} onChange={(e) => set('prompt', e.target.value)} />
          )}
        </Field>

        <div className="sm:col-span-2">
          <p className="mb-2 text-[13px] font-medium">Imagem</p>
          {!form.influencerId ? (
            <p className="text-subtle text-xs">Escolha um personagem para selecionar uma imagem da galeria dele.</p>
          ) : images.data?.items.length ? (
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {form.imageId && (
                <button
                  type="button"
                  onClick={() => set('imageId', null)}
                  className="border-line text-muted hover:text-fg flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border border-dashed text-[10px]"
                >
                  <X className="size-4" /> Remover
                </button>
              )}
              {images.data.items.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => set('imageId', img.id)}
                  className={cn(
                    'aspect-square overflow-hidden rounded-xl border-2 transition-all',
                    form.imageId === img.id ? 'border-accent' : 'border-transparent opacity-80 hover:opacity-100',
                  )}
                  aria-pressed={form.imageId === img.id}
                >
                  <img src={img.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          ) : (
            <p className="text-subtle text-xs">Este personagem ainda não tem imagens. Use "Salvar e gerar imagem".</p>
          )}
        </div>
      </div>
    </Modal>
  );
}
