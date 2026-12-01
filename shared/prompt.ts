/**
 * Ficha de identidade + construtor de prompt visual.
 *
 * Usado no backend (geração real) e no frontend (prévia do prompt). Mantém a
 * mesma lógica nos dois lados para que o usuário veja exatamente o prompt que
 * será enviado ao provedor.
 */
import {
  ACCESSORIES,
  BODY_TYPES,
  CLOTHING_STYLES,
  COLOR_PALETTES,
  EYE_COLORS,
  FACE_SHAPES,
  FACIAL_FEATURES,
  HAIR_COLORS,
  HAIR_LENGTHS,
  HAIR_STYLES,
  HAIR_TEXTURES,
  HEIGHTS,
  LIGHTING,
  MAKEUP_STYLES,
  NICHES,
  PERSONALITY_TRAITS,
  PHOTO_STYLES,
  PRESENTATIONS,
  SKIN_TONES,
  labelOf,
  promptOf,
  type AspectRatio,
} from './options';
import type { Appearance } from './schemas';

export interface CharacterIdentityInput {
  stageName: string;
  age: number;
  niche: string;
  nicheDetail: string;
  personalityTraits: readonly string[];
  personalityNotes: string;
  appearance: Appearance;
  freeDescription: string;
  identityNotes: string;
}

/** Ficha de identidade legível (pt-BR) exibida no perfil do personagem. */
export interface IdentitySheet {
  facialFeatures: string;
  generalAppearance: string;
  hair: string;
  eyes: string;
  visualStyle: string;
  photography: string;
  identityDescription: string;
  referenceImages: number;
}

const join = (parts: Array<string | undefined | null | false>, sep = ', ') =>
  parts.filter((p): p is string => typeof p === 'string' && p.trim().length > 0).join(sep);

const labels = (list: Parameters<typeof labelOf>[0], values: readonly string[]) =>
  values.map((v) => labelOf(list, v, v));

export function buildIdentitySheet(c: CharacterIdentityInput, referenceImages = 0): IdentitySheet {
  const a = c.appearance;
  return {
    facialFeatures: join([
      `Rosto ${labelOf(FACE_SHAPES, a.faceShape).toLowerCase()}`,
      `pele ${labelOf(SKIN_TONES, a.skinTone).toLowerCase()}`,
      ...labels(FACIAL_FEATURES, a.facialFeatures).map((l) => l.toLowerCase()),
    ]),
    generalAppearance: join([
      `${labelOf(PRESENTATIONS, a.presentation)}, ${c.age} anos (adulto fictício)`,
      labelOf(BODY_TYPES, a.bodyType).toLowerCase(),
      labelOf(HEIGHTS, a.height).toLowerCase(),
    ]),
    hair: join([
      labelOf(HAIR_COLORS, a.hairColor),
      labelOf(HAIR_TEXTURES, a.hairTexture).toLowerCase(),
      labelOf(HAIR_LENGTHS, a.hairLength).toLowerCase(),
      labelOf(HAIR_STYLES, a.hairStyle).toLowerCase(),
    ]),
    eyes: labelOf(EYE_COLORS, a.eyeColor),
    visualStyle: join([
      `Roupas: ${labelOf(CLOTHING_STYLES, a.clothingStyle)}${a.clothingNotes ? ` (${a.clothingNotes})` : ''}`,
      a.accessories.length ? `acessórios: ${labels(ACCESSORIES, a.accessories).join(', ').toLowerCase()}` : undefined,
      `maquiagem: ${labelOf(MAKEUP_STYLES, a.makeup).toLowerCase()}`,
    ]),
    photography: join([
      labelOf(PHOTO_STYLES, a.photoStyle),
      labelOf(LIGHTING, a.lighting).toLowerCase(),
      `paleta ${labelOf(COLOR_PALETTES, a.colorPalette).toLowerCase()}`,
      a.visualNotes || undefined,
    ]),
    identityDescription: join([c.freeDescription, c.identityNotes], '\n'),
    referenceImages,
  };
}

