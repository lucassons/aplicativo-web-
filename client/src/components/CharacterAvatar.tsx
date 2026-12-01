import { useId } from 'react';
import {
  COLOR_PALETTES,
  EYE_COLORS,
  HAIR_COLORS,
  SKIN_TONES,
  type Appearance,
} from '@nexus/shared';
import { cn } from '../lib/cn';

/**
 * Prévia ILUSTRATIVA (vetorial) montada a partir das escolhas do Criador.
 * Não é uma imagem gerada por IA — serve apenas para visualizar combinações
 * de cores e estilo antes de gerar a imagem real.
 */

const hex = (options: readonly { id: string; hex?: string }[], id: string, fallback: string) =>
  options.find((o) => o.id === id)?.hex ?? fallback;

function shade(color: string, amount: number): string {
  const n = parseInt(color.slice(1), 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp(((n >> 16) & 255) * (1 + amount));
  const g = clamp(((n >> 8) & 255) * (1 + amount));
  const b = clamp((n & 255) * (1 + amount));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

const CLOTHING_COLORS: Record<string, string> = {
  casual: '#3b4a6b',
  streetwear: '#23252b',
  minimalist: '#d8d2c8',
  elegant: '#1c1b29',
  business: '#2b3446',
  athleisure: '#2f5bff',
  boho: '#b07a4f',
  vintage: '#8c5a3c',
  luxury: '#141414',
  techwear: '#2a2f36',
  preppy: '#2f4f7f',
  alternative: '#121212',
  resort: '#e8dcc4',
};

const HEAD_PATHS: Record<string, string> = {
  oval: 'M100,57 C122,57 134,76 134,100 C134,126 120,145 100,145 C80,145 66,126 66,100 C66,76 78,57 100,57 Z',
  round: 'M100,59 C124,59 138,77 138,100 C138,124 122,141 100,141 C78,141 62,124 62,100 C62,77 76,59 100,59 Z',
  square: 'M70,74 Q72,57 100,57 Q128,57 130,74 L132,118 Q131,140 100,144 Q69,140 68,118 Z',
  heart: 'M66,88 Q66,57 100,57 Q134,57 134,88 Q134,116 100,146 Q66,116 66,88 Z',
  long: 'M100,54 C120,54 131,74 131,100 C131,130 118,149 100,149 C82,149 69,130 69,100 C69,74 80,54 100,54 Z',
  diamond: 'M100,56 Q122,60 133,96 Q128,126 100,146 Q72,126 67,96 Q78,60 100,56 Z',
};

const BOTTOM_BY_LENGTH: Record<string, number> = { buzz: 0, short: 0, medium: 168, long: 205, 'very-long': 236 };

export function CharacterAvatar({
  appearance,
  className,
  showLabel = false,
}: {
  appearance: Appearance;
  className?: string;
  showLabel?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const a = appearance;
  const skin = hex(SKIN_TONES, a.skinTone, '#e2b38b');
  const skinShadow = shade(skin, -0.14);
  const hair = hex(HAIR_COLORS, a.hairColor, '#3a2618');
  const hairDark = shade(hair, -0.25);
  const eye = hex(EYE_COLORS, a.eyeColor, '#6b4226');
  const palette = hex(COLOR_PALETTES, a.colorPalette, '#2e7bff');
  const cloth = CLOTHING_COLORS[a.clothingStyle] ?? '#3b4a6b';
  const features = new Set(a.facialFeatures);
  const acc = new Set(a.accessories);
  const head = HEAD_PATHS[a.faceShape] ?? HEAD_PATHS.oval!;

  const shoulder = { slim: 40, athletic: 30, average: 34, curvy: 32, muscular: 22, 'plus-size': 24 }[a.bodyType] ?? 32;
  const tie = a.hairStyle === 'ponytail' || a.hairStyle === 'bun';
  const lengthBottom = BOTTOM_BY_LENGTH[a.hairLength] ?? 0;
  const isAfro = a.hairStyle === 'afro' || (a.hairTexture === 'coily' && a.hairStyle === 'loose' && a.hairLength !== 'buzz');
  const backBottom = a.hairStyle === 'bob' ? 150 : tie || isAfro ? 0 : lengthBottom;
  const wave = a.hairTexture === 'straight' ? 0 : a.hairTexture === 'wavy' ? 4 : 7;
  const lipColor =
    a.makeup === 'glam' || a.makeup === 'editorial'
      ? '#b23a48'
      : a.makeup === 'soft-glam'
        ? '#c86b72'
        : shade(skin, -0.22);
  const blush = a.makeup === 'soft-glam' || a.makeup === 'glam';

  // Contorno do cabelo de trás (com ondas para ondulado/cacheado).
  function sideHair(bottom: number): string {
    const steps = Math.max(2, Math.round((bottom - 96) / 20));
    const seg = (bottom - 96) / steps;
    let d = 'M136,96 Q140,38 100,38 Q60,38 64,96';
    for (let i = 1; i <= steps; i++) {
      const y = 96 + seg * i;
      const x = 64 - (6 * i) / steps;
      d += ` Q${x - (i % 2 ? wave : -wave) - 2},${y - seg / 2} ${x},${y}`;
    }
    d += ` Q100,${bottom + 8} 142,${bottom}`;
    for (let i = steps - 1; i >= 0; i--) {
      const y = 96 + seg * i;
      const x = 136 + (6 * i) / steps;
      d += ` Q${x + (i % 2 ? wave : -wave) + 2},${y + seg / 2} ${x},${y}`;
    }
    return `${d} Z`;
  }

  return (
    <div className={cn('relative overflow-hidden', className)}>
      <svg viewBox="0 0 200 240" className="h-full w-full" role="img" aria-label="Prévia ilustrativa do personagem">
        <defs>
          <radialGradient id={`bg-${uid}`} cx="50%" cy="30%" r="80%">
            <stop offset="0%" stopColor={palette} stopOpacity="0.55" />
            <stop offset="60%" stopColor={palette} stopOpacity="0.12" />
            <stop offset="100%" stopColor="#05070d" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`skin-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={shade(skin, 0.06)} />
            <stop offset="1" stopColor={skinShadow} />
          </linearGradient>
          <linearGradient id={`cloth-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={shade(cloth, 0.12)} />
            <stop offset="1" stopColor={shade(cloth, -0.3)} />
          </linearGradient>
          <linearGradient id={`hair-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={shade(hair, 0.12)} />
            <stop offset="1" stopColor={hairDark} />
          </linearGradient>
        </defs>

        <rect width="200" height="240" fill={`url(#bg-${uid})`} />

        {/* Cabelo (camada de trás) */}
        {isAfro && <circle cx="100" cy="92" r="60" fill={`url(#hair-${uid})`} />}
        {backBottom > 0 && <path d={sideHair(backBottom)} fill={`url(#hair-${uid})`} />}
        {a.hairStyle === 'ponytail' && (
          <path d="M126,70 Q168,92 152,178 Q146,150 132,116 Z" fill={`url(#hair-${uid})`} />
        )}
        {(a.hairStyle === 'box-braids' || a.hairStyle === 'locs') && a.hairLength !== 'buzz' && (
          <g stroke={hair} strokeWidth="6" strokeLinecap="round" fill="none">
            {[62, 70, 78, 122, 130, 138].map((x, i) => (
              <path key={x} d={`M${x},${80 + (i % 3) * 4} Q${x + (i < 3 ? -6 : 6)},140 ${x + (i < 3 ? -4 : 4)},${Math.max(lengthBottom, 170)}`} />
            ))}
          </g>
        )}

        {/* Pescoço e roupa */}
        <path d="M88,128 L88,168 Q100,176 112,168 L112,128 Z" fill={skinShadow} />
        <path
          d={`M${shoulder},240 Q${shoulder + 4},184 76,172 Q88,168 100,170 Q112,168 124,172 Q${200 - shoulder - 4},184 ${200 - shoulder},240 Z`}
          fill={`url(#cloth-${uid})`}
        />
        <path d="M86,171 Q100,190 114,171 Q100,178 86,171 Z" fill={skinShadow} opacity="0.9" />
        {a.clothingStyle === 'business' && (
          <path d="M100,186 L94,172 M100,186 L106,172" stroke="#e5e7eb" strokeWidth="2" opacity="0.7" />
        )}
        {a.clothingStyle === 'luxury' && <path d="M84,176 Q100,198 116,176" stroke="#d4af37" strokeWidth="1.5" fill="none" />}
        {acc.has('necklace') && <path d="M88,174 Q100,194 112,174" stroke="#e8d28a" strokeWidth="1.6" fill="none" />}
        {acc.has('scarf') && <path d="M78,172 Q100,192 122,172 L118,186 Q100,200 82,186 Z" fill={palette} opacity="0.85" />}

        {/* Mechas da frente sobre os ombros */}
        {backBottom > 150 && !tie && (a.hairStyle === 'loose' || a.hairStyle === 'bangs' || a.hairStyle === 'messy') && (
          <g fill={`url(#hair-${uid})`}>
            <path d={`M66,104 Q58,150 64,${backBottom - 4} L78,${backBottom - 12} Q72,150 74,112 Z`} />
            <path d={`M134,104 Q142,150 136,${backBottom - 4} L122,${backBottom - 12} Q128,150 126,112 Z`} />
          </g>
        )}
        {a.hairStyle === 'braids' && a.hairLength !== 'buzz' && (
          <g fill={hair}>
            {Array.from({ length: Math.max(3, Math.round((Math.max(lengthBottom, 170) - 110) / 12)) }).map((_, i) => (
              <g key={i}>
                <ellipse cx={70 - i * 0.4} cy={112 + i * 12} rx="7" ry="7.5" />
                <ellipse cx={130 + i * 0.4} cy={112 + i * 12} rx="7" ry="7.5" />
              </g>
            ))}
          </g>
        )}

        {/* Orelhas e cabeça */}
        <ellipse cx="66" cy="104" rx="6" ry="10" fill={skinShadow} />
        <ellipse cx="134" cy="104" rx="6" ry="10" fill={skinShadow} />
        <path d={head} fill={`url(#skin-${uid})`} />

        {/* Barba */}
        {features.has('full-beard') && (
          <path d="M70,108 Q72,148 100,152 Q128,148 130,108 Q124,132 112,132 Q100,128 88,132 Q76,132 70,108 Z" fill={hair} opacity="0.95" />
        )}
        {features.has('stubble') && (
          <path d="M72,112 Q76,146 100,149 Q124,146 128,112 Q120,134 100,136 Q80,134 72,112 Z" fill={hair} opacity="0.3" />
        )}
        {features.has('goatee') && <path d="M92,128 Q100,146 108,128 Q100,132 92,128 Z" fill={hair} />}

        {/* Rosto */}
        {blush && (
          <g fill="#e0607e" opacity="0.18">
            <ellipse cx="80" cy="114" rx="9" ry="5" />
            <ellipse cx="120" cy="114" rx="9" ry="5" />
          </g>
        )}
        <g>
          <ellipse cx="85" cy="101" rx="7" ry="4.6" fill="#fbfbfb" />
          <ellipse cx="115" cy="101" rx="7" ry="4.6" fill="#fbfbfb" />
          <circle cx="85" cy="101" r="3.6" fill={eye} />
          <circle cx="115" cy="101" r="3.6" fill={eye} />
          <circle cx="85" cy="101" r="1.6" fill="#0b0b0b" />
          <circle cx="115" cy="101" r="1.6" fill="#0b0b0b" />
          <circle cx="86.2" cy="99.8" r="0.9" fill="#fff" />
          <circle cx="116.2" cy="99.8" r="0.9" fill="#fff" />
          {(a.makeup === 'glam' || a.makeup === 'editorial' || a.makeup === 'soft-glam') && (
            <g stroke="#1a1a1a" strokeWidth="1.4" strokeLinecap="round">
              <path d="M77,98 Q85,94 93,98" fill="none" />
              <path d="M107,98 Q115,94 123,98" fill="none" />
            </g>
          )}
        </g>
        <g stroke={hairDark} strokeLinecap="round" fill="none" strokeWidth={features.has('thick-brows') ? 3.2 : 2}>
          <path d="M77,91 Q85,87 93,90" />
          <path d="M107,90 Q115,87 123,91" />
        </g>
        <path d="M100,104 Q97,116 101,118" stroke={shade(skin, -0.28)} strokeWidth="1.4" fill="none" strokeLinecap="round" />
        {features.has('mustache') && <path d="M90,124 Q100,119 110,124 Q100,122 90,124 Z" fill={hair} />}
        <path
          d={features.has('full-lips') ? 'M90,127 Q100,123 110,127 Q100,136 90,127 Z' : 'M91,127 Q100,124 109,127 Q100,132 91,127 Z'}
          fill={lipColor}
        />
        {features.has('dimples') && (
          <g fill={shade(skin, -0.25)}>
            <circle cx="87" cy="128" r="1" />
            <circle cx="113" cy="128" r="1" />
          </g>
        )}
        {features.has('beauty-mark') && <circle cx="117" cy="119" r="1.3" fill="#3a2418" />}
        {features.has('freckles') && (
          <g fill={shade(skin, -0.32)} opacity="0.7">
            {[
              [80, 110],
              [84, 113],
              [88, 109],
              [112, 109],
              [116, 113],
              [120, 110],
              [96, 108],
              [104, 108],
            ].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="0.9" />
            ))}
          </g>
        )}

        {/* Cabelo (camada da frente) */}
        {a.hairLength === 'buzz' ? (
          <path d="M68,90 Q66,56 100,54 Q134,56 132,90 Q124,66 100,64 Q76,66 68,90 Z" fill={hair} opacity="0.75" />
        ) : isAfro ? (
          <path d="M62,96 Q54,44 100,40 Q146,44 138,96 Q126,70 100,68 Q74,70 62,96 Z" fill={`url(#hair-${uid})`} />
        ) : (
          <path
            d={
              a.hairStyle === 'slicked-back' || tie
                ? 'M65,96 Q60,50 100,48 Q140,50 135,96 Q130,66 100,62 Q70,66 65,96 Z'
                : a.hairStyle === 'undercut' || a.hairStyle === 'fade'
                  ? 'M70,84 Q66,44 102,44 Q136,46 132,84 Q126,62 102,62 Q80,62 70,84 Z'
                  : a.hairStyle === 'messy' || a.hairStyle === 'pixie'
                    ? 'M63,100 Q56,48 100,44 Q146,48 137,100 Q132,76 124,80 Q118,64 108,74 Q100,60 90,74 Q80,64 76,80 Q68,76 63,100 Z'
                    : 'M63,104 Q58,46 100,44 Q142,46 137,104 Q132,72 116,68 Q100,76 84,68 Q68,72 63,104 Z'
            }
            fill={`url(#hair-${uid})`}
          />
        )}
        {a.hairStyle === 'bangs' && a.hairLength !== 'buzz' && (
          <path d="M68,90 Q70,56 100,54 Q130,56 132,90 Q120,80 112,86 Q104,76 96,86 Q86,78 78,88 Q72,84 68,90 Z" fill={hair} />
        )}
        {a.hairStyle === 'bun' && <circle cx="100" cy="44" r="15" fill={`url(#hair-${uid})`} />}

        {/* Acessórios */}
        {acc.has('earrings') && (
          <g fill="#e8d28a">
            <circle cx="65" cy="116" r="2.4" />
            <circle cx="135" cy="116" r="2.4" />
          </g>
        )}
        {acc.has('piercings') && <circle cx="131" cy="98" r="1.4" fill="#d1d5db" />}
        {(acc.has('glasses') || acc.has('sunglasses')) && (
          <g
            stroke={acc.has('sunglasses') ? '#0d0d0d' : '#1f2937'}
            strokeWidth="2"
            fill={acc.has('sunglasses') ? '#0d0d0d' : 'none'}
            fillOpacity={acc.has('sunglasses') ? 0.88 : 0}
          >
            <rect x="74" y="94" width="22" height="15" rx="6" />
            <rect x="104" y="94" width="22" height="15" rx="6" />
            <path d="M96,100 Q100,97 104,100" fill="none" />
          </g>
        )}
        {acc.has('cap') && (
          <g fill={palette}>
            <path d="M64,82 Q62,46 100,44 Q138,46 136,82 Q100,72 64,82 Z" />
            <path d="M60,82 Q100,70 142,82 Q144,90 132,88 Q100,80 68,88 Q58,90 60,82 Z" opacity="0.85" />
          </g>
        )}
        {acc.has('hat') && !acc.has('cap') && (
          <g fill="#2b2118">
            <ellipse cx="100" cy="66" rx="52" ry="9" />
            <path d="M74,64 Q74,32 100,32 Q126,32 126,64 Z" />
          </g>
        )}
        {acc.has('headphones') && (
          <g stroke="#1f2937" strokeWidth="5" fill="none">
            <path d="M64,104 Q60,40 100,40 Q140,40 136,104" />
            <rect x="56" y="96" width="12" height="20" rx="5" fill="#1f2937" />
            <rect x="132" y="96" width="12" height="20" rx="5" fill="#1f2937" />
          </g>
        )}
      </svg>
      {showLabel && (
        <span className="bg-bg/75 text-muted absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full px-2.5 py-1 text-[10px] font-medium whitespace-nowrap backdrop-blur">
          Prévia ilustrativa · não é imagem gerada
        </span>
      )}
    </div>
  );
}
