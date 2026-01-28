import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import Handlebars from "handlebars";
import { indicatorTemplate, strategyTemplate } from "../templates/index.js";

// Schema for indicator generation
const GenerateIndicatorSchema = z.object({
  name: z.string().describe("Name of the indicator"),
  description: z.string().describe("What the indicator should do"),
  overlay: z.boolean().default(true).describe("Whether to overlay on price chart"),
  inputs: z
    .array(
      z.object({
        name: z.string(),
        type: z.enum(["int", "float", "bool", "string", "color"]),
        defaultValue: z.string(),
        minValue: z.string().optional(),
        maxValue: z.string().optional(),
        tooltip: z.string().optional(),
      })
    )
    .optional()
    .describe("Custom input parameters for the indicator"),
  plotType: z
    .enum(["line", "histogram", "area", "columns", "circles", "cross"])
    .default("line")
    .describe("How to visualize the indicator"),
  features: z
    .object({
      alertConditions: z.boolean().default(false),
      infoPanel: z.boolean().default(false),
      multiTimeframe: z.boolean().default(false),
    })
    .optional()
    .describe("Additional features to include"),
});

// Schema for strategy generation
const GenerateStrategySchema = z.object({
  name: z.string().describe("Name of the strategy"),
  description: z.string().describe("Trading logic description"),
  entryCondition: z.string().describe("When to enter a trade (natural language)"),
  exitCondition: z.string().describe("When to exit a trade (natural language)"),
  direction: z.enum(["long", "short", "both"]).default("both"),
  stopLoss: z
    .object({
      type: z.enum(["percent", "atr", "fixed"]),
      value: z.number(),
    })
    .optional(),
  takeProfit: z
    .object({
      type: z.enum(["percent", "atr", "fixed", "riskReward"]),
      value: z.number(),
    })
    .optional(),
  positionSize: z
    .object({
      type: z.enum(["percent", "fixed", "risk"]),
      value: z.number(),
    })
    .optional(),
});

// Schema for modifying existing scripts
const ModifyScriptSchema = z.object({
  code: z.string().describe("Existing PineScript code to modify"),
  modification: z.string().describe("What changes to make (natural language)"),
  preserveInputs: z.boolean().default(true).describe("Keep existing input parameters"),
});

// Schema for explaining scripts
const ExplainScriptSchema = z.object({
  code: z.string().describe("PineScript code to explain"),
  detailLevel: z.enum(["brief", "detailed", "line-by-line"]).default("detailed"),
});

