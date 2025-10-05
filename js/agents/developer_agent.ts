import { query } from '@anthropic-ai/claude-agent-sdk';
import { Composio } from '@composio/core';
import * as dotenv from 'dotenv';
import { formatMessage } from './utils/message_formatter.js';

dotenv.config();

async function main() {
  const composio = new Composio({ apiKey: process.env.COMPOSIO_API_KEY });
  
  const session = await composio.experimental.toolRouter.createSession(
    process.env.USER_ID!,
    {
      toolkits: []
    }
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
      Inside this repository, I'm creating ai agents with claude agents sdk and composio's tool router.
      I need you to create 5 more agents in typescript and create a pull request to the main branch with the requested changes.
      Refer the other agents for the structure and format.
    `,
    options: {
      systemPrompt: `
        You are a software developer agent working at Composio. Each repository has a README.md file that describes the project.
        You will be given tasks and your job is to complete it, then create a branch and open a pull request to the main branch with the requested changes.
        Use the tool router tools to complete the task given to you.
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

