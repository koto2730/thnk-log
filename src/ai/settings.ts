import * as SecureStore from 'expo-secure-store';
import type { AiProvider, AiProviderConfig, AiSettings } from './types';

const KEYS = {
  activeProvider: 'ai_active_provider',
  openaiKey: 'ai_openai_key',
  openaiModel: 'ai_openai_model',
  anthropicKey: 'ai_anthropic_key',
  anthropicModel: 'ai_anthropic_model',
  googleKey: 'ai_google_key',
  googleModel: 'ai_google_model',
} as const;

// Anthropic's current model id is confirmed as of this build; OpenAI/Google model
// names churn too fast to hardcode safely (verified: Gemini 2.0 was already
// deprecated in favor of 3.x within months), so those are left for the user to
// fill in themselves, with an example shown only as placeholder text.
const DEFAULT_ANTHROPIC_MODEL = 'claude-haiku-4-5-20251001';

export async function getAiSettings(): Promise<AiSettings> {
  const [activeProvider, openaiKey, openaiModel, anthropicKey, anthropicModel, googleKey, googleModel] =
    await Promise.all([
      SecureStore.getItemAsync(KEYS.activeProvider),
      SecureStore.getItemAsync(KEYS.openaiKey),
      SecureStore.getItemAsync(KEYS.openaiModel),
      SecureStore.getItemAsync(KEYS.anthropicKey),
      SecureStore.getItemAsync(KEYS.anthropicModel),
      SecureStore.getItemAsync(KEYS.googleKey),
      SecureStore.getItemAsync(KEYS.googleModel),
    ]);

  return {
    activeProvider: (activeProvider as AiProvider | null) ?? null,
    openai: { apiKey: openaiKey ?? '', model: openaiModel ?? '' },
    anthropic: { apiKey: anthropicKey ?? '', model: anthropicModel ?? DEFAULT_ANTHROPIC_MODEL },
    google: { apiKey: googleKey ?? '', model: googleModel ?? '' },
  };
}

export async function saveAiSettings(settings: AiSettings): Promise<void> {
  const setOrDelete = (key: string, value: string) =>
    value ? SecureStore.setItemAsync(key, value) : SecureStore.deleteItemAsync(key);

  await Promise.all([
    settings.activeProvider
      ? SecureStore.setItemAsync(KEYS.activeProvider, settings.activeProvider)
      : SecureStore.deleteItemAsync(KEYS.activeProvider),
    setOrDelete(KEYS.openaiKey, settings.openai.apiKey),
    setOrDelete(KEYS.openaiModel, settings.openai.model),
    setOrDelete(KEYS.anthropicKey, settings.anthropic.apiKey),
    setOrDelete(KEYS.anthropicModel, settings.anthropic.model),
    setOrDelete(KEYS.googleKey, settings.google.apiKey),
    setOrDelete(KEYS.googleModel, settings.google.model),
  ]);
}

export function getActiveProviderConfig(settings: AiSettings): AiProviderConfig | null {
  if (!settings.activeProvider) return null;
  return settings[settings.activeProvider];
}
