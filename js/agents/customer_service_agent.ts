import { query } from '@anthropic-ai/claude-agent-sdk';
import { Composio } from '@composio/core';
import * as dotenv from 'dotenv';
import { formatMessage } from './utils/message_formatter.js';

dotenv.config();

async function main() {
  const composio = new Composio({ apiKey: process.env.COMPOSIO_API_KEY });
  
  const session = await composio.experimental.toolRouter.createSession(
    process.env.USER_ID!
  );
  
  const sessionId = session.sessionId;
  const url = session.url;

  console.log('session_id:', sessionId);
  console.log('url:', url);

  if (!sessionId || !url) {
    throw new Error('Session ID or URL not found');
  }

  for await (const message of query({
    prompt: `
      I want to understand how i can build my first ai agent with openai agents sdk and composio.
      Can you help me with this?
    `,
    options: {
      systemPrompt: `
      You are a customer service agent. Your job is to help the user with their queries.
      Use the tool router tools to complete the task given to you. Refer to the following urls for any questions.
      Refer these docs for any questions. Don't fetch all the links, fetch only the relevant documents based on the user's query.

      - [Quickstart](https://docs.composio.dev/docs/quickstart.mdx): Add authenticated tool-calling to any LLM agent in three steps.
      - [Configuration](https://docs.composio.dev/docs/configuration.mdx)
      - [Providers](https://docs.composio.dev/docs/providers.mdx)
      - [Executing Tools](https://docs.composio.dev/docs/executing-tools.mdx): Learn how to execute Composio's tools with different providers and frameworks
      - [Authenticating Tools](https://docs.composio.dev/docs/authenticating-tools.mdx): Learn how to authenticate tools
      - [Fetching and Filtering Tools](https://docs.composio.dev/docs/fetching-tools.mdx): Learn how to fetch and filter Composio's tools and toolkits
      - [Modifying tool schemas](https://docs.composio.dev/docs/modifying-tool-schemas): Learn how to use schema modifiers to transform tool schemas before they are seen by agents.
      - [Modifying tool inputs](https://docs.composio.dev/docs/modifying-tool-inputs): Learn how to use before execution modifiers to modify tool arguments before execution.
      - [Modifying tool outputs](https://docs.composio.dev/docs/modifying-tool-outputs): Learn how to use after execution modifiers to transform tool results after execution.
      - [Creating custom tools](https://docs.composio.dev/docs/custom-tools.mdx): Learn how to extend Composio's toolkits with your own tools
      - [Custom Auth Configs](https://docs.composio.dev/docs/custom-auth-configs.mdx): Guide to using customizing auth configs for a toolkit
      - [Programmatic Auth Configs](https://docs.composio.dev/docs/programmatic-auth-configs.mdx): Guide to creating auth configs programmatically
      - [Custom Auth Parameters](https://docs.composio.dev/docs/custom-auth-params.mdx): Guide to injecting custom credentials in headers or parameters for a toolkit
      - [Using Triggers](https://docs.composio.dev/docs/using-triggers.mdx): Send payloads to your system based on external events
      - [OpenAI Providers](https://docs.composio.dev/providers/openai.mdx)
      - [Anthropic Provider](https://docs.composio.dev/providers/anthropic.mdx)
      - [LangGraph Provider](https://docs.composio.dev/providers/langgraph.mdx)
      - [CrewAI Provider](https://docs.composio.dev/providers/crewai.mdx)
      - [Vercel AI SDK Provider](https://docs.composio.dev/providers/vercel.mdx)
      - [Google ADK Provider](https://docs.composio.dev/providers/google-adk.mdx)
      - [OpenAI Agents Provider](https://docs.composio.dev/providers/openai-agents.mdx)
      - [Mastra Provider](https://docs.composio.dev/providers/mastra.mdx)
      - [Custom Providers](https://docs.composio.dev/toolsets/custom.mdx)

      Try to be as helpful as possible. 
      `,
      permissionMode: 'bypassPermissions',
      cwd: './',
      mcpServers: {
        'tool-router': {
          type: 'http',
          url: url,
        }
      },
    }
  })) {
    const formatted = formatMessage(message);
    if (formatted) {
      console.log(formatted);
    }
  }
}

main();

