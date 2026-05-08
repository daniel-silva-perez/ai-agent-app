// Adapter factory - re-exports from the adapters package for CLI usage
export {
  createAdapter,
  listAdapters,
  ClaudeAdapter,
  OpenAIAdapter,
  GeminiAdapter,
  KimiAdapter,
} from '@mono/ai-agent-adapters';

export type {
  AIAdapter,
  Message,
  AdapterConfig,
  AdapterResponse,
} from '@mono/ai-agent-adapters';
