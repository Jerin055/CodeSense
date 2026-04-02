//backend/utils/aiFeedbackEngine.js
import fetch from "node-fetch";

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const API_TIMEOUT = 10000; // 10 seconds

// Helper to extract JSON from response
function extractJSON(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");

  if (start === -1 || end === -1) return null;

  return text.substring(start, end + 1);
}

async function callGroq(prompt, retries = 1) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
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
      console.warn(`⚠️ Groq API call failed, retrying... (${retries} left)`);
      await new Promise(resolve => setTimeout(resolve, 300));
      return callGroq(prompt, retries - 1);
    }
    throw err;
  }
}

/* ---------- FRIENDLY LOGIC FEEDBACK ---------- */
export async function getLogicFeedback(code, intent, testcaseFailures = [], approach = "unknown") {
  const truncatedCode = code.substring(0, 2000);
  const failuresSummary = testcaseFailures.slice(0, 5).join("\n");

  const prompt = `You are a coding mentor.

Tone: friendly, clear, beginner-friendly

Explain in this structure:

1. What problem user was solving
2. What approach they used
3. Why code failed (specific mistake)
4. How to fix it (show exact correction)
5. Mention if approach is optimal

IMPORTANT:
- If there is a wrong condition point out
- Show fix using "change this → to this"
- Be concise

Return ONLY JSON:

{
  "intro": "Hey coder! I think you were trying to solve ${intent}",
  "approach": "You used ${approach}",
  "whyFailed": ["specific mistake 1", "specific mistake 2"],
  "fix": ["change this → to this"],
  "betterApproach": "your approach is optimal OR suggest better one"
}

Problem: ${intent}

Code:
${truncatedCode}`;

  try {
    const raw = await callGroq(prompt);
    const jsonStr = extractJSON(raw);

    if (!jsonStr) {
      throw new Error("No JSON in response");
    }

    const parsed = JSON.parse(jsonStr);

    // Validate response structure
    return {
      intro: parsed.intro || `Hey coder! You were solving ${intent}`,
      approach: parsed.approach || `Approach detected: ${approach}`,
      whyFailed: Array.isArray(parsed.whyFailed) ? parsed.whyFailed : [],
      fix: Array.isArray(parsed.fix) ? parsed.fix : [],
      betterApproach: parsed.betterApproach || "Try improving logic"
    };

  } catch (err) {
    console.error("❌ Logic feedback error:", err.message);
    return {
      message: `Hey coder! Your solution for ${intent} didn't pass all tests.`,
      failureSummary: [],
      issues: ["Unable to analyze test failures"],
      fixHints: ["Check input/output format", "Review failed test cases carefully"]
    };
  }
}

/* ---------- FRIENDLY OPTIMIZATION FEEDBACK ---------- */
/* ---------- FRIENDLY OPTIMIZATION FEEDBACK ---------- */
export async function getOptimizationFeedback(code, optimalCode, intent) {
  const truncatedCode = code.substring(0, 1500);
  const truncatedOptimal = optimalCode.substring(0, 1500);

  const prompt = `You are a coding mentor.

Compare student solution with optimal solution.

Explain:
1. What approach student used
2. Better approach
3. Why it is better

Return ONLY JSON:

{
  "betterApproach": "use direct comparison instead of sorting",
  "reason": "reduces unnecessary computation",
  "suggestion": "avoid sorting, compare values directly"
}

Problem: ${intent}

Student code:
${truncatedCode}

Optimal code:
${truncatedOptimal}`;

  try {
    const raw = await callGroq(prompt);
    const jsonStr = extractJSON(raw);

    if (!jsonStr) {
      throw new Error("No JSON in response");
    }

    const parsed = JSON.parse(jsonStr);

    return {
      betterApproach: parsed.betterApproach || "Better approach exists",
      reason: parsed.reason || "Improves efficiency",
      suggestion: parsed.suggestion || "Try optimizing logic"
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