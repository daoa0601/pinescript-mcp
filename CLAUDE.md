# CLAUDE.md - AI Agent Instructions for PineScript MCP Server

## Project Overview

This is an **MCP (Model Context Protocol) server** that provides PineScript v6 code generation and validation tools for TradingView. It enables Claude Desktop and Claude Code to help users create trading indicators and strategies.

## Quick Context

| Aspect | Details |
|--------|---------|
| **Language** | TypeScript (compiled to JavaScript) |
| **Runtime** | Node.js v18+ |
| **Protocol** | MCP (Model Context Protocol) |
| **Target Users** | TradingView users wanting to create PineScript code |
| **Output** | PineScript v6 code for indicators/strategies |

## Project Structure

```
pinescript-mcp/
├── src/
│   ├── index.ts              # MCP server entry point
│   ├── tools/
│   │   ├── generation.ts     # Code generation tools
│   │   ├── validation.ts     # Code validation tools
│   │   ├── deployment.ts     # Deployment helper tools
│   │   └── webhook.ts        # Webhook integration tools
│   ├── templates/
│   │   ├── index.ts          # Template exports
│   │   └── components/       # PineScript template files
│   │       ├── indicators/   # Indicator templates
│   │       ├── strategies/   # Strategy templates
│   │       ├── mean-reversion.pine
│   │       └── trend-following.pine
│   └── runtime/              # PineScript execution simulation
├── dist/                     # Compiled JavaScript (after build)
├── tests/                    # Test files (Vitest)
├── scripts/
│   └── build-release.sh      # Release packaging script
├── .claude/
│   ├── plugin.json           # Claude Code plugin manifest
│   └── skills/
│       └── pinescript-v6.md  # PineScript language reference
├── setup-mac.sh              # macOS auto-configuration
├── setup-windows.bat         # Windows auto-configuration
├── README.md                 # Developer documentation
├── README-USERS.md           # Non-technical user guide
├── INSTRUCTIONS.md           # Setup instructions
├── package.json
└── tsconfig.json
```

## Key Commands

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Run in development mode (with hot reload)
npm run dev

# Run tests
npm test
npm run test:run      # Single run
npm run test:watch    # Watch mode

# Create release package
npm run release

# Lint code
npm run lint
```

## Tool Architecture

The MCP server exposes these tool categories:

### Generation Tools (`src/tools/generation.ts`)
- `generate_indicator` - Create indicators from descriptions
- `generate_strategy` - Create backtestable strategies
- `modify_script` - Analyze modification requests
- `explain_script` - Explain existing code

### Validation Tools (`src/tools/validation.ts`)
- `validate_pinescript` - Syntax and best practice checks
- `analyze_complexity` - Resource usage analysis
- `migrate_to_v6` - v5 to v6 migration

### Deployment Tools (`src/tools/deployment.ts`)
- `export_script` - Save to .pine file
- `generate_deployment_guide` - TradingView deployment steps
- `generate_testing_checklist` - Testing recommendations
- `analyze_backtest` - Strategy performance analysis

### Webhook Tools (`src/tools/webhook.ts`)
- `generate_alert_message` - Webhook message templates
- `generate_webhook_server` - Server boilerplate (Express/FastAPI/Flask)
- `generate_alert_condition` - alertcondition() code

## When Helping Users

### Setup Issues

1. **Check prerequisites**: Node.js v18+, npm v9+
2. **Verify config location**:
   - macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
   - Windows: `%APPDATA%\Claude\claude_desktop_config.json`
3. **Ensure absolute paths** in config
4. **Remind to restart Claude Desktop** after config changes

### Common Setup Problems

| Problem | Solution |
|---------|----------|
| Tools not appearing | Check config JSON syntax, restart Claude |
| "node not found" | Install Node.js from nodejs.org |
| "Cannot find module" | Run `npm install && npm run build` |
| Permission denied | Run `chmod +x` on shell scripts |

### Code Generation Requests

When users ask for PineScript code:
1. Use `generate_indicator` for visual tools (RSI, MACD, bands)
2. Use `generate_strategy` for trading logic with backtesting
3. Always generate **PineScript v6** (starts with `//@version=6`)
4. Use namespaced functions (`ta.rsi()` not `rsi()`)

### Validation Requests

When users share code:
1. Use `validate_pinescript` to check for errors
2. Use `analyze_complexity` for performance concerns
3. Use `migrate_to_v6` for older v5 scripts

## PineScript v6 Key Points

Essential syntax for code generation:

```pinescript
//@version=6
indicator("Name", overlay=true)  // or strategy()

// Inputs
length = input.int(14, "Length", minval=1)

// Calculations using ta.* namespace
rsi = ta.rsi(close, length)
[macd, signal, hist] = ta.macd(close, 12, 26, 9)

// Plots
plot(rsi, "RSI", color=color.blue)
plotshape(condition, style=shape.triangleup, location=location.belowbar)

// Strategy entries (strategies only)
strategy.entry("Long", strategy.long, when=longCondition)
strategy.exit("Exit", "Long", stop=stopPrice, limit=targetPrice)

// Multi-timeframe (always use lookahead_off)
htfClose = request.security(syminfo.tickerid, "D", close, lookahead=barmerge.lookahead_off)

// Alerts
alertcondition(condition, "Title", "Message with {{ticker}}")
```

## v6 vs v5 Changes

| v5 (Old) | v6 (Current) |
|----------|--------------|
| `study()` | `indicator()` |
| `security()` | `request.security()` |
| `na` for booleans | Booleans can't be na |
| `dynamic_requests=true` | Removed (always dynamic) |

## Testing Changes

After modifying tools:

```bash
# Run all tests
npm run test:run

# Run specific test file
npm test -- tests/unit/validation.test.ts

# Check TypeScript compiles
npm run build
```

## Creating Releases

For distribution to non-developers:

```bash
npm run release
# Creates: tradingview-pinescript-mcp-v1.0.0.zip
```

Release includes pre-built dist/, node_modules/, and setup scripts.

## Important Files to Know

| File | Purpose |
|------|---------|
| `src/index.ts` | MCP server initialization |
| `src/tools/*.ts` | Tool implementations |
| `src/templates/index.ts` | Code generation templates |
| `.claude/skills/pinescript-v6.md` | Language reference skill |
| `setup-mac.sh` | macOS auto-configuration |
| `setup-windows.bat` | Windows auto-configuration |

## Best Practices

1. **Always use v6 syntax** - Never generate v5 code
2. **Include resource limits** - `max_lines_count`, `max_labels_count`
3. **Avoid repainting** - Use `lookahead=barmerge.lookahead_off`
4. **Handle na values** - Use `nz()` or `na()` checks
5. **Section comments** - Organize code with clear sections
6. **Test on multiple timeframes** - Generated code should work universally

## Getting Help

- **PineScript Reference**: `.claude/skills/pinescript-v6.md`
- **User Guide**: `README-USERS.md`
- **Setup Guide**: `INSTRUCTIONS.md`
- **TradingView Docs**: https://www.tradingview.com/pine-script-docs/
