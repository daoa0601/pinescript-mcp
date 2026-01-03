/**
 * Custom 1133 Candle Pattern Indicators
 * TypeScript implementation of the candle_1133_indicator.pine logic
 *
 * This mirrors the PineScript indicator for local testing and validation.
 * Reference: /test/candle_1133_indicator.pine
 */

import type {
  OHLCVBar,
  OHLCVSeries,
  Pattern1133Result,
  CandleClassification,
  BreakoutSignal,
  SupportResistanceLevels,
  TrendReversal,
} from '../types.js';

/**
 * Determine candle color (bullish or bearish)
 * Mirrors: f_candle_color() - Lines 148-149
 *
 * @param bar - OHLCV bar
 * @returns 1 for green (close >= open), 3 for red (close < open)
 */
export function candleColor(bar: OHLCVBar): 1 | 3 {
  return bar.close >= bar.open ? 1 : 3;
}

/**
 * Determine candle type based on relationship with previous candle
 * Mirrors: f_candle_130() - Lines 168-174
 *
 * Type 1: Current close > Previous high (bullish breakout)
 * Type 3: Current close < Previous low (bearish breakout)
 * Type 0: Neither (neutral/consolidation)
 *
 * @param current - Current bar
 * @param previous - Previous bar
 * @returns Candle type: 0, 1, or 3
 */
export function candleType(current: OHLCVBar, previous: OHLCVBar): 0 | 1 | 3 {
  if (current.close > previous.high) return 1;
  if (current.close < previous.low) return 3;
  return 0;
}

/**
 * Find maximum high in a range of bars
 * Mirrors: f_max_high_in_range() - Lines 190-200
 *
 * @param bars - OHLCV data array
 * @param startIdx - Start index (further back in time, larger value)
 * @param endIdx - End index (closer to current, smaller value)
 * @returns Maximum high value in the range
 */
export function maxHighInRange(
  bars: OHLCVSeries,
  startIdx: number,
  endIdx: number
): number {
  // Clamp indices to valid range
  const safeStart = Math.min(startIdx, bars.length - 1);
  const safeEnd = Math.max(endIdx, 0);

  let maxVal = bars[safeEnd].high;

  for (let i = safeEnd; i <= safeStart; i++) {
    if (i < bars.length && bars[i].high > maxVal) {
      maxVal = bars[i].high;
    }
  }

  return maxVal;
}

/**
 * Find minimum low in a range of bars
 * Mirrors: f_min_low_in_range() - Lines 208-215
 *
 * @param bars - OHLCV data array
 * @param startIdx - Start index (further back)
 * @param endIdx - End index (closer to current)
 * @returns Minimum low value in the range
 */
export function minLowInRange(
  bars: OHLCVSeries,
  startIdx: number,
  endIdx: number
): number {
  const safeStart = Math.min(startIdx, bars.length - 1);
  const safeEnd = Math.max(endIdx, 0);

  let minVal = bars[safeEnd].low;

  for (let i = safeEnd; i <= safeStart; i++) {
    if (i < bars.length && bars[i].low < minVal) {
      minVal = bars[i].low;
    }
  }

  return minVal;
}

/**
 * Check for breakout (Candle 11 or 33)
 * Mirrors: f_check_1133() - Lines 237-252
 *
 * Candle 11: In uptrend + Type 1 candle + Close > resistance (set max high)
 * Candle 33: In downtrend + Type 3 candle + Close < support (set min low)
 *
 * @param currentTrend - Current trend (1 = up, 3 = down)
 * @param candleType130 - Current candle type (0, 1, or 3)
 * @param close - Current close price
 * @param setMaxHigh - Maximum high of current candle set
 * @param setMinLow - Minimum low of current candle set
 * @returns Breakout type: 0 (none), 11 (bullish), or 33 (bearish)
 */
export function checkBreakout(
  currentTrend: 1 | 3,
  candleType130: 0 | 1 | 3,
  close: number,
  setMaxHigh: number,
  setMinLow: number
): 0 | 11 | 33 {
  // Candle 11: Uptrend + Type 1 + Breaks above set max
  if (currentTrend === 1 && candleType130 === 1 && close > setMaxHigh) {
    return 11;
  }

  // Candle 33: Downtrend + Type 3 + Breaks below set min
  if (currentTrend === 3 && candleType130 === 3 && close < setMinLow) {
    return 33;
  }

  return 0;
}

/**
 * Initialize pattern by searching history for first 11/33 breakout
 * Mirrors: f_initialize() - Lines 274-336
 *
 * Scans backwards through history to find the first clear breakout pattern
 * that establishes the initial trend and S/R levels.
 *
 * @param bars - OHLCV data
 * @param lookback - Number of bars to search
 * @returns Initial pattern state or null if not found
 */
