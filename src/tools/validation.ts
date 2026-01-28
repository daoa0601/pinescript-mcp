import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

// Schema for syntax validation
const ValidateSyntaxSchema = z.object({
  code: z.string().describe("PineScript code to validate"),
  strictMode: z.boolean().default(true).describe("Enable strict v6 validation"),
});

// Schema for complexity analysis
const AnalyzeComplexitySchema = z.object({
  code: z.string().describe("PineScript code to analyze"),
});

// Schema for v5 to v6 migration
const MigrateToV6Schema = z.object({
  code: z.string().describe("PineScript v5 code to migrate"),
  autoFix: z.boolean().default(false).describe("Automatically fix simple issues"),
});

export function registerValidationTools(server: McpServer) {
  // Tool: Validate Syntax
  server.tool(
    "validate_pinescript",
    `Validate PineScript code for syntax errors, deprecations, and best practices.

Use this tool BEFORE deploying code to TradingView to catch:
- Missing version declaration or script type (indicator/strategy/library)
- Deprecated v5 syntax (study() instead of indicator(), security() instead of request.security())
- v6-specific issues (boolean na checks, removed parameters)
- Common mistakes (unbalanced brackets, typos like "colour")
- Potential repainting issues (lookahead enabled)

Returns: isValid status, list of errors, warnings, and specific suggestions for fixes.

Enable strictMode for thorough v6 compliance checking. Disable for looser validation of v5 scripts.`,
    ValidateSyntaxSchema.shape,
    async (args) => {
      const params = ValidateSyntaxSchema.parse(args);

      const result = validatePineScript(params.code, params.strictMode);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    }
  );

  // Tool: Analyze Complexity
  server.tool(
    "analyze_complexity",
    `Analyze PineScript code complexity and TradingView resource usage.

Use this tool to understand:
- Code structure (line count, comment ratio)
- Resource usage (arrays, matrices, lines, labels, boxes, tables)
- Declared limits (max_lines_count, max_labels_count)
- Complexity metrics (loops, conditionals, nesting depth)
- Performance concerns (request.security in loops, large lookbacks)

Returns a complexity score (low/medium/high) and specific recommendations for optimization.

Helpful for:
- Scripts that run slowly on TradingView
- Scripts approaching resource limits
- Code review before publishing`,
    AnalyzeComplexitySchema.shape,
    async (args) => {
      const params = AnalyzeComplexitySchema.parse(args);

      const result = analyzeComplexity(params.code);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    }
  );

  // Tool: Migrate to v6
  server.tool(
    "migrate_to_v6",
    `Migrate PineScript v5 (or earlier) code to v6 syntax.

Use this tool when the user has older PineScript code that needs updating. Handles:
- Version declaration update (@version=5 → @version=6)
- Deprecated functions (study() → indicator(), security() → request.security())
- Removed parameters (dynamic_requests no longer needed)
- Boolean na handling (booleans can't be na in v6)

Set autoFix=true to get the migrated code directly.
Set autoFix=false (default) to see what changes are needed without applying them.

Returns: list of changes, manual changes required, and warnings about behavioral differences.

Note: Some v6 changes affect runtime behavior (short-circuit evaluation for and/or). Review logic after migration.`,
    MigrateToV6Schema.shape,
    async (args) => {
      const params = MigrateToV6Schema.parse(args);

      const result = migrateToV6(params.code, params.autoFix);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    }
  );
}

interface ValidationError {
  line: number;
  column?: number;
  severity: "error" | "warning" | "info";
  message: string;
  suggestion?: string;
}

interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
  version: string;
  summary: string;
}