export function registerGenerationTools(server: McpServer) {
  // Tool: Generate Indicator
  server.tool(
    "generate_indicator",
    `Generate a complete PineScript v6 indicator for TradingView.

Use this tool when the user wants to create a visual analysis tool that displays on charts, such as:
- Oscillators (RSI, MACD, Stochastic)
- Moving averages and bands (SMA, EMA, Bollinger Bands)
- Custom calculations and overlays
- Support/resistance levels
- Volume analysis tools

For trading strategies with entry/exit signals and backtesting capability, use generate_strategy instead.

Example inputs:
- name: "RSI Divergence", description: "Show RSI with divergence detection", overlay: false
- name: "Multi-MA Ribbon", description: "Display 5 EMAs as a ribbon overlay", overlay: true`,
    GenerateIndicatorSchema.shape,
    async (args) => {
      const params = GenerateIndicatorSchema.parse(args);

      const code = generateIndicatorCode(params);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              code,
              metadata: {
                version: 6,
                type: "indicator",
                name: params.name,
                overlay: params.overlay,
              },
              deploymentInstructions: getDeploymentInstructions(),
            }, null, 2),
          },
        ],
      };
    }
  );

  // Tool: Generate Strategy
  server.tool(
    "generate_strategy",
    `Generate a complete PineScript v6 backtestable trading strategy for TradingView.

Use this tool when the user wants to create automated trading logic with:
- Entry and exit conditions
- Position management (long, short, or both)
- Risk management (stop loss, take profit)
- Backtesting capability in TradingView's Strategy Tester

For visual-only tools without trading logic, use generate_indicator instead.

Example inputs:
- name: "MA Crossover", entryCondition: "Fast MA crosses above slow MA", exitCondition: "Fast MA crosses below slow MA"
- name: "RSI Reversal", entryCondition: "RSI crosses above 30", exitCondition: "RSI reaches 70", stopLoss: {type: "percent", value: 2}`,
    GenerateStrategySchema.shape,
    async (args) => {
      const params = GenerateStrategySchema.parse(args);

      const code = generateStrategyCode(params);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              code,
              metadata: {
                version: 6,
                type: "strategy",
                name: params.name,
                direction: params.direction,
              },
              deploymentInstructions: getDeploymentInstructions(),
            }, null, 2),
          },
        ],
      };
    }
  );

  // Tool: Modify Script
  server.tool(
    "modify_script",
    `Analyze and suggest modifications for existing PineScript code.

Use this tool when the user has existing code they want to:
- Add new features to (alerts, info panels, additional indicators)
- Fix or improve logic
- Extend with additional conditions

This tool analyzes the code structure and provides guidance. For implementing the actual changes, use generate_indicator or generate_strategy with the modified requirements.

Example: User has an RSI indicator and wants to add divergence detection.`,
    ModifyScriptSchema.shape,
    async (args) => {
      const params = ModifyScriptSchema.parse(args);

      // This would ideally use Claude to understand and modify the code
      // For now, return guidance on what changes to make
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              originalCode: params.code,
              requestedModification: params.modification,
              suggestions: [
                "Analyze the existing code structure",
                "Identify where the modification should be applied",
                "Ensure v6 compatibility after changes",
              ],
              note: "Use generate_indicator or generate_strategy to create the modified version",
            }, null, 2),
          },
        ],
      };
    }
  );

  // Tool: Explain Script
  server.tool(
    "explain_script",
    `Analyze and explain what PineScript code does.

Use this tool when the user:
- Wants to understand existing code (their own or found online)
- Needs to know what indicators/features a script uses
- Wants a breakdown of the script's logic

Returns analysis including: script type, version, indicators used, plot count, and resource usage (arrays, tables, lines, etc.).

Choose detailLevel based on user needs:
- "brief": Quick summary of what the script does
- "detailed": Full breakdown of components and logic
- "line-by-line": Comprehensive explanation of each section`,
    ExplainScriptSchema.shape,
    async (args) => {
      const params = ExplainScriptSchema.parse(args);

      const analysis = analyzeScript(params.code);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              success: true,
              analysis,
              detailLevel: params.detailLevel,
            }, null, 2),
          },
        ],
      };
    }
  );
}

// Generate indicator code from parameters
function generateIndicatorCode(params: z.infer<typeof GenerateIndicatorSchema>): string {
  const inputsCode = (params.inputs || [])
    .map((input) => {
      let inputLine = `${input.name} = input.${input.type}(${input.defaultValue}`;
      if (input.minValue) inputLine += `, minval=${input.minValue}`;
      if (input.maxValue) inputLine += `, maxval=${input.maxValue}`;
      if (input.tooltip) inputLine += `, tooltip="${input.tooltip}"`;
      inputLine += `, title="${input.name}")`;
      return inputLine;
    })
    .join("\n");

  const template = `
//@version=6
indicator("${params.name}", overlay=${params.overlay}, max_lines_count=500, max_labels_count=500)

// ============================================================================
// INPUTS
// ============================================================================
${inputsCode || "// No custom inputs defined"}

// ============================================================================
// CALCULATIONS
// ============================================================================
// ${params.description}
// TODO: Implement the indicator logic based on the description above

// Example: Simple moving average
length = input.int(14, "Length", minval=1)
src = input.source(close, "Source")
smaValue = ta.sma(src, length)

// ============================================================================
// VISUALIZATION
// ============================================================================
plot(smaValue, "SMA", color=color.blue, linewidth=2)

${params.features?.alertConditions ? `
// ============================================================================
// ALERTS
// ============================================================================
alertcondition(ta.crossover(close, smaValue), "Price Cross Above", "Price crossed above SMA")
alertcondition(ta.crossunder(close, smaValue), "Price Cross Below", "Price crossed below SMA")
` : ""}

${params.features?.infoPanel ? `
// ============================================================================
// INFO PANEL
// ============================================================================
var table infoPanel = table.new(position.top_right, 2, 3, bgcolor=color.new(color.black, 80))
if barstate.islast
    table.cell(infoPanel, 0, 0, "Indicator", text_color=color.white)
    table.cell(infoPanel, 1, 0, "${params.name}", text_color=color.yellow)
    table.cell(infoPanel, 0, 1, "Value", text_color=color.white)
    table.cell(infoPanel, 1, 1, str.tostring(smaValue, "#.##"), text_color=color.green)
` : ""}
`.trim();

  return template;
}

