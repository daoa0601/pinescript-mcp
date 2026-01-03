/**
 * PineScript Runtime Types
 * TypeScript equivalents for PineScript data structures
 */

// =============================================================================
// OHLCV DATA TYPES
// =============================================================================

/**
 * Single OHLCV bar data point
 */
export interface OHLCVBar {
  timestamp: number;      // Unix timestamp in milliseconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

/**
 * OHLCV series - array of bars ordered chronologically (oldest first)
 */
export type OHLCVSeries = OHLCVBar[];

/**
 * Numeric series for indicator outputs (null = na in PineScript)
 */
export type Series = (number | null)[];

/**
 * Boolean series for conditions
 */
export type BooleanSeries = (boolean | null)[];

// =============================================================================
// BAR STATE & CONTEXT
// =============================================================================

/**
 * Bar state information (mirrors PineScript barstate)
 */
export interface BarState {
  index: number;          // Current bar index (0-based from data start)
  isFirst: boolean;       // First bar
  isLast: boolean;        // Last bar
  isConfirmed: boolean;   // Bar is closed
  isRealtime: boolean;    // Real-time bar (always false in testing)
}

/**
 * PineScript execution context
 */
export interface PineContext {
  bars: OHLCVSeries;           // Full OHLCV data
  currentIndex: number;        // Current processing index
  barState: BarState;          // Current bar state

  // Price series accessors (with lookback via offset)
  open: (offset?: number) => number | null;
  high: (offset?: number) => number | null;
  low: (offset?: number) => number | null;
  close: (offset?: number) => number | null;
  volume: (offset?: number) => number | null;

  // State variables (simulates var declarations)
  state: Map<string, unknown>;
}

// =============================================================================
// INDICATOR TYPES
// =============================================================================

/**
 * Indicator function signature
 */
export type IndicatorFunction<T = number> = (
  ctx: PineContext,
  ...args: unknown[]
) => T | null;

/**
 * Result of running an indicator over data
 */
export interface IndicatorResult {
  values: Series;               // Computed values
  signals?: SignalMarker[];     // Optional signal markers
}

/**
 * Signal marker for entry/exit points
 */
export interface SignalMarker {
  type: 'buy' | 'sell' | 'neutral' | 'breakout_11' | 'breakout_33' | 'reversal';
  barIndex: number;
  price: number;
  metadata?: Record<string, unknown>;
}

// =============================================================================
// 1133 PATTERN TYPES
// =============================================================================

/**
 * Candle classification result
 */
export interface CandleClassification {
  barIndex: number;
  type: 0 | 1 | 3;              // 0=neutral, 1=bullish breakout, 3=bearish breakout
  color: 1 | 3;                 // 1=green (close >= open), 3=red (close < open)
}

/**
 * Breakout signal (candle 11 or 33)
 */
export interface BreakoutSignal {
  barIndex: number;
  type: 11 | 33;
  resistance: number;
  support: number;
  trend: 1 | 3;                 // 1=uptrend, 3=downtrend
}

/**
 * Support/Resistance levels
 */
export interface SupportResistanceLevels {
  resistance: number | null;
  resistanceBar: number | null;
  support: number | null;
  supportBar: number | null;
}

/**
 * Trend reversal event
 */
export interface TrendReversal {
  barIndex: number;
  fromTrend: 1 | 3;
  toTrend: 1 | 3;
  triggerPrice: number;
}

/**
 * Full 1133 pattern analysis result
 */
export interface Pattern1133Result {
  trend: 0 | 1 | 3;                          // Final trend state
  candleTypes: CandleClassification[];       // Per-bar candle classification
  breakouts: BreakoutSignal[];               // All breakout signals
  levels: SupportResistanceLevels;           // Final S/R levels
  reversals: TrendReversal[];                // Trend reversal events
  initialized: boolean;                      // Pattern was initialized
  initializationBar: number | null;          // Bar where pattern was first detected
}

// =============================================================================
// VALIDATION TYPES (Extensions)
// =============================================================================

/**
 * Extended validation error with more detail
 */
export interface ExtendedValidationError {
  line: number;
  column?: number;
  endColumn?: number;
  severity: 'error' | 'warning' | 'info';
  code: string;                 // Error code like 'E001', 'W002'
  message: string;
  suggestion?: string;
  relatedInfo?: {
    line: number;
    message: string;
  }[];
}

/**
 * Type information for a variable
 */
export interface TypeInfo {
  name: string;
  type: 'int' | 'float' | 'bool' | 'string' | 'color' | 'series' | 'array' | 'line' | 'label' | 'box' | 'table' | 'unknown';
  isConst: boolean;
  isVar: boolean;
  declaredLine: number;
}

/**
 * Symbol table for type checking
 */
export interface SymbolTable {
  variables: Map<string, TypeInfo>;
  functions: Map<string, FunctionSignature>;
}

/**
 * Function signature for validation
 */
export interface FunctionSignature {
  params: { name: string; type: string; optional: boolean }[];
  returnType: string;
  declaredLine?: number;
}

/**
 * Code suggestion for improvements
 */
export interface CodeSuggestion {
  line: number;
  type: 'refactor' | 'performance' | 'style' | 'best-practice';
  message: string;
  replacement?: string;
}
