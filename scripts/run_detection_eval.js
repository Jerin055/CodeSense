// scripts/run_detection_eval.js
import dotenv from "dotenv";
dotenv.config({ path: "backend/.env" });
dotenv.config();

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { detectProgram } from "../ai-engine/src/intent/aiIntentDetector.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const problemsPath = path.resolve(__dirname, "../database/seeds/problems.json");
const problems = JSON.parse(fs.readFileSync(problemsPath, "utf-8"));

console.log(`Loaded ${problems.length} problems for full detection evaluation.`);

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runEval() {
  const results = [];
  let passCount = 0;
  let failCount = 0;
  const categoryStats = {};

  const total = problems.length;
  console.log(`Starting execution of live AI detection on all ${total} problems via Groq (openai/gpt-oss-120b)...\n`);

  for (let i = 0; i < total; i++) {
    const p = problems[i];
    const displayId = `P${String(i + 1).padStart(3, "0")}`;
    const code = p.optimalSolution.code;
    const category = p.category || "General";

    if (!categoryStats[category]) {
      categoryStats[category] = { total: 0, passed: 0, failed: 0 };
    }
    categoryStats[category].total++;

    let detected = null;
    let attempts = 0;
    const maxAttempts = 4;

    while (attempts < maxAttempts) {
      try {
        const start = Date.now();
        detected = await detectProgram(code);
        break;
      } catch (err) {
        attempts++;
        const waitTime = attempts * 3000;
        console.warn(`[Warning] Rate limit or transient error on #${i + 1} (${p.name}). Waiting ${waitTime}ms... (${err.message})`);
        await delay(waitTime);
      }
    }

    const detectedIntent = detected?.intent || "unknown";
    const confidence = detected?.confidence ?? 0;
    const approach = detected?.approach || "unknown";
    const isPass = detectedIntent === p.intentLabel;

    if (isPass) {
      passCount++;
      categoryStats[category].passed++;
    } else {
      failCount++;
      categoryStats[category].failed++;
    }

    const resultObj = {
      displayId,
      key: p.key,
      name: p.name,
      category,
      expectedIntent: p.intentLabel,
      detectedIntent,
      approach,
      confidence,
      result: isPass ? "PASS" : "FAIL"
    };

    results.push(resultObj);

    console.log(
      `[${String(i + 1).padStart(3, " ")}/100] ${displayId} | ${p.name.padEnd(40)} | Expected: ${p.intentLabel.padEnd(30)} | Detected: ${detectedIntent.padEnd(30)} | ${resultObj.result}`
    );

    // Save partial results every 10 problems in case of interruption
    if ((i + 1) % 10 === 0 || i === total - 1) {
      fs.writeFileSync(
        path.resolve(__dirname, "detection_results.json"),
        JSON.stringify(results, null, 2),
        "utf-8"
      );
    }

    // Small delay between calls to stay well within Groq rate limits
    await delay(600);
  }

  const accuracy = ((passCount / total) * 100).toFixed(2);

  console.log("\n==========================================");
  console.log("       DETECTION EVALUATION SUMMARY       ");
  console.log("==========================================");
  console.log(`Total Problems Tested:      ${total}`);
  console.log(`Correctly Detected (PASS):  ${passCount}`);
  console.log(`Incorrectly Detected (FAIL): ${failCount}`);
  console.log(`Overall Detection Accuracy: ${accuracy}%`);
  console.log("==========================================\n");

  console.log("CATEGORY PERFORMANCE BREAKDOWN:");
  console.table(
    Object.entries(categoryStats).map(([cat, stats]) => ({
      Category: cat,
      Total: stats.total,
      Passed: stats.passed,
      Failed: stats.failed,
      Accuracy: `${((stats.passed / stats.total) * 100).toFixed(1)}%`
    }))
  );

  // Write final report JSON
  fs.writeFileSync(
    path.resolve(__dirname, "detection_results.json"),
    JSON.stringify(
      {
        summary: {
          total,
          passed: passCount,
          failed: failCount,
          accuracy: Number(accuracy)
        },
        categoryStats,
        results
      },
      null,
      2
    ),
    "utf-8"
  );

  console.log("\nResults written to scripts/detection_results.json");
}

runEval().catch(err => {
  console.error("Evaluation script encountered fatal error:", err);
  process.exit(1);
});
