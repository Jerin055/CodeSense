import Groq from "groq-sdk";
import { normalizeIntent } from "./intentMap.js";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

function extractJSON(text) {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  return jsonMatch ? jsonMatch[0] : null;
}

function refineIntent(code, intent) {
  if (intent === "sorting") {
    const printCount = (code.match(/printf/g) || []).length;

    if (printCount === 1) {
      return "find_max";
    }
  }
  return intent;
}

export async function detectProgram(code, retries = 2) {
  const prompt = `You are a C program analyzer.

Identify:
1. The problem (intent)
2. The approach used

Rules:
- Return meaningful intent (snake_case)
- Do NOT restrict to fixed labels
- If unsure, return "unknown"

Return ONLY JSON:

{
  "intent": "<intent>",
  "approach": "<short description>",
  "confidence": <0 to 1>
}

C code:
${code.substring(0, 5000)}
`;

  try {
    const response = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }],
      temperature: 0,
      max_tokens: 200
    });

    const raw = response.choices[0].message.content.trim();
    const jsonStr = extractJSON(raw);

    if (!jsonStr) {
      return { intent: "unknown", approach: "unknown", confidence: 0 };
    }

    const parsed = JSON.parse(jsonStr);

    const confidence = typeof parsed.confidence === "number"
      ? Math.max(0, Math.min(1, parsed.confidence))
      : 0;

    const rawIntent = parsed.intent || "unknown";

    const normalizedIntent = normalizeIntent(rawIntent);
    const finalIntent = refineIntent(code, normalizedIntent);

    // 🔥 DEBUG LOGS
    console.log("🧠 RAW INTENT:", rawIntent);
    console.log("🔁 NORMALIZED:", normalizedIntent);
    console.log("✅ FINAL:", finalIntent);

    return {
      rawIntent,
      intent: finalIntent,
      approach: parsed.approach || "unknown",
      confidence
    };

  } catch (err) {
    if (retries > 0) {
      await new Promise(r => setTimeout(r, 500));
      return detectProgram(code, retries - 1);
    }

    return { intent: "unknown", approach: "unknown", confidence: 0 };
  }
}