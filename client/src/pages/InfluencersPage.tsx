import { useDeferredValue, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Archive, ArchiveRestore, Copy, Eye, ImageIcon, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { NICHES, optionLabel, type InfluencerSummary } from '@nexus/shared';
import { InfluencerThumb } from '../components/InfluencerThumb';
import { ButtonLink } from '../components/ui/button';
import { Badge, EmptyState, ErrorState, Skeleton } from '../components/ui/feedback';
import { Input, Select } from '../components/ui/form';
import { PageHeader } from '../components/ui/layout';
import { ActionMenu } from '../components/ui/overlay';
import { Segmented } from '../components/ui/pickers';
import { errorMessage } from '../lib/api';
import { formatRelative } from '../lib/format';
import { useInfluencers } from '../lib/queries';
import { useInfluencerActions } from './useInfluencerActions';

type StatusFilter = 'active' | 'archived' | 'all';

export function InfluencersPage() {
  const [status, setStatus] = useState<StatusFilter>('active');
  const [q, setQ] = useState('');
  const [niche, setNiche] = useState('');
  const deferredQ = useDeferredValue(q.trim());
  const list = useInfluencers({ status, q: deferredQ || undefined, niche: niche || undefined });
  const filtering = !!deferredQ || !!niche;

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Biblioteca privada"
        title="Influenciadores"
        description="Personagens fictícios adultos com identidade visual salva para gerações consistentes."
        actions={
          <ButtonLink to="/criador" variant="primary" icon={<Plus className="size-4" />}>
            Novo influenciador
          </ButtonLink>
        }
      />

      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex-1">
          <Input
            leading={<Search />}
            placeholder="Buscar por nome, @identificador ou biografia"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Buscar influenciadores"
          />
        </div>
        <div className="flex gap-2">
          <div className="min-w-0 flex-1 md:w-48 md:flex-none">
            <Select value={niche} onChange={(e) => setNiche(e.target.value)} aria-label="Filtrar por nicho">
              <option value="">Todos os nichos</option>
              {NICHES.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.label}
                </option>
              ))}
            </Select>
          </div>
          <Segmented
            label="Status"
            value={status}
            onChange={setStatus}
            options={[
              { id: 'active', label: 'Ativos' },
              { id: 'archived', label: 'Arquivados' },
              { id: 'all', label: 'Todos' },
            ]}
          />
        </div>
      </div>

      {list.isError ? (
        <ErrorState message={errorMessage(list.error)} onRetry={() => list.refetch()} />
      ) : !list.data ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[4/5] rounded-2xl" />
          ))}
        </div>
      ) : list.data.length === 0 ? (
        filtering ? (
          <EmptyState icon={<Search />} title="Nada encontrado" description="Nenhum personagem corresponde aos filtros atuais." />
        ) : status === 'archived' ? (
          <EmptyState icon={<Archive />} title="Nenhum personagem arquivado" description="Personagens arquivados saem da biblioteca ativa, mas mantêm imagens e histórico." />
        ) : (
          <EmptyState
            icon={<Users />}
            title="Sua biblioteca está vazia"
            description="Crie o primeiro influenciador virtual. Você define aparência, estilo, personalidade e nicho em etapas."
            action={
              <ButtonLink to="/criador" variant="primary" icon={<Plus className="size-4" />}>
                Criar influenciador
              </ButtonLink>
            }
          />
        )
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {list.data.map((inf) => (
            <InfluencerCard key={inf.id} influencer={inf} />
          ))}
        </div>
      )}
    </div>
  );
}

function InfluencerCard({ influencer: inf }: { influencer: InfluencerSummary }) {
  const navigate = useNavigate();
  const actions = useInfluencerActions();
  const archived = inf.status === 'archived';

  return (
    <div className="group card hover:border-accent/40 relative overflow-hidden p-0 transition-all hover:-translate-y-0.5">
      <Link to={`/influenciadores/${inf.id}`} className="block">
        <InfluencerThumb
          mainImageId={inf.mainImageId}
          appearance={inf.appearance}
          name={inf.name}
          rounded="rounded-none"
          className={archived ? 'aspect-[4/5] opacity-60 grayscale' : 'aspect-[4/5]'}
        />
        <div className="p-3 sm:p-4">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-sm font-semibold">{inf.name}</p>
            {archived && <Badge>Arquivado</Badge>}
          </div>
          <p className="text-muted truncate text-xs">@{inf.handle}</p>
          <div className="text-subtle mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
            <Badge tone="accent">{optionLabel(NICHES, inf.niche)}</Badge>
            <span>{inf.age} anos</span>
            <span className="inline-flex items-center gap-1">
              <ImageIcon className="size-3" /> {inf.imageCount}
            </span>
          </div>
          <p className="text-subtle mt-2 text-[11px]">Atualizado {formatRelative(inf.updatedAt)}</p>
        </div>
      </Link>
      <ActionMenu
        className="absolute top-2 right-2"
        items={[
          { label: 'Ver perfil', icon: <Eye />, onSelect: () => navigate(`/influenciadores/${inf.id}`) },
          { label: 'Editar', icon: <Pencil />, onSelect: () => navigate(`/criador/${inf.id}`) },
          { label: 'Duplicar', icon: <Copy />, onSelect: () => actions.duplicate(inf) },
          { label: 'Arquivar', icon: <Archive />, onSelect: () => actions.archive(inf), hidden: archived },
          { label: 'Restaurar', icon: <ArchiveRestore />, onSelect: () => actions.restore(inf), hidden: !archived },
          { label: 'Excluir', icon: <Trash2 />, tone: 'danger', onSelect: () => actions.remove(inf) },
        ]}
      />
    </div>
  );
}
