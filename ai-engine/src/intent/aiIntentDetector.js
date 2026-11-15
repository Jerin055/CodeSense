import Groq from "groq-sdk";
import { normalizeIntent } from "./intentMap.js";

let groqInstance = null;
function getGroqClient() {
  if (!groqInstance) {
    groqInstance = new Groq({
      apiKey: process.env.GROQ_API_KEY
    });
  }
  return groqInstance;
}

function extractJSON(text) {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  return jsonMatch ? jsonMatch[0] : null;
}

export async function detectProgram(code, retries = 2) {
  const groq = getGroqClient();
  const prompt = `You are a C program analyzer.

Identify:
1. The problem (intent)
2. The approach used (concise name, e.g. "Bit Manipulation", "Iteration", "Recursion")

Rules:
- Return meaningful intent (snake_case)
- Do NOT map to predefined problems
- If unsure, return "unknown"

Return ONLY JSON:

{
  "intent": "<intent>",
  "approach": "<concise approach name>",
  "confidence": <0 to 1>
}

C code:
${code.substring(0, 5000)}
`;

  try {
    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [{ role: "user", content: prompt }],
      temperature: 0,
      max_tokens: 800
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

    // 🔥 STEP 1: CLEAN RAW INTENT
    const cleanedIntent = rawIntent.trim().toLowerCase();

    // 🔥 STEP 2: APPLY SAFE NORMALIZATION
    const normalizedIntent = normalizeIntent(cleanedIntent);

    // 🔥 STEP 3: USE NORMALIZED ONLY IF VALID
    const finalIntent =
      normalizedIntent !== "unknown" ? normalizedIntent : cleanedIntent;

    console.log("🧠 RAW INTENT:", rawIntent);
    console.log("🧹 CLEANED:", cleanedIntent);
    console.log("🔁 NORMALIZED:", normalizedIntent);
    console.log("✅ FINAL INTENT:", finalIntent);
    console.log("📊 CONFIDENCE:", confidence);

    return {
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