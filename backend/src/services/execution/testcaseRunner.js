// backend/utils/testcaseRunner.js
import fs from "fs";
import path from "path";
import { runInDocker } from "./dockerRunner.js";
import { normalizeOutput } from "./outputNormalizer.js";

export async function runTestcases(problem, userCode) {
  const tempDir = path.join(process.cwd(), "temp");
  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);

  const codeFile = path.join(tempDir, "temp.c");

  // Only inject buffer disabling if not already present
  const hasBufferDisable = userCode.includes("setvbuf") || userCode.includes("setbuf");
  const hasStdioInclude = userCode.includes("#include <stdio.h>");

  let finalCode = userCode;
  
  // Add stdio.h if missing
  if (!hasStdioInclude) {
    finalCode = "#include <stdio.h>\n" + finalCode;
  }

  // Add buffer disabling only if not already present
  if (!hasBufferDisable) {
    finalCode = `
#include <stdio.h>

__attribute__((constructor))
static void disable_buffering() {
    setvbuf(stdout, NULL, _IONBF, 0);
}

${finalCode}`;
  }

  fs.writeFileSync(codeFile, finalCode);

  console.log(`🧪 Running testcases for: ${problem.name}`);

  const results = [];
  const expectedNormalized = normalizeOutput(problem.evaluation.testcases[0]?.expected || "", 
                                             problem.evaluation.testcases[0]?.expected || "");

  for (let i = 0; i < problem.evaluation.testcases.length; i++) {
    const tc = problem.evaluation.testcases[i];

    const result = await runInDocker(codeFile, tc.input);

    if (!result.success) {
      const errorMsg = result.stderr || result.error || "Program crashed or timed out";
      console.log(`❌ Runtime error in testcase ${i + 1}: ${errorMsg}`);
      
      results.push({
        id: i + 1,
        input: tc.input.trim(),
        expected: tc.expected.trim(),
        actual: "",
        passed: false,
        error: errorMsg.length > 50 ? "Runtime Error" : errorMsg
      });
      continue;
    }

    const got = normalizeOutput(result.output, tc.expected);
    const expected = tc.expected.trim();

    console.log(`Test ${i + 1}: Input: "${tc.input.trim()}" | Expected: "${expected}" | Got: "${got}"`);

    const passed = got === expected;
    
    results.push({
      id: i + 1,
      input: tc.input.trim(),
      expected,
      actual: got || "(empty output)",
      passed,
      error: passed ? undefined : "Wrong Answer"
    });

    if (!passed) {
      console.log(`  ❌ FAILED`);
    } else {
      console.log(`  ✅ PASSED`);
    }
  }

  const allPassed = results.every(tc => tc.passed);
  const passedCount = results.filter(tc => tc.passed).length;

  console.log(
    `\n📊 Results: ${passedCount}/${results.length} testcases passed`
  );

  return { allPassed, results };
}
