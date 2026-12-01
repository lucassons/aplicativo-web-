import { buildIdentitySheet, buildImagePrompt } from '../../shared/prompt';
import { checkTextSafety } from '../../shared/safety';
import type { GenerationRequest } from '../../shared/schemas';
import type { AppSettings, GenerationInfo } from '../../shared/types';
import { AppError, notFound } from '../lib/errors';
import { detectImage } from '../lib/imageInfo';
import type { ProviderRegistry } from '../providers';
import { ProviderError, type ReferenceImage } from '../providers/types';
import type { ContentsRepository } from '../repositories/contents';
import type { GenerationsRepository } from '../repositories/generations';
import type { InfluencersRepository } from '../repositories/influencers';
import { publicMedia, type MediaRepository } from '../repositories/media';
import type { SettingsRepository } from '../repositories/settings';
import type { StorageDriver } from '../storage/local';
import type { MediaService } from './media';

const PROVIDER_STATUS: Record<ProviderError['code'], 400 | 401 | 422 | 429 | 502 | 504> = {
  PROVIDER_AUTH: 502,
  PROVIDER_BLOCKED: 422,
  PROVIDER_RATE_LIMIT: 429,
  PROVIDER_BAD_REQUEST: 502,
  PROVIDER_BAD_RESPONSE: 502,
  PROVIDER_UNAVAILABLE: 502,
  PROVIDER_TIMEOUT: 504,
};

/**
 * Serviço de geração de imagens.
 *
 * Fluxo: ficha de identidade do personagem → prompt visual → (referências
 * autorizadas, se o modelo aceitar) → provedor configurado → validação do
 * arquivo → biblioteca privada → associação ao personagem / campanha / conteúdo.
 *
 * Se nenhum provedor estiver configurado, NADA é simulado: a requisição falha
 * com PROVIDER_NOT_CONFIGURED e a interface explica como configurar.
 */
export class GenerationService {
  constructor(
    private readonly deps: {
      influencers: InfluencersRepository;
      media: MediaRepository;
      contents: ContentsRepository;
      generations: GenerationsRepository;
      settings: SettingsRepository;
      providers: ProviderRegistry;
      mediaService: MediaService;
      storage: StorageDriver;
      timeoutMs: number;
    },
  ) {}

  async generate(req: GenerationRequest) {
    const { influencers, media, contents, generations, settings, providers, mediaService, storage } = this.deps;
    const appSettings: AppSettings = settings.get();
    const provider = providers.active(appSettings);
    if (!provider) {
      throw new AppError(
        503,
        'PROVIDER_NOT_CONFIGURED',
        'A geração de imagens ainda não está configurada. Defina a chave do provedor no servidor (ex.: GEMINI_API_KEY) e selecione-o em Configurações.',
      );
    }

    const influencer = influencers.get(req.influencerId);
    if (!influencer) throw notFound('Personagem');
    if (influencer.status === 'archived') {
      throw new AppError(409, 'INFLUENCER_ARCHIVED', 'Restaure o personagem antes de gerar novas imagens.');
    }
    mediaService.assertLinks(null, req.campaignId);
    if (req.contentId && !contents.get(req.contentId)) throw notFound('Conteúdo');

    const safety = checkTextSafety(req.scene, influencer.freeDescription, influencer.identityNotes, influencer.bio);
    if (!safety.ok) throw new AppError(422, 'UNSAFE_CONTENT', safety.reason!);

    // Referências autorizadas (e a imagem principal), apenas se o modelo aceitar.
    const references: ReferenceImage[] = [];
    if (req.useReferences && provider.supportsReferences && provider.maxReferences > 0) {
      for (const ref of media.referencesFor(influencer.id, influencer.mainImageId, provider.maxReferences)) {
        try {
          references.push({ mimeType: ref.mimeType, data: await storage.get(ref.storageKey) });
        } catch {
          /* arquivo ausente: ignora esta referência */
        }
      }
    }

    const prompt = buildImagePrompt({
      character: influencer,
      scene: req.scene,
      aspectRatio: req.aspectRatio,
      referenceCount: references.length,
    });

    const generationId = generations.start(influencer.id, provider.id, provider.model, prompt);
    try {
      const result = await provider.generate({
        prompt,
        aspectRatio: req.aspectRatio,
        references,
        signal: AbortSignal.timeout(this.deps.timeoutMs),
      });
      if (!detectImage(result.data)) {
        throw new ProviderError('PROVIDER_BAD_RESPONSE', 'O provedor retornou um arquivo que não é uma imagem válida.');
      }

      const generation: GenerationInfo = {
        provider: provider.id,
        model: result.model,
        prompt,
        aspectRatio: req.aspectRatio,
        referenceCount: references.length,
        identitySnapshot: {
          generationId,
          scene: req.scene,
          sheet: buildIdentitySheet(influencer, references.length),
          note: result.note ?? null,
        },
      };
      const record = await mediaService.store(result.data, {
        kind: 'generated',
        influencerId: influencer.id,
        campaignId: req.campaignId,
        generation,
      });
      generations.succeed(generationId, record.id);

      if (req.setAsMain || !influencer.mainImageId) influencers.setMainImage(influencer.id, record.id);
      if (req.contentId) contents.update(req.contentId, { mediaId: record.id });

      return { media: publicMedia(record), generationId, referencesUsed: references.length };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido';
      generations.fail(generationId, message);
      if (err instanceof ProviderError) {
        throw new AppError(PROVIDER_STATUS[err.code], err.code, err.message);
      }
      throw err;
    }
  }
}
