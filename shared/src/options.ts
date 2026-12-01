/**
 * Catálogo de opções usadas pelo Criador de influenciadores.
 *
 * Cada opção possui:
 *  - id:     valor persistido no banco (estável, não traduzir)
 *  - label:  texto exibido na interface (pt-BR)
 *  - prompt: trecho em inglês usado na construção do prompt visual
 *  - hex:    (opcional) cor usada na prévia ilustrativa
 *
 * Para adicionar uma nova opção, basta incluir um item no array correspondente.
 * Nunca remova ou renomeie um `id` já usado: personagens salvos dependem dele.
 */

export interface Option<Id extends string = string> {
  readonly id: Id;
  readonly label: string;
  readonly prompt: string;
  readonly hex?: string;
  readonly hint?: string;
}

type IdsOf<T extends readonly Option[]> = T[number]['id'];

/** Converte uma lista de opções em tupla não vazia de ids (para `z.enum`). */
export function optionIds<T extends readonly Option[]>(options: T): [IdsOf<T>, ...IdsOf<T>[]] {
  return options.map((o) => o.id) as [IdsOf<T>, ...IdsOf<T>[]];
}

export function findOption<T extends readonly Option[]>(options: T, id: string | null | undefined): T[number] | undefined {
  return options.find((o) => o.id === id);
}

export function optionLabel(options: readonly Option[], id: string | null | undefined, fallback = '—'): string {
  return options.find((o) => o.id === id)?.label ?? fallback;
}

// ---------------------------------------------------------------------------
// Aparência
// ---------------------------------------------------------------------------

export const PRESENTATIONS = [
  { id: 'feminine', label: 'Feminina', prompt: 'woman' },
  { id: 'masculine', label: 'Masculina', prompt: 'man' },
  { id: 'androgynous', label: 'Andrógina', prompt: 'androgynous person' },
] as const satisfies readonly Option[];

export const SKIN_TONES = [
  { id: 'porcelain', label: 'Porcelana', prompt: 'very fair porcelain', hex: '#F6DCCB' },
  { id: 'fair', label: 'Clara', prompt: 'fair', hex: '#EEC6A6' },
  { id: 'golden-fair', label: 'Clara dourada', prompt: 'light golden', hex: '#E2B38B' },
  { id: 'olive', label: 'Oliva', prompt: 'olive', hex: '#C89E77' },
  { id: 'tan', label: 'Bronzeada', prompt: 'warm tan', hex: '#B47E55' },
  { id: 'medium-brown', label: 'Morena', prompt: 'medium brown', hex: '#956240' },
  { id: 'brown', label: 'Marrom', prompt: 'rich brown', hex: '#774A2D' },
  { id: 'deep-brown', label: 'Marrom escura', prompt: 'deep brown', hex: '#5A3520' },
  { id: 'ebony', label: 'Ébano', prompt: 'very deep ebony', hex: '#3D2517' },
] as const satisfies readonly Option[];

export const FACE_SHAPES = [
  { id: 'oval', label: 'Oval', prompt: 'oval-shaped face' },
  { id: 'round', label: 'Redondo', prompt: 'round face with soft contours' },
  { id: 'square', label: 'Quadrado', prompt: 'square face with a strong jawline' },
  { id: 'heart', label: 'Coração', prompt: 'heart-shaped face with a delicate chin' },
  { id: 'long', label: 'Alongado', prompt: 'long, slender face' },
  { id: 'diamond', label: 'Diamante', prompt: 'diamond-shaped face with prominent cheekbones' },
] as const satisfies readonly Option[];

export const EYE_COLORS = [
  { id: 'dark-brown', label: 'Castanho escuro', prompt: 'dark brown', hex: '#3B2314' },
  { id: 'brown', label: 'Castanho', prompt: 'warm brown', hex: '#6B4226' },
  { id: 'hazel', label: 'Avelã', prompt: 'hazel', hex: '#8E7341' },
  { id: 'amber', label: 'Âmbar', prompt: 'amber', hex: '#B07A2A' },
  { id: 'green', label: 'Verde', prompt: 'green', hex: '#4E7D4A' },
  { id: 'blue', label: 'Azul', prompt: 'blue', hex: '#4F86C6' },
  { id: 'gray', label: 'Cinza', prompt: 'gray', hex: '#8A9BA8' },
] as const satisfies readonly Option[];

