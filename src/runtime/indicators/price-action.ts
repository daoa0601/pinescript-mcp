/**
 * Price Action Indicators
 * TypeScript implementations of ta.highest, ta.lowest, ta.pivothigh, ta.pivotlow, etc.
 */

import type { PineContext, Series } from '../types.js';

/**
 * Highest value over period (ta.highest)
 * Returns the maximum value in the last `length` bars
 *
 * @param ctx - PineScript context (used for bounds checking)
 * @param src - Source series
 * @param length - Lookback period
 * @param idx - Current index (defaults to ctx.currentIndex)
 * @returns Highest value or null if insufficient data
 *
 * @example
 * ```pine
 * highestHigh = ta.highest(high, 20)
 * ```
 */
export function highest(
  ctx: PineContext,
  src: Series,
  length: number,
  idx?: number
): number | null {
  const currentIdx = idx ?? ctx.currentIndex;

  if (currentIdx < length - 1) return null;

  let maxVal: number | null = null;

  for (let i = 0; i < length; i++) {
    const val = src[currentIdx - i];
    if (val === null) continue;

    if (maxVal === null || val > maxVal) {
      maxVal = val;
    }
  }

  return maxVal;
}

/**
 * Lowest value over period (ta.lowest)
 * Returns the minimum value in the last `length` bars
 *
 * @param ctx - PineScript context
 * @param src - Source series
 * @param length - Lookback period
 * @param idx - Current index (defaults to ctx.currentIndex)
 * @returns Lowest value or null if insufficient data
 *
 * @example
 * ```pine
 * lowestLow = ta.lowest(low, 20)
 * ```
 */
export function lowest(
  ctx: PineContext,
  src: Series,
  length: number,
  idx?: number
): number | null {
  const currentIdx = idx ?? ctx.currentIndex;

  if (currentIdx < length - 1) return null;

  let minVal: number | null = null;

  for (let i = 0; i < length; i++) {
    const val = src[currentIdx - i];
    if (val === null) continue;

    if (minVal === null || val < minVal) {
      minVal = val;
    }
  }

  return minVal;
}

/**
 * Bars since highest (ta.highestbars)
 * Returns how many bars ago the highest value occurred
 *
 * @param ctx - PineScript context
 * @param src - Source series
 * @param length - Lookback period
 * @returns Negative offset to highest bar, or null if insufficient data
 */
export function highestBars(
  ctx: PineContext,
  src: Series,
  length: number
): number | null {
  const idx = ctx.currentIndex;

  if (idx < length - 1) return null;

  let maxVal: number | null = null;
  let maxOffset = 0;

  for (let i = 0; i < length; i++) {
    const val = src[idx - i];
    if (val === null) continue;

    if (maxVal === null || val > maxVal) {
      maxVal = val;
      maxOffset = -i;  // Negative because PineScript returns negative offset
    }
  }

  return maxOffset;
}

/**
 * Bars since lowest (ta.lowestbars)
 * Returns how many bars ago the lowest value occurred
 *
 * @param ctx - PineScript context
 * @param src - Source series
 * @param length - Lookback period
 * @returns Negative offset to lowest bar, or null if insufficient data
 */
export function lowestBars(
  ctx: PineContext,
  src: Series,
  length: number
): number | null {
  const idx = ctx.currentIndex;

  if (idx < length - 1) return null;

  let minVal: number | null = null;
  let minOffset = 0;

  for (let i = 0; i < length; i++) {
    const val = src[idx - i];
    if (val === null) continue;

    if (minVal === null || val < minVal) {
      minVal = val;
      minOffset = -i;
    }
  }

  return minOffset;
}

/**
 * Pivot High detection (ta.pivothigh)
 * Returns the pivot high value if the bar at `rightBars` ago is a pivot high
 *
 * A pivot high is a bar whose high is higher than both:
 * - All bars within `leftBars` to its left
 * - All bars within `rightBars` to its right
 *
 * @param ctx - PineScript context
 * @param src - Source series (usually high)
 * @param leftBars - Bars to check on the left
 * @param rightBars - Bars to check on the right
 * @returns Pivot high value or null if not a pivot
 */
export function pivotHigh(
  ctx: PineContext,
  src: Series,
  leftBars: number,
  rightBars: number
): number | null {
  const idx = ctx.currentIndex;
  const pivotIdx = idx - rightBars;

  // Need enough bars on both sides
  if (pivotIdx < leftBars || pivotIdx < 0) return null;

  const pivotVal = src[pivotIdx];
  if (pivotVal === null) return null;

  // Check left side
  for (let i = 1; i <= leftBars; i++) {
    const leftVal = src[pivotIdx - i];
    if (leftVal !== null && leftVal >= pivotVal) return null;
  }

  // Check right side
  for (let i = 1; i <= rightBars; i++) {
    const rightVal = src[pivotIdx + i];
    if (rightVal !== null && rightVal >= pivotVal) return null;
  }

  return pivotVal;
}

