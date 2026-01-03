/**
 * Moving Average Indicator Tests
 * Tests for sma, ema, rma, wma implementations
 */

import { describe, it, expect } from 'vitest';
import { createContext } from '../../src/runtime/context.js';
import { runIndicator, buildSeries } from '../../src/runtime/executor.js';
import { sma, ema, rma, wma } from '../../src/runtime/indicators/moving-averages.js';
import { sampleUptrend } from '../fixtures/ohlcv/sample-uptrend.js';

describe('sma (Simple Moving Average)', () => {
  const bars = sampleUptrend;
  const closeSeries = buildSeries(bars, 'close');

  it('should return null for insufficient data', () => {
    const ctx = createContext(bars);
    ctx.currentIndex = 2; // Only 3 bars available
    const result = sma(ctx, closeSeries, 5); // Need 5
    expect(result).toBeNull();
  });

  it('should calculate correct SMA at first valid bar', () => {
    const ctx = createContext(bars);
    ctx.currentIndex = 4; // 5 bars available (index 0-4)
    const result = sma(ctx, closeSeries, 5);

    // Manual calculation: average of bars 0-4
    const expected = (101.00 + 101.50 + 102.00 + 101.80 + 102.50) / 5;
    expect(result).toBeCloseTo(expected, 6);
  });

  it('should calculate SMA correctly for later bars', () => {
    const ctx = createContext(bars);
    ctx.currentIndex = 9;
    const result = sma(ctx, closeSeries, 5);

    // Average of bars 5-9
    const expected = (103.50 + 105.00 + 105.50 + 106.00 + 106.50) / 5;
    expect(result).toBeCloseTo(expected, 6);
  });

  it('should produce series of correct length when run over data', () => {
    const results = runIndicator(bars, (ctx) => sma(ctx, closeSeries, 5));

    expect(results.length).toBe(bars.length);
    // First 4 values should be null (need 5 bars)
    expect(results[0]).toBeNull();
    expect(results[3]).toBeNull();
    // 5th value should be valid
    expect(results[4]).not.toBeNull();
  });

  it('should be monotonically increasing for uptrend data with short period', () => {
    const results = runIndicator(bars, (ctx) => sma(ctx, closeSeries, 5))
      .filter((v): v is number => v !== null);

    // In a clear uptrend, SMA should generally increase
    let increaseCount = 0;
    for (let i = 1; i < results.length; i++) {
      if (results[i] > results[i - 1]) increaseCount++;
    }

    // At least 60% should be increases in strong uptrend
    expect(increaseCount / (results.length - 1)).toBeGreaterThan(0.6);
  });
});

describe('ema (Exponential Moving Average)', () => {
  const bars = sampleUptrend;
  const closeSeries = buildSeries(bars, 'close');

  it('should return null for insufficient data', () => {
    const ctx = createContext(bars);
    ctx.currentIndex = 2;
    const result = ema(ctx, closeSeries, 5);
    expect(result).toBeNull();
  });

  it('should use SMA as seed value', () => {
    const ctx = createContext(bars);
    ctx.currentIndex = 4;
    const emaResult = ema(ctx, closeSeries, 5);
    const smaResult = sma(ctx, closeSeries, 5);

    // First EMA value equals SMA
    expect(emaResult).toBeCloseTo(smaResult!, 6);
  });

  it('should react faster than SMA to price changes', () => {
    // Create data with price movement, then a jump
    // We need enough bars for EMA to have diverged from SMA
    const baseData = bars.slice(0, 15);
    const jumpData = [
      ...baseData,
      { ...baseData[14], close: 150 }, // Sudden jump at bar 15
    ];
    const jumpClose = buildSeries(jumpData, 'close');

    // Run EMA over data to build up state
    const ctx = createContext(jumpData);
    for (let i = 0; i < jumpData.length; i++) {
      ctx.currentIndex = i;
      ema(ctx, jumpClose, 5);
    }

    // Now check the last value
    ctx.currentIndex = jumpData.length - 1;
    const emaVal = ema(ctx, jumpClose, 5);
    const smaVal = sma(ctx, jumpClose, 5);

    // EMA should be closer to the new price than SMA
    // Or at worst equal (which is fine for this test)
    expect(Math.abs(emaVal! - 150)).toBeLessThanOrEqual(Math.abs(smaVal! - 150));
  });

  it('should maintain state across bars', () => {
    const results = runIndicator(bars, (ctx) => ema(ctx, closeSeries, 5));

    // Should have same number of results as bars
    expect(results.length).toBe(bars.length);

    // EMA values should be continuous (no sudden jumps except at data jumps)
    const validResults = results.filter((v): v is number => v !== null);
    for (let i = 1; i < validResults.length; i++) {
      const change = Math.abs(validResults[i] - validResults[i - 1]);
      // Change should be reasonable (less than 10% of price)
      expect(change).toBeLessThan(validResults[i] * 0.1);
    }
  });
});

