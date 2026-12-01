import type { ProviderId, ProviderStatus } from '@nexus/shared';
import type { AppConfig } from '../config';
import type { SettingsRepo } from '../repositories/settings';
import { maskSecret } from '../lib/util';
import { createGeminiProvider } from './gemini';
import { createOpenAiProvider } from './openai';
import type { FetchLike, ImageProvider } from './types';

export const SETTINGS_PROVIDER_KEY = 'image.provider';
export const settingsModelKey = (id: ProviderId) => `image.model.${id}`;

/**
 * Registro dos provedores disponíveis e regra de escolha do provedor ativo:
 *  1. provedor escolhido em Configurações (se tiver chave);
 *  2. IMAGE_PROVIDER do .env (se tiver chave; "none" desativa a geração);
 *  3. primeiro provedor com chave configurada.
 */
export function createProviderRegistry(config: AppConfig, settings: SettingsRepo, fetchImpl: FetchLike = fetch) {
  const providers: ImageProvider[] = [
    createGeminiProvider(config.gemini.apiKey, fetchImpl),
    createOpenAiProvider(config.openai.apiKey, config.openai.quality, fetchImpl),
  ];
  const envModels: Record<ProviderId, string | null> = { gemini: config.gemini.model, openai: config.openai.model };

  const byId = (id: ProviderId | null | undefined) => providers.find((p) => p.id === id);

  function modelFor(provider: ImageProvider): string {
    return settings.get<string | null>(settingsModelKey(provider.id), null) || envModels[provider.id] || provider.defaultModel;
  }

  function selected(): ProviderId | null {
    return settings.get<ProviderId | null>(SETTINGS_PROVIDER_KEY, null);
  }

  function active(): ImageProvider | null {
    if (config.imageProvider === 'none') return null;
    const chosen = byId(selected());
    if (chosen?.apiKey) return chosen;
    const fromEnv = byId(config.imageProvider as ProviderId | null);
    if (fromEnv?.apiKey) return fromEnv;
    return providers.find((p) => p.apiKey) ?? null;
  }

  return {
    all: () => providers,
    get: (id: ProviderId) => byId(id) ?? null,
    active,
    selected,
    modelFor,
    disabledByEnv: () => config.imageProvider === 'none',
    status(): ProviderStatus[] {
      const current = active();
      return providers.map((p) => ({
        id: p.id,
        name: p.name,
        configured: !!p.apiKey,
        keyHint: maskSecret(p.apiKey),
        envVar: p.envVar,
        modelEnvVar: p.modelEnvVar,
        model: modelFor(p),
        defaultModel: p.defaultModel,
        supportsReferences: p.supportsReferences,
        maxReferences: p.maxReferences,
        docsUrl: p.docsUrl,
        active: current?.id === p.id,
      }));
    },
  };
}

export type ProviderRegistry = ReturnType<typeof createProviderRegistry>;
