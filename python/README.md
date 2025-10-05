# Tool Router Agents - Python

AI agents built with [Composio's Tool Router](https://docs.composio.dev/docs/tool-router/quick-start.md) in Python.

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- [Composio API Key](https://app.composio.dev)
- [Anthropic API Key](https://console.anthropic.com/)

### Installation

```bash
# Using uv (recommended)
uv sync

# Or using pip
pip install -r requirements.txt
```

### Configuration

Create a `.env` file:

```bash
cp .env.example .env
```

Add your credentials:

```env
COMPOSIO_API_KEY=your_composio_api_key_here
USER_ID=your_email@example.com
```

## 🤖 Running the Agents

### Content Generator Agent
Creates social media content with AI-generated videos.

```bash
python agents/content_generator.py
```

### Customer Service Agent
Helps with Composio documentation and integration queries.

```bash
python agents/customer_service_agent.py
```

### Developer Agent
Autonomous coding agent that creates branches and opens PRs.

```bash
python agents/developer_agent.py
```

### Twitter Lead Generation Agent
Extracts and enriches Twitter leads into Google Sheets.

```bash
python agents/twitter_lead_gen_agent.py
```

### Deep Research Agent
Researches topics and creates detailed reports in Google Docs.

```bash
python agents/deep_research_agent.py
```

### Fullstack Developer Agent
Builds fullstack apps with Supabase and Next.js, can deploy to Vercel.

```bash
python agents/fullstack_developer_agent.py
```

## 📁 Project Structure

```
python/
├── agents/
│   ├── content_generator.py
│   ├── customer_service_agent.py
│   ├── developer_agent.py
│   ├── twitter_lead_gen_agent.py
│   ├── deep_research_agent.py
│   ├── fullstack_developer_agent.py
│   └── utils/
│       └── message_formatter.py
├── pyproject.toml
└── uv.lock
```

## 💻 Usage Example

```python
import asyncio
from claude_agent_sdk import query, ClaudeAgentOptions
from composio import Composio
from dotenv import load_dotenv

load_dotenv()

async def main():
    composio = Composio(api_key=os.getenv("COMPOSIO_API_KEY"))
    session = composio.experimental.tool_router.create_session(
        user_id=os.getenv("USER_ID")
    )
    
    options = ClaudeAgentOptions(
        system_prompt="Your agent instructions",
        permission_mode='bypassPermissions',
        mcp_servers={
            "tool-router": {'type': 'http', 'url': session.get('url')}
        }
    )
    
    async for message in query(prompt="Your task", options=options):
        print(message)

asyncio.run(main())
```

## 📚 Resources

- [Composio Tool Router](https://docs.composio.dev/docs/tool-router/quick-start.md)
- [Claude Agent SDK - Python](https://docs.claude.com/en/api/agent-sdk/python)
- [Composio Documentation](https://docs.composio.dev)
- [Composio GitHub](https://github.com/composiohq/composio)

