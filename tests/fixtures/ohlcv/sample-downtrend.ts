/**
 * Sample Downtrend OHLCV Data
 * 50 bars with clear bearish structure for testing
 *
 * Features:
 * - Lower highs and lower lows overall
 * - Type 3 candles (close < prev low)
 * - At least 3 potential Candle 33 breakouts
 * - One rally that doesn't break resistance
 */

import type { OHLCVSeries } from '../../../src/runtime/types.js';

const START_TS = 1704067200000;
const HOUR_MS = 3600000;

export const sampleDowntrend: OHLCVSeries = [
  // Phase 1: Initial top (bars 0-4)
  { timestamp: START_TS + 0 * HOUR_MS, open: 150.00, high: 151.00, low: 149.00, close: 149.50, volume: 1000 },
  { timestamp: START_TS + 1 * HOUR_MS, open: 149.50, high: 150.50, low: 148.50, close: 149.00, volume: 1100 },
  { timestamp: START_TS + 2 * HOUR_MS, open: 149.00, high: 149.80, low: 148.00, close: 148.50, volume: 1050 },
  { timestamp: START_TS + 3 * HOUR_MS, open: 148.50, high: 149.50, low: 147.50, close: 148.00, volume: 1200 },
  { timestamp: START_TS + 4 * HOUR_MS, open: 148.00, high: 148.80, low: 147.00, close: 147.50, volume: 1150 },

  // Phase 2: First breakdown - potential Candle 33 (bars 5-9)
  { timestamp: START_TS + 5 * HOUR_MS, open: 147.50, high: 148.00, low: 146.00, close: 146.50, volume: 1500 }, // Type 3
  { timestamp: START_TS + 6 * HOUR_MS, open: 146.50, high: 147.00, low: 144.50, close: 145.00, volume: 1800 }, // Candle 33!
  { timestamp: START_TS + 7 * HOUR_MS, open: 145.00, high: 145.80, low: 144.00, close: 144.50, volume: 1400 },
  { timestamp: START_TS + 8 * HOUR_MS, open: 144.50, high: 145.20, low: 143.50, close: 144.00, volume: 1300 },
  { timestamp: START_TS + 9 * HOUR_MS, open: 144.00, high: 144.80, low: 143.00, close: 143.50, volume: 1250 },

  // Phase 3: Dead cat bounce (bars 10-14)
  { timestamp: START_TS + 10 * HOUR_MS, open: 143.50, high: 145.00, low: 143.20, close: 144.50, volume: 1100 },
  { timestamp: START_TS + 11 * HOUR_MS, open: 144.50, high: 146.00, low: 144.00, close: 145.50, volume: 1000 },
  { timestamp: START_TS + 12 * HOUR_MS, open: 145.50, high: 146.50, low: 145.00, close: 146.00, volume: 900 },
  { timestamp: START_TS + 13 * HOUR_MS, open: 146.00, high: 146.80, low: 144.50, close: 145.00, volume: 1200 },
  { timestamp: START_TS + 14 * HOUR_MS, open: 145.00, high: 145.50, low: 143.00, close: 143.50, volume: 1600 },

  // Phase 4: Second breakdown (bars 15-19)
  { timestamp: START_TS + 15 * HOUR_MS, open: 143.50, high: 144.00, low: 141.50, close: 142.00, volume: 1700 },
  { timestamp: START_TS + 16 * HOUR_MS, open: 142.00, high: 142.50, low: 139.50, close: 140.00, volume: 2000 }, // Candle 33!
  { timestamp: START_TS + 17 * HOUR_MS, open: 140.00, high: 140.80, low: 138.50, close: 139.00, volume: 1800 },
  { timestamp: START_TS + 18 * HOUR_MS, open: 139.00, high: 139.80, low: 137.50, close: 138.00, volume: 1750 },
  { timestamp: START_TS + 19 * HOUR_MS, open: 138.00, high: 138.80, low: 136.50, close: 137.00, volume: 1700 },

  // Phase 5: Consolidation (bars 20-24)
  { timestamp: START_TS + 20 * HOUR_MS, open: 137.00, high: 138.00, low: 136.50, close: 137.50, volume: 1200 },
  { timestamp: START_TS + 21 * HOUR_MS, open: 137.50, high: 138.50, low: 136.80, close: 137.00, volume: 1300 },
  { timestamp: START_TS + 22 * HOUR_MS, open: 137.00, high: 138.00, low: 136.20, close: 136.50, volume: 1100 },
  { timestamp: START_TS + 23 * HOUR_MS, open: 136.50, high: 137.50, low: 135.80, close: 136.00, volume: 1400 },
  { timestamp: START_TS + 24 * HOUR_MS, open: 136.00, high: 137.00, low: 135.50, close: 136.50, volume: 1500 },

  // Phase 6: Third breakdown (bars 25-29)
  { timestamp: START_TS + 25 * HOUR_MS, open: 136.50, high: 137.00, low: 134.50, close: 135.00, volume: 1800 },
  { timestamp: START_TS + 26 * HOUR_MS, open: 135.00, high: 135.50, low: 132.50, close: 133.00, volume: 2200 }, // Candle 33!
  { timestamp: START_TS + 27 * HOUR_MS, open: 133.00, high: 133.80, low: 131.50, close: 132.00, volume: 2000 },
  { timestamp: START_TS + 28 * HOUR_MS, open: 132.00, high: 132.80, low: 130.50, close: 131.00, volume: 1900 },
  { timestamp: START_TS + 29 * HOUR_MS, open: 131.00, high: 131.80, low: 129.50, close: 130.00, volume: 1850 },

  // Phase 7: Continued decline (bars 30-39)
  { timestamp: START_TS + 30 * HOUR_MS, open: 130.00, high: 130.80, low: 129.00, close: 129.50, volume: 1600 },
  { timestamp: START_TS + 31 * HOUR_MS, open: 129.50, high: 130.20, low: 128.50, close: 129.00, volume: 1550 },
  { timestamp: START_TS + 32 * HOUR_MS, open: 129.00, high: 129.80, low: 128.00, close: 128.50, volume: 1500 },
  { timestamp: START_TS + 33 * HOUR_MS, open: 128.50, high: 129.20, low: 127.50, close: 128.00, volume: 1450 },
  { timestamp: START_TS + 34 * HOUR_MS, open: 128.00, high: 128.80, low: 127.00, close: 127.50, volume: 1400 },
  { timestamp: START_TS + 35 * HOUR_MS, open: 127.50, high: 128.20, low: 126.50, close: 127.00, volume: 1350 },
  { timestamp: START_TS + 36 * HOUR_MS, open: 127.00, high: 127.80, low: 126.00, close: 126.50, volume: 1300 },
  { timestamp: START_TS + 37 * HOUR_MS, open: 126.50, high: 127.20, low: 125.50, close: 126.00, volume: 1250 },
  { timestamp: START_TS + 38 * HOUR_MS, open: 126.00, high: 126.80, low: 125.00, close: 125.50, volume: 1200 },
  { timestamp: START_TS + 39 * HOUR_MS, open: 125.50, high: 126.20, low: 124.50, close: 125.00, volume: 1150 },

  // Phase 8: Final capitulation (bars 40-49)
  { timestamp: START_TS + 40 * HOUR_MS, open: 125.00, high: 125.50, low: 123.50, close: 124.00, volume: 1700 },
  { timestamp: START_TS + 41 * HOUR_MS, open: 124.00, high: 124.50, low: 122.50, close: 123.00, volume: 1800 },
  { timestamp: START_TS + 42 * HOUR_MS, open: 123.00, high: 123.50, low: 121.50, close: 122.00, volume: 1900 },
  { timestamp: START_TS + 43 * HOUR_MS, open: 122.00, high: 122.50, low: 120.50, close: 121.00, volume: 2000 },
  { timestamp: START_TS + 44 * HOUR_MS, open: 121.00, high: 121.50, low: 119.50, close: 120.00, volume: 2100 },
  { timestamp: START_TS + 45 * HOUR_MS, open: 120.00, high: 120.50, low: 118.50, close: 119.00, volume: 1800 },
  { timestamp: START_TS + 46 * HOUR_MS, open: 119.00, high: 119.50, low: 117.50, close: 118.00, volume: 1700 },
  { timestamp: START_TS + 47 * HOUR_MS, open: 118.00, high: 118.50, low: 116.50, close: 117.00, volume: 1600 },
  { timestamp: START_TS + 48 * HOUR_MS, open: 117.00, high: 117.50, low: 115.50, close: 116.00, volume: 1500 },
  { timestamp: START_TS + 49 * HOUR_MS, open: 116.00, high: 116.50, low: 114.50, close: 115.00, volume: 1400 },
];

export const expectedDowntrendResults = {
  startPrice: 150.00,
  endPrice: 115.00,
  highestHigh: 151.00,
  lowestLow: 114.50,
  expectedTrend: 3 as const,
  expectedBreakoutCount: 3, // Three Candle 33 breakouts
  rallyBars: [10, 11, 12], // Green candles during rally
};
