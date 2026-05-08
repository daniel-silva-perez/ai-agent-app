#!/usr/bin/env node
import { Command } from 'commander';
import { AIAgent } from './agent';

const program = new Command();
program.name('aicode').description('AI coding agent').version('1.0.0');

program
  .command('chat')
  .description('Start interactive chat')
  .option('-a, --adapter <adapter>', 'AI adapter', 'openai')
  .option('-m, --model <model>', 'Model name')
  .option('-k, --api-key <key>', 'API key')
  .action(async (options) => {
    const agent = new AIAgent({ adapter: options.adapter, apiKey: options.apiKey, model: options.model });
    await agent.initialize();
    await agent.startInteractive();
  });

program
  .command('run <prompt>')
  .description('Run a single prompt')
  .option('-a, --adapter <adapter>', 'AI adapter', 'openai')
  .option('-m, --model <model>', 'Model name')
  .option('-k, --api-key <key>', 'API key')
  .action(async (prompt, options) => {
    const agent = new AIAgent({ adapter: options.adapter, apiKey: options.apiKey, model: options.model });
    await agent.initialize();
    const response = await agent.sendMessage(prompt);
    console.log(response.content);
    process.exit(0);
  });

program.parse();