export const HAIR_COLORS = [
  { id: 'black', label: 'Preto', prompt: 'jet black', hex: '#161412' },
  { id: 'dark-brown', label: 'Castanho escuro', prompt: 'dark brown', hex: '#3A2618' },
  { id: 'brown', label: 'Castanho', prompt: 'chestnut brown', hex: '#5C3A21' },
  { id: 'light-brown', label: 'Castanho claro', prompt: 'light brown', hex: '#8B5E3C' },
  { id: 'honey-blonde', label: 'Loiro mel', prompt: 'honey blonde', hex: '#B98A4C' },
  { id: 'blonde', label: 'Loiro', prompt: 'golden blonde', hex: '#D9B970' },
  { id: 'platinum', label: 'Platinado', prompt: 'platinum blonde', hex: '#E6DFCC' },
  { id: 'red', label: 'Ruivo', prompt: 'natural red', hex: '#A8432A' },
  { id: 'copper', label: 'Acobreado', prompt: 'copper', hex: '#B8642F' },
  { id: 'gray', label: 'Grisalho', prompt: 'silver-gray', hex: '#A3A3A3' },
  { id: 'pastel-pink', label: 'Rosa pastel', prompt: 'pastel pink dyed', hex: '#E8A6C0' },
  { id: 'lilac', label: 'Lilás', prompt: 'lilac dyed', hex: '#B39DDB' },
  { id: 'electric-blue', label: 'Azul elétrico', prompt: 'electric blue dyed', hex: '#3E6FE0' },
] as const satisfies readonly Option[];

export const HAIR_LENGTHS = [
  { id: 'buzz', label: 'Raspado', prompt: 'buzz-cut' },
  { id: 'short', label: 'Curto', prompt: 'short' },
  { id: 'medium', label: 'Médio', prompt: 'shoulder-length' },
  { id: 'long', label: 'Longo', prompt: 'long' },
  { id: 'very-long', label: 'Muito longo', prompt: 'very long, waist-length' },
] as const satisfies readonly Option[];

export const HAIR_TEXTURES = [
  { id: 'straight', label: 'Liso', prompt: 'straight' },
  { id: 'wavy', label: 'Ondulado', prompt: 'wavy' },
  { id: 'curly', label: 'Cacheado', prompt: 'curly' },
  { id: 'coily', label: 'Crespo', prompt: 'coily, afro-textured' },
] as const satisfies readonly Option[];

export const HAIR_STYLES = [
  { id: 'loose', label: 'Solto', prompt: 'worn loose' },
  { id: 'ponytail', label: 'Rabo de cavalo', prompt: 'tied in a ponytail' },
  { id: 'bun', label: 'Coque', prompt: 'styled in a neat bun' },
  { id: 'braids', label: 'Tranças', prompt: 'styled in braids' },
  { id: 'box-braids', label: 'Box braids', prompt: 'styled in box braids' },
  { id: 'locs', label: 'Locs', prompt: 'styled in locs' },
  { id: 'afro', label: 'Black power', prompt: 'styled as a voluminous afro' },
  { id: 'bob', label: 'Chanel / bob', prompt: 'cut in a bob' },
  { id: 'pixie', label: 'Pixie', prompt: 'cut in a pixie style' },
  { id: 'bangs', label: 'Com franja', prompt: 'with bangs' },
  { id: 'undercut', label: 'Undercut', prompt: 'with an undercut' },
  { id: 'fade', label: 'Degradê', prompt: 'with a clean fade' },
  { id: 'slicked-back', label: 'Penteado para trás', prompt: 'slicked back' },
  { id: 'messy', label: 'Despojado', prompt: 'in a messy, textured style' },
] as const satisfies readonly Option[];

export const FACIAL_FEATURES = [
  { id: 'freckles', label: 'Sardas', prompt: 'light freckles' },
  { id: 'dimples', label: 'Covinhas', prompt: 'dimples when smiling' },
  { id: 'high-cheekbones', label: 'Maçãs do rosto altas', prompt: 'high cheekbones' },
  { id: 'defined-jaw', label: 'Mandíbula marcada', prompt: 'well-defined jawline' },
  { id: 'full-lips', label: 'Lábios carnudos', prompt: 'full lips' },
  { id: 'thick-brows', label: 'Sobrancelhas marcantes', prompt: 'thick, defined eyebrows' },
  { id: 'beauty-mark', label: 'Pinta charmosa', prompt: 'a small beauty mark on the cheek' },
  { id: 'soft-features', label: 'Traços suaves', prompt: 'soft facial features' },
  { id: 'sharp-features', label: 'Traços angulares', prompt: 'sharp, angular facial features' },
  { id: 'stubble', label: 'Barba por fazer', prompt: 'light stubble' },
  { id: 'full-beard', label: 'Barba cheia', prompt: 'a full, well-groomed beard' },
  { id: 'mustache', label: 'Bigode', prompt: 'a groomed mustache' },
  { id: 'goatee', label: 'Cavanhaque', prompt: 'a goatee' },
] as const satisfies readonly Option[];

