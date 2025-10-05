/**
 * Message formatter for Claude Agent SDK - makes output readable.
 */

const Colors = {
  BLUE: '\x1b[94m',
  CYAN: '\x1b[96m',
  GREEN: '\x1b[92m',
  YELLOW: '\x1b[93m',
  RED: '\x1b[91m',
  BOLD: '\x1b[1m',
  END: '\x1b[0m',
  GRAY: '\x1b[90m',
} as const;

/**
 * Format a message for readable output.
 */
export function formatMessage(message: any): string {
  if (!message || !message.type) {
    return '';
  }

  const msgType = message.type;

  if (msgType === 'system') {
    return formatSystem(message);
  } else if (msgType === 'assistant') {
    return formatAssistant(message);
  } else if (msgType === 'user') {
    return formatUser(message);
  } else if (msgType === 'result') {
    return formatResult(message);
  } else if (msgType === 'stream_event') {
    return '';
  }

  return '';
}

/**
 * Format system messages.
 */
function formatSystem(message: any): string {
  if (message.subtype === 'init') {
    const output: string[] = [];
    output.push(`\n${Colors.BOLD}${Colors.CYAN}🚀 Session Started${Colors.END}`);
    output.push(`${Colors.GRAY}${'─'.repeat(80)}${Colors.END}`);
    output.push(`Session ID: ${message.session_id}`);
    output.push(`Model: ${message.model}`);
    output.push(`Permission Mode: ${message.permissionMode}`);
    if (message.mcp_servers && message.mcp_servers.length > 0) {
      output.push(`MCP Servers: ${message.mcp_servers.map((s: any) => s.name).join(', ')}`);
    }
    output.push(`${Colors.GRAY}${'─'.repeat(80)}${Colors.END}\n`);
    return output.join('\n');
  }
  return ''; // Skip other system messages
}

/**
 * Format assistant messages.
 */
function formatAssistant(message: any): string {
  if (!message.message || !message.message.content) {
    return '';
  }

  const content = Array.isArray(message.message.content) ? message.message.content : [message.message.content];
  const output: string[] = [];

  for (const block of content) {
    if (block.type === 'text') {
      const text = block.text || String(block);
      output.push(`\n${Colors.BOLD}${Colors.BLUE}🤖 Assistant:${Colors.END}`);
      output.push(`${Colors.GRAY}${'─'.repeat(80)}${Colors.END}`);
      output.push(text);
      output.push(`${Colors.GRAY}${'─'.repeat(80)}${Colors.END}\n`);
    } else if (block.type === 'tool_use') {
      const toolName = block.name || 'Unknown';
      const toolInput = block.input || {};

      output.push(`\n${Colors.BOLD}${Colors.YELLOW}🔧 Tool Call: ${Colors.CYAN}${toolName}${Colors.END}`);
      output.push(`${Colors.GRAY}${'─'.repeat(80)}${Colors.END}`);

      if (toolInput && typeof toolInput === 'object' && Object.keys(toolInput).length > 0) {
        // Show formatted JSON for better readability
        try {
          const formatted = JSON.stringify(toolInput, null, 2);
          if (formatted.length > 500) {
            output.push(formatted.substring(0, 500) + '...');
          } else {
            output.push(formatted);
          }
        } catch {
          // Fallback to key-value display
          const entries = Object.entries(toolInput).slice(0, 5);
          for (const [key, value] of entries) {
            let valStr: string;
            if (typeof value === 'object') {
              valStr = JSON.stringify(value).substring(0, 100);
            } else {
              valStr = String(value).substring(0, 100);
            }
            output.push(`  ${Colors.CYAN}${key}${Colors.END}: ${valStr}`);
          }
        }
      }

      output.push(`${Colors.GRAY}${'─'.repeat(80)}${Colors.END}\n`);
    }
  }

  return output.length > 0 ? output.join('\n') : '';
}

/**
 * Format user messages (tool results).
 */
function formatUser(message: any): string {
  if (!message.message || !message.message.content) {
    return '';
  }

  const content = Array.isArray(message.message.content) ? message.message.content : [message.message.content];
  const output: string[] = [];

  for (const block of content) {
    if (block.type === 'tool_result') {
      const resultContent = block.content || [];
      const isError = block.is_error || false;

      const statusColor = isError ? Colors.RED : Colors.GREEN;
      const statusIcon = isError ? '❌' : '✅';

      output.push(`\n${Colors.BOLD}${statusColor}${statusIcon} Tool Output:${Colors.END}`);
      output.push(`${Colors.GRAY}${'─'.repeat(80)}${Colors.END}`);

      // Handle the content
      if (Array.isArray(resultContent) && resultContent.length > 0) {
        for (const item of resultContent) {
          if (typeof item === 'object' && item.type === 'text' && item.text) {
            const text = item.text;
            try {
              const jsonData = JSON.parse(text);
              // Show the actual JSON data
              let formattedJson = JSON.stringify(jsonData, null, 2);
              // Truncate if too long
              if (formattedJson.length > 1000) {
                output.push(formattedJson.substring(0, 1000));
                output.push(`${Colors.GRAY}... (truncated, ${formattedJson.length} total chars)${Colors.END}`);
              } else {
                output.push(formattedJson);
              }
            } catch {
              // Not JSON, show raw text
              if (text.length > 500) {
                output.push(text.substring(0, 500));
                output.push(`${Colors.GRAY}... (truncated)${Colors.END}`);
              } else {
                output.push(text);
              }
            }
          } else if (typeof item === 'string') {
            output.push(item.substring(0, 500));
          }
        }
      } else if (typeof resultContent === 'string') {
        output.push(resultContent.substring(0, 500));
      }

      output.push(`${Colors.GRAY}${'─'.repeat(80)}${Colors.END}\n`);
    }
  }

  return output.length > 0 ? output.join('\n') : '';
}

/**
 * Format final result.
 */
function formatResult(message: any): string {
  const isError = message.subtype && message.subtype.includes('error');
  const statusColor = isError ? Colors.RED : Colors.GREEN;
  const statusIcon = isError ? '❌' : '✨';
  const statusText = isError ? 'FAILED' : 'COMPLETED';

  const output: string[] = [
    `\n${Colors.BOLD}${statusColor}${'='.repeat(80)}`,
    `${statusIcon} ${statusText}${Colors.END}`,
    `${statusColor}${'='.repeat(80)}${Colors.END}\n`,
  ];

  if (message.duration_ms) {
    output.push(`⏱️  Duration: ${(message.duration_ms / 1000).toFixed(2)}s`);
  }

  if (message.num_turns !== undefined) {
    output.push(`🔄 Turns: ${message.num_turns}`);
  }

  if (message.total_cost_usd !== undefined) {
    output.push(`💰 Cost: $${message.total_cost_usd.toFixed(4)}`);
  }

  if (message.usage) {
    output.push(`📊 Tokens: ${message.usage.input_tokens} in / ${message.usage.output_tokens} out`);
  }

  if (message.result) {
    output.push(`\n${Colors.BOLD}Result:${Colors.END}`);
    output.push(`${Colors.GRAY}${'─'.repeat(80)}${Colors.END}`);
    const resultText = String(message.result);
    if (resultText.length > 500) {
      output.push(resultText.substring(0, 500) + `\n${Colors.GRAY}... (truncated)${Colors.END}`);
    } else {
      output.push(resultText);
    }
  }

  output.push(`\n${statusColor}${'='.repeat(80)}${Colors.END}\n`);
  return output.join('\n');
}

