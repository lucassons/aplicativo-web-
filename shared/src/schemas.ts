import { z } from 'zod';
import {
  ACCENTS,
  ACCESSORIES,
  ASPECT_RATIOS,
  BODY_TYPES,
  CAMPAIGN_CATEGORIES,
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
  IMAGE_PROVIDERS,
  INFLUENCER_STATUSES,
  MAKEUP_STYLES,
  NICHES,
  PERSONALITY_TRAITS,
  PHOTO_STYLES,
  PRESENTATIONS,
  SHOT_TYPES,
  SKIN_TONES,
  THEMES,
  optionIds,
} from './options';

// Mensagens de validação padrão em português.
z.config(z.locales.ptBR());

export const MIN_AGE = 18;
export const MAX_AGE = 99;
export const PASSWORD_MIN_LENGTH = 10;

const text = (max: number) => z.string().trim().max(max, `Use no máximo ${max} caracteres.`);
const id = z.string().trim().min(1).max(64);
const nullableId = id.nullable();

// ---------------------------------------------------------------------------
// Influenciadores
// ---------------------------------------------------------------------------

export const appearanceSchema = z.object({
  presentation: z.enum(optionIds(PRESENTATIONS)),
  skinTone: z.enum(optionIds(SKIN_TONES)),
  faceShape: z.enum(optionIds(FACE_SHAPES)),
  eyeColor: z.enum(optionIds(EYE_COLORS)),
  hairColor: z.enum(optionIds(HAIR_COLORS)),
  hairLength: z.enum(optionIds(HAIR_LENGTHS)),
  hairTexture: z.enum(optionIds(HAIR_TEXTURES)),
  hairStyle: z.enum(optionIds(HAIR_STYLES)),
  facialFeatures: z.array(z.enum(optionIds(FACIAL_FEATURES))).max(FACIAL_FEATURES.length).default([]),
  bodyType: z.enum(optionIds(BODY_TYPES)),
  clothingStyle: z.enum(optionIds(CLOTHING_STYLES)),
  clothingNotes: text(500).default(''),
  accessories: z.array(z.enum(optionIds(ACCESSORIES))).max(ACCESSORIES.length).default([]),
  makeup: z.enum(optionIds(MAKEUP_STYLES)),
  photoStyle: z.enum(optionIds(PHOTO_STYLES)),
  colorPalette: z.enum(optionIds(COLOR_PALETTES)),
  visualNotes: text(500).default(''),
  freeDescription: text(2000).default(''),
});
export type Appearance = z.infer<typeof appearanceSchema>;

export const personalitySchema = z.object({
  traits: z.array(z.enum(optionIds(PERSONALITY_TRAITS))).max(6, 'Escolha no máximo 6 traços.').default([]),
  description: text(1000).default(''),
});
export type Personality = z.infer<typeof personalitySchema>;

export const HANDLE_PATTERN = /^[a-z0-9](?:[a-z0-9._]{1,28})[a-z0-9]$/;

export const influencerInputSchema = z.object({
  name: z.string().trim().min(2, 'Informe um nome artístico com pelo menos 2 caracteres.').max(60),
  handle: z
    .string()
    .trim()
    .toLowerCase()
    .transform((v) => v.replace(/^@/, ''))
    .pipe(
      z
        .string()
        .regex(
          HANDLE_PATTERN,
          'Use de 3 a 30 caracteres: letras minúsculas, números, ponto ou sublinhado (sem começar ou terminar com símbolo).',
        ),
    ),
  bio: text(1000).default(''),
  age: z.coerce
    .number({ message: 'Informe a idade.' })
    .int('A idade deve ser um número inteiro.')
    .min(MIN_AGE, `Personagens devem ter ${MIN_AGE} anos ou mais.`)
    .max(MAX_AGE, `Idade máxima: ${MAX_AGE}.`),
  niche: z.enum(optionIds(NICHES)),
  nicheDetails: text(200).default(''),
  personality: personalitySchema,
  appearance: appearanceSchema,
  identityNotes: text(1500).default(''),
});
export type InfluencerInput = z.infer<typeof influencerInputSchema>;

export const influencerStatusSchema = z.enum(optionIds(INFLUENCER_STATUSES));
export type InfluencerStatus = z.infer<typeof influencerStatusSchema>;

export const influencerListQuerySchema = z.object({
  status: z.enum(['active', 'archived', 'all']).default('active'),
  q: text(100).optional(),
  niche: z.enum(optionIds(NICHES)).optional(),
});

export const setMainImageSchema = z.object({ imageId: nullableId });

// ---------------------------------------------------------------------------
// Imagens e geração
// ---------------------------------------------------------------------------

export const aspectRatioSchema = z.enum(optionIds(ASPECT_RATIOS));
export type AspectRatio = z.infer<typeof aspectRatioSchema>;
export const shotTypeSchema = z.enum(optionIds(SHOT_TYPES));
export type ShotType = z.infer<typeof shotTypeSchema>;

