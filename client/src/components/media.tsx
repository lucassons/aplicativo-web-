import { useState } from 'react';
import { ImageOff, Sparkles, Upload, User } from 'lucide-react';
import type { InfluencerSummary, MediaItem } from '../../../shared/types';
import { initials } from '../lib/format';

/** Imagem privada servida por /api/media/:id/file (o cookie de sessão é enviado automaticamente). */
export function MediaImage({
  mediaId,
  alt,
  className = '',
  eager,
}: {
  mediaId: string | null | undefined;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  if (!mediaId) return null;
  return (
    <div className={`media-img ${state} ${className}`}>
      {state === 'error' ? (
        <div className="media-img-fallback" role="img" aria-label="Imagem indisponível">
          <ImageOff aria-hidden />
        </div>
      ) : (
        <img
          src={`/api/media/${mediaId}/file`}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setState('ok')}
          onError={() => setState('error')}
        />
      )}
    </div>
  );
}

export function InfluencerAvatar({
  influencer,
  size = 44,
  rounded = false,
}: {
  influencer: Pick<InfluencerSummary, 'stageName' | 'mainImageId'> | undefined | null;
  size?: number;
  rounded?: boolean;
}) {
  if (!influencer) {
    return (
      <div className="avatar avatar-empty" style={{ width: size, height: size, borderRadius: rounded ? '50%' : undefined }}>
        <User aria-hidden />
      </div>
    );
  }
  if (influencer.mainImageId) {
    return (
      <div className="avatar" style={{ width: size, height: size, borderRadius: rounded ? '50%' : undefined }}>
        <MediaImage mediaId={influencer.mainImageId} alt={influencer.stageName} />
      </div>
    );
  }
  return (
    <div className="avatar-initials" style={{ width: size, height: size, fontSize: size * 0.36, borderRadius: rounded ? '50%' : 14 }} aria-hidden>
      {initials(influencer.stageName)}
    </div>
  );
}

export function MediaKindBadge({ media }: { media: MediaItem }) {
  return media.kind === 'generated' ? (
    <span className="badge badge-accent" title={`Gerada com ${media.generation?.provider ?? 'IA'}`}>
      <Sparkles aria-hidden /> IA
    </span>
  ) : (
    <span className="badge" title="Enviada manualmente">
      <Upload aria-hidden /> Envio
    </span>
  );
}
