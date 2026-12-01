import { useId } from 'react';
import {
  CLOTHING_STYLES,
  COLOR_PALETTES,
  EYE_COLORS,
  HAIR_COLORS,
  MAKEUP_STYLES,
  SKIN_TONES,
  findOption,
} from '../../../shared/options';
import type { Appearance } from '../../../shared/schemas';

/**
 * Prévia ESQUEMÁTICA do personagem (ilustração vetorial gerada no navegador).
 * Não é uma imagem de IA — serve para visualizar as escolhas antes de gerar.
 */

function shade(hex: string, factor: number): string {
  const n = Number.parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * factor)));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

const HEAD: Record<Appearance['faceShape'], { w: number; h: number }> = {
  oval: { w: 44, h: 56 },
  round: { w: 50, h: 52 },
  square: { w: 47, h: 54 },
  heart: { w: 48, h: 56 },
  diamond: { w: 45, h: 58 },
  long: { w: 41, h: 61 },
};

const SHOULDERS: Record<Appearance['bodyType'], number> = {
  slim: 68,
  athletic: 82,
  average: 78,
  curvy: 82,
  muscular: 96,
  'plus-size': 98,
};

const HAIR_BOTTOM: Record<Appearance['hairLength'], number | null> = {
  shaved: null,
  short: null,
  medium: 206,
  long: 256,
  'very-long': 298,
};

