import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ChevronDown, ChevronUp, GalleryVerticalEnd, Settings, Sparkles, Wand2 } from 'lucide-react';
import { ASPECT_RATIOS, type AspectRatio } from '../../../shared/options';
import type { GenerationRequestRaw } from '../../../shared/schemas';
import type { MediaItem } from '../../../shared/types';
import { api, ApiError, errorMessage } from '../lib/api';
import { invalidateData, useCampaigns, useInfluencers, useIntegrations, useSettings } from '../lib/queries';
import { Modal, useFeedback } from './feedback';
import { MediaImage } from './media';
import { Alert, Button, Checkbox, Field, OptionChips } from './ui';

interface PreviewResponse {
  prompt: string;
  referencesAvailable: number;
  referencesUsed: number;
  provider: { id: string; model: string; supportsReferences: boolean } | null;
}

export function GenerateDialog({
  open,
  onClose,
  influencerId: initialInfluencer,
  campaignId: initialCampaign,
  contentId,
  defaultScene = '',
  onGenerated,
}: {
  open: boolean;
  onClose: () => void;
  influencerId?: string | null;
  campaignId?: string | null;
  contentId?: string | null;
  defaultScene?: string;
  onGenerated?: (media: MediaItem) => void;
}) {
  const { toast } = useFeedback();
  const settings = useSettings();
  const integrations = useIntegrations();
  const influencers = useInfluencers('active');
  const campaigns = useCampaigns();

  const [influencerId, setInfluencerId] = useState(initialInfluencer ?? '');
  const [campaignId, setCampaignId] = useState(initialCampaign ?? '');
  const [scene, setScene] = useState(defaultScene);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('3:4');
  const [useReferences, setUseReferences] = useState(true);
  const [setAsMain, setSetAsMain] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [result, setResult] = useState<MediaItem | null>(null);
  const [debouncedScene, setDebouncedScene] = useState(scene);

  useEffect(() => {
    if (!open) return;
    setInfluencerId(initialInfluencer ?? '');
    setCampaignId(initialCampaign ?? '');
    setScene(defaultScene);
    setDebouncedScene(defaultScene);
    setResult(null);
    setSetAsMain(false);
    if (settings.data) setAspectRatio(settings.data.defaultAspectRatio);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const t = setTimeout(() => setDebouncedScene(scene), 400);
    return () => clearTimeout(t);
  }, [scene]);

  const request: GenerationRequestRaw | null = influencerId
    ? {
        influencerId,
        scene,
        aspectRatio,
        useReferences,
        setAsMain,
        campaignId: campaignId || null,
        contentId: contentId ?? null,
      }
    : null;

  const preview = useQuery({
    queryKey: ['generation-preview', influencerId, debouncedScene, aspectRatio, useReferences],
    queryFn: () => api.post<PreviewResponse>('/api/generations/preview', { ...request, scene: debouncedScene }),
    enabled: open && Boolean(influencerId),
    staleTime: 60_000,
  });

  const generate = useMutation({
    mutationFn: (body: GenerationRequestRaw) => api.post<{ media: MediaItem; referencesUsed: number }>('/api/generations', body),
    onSuccess: async (data) => {
      setResult(data.media);
      toast('success', 'Imagem gerada', 'Salva na galeria privada e associada ao personagem.');
      onGenerated?.(data.media);
      await invalidateData();
    },
    onError: (err) => {
      if (err instanceof ApiError && err.code === 'PROVIDER_NOT_CONFIGURED') return;
      toast('error', 'Falha na geração', errorMessage(err));
    },
  });

  const ready = integrations.data?.generationReady ?? false;
  const providerInfo = useMemo(() => integrations.data?.providers.find((p) => p.active), [integrations.data]);
  const notConfiguredError = generate.error instanceof ApiError && generate.error.code === 'PROVIDER_NOT_CONFIGURED';

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      dismissable={!generate.isPending}
      title="Gerar imagem com IA"
      description="A ficha de identidade do personagem é incorporada automaticamente ao prompt."
      footer={
        result ? (
          <>
            <Link to="/galeria" className="btn" onClick={onClose}>
              <GalleryVerticalEnd aria-hidden /> Ver na galeria
            </Link>
            <Button variant="primary" icon={<Wand2 />} onClick={() => setResult(null)}>
              Gerar outra
            </Button>
          </>
        ) : (
          <>
            <Button onClick={onClose} disabled={generate.isPending}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              icon={<Sparkles />}
              loading={generate.isPending}
              disabled={!request || !ready}
              onClick={() => request && generate.mutate(request)}
            >
              {generate.isPending ? 'Gerando…' : 'Gerar imagem'}
            </Button>
          </>
        )
      }
    >
      {result ? (
        <div className="generate-result">
          <MediaImage mediaId={result.id} alt="Imagem gerada" eager />
          <p className="muted">
            Gerada com <strong>{result.generation?.model}</strong>
            {result.generation?.referenceCount ? ` usando ${result.generation.referenceCount} imagem(ns) de referência.` : ' (somente ficha textual).'}
          </p>
        </div>
      ) : (
        <div className="stack" style={{ gap: 18 }}>
          {(!ready || notConfiguredError) && integrations.data && (
            <Alert
              tone="warning"
              title="A geração de imagens precisa ser configurada"
              action={
                <Link to="/configuracoes" className="btn btn-sm" onClick={onClose}>
                  <Settings aria-hidden /> Configurar
                </Link>
              }
            >
              Nenhuma imagem será simulada. Defina a chave do provedor (ex.: <span className="mono">GEMINI_API_KEY</span>) no servidor e
              selecione o provedor em Configurações. Você ainda pode revisar o prompt abaixo.
            </Alert>
          )}

          {!initialInfluencer && (
            <Field label="Personagem" htmlFor="gen-influencer">
              <select id="gen-influencer" className="select" value={influencerId} onChange={(e) => setInfluencerId(e.target.value)}>
                <option value="">Selecione…</option>
                {influencers.data?.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.stageName} (@{i.handle})
                  </option>
                ))}
              </select>
            </Field>
          )}

          <Field label="Cena / situação" optional hint="Descreva o cenário, ação, roupa específica ou produto. Ex.: tomando café em uma varanda ensolarada segurando o produto." htmlFor="gen-scene">
            <textarea
              id="gen-scene"
              className="textarea"
              value={scene}
              maxLength={1500}
              onChange={(e) => setScene(e.target.value)}
              placeholder="Deixe vazio para uma foto de perfil de apresentação."
            />
          </Field>

          <Field label="Formato">
            <OptionChips label="Formato da imagem" options={ASPECT_RATIOS} value={aspectRatio} onChange={setAspectRatio} />
          </Field>

          <div className="form-grid">
            <Field label="Campanha" optional htmlFor="gen-campaign">
              <select id="gen-campaign" className="select" value={campaignId} onChange={(e) => setCampaignId(e.target.value)}>
                <option value="">Nenhuma</option>
                {campaigns.data?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.productName}
                  </option>
                ))}
              </select>
            </Field>
            <div className="stack" style={{ gap: 10, paddingTop: 26 }}>
              <Checkbox checked={useReferences} onChange={setUseReferences}>
                Usar imagens de referência do personagem
              </Checkbox>
              <Checkbox checked={setAsMain} onChange={setSetAsMain}>
                Definir como imagem principal
              </Checkbox>
            </div>
          </div>

          {preview.data && (
            <div className="consistency-note">
              {preview.data.provider?.supportsReferences ? (
                preview.data.referencesUsed > 0 ? (
                  <Alert tone="success">
                    {preview.data.referencesUsed} imagem(ns) de referência serão enviadas ao modelo <span className="mono">{preview.data.provider.model}</span> para
                    ajudar a manter o rosto e o estilo. A consistência ainda pode variar.
                  </Alert>
                ) : (
                  <Alert tone="info">
                    Este personagem ainda não tem imagem principal nem referências autorizadas. A primeira geração usará apenas a ficha
                    textual; depois ela poderá servir de referência.
                  </Alert>
                )
              ) : (
                <Alert tone="info">
                  {providerInfo
                    ? `O modelo ${providerInfo.model} não aceita imagens de referência: só a ficha textual é usada e a aparência pode variar entre gerações.`
                    : 'Sem provedor ativo: a consistência dependerá do modelo que você configurar (modelos Gemini de imagem aceitam referências).'}
                </Alert>
              )}
            </div>
          )}

          {influencerId && (
            <div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowPrompt((v) => !v)} aria-expanded={showPrompt}>
                {showPrompt ? <ChevronUp aria-hidden /> : <ChevronDown aria-hidden />} Ver prompt que será enviado
              </button>
              {showPrompt && (
                <pre className="code-block" style={{ marginTop: 10 }}>
                  {preview.isLoading ? 'Montando prompt…' : (preview.data?.prompt ?? errorMessage(preview.error))}
                </pre>
              )}
            </div>
          )}

          {generate.isPending && (
            <div className="generating" role="status">
              <span className="spinner" aria-hidden />
              <div>
                <strong>Gerando imagem…</strong>
                <div className="subtle">Isso pode levar até um minuto. Não feche esta janela.</div>
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
