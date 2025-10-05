"""Message formatter for Claude Agent SDK - makes output readable."""

import json


class Colors:
    BLUE = '\033[94m'
    CYAN = '\033[96m'
    GREEN = '\033[92m'
    YELLOW = '\033[93m'
    RED = '\033[91m'
    BOLD = '\033[1m'
    END = '\033[0m'
    GRAY = '\033[90m'


def format_message(message):
    """Format a message for readable output."""
    msg_type = type(message).__name__
    
    if 'SystemMessage' in msg_type:
        return ""  # Skip system messages by default
    
    elif 'AssistantMessage' in msg_type:
        return _format_assistant(message)
    
    elif 'UserMessage' in msg_type:
        return _format_user(message)
    
    elif 'ResultMessage' in msg_type:
        return _format_result(message)
    
    return ""


def _format_assistant(message):
    """Format assistant messages."""
    if not hasattr(message, 'content'):
        return ""
    
    content = message.content if isinstance(message.content, list) else [message.content]
    output = []
    
    for block in content:
        block_type = type(block).__name__
        
        if 'TextBlock' in block_type:
            text = getattr(block, 'text', str(block))
            output.append(f"\n{Colors.BOLD}{Colors.BLUE}🤖 Assistant:{Colors.END}")
            output.append(f"{Colors.GRAY}{'─' * 80}{Colors.END}")
            output.append(f"{text}")
            output.append(f"{Colors.GRAY}{'─' * 80}{Colors.END}\n")
        
        elif 'ToolUseBlock' in block_type:
            tool_name = getattr(block, 'name', 'Unknown')
            tool_input = getattr(block, 'input', {})
            
            output.append(f"\n{Colors.BOLD}{Colors.YELLOW}🔧 Tool Call: {Colors.CYAN}{tool_name}{Colors.END}")
            output.append(f"{Colors.GRAY}{'─' * 80}{Colors.END}")
            
            if tool_input:
                # Show key parameters only
                for key, value in list(tool_input.items())[:5]:
                    val_str = str(value)[:100]
                    output.append(f"  {Colors.CYAN}{key}{Colors.END}: {val_str}")
            
            output.append(f"{Colors.GRAY}{'─' * 80}{Colors.END}\n")
    
    return "\n".join(output) if output else ""


def _format_user(message):
    """Format user messages (tool results)."""
    if not hasattr(message, 'content'):
        return ""
    
    content = message.content if isinstance(message.content, list) else [message.content]
    output = []
    
    for block in content:
        block_type = type(block).__name__
        
        if 'ToolResultBlock' in block_type:
            result_content = getattr(block, 'content', [])
            is_error = getattr(block, 'is_error', False)
            
            status_color = Colors.RED if is_error else Colors.GREEN
            status_icon = "❌" if is_error else "✅"
            
            output.append(f"\n{Colors.BOLD}{status_color}{status_icon} Tool Output:{Colors.END}")
            output.append(f"{Colors.GRAY}{'─' * 80}{Colors.END}")
            
            # Handle the content
            if isinstance(result_content, list) and len(result_content) > 0:
                for item in result_content:
                    if isinstance(item, dict) and 'text' in item:
                        text = item['text']
                        try:
                            json_data = json.loads(text)
                            # Show the actual JSON data
                            formatted_json = json.dumps(json_data, indent=2)
                            # Truncate if too long
                            if len(formatted_json) > 1000:
                                output.append(formatted_json[:1000])
                                output.append(f"{Colors.GRAY}... (truncated, {len(formatted_json)} total chars){Colors.END}")
                            else:
                                output.append(formatted_json)
                        except:
                            # Not JSON, show raw text
                            if len(text) > 500:
                                output.append(text[:500])
                                output.append(f"{Colors.GRAY}... (truncated){Colors.END}")
                            else:
                                output.append(text)
            elif result_content:
                # Show whatever content there is
                output.append(str(result_content)[:500])
            
            output.append(f"{Colors.GRAY}{'─' * 80}{Colors.END}\n")
    
    return "\n".join(output) if output else ""


def _format_result(message):
    """Format final result."""
    output = [
        f"\n{Colors.BOLD}{Colors.GREEN}{'=' * 80}",
        f"✨ COMPLETED{Colors.END}",
        f"{Colors.GREEN}{'=' * 80}{Colors.END}\n"
    ]
    
    if hasattr(message, 'duration_ms'):
        output.append(f"⏱️  Duration: {message.duration_ms / 1000:.2f}s")
    
    if hasattr(message, 'total_cost_usd'):
        output.append(f"💰 Cost: ${message.total_cost_usd:.4f}")
    
    if hasattr(message, 'result'):
        output.append(f"\n{Colors.BOLD}Result:{Colors.END}")
        output.append(f"{Colors.GRAY}{'─' * 80}{Colors.END}")
        result_text = str(message.result)
        if len(result_text) > 500:
            output.append(result_text[:500] + f"\n{Colors.GRAY}... (truncated){Colors.END}")
        else:
            output.append(result_text)
    
    output.append(f"\n{Colors.GREEN}{'=' * 80}{Colors.END}\n")
    return "\n".join(output)


def _summarize_json(data):
    """Summarize JSON data."""
    if not isinstance(data, dict):
        return str(data)[:200]
    
    output = []
    
    if 'data' in data:
        d = data['data']
        
        if isinstance(d, dict):
            # Tool search results
            if 'main_tools' in d:
                output.append(f"{Colors.BOLD}Tools Found:{Colors.END}")
                for tool in d.get('main_tools', [])[:2]:
                    name = tool.get('tool_slug', 'N/A')
                    output.append(f"  • {Colors.CYAN}{name}{Colors.END}")
            
            # Tool execution results
            elif 'results' in d:
                success = d.get('success_count', 0)
                errors = d.get('error_count', 0)
                output.append(f"{Colors.GREEN}✓ Success: {success}{Colors.END}  {Colors.RED}✗ Errors: {errors}{Colors.END}")
            
            # Connection status
            elif 'connection_statuses' in d:
                output.append(f"{Colors.BOLD}Connections:{Colors.END}")
                for conn in d.get('connection_statuses', []):
                    toolkit = conn.get('toolkit', 'N/A')
                    active = conn.get('active_connection', False)
                    status = Colors.GREEN + "✓" if active else Colors.RED + "✗"
                    output.append(f"  {status} {toolkit}{Colors.END}")
    
    if not output:
        # Generic summary
        output.append(json.dumps(data, indent=2)[:300] + "...")
    
    return "\n".join(output)

