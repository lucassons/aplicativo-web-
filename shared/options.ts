/**
 * Catálogo de opções do Criador de Influenciadores.
 *
 * Cada opção tem:
 *  - value: identificador estável salvo no banco (não traduzir/renomear sem migração)
 *  - label: texto exibido na interface (pt-BR)
 *  - prompt: fragmento em inglês usado no prompt visual (modelos de imagem respondem melhor em inglês)
 *  - color: cor aproximada usada apenas na prévia esquemática (opcional)
 */
export interface Option<V extends string = string> {
  value: V;
  label: string;
  prompt: string;
  color?: string;
}

function opts<const T extends readonly Option[]>(list: T) {
  return list;
}

export const PRESENTATIONS = opts([
  { value: 'feminine', label: 'Feminina', prompt: 'adult woman' },
  { value: 'masculine', label: 'Masculina', prompt: 'adult man' },
  { value: 'androgynous', label: 'Andrógina', prompt: 'adult androgynous person' },
] as const);

export const SKIN_TONES = opts([
  { value: 'porcelain', label: 'Porcelana', prompt: 'porcelain fair skin', color: '#F6DDCB' },
  { value: 'fair', label: 'Clara', prompt: 'fair skin', color: '#EECBAE' },
  { value: 'light-golden', label: 'Clara dourada', prompt: 'light golden skin', color: '#E3B68F' },
  { value: 'medium', label: 'Média', prompt: 'medium skin tone', color: '#CF9C74' },
  { value: 'olive', label: 'Oliva', prompt: 'olive skin', color: '#BA8D62' },
  { value: 'tan', label: 'Morena', prompt: 'tan brown skin', color: '#A06F48' },
  { value: 'brown', label: 'Marrom', prompt: 'brown skin', color: '#7D4E31' },
  { value: 'deep', label: 'Marrom profunda', prompt: 'deep brown skin', color: '#5A3522' },
  { value: 'ebony', label: 'Retinta', prompt: 'very deep dark skin', color: '#3E2418' },
] as const);

export const FACE_SHAPES = opts([
  { value: 'oval', label: 'Oval', prompt: 'oval face shape' },
  { value: 'round', label: 'Redondo', prompt: 'round face shape' },
  { value: 'square', label: 'Quadrado', prompt: 'square face with defined jawline' },
  { value: 'heart', label: 'Coração', prompt: 'heart-shaped face' },
  { value: 'diamond', label: 'Diamante', prompt: 'diamond-shaped face with high cheekbones' },
  { value: 'long', label: 'Alongado', prompt: 'long oblong face' },
] as const);

export const EYE_COLORS = opts([
  { value: 'dark-brown', label: 'Castanho escuro', prompt: 'dark brown eyes', color: '#3B2416' },
  { value: 'light-brown', label: 'Castanho claro', prompt: 'light brown eyes', color: '#7A4E2A' },
  { value: 'honey', label: 'Mel', prompt: 'honey amber eyes', color: '#A8742A' },
  { value: 'hazel', label: 'Avelã', prompt: 'hazel eyes', color: '#7C7A3A' },
  { value: 'green', label: 'Verde', prompt: 'green eyes', color: '#3F7D4E' },
  { value: 'blue', label: 'Azul', prompt: 'blue eyes', color: '#3B78C2' },
  { value: 'gray', label: 'Cinza', prompt: 'gray eyes', color: '#7D8A96' },
  { value: 'black', label: 'Preto', prompt: 'very dark almost black eyes', color: '#16110E' },
] as const);

