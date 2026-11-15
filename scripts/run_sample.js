import { analyzeCode } from "../ai-engine/src/analyzers/codeAnalyzer.js";

function makeResponse(simResults, source_code) {
  const analysis = analyzeCode(source_code);

  const passedCount = simResults.filter(tc => tc.passed).length;
  const total = simResults.length || 1;
  const correctnessFromTests = Math.round((passedCount / total) * 50);
  const efficiencyFromAnalysis = analysis.breakdown.efficiency ?? 0;
  const codeQualityFromAnalysis = analysis.breakdown.codeQuality ?? 0;

  const composedScore = Math.max(
    0,
    Math.min(100, correctnessFromTests + efficiencyFromAnalysis + codeQualityFromAnalysis)
  );

  return {
    program: "sample-intent",
    status: simResults.every(r => r.passed) ? "ACCEPTED" : "FAILED",
    problemName: "Sample Problem",
    testcases: simResults,
    score: Math.round(composedScore / 10),
    breakdown: {
      correctness: correctnessFromTests,
      efficiency: efficiencyFromAnalysis,
      codeQuality: codeQualityFromAnalysis
    },
    feedback: analysis.issues.map(i => ({ type: "info", category: "Static", message: i })),
    complexity: {
      timeComplexity: analysis.complexity.timeComplexity,
      spaceComplexity: analysis.complexity.spaceComplexity,
      efficiencyScore: analysis.complexity.efficiencyScore,
      metrics: analysis.complexity.metrics
    }
  };
}

const goodCode = `#include <stdio.h>
// Simple program
int main() {
  printf("42\\n");
  return 0;
}`;

const slowCode = `#include <stdio.h>
// Fibonacci naive
int fib(int n) { if (n<=1) return n; return fib(n-1)+fib(n-2); }
int main(){ printf("%d\\n", fib(10)); return 0; }`;

const allPassedResults = [
  { id: 1, input: "", expected: "42", actual: "42", passed: true },
  { id: 2, input: "", expected: "42", actual: "42", passed: true }
];

const partialResults = [
  { id: 1, input: "1", expected: "2", actual: "", passed: false },
  { id: 2, input: "2", expected: "3", actual: "3", passed: true },
  { id: 3, input: "3", expected: "4", actual: "", passed: false }
];

console.log('--- All Passed Sample Response ---');
console.log(JSON.stringify(makeResponse(allPassedResults, goodCode), null, 2));
console.log('\n--- Partial Pass Sample Response (slow code) ---');
console.log(JSON.stringify(makeResponse(partialResults, slowCode), null, 2));
