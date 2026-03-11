// routes/runCode.js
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
    const intent = ai.program;

    /* 6️⃣ Quick analysis for all paths */
    const analysis = analyzeCode(source_code);

    /* 3️⃣ QUICK COMPILE CHECK (🔥 MOST IMPORTANT FIX 🔥) */
    const compileCheck = await runInDocker(codeFile, "");

    if (!compileCheck.success && compileCheck.stage === "compile") {
      return res.json({
        program: intent,
        status: "FAILED",
        score: 0,
        breakdown: {
          correctness: 0,
          efficiency: 0,
          codeQuality: 0
        },
        feedback: [
          {
            type: "error",
            category: "Compilation Error",
            message: {
              message: "Hey coder! Your program failed to compile.",
              issues: [compileCheck.error],
              fixHints: [
                "Check variable names and declarations",
                "Fix the compilation error and try again"
              ],
              nextStep: "Fix the error and click Run & Analyze again"
            }
          }
        ],
        complexity: {
          timeComplexity: analysis.complexity.timeComplexity,
          spaceComplexity: analysis.complexity.spaceComplexity,
          executionTime: 0,
          memoryUsage: 0,
          efficiencyScore: analysis.complexity.efficiencyScore,
          metrics: []
        }
      });
    }

    /* 4️⃣ Dataset lookup */
    const problem = await Problem.findOne({ intentLabel: intent });
  if (!problem) {
  console.log(
    intent === "unknown"
      ? "❓ Intent could not be identified"
      : `⚠️ Intent '${intent}' not found in dataset`
  );

  return res.json({
    program: intent,
    status: "AI_ONLY",
    testcases: [], // 🔑 CLEAR OLD RESULTS
    score: 0,
    breakdown: {
      correctness: 0,
      efficiency: 0,
      codeQuality: 0
    },
    feedback: [
      {
        type: "info",
        category: "Intent Detection",
        message: {
          message:
            intent === "unknown"
              ? "Hey coder! I couldn’t clearly identify what problem you’re trying to solve."
              : `Hey coder! I detected the intent as '${intent}', but it is not in the dataset yet.`,
          issues: [
            "This problem is not supported in the current dataset"
          ],
          fixHints: [
            "Try solving a supported problem",
            "Or add this problem to the dataset"
          ],
          nextStep: "Modify your code or select a supported problem"
        }
      }
    ],
    complexity: {
      timeComplexity: analysis.complexity.timeComplexity,
      spaceComplexity: analysis.complexity.spaceComplexity,
      executionTime: 0,
      memoryUsage: 0,
      efficiencyScore: analysis.complexity.efficiencyScore,
      metrics: analysis.complexity.metrics
    }
  });
    }

    /* 5️⃣ Run testcases */
    const { allPassed, results } = await runTestcases(problem, source_code);

    /* ❌ FAILED TESTCASES → LOGIC FEEDBACK */
    if (!allPassed) {
      const explanation = await getLogicFeedback(
        source_code,
        intent,
        results
          .filter(tc => !tc.passed)
          .map(tc => `Input ${tc.input} → expected ${tc.expected}`)
      );

      // Compute a proportional correctness score based on passed testcases
      const passedCount = results.filter(tc => tc.passed).length;
      const total = results.length || 1;
      const correctnessScore = Math.round((passedCount / total) * 50); // 0-50
      const efficiencyScore = analysis.breakdown?.efficiency ?? 0; // 0-30
      const codeQualityScore = analysis.breakdown?.codeQuality ?? 0; // 0-20

      const composedScore = Math.max(
        0,
        Math.min(100, correctnessScore + efficiencyScore + codeQualityScore)
      );

      // Normalize breakdown to 0-10 scale for frontend
      const normalizedBreakdown = {
        correctness: Math.round((correctnessScore / 50) * 10),
        efficiency: Math.round((efficiencyScore / 30) * 10),
        codeQuality: Math.round((codeQualityScore / 20) * 10)
      };

      // Build feedback with optimal solution if available
      const feedbackItems = [
        {
          type: "error",
          category: "Intent",
          message: {
            message: `I think you were trying to solve: ${problem.name}`
          }
        },
        {
          type: "info",
          category: "Logic Explanation",
          message: explanation
        }
      ];

      // Add optimal solution to feedback if available
      if (problem.optimalSolution?.code) {
        feedbackItems.push({
          type: "info",
          category: "Optimal Solution",
          message: {
            message: "Here's an optimal solution for reference:",
            optimalCode: problem.optimalSolution.code,
            timeComplexity: problem.optimalSolution.timeComplexity,
            spaceComplexity: problem.optimalSolution.spaceComplexity
          }
        });
      }

      return res.json({
        program: intent,
        status: "FAILED",
        problemName: problem.name,
        testcases: results,
        score: Math.round(composedScore / 10),
        breakdown: normalizedBreakdown,
        feedback: feedbackItems,
        optimalSolution: problem.optimalSolution,
        complexity: {
          timeComplexity: analysis.complexity.timeComplexity,
          spaceComplexity: analysis.complexity.spaceComplexity,
          optimalTimeComplexity: problem.optimalSolution?.timeComplexity,
          optimalSpaceComplexity: problem.optimalSolution?.spaceComplexity,
          executionTime: 0,
          memoryUsage: 0,
          efficiencyScore: analysis.complexity.efficiencyScore,
          metrics: analysis.complexity.metrics
        }
      });
    }

    /* ✅ PASSED TESTCASES */

    const aiFeedback = [];

    if (analysis.breakdown.efficiency < 25 && problem.optimalSolution?.code) {
      const optMsg = await getOptimizationFeedback(
        source_code,
        problem.optimalSolution.code,
        intent
      );

      aiFeedback.push({
        type: "warning",
        category: "Optimization",
        message: {
          issue: optMsg.issue,
          improvement: optMsg.improvement,
          complexity: optMsg.complexity,
          optimalCode: problem.optimalSolution.code,
          timeComplexity: problem.optimalSolution.timeComplexity,
          spaceComplexity: problem.optimalSolution.spaceComplexity
        }
      });
    }

    analysis.issues.forEach(issue => {
      aiFeedback.push({
        type: "info",
        category: "Code Quality",
        message: {
          message: issue
        }
      });
    });

    return res.json({
      program: intent,
      status: "ACCEPTED",
      problemName: problem.name,
      testcases: results,
      score: Math.round(analysis.score / 10),
      breakdown: {
        correctness: Math.round((analysis.breakdown.correctness / 50) * 10),
        efficiency: Math.round((analysis.breakdown.efficiency / 30) * 10),
        codeQuality: Math.round((analysis.breakdown.codeQuality / 20) * 10)
      },
      feedback: aiFeedback,
      optimalSolution: problem.optimalSolution,
      complexity: {
        timeComplexity: analysis.complexity.timeComplexity,
        spaceComplexity: analysis.complexity.spaceComplexity,
        optimalTimeComplexity: problem.optimalSolution?.timeComplexity,
        optimalSpaceComplexity: problem.optimalSolution?.spaceComplexity,
        executionTime: 0,
        memoryUsage: 0,
        efficiencyScore: analysis.complexity.efficiencyScore,
        metrics: analysis.complexity.metrics
      }
    });

  } catch (err) {
    console.error("❌ runCode error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
