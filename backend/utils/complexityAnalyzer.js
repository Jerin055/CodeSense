// utils/complexityAnalyzer.js
// Static analysis for C code complexity detection

export function analyzeComplexity(code) {
  const analysis = {
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    patterns: [],
    metrics: []
  };

  try {
    // Normalize code
    const normalized = code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*/g, "");

    // 1. DETECT ALGORITHM TYPE
    const algorithmAnalysis = detectAlgorithm(normalized);

    // 2. DETECT LOOPS AND NESTING
    const loopAnalysis = analyzeLoops(normalized);
    
    // 3. DETECT RECURSION
    const recursionAnalysis = analyzeRecursion(normalized);
    
    // 4. DETECT ARRAY/MEMORY USAGE
    const memoryAnalysis = analyzeMemory(normalized);

    // 5. COMBINE ANALYSIS
    analysis.timeComplexity = deriveTimeComplexity(
      loopAnalysis,
      recursionAnalysis,
      algorithmAnalysis
    );
    
    analysis.spaceComplexity = deriveSpaceComplexity(
      loopAnalysis,
      recursionAnalysis,
      memoryAnalysis,
      algorithmAnalysis
    );

    // 6. COLLECT PATTERNS FOUND
    analysis.patterns = [
      ...algorithmAnalysis.patterns,
      ...loopAnalysis.patterns,
      ...recursionAnalysis.patterns,
      ...memoryAnalysis.patterns
    ];

    // 7. GENERATE MEANINGFUL METRICS FOR VISUALIZATION
    analysis.metrics = generateMetrics(
      analysis.timeComplexity,
      analysis.spaceComplexity,
      algorithmAnalysis,
      loopAnalysis,
      recursionAnalysis
    );

    // 8. ADD EFFICIENCY SCORE (0-100)
    analysis.efficiencyScore = calculateEfficiencyScore(
      analysis.timeComplexity,
      analysis.spaceComplexity
    );

    return analysis;
  } catch (err) {
    console.error("Complexity analysis error:", err);
    return analysis;
  }
}

