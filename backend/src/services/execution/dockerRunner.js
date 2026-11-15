// backend/src/services/execution/dockerRunner.js
import { spawn } from "child_process";
import path from "path";

const COMPILE_TIMEOUT = 30000;  // 30 seconds (allows for Docker cold starts on Windows/WSL2)
const RUN_TIMEOUT = 10000;      // 10 seconds per test case
const MAX_OUTPUT = 1024 * 1024; // 1MB output cap

/**
 * Safely terminates a spawned child process and its entire process tree,
 * preventing zombie containers or dangling dockerd communication pipes on Windows.
 */
function killProcessTree(child) {
  if (!child || child.killed) return;
  try {
    if (process.platform === "win32") {
      spawn("taskkill", ["/pid", child.pid.toString(), "/f", "/t"]);
    } else {
      child.kill("SIGKILL");
    }
  } catch (_) {
    try {
      child.kill("SIGKILL");
    } catch (_) {}
  }
}

/**
 * 1️⃣ Compiles C source file inside GCC Docker container to /app/a.out.
 * Performs a single compile step so testcases can execute against the binary
 * without expensive multi-container recompilations.
 */
export function compileInDocker(codeFile) {
  return new Promise((resolve) => {
    const tempDir = path.dirname(codeFile);
    let compileError = "";
    let compileTimeout;

    const compile = spawn(
      "docker",
      [
        "run",
        "--rm",
        "-v",
        `${tempDir}:/app`,
        "gcc:latest",
        "gcc",
        "/app/temp.c",
        "-o",
        "/app/a.out",
        "-lm",
        "-Wall"
      ],
      { stdio: ["ignore", "pipe", "pipe"] }
    );

    compileTimeout = setTimeout(() => {
      killProcessTree(compile);
      resolve({
        success: false,
        stage: "compile",
        error: "Compilation timed out (30s limit)"
      });
    }, COMPILE_TIMEOUT);

    compile.stderr.on("data", (d) => {
      compileError += d.toString();
    });

    compile.stdout.on("data", (d) => {
      compileError += d.toString();
    });

    compile.on("exit", (code) => {
      clearTimeout(compileTimeout);

      if (code !== 0) {
        return resolve({
          success: false,
          stage: "compile",
          error: compileError.trim() || "Compilation failed"
        });
      }

      resolve({
        success: true,
        stage: "compile"
      });
    });

    compile.on("error", (err) => {
      clearTimeout(compileTimeout);
      resolve({
        success: false,
        stage: "compile",
        error: `Docker error: ${err.message}`
      });
    });
  });
}

/**
 * 2️⃣ Executes the pre-compiled /app/a.out binary with supplied stdin input.
 */
export function executeInDocker(codeFile, input) {
  return new Promise((resolve) => {
    const tempDir = path.dirname(codeFile);
    let output = "";
    let stderr = "";
    let killed = false;
    let runTimeout;

    const run = spawn(
      "docker",
      [
        "run",
        "--rm",
        "-i",
        "-v",
        `${tempDir}:/app`,
        "gcc:latest",
        "/app/a.out"
      ],
      { stdio: ["pipe", "pipe", "pipe"] }
    );

    const killForSize = () => {
      if (!killed) {
        killed = true;
        clearTimeout(runTimeout);
        killProcessTree(run);
        resolve({
          success: false,
          stage: "run",
          error: "Program produced too much output (1MB limit exceeded)"
        });
      }
    };

    const killForTimeout = () => {
      if (!killed) {
        killed = true;
        killProcessTree(run);
        resolve({
          success: false,
          stage: "run",
          error: "Program timed out (10s limit exceeded) — possible infinite loop"
        });
      }
    };

    runTimeout = setTimeout(killForTimeout, RUN_TIMEOUT);

    run.stdout.on("data", (d) => {
      if (killed) return;
      output += d.toString();
      if (output.length > MAX_OUTPUT) {
        killForSize();
      }
    });

    run.stderr.on("data", (d) => {
      if (killed) return;
      stderr += d.toString();
      if (stderr.length > MAX_OUTPUT) {
        killForSize();
      }
    });

    if (input !== undefined && input !== null) {
      run.stdin.write(input);
      if (typeof input === "string" && !input.endsWith("\n")) {
        run.stdin.write("\n");
      }
    }
    run.stdin.end();

    run.on("close", (code) => {
      clearTimeout(runTimeout);
      if (!killed) {
        resolve({
          success: code === 0 || output.length > 0,
          stage: "run",
          output: output.trim(),
          stderr: stderr.trim(),
          exitCode: code
        });
      }
    });

    run.on("error", (err) => {
      clearTimeout(runTimeout);
      if (!killed) {
        resolve({
          success: false,
          stage: "run",
          error: `Runtime error: ${err.message}`
        });
      }
    });
  });
}

/**
 * 3️⃣ Combined compile-and-run helper for backwards-compatibility.
 */
export async function runInDocker(codeFile, input) {
  const compileResult = await compileInDocker(codeFile);
  if (!compileResult.success) {
    return compileResult;
  }
  return executeInDocker(codeFile, input);
}
