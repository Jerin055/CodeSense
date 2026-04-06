// utils/codeAnalyzer.js
import { analyzeComplexity } from "./complexityAnalyzer.js";

export function analyzeCode(code) {
  const MAX = {
    correctness: 50,
    efficiency: 30,
    codeQuality: 20
  };

  const issues = [];

  /* ---------- Complexity Analysis ---------- */
  const complexity = analyzeComplexity(code);

  // ---------- Correctness (static heuristics) ----------
  // Start from max and apply conservative penalties based on structural issues
  let correctness = MAX.correctness;

  // Check if main function exists
  const hasMainFunction = /\b(int|void)\s+main\s*\(/.test(code);
  if (!hasMainFunction) {
    correctness = Math.max(0, correctness - 25);
    issues.push("Missing `main` function — submission may not be runnable");
  }

  // Check for include statements (indicates proper structure)
  const hasIncludes = /#include/.test(code);
  if (!hasIncludes && !hasMainFunction) {
    correctness = Math.max(0, correctness - 10);
    issues.push("Missing `#include` statements — required for I/O operations");
  }

  // Check for meaningful code structure (at least some statements)
  const codeWithoutComments = code.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
  const statementCount = (codeWithoutComments.match(/;/g) || []).length;
  if (statementCount < 2) {
    correctness = Math.max(0, correctness - 15);
    issues.push("No executable statements detected — code appears incomplete");
  }

  // ---------- Efficiency (use complexity analyzer score) ----------
  // Map the analyzer's 0–100 `efficiencyScore` into the efficiency bucket (0-30)
  const efficiency = Math.round((complexity.efficiencyScore / 100) * MAX.efficiency);

  // Check for common algorithmic issues and provide feedback based on new scoring
  if (/\bfib\s*\(/.test(code) && /return\s+\w+\s*\(\s*\w+\s*-\s*[12]\s*\)/.test(code)) {
    issues.push("Recursive Fibonacci detected — consider memoization or dynamic programming");
  }

  // Updated feedback based on new complexity scoring thresholds
  if (complexity.timeComplexity === "O(2^n)") {
    issues.push("Exponential time complexity — use dynamic programming or iterative approach");
  } else if (complexity.timeComplexity === "O(n^3)") {
    issues.push("Cubic time complexity — try optimizing to O(n log n) or O(n²)");
  } else if (complexity.timeComplexity === "O(n^2)") {
    if (/\bsort\b/i.test(code)) {
      issues.push("O(n²) sorting — consider quicksort, mergesort, or heapsort for better performance");
    } else {
      issues.push("Quadratic time complexity — consider if a more efficient algorithm exists");
    }
  } else if (complexity.timeComplexity === "O(n log n)") {
    issues.push("Good complexity for sorting — O(n log n) is optimal for comparison-based algorithms");
  } else if (complexity.timeComplexity === "O(n)" && complexity.efficiencyScore < 80) {
    issues.push("Linear time — consider if you can reduce iterations or use better data structures");
  }

  // ---------- Code Quality ----------
  let codeQuality = MAX.codeQuality;

  // Check for comments
  const hasComment = /\/\/|\/\*/.test(code);
  if (!hasComment) {
    codeQuality = Math.max(0, codeQuality - 5);
    issues.push("Add comments explaining your logic and approach");
  }

  // Check for descriptive variable names (more comprehensive)
  const singleLetterVars = code.match(/\b(int|float|double|char|long|short)\s+[a-z]\b/g) || [];
  if (singleLetterVars.length > 5) {
    codeQuality = Math.max(0, codeQuality - 5);
    issues.push("Use more descriptive variable names (e.g., 'sum' instead of 's')");
  }

  // Check for function decomposition (good practice)
  const functionCount = (code.match(/\w+\s+\w+\s*\([^)]*\)\s*\{/g) || [])
    .filter(f => !f.includes("main"))
    .length;
  if (code.includes("main") && functionCount === 0 && code.length > 500) {
    codeQuality = Math.max(0, codeQuality - 3);
    issues.push("Consider breaking down complex logic into separate functions");
  }

  // ---------- Final aggregation ----------
  const score = Math.max(0, Math.min(100, correctness + efficiency + codeQuality));

  // Normalize to /10 scale
const normalizedCorrectness = (correctness / MAX.correctness) * 10;
const normalizedEfficiency = (efficiency / MAX.efficiency) * 10;
const normalizedQuality = (codeQuality / MAX.codeQuality) * 10;

// Weighted final score (/10)
const finalScore =
  normalizedCorrectness * 0.6 +
  normalizedEfficiency * 0.25 +
  normalizedQuality * 0.15;

return {
  score: Number(finalScore.toFixed(1)), // 0–10
  breakdown: {
    correctness: Number(normalizedCorrectness.toFixed(1)),
    efficiency: Number(normalizedEfficiency.toFixed(1)),
    codeQuality: Number(normalizedQuality.toFixed(1))
  },
  issues,
  complexity
};
}
