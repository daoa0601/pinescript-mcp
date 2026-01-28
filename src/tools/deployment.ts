import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import * as fs from "fs/promises";
import * as path from "path";

// Schema for exporting script
const ExportScriptSchema = z.object({
  code: z.string().describe("PineScript code to export"),
  filename: z.string().describe("Filename (without extension)"),
  outputDir: z.string().optional().describe("Output directory path"),
  includeMetadata: z.boolean().default(true).describe("Include metadata header"),
});

// Schema for deployment guide
const GenerateGuideSchema = z.object({
  scriptType: z.enum(["indicator", "strategy", "library"]).describe("Type of script"),
  features: z
    .array(z.string())
    .optional()
    .describe("Features included in the script (alerts, tables, etc.)"),
});

// Schema for testing checklist
const GenerateChecklistSchema = z.object({
  code: z.string().describe("PineScript code to generate checklist for"),
  testScope: z.enum(["quick", "standard", "comprehensive"]).default("standard"),
});

// Schema for analyzing backtest screenshots
const AnalyzeBacktestSchema = z.object({
  description: z
    .string()
    .describe(
      "Description of what's visible in the screenshot (since vision not directly available in tools)"
    ),
  metrics: z
    .array(z.string())
    .optional()
    .describe("Specific metrics mentioned: net profit, win rate, max drawdown, etc."),
});

export function registerDeploymentTools(server: McpServer) {
  // Tool: Export Script
  server.tool(
    "export_script",
    `Save PineScript code to a .pine file on disk.

Use this tool when the user wants to:
- Save generated code to a file for later use
- Create a backup of their script
- Organize multiple versions of a script

The file will include a metadata header with export timestamp and version info (unless includeMetadata=false).

Default output is current working directory. Specify outputDir for a different location.`,
    ExportScriptSchema.shape,
    async (args) => {
      const params = ExportScriptSchema.parse(args);

      const result = await exportScript(params);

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

  // Tool: Generate Deployment Guide
  server.tool(
    "generate_deployment_guide",
    `Generate step-by-step instructions for manually deploying scripts to TradingView.

Use this tool when the user needs help:
- Adding their first script to TradingView
- Understanding the deployment process
- Setting up alerts after deployment
- Troubleshooting common deployment issues

Provide the scriptType (indicator, strategy, or library) and optionally list features the script has (alerts, tables, etc.) to get relevant instructions.

Note: TradingView requires manual deployment - automated browser scripts violate their Terms of Service.`,
    GenerateGuideSchema.shape,
    async (args) => {
      const params = GenerateGuideSchema.parse(args);

      const guide = generateDeploymentGuide(params.scriptType, params.features || []);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(guide, null, 2),
          },
        ],
      };
    }
  );

  // Tool: Generate Testing Checklist
  server.tool(
    "generate_testing_checklist",
    `Generate a testing checklist customized to a specific PineScript script.

Use this tool before deploying to ensure thorough testing. The checklist includes:
- Pre-deployment checks (version, syntax, inputs)
- Post-deployment verification (visuals, behavior)
- Edge cases to test (different timeframes, asset classes, market conditions)
- For strategies: backtesting recommendations (symbols, timeframes, key metrics)

testScope options:
- "quick": Essential checks only
- "standard": Balanced coverage (default)
- "comprehensive": Thorough testing including edge cases`,
    GenerateChecklistSchema.shape,
    async (args) => {
      const params = GenerateChecklistSchema.parse(args);

      const checklist = generateTestingChecklist(params.code, params.testScope);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(checklist, null, 2),
          },
        ],
      };
    }
  );

  // Tool: Analyze Backtest Results
  server.tool(
    "analyze_backtest",
    `Analyze trading strategy backtest results and provide performance assessment.

Use this tool when the user shares backtest metrics from TradingView's Strategy Tester. Since images can't be directly processed, ask the user to describe what they see or list the key metrics.

Analyzes:
- Net Profit: Is the strategy profitable?
- Profit Factor: Is the edge strong enough (>1.5 good, >2.0 excellent)?
- Win Rate: What percentage of trades are winners?
- Max Drawdown: How much risk is involved?
- Total Trades: Is the sample size statistically significant?

Returns: strengths, weaknesses, overall assessment, and specific recommendations for improvement.`,
    AnalyzeBacktestSchema.shape,
    async (args) => {
      const params = AnalyzeBacktestSchema.parse(args);

      const analysis = analyzeBacktestResults(params.description, params.metrics || []);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(analysis, null, 2),
          },
        ],
      };
    }
  );
}

