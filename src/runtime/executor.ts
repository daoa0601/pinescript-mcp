/**
 * PineScript Runtime Executor
 * Runs indicator functions over OHLCV data
 */

import type { OHLCVSeries, Series, IndicatorResult, SignalMarker } from './types.js';
import { createContext } from './context.js';

/**
 * Run an indicator function over OHLCV data
 * Processes each bar sequentially, maintaining state between bars
 *
 * @param bars - OHLCV data series (oldest first)
 * @param indicatorFn - Indicator function that takes context and returns a value
 * @returns Array of indicator values, one per bar
 *
 * @example
 * ```typescript
 * const smaValues = runIndicator(bars, (ctx) => sma(ctx, closeSeries, 14));
 * ```
 */
export function runIndicator<T>(
  bars: OHLCVSeries,
  indicatorFn: (ctx: ReturnType<typeof createContext>) => T
): T[] {
  const ctx = createContext(bars);
  const results: T[] = [];

  for (let i = 0; i < bars.length; i++) {
    ctx.currentIndex = i;
    results.push(indicatorFn(ctx));
  }

  return results;
}

/**
 * Run an indicator and collect signals
 * Useful for strategy testing where we need both values and entry/exit signals
 *
 * @param bars - OHLCV data series
 * @param indicatorFn - Function returning { value, signal? }
 * @returns IndicatorResult with values and signals
 */
export function runIndicatorWithSignals(
  bars: OHLCVSeries,
  indicatorFn: (ctx: ReturnType<typeof createContext>) => {
    value: number | null;
    signal?: SignalMarker;
  }
): IndicatorResult {
  const ctx = createContext(bars);
  const values: Series = [];
  const signals: SignalMarker[] = [];

  for (let i = 0; i < bars.length; i++) {
    ctx.currentIndex = i;
    const result = indicatorFn(ctx);
    values.push(result.value);
    if (result.signal) {
      signals.push(result.signal);
    }
  }

  return { values, signals };
}

/**
 * Run multiple indicators in parallel over the same data
 * Useful when testing related indicators together
 *
 * @param bars - OHLCV data series
 * @param indicators - Object mapping names to indicator functions
 * @returns Object mapping names to result arrays
 */
export function runMultipleIndicators<T extends Record<string, (ctx: ReturnType<typeof createContext>) => unknown>>(
  bars: OHLCVSeries,
  indicators: T
): { [K in keyof T]: ReturnType<T[K]>[] } {
  const ctx = createContext(bars);
  const results = {} as { [K in keyof T]: ReturnType<T[K]>[] };

  // Initialize result arrays
  for (const key of Object.keys(indicators)) {
    results[key as keyof T] = [];
  }

  // Process each bar
  for (let i = 0; i < bars.length; i++) {
    ctx.currentIndex = i;
    for (const [key, fn] of Object.entries(indicators)) {
      results[key as keyof T].push(fn(ctx) as ReturnType<T[keyof T]>);
    }
  }

  return results;
}

/**
 * Build a series from OHLCV data
 * Extracts a single field (open, high, low, close, volume) as a series
 *
 * @param bars - OHLCV data series
 * @param field - Field to extract
 * @returns Numeric series
 */
export function buildSeries(
  bars: OHLCVSeries,
  field: 'open' | 'high' | 'low' | 'close' | 'volume'
): Series {
  return bars.map(bar => bar[field]);
}

/**
 * Compare two series for approximate equality
 * Useful for validating indicator implementations
 *
 * @param series1 - First series
 * @param series2 - Second series
 * @param tolerance - Maximum allowed difference (default: 0.0001)
 * @returns True if series match within tolerance
 */
export function compareSeries(
  series1: Series,
  series2: Series,
  tolerance = 0.0001
): { match: boolean; firstDiff?: { index: number; val1: number | null; val2: number | null } } {
  if (series1.length !== series2.length) {
    return { match: false };
  }

  for (let i = 0; i < series1.length; i++) {
    const v1 = series1[i];
    const v2 = series2[i];

    // Both null is ok
    if (v1 === null && v2 === null) continue;

    // One null, one not
    if (v1 === null || v2 === null) {
      return { match: false, firstDiff: { index: i, val1: v1, val2: v2 } };
    }

    // Check tolerance
    if (Math.abs(v1 - v2) > tolerance) {
      return { match: false, firstDiff: { index: i, val1: v1, val2: v2 } };
    }
  }

  return { match: true };
}

/**
 * Calculate basic statistics for a series
 * Useful for debugging and validation
 *
 * @param series - Numeric series
 * @returns Statistics object
 */
export function seriesStats(series: Series): {
  count: number;
  nullCount: number;
  min: number | null;
  max: number | null;
  mean: number | null;
  first: number | null;
  last: number | null;
} {
  const values = series.filter((v): v is number => v !== null);

  if (values.length === 0) {
    return {
      count: series.length,
      nullCount: series.length,
      min: null,
      max: null,
      mean: null,
      first: null,
      last: null,
    };
  }

  return {
    count: series.length,
    nullCount: series.length - values.length,
    min: Math.min(...values),
    max: Math.max(...values),
    mean: values.reduce((a, b) => a + b, 0) / values.length,
    first: series.find(v => v !== null) ?? null,
    last: [...series].reverse().find(v => v !== null) ?? null,
  };
}
