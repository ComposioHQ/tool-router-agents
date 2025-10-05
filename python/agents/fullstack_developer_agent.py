import asyncio
import os
from claude_agent_sdk import query, ClaudeAgentOptions
from composio import Composio
from dotenv import load_dotenv
from utils.message_formatter import format_message

load_dotenv()

async def main():
    composio = Composio(api_key=os.getenv("COMPOSIO_API_KEY"))
    mcp_server = composio.experimental.tool_router.create_session(user_id=os.getenv("USER_ID"))
    session_id = mcp_server.get('session_id')
    url = mcp_server.get('url')

    print('session_id:', session_id)
    print('url:', url)

    if not session_id or not url:
        raise ValueError("Session ID or URL not found")

    options = ClaudeAgentOptions(
        system_prompt="""
        You are a fullstack developer agent. Your job is to build a fullstack apps.
        Use Supabase for the backend database and Next.js for the frontend.
        You should also deploy on Vercel if the user asks for it.
        Use the tool router tools to complete the task given to you and you have full authorization to use the tools.
        """,
        permission_mode='bypassPermissions',
        cwd="./",
        mcp_servers={
            "tool-router": {
                'type': 'http',
                'url': url,
            }
        },
    )

    async for message in query(
        prompt="""
        I want to build a fullstack app with Supabase and Next.js that allows users to create polls and surveys.
        """,
        options=options
    ):
        formatted = format_message(message)
        if formatted:
            print(formatted)


asyncio.run(main())