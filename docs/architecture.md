# CodeSense – System Architecture

CodeSense is an enterprise-grade automated C code evaluation, diagnostics, and AI mentorship platform. It replaces opaque binary verdicts with deterministic static analysis, hardened Docker sandbox execution, algorithmic intent detection, and line-specific logic fixes.

```mermaid
flowchart TD
    subgraph Client ["Client Layer (React 18 + Vite)"]
        UI["CodeSense UI (Monaco Editor, Visual Panels)"]
        APIService["Frontend API Service (frontend/src/services/api.ts)"]
    end

    subgraph Server ["Backend API (Express.js)"]
        ExpressRouter["API Router (/run-code)"]
        Controller["RunCode Controller (backend/src/api/controllers)"]
    end

    subgraph AIEngine ["AI & Algorithmic Engine (ai-engine/)"]
        IntentDetector["AI Intent Detector (Groq LLM)"]
        FeedbackEngine["AI Feedback Engine (Groq LLM)"]
        CodeAnalyzer["Static Code Quality Analyzer"]
        ComplexityAnalyzer["Deterministic Complexity Profiler"]
    end

    subgraph Sandbox ["Execution Sandbox"]
        DockerRunner["Docker GCC Sandbox (isolated gcc:latest container)"]
        TestcaseRunner["Testcase Runner + Normalizer"]
    end

    subgraph DataStore ["Database Layer"]
        MongoDB[(MongoDB Atlas)]
        ProblemsCollection["Problems Collection (40+ Curated Problems)"]
    end

    UI --> APIService
    APIService -->|HTTP POST /run-code| ExpressRouter
    ExpressRouter --> Controller

    Controller -->|1. Parse & Intent Detection| IntentDetector
    Controller -->|2. Static AST / Regex Analysis| CodeAnalyzer
    Controller --> ComplexityAnalyzer

    Controller -->|3. Compile & Execute Code| DockerRunner
    DockerRunner -->|4. Testcase Evaluation| TestcaseRunner

    Controller -->|5. Dataset Lookup| MongoDB
    MongoDB --> ProblemsCollection

    Controller -->|6. If Failed or Custom Code| FeedbackEngine
    FeedbackEngine -->|Line Fixes & Optimal Solution| Controller
    Controller -->|Structured JSON Diagnostics| APIService
    APIService --> UI
```

---

## Component Separation

### 1. Frontend (`frontend/`)
- **Technology**: React 18, TypeScript 5.8, Vite 5.4, Tailwind CSS, Lucide icons, Framer Motion, Monaco Editor.
- **Role**: Provides the interactive IDE experience, live score dials, test case progression, Big-O complexity radar, and AI line diff fixes.
- **Port**: `8080` (configured with proxy to `5000`).

### 2. Backend (`backend/`)
- **Technology**: Node.js (ESM), Express 5.1, Mongoose 8.2, Docker CLI integration.
- **Role**: Coordinates code execution lifecycle: writing sandboxed temp files, calling Docker daemon, executing against test suites, computing weighted scoring, and routing to AI evaluation.
- **Port**: `5000`.

### 3. AI & Analysis Engine (`ai-engine/`)
- **Technology**: Node.js, Groq SDK (`openai/gpt-oss-120b`), AST parsers, Regex heuristic engines.
- **Role**:
  - `aiIntentDetector.js`: Infers algorithmic problem intent and paradigm.
  - `aiFeedbackEngine.js`: Pinpoints root-cause logic bugs and outputs optimal C reference code.
  - `codeAnalyzer.js` & `complexityAnalyzer.js`: Evaluates Big-O time and space complexity without executing unconstrained code.

### 4. Database (`database/`)
- **Technology**: MongoDB Atlas, Mongoose schemas.
- **Role**: Stores problem statements, edge-case test suites, and optimal solutions.
- **Seeding**: Pre-loaded with 40+ LeetCode-style algorithmic challenges across basic math, arrays, recursion, strings, and matrices.
