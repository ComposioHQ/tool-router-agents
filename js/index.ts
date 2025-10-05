/**
 * Tool Router Agents - Main Entry Point
 * 
 * This file provides an overview of all available agents.
 * Run individual agents using npm scripts defined in package.json
 */

console.log(`
╔═══════════════════════════════════════════════════════════════════════════════╗
║                        Tool Router Agents - TypeScript                        ║
║                  Claude Agent SDK + Composio Tool Router                      ║
╚═══════════════════════════════════════════════════════════════════════════════╝

Available Agents:

1. 📝 Content Generator Agent
   Command: npm run content-generator
   Description: Creates content for social media platforms with AI-generated videos

2. 🤝 Customer Service Agent
   Command: npm run customer-service
   Description: Helps users with Composio documentation and integration queries

3. 👨‍💻 Developer Agent
   Command: npm run developer
   Description: Creates branches and opens PRs with requested changes

4. 🐦 Twitter Lead Generation Agent
   Command: npm run twitter-lead-gen
   Description: Generates leads from Twitter and creates outreach emails

Setup Instructions:
1. Copy .env.example to .env
2. Add your COMPOSIO_API_KEY and USER_ID
3. Run any agent using the commands above

For more information, see README.md
`);

