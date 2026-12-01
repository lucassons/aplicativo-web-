import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Clapperboard,
  Copy,
  Fingerprint,
  Handshake,
  History,
  Images,
  Info,
  Pencil,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ASPECT_RATIOS,
  CAMPAIGN_STATUSES,
  CONTENT_STATUSES,
  NICHES,
  PERSONALITY_TRAITS,
  PRESENTATIONS,
  optionLabel,
  type Influencer,
} from '@nexus/shared';
import { GenerateDialog } from '../components/GenerateDialog';
import { ImageDialog } from '../components/ImageDialog';
import { ImageGrid } from '../components/ImageGrid';
import { InfluencerThumb } from '../components/InfluencerThumb';
import { UploadDialog } from '../components/UploadDialog';
import { Button, ButtonLink } from '../components/ui/button';
import { Badge, EmptyState, ErrorState, Notice, PageLoader, StatusBadge } from '../components/ui/feedback';
import { Card, DefinitionList, Tabs } from '../components/ui/layout';
import { errorMessage } from '../lib/api';
import { formatDate, formatDateTime, formatDuration, formatRelative, plural } from '../lib/format';
import { useCampaigns, useContents, useGenerations, useImages, useInfluencer } from '../lib/queries';
import { useInfluencerActions } from './useInfluencerActions';

type Tab = 'identity' | 'images' | 'contents' | 'campaigns' | 'history';

export function InfluencerProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const query = useInfluencer(id);
  const actions = useInfluencerActions();
  const [tab, setTab] = useState<Tab>('identity');
  const [generateOpen, setGenerateOpen] = useState(false);

  if (query.isLoading) return <PageLoader />;
  if (query.isError || !query.data)
    return (
      <div className="space-y-4">
        <BackLink />
        <ErrorState message={query.error ? errorMessage(query.error) : 'Personagem não encontrado.'} />
      </div>
    );

  const inf = query.data;
  const archived = inf.status === 'archived';

  return (
    <div className="animate-fade-in">
      <BackLink />

      <Card className="mt-4 overflow-hidden">
        <div className="grid gap-0 md:grid-cols-[280px_1fr]">
          <InfluencerThumb
            mainImageId={inf.mainImageId}
            appearance={inf.appearance}
            name={inf.name}
            rounded="rounded-none"
            className="aspect-[4/5] md:aspect-auto md:h-full md:min-h-[340px]"
          />
          <div className="flex flex-col p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="accent">{optionLabel(NICHES, inf.niche)}</Badge>
              <StatusBadge status={inf.status} label={archived ? 'Arquivado' : 'Ativo'} />
              <Badge>Personagem fictício · {inf.age} anos</Badge>
            </div>
            <h1 className="font-display mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{inf.name}</h1>
            <p className="text-muted mt-1 text-sm">@{inf.handle}</p>
            {inf.bio && <p className="text-fg/85 mt-4 max-w-2xl text-sm leading-relaxed whitespace-pre-line">{inf.bio}</p>}

            <div className="text-muted mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs">
              <span>{plural(inf.stats.images, 'imagem', 'imagens')}</span>
              <span>{plural(inf.stats.references, 'referência', 'referências')}</span>
              <span>{plural(inf.stats.contents, 'conteúdo', 'conteúdos')}</span>
              <span>{plural(inf.stats.campaigns, 'campanha', 'campanhas')}</span>
              <span>Criado em {formatDate(inf.createdAt)}</span>
              <span>Atualizado {formatRelative(inf.updatedAt)}</span>
            </div>

            <div className="mt-auto flex flex-wrap gap-2 pt-6">
              <Button variant="primary" icon={<Sparkles className="size-4" />} onClick={() => setGenerateOpen(true)} disabled={archived}>
                Gerar imagem
              </Button>
              <ButtonLink to={`/criador/${inf.id}`} icon={<Pencil className="size-4" />}>
                Editar
              </ButtonLink>
              <Button icon={<Copy className="size-4" />} onClick={() => actions.duplicate(inf)} disabled={actions.pending}>
                Duplicar
              </Button>
              {archived ? (
                <Button icon={<ArchiveRestore className="size-4" />} onClick={() => actions.restore(inf)}>
                  Restaurar
                </Button>
              ) : (
                <Button icon={<Archive className="size-4" />} onClick={() => actions.archive(inf)}>
                  Arquivar
                </Button>
              )}
              <Button
                variant="danger"
                icon={<Trash2 className="size-4" />}
                onClick={() => actions.remove(inf, () => navigate('/influenciadores'))}
              >
                Excluir
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <Tabs
        className="mt-8"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'identity', label: 'Ficha de identidade' },
          { id: 'images', label: 'Imagens', count: inf.stats.images },
          { id: 'contents', label: 'Conteúdos', count: inf.stats.contents },
          { id: 'campaigns', label: 'Campanhas', count: inf.stats.campaigns },
          { id: 'history', label: 'Gerações', count: inf.stats.generations },
        ]}
      />
      <div className="mt-5">
        {tab === 'identity' && <IdentityTab inf={inf} />}
        {tab === 'images' && <ImagesTab inf={inf} />}
        {tab === 'contents' && <ContentsTab influencerId={inf.id} />}
        {tab === 'campaigns' && <CampaignsTab influencerId={inf.id} />}
        {tab === 'history' && <HistoryTab influencerId={inf.id} />}
      </div>

      <GenerateDialog open={generateOpen} onClose={() => setGenerateOpen(false)} influencerId={inf.id} title={`Gerar imagem de ${inf.name}`} />
    </div>
  );
}

