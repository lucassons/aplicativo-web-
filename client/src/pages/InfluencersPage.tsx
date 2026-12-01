import { useDeferredValue, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Archive, ArchiveRestore, Copy, Eye, Images, Pencil, Trash2, Users, Wand2 } from 'lucide-react';
import { NICHES, PRESENTATIONS, labelOf } from '../../../shared/options';
import type { InfluencerSummary } from '../../../shared/types';
import { CharacterPreview } from '../components/CharacterPreview';
import { MediaImage } from '../components/media';
import { ActionMenu, Badge, Card, EmptyState, ErrorState, PageHeader, SearchInput, Segmented } from '../components/ui';
import { timeAgo } from '../lib/format';
import { useInfluencers } from '../lib/queries';
import { useInfluencerActions } from './shared';

export default function InfluencersPage() {
  const [status, setStatus] = useState<'active' | 'archived' | 'all'>('active');
  const [q, setQ] = useState('');
  const deferredQ = useDeferredValue(q);
  const { data, isLoading, error, refetch } = useInfluencers(status, deferredQ);

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <Users size={13} aria-hidden /> Biblioteca privada
          </>
        }
        title="Influenciadores"
        description="Personagens adultos fictícios com identidade visual salva para gerações consistentes."
        actions={
          <Link to="/criador" className="btn btn-primary">
            <Wand2 aria-hidden /> Novo influenciador
          </Link>
        }
      />

      <div className="toolbar">
        <SearchInput value={q} onChange={setQ} placeholder="Buscar por nome, @identificador ou nicho" />
        <Segmented
          label="Filtrar por status"
          value={status}
          onChange={setStatus}
          options={[
            { value: 'active', label: 'Ativos' },
            { value: 'archived', label: 'Arquivados' },
            { value: 'all', label: 'Todos' },
          ]}
        />
      </div>

      {error && <ErrorState error={error} onRetry={() => refetch()} />}

      {isLoading ? (
        <div className="influencer-grid">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton" style={{ aspectRatio: '3 / 4.3' }} />
          ))}
        </div>
      ) : data && data.length === 0 ? (
        <EmptyState
          icon={<Users />}
          title={q ? 'Nenhum resultado' : status === 'archived' ? 'Nenhum personagem arquivado' : 'Sua biblioteca está vazia'}
          actions={
            !q && status !== 'archived' ? (
              <Link to="/criador" className="btn btn-primary">
                <Wand2 aria-hidden /> Criar influenciador
              </Link>
            ) : undefined
          }
        >
          {q ? 'Tente outro termo de busca.' : 'Use o Criador para definir aparência, personalidade e estilo do seu primeiro personagem.'}
        </EmptyState>
      ) : (
        <div className="influencer-grid">
          {data?.map((inf) => <InfluencerCard key={inf.id} inf={inf} />)}
        </div>
      )}
    </>
  );
}

function InfluencerCard({ inf }: { inf: InfluencerSummary }) {
  const navigate = useNavigate();
  const { duplicate, setArchived, confirmRemove } = useInfluencerActions();
  const archived = inf.status === 'archived';

  return (
    <Card className={`influencer-card card-interactive ${archived ? 'is-archived' : ''}`}>
      <Link to={`/influenciadores/${inf.id}`} className="influencer-cover" aria-label={`Abrir perfil de ${inf.stageName}`}>
        {inf.mainImageId ? (
          <MediaImage mediaId={inf.mainImageId} alt={inf.stageName} />
        ) : (
          <>
            <CharacterPreview appearance={inf.appearance} name={inf.stageName} />
            <span className="cover-tag">Prévia esquemática</span>
          </>
        )}
        <div className="cover-gradient" />
        <div className="cover-badges">
          {archived && <Badge>Arquivado</Badge>}
          <Badge tone="outline" icon={<Images />}>
            {inf.imageCount}
          </Badge>
        </div>
      </Link>
      <div className="influencer-body">
        <div className="row-between" style={{ flexWrap: 'nowrap' }}>
          <div style={{ minWidth: 0 }}>
            <h3 className="truncate">{inf.stageName}</h3>
            <div className="subtle truncate" style={{ fontSize: 13 }}>
              @{inf.handle}
            </div>
          </div>
          <ActionMenu label={`Ações de ${inf.stageName}`}>
            {(close) => (
              <>
                <button role="menuitem" onClick={() => navigate(`/influenciadores/${inf.id}`)}>
                  <Eye aria-hidden /> Ver perfil
                </button>
                <button role="menuitem" onClick={() => navigate(`/criador/${inf.id}`)}>
                  <Pencil aria-hidden /> Editar
                </button>
                <button
                  role="menuitem"
                  onClick={() => {
                    close();
                    duplicate.mutate(inf);
                  }}
                >
                  <Copy aria-hidden /> Duplicar
                </button>
                <button
                  role="menuitem"
                  onClick={() => {
                    close();
                    setArchived.mutate({ inf, archived: !archived });
                  }}
                >
                  {archived ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />} {archived ? 'Restaurar' : 'Arquivar'}
                </button>
                <hr />
                <button
                  role="menuitem"
                  className="danger"
                  onClick={() => {
                    close();
                    void confirmRemove(inf);
                  }}
                >
                  <Trash2 aria-hidden /> Excluir
                </button>
              </>
            )}
          </ActionMenu>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <Badge tone="accent">{labelOf(NICHES, inf.niche)}</Badge>
          <Badge>{inf.age} anos</Badge>
          <Badge>{labelOf(PRESENTATIONS, inf.appearance.presentation)}</Badge>
        </div>
        {inf.bio && <p className="influencer-bio">{inf.bio}</p>}
        <div className="subtle" style={{ fontSize: 12 }}>
          Atualizado {timeAgo(inf.updatedAt)}
        </div>
      </div>
    </Card>
  );
}
