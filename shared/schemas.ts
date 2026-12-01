import { z } from 'zod';
import {
  ACCENTS,
  ACCESSORIES,
  ASPECT_RATIOS,
  BODY_TYPES,
  CAMPAIGN_STATUSES,
  CLOTHING_STYLES,
  COLOR_PALETTES,
  CONTENT_CATEGORIES,
  CONTENT_STATUSES,
  EYE_COLORS,
  FACE_SHAPES,
  FACIAL_FEATURES,
  HAIR_COLORS,
  HAIR_LENGTHS,
  HAIR_STYLES,
  HAIR_TEXTURES,
  HEIGHTS,
  IMAGE_PROVIDERS,
  INFLUENCER_STATUSES,
  LIGHTING,
  MAKEUP_STYLES,
  NICHES,
  PERSONALITY_TRAITS,
  PHOTO_STYLES,
  PRESENTATIONS,
  SKIN_TONES,
  THEMES,
  valuesOf,
} from './options';
import { MAX_CHARACTER_AGE, MIN_CHARACTER_AGE } from './safety';

/** Texto livre opcional, sempre normalizado para string (vazia quando ausente). */
const text = (max: number) => z.string().trim().max(max, `Máximo de ${max} caracteres.`).default('');

const id = z.uuid('Identificador inválido.');
const nullableId = id.nullable().default(null);

export const HANDLE_REGEX = /^[a-z0-9](?:[a-z0-9._]{1,28})[a-z0-9]$/;

/* Personagem ---------------------------------------------------------------- */

export const appearanceSchema = z.object({
  presentation: z.enum(valuesOf(PRESENTATIONS)),
  skinTone: z.enum(valuesOf(SKIN_TONES)),
  faceShape: z.enum(valuesOf(FACE_SHAPES)),
  eyeColor: z.enum(valuesOf(EYE_COLORS)),
  hairColor: z.enum(valuesOf(HAIR_COLORS)),
  hairTexture: z.enum(valuesOf(HAIR_TEXTURES)),
  hairLength: z.enum(valuesOf(HAIR_LENGTHS)),
  hairStyle: z.enum(valuesOf(HAIR_STYLES)),
  facialFeatures: z.array(z.enum(valuesOf(FACIAL_FEATURES))).max(12).default([]),
  bodyType: z.enum(valuesOf(BODY_TYPES)),
  height: z.enum(valuesOf(HEIGHTS)),
  clothingStyle: z.enum(valuesOf(CLOTHING_STYLES)),
  clothingNotes: text(300),
  accessories: z.array(z.enum(valuesOf(ACCESSORIES))).max(11).default([]),
  makeup: z.enum(valuesOf(MAKEUP_STYLES)),
  photoStyle: z.enum(valuesOf(PHOTO_STYLES)),
  lighting: z.enum(valuesOf(LIGHTING)),
  colorPalette: z.enum(valuesOf(COLOR_PALETTES)),
  visualNotes: text(500),
});
export type Appearance = z.infer<typeof appearanceSchema>;

export const DEFAULT_APPEARANCE: Appearance = {
  presentation: 'feminine',
  skinTone: 'medium',
  faceShape: 'oval',
  eyeColor: 'dark-brown',
  hairColor: 'dark-brown',
  hairTexture: 'wavy',
  hairLength: 'long',
  hairStyle: 'loose',
  facialFeatures: [],
  bodyType: 'athletic',
  height: 'average',
  clothingStyle: 'casual',
  clothingNotes: '',
  accessories: [],
  makeup: 'natural',
  photoStyle: 'lifestyle',
  lighting: 'soft-natural',
  colorPalette: 'neutral',
  visualNotes: '',
};

export const influencerInputSchema = z.object({
  stageName: z.string().trim().min(2, 'Informe um nome artístico (mín. 2 caracteres).').max(60),
  handle: z
    .string()
    .trim()
    .toLowerCase()
    .regex(HANDLE_REGEX, 'Use de 3 a 30 caracteres: letras minúsculas, números, ponto ou sublinhado.'),
  bio: text(1000),
  age: z.coerce
    .number({ message: 'Idade inválida.' })
    .int('A idade deve ser um número inteiro.')
    .min(MIN_CHARACTER_AGE, `A idade fictícia deve ser de ${MIN_CHARACTER_AGE} anos ou mais.`)
    .max(MAX_CHARACTER_AGE, `Idade máxima: ${MAX_CHARACTER_AGE}.`),
  niche: z.enum(valuesOf(NICHES)),
  nicheDetail: text(80),
  personalityTraits: z.array(z.enum(valuesOf(PERSONALITY_TRAITS))).max(6, 'Escolha até 6 traços.').default([]),
  personalityNotes: text(600),
  appearance: appearanceSchema,
  freeDescription: text(2000),
  identityNotes: text(1500),
});
export type InfluencerInput = z.infer<typeof influencerInputSchema>;
export type InfluencerInputRaw = z.input<typeof influencerInputSchema>;

