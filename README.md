# CodeSense 🧠⚡

> **Next-Gen AI-Powered Code Evaluation, Sandboxed Docker Execution & Intelligent Feedback Platform for C Programming.**

[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.1-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Docker](https://img.shields.io/badge/Docker-gcc%3Alatest-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Groq AI](https://img.shields.io/badge/Groq-gpt--oss--120b-F55036?logo=groq&logoColor=white)](https://groq.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

---

## 📌 Overview

Traditional online judges only output binary verdicts like `Wrong Answer`, `Time Limit Exceeded`, or `Accepted`. They never explain **why** the logic failed, what edge cases were missed, or how to write optimal code.

**CodeSense** bridges this gap. It combines **secure containerized code execution** with **AI intent detection and algorithmic mentorship**. When code is submitted:
1. It is compiled and executed in a hardened **Docker sandbox**.
2. Its problem intent and algorithmic approach are automatically recognized.
3. It runs through rigorous edge-case test suites.
4. If logic errors exist, it provides **line-specific code diff fixes** (`Change X → Y`) and an auto-formatted, syntax-highlighted **Optimal Solution**.

---

## ✨ Key Features

- **🛡️ Secure Docker Sandbox Execution**:
  - Compiles and runs C code inside an isolated `gcc:latest` container.
  - Enforces strict timeout controls (20s compile limit, 5s runtime execution limit) to prevent runaway loops, memory leaks, and malicious system calls.
- **🎯 Autonomous Intent & Approach Detection**:
  - Automatically identifies what algorithmic problem the user is solving (e.g., *Power of Two Detection*, *Kadane's Algorithm*, *Matrix Multiplication*).
  - Classifies the user's intended paradigm (e.g., *Bit Manipulation*, *Dynamic Programming*, *Two Pointers*, *Iteration*).
- **⚡ Dual Evaluation Engines**:
  - **Dataset Mode**: Evaluates against 40+ curated algorithmic problems stored in MongoDB, executing against comprehensive hidden and public test cases.
  - **AI Mode**: Seamlessly handles open-ended or custom C problems using Groq's high-speed LLM inference (`openai/gpt-oss-120b`) for automated test generation and failure diagnosis.
- **💡 Actionable Logic Error Diagnostics**:
  - Highlights exact failure reasons and edge cases (e.g., negative inputs, zero handling, integer overflow).
  - Provides concise, direct correction hints in `Change <wrong> → <correct>` format without giving away unnecessary boilerplate.
- **🏆 Multi-Pillar Scoring System (0 – 10)**:
  - **Correctness (50% weight)**: Normalized pass ratio with penalties for edge-case failures.
  - **Efficiency (30% weight)**: Compares student time complexity against theoretical Big-O optimum.
  - **Code Quality (20% weight)**: Rewards documentation, comments, and readable code structure.
- **💎 Premium Optimal Solution Viewer**:
  - Built-in C code tokenizer/formatter that beautifies single-line or minified solutions with proper 4-space indentation.
  - Native syntax highlighting for preprocessor directives, types, control flow keywords, strings, and comments.
  - macOS-styled traffic light window chrome with line numbering gutter and 1-click clipboard copy.
  - Complexity pills showing theoretical **Time: O(...)** and **Space: O(...)**.
- **📊 Interactive Complexity Analysis**:
  - Estimates Big-O runtime and auxiliary memory requirements with explanatory breakdown.

---

## 🏗️ Architecture & Workflow

```mermaid
graph TD
    A[Student Submits C Code] --> B[Frontend - Monaco Editor]
    B -->|POST /run-code| C[Express Backend]
    C --> D[Docker Runner: gcc sandbox]
    D -->|Compile / Execute| E{Compilation Status}
    E -->|Error| F[Return Compilation Error + Diagnostics]
    E -->|Success| G[AI Intent & Approach Detection]
    G --> H{Matches Dataset Problem?}
    H -->|Yes: Dataset Mode| I[Execute Testcases in Docker]
    I --> J[Score Calculation: Correctness + Efficiency + Quality]
    H -->|No: AI Mode| K[Groq LLM Logic Evaluation Engine]
    K --> L[Generate AI Feedback + Fix Hints + Optimal Code]
    J --> M[AI Feedback Engine]
    L --> N[Unified Response Payload]
    M --> N
    N --> O[AIFeedbackPanel: Diagnostics + Optimal Solution Viewer]
```

---

## 🛠️ Tech Stack

| Domain | Technologies & Libraries |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Monaco Editor, Tailwind CSS, shadcn/ui, Radix UI Primitives, Framer Motion, Lucide Icons, Sonner |
| **Backend** | Node.js (ES Modules), Express 5, Mongoose ODM, Axios, Node-Fetch, Dotenv |
| **Execution Sandbox** | Docker Engine, GCC (`gcc:latest` container), Execa |
| **AI & LLM Engine** | Groq Cloud API, `openai/gpt-oss-120b`, Groq SDK |
| **Database** | MongoDB Atlas / Local MongoDB (40+ curated problem dataset) |

---

## 📁 Project Structure

```text
codesense/
├── backend/
│   ├── config/
│   │   └── env.js                 # Environment configuration loader
│   ├── models/
│   │   └── Problem.js             # Mongoose schema for problems & testcases
│   ├── routes/
│   │   └── runCode.js             # Core execution, scoring, and routing pipeline
│   ├── seed/
│   │   ├── problems.json          # Curated dataset of 40+ DSA problems
│   │   └── seedProblems.js        # Database seeder utility
│   ├── utils/
│   │   ├── aiFeedbackEngine.js    # Groq-powered logic error & optimization engine
│   │   ├── aiIntentDetector.js    # Algorithmic intent & approach classifier
│   │   ├── codeAnalyzer.js        # Static complexity & code quality heuristics
│   │   ├── dockerRunner.js        # Sandboxed gcc compiler & executor
│   │   └── intentMap.js           # Problem key normalization & mapping
│   ├── db.js                      # MongoDB connection handler
│   ├── package.json               # Backend dependencies & scripts
│   └── server.js                  # Express API server entry point
│
├── src/                           # React + Vite Frontend
│   ├── components/
│   │   ├── ui/                    # shadcn/ui accessible components
│   │   ├── AIFeedbackPanel.tsx    # Feedback cards & Optimal Solution viewer
│   │   ├── CodeEditor.tsx         # Monaco code editor integration
│   │   ├── ComplexityPanel.tsx    # Big-O time and space complexity gauges
│   │   ├── ResultsPanel.tsx       # Real-time testcase pass/fail visualizer
│   │   └── ScoreDisplay.tsx       # Visual score breakdown (Correctness/Efficiency/Quality)
│   ├── pages/
│   │   └── Index.tsx              # Main IDE workspace and state coordinator
│   ├── lib/                       # Utilities and animation configs
│   ├── App.tsx                    # Root application component
│   └── main.tsx                   # Frontend entry point
│
├── package.json                   # Frontend dependencies & scripts
├── tailwind.config.ts             # Tailwind design tokens & themes
└── vite.config.ts                 # Vite bundler configuration (Port 8080)
```

---

## ⚙️ Prerequisites

Before running the project locally, ensure you have:

1. **Node.js** (v18.0.0 or higher) & **npm** installed.
2. **Docker Desktop** installed and running on your system.
   - Pull the GCC compiler image:
     ```bash
     docker pull gcc:latest
     ```
3. **MongoDB** instance (MongoDB Atlas cluster URI or local `mongodb://localhost:27017/codesense`).
4. **Groq API Key** (obtain free from [console.groq.com](https://console.groq.com)).

---

## 🚀 Quickstart Guide

### 1. Clone the Repository
```bash
git clone <YOUR_GIT_URL>
cd codesense/synth-code-pal
```

### 2. Configure Backend Environment
Navigate to the `backend` folder and create a `.env` file:
```bash
cd backend
```

Create `.env`:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_api_key
```

### 3. Install Dependencies & Seed Database
```bash
# Install backend packages
npm install

# Seed the MongoDB database with curated problems and testcases
npm run seed
```

### 4. Start the Backend Server
```bash
# Development mode with auto-reload:
npm run dev

# Or production start:
npm start
```
*Backend will start on `http://localhost:5000` and connect to MongoDB.*

---

### 5. Start the Frontend
In a new terminal, navigate back to the frontend directory:
```bash
cd synth-code-pal
npm install
npm run dev
```
*Frontend dev server will be accessible at `http://localhost:8080`.*

---

## 🔌 API Reference

### `POST /run-code`
Executes C code in the sandbox and returns test results, scoring, intent detection, and AI feedback.

#### Request Body
```json
{
  "source_code": "#include <stdio.h>\nint main() { ... }"
}
```

#### Response Body (Example - Logic Error)
```json
{
  "problem": "Check Power of 2",
  "intent": "check_power_of_two",
  "approach": "Bit Manipulation",
  "mode": "DATASET",
  "status": "FAILED",
  "score": 4.5,
  "breakdown": {
    "correctness": 5.0,
    "efficiency": 10.0,
    "codeQuality": 7.5
  },
  "scoreExplanation": [
    "Correctness reduced: passed 3/6 testcases"
  ],
  "testCases": [
    { "input": "0", "expected": "Not Power of 2", "actual": "Not Power of 2", "passed": true },
    { "input": "2", "expected": "Power of 2", "actual": "Not Power of 2", "passed": false }
  ],
  "feedback": [
    {
      "type": "info",
      "category": "Detected Problem",
      "message": "You were trying to solve: Check Power of 2"
    },
    {
      "type": "info",
      "category": "Approach",
      "message": "Approach detected: Bit Manipulation"
    },
    {
      "type": "error",
      "category": "Logic Error",
      "message": {
        "intro": "Hey coder! Looks like you were trying to solve Check Power of 2",
        "whyFailed": ["Wrong bitwise check for power of two"],
        "fix": ["Change (n & (n + 1)) == 0 → (n & (n - 1)) == 0"],
        "betterApproach": "Use (n & (n-1)) == 0 after confirming n > 0"
      }
    }
  ],
  "optimalSolution": {
    "code": "#include <stdio.h>\n\nint main() {\n    long long n;\n    scanf(\"%lld\", &n);\n    if (n > 0 && (n & (n - 1)) == 0) {\n        printf(\"Power of 2\");\n    } else {\n        printf(\"Not Power of 2\");\n    }\n    return 0;\n}",
    "timeComplexity": "O(1)",
    "spaceComplexity": "O(1)"
  },
  "complexity": {
    "timeComplexity": "O(1)",
    "spaceComplexity": "O(1)"
  }
}
```

---

## ❓ Troubleshooting

| Issue | Solution |
| :--- | :--- |
| **Docker execution fails or times out** | Verify Docker Desktop is active. Run `docker pull gcc:latest` in your terminal to ensure the compiler image is available locally. |
| **MongoDB connection error** | Check your `MONGO_URI` in `backend/.env`. Ensure your IP address is whitelisted in MongoDB Atlas Network Access. |
| **Groq 401 Unauthorized** | Verify that `GROQ_API_KEY` is set correctly in `backend/.env` without extra quotes or spaces. |
| **Port 5000 or 8080 already in use** | Terminate existing node processes using `Stop-Process -Id <PID> -Force` (PowerShell) or `kill -9 <PID>` (macOS/Linux). |

---

## 📄 License

This project is licensed under the [ISC License](LICENSE).