function BackLink() {
  return (
    <Link to="/influenciadores" className="text-muted hover:text-fg inline-flex items-center gap-1.5 text-sm">
      <ArrowLeft className="size-4" /> Influenciadores
    </Link>
  );
}

function IdentityTab({ inf }: { inf: Influencer }) {
  const sheet = inf.identity;
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <Card className="p-5 sm:p-6">
        <div className="mb-3 flex items-center gap-2">
          <Fingerprint className="text-accent size-4" />
          <h2 className="font-display text-[15px] font-semibold">Ficha usada em todas as gerações</h2>
        </div>
        <DefinitionList
          items={[
            { label: 'Aparência geral', value: sheet.appearance },
            { label: 'Rosto', value: sheet.face },
            { label: 'Olhos', value: sheet.eyes },
            { label: 'Cabelo', value: sheet.hair },
            { label: 'Estilo visual', value: sheet.style },
            { label: 'Fotografia', value: sheet.photography },
            { label: 'Descrição de identidade', value: sheet.identity || <span className="text-subtle">Não definida</span> },
          ]}
        />
        <p className="text-subtle mt-4 text-xs leading-relaxed">
          A ficha é montada em inglês porque os modelos de imagem costumam seguir melhor instruções nesse idioma. Edite o personagem
          para alterá-la.
        </p>
      </Card>
      <div className="space-y-4">
        <Card className="p-5">
          <h3 className="font-display mb-2 text-sm font-semibold">Perfil</h3>
          <DefinitionList
            items={[
              { label: 'Apresentação', value: optionLabel(PRESENTATIONS, inf.appearance.presentation) },
              { label: 'Nicho', value: [optionLabel(NICHES, inf.niche), inf.nicheDetails].filter(Boolean).join(' · ') },
              {
                label: 'Personalidade',
                value: inf.personality.traits.length
                  ? inf.personality.traits.map((t) => optionLabel(PERSONALITY_TRAITS, t)).join(', ')
                  : '—',
              },
              ...(inf.personality.description ? [{ label: 'Atitude', value: inf.personality.description }] : []),
            ]}
          />
        </Card>
        <Notice tone="accent" icon={<Info />} title="Sobre consistência">
          {sheet.referenceImageIds.length
            ? `${sheet.referenceImageIds.length} imagem(ns) de referência serão enviadas ao provedor. Isso aumenta a semelhança, mas não garante identidade idêntica.`
            : 'Sem imagens de referência, a consistência depende só da descrição textual. Marque uma boa imagem gerada como referência.'}
        </Notice>
      </div>
    </div>
  );
}

