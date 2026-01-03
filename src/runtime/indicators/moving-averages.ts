/**
 * Moving Average Indicators
 * TypeScript implementations of PineScript ta.sma, ta.ema, ta.rma, ta.wma
 */

import type { PineContext, Series } from '../types.js';

/**
 * Simple Moving Average (ta.sma)
 * Calculates the arithmetic mean of the last `length` values
 *
 * @param ctx - PineScript context
 * @param src - Source series
 * @param length - Period length
 * @returns SMA value or null if insufficient data
 *
 * @example
 * ```pine
 * smaValue = ta.sma(close, 14)
 * ```
 */
export function sma(ctx: PineContext, src: Series, length: number): number | null {
  const idx = ctx.currentIndex;

  // Need at least `length` bars
  if (idx < length - 1) return null;

  let sum = 0;
  for (let i = 0; i < length; i++) {
    const val = src[idx - i];
    if (val === null) return null;
    sum += val;
  }

  return sum / length;
}

/**
 * Exponential Moving Average (ta.ema)
 * Uses exponential weighting with smoothing factor alpha = 2 / (length + 1)
 *
 * @param ctx - PineScript context
 * @param src - Source series
 * @param length - Period length
 * @returns EMA value or null if insufficient data
 *
 * @example
 * ```pine
 * emaValue = ta.ema(close, 14)
 * ```
 */
export function ema(ctx: PineContext, src: Series, length: number): number | null {
  const idx = ctx.currentIndex;
  const stateKey = `ema_${length}`;

  // Get previous EMA from state (handle undefined as null)
  const prevEmaRaw = ctx.state.get(stateKey);
  let prevEma: number | null = prevEmaRaw === undefined ? null : prevEmaRaw as number | null;

  const currentVal = src[idx];
  if (currentVal === null) return null;

  // For first `length - 1` bars, return null
  if (idx < length - 1) {
    ctx.state.set(stateKey, null);
    return null;
  }

  // First bar or no previous value: use SMA as seed
  if (prevEma === null) {
    // Calculate initial SMA
    prevEma = sma(ctx, src, length);
    if (prevEma === null) return null;
    ctx.state.set(stateKey, prevEma);
    return prevEma;
  }

  // Calculate EMA: EMA = alpha * current + (1 - alpha) * prevEMA
  const alpha = 2 / (length + 1);
  const newEma = alpha * currentVal + (1 - alpha) * prevEma;

  ctx.state.set(stateKey, newEma);
  return newEma;
}

/**
 * Running Moving Average (ta.rma)
 * Also known as Wilder's Smoothing, used in RSI calculation
 * Uses alpha = 1 / length
 *
 * @param ctx - PineScript context
 * @param src - Source series
 * @param length - Period length
 * @returns RMA value or null if insufficient data
 */
export function rma(ctx: PineContext, src: Series, length: number): number | null {
  const idx = ctx.currentIndex;
  const stateKey = `rma_${length}`;

  // Get previous RMA from state (handle undefined as null)
  const prevRmaRaw = ctx.state.get(stateKey);
  let prevRma: number | null = prevRmaRaw === undefined ? null : prevRmaRaw as number | null;

  const currentVal = src[idx];
  if (currentVal === null) return null;

  // For first `length - 1` bars, return null
  if (idx < length - 1) {
    ctx.state.set(stateKey, null);
    return null;
  }

  // First calculation: use SMA as seed
  if (prevRma === null) {
    prevRma = sma(ctx, src, length);
    if (prevRma === null) return null;
    ctx.state.set(stateKey, prevRma);
    return prevRma;
  }

  // RMA = (prevRMA * (length - 1) + current) / length
  const alpha = 1 / length;
  const newRma = alpha * currentVal + (1 - alpha) * prevRma;

  ctx.state.set(stateKey, newRma);
  return newRma;
}

/**
 * Weighted Moving Average (ta.wma)
 * Applies linear weights: most recent bar has weight `length`, oldest has weight 1
 *
 * @param ctx - PineScript context
 * @param src - Source series
 * @param length - Period length
 * @returns WMA value or null if insufficient data
 */
export function wma(ctx: PineContext, src: Series, length: number): number | null {
  const idx = ctx.currentIndex;

  if (idx < length - 1) return null;

  let weightedSum = 0;
  let totalWeight = 0;

  for (let i = 0; i < length; i++) {
    const val = src[idx - i];
    if (val === null) return null;

    // Weight: length for most recent, 1 for oldest
    const weight = length - i;
    weightedSum += val * weight;
    totalWeight += weight;
  }

  return weightedSum / totalWeight;
}

/**
 * Volume Weighted Moving Average (ta.vwma)
 * Average price weighted by volume
 *
 * @param ctx - PineScript context
 * @param src - Source series (usually close)
 * @param length - Period length
 * @returns VWMA value or null if insufficient data
 */
export function vwma(ctx: PineContext, src: Series, length: number): number | null {
  const idx = ctx.currentIndex;

  if (idx < length - 1) return null;

  let volumeSum = 0;
  let priceVolumeSum = 0;

  for (let i = 0; i < length; i++) {
    const price = src[idx - i];
    const vol = ctx.bars[idx - i]?.volume;

    if (price === null || vol === undefined) return null;

    priceVolumeSum += price * vol;
    volumeSum += vol;
  }

  if (volumeSum === 0) return null;
  return priceVolumeSum / volumeSum;
}

/**
 * Hull Moving Average (ta.hma)
 * Reduces lag while maintaining smoothness
 * HMA = WMA(2 * WMA(n/2) - WMA(n), sqrt(n))
 *
 * @param ctx - PineScript context
 * @param src - Source series
 * @param length - Period length
 * @returns HMA value or null if insufficient data
 */
export function hma(ctx: PineContext, src: Series, length: number): number | null {
  const halfLength = Math.floor(length / 2);
  const sqrtLength = Math.floor(Math.sqrt(length));

  // Calculate WMA(n/2) and WMA(n)
  const wmaHalf = wma(ctx, src, halfLength);
  const wmaFull = wma(ctx, src, length);

  if (wmaHalf === null || wmaFull === null) return null;

  // Create intermediate series: 2 * WMA(n/2) - WMA(n)
  // For simplicity, we'll use the current value
  const intermediate = 2 * wmaHalf - wmaFull;

  // In a proper implementation, we'd need to track the intermediate series
  // For now, return a simplified approximation
  // TODO: Implement proper HMA with intermediate series tracking
  return intermediate;
}
