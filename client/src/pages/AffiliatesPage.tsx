import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { ExternalLink, Handshake, Info, Pencil, Plus, Trash2 } from 'lucide-react';
import { CAMPAIGN_STATUSES, CAMPAIGN_STATUS_LABELS, type CampaignStatus } from '../../../shared/options';
import { campaignInputSchema } from '../../../shared/schemas';
import type { Campaign } from '../../../shared/types';
import { Modal, useFeedback } from '../components/feedback';
import { InfluencerAvatar } from '../components/media';
import { ActionMenu, Alert, Badge, Button, Card, EmptyState, ErrorState, Field, PageHeader, SearchInput, Segmented } from '../components/ui';
import { api, ApiError, errorMessage } from '../lib/api';
import { timeAgo } from '../lib/format';
import { invalidateData, useCampaigns, useInfluencers } from '../lib/queries';
import { StatusBadge } from './shared';

export default function AffiliatesPage() {
  const [params, setParams] = useSearchParams();
  const [status, setStatus] = useState<'' | CampaignStatus>('');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<Campaign | 'new' | null>(null);
  const { toast, confirm } = useFeedback();
  const { data, isLoading, error, refetch } = useCampaigns({ status: status || undefined, q: q || undefined });
  const all = useCampaigns();
  const influencers = useInfluencers('all');

  useEffect(() => {
    if (params.get('nova') === '1') {
      setEditing('new');
      params.delete('nova');
      setParams(params, { replace: true });
    }
  }, [params, setParams]);

  const remove = useMutation({
    mutationFn: (id: string) => api.del(`/api/campaigns/${id}`),
    onSuccess: async () => {
      toast('success', 'Campanha excluída');
      await invalidateData();
    },
    onError: (err) => toast('error', 'Não foi possível excluir', errorMessage(err)),
  });
  const setCampaignStatus = useMutation({
    mutationFn: ({ id, s }: { id: string; s: CampaignStatus }) => api.patch(`/api/campaigns/${id}`, { status: s }),
    onSuccess: async () => {
      toast('success', 'Status atualizado');
      await invalidateData();
    },
    onError: (err) => toast('error', 'Falha', errorMessage(err)),
  });

  const count = (s: CampaignStatus) => all.data?.filter((c) => c.status === s).length ?? 0;

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <Handshake size={13} aria-hidden /> Central de afiliados
          </>
        }
        title="Afiliados"
        description="Cadastre manualmente produtos e links de afiliado e associe cada campanha a um personagem."
        actions={
          <Button variant="primary" icon={<Plus />} onClick={() => setEditing('new')}>
            Nova campanha
          </Button>
        }
      />

      <div className="grid grid-4" style={{ marginBottom: 18 }}>
        {CAMPAIGN_STATUSES.map((s) => (
          <button key={s} type="button" className={`card status-tile ${status === s ? 'active' : ''}`} onClick={() => setStatus(status === s ? '' : s)} aria-pressed={status === s}>
            <span className="subtle">{CAMPAIGN_STATUS_LABELS[s]}</span>
            <strong>{count(s)}</strong>
          </button>
        ))}
      </div>

      <Alert tone="info" title="Sem métricas inventadas">
        Vendas, cliques e comissões não são exibidos nesta etapa: eles só aparecerão quando uma API real de rede de afiliados for conectada e autorizada.
        A publicação automática em redes sociais também não está ativa.
      </Alert>

      <div className="toolbar" style={{ marginTop: 18 }}>
        <SearchInput value={q} onChange={setQ} placeholder="Buscar produto, marca ou categoria" />
        <Segmented
          label="Status"
          value={status}
          onChange={setStatus}
          options={[{ value: '' as const, label: 'Todas' }, ...CAMPAIGN_STATUSES.map((s) => ({ value: s, label: CAMPAIGN_STATUS_LABELS[s] }))]}
        />
      </div>

      {error && <ErrorState error={error} onRetry={() => refetch()} />}

      {isLoading ? (
        <div className="grid grid-auto">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton" style={{ height: 210 }} />
          ))}
        </div>
      ) : data && data.length === 0 ? (
        <EmptyState icon={<Handshake />} title={q || status ? 'Nenhuma campanha com esses filtros' : 'Nenhuma campanha cadastrada'} actions={<Button variant="primary" icon={<Plus />} onClick={() => setEditing('new')}>Cadastrar campanha</Button>}>
          Registre o produto, a marca, o link de afiliado e qual personagem vai divulgar.
        </EmptyState>
      ) : (
        <div className="grid grid-auto">
          {data?.map((c) => {
            const inf = influencers.data?.find((i) => i.id === c.influencerId);
            return (
              <Card key={c.id} className="campaign-card card-interactive">
                <div className="row-between" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                  <div style={{ minWidth: 0 }}>
                    <div className="subtle truncate" style={{ fontSize: 12.5 }}>
                      {[c.brand, c.category, c.network].filter(Boolean).join(' · ') || 'Sem marca/categoria'}
                    </div>
                    <h3 className="truncate">{c.productName}</h3>
                  </div>
                  <ActionMenu label={`Ações de ${c.productName}`}>
                    {(close) => (
                      <>
                        <button role="menuitem" onClick={() => { close(); setEditing(c); }}>
                          <Pencil aria-hidden /> Editar
                        </button>
                        <hr />
                        {CAMPAIGN_STATUSES.filter((s) => s !== c.status).map((s) => (
                          <button key={s} role="menuitem" onClick={() => { close(); setCampaignStatus.mutate({ id: c.id, s }); }}>
                            Marcar como “{CAMPAIGN_STATUS_LABELS[s]}”
                          </button>
                        ))}
                        <hr />
                        <button
                          role="menuitem"
                          className="danger"
                          onClick={async () => {
                            close();
                            const { confirmed } = await confirm({
                              title: 'Excluir campanha?',
                              message: `“${c.productName}” será excluída. Conteúdos e imagens ligados a ela serão mantidos, sem associação.`,
                              confirmLabel: 'Excluir campanha',
                            });
                            if (confirmed) remove.mutate(c.id);
                          }}
                        >
                          <Trash2 aria-hidden /> Excluir
                        </button>
                      </>
                    )}
                  </ActionMenu>
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <StatusBadge status={c.status} label={CAMPAIGN_STATUS_LABELS[c.status]} />
                  <Badge tone="outline">{c.contentCount ?? 0} conteúdos</Badge>
                  <Badge tone="outline">{c.imageCount ?? 0} imagens</Badge>
                </div>
                {c.description && <p className="content-desc">{c.description}</p>}
                <div className="campaign-foot">
                  <div className="row" style={{ gap: 8, minWidth: 0, flexWrap: 'nowrap' }}>
                    <InfluencerAvatar influencer={inf} size={28} rounded />
                    <span className="truncate" style={{ fontSize: 13 }}>
                      {inf?.stageName ?? <span className="subtle">Sem personagem</span>}
                    </span>
                  </div>
                  {c.affiliateUrl ? (
                    <a className="btn btn-sm" href={c.affiliateUrl} target="_blank" rel="noopener noreferrer nofollow">
                      <ExternalLink aria-hidden /> Link
                    </a>
                  ) : (
                    <span className="subtle" style={{ fontSize: 12.5 }}>
                      Sem link
                    </span>
                  )}
                </div>
                <div className="subtle" style={{ fontSize: 12 }}>
                  Atualizada {timeAgo(c.updatedAt)}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <CampaignForm item={editing} onClose={() => setEditing(null)} />
    </>
  );
}

function CampaignForm({ item, onClose }: { item: Campaign | 'new' | null; onClose: () => void }) {
  const { toast } = useFeedback();
  const influencers = useInfluencers('all');
  const isNew = item === 'new';
  const empty = { productName: '', brand: '', category: '', network: '', affiliateUrl: '', influencerId: '', description: '', status: 'planned' as CampaignStatus };
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!item) return;
    setErrors({});
    if (item === 'new') setForm(empty);
    else
      setForm({
        productName: item.productName,
        brand: item.brand,
        category: item.category,
        network: item.network,
        affiliateUrl: item.affiliateUrl,
        influencerId: item.influencerId ?? '',
        description: item.description,
        status: item.status,
      });
  }, [item]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k: keyof typeof form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: '' }));
  };
  const body = { ...form, influencerId: form.influencerId || null };

  const save = useMutation({
    mutationFn: () => (isNew ? api.post('/api/campaigns', body) : api.patch(`/api/campaigns/${(item as Campaign).id}`, body)),
    onSuccess: async () => {
      toast('success', isNew ? 'Campanha cadastrada' : 'Campanha salva');
      await invalidateData();
      onClose();
    },
    onError: (err) => {
      if (err instanceof ApiError) setErrors(err.fields);
      toast('error', 'Não foi possível salvar', errorMessage(err));
    },
  });

  const submit = () => {
    const parsed = campaignInputSchema.safeParse(body);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const i of parsed.error.issues) next[i.path.join('.')] ??= i.message;
      setErrors(next);
      return;
    }
    save.mutate();
  };

  return (
    <Modal
      open={Boolean(item)}
      onClose={onClose}
      size="lg"
      title={isNew ? 'Nova campanha de afiliado' : 'Editar campanha'}
      footer={
        <>
          <Button onClick={onClose}>Cancelar</Button>
          <Button variant="primary" loading={save.isPending} onClick={submit}>
            Salvar
          </Button>
        </>
      }
    >
      <div className="form-grid">
        <Field label="Nome do produto" error={errors.productName} className="span-2" htmlFor="cp-name">
          <input id="cp-name" className="input" maxLength={120} value={form.productName} onChange={(e) => set('productName', e.target.value)} />
        </Field>
        <Field label="Marca ou empresa" optional htmlFor="cp-brand">
          <input id="cp-brand" className="input" maxLength={120} value={form.brand} onChange={(e) => set('brand', e.target.value)} />
        </Field>
        <Field label="Categoria" optional htmlFor="cp-cat">
          <input id="cp-cat" className="input" maxLength={60} value={form.category} onChange={(e) => set('category', e.target.value)} placeholder="Ex.: Beleza, Eletrônicos" />
        </Field>
        <Field label="Link de afiliado" optional error={errors.affiliateUrl} className="span-2" htmlFor="cp-url">
          <input id="cp-url" className="input" type="url" inputMode="url" maxLength={2048} value={form.affiliateUrl} onChange={(e) => set('affiliateUrl', e.target.value)} placeholder="https://" aria-invalid={Boolean(errors.affiliateUrl)} />
        </Field>
        <Field label="Rede / plataforma" optional hint="Ex.: Amazon, Shopee, Hotmart — para integrações futuras." htmlFor="cp-net">
          <input id="cp-net" className="input" maxLength={60} value={form.network} onChange={(e) => set('network', e.target.value)} />
        </Field>
        <Field label="Status" htmlFor="cp-status">
          <select id="cp-status" className="select" value={form.status} onChange={(e) => set('status', e.target.value)}>
            {CAMPAIGN_STATUSES.map((s) => (
              <option key={s} value={s}>
                {CAMPAIGN_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Personagem associado" optional className="span-2" htmlFor="cp-inf">
          <select id="cp-inf" className="select" value={form.influencerId} onChange={(e) => set('influencerId', e.target.value)}>
            <option value="">Nenhum</option>
            {influencers.data?.map((i) => (
              <option key={i.id} value={i.id}>
                {i.stageName}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Descrição da campanha" optional className="span-2" htmlFor="cp-desc">
          <textarea id="cp-desc" className="textarea" maxLength={2000} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Objetivo, mensagens-chave, período, regras da marca." />
        </Field>
        <div className="span-2">
          <Alert tone="info">
            <span className="row" style={{ gap: 6 }}>
              <Info size={14} aria-hidden /> Ao publicar, identifique a publicidade (ex.: #publi) e que o personagem é gerado por IA, conforme as regras de
              cada plataforma.
            </span>
          </Alert>
        </div>
      </div>
    </Modal>
  );
}
