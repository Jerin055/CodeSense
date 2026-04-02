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
      const sections = [
        {
          type: "info",
          title: "Detected Problem",
          content: `Intent detected: ${intent}`
        },
        {
          type: "info",
          title: "Approach",
          content: approach
        },
        {
          type: "error",
          title: "Compilation Error",
          content: {
            message: "Your program failed to compile.",
            issues: [compileCheck.error],
            fixHints: ["Check syntax errors", "Verify variable declarations"]
          }
        }
      ];

      return res.json({
        intent,
        approach,
        status: "FAILED",
        score: 0,
        feedback: sections,   // ✅ FIX
        sections,
        complexity: analysis.complexity
      });
    }

    /* 5️⃣ Dataset lookup */
    const problem = await Problem.findOne({ intentLabel: intent });

    if (!problem) {
      const sections = [
        {
          type: "info",
          title: "Detected Problem",
          content:
            intent === "unknown"
              ? "Could not confidently detect the problem."
              : `Detected intent: ${intent}`
        },
        {
          type: "info",
          title: "Approach",
          content: approach
        }
      ];

      return res.json({
        intent,
        approach,
        status: "AI_ONLY",
        feedback: sections,   // ✅ FIX
        sections,
        complexity: analysis.complexity
      });
    }

    /* 6️⃣ Run testcases */
    const { allPassed, results } = await runTestcases(problem, source_code);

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
        status: "FAILED",
        problemName: problem.name,
        testcases: results,
        score: 4,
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

    return res.json({
      intent,
      approach,
      status: "ACCEPTED",
      problemName: problem.name,
      testcases: results,
      score: Math.round(analysis.score / 10),
      feedback,            // ✅ CRITICAL FIX
      sections: feedback,  // optional
      optimalSolution: problem.optimalSolution,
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