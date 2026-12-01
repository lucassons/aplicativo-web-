import { useEffect, useState } from 'react';
import { ImagePlus, Upload } from 'lucide-react';
import { ALLOWED_IMAGE_MIME_TYPES } from '@nexus/shared';
import { errorMessage } from '../lib/api';
import { formatBytes } from '../lib/format';
import { useCampaigns, useInfluencerOptions, useUploadImage } from '../lib/queries';
import { useToast } from '../providers/toast';
import { Button } from './ui/button';
import { Checkbox, Field, Select } from './ui/form';
import { Modal } from './ui/overlay';

const MAX_MB = 10;

export function UploadDialog({
  open,
  onClose,
  defaultInfluencerId,
  defaultReference = false,
}: {
  open: boolean;
  onClose: () => void;
  defaultInfluencerId?: string;
  defaultReference?: boolean;
}) {
  const toast = useToast();
  const upload = useUploadImage();
  const influencers = useInfluencerOptions();
  const campaigns = useCampaigns();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [influencerId, setInfluencerId] = useState(defaultInfluencerId ?? '');
  const [campaignId, setCampaignId] = useState('');
  const [isReference, setIsReference] = useState(defaultReference);
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setFile(null);
      setInfluencerId(defaultInfluencerId ?? '');
      setCampaignId('');
      setIsReference(defaultReference);
      setAuthorized(false);
      setError(null);
    }
  }, [open, defaultInfluencerId, defaultReference]);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function pick(f: File | undefined) {
    setError(null);
    if (!f) return;
    if (!(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(f.type)) return setError('Use PNG, JPEG ou WEBP.');
    if (f.size > MAX_MB * 1024 * 1024) return setError(`O arquivo tem ${formatBytes(f.size)}; o limite é ${MAX_MB} MB.`);
    setFile(f);
  }

  async function submit() {
    if (!file) return setError('Selecione uma imagem.');
    if (!authorized) return setError('Confirme a autorização de uso da imagem.');
    if (isReference && !influencerId) return setError('Escolha o personagem para usar a imagem como referência.');
    const form = new FormData();
    form.append('file', file);
    form.append('authorized', 'true');
    if (influencerId) form.append('influencerId', influencerId);
    if (campaignId) form.append('campaignId', campaignId);
    form.append('isReference', String(isReference));
    try {
      await upload.mutateAsync(form);
      toast.success(isReference ? 'Referência adicionada à ficha de identidade.' : 'Imagem enviada para a galeria.');
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Enviar imagem"
      description="A imagem fica no armazenamento privado do servidor e só pode ser vista por você."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={submit} loading={upload.isPending} icon={<Upload className="size-4" />}>
            Enviar
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <label className="border-line-strong hover:border-accent/60 hover:bg-accent/5 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed p-4 text-center transition-colors">
          {preview ? (
            <img src={preview} alt="Prévia do arquivo" className="max-h-56 rounded-xl object-contain" />
          ) : (
            <>
              <ImagePlus className="text-accent size-7" />
              <span className="text-sm font-medium">Toque para escolher uma imagem</span>
              <span className="text-subtle text-xs">PNG, JPEG ou WEBP · até {MAX_MB} MB</span>
            </>
          )}
          <input
            type="file"
            accept={ALLOWED_IMAGE_MIME_TYPES.join(',')}
            className="sr-only"
            onChange={(e) => pick(e.target.files?.[0])}
          />
        </label>
        {file && <p className="text-muted -mt-2 text-center text-xs">{file.name} · {formatBytes(file.size)}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Personagem">
            {(p) => (
              <Select {...p} value={influencerId} onChange={(e) => setInfluencerId(e.target.value)}>
                <option value="">Nenhum</option>
                {influencers.data?.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name} (@{i.handle})
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Campanha">
            {(p) => (
              <Select {...p} value={campaignId} onChange={(e) => setCampaignId(e.target.value)}>
                <option value="">Nenhuma</option>
                {campaigns.data?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.productName} · {c.brand}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>

        <div className="border-line bg-surface-2/50 space-y-3 rounded-xl border p-3.5">
          <Checkbox
            checked={isReference}
            onChange={setIsReference}
            label="Usar como referência de identidade"
            description="Referências são enviadas ao provedor nas próximas gerações para ajudar a manter o rosto e o estilo."
          />
          <Checkbox
            checked={authorized}
            onChange={setAuthorized}
            label="Tenho autorização para usar esta imagem"
            description="Não envie fotos de pessoas reais sem consentimento. Use imagens próprias ou geradas para o personagem fictício."
          />
        </div>
        {error && <p className="text-danger text-sm">{error}</p>}
      </div>
    </Modal>
  );
}