/**
 * Pivot Low detection (ta.pivotlow)
 * Returns the pivot low value if the bar at `rightBars` ago is a pivot low
 *
 * @param ctx - PineScript context
 * @param src - Source series (usually low)
 * @param leftBars - Bars to check on the left
 * @param rightBars - Bars to check on the right
 * @returns Pivot low value or null if not a pivot
 */
export function pivotLow(
  ctx: PineContext,
  src: Series,
  leftBars: number,
  rightBars: number
): number | null {
  const idx = ctx.currentIndex;
  const pivotIdx = idx - rightBars;

  if (pivotIdx < leftBars || pivotIdx < 0) return null;

  const pivotVal = src[pivotIdx];
  if (pivotVal === null) return null;

  // Check left side
  for (let i = 1; i <= leftBars; i++) {
    const leftVal = src[pivotIdx - i];
    if (leftVal !== null && leftVal <= pivotVal) return null;
  }

  // Check right side
  for (let i = 1; i <= rightBars; i++) {
    const rightVal = src[pivotIdx + i];
    if (rightVal !== null && rightVal <= pivotVal) return null;
  }

  return pivotVal;
}

/**
 * Crossover detection (ta.crossover)
 * Returns true when series1 crosses above series2
 *
 * @param series1 - First series
 * @param series2 - Second series (or constant value)
 * @param idx - Current index
 * @returns True if crossover occurred
 */
export function crossover(
  series1: Series,
  series2: Series | number,
  idx: number
): boolean {
  if (idx < 1) return false;

  const curr1 = series1[idx];
  const prev1 = series1[idx - 1];
  const curr2 = typeof series2 === 'number' ? series2 : series2[idx];
  const prev2 = typeof series2 === 'number' ? series2 : series2[idx - 1];

  if (curr1 === null || prev1 === null || curr2 === null || prev2 === null) {
    return false;
  }

  return prev1 <= prev2 && curr1 > curr2;
}

/**
 * Crossunder detection (ta.crossunder)
 * Returns true when series1 crosses below series2
 *
 * @param series1 - First series
 * @param series2 - Second series (or constant value)
 * @param idx - Current index
 * @returns True if crossunder occurred
 */
export function crossunder(
  series1: Series,
  series2: Series | number,
  idx: number
): boolean {
  if (idx < 1) return false;

  const curr1 = series1[idx];
  const prev1 = series1[idx - 1];
  const curr2 = typeof series2 === 'number' ? series2 : series2[idx];
  const prev2 = typeof series2 === 'number' ? series2 : series2[idx - 1];

  if (curr1 === null || prev1 === null || curr2 === null || prev2 === null) {
    return false;
  }

  return prev1 >= prev2 && curr1 < curr2;
}

/**
 * Value change detection (ta.change)
 * Returns the difference between current value and value `length` bars ago
 *
 * @param src - Source series
 * @param idx - Current index
 * @param length - Bars to look back (default: 1)
 * @returns Difference or null if insufficient data
 */
export function change(src: Series, idx: number, length = 1): number | null {
  if (idx < length) return null;

  const curr = src[idx];
  const prev = src[idx - length];

  if (curr === null || prev === null) return null;

  return curr - prev;
}

/**
 * Rising detection (ta.rising)
 * Returns true if value has been rising for `length` bars
 *
 * @param src - Source series
 * @param idx - Current index
 * @param length - Number of bars to check
 * @returns True if rising
 */
export function rising(src: Series, idx: number, length: number): boolean {
  if (idx < length) return false;

  for (let i = 0; i < length; i++) {
    const curr = src[idx - i];
    const prev = src[idx - i - 1];
    if (curr === null || prev === null || curr <= prev) return false;
  }

  return true;
}

/**
 * Falling detection (ta.falling)
 * Returns true if value has been falling for `length` bars
 *
 * @param src - Source series
 * @param idx - Current index
 * @param length - Number of bars to check
 * @returns True if falling
 */
export function falling(src: Series, idx: number, length: number): boolean {
  if (idx < length) return false;

  for (let i = 0; i < length; i++) {
    const curr = src[idx - i];
    const prev = src[idx - i - 1];
    if (curr === null || prev === null || curr >= prev) return false;
  }

  return true;
}
