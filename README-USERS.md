# TradingView PineScript for Claude Desktop

Generate professional PineScript v6 code with Claude. Create indicators, strategies, and alerts for TradingView without writing code from scratch.

## What Can It Do?

- **Create Indicators**: RSI, MACD, Bollinger Bands, custom oscillators, and more
- **Build Strategies**: Backtestable trading strategies with entry/exit rules
- **Validate Code**: Check your PineScript for errors before deployment
- **Migrate Scripts**: Upgrade v5 scripts to v6 automatically
- **Set Up Alerts**: Generate webhook configurations for automated notifications

## Prerequisites

Before you begin, you'll need:

1. **Claude Desktop** - Download from [claude.ai/download](https://claude.ai/download)
2. **Node.js** - Download from [nodejs.org](https://nodejs.org) (choose LTS version)

### How to Check if Node.js is Installed

**Mac**: Open Terminal and type `node -v`
**Windows**: Open Command Prompt and type `node -v`

If you see a version number (like `v20.10.0`), you're good to go!

## Installation

### Step 1: Download

Download the latest release `.zip` file from the [GitHub Releases page](#).

### Step 2: Extract

**Mac**: Double-click the `.zip` file to extract it

**Windows**: Right-click the `.zip` file → **Extract All** → Choose a location

> **Tip**: Extract to a permanent location like your Documents folder. Don't leave it in Downloads.

### Step 3: Run Setup

**Mac**:
1. Open **Terminal** (search for "Terminal" in Spotlight)
2. Type `bash ` (with a space after it)
3. Drag the `setup-mac.sh` file from Finder into Terminal
4. Press **Enter**

**Windows**:
1. Open the extracted folder
2. Double-click `setup-windows.bat`
3. If Windows SmartScreen appears, click **More info** → **Run anyway**

### Step 4: Restart Claude Desktop

Close Claude Desktop completely and reopen it. The PineScript tools are now available!

## How to Use

Start a new conversation in Claude Desktop and ask for what you need:

### Creating Indicators

> "Create an RSI indicator with overbought at 70 and oversold at 30, with colored zones"

> "Make a MACD indicator with histogram coloring"

> "Build a Bollinger Band indicator with squeeze detection"

### Creating Strategies

> "Generate a moving average crossover strategy with a 2% stop loss"

> "Create a RSI divergence trading strategy"

> "Build a breakout strategy that enters when price breaks the 20-day high"

### Validating Code

> "Validate this PineScript code for errors: [paste your code]"

> "Check if this indicator has any issues: [paste your code]"

### Migrating Old Scripts

> "Upgrade this v5 script to v6: [paste your code]"

### Setting Up Webhooks

> "Help me set up webhook alerts for my strategy"

> "Generate a webhook server for TradingView alerts"

## Deploying to TradingView

When Claude generates code:

1. **Copy** the PineScript code
2. Open **TradingView** and go to any chart
3. Click **Pine Editor** at the bottom
4. Click **New** → **Blank indicator** (or strategy)
5. **Select all** existing code and **paste** your new code
6. Click **Save** and name your script
7. Click **Add to chart**

For strategies, also open the **Strategy Tester** tab to see backtest results.

## Troubleshooting

### "node not found" error

Node.js isn't installed. Download it from [nodejs.org](https://nodejs.org) and install it.

### Claude doesn't see the PineScript tools

1. Make sure you restarted Claude Desktop after setup
2. Try closing Claude Desktop completely (not just minimizing)
3. Re-run the setup script

### Setup script shows an error

Make sure you extracted the `.zip` file first. Don't run the setup from inside the zip.

### Code doesn't work in TradingView

1. Make sure you copied ALL the code (including `//@version=6`)
2. Replace ALL existing code in Pine Editor (don't append to it)
3. Ask Claude to validate the code for errors

### Need More Help?

Ask Claude! Try: "Help me troubleshoot my PineScript setup"

## Tips for Better Results

1. **Be specific**: "RSI with length 14" is better than "RSI indicator"
2. **Describe the logic**: "Buy when RSI crosses above 30" gives clearer entry rules
3. **Ask for features**: "Include alerts" or "Add an info panel" for extra functionality
4. **Iterate**: If the first result isn't perfect, ask Claude to modify it

## Example Conversation

```
You: Create a simple RSI indicator for TradingView

Claude: [Generates complete PineScript v6 RSI indicator code]

You: Can you add alerts when RSI crosses overbought/oversold?

Claude: [Updates the code with alertcondition() calls]

You: Validate this code before I deploy it

Claude: [Checks for errors and confirms it's ready]
```

## Limitations

- TradingView's Terms of Service require **manual deployment** - Claude cannot automatically add scripts to your charts
- Generated strategies are for **educational purposes** - always test thoroughly before live trading
- Past performance does not guarantee future results

---

**Questions or feedback?** Open an issue on [GitHub](#)
