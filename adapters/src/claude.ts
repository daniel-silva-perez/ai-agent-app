import Anthropic from '@anthropic-ai/sdk';
import { AIAdapter, AdapterConfig, Message, AdapterResponse } from './types';

export class ClaudeAdapter implements AIAdapter {
  name = 'claude';
  displayName = 'Claude';
  description = 'Anthropic Claude API adapter';

  private client: Anthropic | null = null;
  private model: string = 'claude-sonnet-4-20250514';

  async initialize(config: AdapterConfig): Promise<void> {
    if (!config.apiKey) {
      throw new Error('Claude adapter requires an API key');
    }
    this.client = new Anthropic({ apiKey: config.apiKey });
    if (config.model) {
      this.model = config.model;
    }
  }

  async sendMessage(messages: Message[]): Promise<AdapterResponse> {
    if (!this.client) {
      throw new Error('Claude adapter not initialized');
    }

    // Separate system message from conversation messages
    let systemPrompt: string | undefined;
    const conversationMessages: Anthropic.Messages.MessageParam[] = [];

    for (const msg of messages) {
      if (msg.role === 'system') {
        systemPrompt = msg.content;
      } else {
        conversationMessages.push({
          role: msg.role,
          content: msg.content,
        });
      }
    }

    const response = await this.client.messages.create({
      model: this.model,
      max_tokens: 4096,
      system: systemPrompt,
      messages: conversationMessages,
    });

    const content = response.content
      .filter((block): block is Anthropic.Messages.TextBlock => block.type === 'text')
      .map((block) => block.text)
      .join('');

    return {
      content,
      usage: response.usage
        ? {
            prompt: response.usage.input_tokens,
            completion: response.usage.output_tokens,
            total: response.usage.input_tokens + response.usage.output_tokens,
          }
        : undefined,
    };
  }

  async dispose(): Promise<void> {
    this.client = null;
  }
}
