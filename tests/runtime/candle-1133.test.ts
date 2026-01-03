/**
 * 1133 Candle Pattern Tests
 * Tests for the custom 1133 S/R indicator logic
 */

import { describe, it, expect } from 'vitest';
import {
  candleColor,
  candleType,
  maxHighInRange,
  minLowInRange,
  checkBreakout,
  process1133Pattern,
  candleBody,
  candleRange,
  isDoji,
  isHammer,
  isBullishEngulfing,
  isBearishEngulfing,
} from '../../src/runtime/indicators/custom.js';
import type { OHLCVBar } from '../../src/runtime/types.js';
import { sampleUptrend, expectedUptrendResults } from '../fixtures/ohlcv/sample-uptrend.js';
import { sampleDowntrend, expectedDowntrendResults } from '../fixtures/ohlcv/sample-downtrend.js';
import { createBullishBar, createBearishBar } from '../fixtures/ohlcv/index.js';

describe('candleColor', () => {
  it('should return 1 for bullish candle (close >= open)', () => {
    const bullish: OHLCVBar = {
      timestamp: 0, open: 100, high: 105, low: 99, close: 103, volume: 1000,
    };
    expect(candleColor(bullish)).toBe(1);
  });

  it('should return 1 for doji (close == open)', () => {
    const doji: OHLCVBar = {
      timestamp: 0, open: 100, high: 105, low: 95, close: 100, volume: 1000,
    };
    expect(candleColor(doji)).toBe(1);
  });

  it('should return 3 for bearish candle (close < open)', () => {
    const bearish: OHLCVBar = {
      timestamp: 0, open: 103, high: 105, low: 99, close: 100, volume: 1000,
    };
    expect(candleColor(bearish)).toBe(3);
  });
});

describe('candleType', () => {
  const previous: OHLCVBar = {
    timestamp: 0, open: 100, high: 105, low: 95, close: 102, volume: 1000,
  };

  it('should return 1 when close > previous high (bullish breakout)', () => {
    const current: OHLCVBar = {
      timestamp: 1, open: 103, high: 110, low: 102, close: 108, volume: 1000,
    };
    expect(candleType(current, previous)).toBe(1);
  });

  it('should return 3 when close < previous low (bearish breakout)', () => {
    const current: OHLCVBar = {
      timestamp: 1, open: 96, high: 97, low: 90, close: 92, volume: 1000,
    };
    expect(candleType(current, previous)).toBe(3);
  });

  it('should return 0 when close is within previous range', () => {
    const current: OHLCVBar = {
      timestamp: 1, open: 100, high: 104, low: 98, close: 101, volume: 1000,
    };
    expect(candleType(current, previous)).toBe(0);
  });

  it('should return 0 when close equals previous high', () => {
    const current: OHLCVBar = {
      timestamp: 1, open: 103, high: 106, low: 102, close: 105, volume: 1000,
    };
    expect(candleType(current, previous)).toBe(0);
  });

  it('should return 0 when close equals previous low', () => {
    const current: OHLCVBar = {
      timestamp: 1, open: 96, high: 97, low: 93, close: 95, volume: 1000,
    };
    expect(candleType(current, previous)).toBe(0);
  });
});

describe('maxHighInRange', () => {
  it('should find highest high in range', () => {
    const result = maxHighInRange(sampleUptrend, 4, 0);
    // Highest high in first 5 bars
    const expected = Math.max(
      sampleUptrend[0].high,
      sampleUptrend[1].high,
      sampleUptrend[2].high,
      sampleUptrend[3].high,
      sampleUptrend[4].high,
    );
    expect(result).toBe(expected);
  });

  it('should handle single bar range', () => {
    const result = maxHighInRange(sampleUptrend, 5, 5);
    expect(result).toBe(sampleUptrend[5].high);
  });

  it('should clamp to array bounds', () => {
    const result = maxHighInRange(sampleUptrend, 100, 0);
    expect(result).toBeDefined();
    expect(typeof result).toBe('number');
  });
});

