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
      toolkits: [
        { toolkit: 'veo', authConfigId: process.env.VEO_AUTH_CONFIG_ID }
      ]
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
    prompt: "Generate content for the given topic: AI Generated videos with Sora 2. Don't post anything on these platforms, just create a new notion page and write the content in it.",
    options: {
      systemPrompt: `
        You are a content creator agent. Your job is to create content for the following platforms:
        - Twitter
        - LinkedIn
        - Instagram
        - TikTok

        Use the tool router tools to research about the given topic and get complete context and link it to the product given to you and generate content based on it.
        Generate a video with Veo 3 and generate copy that should go along with the video.
        All of this should then go in a Notion Page.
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

