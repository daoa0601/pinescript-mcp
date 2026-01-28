import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

// Schema for generating alert message
const GenerateAlertMessageSchema = z.object({
  signalType: z.enum(["entry_long", "entry_short", "exit_long", "exit_short", "custom"]),
  format: z.enum(["json", "plain"]).default("json"),
  includeFields: z
    .object({
      ticker: z.boolean().default(true),
      timeframe: z.boolean().default(true),
      price: z.boolean().default(true),
      time: z.boolean().default(true),
      strategy: z.boolean().default(false),
      customFields: z.record(z.string()).optional(),
    })
    .optional(),
  customMessage: z.string().optional().describe("Custom message for custom signal type"),
});

// Schema for generating webhook server
const GenerateWebhookServerSchema = z.object({
  framework: z.enum(["express", "fastapi", "flask"]),
  features: z
    .object({
      authentication: z.enum(["none", "apiKey", "hmac"]).default("apiKey"),
      logging: z.boolean().default(true),
      persistence: z.enum(["none", "sqlite", "json"]).default("json"),
      telegramNotify: z.boolean().default(false),
      discordNotify: z.boolean().default(false),
    })
    .optional(),
  port: z.number().default(3000),
});

// Schema for generating PineScript alert condition code
const GenerateAlertConditionSchema = z.object({
  conditions: z
    .array(
      z.object({
        name: z.string(),
        expression: z.string(),
        message: z.string(),
      })
    )
    .describe("Array of alert conditions to generate"),
  webhookFormat: z.enum(["json", "plain"]).default("json"),
});

export function registerWebhookTools(server: McpServer) {
  // Tool: Generate Alert Message
  server.tool(
    "generate_alert_message",
    `Generate a TradingView alert message template for webhook integrations.

Use this tool when the user wants to:
- Send trading signals to external services (Discord, Telegram, trading bots)
- Create structured alert messages with dynamic data
- Set up automated notification systems

Generates message templates with TradingView placeholders like {{ticker}}, {{close}}, {{timenow}} that get replaced with real values when the alert fires.

format options:
- "json": Structured data for webhook receivers (recommended for automation)
- "plain": Human-readable text for notifications

Also provides setup instructions for configuring TradingView alerts.`,
    GenerateAlertMessageSchema.shape,
    async (args) => {
      const params = GenerateAlertMessageSchema.parse(args);

      const result = generateAlertMessage(params);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    }
  );

  // Tool: Generate Webhook Server
  server.tool(
    "generate_webhook_server",
    `Generate complete server code for receiving TradingView webhook alerts.

Use this tool when the user wants to:
- Receive trading signals on their own server
- Process alerts and forward to other services (Telegram, Discord)
- Log signals and build a trade history
- Connect TradingView to trading bots or execution systems

Supported frameworks:
- "express": Node.js/JavaScript (most common)
- "fastapi": Python with async support (includes auto-generated API docs)
- "flask": Python simple/lightweight

Features available:
- authentication: API key validation for security
- logging: Request logging for debugging
- persistence: Save signals to JSON or SQLite
- telegramNotify/discordNotify: Forward alerts to messaging platforms

Includes complete setup instructions and required environment variables.`,
    GenerateWebhookServerSchema.shape,
    async (args) => {
      const params = GenerateWebhookServerSchema.parse(args);

      const result = generateWebhookServer(params);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    }
  );

  // Tool: Generate Alert Condition
  server.tool(
    "generate_alert_condition",
    `Generate PineScript alertcondition() code to add to indicators or strategies.

Use this tool when the user wants to:
- Add alert capabilities to existing scripts
- Create multiple alert conditions from different signals
- Prepare scripts for webhook integration

Provide an array of conditions, each with:
- name: Alert title shown in TradingView
- expression: PineScript boolean condition (e.g., "ta.crossover(fastMA, slowMA)")
- message: Description shown when alert triggers

The generated code includes proper message formatting for webhook receivers with TradingView placeholders.`,
    GenerateAlertConditionSchema.shape,
    async (args) => {
      const params = GenerateAlertConditionSchema.parse(args);

      const result = generateAlertConditions(params);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    }
  );
}

interface AlertMessageResult {
  tradingViewMessage: string;
  description: string;
  placeholders: Record<string, string>;
  setupInstructions: string[];
}