// ============ ALGORITHM DETECTION ============
function detectAlgorithm(code) {
  const result = {
    algorithmType: null,
    isSort: false,
    isSearch: false,
    isHash: false,
    patterns: []
  };

  // Detect sorting algorithms
  const sortKeywords = /sort|bubble|quick|merge|heap|insertion|selection/i;
  if (sortKeywords.test(code)) {
    result.isSort = true;
    
    if (/bubble/i.test(code)) {
      result.algorithmType = "Bubble Sort";
      result.patterns.push("Bubble sort detected (O(n²))");
    } else if (/quick/i.test(code) || /partition/i.test(code)) {
      result.algorithmType = "Quicksort";
      result.patterns.push("Quicksort pattern (O(n log n) avg)");
    } else if (/merge/i.test(code)) {
      result.algorithmType = "Merge Sort";
      result.patterns.push("Merge sort detected (O(n log n))");
    } else if (/heap/i.test(code)) {
      result.algorithmType = "Heap Sort";
      result.patterns.push("Heap sort detected (O(n log n))");
    } else {
      result.patterns.push("Sorting algorithm detected");
    }
  }

  // Detect search algorithms (must have array/comparison context)
  const searchKeywords = /binary.?search|bsearch|binary/i;
  if (searchKeywords.test(code) || /mid\s*=.*arr\[|low.*high.*\[\]/.test(code)) {
    result.isSearch = true;
    result.algorithmType = "Binary Search";
    result.patterns.push("Binary search detected (O(log n))");
  }
  // Generic search with division should not be confused with binary search
  else if (/search|find/i.test(code) && !/\/\s*2|>\>\s*1/.test(code)) {
    result.patterns.push("Search algorithm detected");
  }

  // Detect hash-based algorithms
  const hashKeywords = /hash|hashtable|hashmap|hash.?table/i;
  if (hashKeywords.test(code)) {
    result.isHash = true;
    result.patterns.push("Hash-based data structure (O(1) avg)");
  }

  // Detect special algorithms
  if (/fib|fibonacci/i.test(code) && !/dp\[|memo/.test(code)) {
    result.algorithmType = "Fibonacci (unoptimized)";
    result.patterns.push("Unoptimized Fibonacci (O(2^n))");
  }

  if (/factorial|combination|permutation/i.test(code)) {
    result.patterns.push("Combinatorial algorithm");
  }

  return result;
}

// ============ LOOP ANALYSIS ============
function analyzeLoops(code) {
  const result = {
    hasLoops: false,
    nestingLevels: 0,
    maxNestingLevel: 0,
    nestedLoopsCount: 0,
    doubleNestedCount: 0,
    tripleNestedCount: 0,
    isLogarithmic: false,
    patterns: []
  };

  // Find all for/while loops
  const loopRegex = /\b(for|while)\s*\(/g;
  let match;
  const loopPositions = [];

  while ((match = loopRegex.exec(code)) !== null) {
    loopPositions.push(match.index);
    result.hasLoops = true;
  }

  if (result.hasLoops) {
    const forLoops = (code.match(/for\s*\(/g) || []).length;
    const whileLoops = (code.match(/while\s*\(/g) || []).length;
    const totalLoops = forLoops + whileLoops;

    // ===== LOGARITHMIC PATTERN DETECTION =====
    // Pattern 1: Binary search (while with division and array access)
    if ((/while\s*\([^)]*\)(?:\s*{[^}]*)?(\/=|\/\s*2|>>\s*1|>>\s*=)/.test(code)) &&
        /\[\w+\]/.test(code)) {  // must have array access
      result.isLogarithmic = true;
      result.patterns.push("Binary search pattern detected (O(log n))");
    }
    // Pattern 2: Divide and conquer with recursion
    else if (/\/\s*2|\>\>\s*1/.test(code) && /\breturn\s+\w+/.test(code)) {
      result.isLogarithmic = true;
      result.patterns.push("Divide and conquer pattern (O(log n) or O(n log n))");
    }
    // Pattern 3: While loop with division (halving) - no braces needed
    else if (/while\s*\([^)]*\).*?(\/=|\/\s*2|>>\s*1|>>\s*=)/s.test(code)) {
      result.isLogarithmic = true;
      result.patterns.push("Logarithmic loop pattern (halving)");
    }
    // Pattern 4: Sqrt pattern
    else if (/sqrt\s*\(|pow\s*\(|\^|i\s*\*\s*i\s*<=/.test(code) && 
             /while\s*\(/.test(code)) {
      result.isLogarithmic = true;
      result.patterns.push("Square root pattern (O(√n))");
    }

    // ===== NESTED LOOP DETECTION =====
    // Check for actual nesting by examining code structure
    const tripleLoopPattern = /for\s*\([^)]*\)\s*\{[^}]*for\s*\([^)]*\)\s*\{[^}]*for\s*\([^)]*\)\s*\{/;
    if (tripleLoopPattern.test(code)) {
      result.tripleNestedCount = 1;
      result.patterns.push("Triple nested loops detected");
    }
    // Pattern: Two loops
    else if (/for\s*\([^)]*\)\s*\{[^}]*for\s*\([^)]*\)\s*\{/.test(code)) {
      result.doubleNestedCount = 1;
      result.patterns.push("Double nested loops detected");
    }
    // Pattern: Multiple loops (not necessary nested)
    else if (totalLoops >= 3) {
      result.tripleNestedCount = 1;
      result.patterns.push("Triple nested loops detected");
    } else if (totalLoops >= 2) {
      result.doubleNestedCount = 1;
      result.patterns.push("Double nested loops detected");
    }

    // Check for linear patterns
    if (/for\s*\(\s*int\s+\w+\s*=\s*0\s*;\s*\w+\s*<\s*\w+\s*;/.test(code) ||
        /for\s*\(\s*\w+\s*=\s*0\s*;\s*\w+\s*<\s*\w+\s*;/.test(code)) {
      result.patterns.push("Linear iteration pattern");
    }

    // Check for matrix operations
    if (/\w+\[|\]\[|\w+\.\w+\s*\*/.test(code) && totalLoops >= 2) {
      result.patterns.push("Matrix/2D array operations");
    }
  }

  return result;
}

// ============ RECURSION ANALYSIS ============
function analyzeRecursion(code) {
  const result = {
    isRecursive: false,
    recursiveFunctions: [],
    mutualRecursion: false,
    patterns: []
  };

  // Extract function definitions with their bodies
  const funcRegex = /\b(\w+)\s+(\w+)\s*\([^)]*\)\s*\{([^}]*)\}/g;
  let match;

  while ((match = funcRegex.exec(code)) !== null) {
    const funcName = match[2];
    const funcBody = match[3];
    
    // Skip main function
    if (funcName === "main") continue;
    
    // Check if function calls itself within its body (excluding the definition line)
    const callRegex = new RegExp(`\\b${funcName}\\s*\\(`, "g");
    const callMatches = funcBody.match(callRegex);
    
    if (callMatches && callMatches.length > 0) {
      result.isRecursive = true;
      result.recursiveFunctions.push(funcName);
      result.patterns.push(`Recursive function: ${funcName}`);
    }
  }

  // Basic detection of recursion type
  if (result.isRecursive) {
    // Check for memoization/caching patterns
    if (/memo|cache|dp\[|visited/i.test(code)) {
      result.patterns.push("Memoization/DP detected");
    } else {
      result.patterns.push("Pure recursion (no memoization)");
    }

    // Check for tail recursion
    if (/return\s+\w+\s*\([^)]*\)\s*;/g.test(code)) {
      result.patterns.push("Potential tail recursion");
    }
  }

  return result;
}

// ============ MEMORY ANALYSIS ============
function analyzeMemory(code) {
  const result = {
    malloc: false,
    dynamicArrays: false,
    callStack: "O(1)",
    patterns: []
  };

  // Check for malloc/calloc
  if (/malloc|calloc|new\s+/.test(code)) {
    result.malloc = true;
    result.patterns.push("Dynamic memory allocation");
  }

  // Check for array declarations
  const arrayRegex = /(\w+)\s+(\w+)\s*\[\s*(\w+)\s*\]/;
  if (arrayRegex.test(code)) {
    const match = code.match(arrayRegex);
    const arraySize = match[3];
    
    if (arraySize === "n" || /MAX|SIZE|\w+_SIZE/.test(arraySize)) {
      result.dynamicArrays = true;
      result.patterns.push("Dynamic-sized arrays");
    }
  }

  // Check for multiple array allocations (space complexity)
  const arrayCount = (code.match(/\[\s*\w+\s*\]/g) || []).length;
  if (arrayCount >= 2) {
    result.patterns.push("Multiple arrays allocated");
  }

  return result;
}

// ============ TIME COMPLEXITY DERIVATION ============
function deriveTimeComplexity(loops, recursion, algorithm) {
  // ===== ALGORITHM-BASED DETECTION (HIGHEST PRIORITY) =====
  
  // Binary search
  if (algorithm.algorithmType === "Binary Search" || 
      (loops.isLogarithmic && algorithm.isSearch)) {
    return "O(log n)";
  }

  // Sorting algorithms
  if (algorithm.algorithmType === "Merge Sort" || 
      algorithm.algorithmType === "Heap Sort") {
    return "O(n log n)";
  }

  if (algorithm.algorithmType === "Bubble Sort" || 
      algorithm.algorithmType === "Insertion Sort" ||
      algorithm.algorithmType === "Selection Sort") {
    return "O(n²)";
  }

  if (algorithm.algorithmType === "Quicksort") {
    return "O(n log n)"; // average case
  }

  // Hash-based operations
  if (algorithm.isHash) {
    return "O(1)"; // average case
  }

  // Fibonacci
  if (algorithm.algorithmType === "Fibonacci (unoptimized)") {
    return "O(2^n)";
  }

  // ===== LOGARITHMIC PATTERN DETECTION =====
  if (loops.isLogarithmic) {
    // If it's also recursive
    if (recursion.isRecursive) {
      return "O(n log n)"; // Divide and conquer
    }
    return "O(log n)";
  }

  // ===== RECURSION-BASED DETECTION =====
  if (recursion.isRecursive && recursion.patterns.includes("Pure recursion (no memoization)")) {
    // Fibonacci-like: O(2^n)
    if (/fib|fibonacci/i.test(recursion.patterns.join(""))) {
      return "O(2^n)";
    }
    // Default recursive: O(n) to O(2^n) depending on structure
    return "O(n^2)";
  }

  // With memoization/DP
  if (recursion.isRecursive && recursion.patterns.includes("Memoization/DP detected")) {
    return "O(n)";
  }

  // ===== LOOP-BASED DETECTION =====
  if (loops.tripleNestedCount > 0) {
    return "O(n^3)";
  }

  if (loops.doubleNestedCount > 0) {
    return "O(n^2)";
  }

  if (loops.hasLoops && loops.maxNestingLevel >= 1) {
    return "O(n)";
  }

  // No loops, no recursion
  if (!loops.hasLoops && !recursion.isRecursive) {
    return "O(1)";
  }

  return "O(n)";
}

// ============ SPACE COMPLEXITY DERIVATION ============
function deriveSpaceComplexity(loops, recursion, memory, algorithm) {
  let complexity = "O(1)";

  // Recursion call stack
  if (recursion.isRecursive) {
    complexity = "O(n)"; // Call stack depth
  }

  // Dynamic memory allocation
  if (memory.malloc) {
    complexity = "O(n)";
  }

  // Multiple arrays
  if (memory.dynamicArrays && memory.patterns.includes("Multiple arrays allocated")) {
    complexity = "O(n)";
  }

  // Nested structures with dynamic memory
  if (loops.hasLoops && memory.malloc) {
    complexity = "O(n^2)";
  }

  return complexity;
}

// ============ EFFICIENCY SCORING ============
// FIXED: More meaningful scoring that properly distinguishes between optimal and suboptimal
function calculateEfficiencyScore(timeComplexity, spaceComplexity) {
  // Base scores for time complexity - more meaningful differentiation
  let timeScore;
  if (timeComplexity === "O(1)") {
    timeScore = 100;  // Perfect - constant time
  } else if (timeComplexity === "O(log n)") {
    timeScore = 95;   // Excellent - logarithmic
  } else if (timeComplexity === "O(√n)") {
    timeScore = 90;   // Very good - square root
  } else if (timeComplexity === "O(n)") {
    timeScore = 75;   // Good - linear, but not optimal for all problems
  } else if (timeComplexity === "O(n log n)") {
    timeScore = 65;   // Fair - optimal for comparison-based sorting
  } else if (timeComplexity.includes("n^2")) {
    timeScore = 40;   // Fair - quadratic
  } else if (timeComplexity.includes("n^3")) {
    timeScore = 20;   // Poor - cubic
  } else if (timeComplexity.includes("2^n")) {
    timeScore = 10;   // Very Poor - exponential
  } else {
    timeScore = 50;   // Unknown complexity
  }

  // Space complexity penalties (smaller weight since time is more important)
  let spacePenalty = 0;
  if (spaceComplexity) {
    if (spaceComplexity.includes("n^2")) {
      spacePenalty = 10;
    } else if (spaceComplexity === "O(n)") {
      spacePenalty = 3;
    }
  }

  const score = timeScore - spacePenalty;
  return Math.max(0, Math.min(100, score));
}

// ============ METRICS GENERATION FOR VISUALIZATION ============
function generateMetrics(timeComplexity, spaceComplexity, algorithm, loops, recursion) {
  const metrics = [];

  // Time Complexity Rating
  const timeRating = getComplexityRating(timeComplexity);
  metrics.push({
    name: `Time: ${timeComplexity}`,
    value: timeRating.score,
    category: "time",
    label: timeRating.label
  });

  // Space Complexity Rating
  const spaceRating = getComplexityRating(spaceComplexity);
  metrics.push({
    name: `Space: ${spaceComplexity}`,
    value: spaceRating.score,
    category: "space",
    label: spaceRating.label
  });

  // Loop Depth
  if (loops.tripleNestedCount > 0) {
    metrics.push({
      name: "Nested Loops: 3",
      value: 30,
      category: "loops",
      label: "Heavy"
    });
  } else if (loops.doubleNestedCount > 0) {
    metrics.push({
      name: "Nested Loops: 2",
      value: 60,
      category: "loops",
      label: "Moderate"
    });
  } else if (loops.hasLoops) {
    metrics.push({
      name: "Nested Loops: 1",
      value: 80,
      category: "loops",
      label: "Light"
    });
  }

  // Algorithm Optimization
  if (algorithm.algorithmType) {
    const optScore = getAlgorithmOptimization(algorithm.algorithmType);
    metrics.push({
      name: `Algorithm: ${algorithm.algorithmType}`,
      value: optScore,
      category: "algorithm",
      label: optScore > 70 ? "Optimal" : optScore > 50 ? "Fair" : "Suboptimal"
    });
  }

  // Recursion Info
  if (recursion.isRecursive) {
    const recScore = recursion.patterns.includes("Memoization/DP detected") ? 85 : 40;
    metrics.push({
      name: recursion.patterns.includes("Memoization/DP detected") 
        ? "Recursion: Optimized (DP)"
        : "Recursion: Unoptimized",
      value: recScore,
      category: "recursion",
      label: recScore > 70 ? "Good" : "Poor"
    });
  }

  return metrics;
}

// ============ HELPER FUNCTIONS ============
// Updated to match the new efficiency scoring
function getComplexityRating(complexity) {
  const ratings = {
    "O(1)": { score: 100, label: "Optimal" },
    "O(log n)": { score: 95, label: "Excellent" },
    "O(√n)": { score: 90, label: "Excellent" },
    "O(n)": { score: 75, label: "Good" },
    "O(n log n)": { score: 65, label: "Fair" },
    "O(n^2)": { score: 40, label: "Suboptimal" },
    "O(n^3)": { score: 20, label: "Poor" },
    "O(2^n)": { score: 10, label: "Very Poor" }
  };

  return ratings[complexity] || { score: 50, label: "Unknown" };
}

function getAlgorithmOptimization(algorithmType) {
  const scores = {
    "Binary Search": 95,
    "Merge Sort": 85,
    "Heap Sort": 85,
    "Quicksort": 80,
    "Insertion Sort": 50,
    "Bubble Sort": 30,
    "Fibonacci (unoptimized)": 15
  };

  return scores[algorithmType] || 60;
}
