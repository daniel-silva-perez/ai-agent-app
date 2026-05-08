import { createAdapter } from '@mono/ai-agent-adapters';
import { AIAdapter, AdapterConfig } from '@mono/ai-agent-adapters';
import * as fs from 'fs/promises';
import * as path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as readline from 'readline';

const execAsync = promisify(exec);

export interface AgentOptions {
  adapter: string;
  apiKey?: string;
  model?: string;
  projectPath?: string;
}

export class AIAgent {
  private adapter: AIAdapter;
  private messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }> = [];
  private projectPath: string;
  private context: string = '';
  private adapterConfig: AdapterConfig;

  constructor(options: AgentOptions) {
    this.projectPath = options.projectPath || process.cwd();
    this.adapterConfig = {
      apiKey: options.apiKey || process.env.AI_API_KEY,
      model: options.model,
    };
    this.adapter = createAdapter(options.adapter, this.adapterConfig);
  }

  async initialize(): Promise<void> {
    await this.adapter.initialize(this.adapterConfig);
    this.context = await this.gatherContext();
    if (this.context) {
      this.messages.push({ role: 'system', content: `Project context:\n${this.context}` });
    }
  }

  private async gatherContext(): Promise<string> {
    try {
      const entries = await fs.readdir(this.projectPath, { withFileTypes: true });
      const tree = entries.map(e => e.isDirectory() ? `📁 ${e.name}/` : `📄 ${e.name}`).join('\n');
      let context = `Current directory: ${this.projectPath}\n\nFiles:\n${tree}\n\n`;

      // Read package.json if exists
      try {
        const pkg = await fs.readFile(path.join(this.projectPath, 'package.json'), 'utf-8');
        const parsed = JSON.parse(pkg);
        context += `Project: ${parsed.name || 'unknown'}\n`;
        if (parsed.description) context += `Description: ${parsed.description}\n`;
      } catch { /* ignore */ }

      return context;
    } catch {
      return '';
    }
  }

  async sendMessage(content: string): Promise<{ content: string }> {
    this.messages.push({ role: 'user', content });
    const response = await this.adapter.sendMessage(this.messages);
    this.messages.push({ role: 'assistant', content: response.content });
    return response;
  }

  async startInteractive(): Promise<void> {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    console.log(`🤖 AI Agent (${this.adapter.displayName}) — Type /help for commands, /exit to quit\n`);

    const ask = () => {
      rl.question('> ', async (input) => {
        const trimmed = input.trim();
        if (!trimmed) { ask(); return; }

        if (trimmed === '/exit') { rl.close(); return; }
        if (trimmed === '/help') {
          console.log('Commands: /help, /exit, /context, /clear');
          ask(); return;
        }
        if (trimmed === '/context') { console.log(this.context); ask(); return; }
        if (trimmed === '/clear') { this.messages = []; console.log('History cleared.'); ask(); return; }

        try {
          process.stdout.write('🤖 ');
          const response = await this.sendMessage(trimmed);
          console.log(response.content);
        } catch (err) {
          console.error('Error:', err instanceof Error ? err.message : String(err));
        }
        console.log();
        ask();
      });
    };
    ask();
  }
}
