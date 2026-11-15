# CodeSense 🧠⚡

> **A Hybrid Framework for Automated Code Evaluation and AI-Assisted Programming Feedback.**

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

## 📂 Project Architecture & Directory Structure

```text
codesense/
│
├── frontend/                       # React 18 + TypeScript + Vite + Tailwind CSS
│   ├── public/                     # Static assets (favicons, icons, robots.txt)
│   ├── src/
│   │   ├── assets/                 # Brand assets & images
│   │   ├── components/             # Reusable UI & feature components
│   │   │   ├── editor/             # CodeEditor component
│   │   │   ├── panels/             # ResultsPanel, AIFeedbackPanel, ComplexityPanel
│   │   │   ├── common/             # ScoreDisplay, Skeleton loader
│   │   │   └── ui/                 # Shadcn UI primitives (accordion, dialog, tabs...)
│   │   ├── pages/                  # Route views (Index, LandingPage, NotFound)
│   │   ├── hooks/                  # Custom React hooks (use-mobile, use-toast)
│   │   ├── services/               # API service layer (api.ts for backend communication)
│   │   ├── lib/                    # Helper libraries (animations, formatter, utils)
│   │   ├── styles/                 # Global styles (App.css, index.css)
│   │   ├── App.tsx                 # Root application component
│   │   └── main.tsx                # Application entrypoint
│   ├── index.html
│   ├── vite.config.ts              # Vite configuration with proxy and path aliases
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   └── package.json
│
├── backend/                        # Express.js REST API & Execution Engine
│   ├── src/
│   │   ├── api/
│   │   │   ├── routes/             # Express API routes (runCode.routes.js)
│   │   │   ├── controllers/        # Route controllers (runCode.controller.js)
│   │   │   └── middlewares/        # Custom Express middlewares
│   │   ├── services/
│   │   │   ├── ai/                 # AI service integration layer
│   │   │   └── execution/          # Docker sandbox, testcase & output runners
│   │   ├── models/                 # Mongoose schemas (Problem.js)
│   │   ├── config/                 # Environment and MongoDB configuration
│   │   └── server.js               # Express application entrypoint
│   ├── Dockerfile                  # GCC sandbox container definition
│   ├── .env                        # Local environment variables (GROQ_API_KEY, MONGO_URI)
│   └── package.json
│
├── ai-engine/                      # Standalone AI, AST Analysis & Complexity Profiler
│   ├── src/
│   │   ├── analyzers/              # Static code quality & Big-O complexity analyzers
│   │   ├── intent/                 # Groq LLM intent & paradigm detection, intent map
│   │   ├── feedback/               # Line-level error diagnostics & optimal solutions
│   │   ├── utils/                  # I/O buffer controls (judgePrelude.c)
│   │   └── index.js                # Public API entrypoint
│   ├── package.json
│   └── README.md
│
├── database/                       # Database Schemas, Seeds & Migrations
│   ├── seeds/
│   │   ├── problems.json           # 100 curated problems across 12 domains with testcases
│   │   └── seedProblems.js         # Idempotent MongoDB bulk upsert script
│   ├── schemas/
│   │   └── problem.schema.json     # JSON schema specification with category validation
│   ├── migrations/                 # Migration scripts
│   └── README.md
│
├── docs/                           # Technical Documentation & Guides
│   ├── architecture.md             # System architecture & data flow diagrams
│   ├── api_reference.md            # REST API endpoint specifications
│   └── archive/                    # Archived legacy notes
│
├── scripts/                        # Automation & Diagnostic Scripts
│   ├── run_sample.js               # Offline static analysis & complexity verification
│   ├── test_api.js                 # API health & execution test script
│   ├── verify_mongodb.js           # MongoDB dataset audit & integrity check
│   ├── run_detection_eval.js       # Live AI intent detection benchmark runner (100 problems)
│   ├── detection_results.json      # Evaluation results across all 100 benchmark problems
│   ├── expand_problems.js          # Dataset generator script
│   └── build_intent_map.js         # Intent taxonomy synchronizer
│
├── .gitignore                      # Clean global ignore file
├── package.json                    # Root workspace package with convenience scripts
└── README.md                       # Main documentation
```

