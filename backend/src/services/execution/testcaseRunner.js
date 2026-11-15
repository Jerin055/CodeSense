// backend/src/services/execution/testcaseRunner.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { compileInDocker, executeInDocker } from "./dockerRunner.js";
import { normalizeOutput } from "./outputNormalizer.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_TEMP_DIR = path.resolve(__dirname, "../../../temp");

export async function runTestcases(problem, userCode) {
  const tempDir = fs.existsSync(DEFAULT_TEMP_DIR)
    ? DEFAULT_TEMP_DIR
    : path.join(process.cwd(), "temp");

  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

  const codeFile = path.join(tempDir, "temp.c");

  // Inject stdout buffer disabling if not present to ensure immediate output flushing
  const hasBufferDisable = userCode.includes("setvbuf") || userCode.includes("setbuf");
  const hasStdioInclude = userCode.includes("#include <stdio.h>");

  let finalCode = userCode;
  if (!hasStdioInclude) {
    finalCode = "#include <stdio.h>\n" + finalCode;
  }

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

  // 1️⃣ Compile ONCE inside Docker
  const compileResult = await compileInDocker(codeFile);
  if (!compileResult.success) {
    console.error(`❌ Compilation failed during testcase run: ${compileResult.error}`);
    const results = problem.evaluation.testcases.map((tc, idx) => ({
      id: idx + 1,
      input: tc.input.trim(),
      expected: tc.expected.trim(),
      actual: "",
      passed: false,
      error: compileResult.error || "Compilation Error"
    }));
    return { allPassed: false, results };
  }

  // 2️⃣ Execute all testcases against the pre-compiled /app/a.out binary
  const results = [];
  const testcases = problem.evaluation?.testcases || [];

  for (let i = 0; i < testcases.length; i++) {
    const tc = testcases[i];
    const result = await executeInDocker(codeFile, tc.input);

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
    const passed = got === expected;

    console.log(`Test ${i + 1}: Input: "${tc.input.trim()}" | Expected: "${expected}" | Got: "${got}"`);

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

  const allPassed = results.length > 0 && results.every(tc => tc.passed);
  const passedCount = results.filter(tc => tc.passed).length;

  console.log(`\n📊 Results: ${passedCount}/${results.length} testcases passed`);

  return { allPassed, results };
}