export const HAIR_COLORS = opts([
  { value: 'black', label: 'Preto', prompt: 'jet black hair', color: '#141110' },
  { value: 'dark-brown', label: 'Castanho escuro', prompt: 'dark brown hair', color: '#3A2519' },
  { value: 'light-brown', label: 'Castanho claro', prompt: 'light brown hair', color: '#7A5233' },
  { value: 'dark-blonde', label: 'Loiro escuro', prompt: 'dark blonde hair', color: '#A57E4C' },
  { value: 'blonde', label: 'Loiro', prompt: 'golden blonde hair', color: '#D9B46A' },
  { value: 'platinum', label: 'Platinado', prompt: 'platinum blonde hair', color: '#E8E1CF' },
  { value: 'red', label: 'Ruivo', prompt: 'natural red hair', color: '#A8432A' },
  { value: 'copper', label: 'Acobreado', prompt: 'copper auburn hair', color: '#B4602F' },
  { value: 'silver', label: 'Prateado', prompt: 'silver gray hair', color: '#B9BCC2' },
  { value: 'pink', label: 'Rosa', prompt: 'pastel pink dyed hair', color: '#E79AC0' },
  { value: 'blue', label: 'Azul', prompt: 'electric blue dyed hair', color: '#3A6FE0' },
  { value: 'purple', label: 'Roxo', prompt: 'purple dyed hair', color: '#7B4FC9' },
] as const);

export const HAIR_TEXTURES = opts([
  { value: 'straight', label: 'Liso', prompt: 'straight' },
  { value: 'wavy', label: 'Ondulado', prompt: 'wavy' },
  { value: 'curly', label: 'Cacheado', prompt: 'curly' },
  { value: 'coily', label: 'Crespo', prompt: 'coily afro-textured' },
] as const);

export const HAIR_LENGTHS = opts([
  { value: 'shaved', label: 'Raspado', prompt: 'buzz cut' },
  { value: 'short', label: 'Curto', prompt: 'short' },
  { value: 'medium', label: 'Médio', prompt: 'shoulder-length' },
  { value: 'long', label: 'Longo', prompt: 'long' },
  { value: 'very-long', label: 'Muito longo', prompt: 'very long waist-length' },
] as const);

export const HAIR_STYLES = opts([
  { value: 'loose', label: 'Solto', prompt: 'worn loose' },
  { value: 'bangs', label: 'Com franja', prompt: 'with bangs' },
  { value: 'ponytail', label: 'Rabo de cavalo', prompt: 'in a ponytail' },
  { value: 'bun', label: 'Coque', prompt: 'in a neat bun' },
  { value: 'braids', label: 'Tranças', prompt: 'in braids' },
  { value: 'box-braids', label: 'Box braids', prompt: 'in box braids' },
  { value: 'locs', label: 'Dreadlocks', prompt: 'in locs' },
  { value: 'afro', label: 'Black power', prompt: 'in a voluminous afro' },
  { value: 'undercut', label: 'Undercut', prompt: 'with an undercut' },
  { value: 'slicked', label: 'Penteado para trás', prompt: 'slicked back' },
] as const);

export const FACIAL_FEATURES = opts([
  { value: 'freckles', label: 'Sardas', prompt: 'light freckles' },
  { value: 'dimples', label: 'Covinhas', prompt: 'dimples when smiling' },
  { value: 'beauty-mark', label: 'Pinta no rosto', prompt: 'a small beauty mark on the cheek' },
  { value: 'high-cheekbones', label: 'Maçãs marcadas', prompt: 'high cheekbones' },
  { value: 'defined-jaw', label: 'Mandíbula definida', prompt: 'defined jawline' },
  { value: 'full-lips', label: 'Lábios volumosos', prompt: 'full lips' },
  { value: 'thick-brows', label: 'Sobrancelhas grossas', prompt: 'thick natural eyebrows' },
  { value: 'thin-nose', label: 'Nariz fino', prompt: 'narrow nose' },
  { value: 'wide-nose', label: 'Nariz largo', prompt: 'broad nose' },
  { value: 'stubble', label: 'Barba por fazer', prompt: 'light stubble' },
  { value: 'beard', label: 'Barba', prompt: 'well-groomed full beard' },
  { value: 'mustache', label: 'Bigode', prompt: 'mustache' },
] as const);

export const BODY_TYPES = opts([
  { value: 'slim', label: 'Esguio', prompt: 'slim build' },
  { value: 'athletic', label: 'Atlético', prompt: 'athletic build' },
  { value: 'average', label: 'Médio', prompt: 'average build' },
  { value: 'curvy', label: 'Curvilíneo', prompt: 'curvy build' },
  { value: 'muscular', label: 'Musculoso', prompt: 'muscular build' },
  { value: 'plus-size', label: 'Plus size', prompt: 'plus-size build' },
] as const);

