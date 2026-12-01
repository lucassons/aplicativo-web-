import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Copy, Eye, ImageIcon, RefreshCw, Sparkles } from 'lucide-react';
import {
  ASPECT_RATIOS,
  NICHES,
  SHOT_TYPES,
  optionLabel,
  type AspectRatio,
  type GenerationResult,
  type ShotType,
} from '@nexus/shared';
import { errorMessage } from '../lib/api';
import { formatDuration } from '../lib/format';
import { useGenerate, useInfluencerOptions, usePromptPreview, useSettings } from '../lib/queries';
import { useToast } from '../providers/toast';
import { ProviderNotice } from './ProviderNotice';
import { Button } from './ui/button';
import { Badge, Spinner } from './ui/feedback';
import { Checkbox, Field, Select, Textarea } from './ui/form';
import { Modal } from './ui/overlay';
import { Segmented } from './ui/pickers';

const SCENE_IDEAS: Record<string, string[]> = {
  travel: ['Mirante ao pôr do sol com mochila', 'Café em rua de pedra no centro histórico', 'Aeroporto, com mala de mão'],
  fashion: ['Look completo em rua urbana', 'Provador de loja elegante', 'Editorial em estúdio com fundo neutro'],
  fitness: ['Treino em academia moderna', 'Corrida ao ar livre de manhã', 'Alongamento em estúdio claro'],
  beauty: ['Rotina de skincare em banheiro iluminado', 'Close com maquiagem natural', 'Bancada com produtos de beleza'],
  tech: ['Setup com notebook e monitor', 'Unboxing de gadget em mesa clara', 'Café com tablet em coworking'],
  food: ['Preparando receita em cozinha moderna', 'Mesa de brunch com luz natural', 'Experimentando prato em restaurante'],
};
const GENERIC_IDEAS = ['Retrato em estúdio com fundo neutro', 'Cena de lifestyle em casa com luz natural', 'Passeio na cidade ao fim da tarde'];

