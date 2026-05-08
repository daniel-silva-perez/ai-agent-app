export interface AIAdapter {
  name: string;
  displayName: string;
  description: string;
  initialize(config: AdapterConfig): Promise<void>;
  sendMessage(messages: Message[]): Promise<AdapterResponse>;
  dispose(): Promise<void>;
}

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AdapterConfig {
  apiKey?: string;
  model?: string;
  baseUrl?: string;
}

export interface AdapterResponse {
  content: string;
  usage?: {
    prompt: number;
    completion: number;
    total: number;
  };
}