function validatePineScript(code: string, strictMode: boolean): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];
  const lines = code.split("\n");

  // Check version declaration
  const versionMatch = code.match(/@version=(\d+)/);
  const version = versionMatch ? versionMatch[1] : "unknown";

  if (!versionMatch) {
    errors.push({
      line: 1,
      severity: "error",
      message: "Missing version declaration",
      suggestion: "Add '//@version=6' at the top of your script",
    });
  } else if (version !== "6" && strictMode) {
    warnings.push({
      line: 1,
      severity: "warning",
      message: `Script is version ${version}, consider upgrading to v6`,
      suggestion: "Use migrate_to_v6 tool to upgrade",
    });
  }

  // Check for declaration statement
  const hasDeclaration =
    code.includes("indicator(") ||
    code.includes("strategy(") ||
    code.includes("library(");

  if (!hasDeclaration) {
    errors.push({
      line: 1,
      severity: "error",
      message: "Missing declaration statement",
      suggestion: "Add indicator(), strategy(), or library() declaration",
    });
  }

  // Check for common v6 issues
  lines.forEach((line, index) => {
    const lineNum = index + 1;

    // Check for deprecated study() function
    if (line.includes("study(")) {
      errors.push({
        line: lineNum,
        severity: "error",
        message: "study() is deprecated in v6, use indicator() instead",
        suggestion: "Replace study() with indicator()",
      });
    }

    // Check for na() with boolean (v6 change)
    if (strictMode && line.match(/na\s*\(\s*(true|false)\s*\)/)) {
      errors.push({
        line: lineNum,
        severity: "error",
        message: "Boolean values cannot be na in v6",
        suggestion: "Booleans are strictly true/false in v6, restructure logic",
      });
    }

    // Check for deprecated security() function
    if (line.includes("security(") && !line.includes("request.security(")) {
      warnings.push({
        line: lineNum,
        severity: "warning",
        message: "security() should be replaced with request.security()",
        suggestion: "Use request.security() for better compatibility",
      });
    }

    // Check for missing closing brackets
    const openParens = (line.match(/\(/g) || []).length;
    const closeParens = (line.match(/\)/g) || []).length;
    const openBrackets = (line.match(/\[/g) || []).length;
    const closeBrackets = (line.match(/\]/g) || []).length;

    if (openParens !== closeParens) {
      warnings.push({
        line: lineNum,
        severity: "warning",
        message: "Unbalanced parentheses",
        suggestion: "Check for missing ( or )",
      });
    }

    if (openBrackets !== closeBrackets) {
      warnings.push({
        line: lineNum,
        severity: "warning",
        message: "Unbalanced brackets",
        suggestion: "Check for missing [ or ]",
      });
    }

    // Check for common typos
    if (line.includes("colour")) {
      warnings.push({
        line: lineNum,
        severity: "warning",
        message: "PineScript uses 'color' not 'colour'",
        suggestion: "Replace 'colour' with 'color'",
      });
    }

    // Check for hardcoded lookahead
    if (line.includes("lookahead=true") || line.includes("lookahead=barmerge.lookahead_on")) {
      warnings.push({
        line: lineNum,
        severity: "warning",
        message: "Lookahead is enabled - this causes repainting",
        suggestion: "Avoid lookahead unless you understand the implications",
      });
    }

    // Check for max_bars_back issues
    if (line.includes("[") && line.match(/\[\d{4,}\]/)) {
      warnings.push({
        line: lineNum,
        severity: "warning",
        message: "Large historical reference detected",
        suggestion: "Consider using max_bars_back parameter or optimizing logic",
      });
    }
  });

  const isValid = errors.length === 0;
  const summary = isValid
    ? `Script is valid (${warnings.length} warning${warnings.length !== 1 ? "s" : ""})`
    : `Found ${errors.length} error${errors.length !== 1 ? "s" : ""} and ${warnings.length} warning${warnings.length !== 1 ? "s" : ""}`;

  return {
    isValid,
    errors,
    warnings,
    version,
    summary,
  };
}

