// // backend/utils/aiEvaluator.js  ← NEW FILE
// //
// // Called only when no dataset match is found (AI evaluation mode).
// // Also handles ERROR cases: COMPILATION_ERROR, RUNTIME_ERROR, TLE.

// import fetch from "node-fetch";

// const GROQ_API_KEY = process.env.GROQ_API_KEY;
// const API_TIMEOUT  = 12000;

// function extractJSON(text) {
//   const start = text.indexOf("{");
//   const end   = text.lastIndexOf("}");
//   if (start === -1 || end === -1) return null;
//   return text.substring(start, end + 1);
// }

// async function callGroq(prompt) {
//   const controller = new AbortController();
//   const tid = setTimeout(() => controller.abort(), API_TIMEOUT);

//   const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
//     method: "POST",
//     headers: {
//       Authorization: `Bearer ${GROQ_API_KEY}`,
//       "Content-Type": "application/json"
//     },
//     body: JSON.stringify({
//       model: "llama-3.1-8b-instant",
//       messages: [{ role: "user", content: prompt }],
//       temperature: 0,
//       max_tokens: 600
//     }),
//     signal: controller.signal
//   });

//   clearTimeout(tid);

//   if (!res.ok) throw new Error(`Groq ${res.status}`);
//   const data = await res.json();
//   return data.choices[0].message.content.trim();
// }

// /* ─────────────────────────────────────────────────────────────────
//    evaluateWithAI
   
//    executionResult shape (from dockerRunner):
//      { type: "SUCCESS"|"COMPILATION_ERROR"|"RUNTIME_ERROR"|"TLE", ... }
   
//    Returns:
//      { score: 0-10, feedback: [ { type, category, message } ] }
// ──────────────────────────────────────────────────────────────────── */
// export async function evaluateWithAI(code, intent, approach, executionResult) {

//   /* ── A. Error path — score 0-3, explain the error clearly ─────── */
//   if (executionResult.type !== "SUCCESS") {
//     return buildErrorFeedback(executionResult, intent, approach);
//   }

//   /* ── B. Success path — evaluate structure + logic via AI ─────── */
//   const truncated = code.substring(0, 3000);
//   const output    = executionResult.output?.substring(0, 500) || "(no output)";

//   const prompt = `You are a C programming mentor evaluating a student's code.

// The code compiled and ran successfully.
// Detected problem intent: "${intent}"
// Detected approach: "${approach}"
// Program output (sample): "${output}"

// Evaluate the code on:
// 1. Correctness (did it likely solve the problem?)
// 2. Code quality (structure, naming, readability)
// 3. Approach efficiency

// Return ONLY valid JSON:

// {
//   "score": <integer 0-10>,
//   "summary": "<2-sentence overall assessment>",
//   "strengths": ["<point 1>", "<point 2>"],
//   "improvements": ["<point 1>", "<point 2>"],
//   "approachRating": "<optimal | acceptable | suboptimal>"
// }

// C code:
// ${truncated}`;

//   try {
//     const raw     = await callGroq(prompt);
//     const jsonStr = extractJSON(raw);
//     if (!jsonStr) throw new Error("No JSON");

//     const parsed = JSON.parse(jsonStr);

//     const score = typeof parsed.score === "number"
//       ? Math.max(0, Math.min(10, Math.round(parsed.score)))
//       : 5;

//     const feedback = [
//       {
//         type: "info",
//         category: "AI Evaluation",
//         message: parsed.summary || "Code evaluated by AI."
//       },
//       {
//         type: "success",
//         category: "Strengths",
//         message: Array.isArray(parsed.strengths) ? parsed.strengths : []
//       },
//       {
//         type: "warning",
//         category: "Improvements",
//         message: Array.isArray(parsed.improvements) ? parsed.improvements : []
//       },
//       {
//         type: "info",
//         category: "Approach",
//         message: `Approach rating: ${parsed.approachRating || "acceptable"}`
//       }
//     ];

//     return { score, feedback };

//   } catch (err) {
//     console.error("❌ aiEvaluator (success path) error:", err.message);
//     return {
//       score: 5,
//       feedback: [
//         {
//           type: "info",
//           category: "AI Evaluation",
//           message: "Code ran successfully. AI feedback is temporarily unavailable."
//         }
//       ]
//     };
//   }
// }

// /* ── Helpers ─────────────────────────────────────────────────────── */

// function buildErrorFeedback(executionResult, intent, approach) {
//   const { type, message } = executionResult;

//   const errorTitles = {
//     COMPILATION_ERROR: "Compilation Error",
//     RUNTIME_ERROR:     "Runtime Error",
//     TLE:               "Time Limit Exceeded"
//   };

//   const errorHints = {
//     COMPILATION_ERROR: [
//       "Check for missing semicolons or braces",
//       "Verify all variables are declared before use",
//       "Look for mismatched parentheses or brackets"
//     ],
//     RUNTIME_ERROR: [
//       "Check array bounds — you may be accessing out-of-range indices",
//       "Ensure pointers are initialized before use",
//       "Look for division by zero or null pointer dereference"
//     ],
//     TLE: [
//       "Your solution likely has an infinite loop",
//       "Check loop termination conditions carefully",
//       "Avoid O(n²) or higher complexity for large inputs"
//     ]
//   };

//   // Score: 0 for compile errors, 1-2 for runtime/TLE (code at least exists)
//   const score = type === "COMPILATION_ERROR" ? 0
//               : type === "TLE"               ? 1
//               :                                2;

//   const feedback = [
//     {
//       type: "info",
//       category: "Detected Intent",
//       message: intent !== "unknown" ? `Trying to solve: ${intent}` : "Problem could not be detected."
//     },
//     {
//       type: "error",
//       category: errorTitles[type] || "Error",
//       message: {
//         intro:    `Your code encountered a ${errorTitles[type] || type}.`,
//         detail:   message || "No further detail available.",
//         fixHints: errorHints[type] || []
//       }
//     }
//   ];

//   return { score, feedback };
// }
