/**
 * Vitest Setup File
 * Runs before all tests
 */

// Import global test utilities
import { expect } from 'vitest';

// Custom matchers for PineScript testing
expect.extend({
  /**
   * Check if a series value is approximately equal (handles floating point)
   */
  toBeCloseTo(received: number | null, expected: number | null, precision = 10) {
    if (received === null && expected === null) {
      return { pass: true, message: () => 'Both values are null' };
    }
    if (received === null || expected === null) {
      return {
        pass: false,
        message: () => `Expected ${expected} but received ${received}`,
      };
    }
    const pass = Math.abs(received - expected) < Math.pow(10, -precision);
    return {
      pass,
      message: () =>
        pass
          ? `Expected ${received} not to be close to ${expected}`
          : `Expected ${received} to be close to ${expected}`,
    };
  },

  /**
   * Check if a series matches expected values within tolerance
   */
  toMatchSeries(received: (number | null)[], expected: (number | null)[], tolerance = 0.0001) {
    if (received.length !== expected.length) {
      return {
        pass: false,
        message: () =>
          `Series length mismatch: got ${received.length}, expected ${expected.length}`,
      };
    }

    for (let i = 0; i < received.length; i++) {
      const r = received[i];
      const e = expected[i];

      if (r === null && e === null) continue;
      if (r === null || e === null) {
        return {
          pass: false,
          message: () => `At index ${i}: got ${r}, expected ${e}`,
        };
      }
      if (Math.abs(r - e) > tolerance) {
        return {
          pass: false,
          message: () =>
            `At index ${i}: got ${r}, expected ${e} (diff: ${Math.abs(r - e)})`,
        };
      }
    }

    return { pass: true, message: () => 'Series match' };
  },
});

// Extend Vitest types for custom matchers
declare module 'vitest' {
  interface Assertion<T> {
    toMatchSeries(expected: (number | null)[], tolerance?: number): void;
  }
  interface AsymmetricMatchersContaining {
    toMatchSeries(expected: (number | null)[], tolerance?: number): void;
  }
}
