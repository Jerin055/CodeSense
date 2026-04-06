import express from "express";
import fs from "fs";
import path from "path";
import Problem from "../models/Problem.js";
import { detectProgram } from "../utils/aiIntentDetector.js";
import { runInDocker } from "../utils/dockerRunner.js";
import { runTestcases } from "../utils/testcaseRunner.js";
import { analyzeCode } from "../utils/codeAnalyzer.js";
import {
  getLogicFeedback,
  getOptimizationFeedback
} from "../utils/aiFeedbackEngine.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { source_code } = req.body;

    if (!source_code) {
      return res.status(400).json({ error: "No code provided" });
    }

    /* 1️⃣ Save temp file */
    const tempDir = path.join(process.cwd(), "temp");
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);

    const codeFile = path.join(tempDir, "temp.c");
    fs.writeFileSync(codeFile, source_code);

    /* 2️⃣ Detect intent */
    const ai = await detectProgram(source_code);

    const intent = ai?.intent || ai?.program || "unknown";
    const approach = ai?.approach || "unknown";
    const confidence = typeof ai?.confidence === "number" ? ai.confidence : 0;

    /* 3️⃣ Static analysis */
    const analysis = analyzeCode(source_code);

    /* 4️⃣ Compile check */
    const compileCheck = await runInDocker(codeFile, "");

    if (!compileCheck.success && compileCheck.stage === "compile") {
  console.log("❌ Compilation Error:", compileCheck.error);

  return res.json({
    status: "COMPILATION_ERROR",   // 🔥 NEW
    intent,
    approach,
    score: 0,
    testCases: [],

    error: {
      type: "Compilation Error",
      message: "Your program failed to compile.",
      details: compileCheck.error
    },

    feedback: [
      {
        type: "error",
        category: "Compilation Error",
        message: compileCheck.error
      }
    ],

    complexity: analysis.complexity
  });
}

    /* 5️⃣ Dataset lookup */
   let problem = null;

// 🔥 STRICT MATCH ONLY
if (confidence >= 0.85 && intent !== "unknown") {
  problem = await Problem.findOne({ intentLabel: intent });
}

// ❌ IF NOT EXACT MATCH → AI MODE
if (!problem) {
  console.log("❌ No strict dataset match → AI mode");

  // 🧠 Run AI feedback using intent
  const explanation = await getLogicFeedback(
    source_code,
    intent,
    [], // no testcases
    approach
  );

  const readableIntent =
    intent === "unknown"
      ? "Unknown Problem"
      : intent.replace(/_/g, " ");

  const feedback = [
    {
      type: "info",
      category: "Detected Problem",
      message: `You were trying to solve: ${readableIntent}`
    },
    {
      type: "info",
      category: "Approach",
      message: explanation.approach
    },
    {
      type: explanation.whyFailed.length ? "error" : "success",
      category: explanation.whyFailed.length ? "Logic Error" : "Correct Solution",
      message: explanation.whyFailed.length
        ? {
            intro: explanation.intro,
            approach: explanation.approach,
            whyFailed: explanation.whyFailed,
            fix: explanation.fix,
            betterApproach: explanation.betterApproach
          }
        : {
            intro: "✔️ Your code is correct",
            approach: explanation.approach
          }
    }
  ];

  return res.json({
    intent,
    approach,
    mode: "AI",
    status: "AI_EVALUATED", // 🔥 better than AI_ONLY
    feedback,
    sections: feedback,
    optimalSolution: null,
    complexity: {
      ...analysis.complexity
    }
  });
}
    /* 6️⃣ Run testcases */
    const { allPassed, results } = await runTestcases(problem, source_code);

    // 🔥 REAL CORRECTNESS (based on testcases)
const total = results.length;
const passed = results.filter(r => r.passed).length;

let correctnessRaw = 0;

const passRatio = total === 0 ? 0 : passed / total;

if (passRatio === 1) {
  correctnessRaw = 50; // perfect
} else if (passRatio >= 0.7) {
  correctnessRaw = 40; // mostly correct
} else if (passRatio >= 0.4) {
  correctnessRaw = 25; // partially correct
} else {
  correctnessRaw = 10; // attempted
}
// 🔥 EDGE CASE DETECTION
const edgeFailures = results.filter(r =>
  (r.input.includes("0") ||
   r.input.includes("-") ||
   r.input.includes("2147483647")) &&
  !r.passed
).length;

// apply penalty
let finalCorrectness = correctnessRaw;
if (edgeFailures > 0) {
  finalCorrectness -= 5;
}

// 🔥 EFFICIENCY (optimal check)
let efficiencyRaw = analysis.breakdown.efficiency;

if (
  problem.optimalSolution?.timeComplexity ===
  analysis.complexity.timeComplexity
) {
  efficiencyRaw = 30; // FULL marks if optimal
}

