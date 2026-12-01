import { useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  Clapperboard,
  Handshake,
  ImageIcon,
  Images,
  Plus,
  Sparkles,
  Users,
  Wand2,
} from 'lucide-react';
import { CAMPAIGN_STATUSES, CONTENT_STATUSES, NICHES, optionLabel } from '@nexus/shared';
import { GenerateDialog } from '../components/GenerateDialog';
import { ImageDialog } from '../components/ImageDialog';
import { InfluencerThumb } from '../components/InfluencerThumb';
import { ProviderNotice } from '../components/ProviderNotice';
import { Button, ButtonLink } from '../components/ui/button';
import { EmptyState, ErrorState, Skeleton, StatusBadge } from '../components/ui/feedback';
import { Card, PageHeader, SectionTitle, StatCard } from '../components/ui/layout';
import { errorMessage } from '../lib/api';
import { formatRelative, plural } from '../lib/format';
import { useAuthStatus, useDashboard } from '../lib/queries';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}

export function DashboardPage() {
  const auth = useAuthStatus();
  const dash = useDashboard();
  const [generateOpen, setGenerateOpen] = useState(false);
  const [openImage, setOpenImage] = useState<string | null>(null);
  const d = dash.data;

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Estúdio"
        title={
          <>
            {greeting()}, <span className="text-gradient">{auth.data?.username ?? 'criador'}</span>
          </>
        }
        description="Visão geral dos seus personagens, imagens e projetos. Todos os números vêm dos dados salvos no seu estúdio."
        actions={
          <>
            <Button icon={<Sparkles className="size-4" />} onClick={() => setGenerateOpen(true)} disabled={!d?.totals.influencers}>
              Gerar conteúdo
            </Button>
            <ButtonLink to="/criador" variant="primary" icon={<Plus className="size-4" />}>
              Criar influenciador
            </ButtonLink>
          </>
        }
      />

      {dash.isError && <ErrorState message={errorMessage(dash.error)} onRetry={() => dash.refetch()} />}

      {d && !d.provider.configured && <ProviderNotice />}

      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {d ? (
          <>
            <StatCard
              icon={<Users />}
              label="Influenciadores"
              value={d.totals.influencers}
              hint={d.totals.archivedInfluencers ? plural(d.totals.archivedInfluencers, 'arquivado', 'arquivados') : 'ativos no estúdio'}
            />
            <StatCard
              icon={<Sparkles />}
              label="Imagens geradas"
              value={d.totals.generatedImages}
              hint={`${plural(d.totals.images, 'imagem', 'imagens')} na galeria`}
            />
            <StatCard
              icon={<Clapperboard />}
              label="Conteúdos"
              value={d.totals.contents}
              hint={`${d.contentByStatus.in_production} em produção · ${d.contentByStatus.done} concluídos`}
            />
            <StatCard
              icon={<Handshake />}
              label="Campanhas"
              value={d.totals.campaigns}
              hint={`${d.campaignByStatus.published} publicadas · ${d.campaignByStatus.planned} planejadas`}
            />
          </>
        ) : (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[118px] rounded-2xl" />)
        )}
      </div>

      {/* Atalhos */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          { to: '/criador', icon: <Wand2 />, title: 'Novo personagem', text: 'Monte a identidade visual em etapas' },
          { to: '/galeria', icon: <Images />, title: 'Galeria privada', text: 'Imagens geradas e referências' },
          { to: '/conteudo', icon: <Clapperboard />, title: 'Estúdio de conteúdo', text: 'Organize posts por campanha' },
        ].map((s) => (
          <Link
            key={s.to}
            to={s.to}
            className="card group hover:border-accent/40 flex items-center gap-4 p-4 transition-all hover:-translate-y-0.5"
          >
            <span className="bg-accent/12 text-accent ring-accent/20 flex size-11 shrink-0 items-center justify-center rounded-xl ring-1 [&_svg]:size-5">
              {s.icon}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{s.title}</span>
              <span className="text-muted block truncate text-xs">{s.text}</span>
            </span>
            <ArrowRight className="text-subtle group-hover:text-accent size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>

      {/* Personagens recentes */}
      <section className="mt-10">
        <SectionTitle
          title="Editados recentemente"
          action={
            <Link to="/influenciadores" className="text-accent text-xs font-medium hover:underline">
              Ver todos
            </Link>
          }
        />
        {d && d.recentInfluencers.length === 0 ? (
          <EmptyState
            icon={<Users />}
            title="Nenhum influenciador ainda"
            description="Crie seu primeiro personagem fictício adulto. A ficha de identidade dele será reutilizada em todas as gerações."
            action={
              <ButtonLink to="/criador" variant="primary" icon={<Plus className="size-4" />}>
                Criar influenciador
              </ButtonLink>
            }
          />
        ) : (
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6">
            {(d?.recentInfluencers ?? Array.from({ length: 6 }).map(() => null)).map((inf, i) =>
              inf ? (
                <Link
                  key={inf.id}
                  to={`/influenciadores/${inf.id}`}
                  className="group w-36 shrink-0 snap-start sm:w-auto"
                >
                  <InfluencerThumb
                    mainImageId={inf.mainImageId}
                    appearance={inf.appearance}
                    name={inf.name}
                    className="border-line group-hover:border-accent/50 aspect-[4/5] border transition-all group-hover:-translate-y-0.5"
                  />
                  <p className="mt-2 truncate text-sm font-semibold">{inf.name}</p>
                  <p className="text-muted truncate text-xs">
                    {optionLabel(NICHES, inf.niche)} · {formatRelative(inf.updatedAt)}
                  </p>
                </Link>
              ) : (
                <Skeleton key={i} className="aspect-[4/5] w-36 shrink-0 rounded-2xl sm:w-auto" />
              ),
            )}
          </div>
        )}
      </section>

      {/* Projetos recentes */}
      <section className="mt-10 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <SectionTitle
            title="Conteúdos recentes"
            action={
              <Link to="/conteudo" className="text-accent text-xs font-medium hover:underline">
                Abrir estúdio
              </Link>
            }
          />
          {d?.recentContents.length ? (
            <ul className="divide-line -mx-2 divide-y">
              {d.recentContents.map((c) => (
                <li key={c.id}>
                  <Link to="/conteudo" className="hover:bg-surface-2 flex items-center gap-3 rounded-xl px-2 py-2.5">
                    <div className="bg-surface-2 size-11 shrink-0 overflow-hidden rounded-lg">
                      {c.imageId ? (
                        <img src={`/api/images/${c.imageId}/file`} alt="" loading="lazy" className="h-full w-full object-cover" />
                      ) : (
                        <div className="text-subtle flex h-full items-center justify-center">
                          <ImageIcon className="size-4" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{c.title}</p>
                      <p className="text-muted truncate text-xs">
                        {c.influencerName ?? 'Sem personagem'} · {formatRelative(c.updatedAt)}
                      </p>
                    </div>
                    <StatusBadge status={c.status} label={optionLabel(CONTENT_STATUSES, c.status)} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted py-6 text-center text-sm">{d ? 'Nenhum conteúdo em andamento.' : 'Carregando…'}</p>
          )}
        </Card>
        <Card className="p-5">
          <SectionTitle
            title="Campanhas ativas"
            action={
              <Link to="/afiliados" className="text-accent text-xs font-medium hover:underline">
                Central de afiliados
              </Link>
            }
          />
          {d?.recentCampaigns.length ? (
            <ul className="divide-line -mx-2 divide-y">
              {d.recentCampaigns.map((c) => (
                <li key={c.id}>
                  <Link to="/afiliados" className="hover:bg-surface-2 flex items-center gap-3 rounded-xl px-2 py-2.5">
                    <div className="bg-accent/10 text-accent flex size-11 shrink-0 items-center justify-center rounded-lg">
                      <Handshake className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{c.productName}</p>
                      <p className="text-muted truncate text-xs">
                        {c.brand} · {c.influencerName ?? 'Sem personagem'}
                      </p>
                    </div>
                    <StatusBadge status={c.status} label={optionLabel(CAMPAIGN_STATUSES, c.status)} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted py-6 text-center text-sm">{d ? 'Nenhuma campanha ativa.' : 'Carregando…'}</p>
          )}
        </Card>
      </section>

      {/* Imagens recentes */}
      {d && d.recentImages.length > 0 && (
        <section className="mt-10">
          <SectionTitle
            title="Últimas imagens"
            action={
              <Link to="/galeria" className="text-accent text-xs font-medium hover:underline">
                Galeria completa
              </Link>
            }
          />
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
            {d.recentImages.map((img) => (
              <button
                key={img.id}
                onClick={() => setOpenImage(img.id)}
                className="border-line bg-surface-2 hover:border-accent/50 aspect-square overflow-hidden rounded-xl border transition-all"
              >
                <img src={img.url} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </section>
      )}

      <GenerateDialog open={generateOpen} onClose={() => setGenerateOpen(false)} />
      <ImageDialog imageId={openImage} onClose={() => setOpenImage(null)} />
    </div>
  );
}