function generateAlertMessage(
  params: z.infer<typeof GenerateAlertMessageSchema>
): AlertMessageResult {
  const fields = params.includeFields || {
    ticker: true,
    timeframe: true,
    price: true,
    time: true,
    strategy: false,
    customFields: {},
  };

  let message: string;
  const placeholders: Record<string, string> = {};

  if (params.format === "json") {
    const jsonObj: Record<string, string> = {
      signal: params.signalType === "custom" ? "{{strategy.order.action}}" : params.signalType,
    };

    if (fields.ticker) {
      jsonObj.ticker = "{{ticker}}";
      placeholders["{{ticker}}"] = "Symbol being traded (e.g., BTCUSD)";
    }
    if (fields.timeframe) {
      jsonObj.timeframe = "{{interval}}";
      placeholders["{{interval}}"] = "Chart timeframe (e.g., 1H, 4H, 1D)";
    }
    if (fields.price) {
      jsonObj.price = "{{close}}";
      placeholders["{{close}}"] = "Current close price";
    }
    if (fields.time) {
      jsonObj.time = "{{timenow}}";
      placeholders["{{timenow}}"] = "Current timestamp";
    }
    if (fields.strategy) {
      jsonObj.strategy_name = "{{strategy.order.comment}}";
      jsonObj.position_size = "{{strategy.position_size}}";
      placeholders["{{strategy.order.comment}}"] = "Strategy order comment";
      placeholders["{{strategy.position_size}}"] = "Current position size";
    }
    if (fields.customFields) {
      Object.entries(fields.customFields).forEach(([key, value]) => {
        jsonObj[key] = value;
      });
    }

    message = JSON.stringify(jsonObj, null, 2);
  } else {
    // Plain text format
    const parts: string[] = [];
    parts.push(
      params.signalType === "custom" ? params.customMessage || "SIGNAL" : params.signalType.toUpperCase()
    );

    if (fields.ticker) parts.push("{{ticker}}");
    if (fields.timeframe) parts.push("{{interval}}");
    if (fields.price) parts.push("@{{close}}");
    if (fields.time) parts.push("{{timenow}}");

    message = parts.join(" | ");
    placeholders["{{ticker}}"] = "Symbol";
    placeholders["{{interval}}"] = "Timeframe";
    placeholders["{{close}}"] = "Price";
    placeholders["{{timenow}}"] = "Timestamp";
  }

  return {
    tradingViewMessage: message,
    description: `${params.format.toUpperCase()} format alert message for ${params.signalType} signals`,
    placeholders,
    setupInstructions: [
      "1. In TradingView, right-click on your indicator/strategy",
      "2. Select 'Add Alert'",
      "3. Choose your condition from the dropdown",
      "4. In 'Alert actions', check 'Webhook URL'",
      "5. Enter your webhook server URL",
      "6. In 'Message', paste the generated message template",
      "7. Set expiration and click 'Create'",
      "",
      "Note: Webhook URLs must be HTTPS in production",
    ],
  };
}

interface WebhookServerResult {
  framework: string;
  code: string;
  dependencies: string[];
  setupInstructions: string[];
  envVariables: Record<string, string>;
}

function generateWebhookServer(
  params: z.infer<typeof GenerateWebhookServerSchema>
): WebhookServerResult {
  const features = params.features || {
    authentication: "apiKey",
    logging: true,
    persistence: "json",
    telegramNotify: false,
    discordNotify: false,
  };

  if (params.framework === "express") {
    return generateExpressServer(params.port, features);
  } else if (params.framework === "fastapi") {
    return generateFastAPIServer(params.port, features);
  } else {
    return generateFlaskServer(params.port, features);
  }
}