export const HEIGHTS = opts([
  { value: 'short', label: 'Baixa estatura', prompt: 'short stature' },
  { value: 'average', label: 'Estatura média', prompt: 'average height' },
  { value: 'tall', label: 'Alta estatura', prompt: 'tall' },
] as const);

export const CLOTHING_STYLES = opts([
  { value: 'casual', label: 'Casual', prompt: 'casual everyday outfit', color: '#4B6584' },
  { value: 'streetwear', label: 'Streetwear', prompt: 'trendy streetwear', color: '#2D2F36' },
  { value: 'elegant', label: 'Elegante', prompt: 'elegant refined outfit', color: '#1D2340' },
  { value: 'business', label: 'Executivo', prompt: 'modern business attire', color: '#26324A' },
  { value: 'fitness', label: 'Fitness', prompt: 'athleisure sportswear', color: '#1F6F8B' },
  { value: 'boho', label: 'Boho', prompt: 'bohemian style outfit', color: '#9C6B3E' },
  { value: 'minimalist', label: 'Minimalista', prompt: 'minimalist neutral outfit', color: '#9AA0A6' },
  { value: 'luxury', label: 'Luxo', prompt: 'luxury designer fashion', color: '#3A2A12' },
  { value: 'futuristic', label: 'Tech / futurista', prompt: 'futuristic techwear', color: '#1B2A4E' },
  { value: 'summer', label: 'Verão / praia', prompt: 'light summer resort wear', color: '#2FA4A9' },
  { value: 'vintage', label: 'Vintage', prompt: 'vintage retro-inspired outfit', color: '#7A3E3E' },
  { value: 'geek', label: 'Geek / gamer', prompt: 'casual geek gamer style', color: '#3D2D6B' },
] as const);

export const ACCESSORIES = opts([
  { value: 'glasses', label: 'Óculos de grau', prompt: 'stylish prescription glasses' },
  { value: 'sunglasses', label: 'Óculos de sol', prompt: 'sunglasses' },
  { value: 'earrings', label: 'Brincos', prompt: 'earrings' },
  { value: 'necklace', label: 'Colar', prompt: 'delicate necklace' },
  { value: 'watch', label: 'Relógio', prompt: 'wristwatch' },
  { value: 'cap', label: 'Boné', prompt: 'baseball cap' },
  { value: 'hat', label: 'Chapéu', prompt: 'hat' },
  { value: 'piercing', label: 'Piercing', prompt: 'small facial piercing' },
  { value: 'tattoos', label: 'Tatuagens visíveis', prompt: 'visible tasteful tattoos' },
  { value: 'headphones', label: 'Fones de ouvido', prompt: 'headphones' },
  { value: 'bag', label: 'Bolsa', prompt: 'designer bag' },
] as const);

export const MAKEUP_STYLES = opts([
  { value: 'none', label: 'Sem maquiagem', prompt: 'no makeup', color: '#C98B7F' },
  { value: 'natural', label: 'Natural', prompt: 'natural no-makeup makeup', color: '#C77C74' },
  { value: 'soft-glam', label: 'Soft glam', prompt: 'soft glam makeup', color: '#C0606A' },
  { value: 'glam', label: 'Glam', prompt: 'full glam makeup', color: '#A8324A' },
  { value: 'editorial', label: 'Editorial', prompt: 'bold editorial makeup', color: '#8E1F3A' },
  { value: 'smoky', label: 'Olho esfumado', prompt: 'smoky eye makeup', color: '#9C4B57' },
] as const);

export const PHOTO_STYLES = opts([
  { value: 'studio', label: 'Retrato de estúdio', prompt: 'professional studio portrait photography' },
  { value: 'lifestyle', label: 'Lifestyle natural', prompt: 'natural lifestyle photography' },
  { value: 'editorial', label: 'Editorial de moda', prompt: 'high-end fashion editorial photography' },
  { value: 'ugc', label: 'Selfie / UGC', prompt: 'authentic smartphone selfie, user-generated content style' },
  { value: 'cinematic', label: 'Cinematográfico', prompt: 'cinematic photography with shallow depth of field' },
  { value: 'street', label: 'Street style', prompt: 'candid street style photography' },
  { value: 'product', label: 'Review de produto', prompt: 'product review photography, subject presenting a product' },
] as const);

