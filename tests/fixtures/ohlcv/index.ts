/**
 * OHLCV Test Fixtures
 */

export { sampleUptrend, expectedUptrendResults } from './sample-uptrend.js';
export { sampleDowntrend, expectedDowntrendResults } from './sample-downtrend.js';

import type { OHLCVSeries, OHLCVBar } from '../../../src/runtime/types.js';

/**
 * Generate deterministic OHLCV data for testing
 *
 * @param config - Configuration options
 * @returns Generated OHLCV series
 */
export function generateOHLCVData(config: {
  startPrice: number;
  bars: number;
  trend: 'up' | 'down' | 'range';
  volatility: number;
  startTimestamp?: number;
  intervalMs?: number;
}): OHLCVSeries {
  const {
    startPrice,
    bars,
    trend,
    volatility,
    startTimestamp = Date.now(),
    intervalMs = 3600000, // 1 hour default
  } = config;

  const data: OHLCVSeries = [];
  let price = startPrice;

  // Deterministic "random" using simple LCG
  let seed = 12345;
  const random = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };

  for (let i = 0; i < bars; i++) {
    // Trend bias
    let bias = 0;
    if (trend === 'up') bias = volatility * 0.3;
    else if (trend === 'down') bias = -volatility * 0.3;

    // Generate OHLC
    const change = (random() - 0.5) * volatility + bias;
    const open = price;
    const close = price + change;

    // High and low with some extension
    const extension = random() * volatility * 0.5;
    const high = Math.max(open, close) + extension;
    const low = Math.min(open, close) - extension;

    // Volume with some variation
    const volume = 1000 + random() * 500;

    data.push({
      timestamp: startTimestamp + i * intervalMs,
      open: Math.round(open * 100) / 100,
      high: Math.round(high * 100) / 100,
      low: Math.round(low * 100) / 100,
      close: Math.round(close * 100) / 100,
      volume: Math.round(volume),
    });

    price = close;
  }

  return data;
}

/**
 * Create a simple bar for testing
 */
export function createBar(overrides: Partial<OHLCVBar> = {}): OHLCVBar {
  return {
    timestamp: Date.now(),
    open: 100,
    high: 105,
    low: 95,
    close: 102,
    volume: 1000,
    ...overrides,
  };
}

/**
 * Create a bullish bar (close > open)
 */
export function createBullishBar(base = 100, range = 5): OHLCVBar {
  return {
    timestamp: Date.now(),
    open: base,
    high: base + range,
    low: base - range * 0.2,
    close: base + range * 0.8,
    volume: 1000,
  };
}

/**
 * Create a bearish bar (close < open)
 */
export function createBearishBar(base = 100, range = 5): OHLCVBar {
  return {
    timestamp: Date.now(),
    open: base + range * 0.8,
    high: base + range,
    low: base - range * 0.2,
    close: base,
    volume: 1000,
  };
}
