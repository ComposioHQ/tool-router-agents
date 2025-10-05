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
        I want to understand how i can build my first ai agent with openai agents sdk and composio.
        Can you help me with this?
        """,
        options=options
    ):
        formatted = format_message(message)
        if formatted:
            print(formatted)


asyncio.run(main())