# CodeSense – API Reference

## Base URL
- Local: `http://localhost:5000`
- Frontend Proxy: `http://localhost:8080/run-code`

---

## Endpoints

### 1. Health Check
`GET /health`

**Response:**
```json
{
  "status": "healthy",
  "service": "codesense-backend",
  "timestamp": "2026-11-15T18:00:00.000Z"
}
```

---

### 2. Code Evaluation & AI Mentorship
`POST /run-code`

**Headers:**
- `Content-Type: application/json`

**Request Body:**
```json
{
  "source_code": "#include <stdio.h>\n\nint main() {\n    int n;\n    scanf(\"%d\", &n);\n    if (n > 0 && (n & (n - 1)) == 0)\n        printf(\"Power of 2\");\n    else\n        printf(\"Not Power of 2\");\n    return 0;\n}"
}
```

**Response – Accepted (Dataset Match):**
```json
{
  "problem": "Power of Two",
  "intent": "power_of_two",
  "approach": "Bit Manipulation",
  "mode": "DATASET",
  "status": "ACCEPTED",
  "problemName": "Power of Two",
  "score": 9.2,
  "breakdown": {
    "correctness": 10.0,
    "efficiency": 9.5,
    "codeQuality": 8.0
  },
  "scoreExplanation": [],
  "testCases": [
    {
      "id": 1,
      "input": "16",
      "expected": "Power of 2",
      "actual": "Power of 2",
      "passed": true
    }
  ],
  "feedback": [
    {
      "type": "info",
      "category": "Detected Problem",
      "message": "Power of Two"
    },
    {
      "type": "info",
      "category": "Approach",
      "message": "Approach detected: Bit Manipulation"
    }
  ],
  "optimalSolution": {
    "code": "...",
    "timeComplexity": "O(1)",
    "spaceComplexity": "O(1)"
  },
  "complexity": {
    "timeComplexity": "O(1)",
    "spaceComplexity": "O(1)",
    "optimalTimeComplexity": "O(1)",
    "optimalSpaceComplexity": "O(1)"
  }
}
```

**Response – Compilation Error:**
```json
{
  "status": "COMPILATION_ERROR",
  "problem": "Code Analysis",
  "intent": "Code Analysis",
  "approach": "Standard Implementation",
  "problemName": "Code Analysis",
  "score": 0,
  "testCases": [],
  "error": {
    "type": "Compilation Error",
    "message": "Your program failed to compile.",
    "details": "temp.c:4:5: error: expected ';' before 'return'"
  },
  "feedback": [
    {
      "type": "error",
      "category": "Compilation Error",
      "message": "temp.c:4:5: error: expected ';' before 'return'"
    }
  ]
}
```
