import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// Helper to extract JSON from potentially malformed responses
function extractJSON(text) {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  return jsonMatch ? jsonMatch[0] : null;
}

export async function detectProgram(code, retries = 2) {
  const prompt = `You are a C program intent analyzer.

Your job is to understand what the given C program is trying to do.

Rules:
- Identify the underlying problem the code attempts to solve
- Return a concise intent name in lowercase with underscores (snake_case)
- The intent does NOT have to be from a fixed list
- If the intent is unclear or ambiguous, return "unknown" with confidence <= 0.3
- DO NOT force the code into the closest known label
- Return ONLY valid JSON (no extra text)

Example intents:
calculate_factorial, fibonacci, palindrome, string_length, reverse_number, 
bubble_sort, binary_search, swap_two_numbers, prime_number, gcd

Response format (ONLY JSON, no other text):
{
  "program": "<intent_name>",
  "confidence": <number between 0 and 1>
}

C code:
${code.substring(0, 5000)}`;  // Truncate very long code

  try {
    const response = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }],
      temperature: 0,
      max_tokens: 200
    });

    const raw = response.choices[0].message.content.trim();
    
    // Try to extract JSON if response contains extra text
    const jsonStr = extractJSON(raw);
    if (!jsonStr) {
      console.warn("⚠️ No JSON found in response:", raw.substring(0, 100));
      return { program: "unknown", confidence: 0 };
    }

    const parsed = JSON.parse(jsonStr);

    // Validate and sanitize response
    if (!parsed.program || typeof parsed.program !== "string") {
      return { program: "unknown", confidence: 0 };
    }

    // Normalize program name: lowercase + snake_case + remove invalid chars
    const normalizedProgram = parsed.program
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "");

    const confidence = typeof parsed.confidence === "number" 
      ? Math.max(0, Math.min(1, parsed.confidence))  // Clamp to [0, 1]
      : 0;

    // Return unknown if confidence is too low
    if (confidence < 0.2) {
      return { program: "unknown", confidence };
    }

    return {
      program: normalizedProgram || "unknown",
      confidence
    };

  } catch (err) {
    if (retries > 0) {
      console.warn(`⚠️ Intent detection failed, retrying... (${retries} left)`);
      await new Promise(resolve => setTimeout(resolve, 500)); // Small delay before retry
      return detectProgram(code, retries - 1);
    }
    
    console.error("❌ Intent detection error:", err.message);
    return { program: "unknown", confidence: 0 };
  }
}
