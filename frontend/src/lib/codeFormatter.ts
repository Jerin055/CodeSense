/**
 * Formats C code for better readability by adding proper indentation and newlines
 */

/**
 * Main function to format C code
 */
export function formatCodeSimple(code: string): string {
  if (!code) return "";

  // Handle escaped newlines (literal \n in the string)
  let formatted = code.replace(/\\n/g, "\n").replace(/\\r/g, "\r").replace(/\\t/g, "\t");

  // If no newlines, treat as single line and add newlines before key patterns
  if (!formatted.includes("\n")) {
    formatted = formatSingleLineCode(formatted);
  }

  // Split into lines and process
  const rawLines = formatted.split("\n");
  const processed: string[] = [];

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i].trim();
    if (!line) continue;

    // Check if line starts with function definition
    if (i > 0 && isFunctionStart(line)) {
      processed.push(""); // blank line before function
    }

    processed.push(breakLine(line));
  }

  // Add indentation
  return indent(processed.join("\n"));
}

/**
 * Format code that arrives as a single line (no newlines)
 */
function formatSingleLineCode(code: string): string {
  let result = code;
  
  // Add newline BEFORE function definitions
  result = result.replace(/\b(int|void|char|float|double|long|short|unsigned|signed)\s+(\w+)\(/g, "\n$1 $2(");
  
  // Add newline after #include
  result = result.replace(/#include\s+[<"][^>"]+[>"]/g, "$&\n");
  
  // Add newline before {
  result = result.replace(/\)\s*\{/g, ") {\n");
  result = result.replace(/\{/g, " {\n");
  
  // Add newline after }
  result = result.replace(/\}/g, "\n}");
  
  // Add newline after ;
  result = result.replace(/;/g, ";\n");
  
  // Add newline before else
  result = result.replace(/\belse\s*\{/g, "\nelse {");
  
  return result;
}

function isFunctionStart(line: string): boolean {
  return /\b(int|void|char|float|double|long|short|unsigned|signed)\s+\w+\s*\(\s*$/.test(line) ||
         /\b(int|void|char|float|double|long|short|unsigned|signed)\s+\w+\s*\(/.test(line);
}

function breakLine(line: string): string {
  let r = line;
  r = r.replace(/\)\s*\{/g, ") {\n");
  r = r.replace(/\{/g, " {\n");
  r = r.replace(/\}/g, "\n}");
  r = r.replace(/;/g, ";\n");
  r = r.replace(/\belse\s*\{/g, "\nelse {");
  return r;
}

function indent(code: string): string {
  const lines = code.split("\n");
  const result: string[] = [];
  let indentLevel = 0;

  for (let line of lines) {
    const trimmed = line.trim();
    if (!trimmed) { result.push(""); continue; }

    if (trimmed.startsWith("}")) indentLevel = Math.max(0, indentLevel - 1);
    result.push("  ".repeat(indentLevel) + trimmed);
    if (trimmed.endsWith("{") && !trimmed.includes("}")) indentLevel++;
  }

  return result.join("\n");
}

export function formatCode(code: string): string {
  return formatCodeSimple(code);
}