function ImagesTab({ inf }: { inf: Influencer }) {
  const [filter, setFilter] = useState<'all' | 'reference'>('all');
  const images = useImages({ influencerId: inf.id, reference: filter === 'reference' ? true : undefined, limit: 120 });
  const [open, setOpen] = useState<string | null>(null);
  const [upload, setUpload] = useState(false);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={filter}
          onChange={setFilter}
          className="border-0"
          tabs={[
            { id: 'all', label: 'Todas' },
            { id: 'reference', label: 'Referências', count: inf.stats.references },
          ]}
        />
        <Button size="sm" icon={<Upload className="size-4" />} onClick={() => setUpload(true)}>
          Enviar referência
        </Button>
      </div>
      {images.data?.items.length ? (
        <ImageGrid images={images.data.items} onOpen={setOpen} mainImageId={inf.mainImageId} showOwner={false} />
      ) : images.isLoading ? (
        <PageLoader />
      ) : (
        <EmptyState
          icon={<Images />}
          title={filter === 'reference' ? 'Nenhuma referência' : 'Nenhuma imagem ainda'}
          description="Gere imagens com IA ou envie uma imagem autorizada para usar como referência de identidade."
          action={
            <Button icon={<Upload className="size-4" />} onClick={() => setUpload(true)}>
              Enviar referência
            </Button>
          }
        />
      )}
      <ImageDialog imageId={open} onClose={() => setOpen(null)} />
      <UploadDialog open={upload} onClose={() => setUpload(false)} defaultInfluencerId={inf.id} defaultReference />
    </div>
  );
}

function ContentsTab({ influencerId }: { influencerId: string }) {
  const contents = useContents({ influencerId });
  if (!contents.data) return <PageLoader />;
  if (!contents.data.length)
    return (
      <EmptyState
        icon={<Clapperboard />}
        title="Nenhum conteúdo"
        description="Crie conteúdos para este personagem no estúdio de conteúdo."
        action={<ButtonLink to="/conteudo">Abrir estúdio de conteúdo</ButtonLink>}
      />
    );
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {contents.data.map((c) => (
        <Link key={c.id} to="/conteudo" className="card hover:border-accent/40 flex gap-3 p-3 transition-colors">
          <div className="bg-surface-2 size-16 shrink-0 overflow-hidden rounded-xl">
            {c.imageId && <img src={`/api/images/${c.imageId}/file`} alt="" loading="lazy" className="h-full w-full object-cover" />}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{c.title}</p>
            <p className="text-muted truncate text-xs">{c.campaignName ?? 'Sem campanha'}</p>
            <div className="mt-1.5">
              <StatusBadge status={c.status} label={optionLabel(CONTENT_STATUSES, c.status)} />
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

function CampaignsTab({ influencerId }: { influencerId: string }) {
  const campaigns = useCampaigns({ influencerId });
  if (!campaigns.data) return <PageLoader />;
  if (!campaigns.data.length)
    return (
      <EmptyState
        icon={<Handshake />}
        title="Nenhuma campanha"
        description="Associe campanhas de afiliados a este personagem na Central de afiliados."
        action={<ButtonLink to="/afiliados">Abrir central de afiliados</ButtonLink>}
      />
    );
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {campaigns.data.map((c) => (
        <Link key={c.id} to="/afiliados" className="card hover:border-accent/40 p-4 transition-colors">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{c.productName}</p>
              <p className="text-muted truncate text-xs">{c.brand}</p>
            </div>
            <StatusBadge status={c.status} label={optionLabel(CAMPAIGN_STATUSES, c.status)} />
          </div>
        </Link>
      ))}
    </div>
  );
}

function HistoryTab({ influencerId }: { influencerId: string }) {
  const history = useGenerations(influencerId);
  const [open, setOpen] = useState<string | null>(null);
  if (!history.data) return <PageLoader />;
  if (!history.data.length)
    return <EmptyState icon={<History />} title="Nenhuma geração" description="O histórico mostra cada pedido feito ao provedor, inclusive falhas." />;
  return (
    <Card className="divide-line divide-y">
      {history.data.map((g) => (
        <div key={g.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={g.status} label={g.status === 'succeeded' ? 'Concluída' : g.status === 'failed' ? 'Falhou' : 'Em andamento'} />
              <span className="text-muted text-xs">
                {formatDateTime(g.createdAt)} · {g.provider} · {g.model} · {optionLabel(ASPECT_RATIOS, g.aspectRatio)} ·{' '}
                {formatDuration(g.durationMs)}
              </span>
            </div>
            <p className="mt-1 truncate text-sm">{g.scene || 'Retrato padrão'}</p>
            {g.error && <p className="text-danger mt-1 text-xs">{g.error}</p>}
          </div>
          {g.imageId && (
            <Button size="sm" variant="outline" onClick={() => setOpen(g.imageId)}>
              Ver imagem
            </Button>
          )}
        </div>
      ))}
      <ImageDialog imageId={open} onClose={() => setOpen(null)} />
    </Card>
  );
}
