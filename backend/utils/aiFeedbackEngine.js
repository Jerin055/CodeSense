// backend/utils/aiFeedbackEngine.js
import fetch from "node-fetch";

const GROQ_API_KEY = process.env.GROQ_API_KEY;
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
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [{ role: "user", content: prompt }],
        temperature: 0,
        max_tokens: 500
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
export async function getLogicFeedback(code, intent, testcaseFailures = [], approach = "unknown") {
  const prompt = `
You are generating feedback for a coding platform.

Tone: friendly, short, mentor-like.

Rules:
- NO long explanations
- NO paragraphs
- NO corrected full code
- Return ONLY valid JSON
- Keep points short (max 1 line each)

IMPORTANT:
- In fixHints, give SPECIFIC code corrections
- Always follow this format:
  "Change <wrong code> → <correct code>"
- Refer to actual mistake from user's code
- Do NOT give generic hints
- Do NOT explain, only show correction

Return JSON in EXACT format:
{
  "message": "Hey coder! Looks like you were trying to solve <problem>",
  "failureSummary": ["point 1", "point 2"],
  "issues": ["issue 1","issue 2 (if exists or creates a problem in code )"],
  "fixHints": ["Change <wrong> → <right>", "Change <wrong> → <right>"]
}

Problem: ${intent}

Testcase failures:
${testcaseFailures.join("\n")}

C code:
${code}
`;

  try {
    const raw = await callGroq(prompt);
    const jsonStr = extractJSON(raw);

    if (!jsonStr) throw new Error("No JSON in response");

    const parsed = JSON.parse(jsonStr);

    return {
      intro: parsed.message || `Hey coder! You were solving ${intent}`,
      approach: `Approach detected: ${approach}`,
      whyFailed: Array.isArray(parsed.issues) ? parsed.issues : [],
      fix: Array.isArray(parsed.fixHints) ? parsed.fixHints : [],
      betterApproach: "Try improving logic"
    };

  } catch (err) {
    console.error("❌ Logic feedback error:", err.message);

    return {
      intro: `Hey coder! Your solution for ${intent} didn't pass all tests.`,
      approach: `Approach detected: ${approach}`,
      whyFailed: ["Unable to analyze test failures"],
      fix: ["Check input/output format", "Review failed test cases"],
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