# TradingView PineScript MCP Server - Setup Instructions

## Overview

This is an MCP (Model Context Protocol) server that enables Claude to generate, validate, and assist with PineScript v6 code for TradingView. It provides tools for creating indicators, strategies, webhook integrations, and more.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation Methods](#installation-methods)
3. [Configuration](#configuration)
4. [Verification](#verification)
5. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software

| Software | Version | Purpose |
|----------|---------|---------|
| Node.js | v18+ (LTS recommended) | Runtime for MCP server |
| npm | v9+ | Package management |
| Claude Desktop | Latest | MCP client |

### Check Installation

```bash
# Check Node.js
node -v
# Expected: v18.x.x or higher

# Check npm
npm -v
# Expected: 9.x.x or higher
```

---

## Installation Methods

### Method 1: For Non-Developers (Pre-built Release)

1. **Download** the latest release `.zip` from GitHub Releases
2. **Extract** to a permanent location (e.g., `~/Applications/` or `C:\Programs\`)
3. **Run setup script**:
   - **macOS**: Open Terminal, run `bash /path/to/setup-mac.sh`
   - **Windows**: Double-click `setup-windows.bat`
4. **Restart Claude Desktop**

### Method 2: For Developers (From Source)

```bash
# Clone the repository
git clone <repository-url>
cd pinescript-mcp

# Install dependencies
npm install

# Build TypeScript
npm run build

# Verify build
ls dist/index.js
```

Then manually configure Claude Desktop (see [Configuration](#configuration)).

---

## Configuration

### Claude Desktop Configuration

The MCP server must be registered in Claude Desktop's configuration file.

#### Config File Locations

| Platform | Path |
|----------|------|
| macOS | `~/Library/Application Support/Claude/claude_desktop_config.json` |
| Windows | `%APPDATA%\Claude\claude_desktop_config.json` |

#### Configuration Format

```json
{
  "mcpServers": {
    "tradingview-pinescript": {
      "command": "node",
      "args": ["/absolute/path/to/pinescript-mcp/dist/index.js"]
    }
  }
}
```

**Important**: Use absolute paths, not relative paths.

#### Example Configurations

**macOS**:
```json
{
  "mcpServers": {
    "tradingview-pinescript": {
      "command": "node",
      "args": ["/Users/username/pinescript-mcp/dist/index.js"]
    }
  }
}
```

**Windows**:
```json
{
  "mcpServers": {
    "tradingview-pinescript": {
      "command": "node",
      "args": ["C:\\Users\\username\\pinescript-mcp\\dist\\index.js"]
    }
  }
}
```

### Claude Code Configuration

For use with Claude Code CLI, add to `.claude/settings.json` in your project:

```json
{
  "mcpServers": {
    "tradingview-pinescript": {
      "command": "node",
      "args": ["./pinescript-mcp/dist/index.js"]
    }
  }
}
```

---

## Verification

### Step 1: Check Server Starts

```bash
cd pinescript-mcp
node dist/index.js
# Should start without errors (will wait for MCP client connection)
# Press Ctrl+C to stop
```

### Step 2: Verify in Claude Desktop

1. Restart Claude Desktop completely (Cmd+Q / Alt+F4, then reopen)
2. Start a new conversation
3. Ask: "What PineScript tools do you have available?"
4. Claude should list tools like `generate_indicator`, `validate_pinescript`, etc.

### Step 3: Test a Tool

Ask Claude: "Create a simple RSI indicator for TradingView"

Expected: Claude uses `generate_indicator` tool and returns PineScript v6 code.

---

## Troubleshooting

### "Tools not showing in Claude"

1. **Verify config path**: Make sure `claude_desktop_config.json` is in the correct location
2. **Check JSON syntax**: Use a JSON validator to ensure valid JSON
3. **Verify absolute path**: The path to `dist/index.js` must be absolute
4. **Restart Claude Desktop**: Close completely and reopen

### "node not found"

Node.js is not in PATH. Solutions:
- **macOS**: Install via `brew install node` or download from nodejs.org
- **Windows**: Reinstall Node.js and check "Add to PATH" during installation

### "Cannot find module" errors

```bash
cd pinescript-mcp
npm install
npm run build
```

### "Permission denied" (macOS/Linux)

```bash
chmod +x setup-mac.sh
chmod +x scripts/build-release.sh
```

### Server crashes on startup

Check for syntax errors in the config:
```bash
# macOS
cat ~/Library/Application\ Support/Claude/claude_desktop_config.json | python -m json.tool

# Windows (PowerShell)
Get-Content $env:APPDATA\Claude\claude_desktop_config.json | ConvertFrom-Json
```

---

## Available Tools

Once configured, Claude has access to these tools:

| Tool | Purpose |
|------|---------|
| `generate_indicator` | Create PineScript v6 indicators |
| `generate_strategy` | Create backtestable strategies |
| `validate_pinescript` | Check code for errors |
| `migrate_to_v6` | Upgrade v5 scripts to v6 |
| `analyze_complexity` | Analyze resource usage |
| `export_script` | Save code to .pine file |
| `generate_deployment_guide` | Get deployment instructions |
| `generate_testing_checklist` | Create testing checklist |
| `analyze_backtest` | Analyze strategy results |
| `generate_alert_message` | Create webhook message templates |
| `generate_webhook_server` | Generate webhook receiver code |
| `generate_alert_condition` | Generate alertcondition() code |

---

## Building a Release

For maintainers creating distributable packages:

```bash
# Build and create release zip
npm run release

# Output: tradingview-pinescript-mcp-v1.0.0.zip
```

The release package includes:
- Pre-compiled `dist/` directory
- Production `node_modules/`
- Setup scripts for Mac and Windows
- User documentation

---

## Support

- **Issues**: Report on GitHub Issues
- **Documentation**: See README.md and README-USERS.md
- **PineScript Reference**: See `.claude/skills/pinescript-v6.md`
