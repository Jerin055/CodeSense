import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import Problem from "../../models/Problem.js";
import {
  detectProgram,
  analyzeCode,
  getLogicFeedback,
  getOptimizationFeedback
} from "../../services/ai/ai.service.js";
import { compileInDocker, executeInDocker, runInDocker } from "../../services/execution/dockerRunner.js";
import { runTestcases } from "../../services/execution/testcaseRunner.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_TEMP_DIR = path.resolve(__dirname, "../../../temp");

export const handleRunCode = async (req, res) => {
  try {
    const { source_code } = req.body;

    if (!source_code) {
      return res.status(400).json({ error: "No code provided" });
    }

    /* 1️⃣ Save temp file */
    const tempDir = fs.existsSync(DEFAULT_TEMP_DIR)
      ? DEFAULT_TEMP_DIR
      : path.join(process.cwd(), "temp");
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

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
    const compileCheck = await compileInDocker(codeFile);

    if (!compileCheck.success && compileCheck.stage === "compile") {
      console.log("❌ Compilation Error:", compileCheck.error);

      const displayProblem = intent !== "unknown" ? intent.replace(/_/g, " ") : "Code Analysis";
      const displayApproach = approach !== "unknown" ? approach : "Standard Implementation";

      return res.json({
        status: "COMPILATION_ERROR",
        problem: displayProblem,
        intent: displayProblem,
        approach: displayApproach,
        problemName: displayProblem,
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

    // STRICT MATCH ONLY
    if (confidence >= 0.85 && intent !== "unknown") {
      problem = await Problem.findOne({ intentLabel: intent });
    }

    // IF NOT EXACT MATCH -> AI MODE
    if (!problem) {
      console.log("❌ No strict dataset match → AI mode");

      const explanation = await getLogicFeedback(
        source_code,
        intent,
        [], // no testcases
        approach
      );

      const finalProblem =
        explanation.problem &&
        explanation.problem !== "unknown" &&
        explanation.problem !== "Unknown Problem"
          ? explanation.problem
          : intent !== "unknown"
          ? intent.replace(/_/g, " ")
          : "Code Analysis";

      const finalApproach =
        explanation.approach && explanation.approach !== "unknown"
          ? explanation.approach
          : approach !== "unknown"
          ? approach
          : "Standard Implementation";

      const hasFailed = explanation.whyFailed && explanation.whyFailed.length > 0;

      const feedback = [
        {
          type: "info",
          category: "Detected Problem",
          message: `You were trying to solve: ${finalProblem}`
        },
        {
          type: "info",
          category: "Approach",
          message: `Approach detected: ${finalApproach}`
        },
        {
          type: hasFailed ? "error" : "success",
          category: hasFailed ? "Logic Error" : "Correct Solution",
          message: hasFailed
            ? {
                intro: explanation.intro,
                whyFailed: explanation.whyFailed,
                fix: explanation.fix,
                betterApproach: explanation.betterApproach
              }
            : {
                intro: explanation.intro || "✔️ Your code is correct"
              }
        }
      ];

      const aiOptimalSolution = explanation.optimalCode ? {
        code: explanation.optimalCode,
        timeComplexity: explanation.timeComplexity || "O(1)",
        spaceComplexity: explanation.spaceComplexity || "O(1)"
      } : null;

      return res.json({
        problem: finalProblem,
        intent: finalProblem,
        approach: finalApproach,
        problemName: finalProblem,
        mode: "AI",
        status: "AI_EVALUATED",
        findings: explanation.whyFailed,
        feedback,
        sections: feedback,
        optimalSolution: aiOptimalSolution,
        complexity: {
          ...analysis.complexity,
          optimalTimeComplexity: aiOptimalSolution?.timeComplexity,
          optimalSpaceComplexity: aiOptimalSolution?.spaceComplexity
        },
        score: explanation.score ?? 8,
        breakdown: {
          correctness: explanation.score ?? 8,
          efficiency: 7,
          codeQuality: 8
        },
        scoreExplanation: [
          "Evaluated using AI model (problem not in curated dataset)"
        ],
        testCases: []
      });
    }

    /* 6️⃣ DATASET MODE */
    console.log("✅ Matched dataset problem:", problem.name);

    // runTestcases returns { allPassed, results }
    const testExecution = await runTestcases(problem, source_code);
    const results = Array.isArray(testExecution)
      ? testExecution
      : (testExecution?.results || []);

    const total = results.length;
    const passed = results.filter(r => r.passed).length;
    const allPassed = typeof testExecution?.allPassed === "boolean"
      ? testExecution.allPassed
      : (total > 0 && passed === total);

    // REAL CORRECTNESS (based on testcases)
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

    // EDGE CASE DETECTION
    const edgeFailures = results.filter(r =>
      (r.input && (r.input.includes("0") || r.input.includes("-") || r.input.includes("2147483647"))) &&
      !r.passed
    ).length;

    let finalCorrectness = correctnessRaw;
    if (edgeFailures > 0) {
      finalCorrectness -= 5;
    }

    // EFFICIENCY (optimal check)
    let efficiencyRaw = analysis.breakdown.efficiency ?? 0;
    if (
      problem.optimalSolution?.timeComplexity ===
      analysis.complexity.timeComplexity
    ) {
      efficiencyRaw = 30; // FULL marks if optimal
    }

    // CODE QUALITY (comments check)
    let qualityRaw = analysis.breakdown.codeQuality ?? 0;
    const hasComments = /\/\/|\/\*/.test(source_code);

    if (hasComments) {
      qualityRaw = 20; // FULL marks
    } else {
      qualityRaw = Math.max(0, qualityRaw - 5);
    }

    // NORMALIZATION (/10)
    const normalizedCorrectness = (finalCorrectness / 50) * 10;
    const normalizedEfficiency = (efficiencyRaw / 30) * 10;
    const normalizedQuality = (qualityRaw / 20) * 10;

    // FINAL SCORE
    const finalScore =
      normalizedCorrectness * 0.6 +
      normalizedEfficiency * 0.25 +
      normalizedQuality * 0.15;

    // SCORE EXPLANATION
    const scoreExplanation = [];

    if (passRatio < 1) {
      scoreExplanation.push(
        `Correctness reduced: passed ${passed}/${total} testcases`
      );
    }

    if (
      problem.optimalSolution?.timeComplexity !==
      analysis.complexity.timeComplexity
    ) {
      scoreExplanation.push(
        `Not optimal: your solution is ${analysis.complexity.timeComplexity}, optimal is ${problem.optimalSolution?.timeComplexity}`
      );
    }

    if (!hasComments) {
      scoreExplanation.push("Add comments to improve code readability");
    }

    /* ❌ FAILED */
    if (!allPassed) {
      const explanation = await getLogicFeedback(
        source_code,
        problem.name,
        results
          .filter(tc => !tc.passed)
          .map(tc => `Input ${tc.input} → expected ${tc.expected}`),
        approach
      );

      const datasetApproach =
        explanation.approach && explanation.approach !== "unknown"
          ? explanation.approach
          : approach !== "unknown"
          ? approach
          : "Standard Implementation";

      const feedback = [
        {
          type: "info",
          category: "Detected Problem",
          message: `You were trying to solve: ${problem.name}`
        },
        {
          type: "info",
          category: "Approach",
          message: `Approach detected: ${datasetApproach}`
        },
        {
          type: "error",
          category: "Logic Error",
          message: {
            intro: explanation.intro,
            whyFailed: explanation.whyFailed,
            fix: explanation.fix,
            betterApproach: explanation.betterApproach
          }
        }
      ];

      return res.json({
        problem: problem.name,
        intent,
        approach: datasetApproach,
        mode: "DATASET",
        status: "FAILED",
        problemName: problem.name,
        findings: explanation.whyFailed,
        testCases: results,
        score: Number(finalScore.toFixed(1)),
        breakdown: {
          correctness: Number(normalizedCorrectness.toFixed(1)),
          efficiency: Number(normalizedEfficiency.toFixed(1)),
          codeQuality: Number(normalizedQuality.toFixed(1))
        },
        scoreExplanation,
        feedback,
        sections: feedback,
        optimalSolution: problem.optimalSolution,
        complexity: {
          ...analysis.complexity,
          optimalTimeComplexity: problem.optimalSolution?.timeComplexity,
          optimalSpaceComplexity: problem.optimalSolution?.spaceComplexity
        }
      });
    }

    /* ✅ PASSED */
    const datasetApproach = approach !== "unknown" ? approach : "Standard Implementation";
    const feedback = [
      {
        type: "info",
        category: "Detected Problem",
        message: problem.name
      },
      {
        type: "info",
        category: "Approach",
        message: `Approach detected: ${datasetApproach}`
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
      problem: problem.name,
      intent,
      approach: datasetApproach,
      mode: "DATASET",
      status: "ACCEPTED",
      problemName: problem.name,
      findings: [],
      testCases: results,
      score: Number(finalScore.toFixed(1)),
      breakdown: {
        correctness: Number(normalizedCorrectness.toFixed(1)),
        efficiency: Number(normalizedEfficiency.toFixed(1)),
        codeQuality: Number(normalizedQuality.toFixed(1))
      },
      scoreExplanation,
      feedback,
      sections: feedback,
      optimalSolution: problem.optimalSolution || null,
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
};