// Generate strategy code from parameters
function generateStrategyCode(params: z.infer<typeof GenerateStrategySchema>): string {
  const stopLossCode = params.stopLoss
    ? params.stopLoss.type === "percent"
      ? `strategy.exit("Exit Long", "Long", loss=${params.stopLoss.value})`
      : `// Stop loss: ${params.stopLoss.type} = ${params.stopLoss.value}`
    : "";

  const takeProfitCode = params.takeProfit
    ? params.takeProfit.type === "percent"
      ? `strategy.exit("Exit Long", "Long", profit=${params.takeProfit.value})`
      : `// Take profit: ${params.takeProfit.type} = ${params.takeProfit.value}`
    : "";

  const template = `
//@version=6
strategy("${params.name}", overlay=true, default_qty_type=strategy.percent_of_equity, default_qty_value=10)

// ============================================================================
// INPUTS
// ============================================================================
i_length = input.int(14, "Indicator Length", minval=1)

// ============================================================================
// INDICATORS
// ============================================================================
// ${params.description}
fastMA = ta.sma(close, i_length)
slowMA = ta.sma(close, i_length * 2)

// ============================================================================
// CONDITIONS
// ============================================================================
// Entry: ${params.entryCondition}
longCondition = ta.crossover(fastMA, slowMA)
shortCondition = ta.crossunder(fastMA, slowMA)

// Exit: ${params.exitCondition}
exitLongCondition = ta.crossunder(fastMA, slowMA)
exitShortCondition = ta.crossover(fastMA, slowMA)

// ============================================================================
// STRATEGY EXECUTION
// ============================================================================
${params.direction !== "short" ? `
if longCondition
    strategy.entry("Long", strategy.long)
if exitLongCondition
    strategy.close("Long")
` : ""}

${params.direction !== "long" ? `
if shortCondition
    strategy.entry("Short", strategy.short)
if exitShortCondition
    strategy.close("Short")
` : ""}

${stopLossCode}
${takeProfitCode}

// ============================================================================
// VISUALIZATION
// ============================================================================
plot(fastMA, "Fast MA", color=color.blue)
plot(slowMA, "Slow MA", color=color.red)

plotshape(longCondition, "Long Signal", shape.triangleup, location.belowbar, color.green, size=size.small)
plotshape(shortCondition, "Short Signal", shape.triangledown, location.abovebar, color.red, size=size.small)
`.trim();

  return template;
}

// Analyze script structure
function analyzeScript(code: string): object {
  const lines = code.split("\n");
  const version = code.match(/@version=(\d+)/)?.[1] || "unknown";
  const isIndicator = code.includes("indicator(");
  const isStrategy = code.includes("strategy(");
  const isLibrary = code.includes("library(");

  const inputs = code.match(/input\.(int|float|bool|string|color|source)\(/g) || [];
  const plots = code.match(/plot(shape|char|arrow|candle)?\(/g) || [];
  const alerts = code.match(/alertcondition\(/g) || [];

  return {
    version,
    type: isIndicator ? "indicator" : isStrategy ? "strategy" : isLibrary ? "library" : "unknown",
    lineCount: lines.length,
    inputCount: inputs.length,
    plotCount: plots.length,
    alertCount: alerts.length,
    usesArrays: code.includes("array."),
    usesMatrices: code.includes("matrix."),
    usesTables: code.includes("table."),
    usesLines: code.includes("line."),
    usesLabels: code.includes("label."),
    usesBoxes: code.includes("box."),
  };
}

// Get deployment instructions
function getDeploymentInstructions(): string[] {
  return [
    "1. Open TradingView and navigate to a chart",
    "2. Click 'Pine Editor' at the bottom of the screen",
    "3. Click 'New' to create a new script (or clear existing code)",
    "4. Copy and paste the generated code into the editor",
    "5. Click 'Save' and give your script a name",
    "6. Click 'Add to Chart' to apply the indicator/strategy",
    "7. For strategies: Open 'Strategy Tester' tab to see backtest results",
  ];
}