export const BODY_TYPES = [
  { id: 'slim', label: 'Esguio', prompt: 'slim' },
  { id: 'athletic', label: 'Atlético', prompt: 'athletic, toned' },
  { id: 'average', label: 'Médio', prompt: 'average' },
  { id: 'curvy', label: 'Curvilíneo', prompt: 'curvy' },
  { id: 'muscular', label: 'Musculoso', prompt: 'muscular' },
  { id: 'plus-size', label: 'Plus size', prompt: 'plus-size' },
] as const satisfies readonly Option[];

export const CLOTHING_STYLES = [
  { id: 'casual', label: 'Casual', prompt: 'relaxed casual outfit' },
  { id: 'streetwear', label: 'Streetwear', prompt: 'contemporary streetwear' },
  { id: 'minimalist', label: 'Minimalista', prompt: 'minimalist outfit in neutral tones' },
  { id: 'elegant', label: 'Elegante', prompt: 'elegant, refined outfit' },
  { id: 'business', label: 'Executivo', prompt: 'modern business attire' },
  { id: 'athleisure', label: 'Esportivo', prompt: 'athleisure sportswear' },
  { id: 'boho', label: 'Boho', prompt: 'bohemian outfit with natural fabrics' },
  { id: 'vintage', label: 'Retrô', prompt: 'vintage-inspired outfit' },
  { id: 'luxury', label: 'Luxo', prompt: 'high-end luxury fashion' },
  { id: 'techwear', label: 'Techwear', prompt: 'functional techwear' },
  { id: 'preppy', label: 'Preppy', prompt: 'preppy, polished outfit' },
  { id: 'alternative', label: 'Alternativo', prompt: 'alternative, edgy outfit in dark tones' },
  { id: 'resort', label: 'Verão / resort', prompt: 'light summer resort wear' },
] as const satisfies readonly Option[];

export const ACCESSORIES = [
  { id: 'glasses', label: 'Óculos de grau', prompt: 'prescription glasses' },
  { id: 'sunglasses', label: 'Óculos de sol', prompt: 'stylish sunglasses' },
  { id: 'earrings', label: 'Brincos', prompt: 'earrings' },
  { id: 'necklace', label: 'Colar', prompt: 'a delicate necklace' },
  { id: 'watch', label: 'Relógio', prompt: 'a wristwatch' },
  { id: 'rings', label: 'Anéis', prompt: 'rings' },
  { id: 'cap', label: 'Boné', prompt: 'a baseball cap' },
  { id: 'hat', label: 'Chapéu', prompt: 'a fashionable hat' },
  { id: 'headphones', label: 'Fones', prompt: 'over-ear headphones' },
  { id: 'scarf', label: 'Lenço', prompt: 'a silk scarf' },
  { id: 'piercings', label: 'Piercings discretos', prompt: 'subtle piercings' },
  { id: 'tattoos', label: 'Tatuagens finas', prompt: 'small fine-line tattoos' },
] as const satisfies readonly Option[];

export const MAKEUP_STYLES = [
  { id: 'none', label: 'Sem maquiagem', prompt: 'no makeup, natural skin' },
  { id: 'natural', label: 'Natural', prompt: 'natural, minimal makeup' },
  { id: 'soft-glam', label: 'Soft glam', prompt: 'soft glam makeup' },
  { id: 'glam', label: 'Glam', prompt: 'full glam makeup' },
  { id: 'editorial', label: 'Editorial', prompt: 'bold editorial makeup' },
  { id: 'grooming', label: 'Cuidados masculinos', prompt: 'well-groomed, natural skin' },
] as const satisfies readonly Option[];

// ---------------------------------------------------------------------------
// Fotografia e estilo visual
// ---------------------------------------------------------------------------

export const PHOTO_STYLES = [
  { id: 'lifestyle', label: 'Lifestyle', prompt: 'authentic lifestyle photography with natural light' },
  { id: 'editorial', label: 'Editorial de moda', prompt: 'high-fashion editorial photography' },
  { id: 'studio', label: 'Estúdio', prompt: 'clean studio portrait with softbox lighting and a seamless backdrop' },
  { id: 'cinematic', label: 'Cinematográfico', prompt: 'cinematic photography, shallow depth of field, film color grading' },
  { id: 'golden-hour', label: 'Golden hour', prompt: 'golden hour outdoor photography with warm backlight' },
  { id: 'street', label: 'Street', prompt: 'street-style photography in an urban environment' },
  { id: 'ugc-selfie', label: 'Selfie / UGC', prompt: 'casual smartphone selfie, UGC style' },
  { id: 'fitness', label: 'Fitness', prompt: 'dynamic fitness photography' },
  { id: 'luxury', label: 'Campanha de luxo', prompt: 'luxury brand campaign photography' },
] as const satisfies readonly Option[];

