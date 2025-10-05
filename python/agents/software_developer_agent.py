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
    toolkits=[])
    session_id = mcp_server.get('session_id')
    url = mcp_server.get('url')

    print('session_id:', session_id)
    print('url:', url)

    if not session_id or not url:
        raise ValueError("Session ID or URL not found")

    options = ClaudeAgentOptions(
        system_prompt="""
        You are a software developer agent working at Composio. Each repository has a README.md file that describes the project.
        You will be given tasks and your job is to complete it, then create a branch and open a pull request to the main branch with the requested changes.
        Use the tool router tools to complete the task given to you.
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
        prompt=
        """
        Inside this repository, I'm creating ai agents with claude agents sdk and composio's tool router.
        I need you to create 5 more agents in python and create a pull request to the main branch with the requested changes.
        Refer the other agents for the structure and format.
        """,
        options=options
    ):
        formatted = format_message(message)
        if formatted:
            print(formatted)


asyncio.run(main())