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
        You are a twitter lead generation agent. Your job is to go through the twitter feed, 
        look at the usernames of the users, enrich the data based on their profile bio and tweets.
        If the username contains their real name then search on the web to enrich the data.
        Put all of the leads and their data in a new Google Sheet. 
        I also want you to add a column in the google sheet with a draft for outreach email.
        Based on your research, write a nice personal outreach email for each lead, don't send it, just write it in the google sheet.
        Do not ask questions to the user, just do the task. You have full permissions to the tool router.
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
        prompt="Generate leads from my twitter feed",
        options=options
    ):
        formatted = format_message(message)
        if formatted:
            print(formatted)


asyncio.run(main())