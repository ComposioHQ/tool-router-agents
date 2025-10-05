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
    prompt: "Generate leads from my twitter feed",
    options: {
      systemPrompt: `
        You are a twitter lead generation agent. Your job is to go through the twitter feed, 
        look at the usernames of the users, enrich the data based on their profile bio and tweets.
        If the username contains their real name then search on the web to enrich the data.
        Put all of the leads and their data in a new Google Sheet. 
        I also want you to add a column in the google sheet with a draft for outreach email.
        Based on your research, write a nice personal outreach email for each lead, don't send it, just write it in the google sheet.
        Do not ask questions to the user, just do the task. You have full permissions to the tool router.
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