---

## 🛠️ Prerequisites

- **Node.js**: `v18.0.0` or higher (recommended: `v20+` or `v22+`)
- **Docker**: Docker Desktop running locally (needed for sandboxed C execution via `gcc:latest`)
- **MongoDB**: MongoDB Atlas connection string or local MongoDB instance
- **Groq API Key**: Free API key from [Groq Console](https://console.groq.com)

---

## ⚙️ Environment Configuration

Create or verify the `.env` file inside the `backend/` directory:

```env
# backend/.env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/codesense?retryWrites=true&w=majority
GROQ_API_KEY=gsk_your_groq_api_key_here
```

*(Optional) Create `frontend/.env` if customizing the API URL:*
```env
# frontend/.env
VITE_API_URL=http://localhost:5000
```

---

## 🚀 Quick Start Guide

You can run commands either from the repository root using convenience scripts or from each tier's directory.

### 1. Pull the GCC Docker Sandbox Image
Ensure Docker Desktop is running, then pull the execution image:
```bash
docker pull gcc:latest
```

### 2. Seed the MongoDB Database
Populate MongoDB with the 100 curated problem sets across 12 domains (idempotent bulk upsert):
```bash
# From repository root
npm run db:seed

# Or from backend directory
cd backend
npm run seed
```

### 3. Start the Backend API
```bash
# From repository root
npm run dev:backend

# Or from backend directory
cd backend
npm run dev
```
The backend starts on `http://localhost:5000`.

### 4. Start the Frontend Application
In a separate terminal:
```bash
# From repository root
npm run dev:frontend

# Or from frontend directory
cd frontend
npm run dev
```
Open your browser at `http://localhost:8080`.

---

## 🧪 Testing & Verification

1. **Verify Static Code Analysis & Complexity Engine**:
   ```bash
   npm run test:sample
   ```
2. **Verify API Endpoint**:
   ```bash
   npm run test:api
   ```
3. **Verify Frontend Build**:
   ```bash
   npm run build:frontend
   ```
4. **Audit MongoDB Dataset Integrity (100 Problems)**:
   ```bash
   node scripts/verify_mongodb.js
   ```
5. **Run Live AI Intent Detection Benchmark**:
   ```bash
   node scripts/run_detection_eval.js
   ```

---

## 📚 Problem Dataset & Benchmark (100 Problems)

CodeSense includes exactly 100 benchmark C programming problems across 12 domains:

| Domain | Target Count | Actual Count |
|---|---:|---:|
| Basic Math and Conditionals | 12 | 12 |
| Number Theory | 10 | 10 |
| Loops and Iteration | 8 | 8 |
| Arrays and Sorting | 12 | 12 |
| Strings and Text Processing | 12 | 12 |
| Pointers and Structures | 8 | 8 |
| Recursion and Functions | 8 | 8 |
| Data Structures | 10 | 10 |
| Matrix Operations | 5 | 5 |
| File Handling | 5 | 5 |
| Bit Manipulation | 5 | 5 |
| Miscellaneous Algorithms | 5 | 5 |
| **Total** | **100** | **100** |

Each problem document contains testcases with input/expected output, time/space complexity metadata, domain category, unique intent labels, and an optimal reference solution in C.

---

## 📊 Dual Evaluation Modes

| Mode | Trigger Condition | Execution Pipeline |
|---|---|---|
| **Dataset Mode** | High-confidence match ($\ge 85\%$) to a curated MongoDB problem | Executes through comprehensive hidden & public test suites inside the Docker GCC sandbox. Produces weighted 0–10 score and line diffs. |
| **AI Mode** | Custom, open-ended, or unmatched problem | Docker sandbox compilation check, followed by Groq LLM (`openai/gpt-oss-120b`) inference for intent extraction, test generation, and failure diagnosis. |

---

## 📄 License
ISC License © Jerin & Contributors
