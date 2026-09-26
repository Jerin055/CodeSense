// backend/utils/dockerRunner.js
import { spawn } from "child_process";
import path from "path";

const COMPILE_TIMEOUT = 20000;   // 20 seconds (allows for Docker cold starts on Windows)
const RUN_TIMEOUT = 5000;        // 5 seconds per test case
const MAX_OUTPUT = 1024 * 1024;  // 1MB cap

export function runInDocker(codeFile, input) {
  return new Promise((resolve) => {
    const tempDir = path.dirname(codeFile);
    let compileError = "";
    let compileTimeout;

    /* 1️⃣ Compile Stage */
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
        "-Wall"  // Enable warnings for better feedback
      ],
      { stdio: ["ignore", "pipe", "pipe"] }
    );

    compileTimeout = setTimeout(() => {
      compile.kill("SIGKILL");
      resolve({
        success: false,
        stage: "compile",
        error: "Compilation timed out (10s limit)"
      });
    }, COMPILE_TIMEOUT);

    compile.stderr.on("data", (d) => {
      compileError += d.toString();
    });

    // Also capture stdout in case of warnings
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

      /* 2️⃣ Run Stage */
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

      let output = "";
      let stderr = "";
      let killedForSize = false;
      let runTimeout;

      const killForSize = () => {
        if (!killedForSize) {
          killedForSize = true;
          run.kill("SIGKILL");
          resolve({
            success: false,
            stage: "run",
            error: "Program produced too much output (1MB limit exceeded)"
          });
        }
      };

      const killForTimeout = () => {
        if (!killedForSize) {
          run.kill("SIGKILL");
          resolve({
            success: false,
            stage: "run",
            error: "Program timed out (5s limit exceeded) — possible infinite loop"
          });
        }
      };

      runTimeout = setTimeout(killForTimeout, RUN_TIMEOUT);

      run.stdout.on("data", (d) => {
        if (killedForSize) return;
        const chunk = d.toString();
        output += chunk;
        if (output.length > MAX_OUTPUT) {
          killForSize();
        }
      });

      run.stderr.on("data", (d) => {
        if (killedForSize) return;
        const chunk = d.toString();
        stderr += chunk;
        if (stderr.length > MAX_OUTPUT) {
          killForSize();
        }
      });

      // Add input with newline only if input is provided
      if (input) {
        run.stdin.write(input);
        if (!input.endsWith("\n")) {
          run.stdin.write("\n");
        }
      }
      run.stdin.end();

      run.on("close", (code) => {
        clearTimeout(runTimeout);
        
        if (!killedForSize) {
          // Treat exit code 0 as success (program executed normally)
          // Non-zero codes might indicate errors but we still return output
          resolve({
            success: code === 0 || output.length > 0, // Success if clean exit OR has output
            stage: "run",
            output: output.trim(),
            stderr: stderr.trim(),
            exitCode: code
          });
        }
      });

      run.on("error", (err) => {
        clearTimeout(runTimeout);
        
        if (!killedForSize) {
          resolve({
            success: false,
            stage: "run",
            error: `Runtime error: ${err.message}`
          });
        }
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
