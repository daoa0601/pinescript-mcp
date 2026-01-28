---
name: pinescript-v6
description: Use when writing or reviewing PineScript v6 code for TradingView. Provides language syntax, common patterns, and best practices.
---

# PineScript v6 Language Reference

## When to Use This Skill

- User asks to create/modify PineScript code
- User mentions TradingView indicators or strategies
- Code validation shows PineScript-related errors
- User wants to understand PineScript syntax or functions

## Version Declaration

Every PineScript v6 script MUST start with the version annotation on the first line:

```pinescript
//@version=6
```

## Script Types

### Indicators

Visual tools that display data on charts without trading logic.

```pinescript
//@version=6
indicator("My Indicator", overlay=true, max_lines_count=500, max_labels_count=500)
```

Key parameters:
- `overlay=true`: Draws on price chart
- `overlay=false`: Draws in separate pane below chart
- `max_lines_count`: Limit for line.new() objects (default 50, max 500)
- `max_labels_count`: Limit for label.new() objects (default 50, max 500)

### Strategies

Backtestable trading logic with entry/exit signals.

```pinescript
//@version=6
strategy("My Strategy", overlay=true,
         default_qty_type=strategy.percent_of_equity,
         default_qty_value=10,
         commission_type=strategy.commission.percent,
         commission_value=0.1,
         initial_capital=10000)
```

Key parameters:
- `default_qty_type`: How position size is calculated
- `initial_capital`: Starting capital for backtests
- `commission_type/value`: Trading costs simulation

### Libraries

Reusable code that can be imported by other scripts.

```pinescript
//@version=6
// @description My utility functions
library("MyLib", overlay=true)

// @function Calculate custom indicator
// @param src Source series
// @param len Period length
// @returns Calculated value
export myFunction(series float src, simple int len) =>
    ta.sma(src, len)
```

## Built-in Functions (ta.* namespace)

### Moving Averages

```pinescript
ta.sma(src, length)      // Simple Moving Average
ta.ema(src, length)      // Exponential Moving Average
ta.wma(src, length)      // Weighted Moving Average
ta.vwma(src, length)     // Volume-Weighted Moving Average
ta.rma(src, length)      // Running Moving Average (Wilder's)
ta.hma(src, length)      // Hull Moving Average
```

### Oscillators

```pinescript
ta.rsi(src, length)                      // RSI (0-100)
ta.stoch(close, high, low, length)       // Stochastic %K
ta.mfi(src, length)                      // Money Flow Index
ta.cci(src, length)                      // Commodity Channel Index

// MACD returns tuple
[macdLine, signalLine, histogram] = ta.macd(src, fastLen, slowLen, sigLen)
```

### Volatility

```pinescript
ta.atr(length)                           // Average True Range
ta.tr                                    // True Range (current bar)

// Bollinger Bands return tuple
[middle, upper, lower] = ta.bb(src, length, mult)
```

### Trend

```pinescript
// DMI returns tuple
[diPlus, diMinus, adx] = ta.dmi(diLen, adxLen)

// Supertrend returns tuple
[supertrend, direction] = ta.supertrend(factor, atrPeriod)
```

### Pivot Points

```pinescript
ta.pivothigh(source, leftbars, rightbars)  // Detect pivot high
ta.pivotlow(source, leftbars, rightbars)   // Detect pivot low
ta.highest(source, length)                  // Highest value
ta.lowest(source, length)                   // Lowest value
```

### Crossovers

```pinescript
ta.crossover(source1, source2)   // source1 crosses above source2
ta.crossunder(source1, source2)  // source1 crosses below source2
ta.cross(source1, source2)       // Either direction
```

## Input Parameters

```pinescript
// Integer input with min/max
length = input.int(14, "Length", minval=1, maxval=500, step=1, tooltip="Lookback period")

// Float input
mult = input.float(2.0, "Multiplier", minval=0.1, maxval=10, step=0.1)

// Boolean input
showSignals = input.bool(true, "Show Signals")

// Source selector
src = input.source(close, "Source")

// String dropdown
maType = input.string("EMA", "MA Type", options=["SMA", "EMA", "WMA", "VWMA"])

// Color input
lineColor = input.color(color.blue, "Line Color")

// Timeframe input
htf = input.timeframe("D", "Higher Timeframe")
```

## Plot Functions

