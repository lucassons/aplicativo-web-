import type { ImageRecord } from '@nexus/shared';
import { Sparkles, Star, UserRound } from 'lucide-react';
import { cn } from '../lib/cn';

/** Grade de imagens da galeria privada (abre o ImageDialog ao clicar). */
export function ImageGrid({
  images,
  onOpen,
  mainImageId,
  showOwner = true,
  className,
}: {
  images: ImageRecord[];
  onOpen: (id: string) => void;
  mainImageId?: string | null;
  showOwner?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5', className)}>
      {images.map((img) => (
        <button
          key={img.id}
          type="button"
          onClick={() => onOpen(img.id)}
          className="group border-line bg-surface-2 hover:border-accent/50 focus-visible:border-accent relative aspect-[4/5] overflow-hidden rounded-2xl border text-left transition-all hover:-translate-y-0.5 hover:shadow-xl"
        >
          <img
            src={img.url}
            alt={img.title || `Imagem de ${img.influencerName ?? 'sem personagem'}`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between p-2">
            <span className="flex gap-1">
              {img.source === 'generated' && (
                <span className="bg-bg/70 text-accent flex size-6 items-center justify-center rounded-full backdrop-blur" title="Gerada por IA">
                  <Sparkles className="size-3.5" />
                </span>
              )}
              {img.isReference && (
                <span className="bg-bg/70 rounded-full px-2 py-1 text-[10px] font-medium text-violet-300 backdrop-blur">Ref.</span>
              )}
            </span>
            {mainImageId === img.id && (
              <span className="bg-bg/70 flex size-6 items-center justify-center rounded-full text-amber-300 backdrop-blur" title="Imagem principal">
                <Star className="size-3.5 fill-current" />
              </span>
            )}
          </div>
          {showOwner && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-2.5 pt-8">
              <p className="flex items-center gap-1 truncate text-xs font-medium text-white">
                <UserRound className="size-3 shrink-0 opacity-70" />
                {img.influencerName ?? 'Sem personagem'}
              </p>
              {img.campaignName && <p className="truncate text-[10px] text-white/70">{img.campaignName}</p>}
            </div>
          )}
        </button>
      ))}
    </div>
  );
}
