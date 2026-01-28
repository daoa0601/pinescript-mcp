# TradingView PineScript MCP Server

An MCP (Model Context Protocol) server that enables Claude to generate, validate, and assist with deploying PineScript v6 code for TradingView.

## Features

- **Code Generation**: Generate PineScript v6 indicators and strategies from natural language descriptions
- **Syntax Validation**: Validate code for errors before deployment
- **v5 to v6 Migration**: Automatically upgrade older PineScript versions
- **Backtest Analysis**: Analyze trading strategy performance from screenshot descriptions
- **Webhook Integration**: Generate TradingView alert messages and webhook server boilerplate

## Installation

```bash
# Clone or download the project
cd tradingview-pinescript-mcp

# Install dependencies
npm install

# Build the project
npm run build

# Test the server
npm run dev
```

## Configuration

### Claude Desktop

Add to your `~/.claude.json`:

```json
{
  "mcpServers": {
    "tradingview-pinescript": {
      "command": "node",
      "args": ["/path/to/tradingview-pinescript-mcp/dist/index.js"]
    }
  }
}
```

### Claude Code

Add to your project's `.claude/settings.json`:

```json
{
  "mcpServers": {
    "tradingview-pinescript": {
      "command": "node",
      "args": ["./tradingview-pinescript-mcp/dist/index.js"]
    }
  }
}
```

## Available Tools

### Code Generation

#### `generate_indicator`
Generate a PineScript v6 indicator from a description.

```json
{
  "name": "RSI Divergence",
  "description": "Detect bullish and bearish RSI divergences",
  "overlay": false,
  "plotType": "line"
}
```

#### `generate_strategy`
Generate a backtestable PineScript v6 strategy.

```json
{
  "name": "MA Crossover Strategy",
  "description": "Simple moving average crossover",
  "entryCondition": "Fast MA crosses above slow MA",
  "exitCondition": "Fast MA crosses below slow MA",
  "direction": "both",
  "stopLoss": { "type": "percent", "value": 2 }
}
```

#### `modify_script`
Modify or extend existing PineScript code.

#### `explain_script`
Get a detailed explanation of what PineScript code does.

### Validation

#### `validate_pinescript`
Check code for syntax errors and best practices.

```json
{
  "code": "//@version=6\nindicator(\"Test\")",
  "strictMode": true
}
```

#### `analyze_complexity`
Analyze code complexity and resource usage (arrays, lines, labels, etc.).

#### `migrate_to_v6`
Migrate PineScript v5 code to v6 with automatic fixes.

### Deployment

#### `export_script`
Save PineScript code to a `.pine` file.

#### `generate_deployment_guide`
Get step-by-step manual deployment instructions.

#### `generate_testing_checklist`
Generate a comprehensive testing checklist for your script.

#### `analyze_backtest`
Analyze backtest results from a screenshot description.

### Webhook Integration

#### `generate_alert_message`
Generate TradingView alert message templates for webhooks.

```json
{
  "signalType": "entry_long",
  "format": "json",
  "includeFields": {
    "ticker": true,
    "price": true,
    "time": true
  }
}
```

#### `generate_webhook_server`
Generate boilerplate for a webhook server (Express, FastAPI, or Flask).

```json
{
  "framework": "express",
  "port": 3000,
  "features": {
    "authentication": "apiKey",
    "logging": true,
    "persistence": "json"
  }
}
```

#### `generate_alert_condition`
Generate PineScript alertcondition() code for webhook integration.

## Example Usage

### Generate an RSI Indicator

```
User: Create a PineScript indicator that shows RSI with overbought/oversold zones

Claude: [Uses generate_indicator tool]
```

### Validate and Deploy

```
User: Validate this PineScript code and tell me how to deploy it

Claude: [Uses validate_pinescript and generate_deployment_guide tools]
```

### Set Up Webhook Alerts

```
User: I want to receive Telegram notifications when my strategy signals

Claude: [Uses generate_webhook_server with telegramNotify enabled]
```

## Important Notes

### TradingView Terms of Service

This MCP server is designed for **manual deployment only**. TradingView's Terms of Service prohibit:

- Automated browser scripts
- Data scraping
- Programmatic injection of code

Always deploy your scripts manually by copying code to the Pine Editor.

### PineScript v6 Features

This server generates PineScript v6 code, which includes:

- Dynamic `request.*()` calls (no `dynamic_requests` parameter needed)
- Strict boolean types (no `na` for booleans)
- No scope count limits
- New `bid`/`ask` variables (on tick timeframe)

### Disclaimer

- Depending on how complicated the stratgies are, the generation will not work completely correct. Always vet the output made by agents in comparison to the strategy in question

## Development

```bash
# Run in development mode
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

## License

MIT
