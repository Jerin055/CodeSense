// ai-engine/src/index.js
/**
 * CodeSense AI Engine
 * Unified export for intent detection, feedback generation, and code complexity analysis.
 */

export { detectProgram } from "./intent/aiIntentDetector.js";
export { intentMap, normalizeIntent } from "./intent/intentMap.js";
export { getLogicFeedback, getOptimizationFeedback } from "./feedback/aiFeedbackEngine.js";
export { analyzeCode } from "./analyzers/codeAnalyzer.js";
export { analyzeComplexity } from "./analyzers/complexityAnalyzer.js";
