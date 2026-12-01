import type { ImageProviderId } from '../../shared/options';
import type { AppSettings, ProviderStatus } from '../../shared/types';
import type { AppConfig } from '../config';
import { GeminiProvider } from './gemini';
import { OpenAIProvider } from './openai';
import type { FetchLike, ImageProvider } from './types';

export interface ProviderRegistry {
  /** Provedor ativo conforme as configurações, ou null se não houver chave/seleção. */
  active(settings: AppSettings): ImageProvider | null;
  /** Instancia um provedor específico (null quando a chave não está configurada). */
  get(id: Exclude<ImageProviderId, 'none'>, settings: AppSettings): ImageProvider | null;
  status(settings: AppSettings): ProviderStatus[];
}

const hint = (key: string | null) => (key ? `••••${key.slice(-4)}` : null);

export function createProviderRegistry(config: AppConfig, fetchImpl: FetchLike = fetch): ProviderRegistry {
  const get: ProviderRegistry['get'] = (id, settings) => {
    if (id === 'gemini') {
      if (!config.gemini.apiKey) return null;
      return new GeminiProvider(config.gemini.apiKey, settings.geminiModel || config.gemini.model, config.gemini.baseUrl, fetchImpl);
    }
    if (id === 'openai') {
      if (!config.openai.apiKey) return null;
      return new OpenAIProvider(config.openai.apiKey, settings.openaiModel || config.openai.model, config.openai.baseUrl, fetchImpl);
    }
    return null;
  };

  return {
    get,
    active(settings) {
      if (settings.imageProvider === 'none') return null;
      return get(settings.imageProvider, settings);
    },
    status(settings) {
      const geminiModel = settings.geminiModel || config.gemini.model;
      const openaiModel = settings.openaiModel || config.openai.model;
      return [
        {
          id: 'gemini',
          name: 'Google Gemini / Imagen',
          configured: Boolean(config.gemini.apiKey),
          keyHint: hint(config.gemini.apiKey),
          envVar: 'GEMINI_API_KEY',
          model: geminiModel,
          supportsReferences: !geminiModel.startsWith('imagen'),
          active: settings.imageProvider === 'gemini',
        },
        {
          id: 'openai',
          name: 'OpenAI Images',
          configured: Boolean(config.openai.apiKey),
          keyHint: hint(config.openai.apiKey),
          envVar: 'OPENAI_API_KEY',
          model: openaiModel,
          supportsReferences: openaiModel.startsWith('gpt-image'),
          active: settings.imageProvider === 'openai',
        },
      ];
    },
  };
}

/** Provedor padrão: IMAGE_PROVIDER, ou o primeiro com chave configurada. */
export function defaultProviderId(config: AppConfig, explicit: boolean): ImageProviderId {
  if (explicit) return config.defaultImageProvider;
  if (config.gemini.apiKey) return 'gemini';
  if (config.openai.apiKey) return 'openai';
  return 'none';
}
