// PineScript v6 Templates
// These templates provide starting points for code generation
//
// Template Categories:
// - Base Templates: indicator, strategy, library scaffolds
// - Indicator Components: RSI, MACD, Bollinger Bands, volume analysis
// - Strategy Components: entry patterns, risk management, multi-timeframe
// - Common Components: utilities for any script type

// ============================================================================
// BASE TEMPLATES
// ============================================================================

export const indicatorTemplate = `
//@version=6
indicator("{{name}}", overlay={{overlay}}, max_lines_count=500, max_labels_count=500)

// ============================================================================
// INPUTS
// ============================================================================
{{#each inputs}}
{{this.name}} = input.{{this.type}}({{this.default}}, "{{this.title}}"{{#if this.minval}}, minval={{this.minval}}{{/if}}{{#if this.maxval}}, maxval={{this.maxval}}{{/if}}{{#if this.tooltip}}, tooltip="{{this.tooltip}}"{{/if}})
{{/each}}

// ============================================================================
// CALCULATIONS
// ============================================================================
{{calculations}}

// ============================================================================
// VISUALIZATION
// ============================================================================
{{plots}}
`;

export const strategyTemplate = `
//@version=6
strategy("{{name}}", overlay=true, default_qty_type=strategy.percent_of_equity, default_qty_value={{positionSize}}, commission_type=strategy.commission.percent, commission_value={{commission}})

// ============================================================================
// INPUTS
// ============================================================================
{{#each inputs}}
{{this.name}} = input.{{this.type}}({{this.default}}, "{{this.title}}")
{{/each}}

// ============================================================================
// INDICATORS
// ============================================================================
{{indicators}}

// ============================================================================
// CONDITIONS
// ============================================================================
{{conditions}}

// ============================================================================
// STRATEGY EXECUTION
// ============================================================================
if {{longCondition}}
    strategy.entry("Long", strategy.long)

if {{shortCondition}}
    strategy.entry("Short", strategy.short)

{{#if stopLoss}}
strategy.exit("SL/TP", loss={{stopLoss}}, profit={{takeProfit}})
{{/if}}

// ============================================================================
// VISUALIZATION
// ============================================================================
{{plots}}
`;

export const libraryTemplate = `
//@version=6
// @description {{description}}
library("{{name}}", overlay={{overlay}})

{{#each exports}}
// @function {{this.description}}
// @param {{this.params}}
// @returns {{this.returns}}
export {{this.name}}({{this.signature}}) =>
    {{this.body}}

{{/each}}
`;

// ============================================================================
// COMMON COMPONENT SNIPPETS
// Quick-reference code patterns for common operations
// ============================================================================

export const components = {
  sma: `
// Simple Moving Average
sma(src, length) =>
    ta.sma(src, length)
`,

  ema: `
// Exponential Moving Average
ema(src, length) =>
    ta.ema(src, length)
`,

  rsi: `
// Relative Strength Index
rsi(src, length) =>
    ta.rsi(src, length)
`,

  macd: `
// MACD
[macdLine, signalLine, histLine] = ta.macd(close, fastLength, slowLength, signalLength)
`,

  bollingerBands: `
// Bollinger Bands
[bbMiddle, bbUpper, bbLower] = ta.bb(close, length, mult)
`,

  atr: `
// Average True Range
atr(length) =>
    ta.atr(length)
`,

  supertrend: `
// Supertrend
[supertrend, direction] = ta.supertrend(factor, atrPeriod)
`,

  pivotPoints: `
// Pivot Points
pivotHigh = ta.pivothigh(high, leftBars, rightBars)
pivotLow = ta.pivotlow(low, leftBars, rightBars)
`,

  volumeProfile: `
// Volume analysis
volumeSMA = ta.sma(volume, volumeLength)
isHighVolume = volume > volumeSMA * volumeThreshold
`,

  trendDetection: `
// Trend Detection using multiple MAs
fastMA = ta.ema(close, fastLength)
slowMA = ta.ema(close, slowLength)
trend = fastMA > slowMA ? 1 : fastMA < slowMA ? -1 : 0
`,

  supportResistance: `
// Support/Resistance Levels
var float resistance = na
var float support = na

if ta.pivothigh(high, leftBars, rightBars)
    resistance := high[rightBars]

if ta.pivotlow(low, leftBars, rightBars)
    support := low[rightBars]
`,

  candlePatterns: `
// Basic Candle Patterns
isBullish = close > open
isBearish = close < open
isDoji = math.abs(close - open) <= (high - low) * 0.1
isHammer = isBullish and (open - low) > (close - open) * 2 and (high - close) < (close - open)
isEngulfingBull = isBearish[1] and isBullish and open < close[1] and close > open[1]
`,

  infoTable: `
// Info Panel Table
var table infoPanel = table.new(position.top_right, 2, 5, bgcolor=color.new(color.black, 80), border_width=1)
if barstate.islast
    table.cell(infoPanel, 0, 0, "Metric", text_color=color.white, text_halign=text.align_left)
    table.cell(infoPanel, 1, 0, "Value", text_color=color.white, text_halign=text.align_right)
    // Add more rows as needed
`,

  alertSystem: `
// Alert System
longSignal = ta.crossover(fastMA, slowMA)
shortSignal = ta.crossunder(fastMA, slowMA)

alertcondition(longSignal, "Long Signal", "{{ticker}} - Long entry signal at {{close}}")
alertcondition(shortSignal, "Short Signal", "{{ticker}} - Short entry signal at {{close}}")
`,
};

// ============================================================================
// ADVANCED TEMPLATE DESCRIPTIONS
// Reference for template files in components/ subdirectories
// ============================================================================

/**
 * Indicator Templates (src/templates/components/indicators/)
 *
 * - rsi-advanced.pine: Advanced RSI with multi-timeframe support, divergence detection,
 *   dynamic overbought/oversold levels, Stochastic RSI, and signal generation
 *
 * - macd-enhanced.pine: Enhanced MACD with 4-color histogram, divergence detection,
 *   multi-timeframe analysis, Elder's Impulse System, and momentum analysis
 *
 * - bollinger-squeeze.pine: Bollinger Bands with Keltner Channel squeeze detection,
 *   %B calculation, bandwidth analysis, volatility breakouts, and double BB zones
 *
 * - volume-profile.pine: Volume analysis including VWAP with bands, OBV with divergence,
 *   accumulation/distribution, Money Flow Index, and climax volume detection
 */

/**
 * Strategy Templates (src/templates/components/strategies/)
 *
 * - entry-patterns.pine: Entry signal patterns including channel breakouts,
 *   volatility breakouts, MA pullbacks, Fibonacci retracements, engulfing patterns,
 *   pin bars, and trend confirmation filters
 *
 * - risk-management.pine: Complete risk management toolkit with position sizing
 *   (fixed %, risk-based, ATR-based, Kelly criterion), stop losses (%, ATR, swing-based),
 *   trailing stops (%, ATR, Chandelier, SAR), take profits, and drawdown management
 *
 * - multi-timeframe.pine: Multi-timeframe analysis including HTF trend confirmation,
 *   triple timeframe entry logic, HTF support/resistance, signal filtering with
 *   higher timeframe trends/RSI, and timeframe comparison utilities
 */

/**
 * Base Templates (src/templates/components/)
 *
 * - mean-reversion.pine: Mean reversion strategies with RSI/BB/Stoch extremes,
 *   Z-score analysis, divergence entries, and ranging market filters
 *
 * - trend-following.pine: Trend following with MA-based trend detection,
 *   ADX trend strength, HTF confirmation, pullback/breakout entries, and trailing stops
 */
