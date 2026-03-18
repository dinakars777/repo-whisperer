# repo-whisperer 🪄

[![npm version](https://img.shields.io/npm/v/@dinakars777/repo-whisperer.svg?style=flat-square)](https://www.npmjs.com/package/@dinakars777/repo-whisperer)
[![npm downloads](https://img.shields.io/npm/dm/@dinakars777/repo-whisperer.svg?style=flat-square)](https://www.npmjs.com/package/@dinakars777/repo-whisperer)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

> Instantly generate perfect AI context instructions by analyzing your repository DNA.

AI coding assistants drop into your codebase completely blind to your team's conventions. They hallucinate imports, mix React paradigms, and output code that doesn't match your stack. **repo-whisperer** analyzes your project and generates a strict `.cursorrules` (or `AI_INSTRUCTIONS.md`) file so every AI agent that touches your code instantly adopts your project's soul.

## Features

- 🔍 Detects frameworks, testing tools, and styling libraries from your `package.json`
- 🗂️ Analyzes `tsconfig.json` and folder structure (App Router vs Pages, monorepos)
- 🤖 Synthesizes opinionated AI instructions via `gpt-4o`
- 📝 Writes rules to `.cursorrules` or any custom filename

## Quick Start

```bash
npx @dinakars777/repo-whisperer
```

Or install globally:

```bash
npm install -g @dinakars777/repo-whisperer
cd my-nextjs-project
whisper
```

## Setup

Requires an OpenAI API key. You'll be prompted if it's not set:

```bash
export OPENAI_API_KEY="sk-your-key"
```

## Options

| Flag | Description | Default |
|---|---|---|
| `-o, --output <filename>` | Output filename for the rules | `.cursorrules` |

```bash
whisper --output AI_INSTRUCTIONS.md
```

## How It Works

1. Scans your dependency tree to identify your stack (React, Next.js, Vue, NestJS, Tailwind, etc.)
2. Analyzes `tsconfig.json` and directory structure
3. Feeds this "Repository DNA" to `gpt-4o` to synthesize strict, opinionated instructions
4. Writes the rules file to your repo

## Tech Stack

| Package | Purpose |
|---|---|
| `openai` | GPT-4o synthesis |
| `commander` | CLI argument parsing |
| TypeScript | Type-safe implementation |

## License

MIT