export const COLOR_PALETTES = [
  { id: 'neutral', label: 'Neutros', prompt: 'neutral beige and cream color palette', hex: '#CDBBA7' },
  { id: 'vibrant', label: 'Vibrante', prompt: 'vibrant, saturated colors', hex: '#FF4D6D' },
  { id: 'pastel', label: 'Pastel', prompt: 'soft pastel color palette', hex: '#B8C0FF' },
  { id: 'monochrome', label: 'Monocromático', prompt: 'monochrome, high-contrast palette', hex: '#9CA3AF' },
  { id: 'dark-moody', label: 'Escuro / moody', prompt: 'dark, moody tones', hex: '#2B2D42' },
  { id: 'earthy', label: 'Terroso', prompt: 'warm earthy tones', hex: '#A0673C' },
  { id: 'cool-blue', label: 'Azul frio', prompt: 'cool blue and teal tones', hex: '#2E7BFF' },
  { id: 'neon', label: 'Neon noturno', prompt: 'neon city lights at night', hex: '#B517FF' },
] as const satisfies readonly Option[];

// ---------------------------------------------------------------------------
// Personalidade e nicho
// ---------------------------------------------------------------------------

export const PERSONALITY_TRAITS = [
  { id: 'confident', label: 'Confiança', prompt: 'confident' },
  { id: 'charismatic', label: 'Carisma', prompt: 'charismatic' },
  { id: 'playful', label: 'Bom humor', prompt: 'playful' },
  { id: 'elegant', label: 'Elegância', prompt: 'elegant' },
  { id: 'energetic', label: 'Energia', prompt: 'energetic' },
  { id: 'calm', label: 'Calma', prompt: 'calm and composed' },
  { id: 'curious', label: 'Curiosidade', prompt: 'curious' },
  { id: 'authentic', label: 'Autenticidade', prompt: 'authentic and approachable' },
  { id: 'bold', label: 'Ousadia', prompt: 'bold' },
  { id: 'empathetic', label: 'Empatia', prompt: 'warm and empathetic' },
  { id: 'disciplined', label: 'Disciplina', prompt: 'focused and disciplined' },
  { id: 'creative', label: 'Criatividade', prompt: 'creative' },
  { id: 'mysterious', label: 'Mistério', prompt: 'mysterious' },
  { id: 'optimistic', label: 'Otimismo', prompt: 'optimistic' },
] as const satisfies readonly Option[];

export const NICHES = [
  { id: 'fashion', label: 'Moda', prompt: 'fashion' },
  { id: 'beauty', label: 'Beleza', prompt: 'beauty and skincare' },
  { id: 'fitness', label: 'Fitness', prompt: 'fitness' },
  { id: 'wellness', label: 'Bem-estar', prompt: 'wellness' },
  { id: 'lifestyle', label: 'Lifestyle', prompt: 'lifestyle' },
  { id: 'travel', label: 'Viagem', prompt: 'travel' },
  { id: 'food', label: 'Gastronomia', prompt: 'food and cooking' },
  { id: 'tech', label: 'Tecnologia', prompt: 'technology and gadgets' },
  { id: 'gaming', label: 'Games', prompt: 'gaming' },
  { id: 'finance', label: 'Finanças', prompt: 'personal finance' },
  { id: 'education', label: 'Educação', prompt: 'education' },
  { id: 'music', label: 'Música', prompt: 'music' },
  { id: 'art', label: 'Arte e design', prompt: 'art and design' },
  { id: 'pets', label: 'Pets', prompt: 'pets' },
  { id: 'home', label: 'Casa e decoração', prompt: 'home decor' },
  { id: 'sports', label: 'Esportes', prompt: 'sports' },
  { id: 'auto', label: 'Automotivo', prompt: 'cars and automotive' },
  { id: 'other', label: 'Outro', prompt: 'lifestyle' },
] as const satisfies readonly Option[];

// ---------------------------------------------------------------------------
// Geração
// ---------------------------------------------------------------------------