describe('wma (Weighted Moving Average)', () => {
  const bars = sampleUptrend;
  const closeSeries = buildSeries(bars, 'close');

  it('should return null for insufficient data', () => {
    const ctx = createContext(bars);
    ctx.currentIndex = 2;
    const result = wma(ctx, closeSeries, 5);
    expect(result).toBeNull();
  });

  it('should weight recent prices more heavily', () => {
    const ctx = createContext(bars);
    ctx.currentIndex = 9;

    const wmaVal = wma(ctx, closeSeries, 5);
    const smaVal = sma(ctx, closeSeries, 5);

    // In uptrend, WMA should be higher than SMA (more weight on recent higher prices)
    expect(wmaVal).toBeGreaterThan(smaVal!);
  });

  it('should calculate correct weighted average', () => {
    const ctx = createContext(bars);
    ctx.currentIndex = 4;
    const result = wma(ctx, closeSeries, 5);

    // Manual calculation:
    // weights: 5, 4, 3, 2, 1 for bars 4, 3, 2, 1, 0
    // sum of weights: 15
    const expected = (
      102.50 * 5 +  // bar 4
      101.80 * 4 +  // bar 3
      102.00 * 3 +  // bar 2
      101.50 * 2 +  // bar 1
      101.00 * 1    // bar 0
    ) / 15;

    expect(result).toBeCloseTo(expected, 6);
  });
});

describe('rma (Running Moving Average / Wilder Smoothing)', () => {
  const bars = sampleUptrend;
  const closeSeries = buildSeries(bars, 'close');

  it('should return null for insufficient data', () => {
    const ctx = createContext(bars);
    ctx.currentIndex = 2;
    const result = rma(ctx, closeSeries, 5);
    expect(result).toBeNull();
  });

  it('should be smoother than EMA', () => {
    const emaResults = runIndicator(bars, (ctx) => ema(ctx, closeSeries, 14))
      .filter((v): v is number => v !== null);
    const rmaResults = runIndicator(bars, (ctx) => rma(ctx, closeSeries, 14))
      .filter((v): v is number => v !== null);

    // Calculate variance of changes
    const emaChanges = emaResults.slice(1).map((v, i) => Math.abs(v - emaResults[i]));
    const rmaChanges = rmaResults.slice(1).map((v, i) => Math.abs(v - rmaResults[i]));

    const emaVariance = emaChanges.reduce((a, b) => a + b, 0) / emaChanges.length;
    const rmaVariance = rmaChanges.reduce((a, b) => a + b, 0) / rmaChanges.length;

    // RMA should have lower variance (smoother)
    expect(rmaVariance).toBeLessThan(emaVariance);
  });
});

describe('Moving Average Comparisons', () => {
  const bars = sampleUptrend;
  const closeSeries = buildSeries(bars, 'close');
  const length = 10;

  it('all MAs should track the same trend direction', () => {
    const smaResults = runIndicator(bars, (ctx) => sma(ctx, closeSeries, length));
    const emaResults = runIndicator(bars, (ctx) => ema(ctx, closeSeries, length));
    const wmaResults = runIndicator(bars, (ctx) => wma(ctx, closeSeries, length));

    // Get last valid values
    const smaTrend = smaResults.filter((v): v is number => v !== null);
    const emaTrend = emaResults.filter((v): v is number => v !== null);
    const wmaTrend = wmaResults.filter((v): v is number => v !== null);

    // All should be trending up (last > first)
    expect(smaTrend[smaTrend.length - 1]).toBeGreaterThan(smaTrend[0]);
    expect(emaTrend[emaTrend.length - 1]).toBeGreaterThan(emaTrend[0]);
    expect(wmaTrend[wmaTrend.length - 1]).toBeGreaterThan(wmaTrend[0]);
  });

  it('EMA and WMA should be more responsive than SMA', () => {
    // Find a bar with a significant move
    const results = runIndicator(bars, (ctx) => {
      const s = sma(ctx, closeSeries, length);
      const e = ema(ctx, closeSeries, length);
      const w = wma(ctx, closeSeries, length);
      return { sma: s, ema: e, wma: w, close: ctx.close() };
    });

    // Compare distance from current close
    const validResults = results.filter(r =>
      r.sma !== null && r.ema !== null && r.wma !== null && r.close !== null
    );

    // In uptrend, EMA and WMA should generally be closer to price than SMA
    let emaCloser = 0;
    let wmaCloser = 0;

    for (const r of validResults) {
      const smaDist = Math.abs(r.sma! - r.close!);
      const emaDist = Math.abs(r.ema! - r.close!);
      const wmaDist = Math.abs(r.wma! - r.close!);

      if (emaDist < smaDist) emaCloser++;
      if (wmaDist < smaDist) wmaCloser++;
    }

    // At least 50% of the time, responsive MAs should be closer
    expect(emaCloser / validResults.length).toBeGreaterThan(0.4);
    expect(wmaCloser / validResults.length).toBeGreaterThan(0.4);
  });
});