interface ComplexityResult {
  lineCount: number;
  codeLines: number;
  commentLines: number;
  blankLines: number;
  resources: {
    arrays: number;
    matrices: number;
    lines: number;
    labels: number;
    boxes: number;
    tables: number;
  };
  limits: {
    maxLinesCount: number | null;
    maxLabelsCount: number | null;
    withinLimits: boolean;
  };
  complexity: {
    functions: number;
    loops: number;
    conditionals: number;
    nestedDepth: number;
    score: "low" | "medium" | "high";
  };
  recommendations: string[];
}

function analyzeComplexity(code: string): ComplexityResult {
  const lines = code.split("\n");
  const codeLines = lines.filter((l) => l.trim() && !l.trim().startsWith("//")).length;
  const commentLines = lines.filter((l) => l.trim().startsWith("//")).length;
  const blankLines = lines.filter((l) => !l.trim()).length;

  // Count resource usage
  const arrayCount = (code.match(/array\.(new|from)/g) || []).length;
  const matrixCount = (code.match(/matrix\.new/g) || []).length;
  const lineCount = (code.match(/line\.new/g) || []).length;
  const labelCount = (code.match(/label\.new/g) || []).length;
  const boxCount = (code.match(/box\.new/g) || []).length;
  const tableCount = (code.match(/table\.new/g) || []).length;

  // Extract declared limits
  const maxLinesMatch = code.match(/max_lines_count\s*=\s*(\d+)/);
  const maxLabelsMatch = code.match(/max_labels_count\s*=\s*(\d+)/);
  const maxLinesCount = maxLinesMatch ? parseInt(maxLinesMatch[1]) : null;
  const maxLabelsCount = maxLabelsMatch ? parseInt(maxLabelsMatch[1]) : null;

  // Count complexity metrics
  const functionCount = (code.match(/\b\w+\s*\([^)]*\)\s*=>/g) || []).length +
    (code.match(/^[a-zA-Z_]\w*\s*\(/gm) || []).length;
  const loopCount = (code.match(/\bfor\b|\bwhile\b/g) || []).length;
  const conditionalCount = (code.match(/\bif\b|\bswitch\b/g) || []).length;

  // Estimate nesting depth
  let maxDepth = 0;
  let currentDepth = 0;
  for (const line of lines) {
    if (line.match(/\bif\b|\bfor\b|\bwhile\b|\bswitch\b/)) {
      currentDepth++;
      maxDepth = Math.max(maxDepth, currentDepth);
    }
    if (line.trim() === "" && currentDepth > 0) {
      currentDepth = Math.max(0, currentDepth - 1);
    }
  }

  // Calculate complexity score
  const complexityValue = loopCount * 2 + conditionalCount + maxDepth * 3;
  const complexityScore: "low" | "medium" | "high" =
    complexityValue < 10 ? "low" : complexityValue < 25 ? "medium" : "high";

  // Generate recommendations
  const recommendations: string[] = [];

  if (lines.length > 500) {
    recommendations.push("Consider splitting large scripts into libraries");
  }
  if (maxDepth > 4) {
    recommendations.push("High nesting depth may impact readability - consider extracting functions");
  }
  if (arrayCount > 10) {
    recommendations.push("Multiple arrays detected - ensure proper cleanup with array.clear() or array.shift()");
  }
  if (!maxLinesCount && lineCount > 0) {
    recommendations.push("Add max_lines_count parameter to indicator/strategy declaration");
  }
  if (!maxLabelsCount && labelCount > 0) {
    recommendations.push("Add max_labels_count parameter to indicator/strategy declaration");
  }
  if (loopCount > 5) {
    recommendations.push("Multiple loops detected - watch for performance impact on large datasets");
  }
  if (code.includes("request.security") && loopCount > 0) {
    recommendations.push("request.security() inside loops can be slow - consider restructuring");
  }

  return {
    lineCount: lines.length,
    codeLines,
    commentLines,
    blankLines,
    resources: {
      arrays: arrayCount,
      matrices: matrixCount,
      lines: lineCount,
      labels: labelCount,
      boxes: boxCount,
      tables: tableCount,
    },
    limits: {
      maxLinesCount,
      maxLabelsCount,
      withinLimits: true, // Would need runtime checking
    },
    complexity: {
      functions: functionCount,
      loops: loopCount,
      conditionals: conditionalCount,
      nestedDepth: maxDepth,
      score: complexityScore,
    },
    recommendations,
  };
}