export function CharacterPreview({ appearance: a, name, className = '' }: { appearance: Appearance; name?: string; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const skin = findOption(SKIN_TONES, a.skinTone)?.color ?? '#CF9C74';
  const skinShadow = shade(skin, 0.86);
  const hair = findOption(HAIR_COLORS, a.hairColor)?.color ?? '#3A2519';
  const hairDark = shade(hair, 0.72);
  const eye = findOption(EYE_COLORS, a.eyeColor)?.color ?? '#3B2416';
  const cloth = findOption(CLOTHING_STYLES, a.clothingStyle)?.color ?? '#4B6584';
  const palette = findOption(COLOR_PALETTES, a.colorPalette)?.color ?? '#6B7280';
  const lip = findOption(MAKEUP_STYLES, a.makeup)?.color ?? '#C77C74';

  const cx = 120;
  const cy = 128;
  const { w, h } = HEAD[a.faceShape];
  const top = cy - h;
  const chin = cy + h;
  const sw = SHOULDERS[a.bodyType];
  const has = (f: string) => a.facialFeatures.includes(f as never);
  const acc = (x: string) => a.accessories.includes(x as never);
  const curly = a.hairTexture === 'curly' || a.hairTexture === 'coily';
  const bottom = HAIR_BOTTOM[a.hairLength];
  const style = a.hairStyle;
  const showBackHair = bottom !== null && !['bun', 'ponytail', 'slicked', 'undercut'].includes(style);
  const spread = curly ? 16 : a.hairTexture === 'wavy' ? 8 : 2;

  // Formato do rosto
  let headPath: string;
  if (a.faceShape === 'square') {
    headPath = `M${cx - w},${cy - h + 20} Q${cx - w},${top} ${cx - w + 22},${top} L${cx + w - 22},${top} Q${cx + w},${top} ${cx + w},${cy - h + 20} L${cx + w},${cy + 20} Q${cx + w - 4},${chin} ${cx},${chin} Q${cx - w + 4},${chin} ${cx - w},${cy + 20} Z`;
  } else if (a.faceShape === 'heart') {
    headPath = `M${cx - w},${cy - 14} Q${cx - w},${top} ${cx},${top} Q${cx + w},${top} ${cx + w},${cy - 14} Q${cx + w - 4},${cy + 28} ${cx},${chin} Q${cx - w + 4},${cy + 28} ${cx - w},${cy - 14} Z`;
  } else if (a.faceShape === 'diamond') {
    headPath = `M${cx - w + 6},${cy - 24} Q${cx - 18},${top} ${cx},${top} Q${cx + 18},${top} ${cx + w - 6},${cy - 24} Q${cx + w + 4},${cy} ${cx + w - 6},${cy + 20} Q${cx + 16},${chin} ${cx},${chin} Q${cx - 16},${chin} ${cx - w + 6},${cy + 20} Q${cx - w - 4},${cy} ${cx - w + 6},${cy - 24} Z`;
  } else {
    headPath = `M${cx},${top} C${cx + w * 1.1},${top} ${cx + w},${cy + h * 0.55} ${cx},${chin} C${cx - w},${cy + h * 0.55} ${cx - w * 1.1},${top} ${cx},${top} Z`;
  }

  // Franja / linha do cabelo
  const fringeY = style === 'bangs' ? top + 40 : style === 'slicked' ? top + 6 : top + 18;
  const capPath = `M${cx - w - 3},${cy - 4} Q${cx - w - 6},${top - 12} ${cx},${top - 12} Q${cx + w + 6},${top - 12} ${cx + w + 3},${cy - 4} Q${cx + w * 0.55},${fringeY - 2} ${cx},${fringeY} Q${cx - w * 0.55},${fringeY - 2} ${cx - w - 3},${cy - 4} Z`;

  const curls = curly
    ? Array.from({ length: 9 }, (_, i) => {
        const t = (i / 8) * Math.PI;
        return { x: cx - Math.cos(t) * (w + 6), y: cy - 6 - Math.sin(t) * (h + 8), r: a.hairTexture === 'coily' ? 9 : 7 };
      })
    : [];

  const strands = style === 'braids' || style === 'box-braids' || style === 'locs';

  return (
    <svg viewBox="0 0 240 300" className={`character-preview ${className}`} role="img" aria-label={`Prévia esquemática${name ? ` de ${name}` : ''}`}>
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={palette} stopOpacity="0.55" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0.35" />
        </linearGradient>
        <radialGradient id={`glow-${uid}`} cx="0.5" cy="0.35" r="0.6">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`cloth-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(cloth, 1.25)} />
          <stop offset="1" stopColor={shade(cloth, 0.8)} />
        </linearGradient>
      </defs>

      <rect width="240" height="300" fill="var(--surface-2)" />
      <rect width="240" height="300" fill={`url(#bg-${uid})`} />
      <rect width="240" height="300" fill={`url(#glow-${uid})`} />

      {/* Cabelo de trás */}
      {style === 'afro' && <circle cx={cx} cy={cy - 22} r={w + 32} fill={hair} />}
      {style === 'afro' && <circle cx={cx} cy={cy - 22} r={w + 32} fill="none" stroke={hairDark} strokeWidth="3" strokeDasharray="2 7" opacity="0.6" />}
      {showBackHair && style !== 'afro' && (
        <path
          d={`M${cx - w - 10},${cy - 8} Q${cx - w - 16},${top - 18} ${cx},${top - 18} Q${cx + w + 16},${top - 18} ${cx + w + 10},${cy - 8} L${cx + w + 12 + spread},${bottom! - 8} Q${cx},${bottom! + 10} ${cx - w - 12 - spread},${bottom! - 8} Z`}
          fill={hair}
        />
      )}
      {strands &&
        showBackHair &&
        [-1, 1].flatMap((side) =>
          [0, 1, 2].map((i) => (
            <line
              key={`${side}-${i}`}
              x1={cx + side * (w + 2 + i * 6)}
              y1={cy - 10}
              x2={cx + side * (w + 6 + i * 7)}
              y2={(bottom ?? 220) - 10}
              stroke={hairDark}
              strokeWidth={style === 'locs' ? 5 : 3}
              strokeLinecap="round"
              strokeDasharray={style === 'locs' ? undefined : '5 4'}
              opacity="0.8"
            />
          )),
        )}
      {curly &&
        showBackHair &&
        style !== 'afro' &&
        [-1, 1].flatMap((side) =>
          Array.from({ length: Math.max(2, Math.round(((bottom ?? 200) - cy) / 22)) }, (_, i) => (
            <circle
              key={`curl-${side}-${i}`}
              cx={cx + side * (w + 8 + spread * 0.6)}
              cy={cy + 4 + i * 22}
              r={a.hairTexture === 'coily' ? 11 : 9}
              fill={hair}
              stroke={hairDark}
              strokeWidth="1.4"
            />
          )),
        )}
      {style === 'ponytail' && (
        <path d={`M${cx + w - 8},${cy - 34} Q${cx + w + 34},${cy + 10} ${cx + w + 14},${cy + 92} Q${cx + w + 4},${cy + 40} ${cx + w - 14},${cy - 10} Z`} fill={hair} />
      )}

      {/* Tronco e roupa */}
      <path
        d={`M${cx - sw},300 C${cx - sw},258 ${cx - sw * 0.72},240 ${cx - 26},234 L${cx + 26},234 C${cx + sw * 0.72},240 ${cx + sw},258 ${cx + sw},300 Z`}
        fill={`url(#cloth-${uid})`}
      />
      <rect x={cx - 14} y={chin - 18} width="28" height={250 - chin + 18} rx="10" fill={skinShadow} />
      <path d={`M${cx - 26},234 L${cx},${a.clothingStyle === 'elegant' || a.clothingStyle === 'luxury' ? 268 : 252} L${cx + 26},234 Z`} fill={skinShadow} />
      {a.clothingStyle === 'business' && (
        <path d={`M${cx - 26},234 L${cx - 6},300 M${cx + 26},234 L${cx + 6},300`} stroke={shade(cloth, 0.6)} strokeWidth="3" fill="none" />
      )}
      {acc('necklace') && <path d={`M${cx - 24},236 Q${cx},262 ${cx + 24},236`} stroke="#E7C873" strokeWidth="2" fill="none" />}
      {acc('tattoos') && (
        <path d={`M${cx + sw * 0.55},262 q8,-10 16,0 q-8,10 -16,0 M${cx + sw * 0.55 + 8},252 v20`} stroke={shade(skin, 0.45)} strokeWidth="1.6" fill="none" opacity="0.8" />
      )}

      {/* Orelhas e brincos */}
      <ellipse cx={cx - w - 2} cy={cy + 6} rx="7" ry="11" fill={skinShadow} />
      <ellipse cx={cx + w + 2} cy={cy + 6} rx="7" ry="11" fill={skinShadow} />
      {acc('earrings') && (
        <>
          <circle cx={cx - w - 3} cy={cy + 22} r="4" fill="none" stroke="#E7C873" strokeWidth="2" />
          <circle cx={cx + w + 3} cy={cy + 22} r="4" fill="none" stroke="#E7C873" strokeWidth="2" />
        </>
      )}

      {/* Rosto */}
      <path d={headPath} fill={skin} />
      <path d={headPath} fill="none" stroke={skinShadow} strokeWidth="1.2" opacity="0.6" />

      {/* Barba */}
      {(has('beard') || has('stubble')) && (
        <path
          d={`M${cx - w + 4},${cy + 6} Q${cx - w + 8},${chin + (has('beard') ? 10 : 2)} ${cx},${chin + (has('beard') ? 12 : 2)} Q${cx + w - 8},${chin + (has('beard') ? 10 : 2)} ${cx + w - 4},${cy + 6} Q${cx + 20},${cy + 26} ${cx},${cy + 24} Q${cx - 20},${cy + 26} ${cx - w + 4},${cy + 6} Z`}
          fill={hair}
          opacity={has('beard') ? 0.95 : 0.32}
        />
      )}

      {/* Maquiagem: sombra e blush */}
      {(a.makeup === 'smoky' || a.makeup === 'glam' || a.makeup === 'editorial') && (
        <>
          <ellipse cx={cx - 18} cy={cy - 7} rx="12" ry="6" fill={shade(lip, 0.6)} opacity="0.45" />
          <ellipse cx={cx + 18} cy={cy - 7} rx="12" ry="6" fill={shade(lip, 0.6)} opacity="0.45" />
        </>
      )}
      {(a.makeup === 'soft-glam' || a.makeup === 'glam') && (
        <>
          <ellipse cx={cx - 27} cy={cy + 16} rx="9" ry="5" fill="#F08A9A" opacity="0.28" />
          <ellipse cx={cx + 27} cy={cy + 16} rx="9" ry="5" fill="#F08A9A" opacity="0.28" />
        </>
      )}

      {/* Olhos */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <ellipse cx={cx + s * 18} cy={cy - 2} rx="9" ry="5.6" fill="#F7F4F0" />
          <circle cx={cx + s * 18} cy={cy - 2} r="4.4" fill={eye} />
          <circle cx={cx + s * 18} cy={cy - 2} r="1.9" fill="#0b0b0b" />
          <circle cx={cx + s * 18 + 1.6} cy={cy - 3.6} r="1.1" fill="#fff" />
          <path
            d={`M${cx + s * 8},${cy - 16} Q${cx + s * 18},${cy - (has('thick-brows') ? 22 : 20)} ${cx + s * 28},${cy - 15}`}
            stroke={hairDark}
            strokeWidth={has('thick-brows') ? 4 : 2.4}
            strokeLinecap="round"
            fill="none"
          />
        </g>
      ))}

      {/* Nariz, boca, detalhes */}
      <path
        d={`M${cx},${cy + 4} L${cx - (has('wide-nose') ? 6 : 4)},${cy + 19} Q${cx},${cy + 22} ${cx + (has('wide-nose') ? 5 : 3)},${cy + 19}`}
        stroke={shade(skin, 0.72)}
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
      {has('mustache') && <path d={`M${cx - 15},${cy + 28} Q${cx},${cy + 21} ${cx + 15},${cy + 28} Q${cx},${cy + 25} ${cx - 15},${cy + 28} Z`} fill={hair} />}
      <path
        d={`M${cx - 12},${cy + 33} Q${cx},${cy + (has('full-lips') ? 43 : 40)} ${cx + 12},${cy + 33} Q${cx},${cy + 30} ${cx - 12},${cy + 33} Z`}
        fill={a.makeup === 'none' ? shade(skin, 0.78) : lip}
      />
      {has('dimples') && (
        <>
          <circle cx={cx - 19} cy={cy + 35} r="1.3" fill={shade(skin, 0.7)} />
          <circle cx={cx + 19} cy={cy + 35} r="1.3" fill={shade(skin, 0.7)} />
        </>
      )}
      {has('freckles') &&
        [
          [-14, 10],
          [-9, 14],
          [-19, 15],
          [10, 11],
          [15, 15],
          [20, 11],
          [-4, 12],
          [5, 13],
        ].map(([x, y], i) => <circle key={i} cx={cx + x!} cy={cy + y!} r="1" fill={shade(skin, 0.6)} opacity="0.8" />)}
      {has('beauty-mark') && <circle cx={cx + 25} cy={cy + 26} r="1.6" fill="#2a1a12" />}
      {acc('piercing') && <circle cx={cx + 5} cy={cy + 18} r="1.6" fill="#E7C873" />}

      {/* Cabelo da frente */}
      {style === 'bun' && <circle cx={cx} cy={top - 16} r="21" fill={hair} />}
      {a.hairLength !== 'shaved' && style !== 'afro' && (
        <path d={capPath} fill={hair} opacity={style === 'undercut' ? 1 : 1} />
      )}
      {a.hairLength === 'shaved' && <path d={capPath} fill={hair} opacity="0.35" />}
      {style === 'undercut' && (
        <>
          <path d={`M${cx - w - 3},${cy - 4} Q${cx - w - 4},${top + 10} ${cx - w + 12},${top}`} stroke={hair} strokeWidth="10" opacity="0.3" fill="none" />
          <path d={`M${cx + w + 3},${cy - 4} Q${cx + w + 4},${top + 10} ${cx + w - 12},${top}`} stroke={hair} strokeWidth="10" opacity="0.3" fill="none" />
        </>
      )}
      {style === 'afro' && <path d={capPath} fill={hair} />}
      {curls.map((c, i) => (
        <circle key={i} cx={c.x} cy={c.y} r={c.r} fill={hair} stroke={hairDark} strokeWidth="1.4" />
      ))}
      {a.hairTexture === 'wavy' && a.hairLength !== 'shaved' && (
        <path d={`M${cx - w + 4},${top + 6} q10,-8 20,0 t20,0 t20,0 t20,0`} stroke={hairDark} strokeWidth="1.6" fill="none" opacity="0.6" />
      )}

      {/* Acessórios de cabeça */}
      {(acc('glasses') || acc('sunglasses')) && (
        <g stroke="#15171c" strokeWidth="2.2" fill={acc('sunglasses') ? '#121418' : 'rgba(255,255,255,0.08)'}>
          <rect x={cx - 31} y={cy - 11} width="25" height="17" rx="6" />
          <rect x={cx + 6} y={cy - 11} width="25" height="17" rx="6" />
          <path d={`M${cx - 6},${cy - 4} Q${cx},${cy - 8} ${cx + 6},${cy - 4}`} fill="none" />
        </g>
      )}
      {acc('cap') && (
        <g>
          <path d={`M${cx - w - 6},${top + 20} Q${cx - w - 4},${top - 22} ${cx},${top - 22} Q${cx + w + 4},${top - 22} ${cx + w + 6},${top + 20} Z`} fill={shade(cloth, 1.4)} />
          <path d={`M${cx - w - 6},${top + 20} Q${cx + 10},${top + 12} ${cx + w + 34},${top + 24} Q${cx + 10},${top + 30} ${cx - w - 6},${top + 20} Z`} fill={shade(cloth, 1.1)} />
        </g>
      )}
      {acc('hat') && !acc('cap') && (
        <g fill={shade(cloth, 0.9)}>
          <ellipse cx={cx} cy={top + 6} rx={w + 34} ry="10" />
          <path d={`M${cx - w + 4},${top + 6} Q${cx - w + 6},${top - 36} ${cx},${top - 36} Q${cx + w - 6},${top - 36} ${cx + w - 4},${top + 6} Z`} />
        </g>
      )}
      {acc('headphones') && (
        <g>
          <path d={`M${cx - w - 6},${cy} Q${cx - w - 8},${top - 26} ${cx},${top - 26} Q${cx + w + 8},${top - 26} ${cx + w + 6},${cy}`} stroke="#1b1e25" strokeWidth="6" fill="none" />
          <rect x={cx - w - 14} y={cy - 8} width="14" height="26" rx="6" fill="#1b1e25" />
          <rect x={cx + w} y={cy - 8} width="14" height="26" rx="6" fill="#1b1e25" />
        </g>
      )}
    </svg>
  );
}
