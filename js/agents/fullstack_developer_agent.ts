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
      I want to build a fullstack app with Supabase and Next.js that allows users to create polls and surveys.
    `,
    options: {
      systemPrompt: `
        You are a fullstack developer agent. Your job is to build a fullstack apps.
        Use Supabase for the backend database and Next.js for the frontend.
        You should also deploy on Vercel if the user asks for it.
        Use the tool router tools to complete the task given to you and you have full authorization to use the tools.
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