interface MigrationResult {
  success: boolean;
  originalVersion: string;
  targetVersion: string;
  migratedCode?: string;
  changes: Array<{
    line: number;
    original: string;
    replacement: string;
    reason: string;
  }>;
  manualChangesRequired: string[];
  warnings: string[];
}

function migrateToV6(code: string, autoFix: boolean): MigrationResult {
  const versionMatch = code.match(/@version=(\d+)/);
  const originalVersion = versionMatch ? versionMatch[1] : "unknown";

  if (originalVersion === "6") {
    return {
      success: true,
      originalVersion: "6",
      targetVersion: "6",
      migratedCode: code,
      changes: [],
      manualChangesRequired: [],
      warnings: ["Code is already v6"],
    };
  }

  const changes: MigrationResult["changes"] = [];
  const manualChangesRequired: string[] = [];
  const warnings: string[] = [];
  let migratedCode = code;
  const lines = code.split("\n");

  // Change 1: Update version declaration
  if (versionMatch) {
    migratedCode = migratedCode.replace(/@version=\d+/, "@version=6");
    changes.push({
      line: 1,
      original: `@version=${originalVersion}`,
      replacement: "@version=6",
      reason: "Update to PineScript v6",
    });
  }

  // Change 2: Replace study() with indicator()
  lines.forEach((line, index) => {
    if (line.includes("study(")) {
      const newLine = line.replace(/study\s*\(/, "indicator(");
      changes.push({
        line: index + 1,
        original: line.trim(),
        replacement: newLine.trim(),
        reason: "study() deprecated in v6, use indicator()",
      });
      if (autoFix) {
        migratedCode = migratedCode.replace(line, newLine);
      }
    }

    // Change 3: Update security() to request.security()
    if (line.includes("security(") && !line.includes("request.security(")) {
      const newLine = line.replace(/\bsecurity\s*\(/, "request.security(");
      changes.push({
        line: index + 1,
        original: line.trim(),
        replacement: newLine.trim(),
        reason: "Use request.security() namespace",
      });
      if (autoFix) {
        migratedCode = migratedCode.replace(line, newLine);
      }
    }

    // Flag: Boolean na checks need manual review
    if (line.match(/na\s*\(\s*\w+\s*\)/) && line.includes("bool")) {
      manualChangesRequired.push(
        `Line ${index + 1}: Boolean na() check needs manual review - booleans cannot be na in v6`
      );
    }

    // Flag: Dynamic requests parameter removed
    if (line.includes("dynamic_requests")) {
      changes.push({
        line: index + 1,
        original: line.trim(),
        replacement: line.replace(/,?\s*dynamic_requests\s*=\s*(true|false)/, "").trim(),
        reason: "dynamic_requests parameter removed in v6 (now default)",
      });
      if (autoFix) {
        migratedCode = migratedCode.replace(
          /,?\s*dynamic_requests\s*=\s*(true|false)/g,
          ""
        );
      }
    }
  });

  // Add general v6 warnings
  if (code.includes("and") || code.includes("or")) {
    warnings.push(
      "v6 uses short-circuit evaluation for 'and'/'or' - verify logic still works as expected"
    );
  }

  if (code.match(/\bna\b/) && !manualChangesRequired.length) {
    warnings.push(
      "Review all na() usage - boolean types cannot be na in v6"
    );
  }

  return {
    success: true,
    originalVersion,
    targetVersion: "6",
    migratedCode: autoFix ? migratedCode : undefined,
    changes,
    manualChangesRequired,
    warnings,
  };
}
