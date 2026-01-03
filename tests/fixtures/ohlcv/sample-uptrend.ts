/**
 * Sample Uptrend OHLCV Data
 * 50 bars with clear bullish structure for testing
 *
 * Features:
 * - Higher highs and higher lows overall
 * - Type 1 candles (close > prev high)
 * - At least 3 potential Candle 11 breakouts
 * - One pullback that doesn't break support
 */

import type { OHLCVSeries } from '../../../src/runtime/types.js';

// Starting timestamp: 2024-01-01 00:00:00 UTC
const START_TS = 1704067200000;
const HOUR_MS = 3600000;

export const sampleUptrend: OHLCVSeries = [
  // Phase 1: Initial consolidation (bars 0-4)
  { timestamp: START_TS + 0 * HOUR_MS, open: 100.00, high: 101.50, low: 99.50, close: 101.00, volume: 1000 },
  { timestamp: START_TS + 1 * HOUR_MS, open: 101.00, high: 102.00, low: 100.50, close: 101.50, volume: 1100 },
  { timestamp: START_TS + 2 * HOUR_MS, open: 101.50, high: 102.50, low: 101.00, close: 102.00, volume: 1050 },
  { timestamp: START_TS + 3 * HOUR_MS, open: 102.00, high: 102.80, low: 101.50, close: 101.80, volume: 950 },
  { timestamp: START_TS + 4 * HOUR_MS, open: 101.80, high: 103.00, low: 101.50, close: 102.50, volume: 1200 },

  // Phase 2: First breakout - potential Candle 11 (bars 5-9)
  { timestamp: START_TS + 5 * HOUR_MS, open: 102.50, high: 104.00, low: 102.20, close: 103.50, volume: 1500 }, // Type 1: close > prev high
  { timestamp: START_TS + 6 * HOUR_MS, open: 103.50, high: 105.50, low: 103.20, close: 105.00, volume: 1800 }, // Type 1: close > prev high (Candle 11!)
  { timestamp: START_TS + 7 * HOUR_MS, open: 105.00, high: 106.00, low: 104.50, close: 105.50, volume: 1400 },
  { timestamp: START_TS + 8 * HOUR_MS, open: 105.50, high: 106.50, low: 105.00, close: 106.00, volume: 1300 },
  { timestamp: START_TS + 9 * HOUR_MS, open: 106.00, high: 107.00, low: 105.50, close: 106.50, volume: 1250 },

  // Phase 3: Pullback (bars 10-14) - tests support holding
  { timestamp: START_TS + 10 * HOUR_MS, open: 106.50, high: 107.00, low: 105.00, close: 105.50, volume: 1100 }, // Red candle
  { timestamp: START_TS + 11 * HOUR_MS, open: 105.50, high: 106.00, low: 104.50, close: 105.00, volume: 1000 }, // Red candle
  { timestamp: START_TS + 12 * HOUR_MS, open: 105.00, high: 105.50, low: 104.00, close: 104.50, volume: 900 },  // Support test
  { timestamp: START_TS + 13 * HOUR_MS, open: 104.50, high: 106.00, low: 104.20, close: 105.80, volume: 1200 }, // Bounce
  { timestamp: START_TS + 14 * HOUR_MS, open: 105.80, high: 107.50, low: 105.50, close: 107.00, volume: 1600 }, // Recovery

  // Phase 4: Second breakout (bars 15-19)
  { timestamp: START_TS + 15 * HOUR_MS, open: 107.00, high: 108.50, low: 106.80, close: 108.00, volume: 1700 }, // Type 1
  { timestamp: START_TS + 16 * HOUR_MS, open: 108.00, high: 110.00, low: 107.80, close: 109.50, volume: 2000 }, // Candle 11!
  { timestamp: START_TS + 17 * HOUR_MS, open: 109.50, high: 111.00, low: 109.00, close: 110.50, volume: 1800 },
  { timestamp: START_TS + 18 * HOUR_MS, open: 110.50, high: 112.00, low: 110.00, close: 111.50, volume: 1750 },
  { timestamp: START_TS + 19 * HOUR_MS, open: 111.50, high: 113.00, low: 111.00, close: 112.50, volume: 1700 },

  // Phase 5: Consolidation (bars 20-24)
  { timestamp: START_TS + 20 * HOUR_MS, open: 112.50, high: 113.00, low: 111.50, close: 112.00, volume: 1200 },
  { timestamp: START_TS + 21 * HOUR_MS, open: 112.00, high: 113.50, low: 111.80, close: 113.00, volume: 1300 },
  { timestamp: START_TS + 22 * HOUR_MS, open: 113.00, high: 113.80, low: 112.20, close: 112.50, volume: 1100 },
  { timestamp: START_TS + 23 * HOUR_MS, open: 112.50, high: 114.00, low: 112.30, close: 113.50, volume: 1400 },
  { timestamp: START_TS + 24 * HOUR_MS, open: 113.50, high: 114.50, low: 113.00, close: 114.00, volume: 1500 },

  // Phase 6: Third breakout (bars 25-29)
  { timestamp: START_TS + 25 * HOUR_MS, open: 114.00, high: 115.50, low: 113.80, close: 115.00, volume: 1800 }, // Type 1
  { timestamp: START_TS + 26 * HOUR_MS, open: 115.00, high: 117.00, low: 114.80, close: 116.50, volume: 2200 }, // Candle 11!
  { timestamp: START_TS + 27 * HOUR_MS, open: 116.50, high: 118.00, low: 116.00, close: 117.50, volume: 2000 },
  { timestamp: START_TS + 28 * HOUR_MS, open: 117.50, high: 119.00, low: 117.00, close: 118.50, volume: 1900 },
  { timestamp: START_TS + 29 * HOUR_MS, open: 118.50, high: 120.00, low: 118.00, close: 119.50, volume: 1850 },

  // Phase 7: Continuation (bars 30-39)
  { timestamp: START_TS + 30 * HOUR_MS, open: 119.50, high: 120.50, low: 119.00, close: 120.00, volume: 1600 },
  { timestamp: START_TS + 31 * HOUR_MS, open: 120.00, high: 121.00, low: 119.50, close: 120.50, volume: 1550 },
  { timestamp: START_TS + 32 * HOUR_MS, open: 120.50, high: 121.50, low: 120.00, close: 121.00, volume: 1500 },
  { timestamp: START_TS + 33 * HOUR_MS, open: 121.00, high: 122.00, low: 120.50, close: 121.50, volume: 1450 },
  { timestamp: START_TS + 34 * HOUR_MS, open: 121.50, high: 122.50, low: 121.00, close: 122.00, volume: 1400 },
  { timestamp: START_TS + 35 * HOUR_MS, open: 122.00, high: 123.00, low: 121.50, close: 122.50, volume: 1350 },
  { timestamp: START_TS + 36 * HOUR_MS, open: 122.50, high: 123.50, low: 122.00, close: 123.00, volume: 1300 },
  { timestamp: START_TS + 37 * HOUR_MS, open: 123.00, high: 124.00, low: 122.50, close: 123.50, volume: 1250 },
  { timestamp: START_TS + 38 * HOUR_MS, open: 123.50, high: 124.50, low: 123.00, close: 124.00, volume: 1200 },
  { timestamp: START_TS + 39 * HOUR_MS, open: 124.00, high: 125.00, low: 123.50, close: 124.50, volume: 1150 },

  // Phase 8: Final push (bars 40-49)
  { timestamp: START_TS + 40 * HOUR_MS, open: 124.50, high: 126.00, low: 124.00, close: 125.50, volume: 1700 },
  { timestamp: START_TS + 41 * HOUR_MS, open: 125.50, high: 127.00, low: 125.00, close: 126.50, volume: 1800 },
  { timestamp: START_TS + 42 * HOUR_MS, open: 126.50, high: 128.00, low: 126.00, close: 127.50, volume: 1900 },
  { timestamp: START_TS + 43 * HOUR_MS, open: 127.50, high: 129.00, low: 127.00, close: 128.50, volume: 2000 },
  { timestamp: START_TS + 44 * HOUR_MS, open: 128.50, high: 130.00, low: 128.00, close: 129.50, volume: 2100 },
  { timestamp: START_TS + 45 * HOUR_MS, open: 129.50, high: 130.50, low: 129.00, close: 130.00, volume: 1800 },
  { timestamp: START_TS + 46 * HOUR_MS, open: 130.00, high: 131.00, low: 129.50, close: 130.50, volume: 1700 },
  { timestamp: START_TS + 47 * HOUR_MS, open: 130.50, high: 131.50, low: 130.00, close: 131.00, volume: 1600 },
  { timestamp: START_TS + 48 * HOUR_MS, open: 131.00, high: 132.00, low: 130.50, close: 131.50, volume: 1500 },
  { timestamp: START_TS + 49 * HOUR_MS, open: 131.50, high: 132.50, low: 131.00, close: 132.00, volume: 1400 },
];

// Export expected results for testing
export const expectedUptrendResults = {
  startPrice: 100.00,
  endPrice: 132.00,
  highestHigh: 132.50,
  lowestLow: 99.50,
  expectedTrend: 1 as const,
  expectedBreakoutCount: 3, // Three Candle 11 breakouts
  pullbackBars: [10, 11, 12], // Red candles during pullback
};
