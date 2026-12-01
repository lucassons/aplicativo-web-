import type { Appearance, InfluencerInput } from './schemas';

/** Valores iniciais do Criador. Nada aqui representa um personagem real. */
export const DEFAULT_APPEARANCE: Appearance = {
  presentation: 'feminine',
  skinTone: 'golden-fair',
  faceShape: 'oval',
  eyeColor: 'brown',
  hairColor: 'dark-brown',
  hairLength: 'long',
  hairTexture: 'wavy',
  hairStyle: 'loose',
  facialFeatures: [],
  bodyType: 'athletic',
  clothingStyle: 'minimalist',
  clothingNotes: '',
  accessories: [],
  makeup: 'natural',
  photoStyle: 'lifestyle',
  colorPalette: 'neutral',
  visualNotes: '',
  freeDescription: '',
};

export function emptyInfluencerInput(): InfluencerInput {
  return {
    name: '',
    handle: '',
    bio: '',
    age: 25,
    niche: 'lifestyle',
    nicheDetails: '',
    personality: { traits: [], description: '' },
    appearance: { ...DEFAULT_APPEARANCE, facialFeatures: [], accessories: [] },
    identityNotes: '',
  };
}

/** Sugere um identificador a partir do nome artístico (ex.: "Luna Vega" → "luna.vega"). */
export function suggestHandle(name: string): string {
  const base = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .replace(/\.{2,}/g, '.')
    .slice(0, 30)
    .replace(/\.+$/g, '');
  return base.length >= 3 ? base : base ? `${base}.ai` : '';
}
