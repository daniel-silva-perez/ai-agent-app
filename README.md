# AI Agent

Codex/Claude Code-like terminal AI agent that integrates with multiple AI providers.

## Packages

| Package | Description |
|---------|-------------|
| `cli` | Terminal AI agent with interactive chat |
| `adapters` | Pluggable adapters for external AI tools |
| `desktop` | Electron GUI with chat + terminal |

## Supported AI Providers

- **Claude Code** — Anthropic Claude (via SDK, model: claude-sonnet-4-20250514)
- **Codex CLI** — OpenAI GPT-4o (via SDK)
- **Gemini CLI** — Google Gemini (via @google/generative-ai SDK)
- **Kimi Code** — Moonshot Kimi (OpenAI-compatible API)

## Features

- Interactive terminal UI with blessed
- Pluggable adapter architecture
- Project context awareness (file tree, package.json)
- Multi-turn conversation with history
- Safe command execution with confirmation guards
- File read/edit/search tools
- Desktop GUI with chat + integrated terminal

## Tech Stack

- **CLI:** Node.js + blessed terminal UI
- **Adapters:** Provider SDKs (@anthropic-ai/sdk, openai, @google/generative-ai)
- **Desktop:** Electron 33 with xterm.js

## Quick Start

### Prerequisites

- Node.js 20+
- pnpm 9.x

### 1. Install Dependencies

```bash
cd ai-agent-app
pnpm install
```

### 2. Set API Keys

```bash
export ANTHROPIC_API_KEY=sk-ant-...
export OPENAI_API_KEY=sk-...
export GOOGLE_API_KEY=...
export MOONSHOT_API_KEY=sk-...
```

### 3. Run CLI

```bash
# Interactive chat
cd cli && pnpm dev chat --adapter claude

# One-shot prompt
pnpm dev run "Explain this codebase" --adapter openai

# List available adapters
pnpm dev chat --help
```

### 4. Run Desktop

```bash
cd desktop && pnpm dev
```

## CLI Usage

```bash
# Interactive chat
npx aicode chat --adapter claude

# One-shot prompt
npx aicode run "Explain this codebase" --adapter openai

# List available adapters
npx aicode chat --help
```

## Desktop App

Electron GUI with chat interface and integrated xterm.js terminal for command execution.

## License

MIT
