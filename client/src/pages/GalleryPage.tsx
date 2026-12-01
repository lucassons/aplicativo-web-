import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Images, Sparkles, Upload } from 'lucide-react';
import { GenerateDialog } from '../components/GenerateDialog';
import { ImageDialog } from '../components/ImageDialog';
import { ImageGrid } from '../components/ImageGrid';
import { UploadDialog } from '../components/UploadDialog';
import { Button } from '../components/ui/button';
import { EmptyState, ErrorState, Skeleton } from '../components/ui/feedback';
import { Select } from '../components/ui/form';
import { PageHeader } from '../components/ui/layout';
import { Segmented } from '../components/ui/pickers';
import { errorMessage } from '../lib/api';
import { plural } from '../lib/format';
import { useCampaigns, useImages, useInfluencerOptions } from '../lib/queries';

const PAGE = 60;
type Source = 'all' | 'generated' | 'upload' | 'reference';

export function GalleryPage() {
  const [params, setParams] = useSearchParams();
  const influencerId = params.get('personagem') ?? '';
  const campaignId = params.get('campanha') ?? '';
  const source = (params.get('origem') as Source | null) ?? 'all';
  const openId = params.get('imagem');
  const [limit, setLimit] = useState(PAGE);
  const [upload, setUpload] = useState(false);
  const [generate, setGenerate] = useState(false);

  const influencers = useInfluencerOptions();
  const campaigns = useCampaigns();
  const images = useImages({
    influencerId: influencerId === 'none' ? undefined : influencerId || undefined,
    unassigned: influencerId === 'none' ? true : undefined,
    campaignId: campaignId || undefined,
    source: source === 'generated' || source === 'upload' ? source : undefined,
    reference: source === 'reference' ? true : undefined,
    limit,
  });

  useEffect(() => setLimit(PAGE), [influencerId, campaignId, source]);

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === 'imagem' ? false : true });
  };

  const filtered = !!influencerId || !!campaignId || source !== 'all';
  const data = images.data;

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Privada"
        title="Galeria"
        description="Imagens geradas e enviadas. Os arquivos ficam no armazenamento privado do servidor e só abrem com a sua sessão."
        actions={
          <>
            <Button icon={<Upload className="size-4" />} onClick={() => setUpload(true)}>
              Enviar imagem
            </Button>
            <Button variant="primary" icon={<Sparkles className="size-4" />} onClick={() => setGenerate(true)}>
              Gerar imagem
            </Button>
          </>
        }
      />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="grid flex-1 grid-cols-2 gap-2 lg:max-w-xl">
          <Select value={influencerId} onChange={(e) => update('personagem', e.target.value)} aria-label="Filtrar por personagem">
            <option value="">Todos os personagens</option>
            <option value="none">Sem personagem</option>
            {influencers.data?.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </Select>
          <Select value={campaignId} onChange={(e) => update('campanha', e.target.value)} aria-label="Filtrar por campanha">
            <option value="">Todas as campanhas</option>
            {campaigns.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.productName}
              </option>
            ))}
          </Select>
        </div>
        <Segmented
          label="Origem"
          value={source}
          onChange={(v) => update('origem', v === 'all' ? null : v)}
          options={[
            { id: 'all', label: 'Todas' },
            { id: 'generated', label: 'Geradas' },
            { id: 'upload', label: 'Enviadas' },
            { id: 'reference', label: 'Referências' },
          ]}
        />
        {data && <p className="text-subtle text-xs lg:ml-auto">{plural(data.total, 'imagem', 'imagens')}</p>}
      </div>

      {images.isError ? (
        <ErrorState message={errorMessage(images.error)} onRetry={() => images.refetch()} />
      ) : !data ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[4/5] rounded-2xl" />
          ))}
        </div>
      ) : data.items.length === 0 ? (
        <EmptyState
          icon={<Images />}
          title={filtered ? 'Nenhuma imagem com estes filtros' : 'A galeria está vazia'}
          description={
            filtered
              ? 'Ajuste os filtros para ver outras imagens.'
              : 'Gere a primeira imagem de um personagem ou envie uma imagem autorizada para usar como referência.'
          }
          action={
            !filtered && (
              <>
                <Button icon={<Upload className="size-4" />} onClick={() => setUpload(true)}>
                  Enviar imagem
                </Button>
                <Button variant="primary" icon={<Sparkles className="size-4" />} onClick={() => setGenerate(true)}>
                  Gerar imagem
                </Button>
              </>
            )
          }
        />
      ) : (
        <>
          <ImageGrid images={data.items} onOpen={(id) => update('imagem', id)} />
          {data.items.length < data.total && (
            <div className="mt-6 flex justify-center">
              <Button onClick={() => setLimit((l) => l + PAGE)} loading={images.isFetching}>
                Carregar mais ({data.total - data.items.length} restantes)
              </Button>
            </div>
          )}
        </>
      )}

      <ImageDialog imageId={openId} onClose={() => update('imagem', null)} />
      <UploadDialog
        open={upload}
        onClose={() => setUpload(false)}
        defaultInfluencerId={influencerId && influencerId !== 'none' ? influencerId : undefined}
      />
      <GenerateDialog
        open={generate}
        onClose={() => setGenerate(false)}
        influencerId={influencerId && influencerId !== 'none' ? influencerId : undefined}
        campaignId={campaignId || null}
      />
    </div>
  );
}
