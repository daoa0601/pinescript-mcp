/**
 * PineScript Indicator Functions
 * TypeScript implementations of ta.* functions
 */

// Moving Averages
export {
  sma,
  ema,
  rma,
  wma,
  vwma,
  hma,
} from './moving-averages.js';

// Price Action
export {
  highest,
  lowest,
  highestBars,
  lowestBars,
  pivotHigh,
  pivotLow,
  crossover,
  crossunder,
  change,
  rising,
  falling,
} from './price-action.js';

// Custom 1133 Pattern
export {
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
} from './custom.js';
