/**
 * Construção da ficha de identidade e do prompt visual.
 *
 * Este módulo é compartilhado: o frontend usa para mostrar a prévia do prompt
 * em tempo real e o backend usa a MESMA função para montar o prompt enviado ao
 * provedor de IA (o backend é sempre a versão autoritativa).
 */
import {
  ACCESSORIES,
  ASPECT_RATIOS,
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
  MAKEUP_STYLES,
  NICHES,
  PERSONALITY_TRAITS,
  PHOTO_STYLES,
  PRESENTATIONS,
  SHOT_TYPES,
  SKIN_TONES,
  type Option,
} from './options';
import type { Appearance, AspectRatio, Personality, ShotType } from './schemas';
import type { IdentitySheet } from './types';

export interface IdentitySource {
  name: string;
  age: number;
  niche: string;
  nicheDetails?: string;
  appearance: Appearance;
  personality: Personality;
  identityNotes?: string;
}

const p = (options: readonly Option[], id: string | undefined): string =>
  options.find((o) => o.id === id)?.prompt ?? '';

const many = (options: readonly Option[], ids: readonly string[] | undefined): string[] =>
  (ids ?? []).map((id) => p(options, id)).filter(Boolean);

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

function sentence(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function describeHair(a: Appearance): string {
  const length = p(HAIR_LENGTHS, a.hairLength);
  const texture = a.hairLength === 'buzz' ? '' : p(HAIR_TEXTURES, a.hairTexture);
  const color = p(HAIR_COLORS, a.hairColor);
  const style = a.hairLength === 'buzz' ? '' : p(HAIR_STYLES, a.hairStyle);
  return [length, texture, color, 'hair', style].filter(Boolean).join(' ');
}

/** Gera a ficha de identidade persistente do personagem. */
export function buildIdentitySheet(source: IdentitySource, referenceImageIds: string[] = []): IdentitySheet {
  const a = source.appearance;
  const features = many(FACIAL_FEATURES, a.facialFeatures);
  const accessories = many(ACCESSORIES, a.accessories);

  const face = sentence(
    [p(FACE_SHAPES, a.faceShape), features.length ? `with ${joinList(features)}` : ''].filter(Boolean).join(' '),
  );
  const appearance = sentence(
    `${source.age}-year-old adult ${p(PRESENTATIONS, a.presentation)} with ${p(SKIN_TONES, a.skinTone)} skin and a ${p(
      BODY_TYPES,
      a.bodyType,
    )} build`,
  );
  const hair = sentence(describeHair(a));
  const eyes = sentence(`${p(EYE_COLORS, a.eyeColor)} eyes`);
  const style = sentence(
    [
      `Signature style: ${p(CLOTHING_STYLES, a.clothingStyle)}`,
      a.clothingNotes ? `(${a.clothingNotes.trim()})` : '',
      accessories.length ? `; accessories: ${joinList(accessories)}` : '',
      `; ${p(MAKEUP_STYLES, a.makeup)}`,
    ]
      .filter(Boolean)
      .join(''),
  );
  const photography = sentence(
    [p(PHOTO_STYLES, a.photoStyle), p(COLOR_PALETTES, a.colorPalette), a.visualNotes.trim()].filter(Boolean).join(', '),
  );
  const identity = [sentence(source.identityNotes ?? ''), sentence(a.freeDescription)].filter(Boolean).join(' ');

  return { face, appearance, hair, eyes, style, photography, identity, referenceImageIds };
}

export interface ImagePromptOptions {
  scene?: string;
  shot?: ShotType;
  aspectRatio?: AspectRatio;
  referenceCount?: number;
}

/**
 * Monta o prompt final enviado ao provedor de imagens.
 * O texto é em inglês (melhor aderência dos modelos); descrições livres do
 * usuário são incluídas como foram escritas.
 */
export function buildImagePrompt(source: IdentitySource, options: ImagePromptOptions = {}): string {
  const sheet = buildIdentitySheet(source);
  const traits = many(PERSONALITY_TRAITS, source.personality.traits);
  const niche = p(NICHES, source.niche);
  const shot = p(SHOT_TYPES, options.shot ?? 'portrait');
  const ratio = p(ASPECT_RATIOS, options.aspectRatio ?? '4:5');
  const scene = options.scene?.trim();
  const refs = options.referenceCount ?? 0;

  const lines: string[] = [
    `Photorealistic photograph of "${source.name}", an original fictional ${niche} content creator (virtual influencer).`,
    '',
    'CHARACTER IDENTITY (keep these traits exactly consistent):',
    `- ${sheet.appearance}`,
    `- Face: ${sheet.face}`,
    `- Eyes: ${sheet.eyes}`,
    `- Hair: ${sheet.hair}`,
    `- ${sheet.style}`,
  ];
  if (sheet.identity) lines.push(`- Identity notes: ${sheet.identity}`);
  if (traits.length) lines.push(`- Personality shown through expression and body language: ${joinList(traits)}.`);
  if (source.personality.description.trim()) lines.push(`- Attitude: ${sentence(source.personality.description)}`);

  lines.push('', 'SCENE:', `- Framing: ${shot}.`);
  lines.push(
    scene
      ? `- ${sentence(scene)}`
      : `- Clean, well-lit setting that fits a ${niche} creator; the person is the clear focus.`,
  );

  lines.push('', 'PHOTOGRAPHY:', `- ${sheet.photography}`, `- Composition for a ${ratio} frame.`);

  if (refs > 0) {
    lines.push(
      '',
      'REFERENCE IMAGES:',
      `- The ${refs === 1 ? 'attached image shows' : `${refs} attached images show`} this same character. Preserve the same face, facial proportions, skin tone, eye color and hairstyle; only change pose, outfit details, scene and lighting as described.`,
    );
  }

  lines.push(
    '',
    'RULES:',
    `- Exactly one person, clearly an adult (${source.age} years old).`,
    '- Original fictional character: must not resemble any real person or celebrity.',
    '- Tasteful, brand-safe image suitable for mainstream social media.',
    '- No text, captions, watermarks or logos in the image.',
  );

  return lines.join('\n');
}