export function GenerateDialog({
  open,
  onClose,
  influencerId: fixedInfluencerId,
  contentId,
  campaignId,
  defaultScene = '',
  title = 'Gerar imagem com IA',
  onGenerated,
}: {
  open: boolean;
  onClose: () => void;
  influencerId?: string;
  contentId?: string | null;
  campaignId?: string | null;
  defaultScene?: string;
  title?: string;
  onGenerated?: (result: GenerationResult) => void;
}) {
  const toast = useToast();
  const settings = useSettings();
  const influencers = useInfluencerOptions();
  const preview = usePromptPreview();
  const generate = useGenerate();

  const [influencerId, setInfluencerId] = useState(fixedInfluencerId ?? '');
  const [scene, setScene] = useState(defaultScene);
  const [shot, setShot] = useState<ShotType>('portrait');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('4:5');
  const [useReferences, setUseReferences] = useState(true);
  const [setAsMain, setSetAsMain] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setInfluencerId(fixedInfluencerId ?? '');
    setScene(defaultScene);
    setResult(null);
    setError(null);
    setShowPrompt(false);
    preview.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, fixedInfluencerId, defaultScene]);

  const configured = !!settings.data?.imageProvider.active;
  const activeProvider = settings.data?.imageProvider.providers.find((p) => p.active);
  const selected = influencers.data?.find((i) => i.id === influencerId);
  const ideas = (selected && SCENE_IDEAS[selected.niche]) || GENERIC_IDEAS;
  const request = {
    influencerId,
    scene,
    shot,
    aspectRatio,
    useReferences,
    setAsMain,
    contentId: contentId ?? null,
    campaignId: campaignId ?? null,
  };

  async function loadPreview() {
    if (!influencerId) return setError('Escolha um personagem.');
    setError(null);
    setShowPrompt(true);
    try {
      await preview.mutateAsync(request);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function run() {
    if (!influencerId) return setError('Escolha um personagem.');
    setError(null);
    try {
      const res = await generate.mutateAsync(request);
      setResult(res);
      toast.success('Imagem gerada e salva na galeria privada.');
      onGenerated?.(res);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  const busy = generate.isPending;

  return (
    <Modal
      open={open}
      onClose={() => !busy && onClose()}
      dismissible={!busy}
      size="lg"
      title={title}
      description={
        activeProvider
          ? `Provedor: ${activeProvider.name} · modelo ${activeProvider.model}`
          : 'O prompt é montado a partir da ficha de identidade do personagem.'
      }
      footer={
        result ? (
          <>
            <Button variant="ghost" onClick={onClose}>
              Fechar
            </Button>
            <Button icon={<RefreshCw className="size-4" />} onClick={() => setResult(null)}>
              Gerar outra
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={onClose} disabled={busy}>
              Cancelar
            </Button>
            <Button variant="outline" icon={<Eye className="size-4" />} onClick={loadPreview} disabled={busy || !influencerId}>
              Ver prompt
            </Button>
            <Button
              variant="primary"
              icon={<Sparkles className="size-4" />}
              onClick={run}
              loading={busy}
              disabled={!configured || !influencerId}
            >
              {busy ? 'Gerando…' : 'Gerar imagem'}
            </Button>
          </>
        )
      }
    >
      {result ? (
        <div className="animate-rise-in flex flex-col items-center gap-4">
          <img
            src={result.image.url}
            alt="Imagem gerada"
            className="max-h-[60dvh] rounded-2xl object-contain shadow-2xl"
          />
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <Badge tone="success">Salva na galeria</Badge>
            <Badge>{result.generation.provider}</Badge>
            <Badge>{result.generation.model}</Badge>
            <Badge>{formatDuration(result.generation.durationMs)}</Badge>
            {result.generation.referenceCount > 0 && (
              <Badge tone="accent">{result.generation.referenceCount} referência(s)</Badge>
            )}
          </div>
          <Link to={`/galeria?imagem=${result.image.id}`} className="text-accent text-sm font-medium hover:underline">
            Abrir na galeria
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {!configured && settings.isSuccess && <ProviderNotice compact />}

          {!fixedInfluencerId && (
            <Field label="Personagem" required>
              {(p) => (
                <Select {...p} value={influencerId} onChange={(e) => setInfluencerId(e.target.value)}>
                  <option value="">Selecione…</option>
                  {influencers.data
                    ?.filter((i) => i.status === 'active' || i.id === influencerId)
                    .map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name} (@{i.handle}) · {optionLabel(NICHES, i.niche)}
                      </option>
                    ))}
                </Select>
              )}
            </Field>
          )}

          <Field
            label="Cena"
            hint="Descreva ambiente, ação, roupa do dia e iluminação. Deixe em branco para um retrato padrão."
            counter={{ value: scene.length, max: 1500 }}
          >
            {(p) => (
              <Textarea
                {...p}
                rows={3}
                value={scene}
                maxLength={1500}
                placeholder="Ex.: tomando café em uma varanda com vista para o mar, luz da manhã, camisa de linho branca"
                onChange={(e) => setScene(e.target.value)}
              />
            )}
          </Field>
          <div className="-mt-2 flex flex-wrap gap-1.5">
            {ideas.map((idea) => (
              <button
                key={idea}
                type="button"
                onClick={() => setScene(idea)}
                className="border-line text-muted hover:border-accent/50 hover:text-fg rounded-full border px-2.5 py-1 text-xs transition-colors"
              >
                {idea}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Enquadramento">
              {(p) => (
                <Select {...p} value={shot} onChange={(e) => setShot(e.target.value as ShotType)}>
                  {SHOT_TYPES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Formato">
              {(p) => (
                <Select {...p} value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}>
                  {ASPECT_RATIOS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </div>

          <div className="border-line bg-surface-2/50 space-y-3 rounded-xl border p-3.5">
            <Checkbox
              checked={useReferences}
              onChange={setUseReferences}
              label="Usar imagens de referência do personagem"
              description="Ajuda a manter rosto e estilo, mas nenhum modelo garante consistência perfeita."
            />
            <Checkbox
              checked={setAsMain}
              onChange={setSetAsMain}
              label="Definir como imagem principal"
              description="A primeira imagem de um personagem sempre vira a principal."
            />
          </div>

          {showPrompt && (
            <div className="border-line bg-bg/60 rounded-xl border">
              <div className="border-line flex items-center justify-between border-b px-3.5 py-2">
                <span className="text-muted text-xs font-medium">
                  Prompt enviado ao provedor
                  {preview.data && preview.data.referenceCount > 0 && ` · ${preview.data.referenceCount} referência(s)`}
                </span>
                {preview.data && (
                  <button
                    type="button"
                    className="text-muted hover:text-fg inline-flex items-center gap-1 text-xs"
                    onClick={() => navigator.clipboard?.writeText(preview.data!.prompt).then(() => toast.info('Prompt copiado.'))}
                  >
                    <Copy className="size-3.5" /> Copiar
                  </button>
                )}
              </div>
              {preview.isPending ? (
                <div className="text-muted flex items-center gap-2 p-4 text-sm">
                  <Spinner className="size-4" /> Montando prompt…
                </div>
              ) : (
                <pre className="text-muted max-h-64 overflow-auto p-3.5 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap">
                  {preview.data?.prompt}
                </pre>
              )}
            </div>
          )}

          {busy && (
            <div className="border-accent/25 bg-accent/5 flex items-center gap-3 rounded-xl border p-4 text-sm">
              <span className="animate-pulse-ring bg-accent/20 text-accent flex size-9 items-center justify-center rounded-full">
                <ImageIcon className="size-4" />
              </span>
              <div>
                <p className="font-medium">Gerando imagem no servidor…</p>
                <p className="text-muted text-xs">Isso costuma levar de 10 a 60 segundos. Não feche esta janela.</p>
              </div>
            </div>
          )}
          {error && <p className="text-danger text-sm leading-relaxed">{error}</p>}
        </div>
      )}
    </Modal>
  );
}
