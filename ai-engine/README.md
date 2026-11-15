# CodeSense AI & Analysis Engine

The `ai-engine` module encapsulates autonomous algorithmic intent detection, LLM mentorship pipelines, AST code analysis, and Big-O complexity evaluation for C programs.

## Architecture

```text
ai-engine/
├── src/
│   ├── analyzers/
│   │   ├── codeAnalyzer.js       # Static code quality, heuristic checks & scoring
│   │   └── complexityAnalyzer.js # Loop, recursion & memory analysis for Big-O detection
│   ├── intent/
│   │   ├── aiIntentDetector.js   # Groq LLM inference for intent & paradigm detection
│   │   └── intentMap.js          # Classification dictionary for standard algorithms
│   ├── feedback/
│   │   └── aiFeedbackEngine.js   # Line-level logic error diagnosis & optimal solution generator
│   ├── utils/
│   │   └── judgePrelude.c        # Low-level I/O buffer controls
│   └── index.js                  # Public API exports
├── package.json
└── README.md
```

## Features

1. **Autonomous Intent Recognition**: Identifies the algorithmic problem and design pattern (e.g., Two Pointers, Dynamic Programming, Bit Manipulation) via `openai/gpt-oss-120b` on Groq.
2. **Deterministic Complexity Profiler**: Static AST and regex heuristics calculating both time complexity ($O(1)$, $O(n)$, $O(n^2)$, etc.) and auxiliary space complexity.
3. **Actionable Logic Feedback**: Generates structured JSON responses explaining root causes of failure, suggested line-by-line diffs, and optimal code patterns.
