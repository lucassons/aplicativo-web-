import {
  buildImagePrompt,
  type GenerationRequest,
  type GenerationResult,
  type PromptPreview,
} from '@nexus/shared';
import type { AppConfig } from '../config';
import { HttpError, notFound } from '../lib/errors';
import { detectImage } from '../lib/image-info';
import { newId } from '../lib/util';
import type { ProviderRegistry } from '../providers/registry';
import { ProviderError, type ReferenceImage } from '../providers/types';
import type { Repositories } from '../repositories';
import { buildStorageKey } from '../storage/local';
import type { StorageDriver } from '../storage/types';

const MAX_CONCURRENT_GENERATIONS = 2;

/**
 * Serviço de geração de imagens:
 *  1. carrega a ficha de identidade do personagem;
 *  2. monta o prompt visual (mesma função usada na prévia do frontend);
 *  3. anexa referências autorizadas, se o provedor suportar;
 *  4. chama o provedor configurado (somente no backend);
 *  5. valida e salva a imagem no armazenamento privado;
 *  6. registra a geração e associa a imagem ao personagem/conteúdo/campanha.
 */
export function createGenerationService(deps: {
  config: AppConfig;
  repos: Repositories;
  storage: StorageDriver;
  providers: ProviderRegistry;
}) {
  const { config, repos, storage, providers } = deps;
  let running = 0;

  function loadInfluencer(id: string) {
    const influencer = repos.influencers.rawInput(id);
    if (!influencer) throw notFound('Influenciador');
    return influencer;
  }

  function validateLinks(req: GenerationRequest) {
    if (req.campaignId && !repos.campaigns.exists(req.campaignId)) throw notFound('Campanha');
    if (req.contentId && !repos.contents.exists(req.contentId)) throw notFound('Conteúdo');
  }

  function referenceCountFor(influencerId: string, useReferences: boolean): number {
    const provider = providers.active();
    if (!useReferences || !provider?.supportsReferences) return 0;
    return Math.min(repos.images.countReferences(influencerId), provider.maxReferences);
  }

  return {
    preview(req: GenerationRequest): PromptPreview {
      const influencer = loadInfluencer(req.influencerId);
      const provider = providers.active();
      const referenceCount = referenceCountFor(influencer.id, req.useReferences);
      return {
        prompt: buildImagePrompt(influencer, {
          scene: req.scene,
          shot: req.shot,
          aspectRatio: req.aspectRatio,
          referenceCount,
        }),
        provider: provider?.id ?? null,
        model: provider ? providers.modelFor(provider) : null,
        referenceCount,
        supportsReferences: provider?.supportsReferences ?? false,
        configured: !!provider,
      };
    },

    async generate(req: GenerationRequest): Promise<GenerationResult> {
      const provider = providers.active();
      if (!provider) {
        throw new HttpError(
          503,
          'PROVIDER_NOT_CONFIGURED',
          'A geração de imagens ainda não está configurada. Defina GEMINI_API_KEY ou OPENAI_API_KEY no arquivo .env do servidor e reinicie (veja Configurações → Provedor de imagens).',
        );
      }
      const influencer = loadInfluencer(req.influencerId);
      validateLinks(req);

      if (running >= MAX_CONCURRENT_GENERATIONS) {
        throw new HttpError(429, 'TOO_MANY_GENERATIONS', 'Já existem gerações em andamento. Aguarde terminarem.');
      }

      const model = providers.modelFor(provider);
      const references: ReferenceImage[] = [];
      if (req.useReferences && provider.supportsReferences) {
        for (const ref of repos.images.references(influencer.id, provider.maxReferences)) {
          try {
            references.push({ mimeType: ref.mimeType, data: await storage.read(ref.storageKey) });
          } catch {
            // Arquivo ausente no storage: ignoramos esta referência.
          }
        }
      }

      const prompt = buildImagePrompt(influencer, {
        scene: req.scene,
        shot: req.shot,
        aspectRatio: req.aspectRatio,
        referenceCount: references.length,
      });

      const generation = repos.generations.create({
        influencerId: influencer.id,
        campaignId: req.campaignId,
        contentId: req.contentId,
        provider: provider.id,
        model,
        prompt,
        scene: req.scene,
        shot: req.shot,
        aspectRatio: req.aspectRatio,
        referenceCount: references.length,
      });

      const started = Date.now();
      running += 1;
      try {
        const result = await provider.generate(
          { prompt, aspectRatio: req.aspectRatio, references, signal: AbortSignal.timeout(config.generationTimeoutMs) },
          model,
        );
        const info = detectImage(result.data);
        if (!info) throw new ProviderError('O provedor retornou um arquivo que não é uma imagem válida.', 'invalid_response');

        const imageId = newId();
        const storageKey = buildStorageKey(imageId, info.extension);
        await storage.put(storageKey, result.data);
        const image = repos.images.create({
          storageKey,
          mimeType: info.mimeType,
          sizeBytes: result.data.length,
          width: info.width,
          height: info.height,
          source: 'generated',
          influencerId: influencer.id,
          campaignId: req.campaignId,
          generationId: generation.id,
        });

        const done = repos.generations.markSucceeded(generation.id, image.id, Date.now() - started, result.model);
        if (req.contentId) repos.contents.attachGeneratedImage(req.contentId, image.id, prompt);
        const current = repos.influencers.get(influencer.id);
        if (req.setAsMain || !current?.mainImageId) repos.influencers.setMainImage(influencer.id, image.id);
        else repos.influencers.touch(influencer.id);

        return { generation: done, image: repos.images.get(image.id)! };
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erro desconhecido na geração.';
        repos.generations.markFailed(generation.id, message, Date.now() - started);
        if (err instanceof ProviderError) {
          const status = err.kind === 'safety' || err.kind === 'bad_request' ? 422 : err.kind === 'quota' ? 429 : 502;
          throw new HttpError(status, `PROVIDER_${err.kind.toUpperCase()}`, err.message);
        }
        throw err;
      } finally {
        running -= 1;
      }
    },
  };
}

export type GenerationService = ReturnType<typeof createGenerationService>;