function initializePattern(
  bars: OHLCVSeries,
  lookback: number
): {
  trend: 1 | 3;
  breakoutBar: number;
  resistance: number;
  resistanceBar: number;
  support: number;
  supportBar: number;
  setMaxHigh: number;
  setMinLow: number;
} | null {
  // Need at least 2 bars to compare
  if (bars.length < 3) return null;

  // Scan from bar 2 to lookback
  for (let i = 2; i < Math.min(lookback, bars.length - 1); i++) {
    const bar = bars[i];
    const prevBar = bars[i - 1];

    const type130 = candleType(bar, prevBar);
    const colorCurrent = candleColor(bar);
    const colorPrev = candleColor(prevBar);

    // Look for Candle 11 pattern (both candles green + type 1)
    if (type130 === 1 && colorCurrent === 1 && colorPrev === 1) {
      const rangeEnd = Math.min(i + 20, bars.length - 1);
      const prevMaxHigh = maxHighInRange(bars, rangeEnd, i + 1);

      // Check if this bar breaks above all previous highs
      if (bar.close > prevMaxHigh) {
        return {
          trend: 1,
          breakoutBar: i,
          resistance: bar.high,
          resistanceBar: i,
          support: minLowInRange(bars, rangeEnd, i),
          supportBar: i,
          setMaxHigh: bar.high,
          setMinLow: bar.low,
        };
      }
    }

    // Look for Candle 33 pattern (both candles red + type 3)
    if (type130 === 3 && colorCurrent === 3 && colorPrev === 3) {
      const rangeEnd = Math.min(i + 20, bars.length - 1);
      const prevMinLow = minLowInRange(bars, rangeEnd, i + 1);

      // Check if this bar breaks below all previous lows
      if (bar.close < prevMinLow) {
        return {
          trend: 3,
          breakoutBar: i,
          support: bar.low,
          supportBar: i,
          resistance: maxHighInRange(bars, rangeEnd, i),
          resistanceBar: i,
          setMaxHigh: bar.high,
          setMinLow: bar.low,
        };
      }
    }
  }

  return null;
}

/**
 * Process 1133 pattern over entire OHLCV dataset
 * Full implementation of the candle_1133_indicator.pine logic
 *
 * @param bars - OHLCV data series (oldest first)
 * @param lookback - Initialization lookback period (default: 50)
 * @returns Complete pattern analysis result
 */
export function process1133Pattern(
  bars: OHLCVSeries,
  lookback: number = 50
): Pattern1133Result {
  const result: Pattern1133Result = {
    trend: 0,
    candleTypes: [],
    breakouts: [],
    levels: {
      resistance: null,
      resistanceBar: null,
      support: null,
      supportBar: null,
    },
    reversals: [],
    initialized: false,
    initializationBar: null,
  };

  if (bars.length === 0) return result;

  // Handle single bar case - just classify it
  if (bars.length === 1) {
    result.candleTypes.push({
      barIndex: 0,
      type: 0,
      color: candleColor(bars[0]),
    });
    return result;
  }

  // State variables (mirrors Pine Script var declarations)
  let trend: 0 | 1 | 3 = 0;
  let resistance: number | null = null;
  let resistanceBar: number | null = null;
  let support: number | null = null;
  let supportBar: number | null = null;
  let setMaxHigh: number | null = null;
  let setMinLow: number | null = null;
  let initialized = false;

  // Process each bar
  for (let i = 0; i < bars.length; i++) {
    const bar = bars[i];
    const prevBar = i > 0 ? bars[i - 1] : null;

    // Classify candle
    const color = candleColor(bar);
    const type = prevBar ? candleType(bar, prevBar) : 0;

    result.candleTypes.push({
      barIndex: i,
      type: type as 0 | 1 | 3,
      color,
    });

    // STEP 1: Initialization (if not yet initialized and enough data)
    if (!initialized && i >= lookback) {
      const initResult = initializePattern(bars.slice(0, i + 1), lookback);

      if (initResult) {
        trend = initResult.trend;
        resistance = initResult.resistance;
        resistanceBar = initResult.resistanceBar;
        support = initResult.support;
        supportBar = initResult.supportBar;
        setMaxHigh = initResult.setMaxHigh;
        setMinLow = initResult.setMinLow;
        initialized = true;
        result.initializationBar = i;

        // Record initial breakout
        result.breakouts.push({
          barIndex: initResult.breakoutBar,
          type: trend === 1 ? 11 : 33,
          resistance: initResult.resistance,
          support: initResult.support,
          trend,
        });
      }
    }

    // STEP 2: Fallback initialization (if still not initialized after 2x lookback)
    if (!initialized && i >= lookback * 2) {
      trend = color; // Use current candle color as initial trend
      resistance = maxHighInRange(bars, i, Math.max(0, i - lookback));
      support = minLowInRange(bars, i, Math.max(0, i - lookback));
      resistanceBar = i;
      supportBar = i;
      setMaxHigh = bar.high;
      setMinLow = bar.low;
      initialized = true;
      result.initializationBar = i;
    }

    // STEP 3: Process bar after initialization
    if (initialized && i > 0) {
      // Check for breakout (11 or 33)
      const breakoutType = checkBreakout(
        trend as 1 | 3,
        type as 0 | 1 | 3,
        bar.close,
        setMaxHigh ?? bar.high,
        setMinLow ?? bar.low
      );

      if (trend === 1) {
        // UPTREND LOGIC
        if (breakoutType === 11) {
          // Candle 11 confirmed - trend continuation
          result.breakouts.push({
            barIndex: i,
            type: 11,
            resistance: bar.high,
            support: minLowInRange(bars, i, Math.max(0, i - 10)),
            trend: 1,
          });

          resistance = bar.high;
          resistanceBar = i;
          support = minLowInRange(bars, i, Math.max(0, i - 10));
          supportBar = i;
          setMaxHigh = bar.high;
          setMinLow = bar.low;
        } else if (support !== null && bar.close < support) {
          // REVERSAL: Price breaks below support
          result.reversals.push({
            barIndex: i,
            fromTrend: 1,
            toTrend: 3,
            triggerPrice: bar.close,
          });

          trend = 3;
          support = bar.low;
          supportBar = i;
          resistance = setMaxHigh ?? bar.high;
          // Keep resistanceBar as is
          setMaxHigh = bar.high;
          setMinLow = bar.low;
        } else {
          // Continue tracking - update set max/min
          setMaxHigh = Math.max(setMaxHigh ?? bar.high, bar.high);
          setMinLow = Math.min(setMinLow ?? bar.low, bar.low);
        }
      } else if (trend === 3) {
        // DOWNTREND LOGIC
        if (breakoutType === 33) {
          // Candle 33 confirmed - trend continuation
          result.breakouts.push({
            barIndex: i,
            type: 33,
            resistance: maxHighInRange(bars, i, Math.max(0, i - 10)),
            support: bar.low,
            trend: 3,
          });

          support = bar.low;
          supportBar = i;
          resistance = maxHighInRange(bars, i, Math.max(0, i - 10));
          resistanceBar = i;
          setMaxHigh = bar.high;
          setMinLow = bar.low;
        } else if (resistance !== null && bar.close > resistance) {
          // REVERSAL: Price breaks above resistance
          result.reversals.push({
            barIndex: i,
            fromTrend: 3,
            toTrend: 1,
            triggerPrice: bar.close,
          });

          trend = 1;
          resistance = bar.high;
          resistanceBar = i;
          support = setMinLow ?? bar.low;
          // Keep supportBar as is
          setMaxHigh = bar.high;
          setMinLow = bar.low;
        } else {
          // Continue tracking
          setMaxHigh = Math.max(setMaxHigh ?? bar.high, bar.high);
          setMinLow = Math.min(setMinLow ?? bar.low, bar.low);
        }
      }
    }
  }

  // Set final state
  result.trend = trend;
  result.initialized = initialized;
  result.levels = {
    resistance,
    resistanceBar,
    support,
    supportBar,
  };

  return result;
}

