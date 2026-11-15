// scripts/test_api.js
// Quick health check script to test the /run-code endpoint

async function testRunCode() {
  const url = process.env.API_URL || "http://localhost:5000/run-code";
  console.log(`Connecting to CodeSense API at ${url}...`);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source_code: `#include <stdio.h>\nint main() {\n    printf("42\\n");\n    return 0;\n}`
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    console.log("Status:", data.status);
    console.log("Problem:", data.problem);
    console.log("Approach:", data.approach);
    console.log("Score:", data.score);
    console.log("Full response:\n", JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("API test error:", err.message);
  }
}

testRunCode();
