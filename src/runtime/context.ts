/**
 * PineScript Runtime Context
 * Simulates PineScript execution environment for local testing
 */

import type { OHLCVSeries, PineContext, BarState } from './types.js';

/**
 * Create a PineScript execution context from OHLCV data
 *
 * The context provides:
 * - Access to bar data via accessor functions (with lookback support)
 * - Bar state information (index, isFirst, isLast, etc.)
 * - State storage for persistent variables (simulates `var` declarations)
 *
 * @param bars - OHLCV data series (oldest first)
 * @returns PineContext for indicator execution
 */
export function createContext(bars: OHLCVSeries): PineContext {
  const state = new Map<string, unknown>();
  let currentIndex = 0;

  // Create accessor function for price data with lookback
  const createAccessor = (field: keyof Pick<OHLCVSeries[0], 'open' | 'high' | 'low' | 'close' | 'volume'>) => {
    return (offset = 0): number | null => {
      const idx = currentIndex - offset;
      if (idx < 0 || idx >= bars.length) return null;
      return bars[idx][field];
    };
  };

  // Create bar state getter
  const getBarState = (): BarState => ({
    index: currentIndex,
    isFirst: currentIndex === 0,
    isLast: currentIndex === bars.length - 1,
    isConfirmed: true,  // In testing, all bars are confirmed
    isRealtime: false,  // Never in realtime during testing
  });

  return {
    bars,
    get currentIndex() {
      return currentIndex;
    },
    set currentIndex(val: number) {
      currentIndex = val;
    },
    get barState() {
      return getBarState();
    },
    open: createAccessor('open'),
    high: createAccessor('high'),
    low: createAccessor('low'),
    close: createAccessor('close'),
    volume: createAccessor('volume'),
    state,
  };
}

/**
 * Get or initialize a persistent state variable
 * Simulates PineScript `var` declaration behavior
 *
 * @param ctx - PineScript context
 * @param key - Variable name
 * @param initialValue - Initial value (only used on first bar)
 * @returns Current value of the variable
 */
export function getVar<T>(ctx: PineContext, key: string, initialValue: T): T {
  if (ctx.barState.isFirst || !ctx.state.has(key)) {
    ctx.state.set(key, initialValue);
  }
  return ctx.state.get(key) as T;
}

/**
 * Set a persistent state variable
 *
 * @param ctx - PineScript context
 * @param key - Variable name
 * @param value - Value to set
 */
export function setVar<T>(ctx: PineContext, key: string, value: T): void {
  ctx.state.set(key, value);
}

/**
 * PineScript nz() equivalent - replace na with default value
 *
 * @param value - Value that might be null/undefined
 * @param replacement - Replacement value (default: 0)
 * @returns Value or replacement if null/undefined
 */
export function nz<T>(value: T | null | undefined, replacement: T): T {
  return value === null || value === undefined ? replacement : value;
}

/**
 * PineScript na check
 *
 * @param value - Value to check
 * @returns True if value is null/undefined
 */
export function na(value: unknown): boolean {
  return value === null || value === undefined;
}

/**
 * Get bar data at a specific index
 *
 * @param ctx - PineScript context
 * @param index - Bar index (0-based from data start)
 * @returns OHLCV bar data or null if out of bounds
 */
export function getBar(ctx: PineContext, index: number) {
  if (index < 0 || index >= ctx.bars.length) return null;
  return ctx.bars[index];
}

/**
 * Get bar data with offset from current bar
 *
 * @param ctx - PineScript context
 * @param offset - Bars back from current (0 = current, 1 = previous, etc.)
 * @returns OHLCV bar data or null if out of bounds
 */
export function getBarAtOffset(ctx: PineContext, offset: number) {
  return getBar(ctx, ctx.currentIndex - offset);
}
