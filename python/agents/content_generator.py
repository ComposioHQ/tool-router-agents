import asyncio
import os
from claude_agent_sdk import query, ClaudeAgentOptions
from composio import Composio
from dotenv import load_dotenv
from utils.message_formatter import format_message

load_dotenv()

async def main():
    composio = Composio(api_key=os.getenv("COMPOSIO_API_KEY"))
    mcp_server = composio.experimental.tool_router.create_session(user_id=os.getenv("USER_ID"),
    toolkits=[
        {'toolkit':'veo', 'auth_config':os.getenv('VEO_AUTH_CONFIG_ID')}
    ])
    session_id = mcp_server.get('session_id')
    url = mcp_server.get('url')

    print('session_id:', session_id)
    print('url:', url)

    if not session_id or not url:
        raise ValueError("Session ID or URL not found")

    options = ClaudeAgentOptions(
        system_prompt="""
        You are a content creator agent. Your job is to create content for the following platforms:
        - Twitter
        - LinkedIn
        - Instagram
        - TikTok

        Use the tool router tools to research about the given topic and get complete context and link it to the product given to you and generate content based on it.
        Generate a video with Veo 3 and generate copy that should go along with the video.
        All of this should then go in a Notion Page.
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
        prompt="Generate content for the given topic: AI Generated videos with Sora 2. Don't post anything on these platforms, just create a new notion page and write the content in it.",
        options=options
    ):
        formatted = format_message(message)
        if formatted:
            print(formatted)


asyncio.run(main())