export const LIGHTING = opts([
  { value: 'soft-natural', label: 'Luz natural suave', prompt: 'soft natural light' },
  { value: 'golden-hour', label: 'Golden hour', prompt: 'warm golden hour light' },
  { value: 'softbox', label: 'Estúdio softbox', prompt: 'even softbox studio lighting' },
  { value: 'neon', label: 'Neon', prompt: 'moody neon lighting' },
  { value: 'dramatic', label: 'Dramática', prompt: 'dramatic contrast lighting' },
] as const);

export const COLOR_PALETTES = opts([
  { value: 'neutral', label: 'Neutros', prompt: 'neutral color palette', color: '#6B7280' },
  { value: 'pastel', label: 'Pastéis', prompt: 'soft pastel color palette', color: '#C4B5FD' },
  { value: 'vibrant', label: 'Vibrantes', prompt: 'vibrant saturated colors', color: '#F43F5E' },
  { value: 'earthy', label: 'Terrosos', prompt: 'warm earthy tones', color: '#A16207' },
  { value: 'monochrome', label: 'Monocromático', prompt: 'monochrome palette', color: '#9CA3AF' },
  { value: 'cyber', label: 'Cyber / neon', prompt: 'electric blue and magenta cyber palette', color: '#2563EB' },
] as const);

export const PERSONALITY_TRAITS = opts([
  { value: 'charismatic', label: 'Carismática', prompt: 'charismatic' },
  { value: 'fun', label: 'Divertida', prompt: 'playful and fun' },
  { value: 'sophisticated', label: 'Sofisticada', prompt: 'sophisticated' },
  { value: 'motivational', label: 'Motivadora', prompt: 'motivational' },
  { value: 'mysterious', label: 'Misteriosa', prompt: 'mysterious' },
  { value: 'analytical', label: 'Analítica', prompt: 'analytical' },
  { value: 'warm', label: 'Acolhedora', prompt: 'warm and approachable' },
  { value: 'bold', label: 'Ousada', prompt: 'bold and confident' },
  { value: 'calm', label: 'Serena', prompt: 'calm and serene' },
  { value: 'adventurous', label: 'Aventureira', prompt: 'adventurous' },
  { value: 'nerdy', label: 'Nerd / tech', prompt: 'curious tech enthusiast' },
  { value: 'elegant', label: 'Elegante', prompt: 'elegant' },
] as const);

export const NICHES = opts([
  { value: 'fashion', label: 'Moda', prompt: 'fashion' },
  { value: 'beauty', label: 'Beleza', prompt: 'beauty and skincare' },
  { value: 'fitness', label: 'Fitness', prompt: 'fitness' },
  { value: 'tech', label: 'Tecnologia', prompt: 'technology and gadgets' },
  { value: 'games', label: 'Games', prompt: 'gaming' },
  { value: 'travel', label: 'Viagens', prompt: 'travel' },
  { value: 'food', label: 'Gastronomia', prompt: 'food and cooking' },
  { value: 'finance', label: 'Finanças', prompt: 'personal finance' },
  { value: 'lifestyle', label: 'Lifestyle', prompt: 'lifestyle' },
  { value: 'wellness', label: 'Bem-estar', prompt: 'wellness' },
  { value: 'pets', label: 'Pets', prompt: 'pets' },
  { value: 'home', label: 'Casa e decoração', prompt: 'home decor' },
  { value: 'music', label: 'Música', prompt: 'music' },
  { value: 'education', label: 'Educação', prompt: 'education' },
  { value: 'other', label: 'Outro', prompt: 'lifestyle' },
] as const);

export const ASPECT_RATIOS = opts([
  { value: '1:1', label: 'Quadrado 1:1', prompt: 'square' },
  { value: '3:4', label: 'Retrato 3:4', prompt: 'portrait' },
  { value: '4:5', label: 'Feed 4:5', prompt: 'portrait' },
  { value: '9:16', label: 'Story / Reels 9:16', prompt: 'vertical' },
  { value: '16:9', label: 'Paisagem 16:9', prompt: 'landscape' },
] as const);

