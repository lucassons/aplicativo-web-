import { useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ImagePlus, Upload } from 'lucide-react';
import type { MediaItem } from '../../../shared/types';
import { api, errorMessage } from '../lib/api';
import { formatBytes } from '../lib/format';
import { invalidateData, useCampaigns, useInfluencers } from '../lib/queries';
import { Modal, useFeedback } from './feedback';
import { Alert, Button, Checkbox, Field } from './ui';

const ACCEPT = ['image/png', 'image/jpeg', 'image/webp'];

export function UploadDialog({
  open,
  onClose,
  influencerId: initialInfluencer,
  asReference = false,
  onUploaded,
}: {
  open: boolean;
  onClose: () => void;
  influencerId?: string;
  asReference?: boolean;
  onUploaded?: (m: MediaItem) => void;
}) {
  const { toast } = useFeedback();
  const influencers = useInfluencers('all');
  const campaigns = useCampaigns();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [influencerId, setInfluencerId] = useState(initialInfluencer ?? '');
  const [campaignId, setCampaignId] = useState('');
  const [caption, setCaption] = useState('');
  const [isReference, setIsReference] = useState(asReference);
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setFile(null);
    setInfluencerId(initialInfluencer ?? '');
    setCampaignId('');
    setCaption('');
    setIsReference(asReference);
    setAuthorized(false);
    setError('');
  }, [open, initialInfluencer, asReference]);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const upload = useMutation({
    mutationFn: () => {
      const form = new FormData();
      form.append('file', file!);
      if (influencerId) form.append('influencerId', influencerId);
      if (campaignId) form.append('campaignId', campaignId);
      if (caption) form.append('caption', caption);
      form.append('isReference', String(isReference));
      form.append('referenceAuthorized', String(authorized));
      return api.upload<{ media: MediaItem }>('/api/media', form);
    },
    onSuccess: async ({ media }) => {
      toast('success', isReference ? 'Referência adicionada' : 'Imagem enviada');
      onUploaded?.(media);
      await invalidateData();
      onClose();
    },
    onError: (err) => setError(errorMessage(err)),
  });

  const pick = (f: File | undefined) => {
    setError('');
    if (!f) return;
    if (!ACCEPT.includes(f.type)) return setError('Formato não suportado. Use PNG, JPEG ou WEBP.');
    if (f.size > 10 * 1024 * 1024) return setError('A imagem deve ter no máximo 10 MB.');
    setFile(f);
  };

  const canSubmit = Boolean(file) && (!isReference || (authorized && influencerId));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isReference ? 'Adicionar imagem de referência' : 'Enviar imagem'}
      description="A imagem fica na biblioteca privada e só é acessível com a sua sessão."
      footer={
        <>
          <Button onClick={onClose}>Cancelar</Button>
          <Button variant="primary" icon={<Upload />} loading={upload.isPending} disabled={!canSubmit} onClick={() => upload.mutate()}>
            Enviar
          </Button>
        </>
      }
    >
      <div className="stack" style={{ gap: 16 }}>
        <button
          type="button"
          className={`dropzone ${previewUrl ? 'has-file' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            pick(e.dataTransfer.files[0]);
          }}
        >
          {previewUrl ? (
            <>
              <img src={previewUrl} alt="Pré-visualização do arquivo selecionado" />
              <span className="subtle">
                {file?.name} · {formatBytes(file?.size ?? 0)} — toque para trocar
              </span>
            </>
          ) : (
            <>
              <ImagePlus aria-hidden />
              <strong>Toque para escolher ou arraste uma imagem</strong>
              <span className="subtle">PNG, JPEG ou WEBP · até 10 MB</span>
            </>
          )}
        </button>
        <input ref={inputRef} type="file" accept={ACCEPT.join(',')} hidden onChange={(e) => pick(e.target.files?.[0])} />

        <div className="form-grid">
          <Field label="Personagem" optional={!isReference} htmlFor="up-inf">
            <select id="up-inf" className="select" value={influencerId} onChange={(e) => setInfluencerId(e.target.value)}>
              <option value="">Nenhum</option>
              {influencers.data?.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.stageName}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Campanha" optional htmlFor="up-camp">
            <select id="up-camp" className="select" value={campaignId} onChange={(e) => setCampaignId(e.target.value)}>
              <option value="">Nenhuma</option>
              {campaigns.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.productName}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Legenda / nota" optional className="span-2" htmlFor="up-cap">
            <input id="up-cap" className="input" maxLength={300} value={caption} onChange={(e) => setCaption(e.target.value)} />
          </Field>
        </div>

        <Checkbox checked={isReference} onChange={setIsReference}>
          Usar como <strong>imagem de referência</strong> da identidade do personagem
        </Checkbox>
        {isReference && (
          <Alert tone="warning" title="Somente imagens autorizadas">
            <Checkbox checked={authorized} onChange={setAuthorized}>
              Confirmo que tenho direito de usar esta imagem, que ela retrata o personagem fictício (adulto) e não uma pessoa real sem
              consentimento.
            </Checkbox>
          </Alert>
        )}
        {error && <Alert tone="danger">{error}</Alert>}
      </div>
    </Modal>
  );
}
