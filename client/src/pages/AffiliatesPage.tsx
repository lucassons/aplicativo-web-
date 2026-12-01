import { useEffect, useState } from 'react';
import { Copy, ExternalLink, Handshake, Info, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  CAMPAIGN_CATEGORIES,
  CAMPAIGN_STATUSES,
  campaignInputSchema,
  optionLabel,
  type CampaignInput,
  type CampaignRecord,
  type CampaignStatus,
} from '@nexus/shared';
import { Button } from '../components/ui/button';
import { Badge, EmptyState, ErrorState, Notice, Skeleton, StatusBadge } from '../components/ui/feedback';
import { Field, Input, Select, Textarea } from '../components/ui/form';
import { PageHeader } from '../components/ui/layout';
import { ActionMenu, Modal, useConfirm } from '../components/ui/overlay';
import { Segmented } from '../components/ui/pickers';
import { ApiError, errorMessage } from '../lib/api';
import { formatRelative } from '../lib/format';
import { useCampaigns, useDeleteCampaign, useInfluencerOptions, useSaveCampaign } from '../lib/queries';
import { useToast } from '../providers/toast';

type StatusFilter = 'all' | CampaignStatus;

function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

export function AffiliatesPage() {
  const [status, setStatus] = useState<StatusFilter>('all');
  const [influencerId, setInfluencerId] = useState('');
  const [editing, setEditing] = useState<CampaignRecord | 'new' | null>(null);
  const all = useCampaigns();
  const list = useCampaigns({ status: status === 'all' ? undefined : status, influencerId: influencerId || undefined });
  const influencers = useInfluencerOptions();
  const del = useDeleteCampaign();
  const confirm = useConfirm();
  const toast = useToast();

  const counts = Object.fromEntries(
    CAMPAIGN_STATUSES.map((s) => [s.id, all.data?.filter((c) => c.status === s.id).length ?? 0]),
  ) as Record<CampaignStatus, number>;

  async function remove(c: CampaignRecord) {
    const { confirmed } = await confirm({
      title: `Excluir a campanha "${c.productName}"?`,
      tone: 'danger',
      confirmLabel: 'Excluir',
      message: 'Conteúdos e imagens vinculados continuam existindo, apenas sem esta campanha associada.',
    });
    if (!confirmed) return;
    try {
      await del.mutateAsync(c.id);
      toast.success('Campanha excluída.');
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      toast.info('Link de afiliado copiado.');
    } catch {
      toast.error('Não foi possível copiar automaticamente.');
    }
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Central"
        title="Afiliados"
        description="Cadastre e acompanhe manualmente as campanhas de afiliados de cada personagem."
        actions={
          <Button variant="primary" icon={<Plus className="size-4" />} onClick={() => setEditing('new')}>
            Nova campanha
          </Button>
        }
      />

      <Notice tone="accent" icon={<Info />} title="Cadastro manual nesta etapa" className="mb-5">
        O sistema não publica em redes sociais nem calcula vendas, comissões ou conversões. Ao publicar, identifique a publicidade
        (ex.: #publi) e informe que o personagem e as imagens são gerados por IA, conforme as regras de cada plataforma e do CONAR.
      </Notice>

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {CAMPAIGN_STATUSES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setStatus(status === s.id ? 'all' : s.id)}
            className={`card p-4 text-left transition-all ${status === s.id ? 'border-accent/50 accent-glow' : 'hover:border-line-strong'}`}
          >
            <p className="text-muted text-xs">{s.label}</p>
            <p className="font-display mt-1 text-2xl font-semibold tabular-nums">{all.data ? counts[s.id] : '–'}</p>
          </button>
        ))}
      </div>

      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="md:w-64">
          <Select value={influencerId} onChange={(e) => setInfluencerId(e.target.value)} aria-label="Filtrar por personagem">
            <option value="">Todos os personagens</option>
            {influencers.data?.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </Select>
        </div>
        <Segmented
          label="Status"
          value={status}
          onChange={setStatus}
          options={[{ id: 'all', label: 'Todas' }, ...CAMPAIGN_STATUSES.map((s) => ({ id: s.id, label: s.label }))]}
        />
      </div>

      {list.isError ? (
        <ErrorState message={errorMessage(list.error)} onRetry={() => list.refetch()} />
      ) : !list.data ? (
        <div className="grid gap-3 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : list.data.length === 0 ? (
        <EmptyState
          icon={<Handshake />}
          title={status !== 'all' || influencerId ? 'Nenhuma campanha com estes filtros' : 'Nenhuma campanha cadastrada'}
          description="Cadastre o produto, a marca e o seu link de afiliado, e associe a um personagem."
          action={
            <Button variant="primary" icon={<Plus className="size-4" />} onClick={() => setEditing('new')}>
              Nova campanha
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {list.data.map((c) => (
            <div key={c.id} className="card relative p-4 sm:p-5">
              <div className="flex items-start gap-3 pr-10">
                <div className="bg-accent/10 text-accent flex size-10 shrink-0 items-center justify-center rounded-xl">
                  <Handshake className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{c.productName}</p>
                  <p className="text-muted truncate text-sm">{c.brand}</p>
                </div>
              </div>
              <ActionMenu
                className="absolute top-3 right-3"
                items={[
                  { label: 'Editar', icon: <Pencil />, onSelect: () => setEditing(c) },
                  { label: 'Copiar link', icon: <Copy />, onSelect: () => copy(c.affiliateUrl) },
                  { label: 'Excluir', icon: <Trash2 />, tone: 'danger', onSelect: () => remove(c) },
                ]}
              />
              <div className="mt-3 flex flex-wrap gap-1.5">
                <StatusBadge status={c.status} label={optionLabel(CAMPAIGN_STATUSES, c.status)} />
                <Badge>{optionLabel(CAMPAIGN_CATEGORIES, c.category)}</Badge>
                <Badge tone={c.influencerName ? 'accent' : 'neutral'}>{c.influencerName ?? 'Sem personagem'}</Badge>
              </div>
              {c.description && <p className="text-muted mt-3 line-clamp-2 text-sm">{c.description}</p>}
              <div className="border-line mt-4 flex items-center gap-2 border-t pt-3">
                <a
                  href={c.affiliateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent inline-flex min-w-0 items-center gap-1.5 text-xs font-medium hover:underline"
                >
                  <ExternalLink className="size-3.5 shrink-0" />
                  <span className="truncate">{hostOf(c.affiliateUrl)}</span>
                </a>
                <button onClick={() => copy(c.affiliateUrl)} className="text-subtle hover:text-fg rounded p-1" aria-label="Copiar link">
                  <Copy className="size-3.5" />
                </button>
                <span className="text-subtle ml-auto shrink-0 text-[11px]">
                  {c.contentCount} conteúdo(s) · {c.imageCount} imagem(ns) · {formatRelative(c.updatedAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <CampaignEditor target={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

function emptyCampaign(): CampaignInput {
  return { productName: '', brand: '', category: 'fashion', affiliateUrl: '', influencerId: null, description: '', status: 'planned' };
}

function CampaignEditor({ target, onClose }: { target: CampaignRecord | 'new' | null; onClose: () => void }) {
  const toast = useToast();
  const save = useSaveCampaign();
  const influencers = useInfluencerOptions();
  const [form, setForm] = useState<CampaignInput>(emptyCampaign);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const existing = target && target !== 'new' ? target : null;

  useEffect(() => {
    if (!target) return;
    setErrors({});
    setForm(
      target === 'new'
        ? emptyCampaign()
        : {
            productName: target.productName,
            brand: target.brand,
            category: target.category as CampaignInput['category'],
            affiliateUrl: target.affiliateUrl,
            influencerId: target.influencerId,
            description: target.description,
            status: target.status,
          },
    );
  }, [target]);

  const set = <K extends keyof CampaignInput>(key: K, value: CampaignInput[K]) => setForm((f) => ({ ...f, [key]: value }));

  async function submit() {
    const parsed = campaignInputSchema.safeParse(form);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path.join('.'), i.message])));
      return;
    }
    try {
      await save.mutateAsync({ id: existing?.id, input: parsed.data });
      toast.success(existing ? 'Campanha atualizada.' : 'Campanha cadastrada.');
      onClose();
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors);
      toast.error(errorMessage(err));
    }
  }

  return (
    <Modal
      open={!!target}
      onClose={onClose}
      title={existing ? 'Editar campanha' : 'Nova campanha de afiliado'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={submit} loading={save.isPending}>
            Salvar campanha
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome do produto" required error={errors.productName}>
          {(p) => <Input {...p} value={form.productName} maxLength={120} onChange={(e) => set('productName', e.target.value)} data-autofocus />}
        </Field>
        <Field label="Marca ou empresa" required error={errors.brand}>
          {(p) => <Input {...p} value={form.brand} maxLength={120} onChange={(e) => set('brand', e.target.value)} />}
        </Field>
        <Field label="Link de afiliado" required error={errors.affiliateUrl} className="sm:col-span-2" hint="Cole o link exatamente como foi fornecido pela plataforma de afiliados.">
          {(p) => (
            <Input
              {...p}
              type="url"
              inputMode="url"
              autoCapitalize="none"
              placeholder="https://"
              value={form.affiliateUrl}
              onChange={(e) => set('affiliateUrl', e.target.value)}
            />
          )}
        </Field>
        <Field label="Categoria" error={errors.category}>
          {(p) => (
            <Select {...p} value={form.category} onChange={(e) => set('category', e.target.value as CampaignInput['category'])}>
              {CAMPAIGN_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Status" error={errors.status}>
          {(p) => (
            <Select {...p} value={form.status} onChange={(e) => set('status', e.target.value as CampaignStatus)}>
              {CAMPAIGN_STATUSES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Personagem associado" error={errors.influencerId} className="sm:col-span-2">
          {(p) => (
            <Select {...p} value={form.influencerId ?? ''} onChange={(e) => set('influencerId', e.target.value || null)}>
              <option value="">Nenhum</option>
              {influencers.data?.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name} (@{i.handle})
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Descrição da campanha" error={errors.description} className="sm:col-span-2" counter={{ value: form.description.length, max: 2000 }}>
          {(p) => (
            <Textarea
              {...p}
              rows={4}
              maxLength={2000}
              value={form.description}
              placeholder="Mensagem principal, público, prazos, observações da marca…"
              onChange={(e) => set('description', e.target.value)}
            />
          )}
        </Field>
      </div>
    </Modal>
  );
}
