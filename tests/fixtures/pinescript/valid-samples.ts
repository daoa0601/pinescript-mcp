/**
 * Valid PineScript Code Samples
 * Used for testing that validation passes correct code
 */

// Minimal valid indicator
export const minimalIndicator = `//@version=6
indicator("Minimal Indicator", overlay=true)
plot(close)
`;

// Indicator with inputs and multiple plots
export const indicatorWithInputs = `//@version=6
indicator("Test Indicator", overlay=true, max_lines_count=50, max_labels_count=100)

// Inputs
length = input.int(14, "Length", minval=1, maxval=200)
src = input.source(close, "Source")
showMA = input.bool(true, "Show Moving Average")

// Calculations
smaValue = ta.sma(src, length)
emaValue = ta.ema(src, length)

// Plots
plot(showMA ? smaValue : na, "SMA", color=color.blue, linewidth=2)
plot(showMA ? emaValue : na, "EMA", color=color.red, linewidth=2)
`;

// Strategy with entry/exit
export const validStrategy = `//@version=6
strategy("Test Strategy", overlay=true, default_qty_type=strategy.percent_of_equity, default_qty_value=10)

// Inputs
fastLength = input.int(12, "Fast Length")
slowLength = input.int(26, "Slow Length")

// Indicators
fastMA = ta.sma(close, fastLength)
slowMA = ta.sma(close, slowLength)

// Conditions
longCondition = ta.crossover(fastMA, slowMA)
shortCondition = ta.crossunder(fastMA, slowMA)

// Strategy execution
if longCondition
    strategy.entry("Long", strategy.long)

if shortCondition
    strategy.close("Long")

// Visualization
plot(fastMA, "Fast MA", color=color.blue)
plot(slowMA, "Slow MA", color=color.red)
`;

// Indicator with arrays and drawing
export const indicatorWithDrawing = `//@version=6
indicator("Drawing Indicator", overlay=true, max_lines_count=100, max_labels_count=50)

var float[] pivotHighs = array.new<float>()
var float[] pivotLows = array.new<float>()

ph = ta.pivothigh(high, 5, 5)
pl = ta.pivotlow(low, 5, 5)

if not na(ph)
    array.push(pivotHighs, ph)
    if array.size(pivotHighs) > 10
        array.shift(pivotHighs)
    label.new(bar_index - 5, ph, "H", style=label.style_label_down, color=color.green)

if not na(pl)
    array.push(pivotLows, pl)
    if array.size(pivotLows) > 10
        array.shift(pivotLows)
    label.new(bar_index - 5, pl, "L", style=label.style_label_up, color=color.red)
`;

// Indicator with table
export const indicatorWithTable = `//@version=6
indicator("Table Indicator", overlay=true)

var table infoTable = table.new(position.top_right, 2, 4, bgcolor=color.new(color.black, 80))

if barstate.islast
    table.cell(infoTable, 0, 0, "Metric", text_color=color.white)
    table.cell(infoTable, 1, 0, "Value", text_color=color.white)
    table.cell(infoTable, 0, 1, "Close", text_color=color.gray)
    table.cell(infoTable, 1, 1, str.tostring(close, format.mintick), text_color=color.green)
    table.cell(infoTable, 0, 2, "Change", text_color=color.gray)
    table.cell(infoTable, 1, 2, str.tostring(close - close[1], format.mintick), text_color=close > close[1] ? color.green : color.red)
`;

// Indicator with request.security
export const indicatorWithSecurity = `//@version=6
indicator("Multi-Timeframe", overlay=true)

htfClose = request.security(syminfo.tickerid, "D", close)
htfHigh = request.security(syminfo.tickerid, "D", high)
htfLow = request.security(syminfo.tickerid, "D", low)

plot(htfClose, "Daily Close", color=color.blue, linewidth=2)
plot(htfHigh, "Daily High", color=color.green, style=plot.style_circles)
plot(htfLow, "Daily Low", color=color.red, style=plot.style_circles)
`;

// Indicator with alert conditions
export const indicatorWithAlerts = `//@version=6
indicator("Alert Indicator", overlay=true)

fastMA = ta.ema(close, 12)
slowMA = ta.ema(close, 26)

bullishCross = ta.crossover(fastMA, slowMA)
bearishCross = ta.crossunder(fastMA, slowMA)

plot(fastMA, "Fast", color=color.blue)
plot(slowMA, "Slow", color=color.red)

alertcondition(bullishCross, "Bullish Cross", "Golden cross on {{ticker}}")
alertcondition(bearishCross, "Bearish Cross", "Death cross on {{ticker}}")
`;

// Library definition
export const validLibrary = `//@version=6
// @description A test library with utility functions
library("TestLib", overlay=true)

// @function Calculate percentage change
// @param current Current value
// @param previous Previous value
// @returns Percentage change
export percentChange(float current, float previous) =>
    (current - previous) / previous * 100

// @function Check if value is in range
// @param value Value to check
// @param low Lower bound
// @param high Upper bound
// @returns True if in range
export inRange(float value, float low, float high) =>
    value >= low and value <= high
`;

// Complex indicator with multiple features
export const complexIndicator = `//@version=6
indicator("Complex Indicator", overlay=true, max_lines_count=500, max_labels_count=500)

// === INPUTS ===
grp1 = "Moving Averages"
maType = input.string("EMA", "MA Type", options=["SMA", "EMA", "WMA"], group=grp1)
maLength = input.int(20, "MA Length", minval=1, group=grp1)

grp2 = "RSI Settings"
rsiLength = input.int(14, "RSI Length", group=grp2)
rsiOB = input.float(70.0, "Overbought", group=grp2)
rsiOS = input.float(30.0, "Oversold", group=grp2)

// === CALCULATIONS ===
float ma = switch maType
    "SMA" => ta.sma(close, maLength)
    "EMA" => ta.ema(close, maLength)
    "WMA" => ta.wma(close, maLength)
    => ta.sma(close, maLength)

rsi = ta.rsi(close, rsiLength)
isOB = rsi > rsiOB
isOS = rsi < rsiOS

// === VISUALIZATION ===
plot(ma, "MA", color=color.blue, linewidth=2)
bgcolor(isOB ? color.new(color.red, 90) : isOS ? color.new(color.green, 90) : na)

// === ALERTS ===
alertcondition(isOB, "Overbought", "RSI overbought on {{ticker}}")
alertcondition(isOS, "Oversold", "RSI oversold on {{ticker}}")
`;

// All valid samples as a record
export const validSamples = {
  minimalIndicator,
  indicatorWithInputs,
  validStrategy,
  indicatorWithDrawing,
  indicatorWithTable,
  indicatorWithSecurity,
  indicatorWithAlerts,
  validLibrary,
  complexIndicator,
};
