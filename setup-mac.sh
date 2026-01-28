#!/bin/bash
# setup-mac.sh - Auto-configure PineScript MCP for Claude Desktop on macOS
set -e

echo "TradingView PineScript MCP - macOS Setup"
echo "========================================="
echo ""

# Get the installation directory (where this script is located)
INSTALL_DIR="$(cd "$(dirname "$0")" && pwd)"
CONFIG_DIR="$HOME/Library/Application Support/Claude"
CONFIG_FILE="$CONFIG_DIR/claude_desktop_config.json"

# Step 1: Check for Node.js
echo "Checking prerequisites..."
if ! command -v node &> /dev/null; then
    echo ""
    echo "Node.js not found."
    echo ""
    echo "Please install Node.js first:"
    echo "  1. Go to https://nodejs.org"
    echo "  2. Download the LTS version"
    echo "  3. Run the installer"
    echo "  4. Re-run this setup script"
    echo ""
    exit 1
fi

NODE_VERSION=$(node -v)
echo "  Node.js: $NODE_VERSION"

# Step 2: Verify the MCP server files exist
if [ ! -f "$INSTALL_DIR/dist/index.js" ]; then
    echo ""
    echo "Error: dist/index.js not found."
    echo "The package may be incomplete. Please re-download."
    echo ""
    exit 1
fi
echo "  MCP Server: Found"

# Step 3: Create Claude config directory if needed
if [ ! -d "$CONFIG_DIR" ]; then
    echo ""
    echo "Creating Claude config directory..."
    mkdir -p "$CONFIG_DIR"
fi

# Step 4: Backup existing config if present
if [ -f "$CONFIG_FILE" ]; then
    BACKUP_FILE="${CONFIG_FILE}.backup.$(date +%Y%m%d%H%M%S)"
    cp "$CONFIG_FILE" "$BACKUP_FILE"
    echo "  Backed up existing config to: $(basename "$BACKUP_FILE")"
fi

# Step 5: Create or update the config file using Node.js
echo ""
echo "Configuring Claude Desktop..."

node -e "
const fs = require('fs');
const configPath = '$CONFIG_FILE';
const installDir = '$INSTALL_DIR';

// Load existing config or create new one
let config = {};
try {
    const content = fs.readFileSync(configPath, 'utf8');
    config = JSON.parse(content);
} catch (e) {
    // File doesn't exist or isn't valid JSON - start fresh
}

// Ensure mcpServers object exists
config.mcpServers = config.mcpServers || {};

// Add or update the PineScript MCP server
config.mcpServers['tradingview-pinescript'] = {
    command: 'node',
    args: [installDir + '/dist/index.js']
};

// Write the config
fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
console.log('  Configuration updated successfully');
"

echo ""
echo "Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Restart Claude Desktop (Cmd+Q, then reopen)"
echo "  2. Start a new conversation"
echo "  3. Ask Claude to create a PineScript indicator"
echo ""
echo "Example prompts to try:"
echo "  - 'Create an RSI indicator with overbought/oversold zones'"
echo "  - 'Generate a moving average crossover strategy'"
echo "  - 'Validate this PineScript code: //@version=6...'"
echo ""
echo "Installation path: $INSTALL_DIR"
echo "Config file: $CONFIG_FILE"
echo ""