```pinescript
// Basic line plot
plot(value, "Name", color=color.blue, linewidth=2, style=plot.style_line)

// Shapes at conditions
plotshape(condition, "Signal", style=shape.triangleup, location=location.belowbar, color=color.green, size=size.small)

// Background color
bgcolor(condition ? color.new(color.green, 90) : na)

// Horizontal line
hline(50, "Midline", color=color.gray, linestyle=hline.style_dashed)

// Fill between plots
p1 = plot(upper, color=color.blue)
p2 = plot(lower, color=color.blue)
fill(p1, p2, color=color.new(color.blue, 90))
```

## Strategy Functions

```pinescript
// Entry orders
strategy.entry("Long", strategy.long, when=longCondition, qty=positionSize)
strategy.entry("Short", strategy.short, when=shortCondition)

// Exit orders
strategy.close("Long", when=exitCondition)
strategy.close_all(when=closeAllCondition)

// Exit with stop loss and take profit
strategy.exit("Exit Long", "Long",
              stop=stopPrice,
              limit=targetPrice,
              trail_points=trailPoints,
              trail_offset=trailOffset)

// Position info
strategy.position_size  // Current position size (+ long, - short, 0 flat)
strategy.equity         // Current account equity
```

## Request Functions (Multi-Timeframe)

```pinescript
// Get data from higher timeframe
htfClose = request.security(syminfo.tickerid, "D", close, lookahead=barmerge.lookahead_off)

// Get indicator from higher timeframe
htfRsi = request.security(syminfo.tickerid, "4H", ta.rsi(close, 14), lookahead=barmerge.lookahead_off)

// IMPORTANT: Always use lookahead=barmerge.lookahead_off to prevent repainting
```

## Alert Conditions

```pinescript
// Create alert condition
alertcondition(condition, title="Alert Name", message="Alert message with {{ticker}} at {{close}}")

// Strategy alerts (built-in)
// Strategies automatically support alerts for entries/exits
```

## Common Patterns

### Trend Detection

```pinescript
fastMA = ta.ema(close, 20)
slowMA = ta.ema(close, 50)
trend = fastMA > slowMA ? 1 : fastMA < slowMA ? -1 : 0
```

### Crossover Signals

```pinescript
longSignal = ta.crossover(fastMA, slowMA)
shortSignal = ta.crossunder(fastMA, slowMA)
```

### ATR-Based Stops

```pinescript
atr = ta.atr(14)
longStop = close - atr * 2
longTarget = close + atr * 3
```

### Divergence Detection

```pinescript
// Bullish: Price lower low + RSI higher low
rsi = ta.rsi(close, 14)
priceLow = ta.pivotlow(low, 5, 5)
rsiLow = ta.pivotlow(rsi, 5, 5)
// Compare current pivot to previous...
```

## v6 Breaking Changes (from v5)

| v5 Syntax | v6 Syntax |
|-----------|-----------|
| `study()` | `indicator()` |
| `security()` | `request.security()` |
| `na` for bools | Booleans cannot be na - use explicit checks |
| `dynamic_requests=true` | Removed (dynamic by default) |

## Best Practices

1. **Always declare version**: `//@version=6` must be the first line
2. **Use namespaced functions**: `ta.rsi()` not `rsi()`
3. **Avoid repainting**: Never use `lookahead=barmerge.lookahead_on` unless you understand implications
4. **Handle na values**: Use `na(value)` or `nz(value, default)` for safety
5. **Respect resource limits**: Max 500 plots, 500 labels, 500 lines per script
6. **Prefer built-in functions**: They're optimized; avoid manual loops when possible
7. **Use meaningful variable names**: Code should be self-documenting
8. **Group code with section comments**: Improve readability with `// === SECTION ===`

## Resource Limits

- Maximum 500 `plot()` calls
- Maximum 500 `label.new()` objects
- Maximum 500 `line.new()` objects
- Maximum 500 `box.new()` objects
- Maximum 100 `table.new()` objects
- Historical reference limit: depends on chart, typically ~5000 bars

## Type System

```pinescript
// Type annotations (optional but recommended)
int myInt = 14
float myFloat = 2.5
bool myBool = true
string myString = "text"
color myColor = color.blue

// Series vs simple
simple int len = 14      // Constant at compile time
series float src = close // Changes each bar
```

## Error Handling

```pinescript
// Check for na
if na(value)
    // Handle missing data

// Safe division
result = denominator != 0 ? numerator / denominator : 0

// Null coalescing
safeValue = nz(value, 0)  // Returns 0 if value is na
```