/** Descrição em inglês da identidade visual fixa (reutilizada em toda geração). */
export function buildIdentityPrompt(c: CharacterIdentityInput): string {
  const a = c.appearance;
  const presentation = promptOf(PRESENTATIONS, a.presentation) ?? 'adult person';
  const features = a.facialFeatures.map((f) => promptOf(FACIAL_FEATURES, f)).filter(Boolean) as string[];
  const accessories = a.accessories.map((x) => promptOf(ACCESSORIES, x)).filter(Boolean) as string[];
  const traits = c.personalityTraits.map((t) => promptOf(PERSONALITY_TRAITS, t)).filter(Boolean) as string[];
  const niche = promptOf(NICHES, c.niche);

  const lines = [
    `Subject: a ${c.age}-year-old ${presentation}, ${promptOf(HEIGHTS, a.height)}, ${promptOf(BODY_TYPES, a.bodyType)}.`,
    `Face: ${join([promptOf(FACE_SHAPES, a.faceShape), promptOf(SKIN_TONES, a.skinTone), promptOf(EYE_COLORS, a.eyeColor), ...features])}.`,
    `Hair: ${promptOf(HAIR_LENGTHS, a.hairLength)} ${promptOf(HAIR_TEXTURES, a.hairTexture)} ${promptOf(HAIR_COLORS, a.hairColor)}, ${promptOf(HAIR_STYLES, a.hairStyle)}.`,
    `Makeup: ${promptOf(MAKEUP_STYLES, a.makeup)}.`,
    `Outfit: ${join([promptOf(CLOTHING_STYLES, a.clothingStyle), a.clothingNotes])}${accessories.length ? `; accessories: ${accessories.join(', ')}` : ''}.`,
    traits.length || c.personalityNotes
      ? `Expression and attitude: ${join([traits.join(', '), c.personalityNotes])}.`
      : undefined,
    niche ? `Content niche: ${join([niche, c.nicheDetail])}.` : undefined,
    c.freeDescription ? `Identity details (keep consistent): ${c.freeDescription}` : undefined,
    c.identityNotes ? `Identity notes: ${c.identityNotes}` : undefined,
  ];
  return join(lines, '\n');
}

const ORIENTATION: Record<AspectRatio, string> = {
  '1:1': 'square 1:1 framing',
  '3:4': 'vertical 3:4 portrait framing',
  '4:5': 'vertical 4:5 social feed framing',
  '9:16': 'vertical 9:16 full-screen story framing',
  '16:9': 'horizontal 16:9 landscape framing',
};

export interface ImagePromptInput {
  character: CharacterIdentityInput;
  scene?: string;
  aspectRatio: AspectRatio;
  referenceCount?: number;
}

/** Prompt final enviado ao provedor de imagem. */
export function buildImagePrompt({ character, scene, aspectRatio, referenceCount = 0 }: ImagePromptInput): string {
  const a = character.appearance;
  const sceneText = scene?.trim()
    ? scene.trim()
    : `A signature profile photo that introduces ${character.stageName} to their audience.`;

  const parts = [
    `Photorealistic image of "${character.stageName}", a fictional adult virtual influencer.`,
    buildIdentityPrompt(character),
    `Scene: ${sceneText}`,
    `Photography: ${join([promptOf(PHOTO_STYLES, a.photoStyle), promptOf(LIGHTING, a.lighting), promptOf(COLOR_PALETTES, a.colorPalette), a.visualNotes])}; ${ORIENTATION[aspectRatio]}.`,
    referenceCount > 0
      ? `Reference images: ${referenceCount} attached image(s) show this same character. Keep the same face, facial proportions, skin tone, eye color and hairstyle as the references.`
      : undefined,
    `Rules: the character is a fictional adult aged ${character.age} (18+); never depict a minor. Do not resemble any real person or celebrity. No text, captions, watermarks or logos. Natural anatomy and realistic hands.`,
  ];
  return join(parts, '\n');
}
