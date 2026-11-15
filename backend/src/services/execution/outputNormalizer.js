export function normalizeOutput(output, expected) {
  if (!output) return "";

  const text = output.toString().trim();
  const expectedTrimmed = expected.trim();

  // 1️⃣ Array handling - most specific case
  if (expectedTrimmed.includes("[") && expectedTrimmed.includes("]")) {
    const arrayMatches = text.match(/\[[^\]]*\]/g);
    if (arrayMatches?.length) {
      return arrayMatches[arrayMatches.length - 1].replace(/\s+/g, "");
    }
  }

  // 2️⃣ YES / NO handling - exact string matching
  if (expectedTrimmed === "YES" || expectedTrimmed === "NO") {
    const words = text.match(/\b(YES|NO)\b/gi);
    if (words?.length) {
      return words[words.length - 1].toUpperCase();
    }
  }

  // 3️⃣ Numeric output handling (integers and floats)
  const isNumeric = /^-?\d+(\.\d+)?$/.test(expectedTrimmed);
  if (isNumeric) {
    // Try to match floating point first
    if (expectedTrimmed.includes(".")) {
      const floatMatches = text.match(/-?\d+\.\d+/g);
      if (floatMatches?.length) {
        return floatMatches[floatMatches.length - 1];
      }
    }
    // Fall back to integers
    const intMatches = text.match(/-?\d+/g);
    if (intMatches?.length) {
      return intMatches[intMatches.length - 1];
    }
  }

  // 4️⃣ Plain text - return as is
  return text;
}