export type AiProvider = 'openai' | 'anthropic' | 'google';

export type AiProviderConfig = {
  apiKey: string;
  model: string;
};

export type AiSettings = {
  activeProvider: AiProvider | null;
  openai: AiProviderConfig;
  anthropic: AiProviderConfig;
  google: AiProviderConfig;
};