describe('minLowInRange', () => {
  it('should find lowest low in range', () => {
    const result = minLowInRange(sampleUptrend, 4, 0);
    const expected = Math.min(
      sampleUptrend[0].low,
      sampleUptrend[1].low,
      sampleUptrend[2].low,
      sampleUptrend[3].low,
      sampleUptrend[4].low,
    );
    expect(result).toBe(expected);
  });

  it('should handle single bar range', () => {
    const result = minLowInRange(sampleUptrend, 5, 5);
    expect(result).toBe(sampleUptrend[5].low);
  });
});

describe('checkBreakout', () => {
  it('should detect Candle 11 in uptrend', () => {
    const result = checkBreakout(1, 1, 110, 105, 95);
    expect(result).toBe(11);
  });

  it('should not detect Candle 11 if price does not break resistance', () => {
    const result = checkBreakout(1, 1, 103, 105, 95);
    expect(result).toBe(0);
  });

  it('should not detect Candle 11 if wrong candle type', () => {
    const result = checkBreakout(1, 0, 110, 105, 95);
    expect(result).toBe(0);
  });

  it('should not detect Candle 11 in downtrend', () => {
    const result = checkBreakout(3, 1, 110, 105, 95);
    expect(result).toBe(0);
  });

  it('should detect Candle 33 in downtrend', () => {
    const result = checkBreakout(3, 3, 90, 105, 95);
    expect(result).toBe(33);
  });

  it('should not detect Candle 33 if price does not break support', () => {
    const result = checkBreakout(3, 3, 96, 105, 95);
    expect(result).toBe(0);
  });

  it('should not detect Candle 33 if wrong candle type', () => {
    const result = checkBreakout(3, 0, 90, 105, 95);
    expect(result).toBe(0);
  });

  it('should not detect Candle 33 in uptrend', () => {
    const result = checkBreakout(1, 3, 90, 105, 95);
    expect(result).toBe(0);
  });
});

describe('process1133Pattern', () => {
  describe('uptrend data', () => {
    it('should initialize and detect trend', () => {
      const result = process1133Pattern(sampleUptrend, 20);

      expect(result.initialized).toBe(true);
      expect(result.initializationBar).not.toBeNull();
    });

    it('should end in uptrend for uptrend data', () => {
      const result = process1133Pattern(sampleUptrend, 20);
      expect(result.trend).toBe(expectedUptrendResults.expectedTrend);
    });

    it('should detect multiple breakouts', () => {
      const result = process1133Pattern(sampleUptrend, 20);

      // Should have at least some breakouts
      expect(result.breakouts.length).toBeGreaterThan(0);

      // Breakouts should be type 11 in uptrend
      const type11Breakouts = result.breakouts.filter(b => b.type === 11);
      expect(type11Breakouts.length).toBeGreaterThan(0);
    });

    it('should track support and resistance levels', () => {
      const result = process1133Pattern(sampleUptrend, 20);

      expect(result.levels.resistance).not.toBeNull();
      expect(result.levels.support).not.toBeNull();

      // Resistance should be above support
      expect(result.levels.resistance).toBeGreaterThan(result.levels.support!);
    });

    it('should classify all candles', () => {
      const result = process1133Pattern(sampleUptrend, 20);

      expect(result.candleTypes.length).toBe(sampleUptrend.length);

      // All classifications should have valid types
      result.candleTypes.forEach(c => {
        expect([0, 1, 3]).toContain(c.type);
        expect([1, 3]).toContain(c.color);
      });
    });
  });

  describe('downtrend data', () => {
    it('should end in downtrend for downtrend data', () => {
      const result = process1133Pattern(sampleDowntrend, 20);
      expect(result.trend).toBe(expectedDowntrendResults.expectedTrend);
    });

    it('should detect Candle 33 breakouts', () => {
      const result = process1133Pattern(sampleDowntrend, 20);

      const type33Breakouts = result.breakouts.filter(b => b.type === 33);
      expect(type33Breakouts.length).toBeGreaterThan(0);
    });

    it('should detect reversals when support/resistance breaks', () => {
      const result = process1133Pattern(sampleDowntrend, 20);

      // May or may not have reversals depending on data
      // But if there are reversals, they should be valid
      result.reversals.forEach(r => {
        expect([1, 3]).toContain(r.fromTrend);
        expect([1, 3]).toContain(r.toTrend);
        expect(r.fromTrend).not.toBe(r.toTrend);
      });
    });
  });

  describe('edge cases', () => {
    it('should handle empty data', () => {
      const result = process1133Pattern([], 20);

      expect(result.initialized).toBe(false);
      expect(result.breakouts).toHaveLength(0);
      expect(result.trend).toBe(0);
    });

    it('should handle single bar', () => {
      const result = process1133Pattern([sampleUptrend[0]], 20);

      expect(result.initialized).toBe(false);
      expect(result.candleTypes).toHaveLength(1);
    });

    it('should handle small lookback period', () => {
      const result = process1133Pattern(sampleUptrend, 5);

      expect(result.candleTypes.length).toBe(sampleUptrend.length);
    });

    it('should use fallback initialization after 2x lookback', () => {
      // Create data without clear pattern
      const flatData = Array(100).fill(null).map((_, i) => ({
        timestamp: i * 3600000,
        open: 100,
        high: 101,
        low: 99,
        close: 100,
        volume: 1000,
      }));

      const result = process1133Pattern(flatData, 10);

      // Should still initialize via fallback
      expect(result.initialized).toBe(true);
    });
  });
});

