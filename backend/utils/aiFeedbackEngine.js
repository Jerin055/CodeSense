// backend/utils/aiFeedbackEngine.js
import fetch from "node-fetch";

const API_TIMEOUT = 10000; // 10 seconds

/* ---------- HELPER: Extract JSON ---------- */
function extractJSON(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");

  if (start === -1 || end === -1) return null;
  return text.substring(start, end + 1);
}

/* ---------- API CALL ---------- */
async function callGroq(prompt, retries = 1) {
  const apiKey = process.env.GROQ_API_KEY;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        messages: [{ role: "user", content: prompt }],
        temperature: 0,
        max_tokens: 1000
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`API error: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();

    if (!data.choices?.[0]?.message?.content) {
      throw new Error("Invalid API response format");
    }

    return data.choices[0].message.content.trim();

  } catch (err) {
    if (retries > 0 && err.name !== "AbortError") {
      console.warn(`⚠️ Groq retry... (${retries} left)`);
      await new Promise(resolve => setTimeout(resolve, 300));
      return callGroq(prompt, retries - 1);
    }
    throw err;
  }
}

/* ---------- LOGIC FEEDBACK ---------- */
export async function getLogicFeedback(code, intent = "unknown", testcaseFailures = [], approach = "unknown") {
  const isIntentKnown = intent && intent !== "unknown";
  const isApproachKnown = approach && approach !== "unknown";

  const prompt = `You are an expert C code evaluator and mentor for a coding platform.

Analyze the given C code.

Task:
1. Identify the exact problem being solved.
   - Return a clean, human-readable Title Case problem name (e.g. "Power of Two Detection", "Calculate Factorial", "Matrix Multiplication").
   - NEVER return "unknown" or "Unknown Problem" if the intent can be understood from the code.
2. Identify the algorithmic approach used or intended (e.g. "Bit Manipulation", "Iteration", "Recursion", "Dynamic Programming", "Two Pointers").
   - Concise name (max 3-4 words).
   - NEVER return "unknown" if the approach can be understood from the code.
3. Analyze the code for logical errors, edge cases, and bugs:
   - If there are logical errors, list the specific issues in "issues" and specific corrections in "fixHints".
   - If the code is logically correct, "issues" and "fixHints" MUST be empty arrays [].
4. Provide the optimal C implementation for this problem with standard complexity.

Tone: friendly, short, mentor-like.
Rules:
- NO long explanations, NO paragraphs.
- In fixHints, give SPECIFIC code corrections in the format:
  "Change <wrong code> → <correct code>"
- Keep points short (max 1 line each).
${isIntentKnown ? `- Known problem context: ${intent}` : ""}
${isApproachKnown ? `- Known approach context: ${approach}` : ""}
${testcaseFailures.length > 0 ? `\nTestcase failures:\n${testcaseFailures.join("\n")}` : ""}

Return ONLY valid JSON in this EXACT format:
{
  "problem": "<Clean Problem Title>",
  "approach": "<Algorithmic Approach>",
  "message": "Hey coder! Looks like you were trying to solve <problem>",
  "failureSummary": ["point 1", "point 2"],
  "issues": ["issue 1", "issue 2"],
  "fixHints": ["Change <wrong> → <right>"],
  "betterApproach": "brief suggestion if any",
  "optimalCode": "<clean complete standard C solution code>",
  "timeComplexity": "O(...)",
  "spaceComplexity": "O(...)"
}

C code:
${code}
`;

  try {
    const raw = await callGroq(prompt);
    const jsonStr = extractJSON(raw);

    if (!jsonStr) throw new Error("No JSON in response");

    const parsed = JSON.parse(jsonStr);

    const problemTitle =
      parsed.problem &&
      parsed.problem !== "unknown" &&
      parsed.problem !== "Unknown Problem"
        ? parsed.problem.trim()
        : isIntentKnown
        ? intent.replace(/_/g, " ")
        : "Code Analysis";

    const approachName =
      parsed.approach && parsed.approach !== "unknown"
        ? parsed.approach.trim()
        : isApproachKnown
        ? approach.trim()
        : "Standard Implementation";

    const issues = Array.isArray(parsed.issues) ? parsed.issues : [];
    const fixHints = Array.isArray(parsed.fixHints) ? parsed.fixHints : [];

    return {
      problem: problemTitle,
      approach: approachName,
      intro: parsed.message || `Hey coder! Looks like you were trying to solve ${problemTitle}`,
      whyFailed: issues,
      fix: fixHints,
      betterApproach: parsed.betterApproach || "Try improving logic",
      optimalCode: parsed.optimalCode || null,
      timeComplexity: parsed.timeComplexity || "O(1)",
      spaceComplexity: parsed.spaceComplexity || "O(1)"
    };

  } catch (err) {
    console.error("❌ Logic feedback error:", err.message);

    const fallbackProblem = isIntentKnown ? intent.replace(/_/g, " ") : "Code Analysis";
    const fallbackApproach = isApproachKnown ? approach : "Standard Implementation";

    return {
      problem: fallbackProblem,
      approach: fallbackApproach,
      intro: `Hey coder! We analyzed your solution for ${fallbackProblem}.`,
      whyFailed: ["Unable to complete AI logic analysis at this moment."],
      fix: ["Check input/output format and boundary conditions."],
      betterApproach: "Try improving logic"
    };
  }
}

/* ---------- OPTIMIZATION FEEDBACK ---------- */
export async function getOptimizationFeedback(code, optimalCode, intent) {
  const prompt = `
You are generating optimization feedback.

Rules:
- Return ONLY JSON
- Max 1 point per section
- Simple language

Format:
{
  "issue": "why student solution is slower",
  "improvement": "why optimal solution is better"
}

Problem: ${intent}

Student code:
${code}

Optimal code:
${optimalCode}
`;

  try {
    const raw = await callGroq(prompt);
    const jsonStr = extractJSON(raw);

    if (!jsonStr) throw new Error("No JSON in response");

    const parsed = JSON.parse(jsonStr);

    return {
      betterApproach: parsed.improvement || "Better approach exists",
      reason: parsed.issue || "Your solution can be optimized",
      suggestion: parsed.improvement || "Try improving logic"
    };

  } catch (err) {
    console.error("❌ Optimization feedback error:", err.message);

    return {
      betterApproach: "Solution is not optimal",
      reason: "Better algorithm exists",
      suggestion: "Try improving logic"
    };
  }
}