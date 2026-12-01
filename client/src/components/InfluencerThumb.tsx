import { useState } from 'react';
import type { Appearance } from '@nexus/shared';
import { cn } from '../lib/cn';
import { CharacterAvatar } from './CharacterAvatar';

/** Imagem principal do personagem; sem imagem, mostra a prévia ilustrativa. */
export function InfluencerThumb({
  mainImageId,
  appearance,
  name,
  className,
  rounded = 'rounded-2xl',
}: {
  mainImageId: string | null;
  appearance: Appearance;
  name: string;
  className?: string;
  rounded?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={cn('bg-surface-2 relative overflow-hidden', rounded, className)}>
      {mainImageId && !failed ? (
        <img
          src={`/api/images/${mainImageId}/file`}
          alt={`Imagem principal de ${name}`}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <CharacterAvatar appearance={appearance} className="h-full w-full" />
      )}
    </div>
  );
}