/**
 * Calculate candle body size
 *
 * @param bar - OHLCV bar
 * @returns Absolute difference between close and open
 */
export function candleBody(bar: OHLCVBar): number {
  return Math.abs(bar.close - bar.open);
}

/**
 * Calculate candle range (high - low)
 *
 * @param bar - OHLCV bar
 * @returns Total range of the candle
 */
export function candleRange(bar: OHLCVBar): number {
  return bar.high - bar.low;
}

/**
 * Check if candle is a doji (very small body relative to range)
 *
 * @param bar - OHLCV bar
 * @param threshold - Body/range ratio threshold (default: 0.1)
 * @returns True if candle is a doji
 */
export function isDoji(bar: OHLCVBar, threshold = 0.1): boolean {
  const range = candleRange(bar);
  if (range === 0) return true;
  return candleBody(bar) / range <= threshold;
}

/**
 * Check if candle is a hammer (long lower wick)
 *
 * @param bar - OHLCV bar
 * @returns True if candle matches hammer pattern
 */
export function isHammer(bar: OHLCVBar): boolean {
  const body = candleBody(bar);
  const range = candleRange(bar);
  if (range === 0) return false;

  const lowerWick = Math.min(bar.open, bar.close) - bar.low;
  const upperWick = bar.high - Math.max(bar.open, bar.close);

  // Hammer: long lower wick (>2x body), small upper wick (<= body)
  // For very small bodies (doji-like), use range-based criteria
  if (body === 0) {
    return lowerWick > range * 0.6 && upperWick < range * 0.2;
  }

  return lowerWick > body * 2 && upperWick <= body;
}

/**
 * Check for bullish engulfing pattern
 *
 * @param current - Current bar
 * @param previous - Previous bar
 * @returns True if bullish engulfing
 */
export function isBullishEngulfing(current: OHLCVBar, previous: OHLCVBar): boolean {
  const prevBearish = previous.close < previous.open;
  const currBullish = current.close > current.open;

  return prevBearish && currBullish &&
         current.open < previous.close &&
         current.close > previous.open;
}

/**
 * Check for bearish engulfing pattern
 *
 * @param current - Current bar
 * @param previous - Previous bar
 * @returns True if bearish engulfing
 */
export function isBearishEngulfing(current: OHLCVBar, previous: OHLCVBar): boolean {
  const prevBullish = previous.close > previous.open;
  const currBearish = current.close < current.open;

  return prevBullish && currBearish &&
         current.open > previous.close &&
         current.close < previous.open;
}
