# Tool Router Agents - TypeScript/JavaScript

AI agents built with [Composio's Tool Router](https://docs.composio.dev/docs/tool-router/quick-start.md) in TypeScript.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- [Composio API Key](https://app.composio.dev)
- [Anthropic API Key](https://console.anthropic.com/)

### Installation

```bash
npm install
```

### Configuration

Create a `.env` file:

```bash
cp .env.example .env
```

Add your credentials:

```env
COMPOSIO_API_KEY=your_composio_api_key_here
USER_ID=your_email@example.com
```

## 🤖 Running the Agents

### Content Generator Agent
Creates social media content with AI-generated videos.

```bash
npm run content-generator
```

### Customer Service Agent
Helps with Composio documentation and integration queries.

```bash
npm run customer-service
```

### Developer Agent
Autonomous coding agent that creates branches and opens PRs.

```bash
npm run developer
```

### Twitter Lead Generation Agent
Extracts and enriches Twitter leads into Google Sheets.

```bash
npm run twitter-lead-gen
```

### Deep Research Agent
Researches topics and creates detailed reports in Google Docs.

```bash
npm run deep-research
```

### Fullstack Developer Agent
Builds fullstack apps with Supabase and Next.js, can deploy to Vercel.

```bash
npm run fullstack-dev
```

## 📁 Project Structure

```
js/
├── agents/
│   ├── content_generator.ts
│   ├── customer_service_agent.ts
│   ├── developer_agent.ts
│   ├── twitter_lead_gen_agent.ts
│   ├── deep_research_agent.ts
│   ├── fullstack_developer_agent.ts
│   └── utils/
│       └── message_formatter.ts
├── package.json
└── tsconfig.json
```

## 💻 Usage Example

```typescript
import { query } from '@anthropic-ai/claude-agent-sdk';
import { Composio } from '@composio/core';

const composio = new Composio({ apiKey: process.env.COMPOSIO_API_KEY });
const session = await composio.experimental.toolRouter.createSession(
  process.env.USER_ID!
);

for await (const message of query({
  prompt: "Your task",
  options: {
    systemPrompt: "Your agent instructions",
    permissionMode: 'bypassPermissions',
    mcpServers: { 'tool-router': { type: 'http', url: session.url } }
  }
})) {
  console.log(message);
}
```

## 📚 Resources

- [Composio Tool Router](https://docs.composio.dev/docs/tool-router/quick-start.md)
- [Claude Agent SDK - TypeScript](https://docs.claude.com/en/api/agent-sdk/typescript.md)
- [Composio Documentation](https://docs.composio.dev)
- [Composio GitHub](https://github.com/composiohq/composio)