// 🔥 CODE QUALITY (comments check)
let qualityRaw = analysis.breakdown.codeQuality;
const hasComments = /\/\/|\/\*/.test(source_code);

if (hasComments) {
  qualityRaw = 20; // FULL marks
} else {
  qualityRaw = Math.max(0, qualityRaw - 5);
}

// 🔥 NORMALIZATION (/10)
const normalizedCorrectness = (finalCorrectness / 50) * 10;
const normalizedEfficiency = (efficiencyRaw / 30) * 10;
const normalizedQuality = (qualityRaw / 20) * 10;

// 🔥 FINAL SCORE
const finalScore =
  normalizedCorrectness * 0.6 +
  normalizedEfficiency * 0.25 +
  normalizedQuality * 0.15;

// 🔥 SCORE EXPLANATION (NEW 🔥)
const scoreExplanation = [];

// correctness
if (passRatio < 1) {
  scoreExplanation.push(
    `Correctness reduced: passed ${passed}/${total} testcases`
  );
}

// efficiency
if (
  problem.optimalSolution?.timeComplexity !==
  analysis.complexity.timeComplexity
) {
  scoreExplanation.push(
    `Not optimal: your solution is ${analysis.complexity.timeComplexity}, optimal is ${problem.optimalSolution?.timeComplexity}`
  );
}

// quality
if (!hasComments) {
  scoreExplanation.push("Add comments to improve code readability");
}

    /* ❌ FAILED */
    if (!allPassed) {
      const explanation = await getLogicFeedback(
        source_code,
        intent,
        results
          .filter(tc => !tc.passed)
          .map(tc => `Input ${tc.input} → expected ${tc.expected}`),
        approach
      );

      const feedback = [
        {
          type: "info",
          category: "Detected Problem",
          message: `You were trying to solve: ${problem.name}`
        },
        {
          type: "info",
          category: "Approach",
          message: explanation.approach
        },
        {
          type: "error",
          category: "Logic Error",
          message: {
            intro: explanation.intro,
            approach: explanation.approach,
            whyFailed: explanation.whyFailed,
            fix: explanation.fix,
            betterApproach: explanation.betterApproach
          }
        }
      ];

      return res.json({
        intent,
        approach,
        mode:"DATASET",
        status: "FAILED",
        problemName: problem.name,
        testCases: results,
        // score: 4,
        score: Number(finalScore.toFixed(1)),

breakdown: {
  correctness: Number(normalizedCorrectness.toFixed(1)),
  efficiency: Number(normalizedEfficiency.toFixed(1)),
  codeQuality: Number(normalizedQuality.toFixed(1))
},
scoreExplanation,
        feedback,           // ✅ FRONTEND FIXED
        sections: feedback, // optional
        optimalSolution: problem.optimalSolution,
        complexity: {
          ...analysis.complexity,
          optimalTimeComplexity: problem.optimalSolution?.timeComplexity,
          optimalSpaceComplexity: problem.optimalSolution?.spaceComplexity
        }
      });
    }

    /* ✅ PASSED */
    const feedback = [
      {
        type: "info",
        category: "Detected Problem",
        message: problem.name
      },
      {
        type: "info",
        category: "Approach",
        message: approach
      }
    ];

    if (analysis.breakdown.efficiency < 25 && problem.optimalSolution?.code) {
      const opt = await getOptimizationFeedback(
        source_code,
        problem.optimalSolution.code,
        intent
      );

      feedback.push({
        type: "warning",
        category: "Optimization",
        message: opt
      });
    }

    analysis.issues.forEach(issue => {
      feedback.push({
        type: "info",
        category: "Code Quality",
        message: issue
      });
    });

    let showOptimal = false;

if (analysis.breakdown.efficiency < 25 && problem.optimalSolution?.code) {
  showOptimal = true;
}



return res.json({
  intent,
  approach,
  mode:"DATASET",
  status: "ACCEPTED",
  problemName: problem.name,
  testCases: results,
  // score: Math.round(analysis.score / 10),
  score: Number(finalScore.toFixed(1)),

breakdown: {
  correctness: Number(normalizedCorrectness.toFixed(1)),
  efficiency: Number(normalizedEfficiency.toFixed(1)),
  codeQuality: Number(normalizedQuality.toFixed(1))
},
scoreExplanation,
  feedback,
  sections: feedback,
  optimalSolution: showOptimal ? problem.optimalSolution : null, // 🔥 FIX
  complexity: {
    ...analysis.complexity,
    optimalTimeComplexity: problem.optimalSolution?.timeComplexity,
    optimalSpaceComplexity: problem.optimalSolution?.spaceComplexity
  }
});


  } catch (err) {
    console.error("❌ runCode error:", err);
    res.status(500).json({ error: "Internal server error" });
  }

  
});

export default router;