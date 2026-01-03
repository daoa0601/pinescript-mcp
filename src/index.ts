#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { registerGenerationTools } from "./tools/generation.js";
import { registerValidationTools } from "./tools/validation.js";
import { registerDeploymentTools } from "./tools/deployment.js";
import { registerWebhookTools } from "./tools/webhook.js";

// Create MCP server instance
const server = new McpServer({
  name: "tradingview-pinescript-mcp",
  version: "1.0.0",
});

// Register all tool categories
registerGenerationTools(server);
registerValidationTools(server);
registerDeploymentTools(server);
registerWebhookTools(server);

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("TradingView PineScript MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
