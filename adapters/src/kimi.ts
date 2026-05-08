import OpenAI from 'openai';
import { AIAdapter, AdapterConfig, Message, AdapterResponse } from './types';

export class KimiAdapter implements AIAdapter {
  name = 'kimi';
  displayName = 'Kimi';
  description = 'Moonshot Kimi API adapter (OpenAI-compatible)';

  private client: OpenAI | null = null;
  private model: string = 'moonshot-v1-8k';

  async initialize(config: AdapterConfig): Promise<void> {
    if (!config.apiKey) {
      throw new Error('Kimi adapter requires an API key');
    }
    this.client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: 'https://api.moonshot.cn/v1',
    });
    if (config.model) {
      this.model = config.model;
    }
  }

  async sendMessage(messages: Message[]): Promise<AdapterResponse> {
    if (!this.client) {
      throw new Error('Kimi adapter not initialized');
    }

    const response = await this.client.chat.completions.create({
      model: this.model,
      messages: messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
    });

    const content = response.choices[0]?.message?.content || '';

    return {
      content,
      usage: response.usage
        ? {
            prompt: response.usage.prompt_tokens,
            completion: response.usage.completion_tokens,
            total: response.usage.total_tokens,
          }
        : undefined,
    };
  }

  async dispose(): Promise<void> {
    this.client = null;
  }
}