export const CONTENT_CATEGORIES = opts([
  { value: 'feed', label: 'Post de feed', prompt: '' },
  { value: 'carousel', label: 'Carrossel', prompt: '' },
  { value: 'story', label: 'Story', prompt: '' },
  { value: 'reels', label: 'Reels / vídeo curto', prompt: '' },
  { value: 'review', label: 'Review de produto', prompt: '' },
  { value: 'ad', label: 'Anúncio', prompt: '' },
  { value: 'profile', label: 'Foto de perfil', prompt: '' },
  { value: 'other', label: 'Outro', prompt: '' },
] as const);

type Values<T extends readonly Option[]> = T[number]['value'];

export type Presentation = Values<typeof PRESENTATIONS>;
export type SkinTone = Values<typeof SKIN_TONES>;
export type FaceShape = Values<typeof FACE_SHAPES>;
export type EyeColor = Values<typeof EYE_COLORS>;
export type HairColor = Values<typeof HAIR_COLORS>;
export type HairTexture = Values<typeof HAIR_TEXTURES>;
export type HairLength = Values<typeof HAIR_LENGTHS>;
export type HairStyle = Values<typeof HAIR_STYLES>;
export type FacialFeature = Values<typeof FACIAL_FEATURES>;
export type BodyType = Values<typeof BODY_TYPES>;
export type Height = Values<typeof HEIGHTS>;
export type ClothingStyle = Values<typeof CLOTHING_STYLES>;
export type Accessory = Values<typeof ACCESSORIES>;
export type MakeupStyle = Values<typeof MAKEUP_STYLES>;
export type PhotoStyle = Values<typeof PHOTO_STYLES>;
export type Lighting = Values<typeof LIGHTING>;
export type ColorPalette = Values<typeof COLOR_PALETTES>;
export type PersonalityTrait = Values<typeof PERSONALITY_TRAITS>;
export type Niche = Values<typeof NICHES>;
export type AspectRatio = Values<typeof ASPECT_RATIOS>;
export type ContentCategory = Values<typeof CONTENT_CATEGORIES>;

export function valuesOf<T extends readonly Option[]>(list: T): [Values<T>, ...Values<T>[]] {
  return list.map((o) => o.value) as [Values<T>, ...Values<T>[]];
}

export function findOption<T extends readonly Option[]>(list: T, value: string | null | undefined) {
  if (!value) return undefined;
  return list.find((o) => o.value === value) as T[number] | undefined;
}

export function labelOf(list: readonly Option[], value: string | null | undefined, fallback = '—'): string {
  return findOption(list, value)?.label ?? fallback;
}

export function promptOf(list: readonly Option[], value: string | null | undefined): string | undefined {
  return findOption(list, value)?.prompt;
}

/* Status ------------------------------------------------------------------ */

export const INFLUENCER_STATUSES = ['active', 'archived'] as const;
export type InfluencerStatus = (typeof INFLUENCER_STATUSES)[number];

export const CONTENT_STATUSES = ['draft', 'in_production', 'done', 'archived'] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];
export const CONTENT_STATUS_LABELS: Record<ContentStatus, string> = {
  draft: 'Rascunho',
  in_production: 'Em produção',
  done: 'Concluído',
  archived: 'Arquivado',
};

export const CAMPAIGN_STATUSES = ['planned', 'in_production', 'published', 'ended'] as const;
export type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number];
export const CAMPAIGN_STATUS_LABELS: Record<CampaignStatus, string> = {
  planned: 'Planejada',
  in_production: 'Em produção',
  published: 'Publicada',
  ended: 'Encerrada',
};

export const IMAGE_PROVIDERS = ['none', 'gemini', 'openai'] as const;
export type ImageProviderId = (typeof IMAGE_PROVIDERS)[number];
export const IMAGE_PROVIDER_LABELS: Record<ImageProviderId, string> = {
  none: 'Nenhum (geração desativada)',
  gemini: 'Google Gemini / Imagen',
  openai: 'OpenAI Images',
};

export const THEMES = ['dark', 'light', 'system'] as const;
export type Theme = (typeof THEMES)[number];

export const ACCENTS = ['blue', 'cyan', 'violet'] as const;
export type Accent = (typeof ACCENTS)[number];
