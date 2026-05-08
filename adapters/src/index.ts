export * from './types';
export { ClaudeAdapter } from './claude';
export { OpenAIAdapter } from './openai';
export { GeminiAdapter } from './gemini';
export { KimiAdapter } from './kimi';

import { ClaudeAdapter } from './claude';
import { OpenAIAdapter } from './openai';
import { GeminiAdapter } from './gemini';
import { KimiAdapter } from './kimi';
import { AIAdapter, AdapterConfig } from './types';

/**
 * Factory function to create an adapter instance by name.
 */
export function createAdapter(name: string, config: AdapterConfig): AIAdapter {
  switch (name.toLowerCase()) {
    case 'claude':
      return new ClaudeAdapter();
    case 'openai':
      return new OpenAIAdapter();
    case 'gemini':
      return new GeminiAdapter();
    case 'kimi':
      return new KimiAdapter();
    default:
      throw new Error(
        `Unknown adapter: "${name}". Available adapters: claude, openai, gemini, kimi`
      );
  }
}

/**
 * List all available adapter names and their descriptions.
 */
export function listAdapters(): { name: string; displayName: string; description: string }[] {
  return [
    { name: 'claude', displayName: 'Claude', description: 'Anthropic Claude API adapter' },
    { name: 'openai', displayName: 'OpenAI', description: 'OpenAI GPT API adapter' },
    { name: 'gemini', displayName: 'Gemini', description: 'Google Gemini API adapter' },
    { name: 'kimi', displayName: 'Kimi', description: 'Moonshot Kimi API adapter (OpenAI-compatible)' },
  ];
}