export const generationRequestSchema = z.object({
  influencerId: id,
  scene: text(1500).default(''),
  shot: shotTypeSchema.default('portrait'),
  aspectRatio: aspectRatioSchema.default('4:5'),
  useReferences: z.boolean().default(true),
  campaignId: nullableId.default(null),
  contentId: nullableId.default(null),
  setAsMain: z.boolean().default(false),
});
export type GenerationRequest = z.infer<typeof generationRequestSchema>;
export type GenerationRequestInput = z.input<typeof generationRequestSchema>;

export const imageListQuerySchema = z.object({
  influencerId: id.optional(),
  campaignId: id.optional(),
  source: z.enum(['generated', 'upload']).optional(),
  reference: z.enum(['true', 'false']).optional(),
  unassigned: z.enum(['true', 'false']).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(60),
  offset: z.coerce.number().int().min(0).max(100_000).default(0),
});

export const imageUpdateSchema = z
  .object({
    influencerId: nullableId.optional(),
    campaignId: nullableId.optional(),
    isReference: z.boolean().optional(),
    title: text(120).optional(),
  })
  .refine((v) => Object.keys(v).length > 0, 'Nenhuma alteração informada.');
export type ImageUpdate = z.infer<typeof imageUpdateSchema>;

export const ALLOWED_IMAGE_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const;

// ---------------------------------------------------------------------------
// Conteúdo
// ---------------------------------------------------------------------------

export const contentStatusSchema = z.enum(optionIds(CONTENT_STATUSES));
export type ContentStatus = z.infer<typeof contentStatusSchema>;

export const contentInputSchema = z.object({
  title: z.string().trim().min(2, 'Informe um título com pelo menos 2 caracteres.').max(120),
  influencerId: nullableId.default(null),
  campaignId: nullableId.default(null),
  description: text(2000).default(''),
  prompt: text(2000).default(''),
  imageId: nullableId.default(null),
  category: z.enum(optionIds(CONTENT_CATEGORIES)),
  status: contentStatusSchema,
});
export type ContentInput = z.infer<typeof contentInputSchema>;

export const contentListQuerySchema = z.object({
  influencerId: id.optional(),
  campaignId: id.optional(),
  status: contentStatusSchema.optional(),
  category: z.enum(optionIds(CONTENT_CATEGORIES)).optional(),
});

// ---------------------------------------------------------------------------
// Afiliados
// ---------------------------------------------------------------------------

export const campaignStatusSchema = z.enum(optionIds(CAMPAIGN_STATUSES));
export type CampaignStatus = z.infer<typeof campaignStatusSchema>;

export const affiliateUrlSchema = z
  .string()
  .trim()
  .max(2000)
  .refine((value) => {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' || url.protocol === 'http:';
    } catch {
      return false;
    }
  }, 'Informe um link válido começando com https://');

export const campaignInputSchema = z.object({
  productName: z.string().trim().min(2, 'Informe o nome do produto.').max(120),
  brand: z.string().trim().min(1, 'Informe a marca ou empresa.').max(120),
  category: z.enum(optionIds(CAMPAIGN_CATEGORIES)),
  affiliateUrl: affiliateUrlSchema,
  influencerId: nullableId.default(null),
  description: text(2000).default(''),
  status: campaignStatusSchema,
});
export type CampaignInput = z.infer<typeof campaignInputSchema>;

export const campaignListQuerySchema = z.object({
  influencerId: id.optional(),
  status: campaignStatusSchema.optional(),
});

// ---------------------------------------------------------------------------
// Autenticação
// ---------------------------------------------------------------------------

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9._@-]{3,64}$/, 'Use de 3 a 64 caracteres (letras, números, ponto, hífen, @ ou sublinhado).');

export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `A senha precisa ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`)
  .max(200);

export const loginSchema = z.object({
  username: z.string().trim().toLowerCase().min(1, 'Informe o usuário.').max(64),
  password: z.string().min(1, 'Informe a senha.').max(200),
});

export const setupSchema = z.object({
  token: z.string().min(1, 'Informe o token de configuração.').max(500),
  username: usernameSchema,
  password: passwordSchema,
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Informe a senha atual.').max(200),
  newPassword: passwordSchema,
});

// ---------------------------------------------------------------------------
// Configurações
// ---------------------------------------------------------------------------

export const preferencesSchema = z.object({
  theme: z.enum(optionIds(THEMES)),
  accent: z.enum(optionIds(ACCENTS)),
  reduceMotion: z.boolean(),
});
export type Preferences = z.infer<typeof preferencesSchema>;

export const DEFAULT_PREFERENCES: Preferences = {
  theme: 'dark',
  accent: 'electric-blue',
  reduceMotion: false,
};

export const providerIdSchema = z.enum(optionIds(IMAGE_PROVIDERS));
export type ProviderId = z.infer<typeof providerIdSchema>;

export const imageProviderSettingsSchema = z.object({
  provider: providerIdSchema.nullable(),
  model: z
    .string()
    .trim()
    .max(100)
    .regex(/^[A-Za-z0-9._:/-]*$/, 'Nome de modelo inválido.')
    .optional(),
});

export const providerTestSchema = z.object({ provider: providerIdSchema });
