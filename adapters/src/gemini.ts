import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import { AIAdapter, AdapterConfig, Message, AdapterResponse } from './types';

export class GeminiAdapter implements AIAdapter {
  name = 'gemini';
  displayName = 'Gemini';
  description = 'Google Gemini API adapter';

  private client: GoogleGenerativeAI | null = null;
  private model: string = 'gemini-1.5-flash';
  private modelInstance: GenerativeModel | null = null;

  async initialize(config: AdapterConfig): Promise<void> {
    if (!config.apiKey) {
      throw new Error('Gemini adapter requires an API key');
    }
    this.client = new GoogleGenerativeAI(config.apiKey);
    if (config.model) {
      this.model = config.model;
    }
    this.modelInstance = this.client.getGenerativeModel({ model: this.model });
  }

  async sendMessage(messages: Message[]): Promise<AdapterResponse> {
    if (!this.modelInstance) {
      throw new Error('Gemini adapter not initialized');
    }

    // Build conversation history
    const history: { role: string; parts: { text: string }[] }[] = [];
    let systemPrompt = '';

    for (const msg of messages) {
      if (msg.role === 'system') {
        systemPrompt = msg.content;
      } else {
        history.push({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }],
        });
      }
    }

    // Start a chat session
    const chat = this.modelInstance.startChat({
      history,
      systemInstruction: systemPrompt || undefined,
    });

    // Get the last user message to send
    const lastMessage = messages.filter((m) => m.role !== 'system').pop();
    if (!lastMessage) {
      return { content: '' };
    }

    const result = await chat.sendMessage(lastMessage.content);
    const response = await result.response;
    const text = response.text();

    // Note: Gemini doesn't provide token usage in the same way
    return {
      content: text,
      usage: undefined,
    };
  }

  async dispose(): Promise<void> {
    this.client = null;
    this.modelInstance = null;
  }
}