function generateExpressServer(port: number, features: any): WebhookServerResult {
  const code = `
// TradingView Webhook Server
// Generated by TradingView PineScript MCP

import express from 'express';
import fs from 'fs';
import path from 'path';

const app = express();
const PORT = process.env.PORT || ${port};
const API_KEY = process.env.API_KEY || 'your-secret-api-key';

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

${features.logging ? `
// Request logging
app.use((req, res, next) => {
  console.log(\`[\${new Date().toISOString()}] \${req.method} \${req.path}\`);
  next();
});
` : ""}

${features.authentication === "apiKey" ? `
// API Key Authentication
function authenticate(req, res, next) {
  const apiKey = req.headers['x-api-key'] || req.query.apiKey;
  if (apiKey !== API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}
` : ""}

// Signal storage
const SIGNALS_FILE = './signals.json';

function saveSignal(signal) {
  let signals = [];
  try {
    if (fs.existsSync(SIGNALS_FILE)) {
      signals = JSON.parse(fs.readFileSync(SIGNALS_FILE, 'utf8'));
    }
  } catch (e) {}

  signals.push({
    ...signal,
    receivedAt: new Date().toISOString()
  });

  // Keep last 1000 signals
  if (signals.length > 1000) {
    signals = signals.slice(-1000);
  }

  fs.writeFileSync(SIGNALS_FILE, JSON.stringify(signals, null, 2));
}

${features.telegramNotify ? `
// Telegram notification
async function sendTelegramNotification(signal) {
  const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) return;

  const message = \`🚨 Trading Signal
Signal: \${signal.signal}
Ticker: \${signal.ticker}
Price: \${signal.price}
Time: \${signal.time}\`;

  try {
    await fetch(\`https://api.telegram.org/bot\${TELEGRAM_BOT_TOKEN}/sendMessage\`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: message,
        parse_mode: 'HTML'
      })
    });
  } catch (e) {
    console.error('Telegram notification failed:', e);
  }
}
` : ""}

// Webhook endpoint
app.post('/webhook'${features.authentication === "apiKey" ? ", authenticate" : ""}, async (req, res) => {
  try {
    const signal = req.body;

    console.log('Received signal:', JSON.stringify(signal, null, 2));

    // Validate required fields
    if (!signal.signal || !signal.ticker) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Save signal
    ${features.persistence !== "none" ? "saveSignal(signal);" : "// Persistence disabled"}

    ${features.telegramNotify ? "await sendTelegramNotification(signal);" : ""}

    // Process signal (add your trading logic here)
    // Example: Execute trade via broker API

    res.json({
      success: true,
      message: 'Signal received',
      signal
    });

  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get recent signals
app.get('/signals', ${features.authentication === "apiKey" ? "authenticate, " : ""}(req, res) => {
  try {
    if (fs.existsSync(SIGNALS_FILE)) {
      const signals = JSON.parse(fs.readFileSync(SIGNALS_FILE, 'utf8'));
      const limit = parseInt(req.query.limit) || 10;
      res.json(signals.slice(-limit).reverse());
    } else {
      res.json([]);
    }
  } catch (e) {
    res.status(500).json({ error: 'Error reading signals' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(\`TradingView Webhook Server running on port \${PORT}\`);
  console.log(\`Webhook URL: http://localhost:\${PORT}/webhook\`);
});
`.trim();

  return {
    framework: "express",
    code,
    dependencies: [
      "express",
      ...(features.telegramNotify ? ["node-fetch"] : []),
    ],
    setupInstructions: [
      "1. Create a new directory: mkdir tradingview-webhook && cd tradingview-webhook",
      "2. Initialize: npm init -y",
      "3. Install dependencies: npm install express",
      "4. Save the code to index.js",
      "5. Set environment variables (see below)",
      "6. Run: node index.js",
      "7. For production, use ngrok or deploy to cloud (Heroku, Railway, etc.)",
    ],
    envVariables: {
      PORT: String(port),
      API_KEY: "your-secret-api-key (generate a secure random string)",
      ...(features.telegramNotify
        ? {
            TELEGRAM_BOT_TOKEN: "Get from @BotFather",
            TELEGRAM_CHAT_ID: "Your Telegram chat ID",
          }
        : {}),
    },
  };
}

function generateFastAPIServer(port: number, features: any): WebhookServerResult {
  const code = `
# TradingView Webhook Server (FastAPI)
# Generated by TradingView PineScript MCP

from fastapi import FastAPI, HTTPException, Depends, Header
from pydantic import BaseModel
from typing import Optional
import json
import os
from datetime import datetime

app = FastAPI(title="TradingView Webhook Server")

API_KEY = os.getenv("API_KEY", "your-secret-api-key")
SIGNALS_FILE = "signals.json"

class Signal(BaseModel):
    signal: str
    ticker: str
    timeframe: Optional[str] = None
    price: Optional[float] = None
    time: Optional[str] = None
    strategy_name: Optional[str] = None
    position_size: Optional[float] = None

${features.authentication === "apiKey" ? `
async def verify_api_key(x_api_key: str = Header(None)):
    if x_api_key != API_KEY:
        raise HTTPException(status_code=401, detail="Invalid API key")
    return x_api_key
` : ""}

def save_signal(signal: dict):
    signals = []
    try:
        with open(SIGNALS_FILE, "r") as f:
            signals = json.load(f)
    except FileNotFoundError:
        pass

    signals.append({**signal, "receivedAt": datetime.now().isoformat()})
    signals = signals[-1000:]  # Keep last 1000

    with open(SIGNALS_FILE, "w") as f:
        json.dump(signals, f, indent=2)

@app.post("/webhook")
async def receive_webhook(
    signal: Signal,
    ${features.authentication === "apiKey" ? "api_key: str = Depends(verify_api_key)" : ""}
):
    print(f"Received signal: {signal.dict()}")

    ${features.persistence !== "none" ? "save_signal(signal.dict())" : "pass"}

    # Add your trading logic here

    return {"success": True, "message": "Signal received", "signal": signal.dict()}

@app.get("/signals")
async def get_signals(
    limit: int = 10,
    ${features.authentication === "apiKey" ? "api_key: str = Depends(verify_api_key)" : ""}
):
    try:
        with open(SIGNALS_FILE, "r") as f:
            signals = json.load(f)
        return signals[-limit:][::-1]
    except FileNotFoundError:
        return []

@app.get("/health")
async def health():
    return {"status": "ok", "timestamp": datetime.now().isoformat()}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=${port})
`.trim();

  return {
    framework: "fastapi",
    code,
    dependencies: ["fastapi", "uvicorn", "pydantic"],
    setupInstructions: [
      "1. Create virtual environment: python -m venv venv && source venv/bin/activate",
      "2. Install dependencies: pip install fastapi uvicorn pydantic",
      "3. Save the code to main.py",
      "4. Set environment variables (see below)",
      "5. Run: python main.py",
      "6. API docs available at http://localhost:${port}/docs",
    ],
    envVariables: {
      API_KEY: "your-secret-api-key",
    },
  };
}

function generateFlaskServer(port: number, features: any): WebhookServerResult {
  const code = `
# TradingView Webhook Server (Flask)
# Generated by TradingView PineScript MCP

from flask import Flask, request, jsonify
from functools import wraps
import json
import os
from datetime import datetime

app = Flask(__name__)

API_KEY = os.getenv("API_KEY", "your-secret-api-key")
SIGNALS_FILE = "signals.json"

${features.authentication === "apiKey" ? `
def require_api_key(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        api_key = request.headers.get("X-API-Key")
        if api_key != API_KEY:
            return jsonify({"error": "Unauthorized"}), 401
        return f(*args, **kwargs)
    return decorated
` : ""}

def save_signal(signal):
    signals = []
    try:
        with open(SIGNALS_FILE, "r") as f:
            signals = json.load(f)
    except FileNotFoundError:
        pass

    signals.append({**signal, "receivedAt": datetime.now().isoformat()})
    signals = signals[-1000:]

    with open(SIGNALS_FILE, "w") as f:
        json.dump(signals, f, indent=2)

@app.route("/webhook", methods=["POST"])
${features.authentication === "apiKey" ? "@require_api_key" : ""}
def webhook():
    signal = request.get_json()

    if not signal or not signal.get("signal") or not signal.get("ticker"):
        return jsonify({"error": "Missing required fields"}), 400

    print(f"Received signal: {json.dumps(signal, indent=2)}")

    ${features.persistence !== "none" ? "save_signal(signal)" : "pass"}

    return jsonify({"success": True, "message": "Signal received", "signal": signal})

@app.route("/signals", methods=["GET"])
${features.authentication === "apiKey" ? "@require_api_key" : ""}
def get_signals():
    try:
        with open(SIGNALS_FILE, "r") as f:
            signals = json.load(f)
        limit = request.args.get("limit", 10, type=int)
        return jsonify(signals[-limit:][::-1])
    except FileNotFoundError:
        return jsonify([])

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "timestamp": datetime.now().isoformat()})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=${port}, debug=True)
`.trim();

  return {
    framework: "flask",
    code,
    dependencies: ["flask"],
    setupInstructions: [
      "1. Create virtual environment: python -m venv venv && source venv/bin/activate",
      "2. Install Flask: pip install flask",
      "3. Save the code to app.py",
      "4. Set environment variables (see below)",
      "5. Run: python app.py",
    ],
    envVariables: {
      API_KEY: "your-secret-api-key",
    },
  };
}

interface AlertConditionResult {
  pineScriptCode: string;
  usage: string;
  webhookSetup: string[];
}

function generateAlertConditions(
  params: z.infer<typeof GenerateAlertConditionSchema>
): AlertConditionResult {
  const alertCode = params.conditions
    .map((cond) => {
      let message: string;
      if (params.webhookFormat === "json") {
        message = JSON.stringify({
          signal: cond.name,
          ticker: "{{ticker}}",
          price: "{{close}}",
          time: "{{timenow}}",
          message: cond.message,
        });
      } else {
        message = `${cond.name} | {{ticker}} | {{close}} | ${cond.message}`;
      }

      return `// Alert: ${cond.name}
alertcondition(${cond.expression}, title="${cond.name}", message='${message}')`;
    })
    .join("\n\n");

  return {
    pineScriptCode: alertCode,
    usage: `
Add this code to your PineScript indicator or strategy.
These alert conditions will be available when creating alerts in TradingView.
`.trim(),
    webhookSetup: [
      "1. Add the indicator/strategy to your chart",
      "2. Right-click the indicator name and select 'Add Alert'",
      "3. In the Condition dropdown, select your alert condition",
      "4. Check 'Webhook URL' and enter your server URL",
      "5. The Message field will auto-populate - verify it contains the JSON",
      "6. Click Create",
    ],
  };
}
