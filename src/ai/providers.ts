import type { AiProvider, AiProviderConfig } from './types';

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = await response.json();
    return body?.error?.message ?? body?.message ?? response.statusText;
  } catch {
    return response.statusText || `HTTP ${response.status}`;
  }
}

async function callAnthropic(config: AiProviderConfig, prompt: string): Promise<string> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': config.apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: config.model,
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!response.ok) throw new Error(await readErrorMessage(response));
  const data = await response.json();
  const text = data?.content?.find((block: { type: string }) => block.type === 'text')?.text;
  if (!text) throw new Error('Anthropic API returned no text content');
  return text;
}

async function callOpenAi(config: AiProviderConfig, prompt: string): Promise<string> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!response.ok) throw new Error(await readErrorMessage(response));
  const data = await response.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error('OpenAI API returned no message content');
  return text;
}

async function callGoogle(config: AiProviderConfig, prompt: string): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    config.model
  )}:generateContent?key=${encodeURIComponent(config.apiKey)}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  });
  if (!response.ok) throw new Error(await readErrorMessage(response));
  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini API returned no text content');
  return text;
}

export async function generateText(provider: AiProvider, config: AiProviderConfig, prompt: string): Promise<string> {
  if (!config.apiKey) throw new Error('API key is not configured');
  if (!config.model) throw new Error('Model name is not configured');

  switch (provider) {
    case 'anthropic':
      return callAnthropic(config, prompt);
    case 'openai':
      return callOpenAi(config, prompt);
    case 'google':
      return callGoogle(config, prompt);
  }
}