describe('Candle Pattern Utilities', () => {
  describe('candleBody', () => {
    it('should calculate body size', () => {
      const bar = createBullishBar(100, 5);
      expect(candleBody(bar)).toBeCloseTo(4, 1); // close - open = 104 - 100 = 4
    });

    it('should return 0 for doji', () => {
      const doji: OHLCVBar = {
        timestamp: 0, open: 100, high: 105, low: 95, close: 100, volume: 1000,
      };
      expect(candleBody(doji)).toBe(0);
    });
  });

  describe('candleRange', () => {
    it('should calculate range (high - low)', () => {
      const bar: OHLCVBar = {
        timestamp: 0, open: 100, high: 110, low: 90, close: 105, volume: 1000,
      };
      expect(candleRange(bar)).toBe(20);
    });
  });

  describe('isDoji', () => {
    it('should identify doji (small body relative to range)', () => {
      const doji: OHLCVBar = {
        timestamp: 0, open: 100, high: 110, low: 90, close: 101, volume: 1000,
      };
      expect(isDoji(doji, 0.1)).toBe(true);
    });

    it('should not identify regular candle as doji', () => {
      const regular = createBullishBar(100, 5);
      expect(isDoji(regular, 0.1)).toBe(false);
    });
  });

  describe('isHammer', () => {
    it('should identify hammer pattern', () => {
      const hammer: OHLCVBar = {
        timestamp: 0,
        open: 100,
        high: 102,
        low: 90,
        close: 101, // Small body
        volume: 1000,
      };
      expect(isHammer(hammer)).toBe(true);
    });

    it('should not identify regular candle as hammer', () => {
      const regular = createBullishBar(100, 5);
      expect(isHammer(regular)).toBe(false);
    });
  });

  describe('isBullishEngulfing', () => {
    it('should identify bullish engulfing', () => {
      const prev: OHLCVBar = {
        timestamp: 0, open: 105, high: 106, low: 100, close: 101, volume: 1000,
      };
      const curr: OHLCVBar = {
        timestamp: 1, open: 100, high: 110, low: 99, close: 108, volume: 1000,
      };
      expect(isBullishEngulfing(curr, prev)).toBe(true);
    });

    it('should not identify non-engulfing as bullish engulfing', () => {
      const prev = createBullishBar(100, 5);
      const curr = createBullishBar(102, 5);
      expect(isBullishEngulfing(curr, prev)).toBe(false);
    });
  });

  describe('isBearishEngulfing', () => {
    it('should identify bearish engulfing', () => {
      const prev: OHLCVBar = {
        timestamp: 0, open: 100, high: 106, low: 99, close: 105, volume: 1000,
      };
      const curr: OHLCVBar = {
        timestamp: 1, open: 106, high: 107, low: 95, close: 98, volume: 1000,
      };
      expect(isBearishEngulfing(curr, prev)).toBe(true);
    });
  });
});