export const influencerUpdateSchema = influencerInputSchema.partial().extend({
  status: z.enum(INFLUENCER_STATUSES).optional(),
  mainImageId: id.nullable().optional(),
});
export type InfluencerUpdate = z.infer<typeof influencerUpdateSchema>;

/* Conteúdo ------------------------------------------------------------------ */

export const contentInputSchema = z.object({
  title: z.string().trim().min(2, 'Informe um título.').max(120),
  influencerId: nullableId,
  campaignId: nullableId,
  description: text(2000),
  prompt: text(3000),
  mediaId: nullableId,
  category: z.enum(valuesOf(CONTENT_CATEGORIES)).default('feed'),
  status: z.enum(CONTENT_STATUSES).default('draft'),
});
export type ContentInput = z.infer<typeof contentInputSchema>;
export const contentUpdateSchema = contentInputSchema.partial();

/* Campanhas de afiliados ---------------------------------------------------- */

const affiliateUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((v) => {
    if (v === '') return true;
    try {
      const u = new URL(v);
      return u.protocol === 'https:' || u.protocol === 'http:';
    } catch {
      return false;
    }
  }, 'Informe um link válido começando com https://')
  .default('');

export const campaignInputSchema = z.object({
  productName: z.string().trim().min(2, 'Informe o nome do produto.').max(120),
  brand: text(120),
  category: text(60),
  network: text(60),
  affiliateUrl,
  influencerId: nullableId,
  description: text(2000),
  status: z.enum(CAMPAIGN_STATUSES).default('planned'),
});
export type CampaignInput = z.infer<typeof campaignInputSchema>;
export const campaignUpdateSchema = campaignInputSchema.partial();

/* Mídia / galeria ----------------------------------------------------------- */

export const mediaUpdateSchema = z
  .object({
    influencerId: id.nullable().optional(),
    campaignId: id.nullable().optional(),
    caption: z.string().trim().max(300).optional(),
    isReference: z.boolean().optional(),
    referenceAuthorized: z.boolean().optional(),
  })
  .refine((v) => v.isReference !== true || v.referenceAuthorized === true, {
    message: 'Confirme que você tem autorização para usar esta imagem como referência.',
    path: ['referenceAuthorized'],
  });
export type MediaUpdate = z.infer<typeof mediaUpdateSchema>;

/* Geração de imagem --------------------------------------------------------- */

export const generationRequestSchema = z.object({
  influencerId: id,
  scene: text(1500),
  aspectRatio: z.enum(valuesOf(ASPECT_RATIOS)).default('3:4'),
  useReferences: z.boolean().default(true),
  setAsMain: z.boolean().default(false),
  campaignId: nullableId,
  contentId: nullableId,
});
export type GenerationRequest = z.infer<typeof generationRequestSchema>;
export type GenerationRequestRaw = z.input<typeof generationRequestSchema>;

/* Configurações ------------------------------------------------------------- */

const modelName = z
  .string()
  .trim()
  .regex(/^[a-zA-Z0-9][a-zA-Z0-9._\-]{1,79}$/, 'Nome de modelo inválido.');

export const settingsUpdateSchema = z.object({
  theme: z.enum(THEMES).optional(),
  accent: z.enum(ACCENTS).optional(),
  imageProvider: z.enum(IMAGE_PROVIDERS).optional(),
  geminiModel: modelName.optional(),
  openaiModel: modelName.optional(),
  defaultAspectRatio: z.enum(valuesOf(ASPECT_RATIOS)).optional(),
});
export type SettingsUpdate = z.infer<typeof settingsUpdateSchema>;

/* Autenticação -------------------------------------------------------------- */

export const USERNAME_REGEX = /^[a-z0-9._-]{3,32}$/;

export const passwordSchema = z
  .string()
  .min(10, 'A senha deve ter pelo menos 10 caracteres.')
  .max(200, 'Senha muito longa.');

export const setupSchema = z.object({
  setupToken: z.string().min(1, 'Informe o token de configuração.').max(500),
  username: z.string().trim().toLowerCase().regex(USERNAME_REGEX, 'Use 3 a 32 caracteres: a-z, 0-9, ponto, hífen ou sublinhado.'),
  password: passwordSchema,
});

export const loginSchema = z.object({
  username: z.string().trim().toLowerCase().min(1, 'Informe o usuário.').max(32),
  password: z.string().min(1, 'Informe a senha.').max(200),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: passwordSchema,
});
