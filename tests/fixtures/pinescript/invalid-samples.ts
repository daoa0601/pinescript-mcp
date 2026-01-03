/**
 * Invalid PineScript Code Samples
 * Used for testing that validation catches errors
 */

// Missing version declaration
export const missingVersion = `indicator("No Version")
plot(close)
`;

// Missing declaration statement
export const missingDeclaration = `//@version=6
plot(close)
`;

// Using deprecated study() instead of indicator()
export const deprecatedStudy = `//@version=6
study("Using Deprecated Study")
plot(close)
`;

// Using security() without request. prefix
export const deprecatedSecurity = `//@version=6
indicator("Deprecated Security")
htfClose = security(syminfo.tickerid, "D", close)
plot(htfClose)
`;

// Unbalanced parentheses
export const unbalancedParens = `//@version=6
indicator("Unbalanced")
sma = ta.sma(close, 14
plot(sma)
`;

// Unbalanced brackets
export const unbalancedBrackets = `//@version=6
indicator("Unbalanced Brackets")
a = array.new<float>([1, 2, 3
plot(array.get(a, 0))
`;

// Using British spelling "colour"
export const wrongSpelling = `//@version=6
indicator("Wrong Spelling")
plot(close, colour=color.blue)
`;

// Lookahead enabled (warning)
export const lookaheadWarning = `//@version=6
indicator("Lookahead Warning")
htfClose = request.security(syminfo.tickerid, "D", close, lookahead=barmerge.lookahead_on)
plot(htfClose)
`;

// Large historical reference
export const largeHistoricalRef = `//@version=6
indicator("Large History")
oldClose = close[5000]
plot(oldClose)
`;

// Boolean na check (v6 issue)
export const booleanNaCheck = `//@version=6
indicator("Boolean NA")
bool myBool = true
if na(myBool)
    label.new(bar_index, high, "NA")
`;

// Using reserved keyword as variable name
export const reservedKeyword = `//@version=6
indicator("Reserved Keyword")
var int if = 10
plot(if)
`;

// Type mismatch: float to int
export const typeMismatch = `//@version=6
indicator("Type Mismatch")
length = input.int(14.5)
sma = ta.sma(close, length)
plot(sma)
`;

// Undefined variable usage
export const undefinedVariable = `//@version=6
indicator("Undefined Variable")
plot(undefinedVar)
`;

// Wrong function argument count
export const wrongArgCount = `//@version=6
indicator("Wrong Arg Count")
sma = ta.sma(close)
plot(sma)
`;

// Invalid indicator options
export const invalidOptions = `//@version=6
indicator("Invalid Options", overlay="yes")
plot(close)
`;

// Dynamic requests (removed in v6)
export const dynamicRequests = `//@version=6
indicator("Dynamic Requests")
htf = request.security(syminfo.tickerid, "D", close, dynamic_requests=true)
plot(htf)
`;

// All invalid samples with expected error info
export const invalidSamples = {
  missingVersion: {
    code: missingVersion,
    expectedError: 'Missing version declaration',
  },
  missingDeclaration: {
    code: missingDeclaration,
    expectedError: 'Missing declaration statement',
  },
  deprecatedStudy: {
    code: deprecatedStudy,
    expectedError: 'study() is deprecated',
  },
  deprecatedSecurity: {
    code: deprecatedSecurity,
    expectedError: 'request.security',
  },
  unbalancedParens: {
    code: unbalancedParens,
    expectedError: 'Unbalanced parentheses',
  },
  unbalancedBrackets: {
    code: unbalancedBrackets,
    expectedError: 'Unbalanced brackets',
  },
  wrongSpelling: {
    code: wrongSpelling,
    expectedError: 'colour',
  },
  lookaheadWarning: {
    code: lookaheadWarning,
    expectedError: 'Lookahead',
    isWarning: true,
  },
  largeHistoricalRef: {
    code: largeHistoricalRef,
    expectedError: 'Large historical reference',
    isWarning: true,
  },
  booleanNaCheck: {
    code: booleanNaCheck,
    expectedError: 'boolean',
  },
  dynamicRequests: {
    code: dynamicRequests,
    expectedError: 'dynamic_requests',
  },
};

// Samples that should produce warnings (not errors)
export const warningSamples = {
  lookaheadWarning,
  largeHistoricalRef,
  deprecatedSecurity,
};