export const ASPECT_RATIOS = [
  { id: '4:5', label: 'Feed retrato (4:5)', prompt: '4:5 vertical' },
  { id: '1:1', label: 'Quadrado (1:1)', prompt: '1:1 square' },
  { id: '3:4', label: 'Retrato (3:4)', prompt: '3:4 vertical' },
  { id: '9:16', label: 'Stories / Reels (9:16)', prompt: '9:16 vertical' },
  { id: '16:9', label: 'Paisagem (16:9)', prompt: '16:9 horizontal' },
] as const satisfies readonly Option[];

export const SHOT_TYPES = [
  { id: 'portrait', label: 'Retrato (rosto e ombros)', prompt: 'head-and-shoulders portrait, looking at the camera' },
  { id: 'half-body', label: 'Meio corpo', prompt: 'waist-up shot' },
  { id: 'full-body', label: 'Corpo inteiro', prompt: 'full-body shot' },
  { id: 'candid', label: 'Espontânea', prompt: 'candid moment, natural pose' },
] as const satisfies readonly Option[];

// ---------------------------------------------------------------------------
// Conteúdo e afiliados
// ---------------------------------------------------------------------------

export const CONTENT_CATEGORIES = [
  { id: 'feed-post', label: 'Post de feed', prompt: '' },
  { id: 'carousel', label: 'Carrossel', prompt: '' },
  { id: 'story', label: 'Story', prompt: '' },
  { id: 'reel-cover', label: 'Capa de Reels', prompt: '' },
  { id: 'ad', label: 'Publi / anúncio', prompt: '' },
  { id: 'profile', label: 'Foto de perfil', prompt: '' },
  { id: 'thumbnail', label: 'Thumbnail', prompt: '' },
  { id: 'other', label: 'Outro', prompt: '' },
] as const satisfies readonly Option[];

export const CONTENT_STATUSES = [
  { id: 'draft', label: 'Rascunho', prompt: '' },
  { id: 'in_production', label: 'Em produção', prompt: '' },
  { id: 'done', label: 'Concluído', prompt: '' },
  { id: 'archived', label: 'Arquivado', prompt: '' },
] as const satisfies readonly Option[];

export const CAMPAIGN_CATEGORIES = [
  { id: 'fashion', label: 'Moda e acessórios', prompt: '' },
  { id: 'beauty', label: 'Beleza e cuidados', prompt: '' },
  { id: 'tech', label: 'Tecnologia', prompt: '' },
  { id: 'home', label: 'Casa', prompt: '' },
  { id: 'fitness', label: 'Fitness e esportes', prompt: '' },
  { id: 'food', label: 'Alimentos e bebidas', prompt: '' },
  { id: 'travel', label: 'Viagem', prompt: '' },
  { id: 'courses', label: 'Cursos e infoprodutos', prompt: '' },
  { id: 'finance', label: 'Finanças', prompt: '' },
  { id: 'games', label: 'Games', prompt: '' },
  { id: 'pets', label: 'Pets', prompt: '' },
  { id: 'other', label: 'Outra', prompt: '' },
] as const satisfies readonly Option[];

export const CAMPAIGN_STATUSES = [
  { id: 'planned', label: 'Planejada', prompt: '' },
  { id: 'in_production', label: 'Em produção', prompt: '' },
  { id: 'published', label: 'Publicada', prompt: '' },
  { id: 'ended', label: 'Encerrada', prompt: '' },
] as const satisfies readonly Option[];

export const INFLUENCER_STATUSES = [
  { id: 'active', label: 'Ativo', prompt: '' },
  { id: 'archived', label: 'Arquivado', prompt: '' },
] as const satisfies readonly Option[];

// ---------------------------------------------------------------------------
// Preferências
// ---------------------------------------------------------------------------

export const THEMES = [
  { id: 'dark', label: 'Escuro', prompt: '' },
  { id: 'light', label: 'Claro', prompt: '' },
  { id: 'system', label: 'Sistema', prompt: '' },
] as const satisfies readonly Option[];

export const ACCENTS = [
  { id: 'electric-blue', label: 'Azul elétrico', prompt: '', hex: '#2E7BFF' },
  { id: 'cyan', label: 'Ciano', prompt: '', hex: '#06B6D4' },
  { id: 'violet', label: 'Violeta', prompt: '', hex: '#7C5CFF' },
  { id: 'emerald', label: 'Esmeralda', prompt: '', hex: '#10B981' },
] as const satisfies readonly Option[];

export const IMAGE_PROVIDERS = [
  { id: 'gemini', label: 'Google Gemini (imagem)', prompt: '' },
  { id: 'openai', label: 'OpenAI Images', prompt: '' },
] as const satisfies readonly Option[];