interface ExportResult {
  success: boolean;
  filePath?: string;
  error?: string;
  metadata: {
    exportedAt: string;
    lineCount: number;
    version: string;
  };
}

async function exportScript(
  params: z.infer<typeof ExportScriptSchema>
): Promise<ExportResult> {
  try {
    const outputDir = params.outputDir || process.cwd();
    const filename = params.filename.endsWith(".pine")
      ? params.filename
      : `${params.filename}.pine`;
    const filePath = path.join(outputDir, filename);

    const versionMatch = params.code.match(/@version=(\d+)/);
    const version = versionMatch ? versionMatch[1] : "unknown";

    let content = params.code;

    if (params.includeMetadata) {
      const metadata = `
// ============================================================================
// Exported by TradingView PineScript MCP Server
// Date: ${new Date().toISOString()}
// Version: PineScript v${version}
// ============================================================================

`.trimStart();
      content = metadata + params.code;
    }

    await fs.writeFile(filePath, content, "utf-8");

    return {
      success: true,
      filePath,
      metadata: {
        exportedAt: new Date().toISOString(),
        lineCount: params.code.split("\n").length,
        version,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
      metadata: {
        exportedAt: new Date().toISOString(),
        lineCount: 0,
        version: "unknown",
      },
    };
  }
}

interface DeploymentGuide {
  title: string;
  estimatedTime: string;
  prerequisites: string[];
  steps: Array<{
    stepNumber: number;
    title: string;
    description: string;
    tips?: string[];
  }>;
  troubleshooting: Array<{
    issue: string;
    solution: string;
  }>;
  warnings: string[];
}

function generateDeploymentGuide(
  scriptType: "indicator" | "strategy" | "library",
  features: string[]
): DeploymentGuide {
  const baseSteps = [
    {
      stepNumber: 1,
      title: "Open TradingView",
      description: "Navigate to tradingview.com and log into your account",
      tips: ["Use a modern browser (Chrome, Firefox, Edge) for best compatibility"],
    },
    {
      stepNumber: 2,
      title: "Open a Chart",
      description: "Open any chart - the symbol doesn't matter for adding the script initially",
      tips: ["You can change the symbol later after the script is added"],
    },
    {
      stepNumber: 3,
      title: "Open Pine Editor",
      description: "Click 'Pine Editor' at the bottom of the screen (or press Ctrl/Cmd + /)",
      tips: ["The Pine Editor tab appears in the bottom panel alongside 'Strategy Tester'"],
    },
    {
      stepNumber: 4,
      title: "Create New Script",
      description: "Click 'New' dropdown and select 'Blank indicator script' (or strategy/library)",
      tips: ["This clears any existing code in the editor"],
    },
    {
      stepNumber: 5,
      title: "Paste the Code",
      description: "Select all existing code (Ctrl/Cmd + A) and paste your code (Ctrl/Cmd + V)",
      tips: [
        "Make sure to replace ALL existing code, not append to it",
        "Check that the //@version=6 line is at the very top",
      ],
    },
    {
      stepNumber: 6,
      title: "Save the Script",
      description: "Click 'Save' button or press Ctrl/Cmd + S",
      tips: [
        "Give your script a descriptive name",
        "You can save as 'My Scripts' (private) or publish later",
      ],
    },
    {
      stepNumber: 7,
      title: "Add to Chart",
      description: "Click 'Add to chart' button to apply the script",
      tips: ["If there are errors, they will appear in the console below the editor"],
    },
  ];

  const strategySteps = [
    {
      stepNumber: 8,
      title: "Open Strategy Tester",
      description: "Click 'Strategy Tester' tab to see backtest results",
      tips: [
        "The Overview tab shows key metrics",
        "The List of Trades tab shows each trade",
        "Use the Performance Summary for detailed stats",
      ],
    },
    {
      stepNumber: 9,
      title: "Configure Strategy Settings",
      description: "Click the gear icon on the strategy to adjust inputs and properties",
      tips: [
        "Set appropriate date range for backtesting",
        "Configure commission and slippage for realistic results",
        "Adjust position size settings as needed",
      ],
    },
  ];

  const alertSteps = features.includes("alerts")
    ? [
        {
          stepNumber: baseSteps.length + (scriptType === "strategy" ? 2 : 0) + 1,
          title: "Set Up Alerts",
          description: "Right-click on the indicator/strategy and select 'Add Alert'",
          tips: [
            "Choose the alert condition from your script",
            "Configure webhook URL for automated notifications",
            "Set expiration time appropriate for your needs",
          ],
        },
      ]
    : [];

  return {
    title: `Deploying PineScript v6 ${scriptType.charAt(0).toUpperCase() + scriptType.slice(1)} to TradingView`,
    estimatedTime: scriptType === "strategy" ? "5-10 minutes" : "3-5 minutes",
    prerequisites: [
      "TradingView account (free or paid)",
      "Modern web browser",
      "PineScript code copied to clipboard",
    ],
    steps: [
      ...baseSteps,
      ...(scriptType === "strategy" ? strategySteps : []),
      ...alertSteps,
    ],
    troubleshooting: [
      {
        issue: "Error: line X: Mismatched input",
        solution:
          "Check for missing parentheses, brackets, or commas on the indicated line",
      },
      {
        issue: "Error: Could not find function or function reference",
        solution:
          "Ensure all functions are defined before use, or check for typos in function names",
      },
      {
        issue: "Script runs slowly or times out",
        solution:
          "Reduce max_bars_back, optimize loops, or use request.security() more efficiently",
      },
      {
        issue: "Indicator not visible on chart",
        solution:
          "Check if overlay parameter matches your needs (true for price pane, false for separate pane)",
      },
      {
        issue: "Strategy not showing trades",
        solution:
          "Verify entry/exit conditions are being met, check the date range in Strategy Tester settings",
      },
    ],
    warnings: [
      "TradingView's Terms of Service prohibit automated browser scripts - always deploy manually",
      "Test thoroughly on historical data before using in live trading",
      "Past performance does not guarantee future results",
    ],
  };
}

interface TestingChecklist {
  scope: string;
  preDeployment: Array<{
    item: string;
    checked: boolean;
    notes?: string;
  }>;
  postDeployment: Array<{
    item: string;
    checked: boolean;
    notes?: string;
  }>;
  backtesting?: {
    recommendedSymbols: string[];
    recommendedTimeframes: string[];
    keyMetrics: string[];
    testCases: Array<{
      scenario: string;
      expectedBehavior: string;
    }>;
  };
  edgeCases: string[];
}

function generateTestingChecklist(
  code: string,
  testScope: "quick" | "standard" | "comprehensive"
): TestingChecklist {
  const isStrategy = code.includes("strategy(");
  const hasAlerts = code.includes("alertcondition(");
  const hasLines = code.includes("line.new");
  const hasLabels = code.includes("label.new");
  const hasMultiTimeframe = code.includes("request.security");

  const preDeployment = [
    { item: "Version is set to 6", checked: false },
    { item: "No syntax errors in Pine Editor", checked: false },
    { item: "All inputs have reasonable defaults", checked: false },
    { item: "No hardcoded values that should be inputs", checked: false },
  ];

  const postDeployment = [
    { item: "Script loads without errors", checked: false },
    { item: "Visual elements appear correctly", checked: false },
    { item: "Inputs adjust behavior as expected", checked: false },
  ];

  if (hasLines) {
    postDeployment.push({
      item: "Lines render correctly and update on new bars",
      checked: false,
    });
  }
  if (hasLabels) {
    postDeployment.push({
      item: "Labels display correct text and colors",
      checked: false,
    });
  }
  if (hasAlerts) {
    postDeployment.push({
      item: "Alert conditions trigger at expected points",
      checked: false,
    });
  }
  if (hasMultiTimeframe) {
    postDeployment.push({
      item: "Multi-timeframe data loads correctly (no repainting)",
      checked: false,
    });
  }

  const backtesting = isStrategy
    ? {
        recommendedSymbols: [
          "BTCUSD (crypto - high volatility)",
          "EURUSD (forex - moderate volatility)",
          "SPY (stocks - broad market)",
          "AAPL (stocks - individual equity)",
        ],
        recommendedTimeframes: ["1H (intraday)", "4H (swing)", "1D (position)", "1W (long-term)"],
        keyMetrics: [
          "Net Profit",
          "Profit Factor (>1.5 good, >2.0 excellent)",
          "Max Drawdown (< 20% preferred)",
          "Win Rate",
          "Average Trade",
          "Sharpe Ratio",
        ],
        testCases: [
          {
            scenario: "Trending market",
            expectedBehavior: "Strategy should capture trends with minimal whipsaws",
          },
          {
            scenario: "Ranging/sideways market",
            expectedBehavior: "Strategy should limit losses or stay flat",
          },
          {
            scenario: "High volatility (news events)",
            expectedBehavior: "Stop losses should protect from large drawdowns",
          },
          {
            scenario: "Low liquidity periods",
            expectedBehavior: "Strategy should handle gaps appropriately",
          },
        ],
      }
    : undefined;

  const edgeCases = [
    "Test on first bar of chart (historical data edge)",
    "Test with very short lookback periods",
    "Test with very long lookback periods",
    "Test on different asset classes",
    "Test on different timeframes",
  ];

  if (testScope === "comprehensive") {
    edgeCases.push(
      "Test during market open/close times",
      "Test during weekend gaps (if applicable)",
      "Test with minimum tick size changes",
      "Test with splits/dividends in data"
    );
  }

  return {
    scope: testScope,
    preDeployment,
    postDeployment,
    backtesting,
    edgeCases,
  };
}

interface BacktestAnalysis {
  metrics: {
    netProfit?: { value: string; assessment: string };
    profitFactor?: { value: string; assessment: string };
    winRate?: { value: string; assessment: string };
    maxDrawdown?: { value: string; assessment: string };
    sharpeRatio?: { value: string; assessment: string };
    totalTrades?: { value: string; assessment: string };
  };
  overallAssessment: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

function analyzeBacktestResults(
  description: string,
  metrics: string[]
): BacktestAnalysis {
  const result: BacktestAnalysis = {
    metrics: {},
    overallAssessment: "",
    strengths: [],
    weaknesses: [],
    recommendations: [],
  };

  // Parse metrics from description
  const descLower = description.toLowerCase();

  // Net Profit
  const profitMatch = description.match(/net profit[:\s]*([+-]?\$?[\d,]+\.?\d*%?)/i);
  if (profitMatch) {
    const value = profitMatch[1];
    const isPositive = !value.includes("-");
    result.metrics.netProfit = {
      value,
      assessment: isPositive ? "Positive returns" : "Negative returns - needs optimization",
    };
    if (isPositive) {
      result.strengths.push("Strategy is profitable");
    } else {
      result.weaknesses.push("Strategy is losing money");
    }
  }

  // Profit Factor
  const pfMatch = description.match(/profit factor[:\s]*([\d.]+)/i);
  if (pfMatch) {
    const pf = parseFloat(pfMatch[1]);
    let assessment: string;
    if (pf >= 2.0) {
      assessment = "Excellent - strong edge";
      result.strengths.push("High profit factor indicates robust edge");
    } else if (pf >= 1.5) {
      assessment = "Good - reasonable edge";
      result.strengths.push("Profit factor above 1.5 is acceptable");
    } else if (pf >= 1.0) {
      assessment = "Marginal - edge may not survive transaction costs";
      result.weaknesses.push("Low profit factor - fragile edge");
    } else {
      assessment = "Poor - strategy is losing money";
      result.weaknesses.push("Profit factor below 1.0 - losing strategy");
    }
    result.metrics.profitFactor = { value: pfMatch[1], assessment };
  }

  // Win Rate
  const winMatch = description.match(/win rate[:\s]*([\d.]+)%?/i);
  if (winMatch) {
    const winRate = parseFloat(winMatch[1]);
    let assessment: string;
    if (winRate >= 60) {
      assessment = "High win rate - may have small winners, large losers";
      result.recommendations.push("Verify risk/reward ratio compensates for high win rate");
    } else if (winRate >= 40) {
      assessment = "Balanced win rate - typical for trend-following";
    } else {
      assessment = "Low win rate - ensure winners are significantly larger than losers";
      result.recommendations.push("Low win rate requires high reward-to-risk ratio");
    }
    result.metrics.winRate = { value: `${winMatch[1]}%`, assessment };
  }

  // Max Drawdown
  const ddMatch = description.match(/max(?:imum)? drawdown[:\s]*([\d.]+)%?/i);
  if (ddMatch) {
    const dd = parseFloat(ddMatch[1]);
    let assessment: string;
    if (dd <= 10) {
      assessment = "Low drawdown - conservative strategy";
      result.strengths.push("Well-controlled risk with low drawdown");
    } else if (dd <= 20) {
      assessment = "Moderate drawdown - acceptable for most traders";
    } else if (dd <= 30) {
      assessment = "High drawdown - may be psychologically difficult";
      result.weaknesses.push("High drawdown may lead to emotional trading");
    } else {
      assessment = "Very high drawdown - risky strategy";
      result.weaknesses.push("Extreme drawdown - consider position sizing");
    }
    result.metrics.maxDrawdown = { value: `${ddMatch[1]}%`, assessment };
  }

  // Total Trades
  const tradesMatch = description.match(/(?:total )?trades[:\s]*(\d+)/i);
  if (tradesMatch) {
    const trades = parseInt(tradesMatch[1]);
    let assessment: string;
    if (trades < 30) {
      assessment = "Low sample size - results may not be statistically significant";
      result.weaknesses.push("Insufficient trades for statistical confidence");
      result.recommendations.push("Test on longer time period for more trades");
    } else if (trades < 100) {
      assessment = "Moderate sample - reasonably reliable";
    } else {
      assessment = "Large sample - statistically significant";
      result.strengths.push("Large number of trades provides statistical confidence");
    }
    result.metrics.totalTrades = { value: tradesMatch[1], assessment };
  }

  // Generate overall assessment
  const strengthCount = result.strengths.length;
  const weaknessCount = result.weaknesses.length;

  if (strengthCount > weaknessCount && strengthCount >= 2) {
    result.overallAssessment =
      "Strategy shows promise with more strengths than weaknesses. Consider paper trading before live deployment.";
  } else if (weaknessCount > strengthCount) {
    result.overallAssessment =
      "Strategy has significant weaknesses that should be addressed before live trading.";
  } else {
    result.overallAssessment =
      "Strategy shows mixed results. Further optimization and testing recommended.";
  }

  // Add general recommendations
  if (result.recommendations.length === 0) {
    result.recommendations.push(
      "Test on out-of-sample data to verify robustness",
      "Consider walk-forward optimization",
      "Paper trade for at least 1 month before live trading"
    );
  }

  return result;
}
