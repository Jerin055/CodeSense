import fetch from "node-fetch";

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const API_TIMEOUT = 10000; // 10 seconds

// Helper to extract JSON from response
function extractJSON(text) {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  return jsonMatch ? jsonMatch[0] : null;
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
export async function getLogicFeedback(code, intent, testcaseFailures = []) {
  // Truncate very long code to avoid token limits
  const truncatedCode = code.substring(0, 2000);
  const failuresSummary = testcaseFailures.slice(0, 5).join("\n");

  const prompt = `You are a mentor providing feedback on failed test cases.

Tone: friendly, encouraging, concise

Rules:
- Be specific about why the solution failed
- Provide actionable hints
- Keep each point to 1 line max
- Return ONLY valid JSON (no extra text)

Response format:
{
  "message": "Hey coder! You were solving ${intent}",
  "failureSummary": ["specific error 1", "specific error 2"],
  "issues": ["root cause 1", "root cause 2"],
  "fixHints": ["solution hint 1", "solution hint 2"]
}

Problem: ${intent}
Failures: ${failuresSummary || "multiple test cases failed"}

Code (first 2000 chars):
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
      message: parsed.message || `Logic issue detected in ${intent}`,
      failureSummary: Array.isArray(parsed.failureSummary) ? parsed.failureSummary : [],
      issues: Array.isArray(parsed.issues) ? parsed.issues : ["Unable to identify issues"],
      fixHints: Array.isArray(parsed.fixHints) ? parsed.fixHints : ["Review test case patterns"]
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
export async function getOptimizationFeedback(code, optimalCode, intent) {
  const truncatedCode = code.substring(0, 1500);
  const truncatedOptimal = optimalCode.substring(0, 1500);

  const prompt = `You are an optimization coach.

Task: Compare student code with optimal solution and highlight the key optimization.

Rules:
- Focus on ONE key difference
- Explain why it's better
- Very concise (1-2 lines each)
- Return ONLY JSON

Response format:
{
  "issue": "what makes student code slower",
  "improvement": "how optimal solution is better",
  "complexity": "student time complexity vs optimal"
}

Problem: ${intent}

Student approach (first 1500 chars):
${truncatedCode}

Optimal approach (first 1500 chars):
${truncatedOptimal}`;

  try {
    const raw = await callGroq(prompt);
    const jsonStr = extractJSON(raw);
    
    if (!jsonStr) {
      throw new Error("No JSON in response");
    }

    const parsed = JSON.parse(jsonStr);
    
    return {
      issue: parsed.issue || "Your solution uses a less optimal approach",
      improvement: parsed.improvement || "A better algorithm exists for this problem",
      complexity: parsed.complexity
    };

  } catch (err) {
    console.error("❌ Optimization feedback error:", err.message);
    return {
      issue: "Solution is not optimal",
      improvement: "Consider alternative approaches or algorithms",
      complexity: "See complexity analysis for details"
    };
  }
}

