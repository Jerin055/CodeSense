// frontend/src/services/api.ts

export interface RunCodeRequest {
  source_code: string;
}

export interface RunCodeResponse {
  problem: string;
  intent: string;
  approach: string;
  problemName: string;
  mode?: "AI" | "DATASET";
  status: "ACCEPTED" | "FAILED" | "COMPILATION_ERROR" | "AI_EVALUATED";
  score: number;
  testCases?: any[];
  findings?: any[];
  feedback?: any[];
  sections?: any[];
  optimalSolution?: {
    code: string;
    timeComplexity: string;
    spaceComplexity: string;
  } | null;
  complexity?: {
    timeComplexity: string;
    spaceComplexity: string;
    optimalTimeComplexity?: string;
    optimalSpaceComplexity?: string;
    metrics?: any[];
    patterns?: any[];
  };
  breakdown?: {
    correctness: number;
    efficiency: number;
    codeQuality: number;
  };
  scoreExplanation?: string[];
  error?: {
    type: string;
    message: string;
    details?: string;
  };
}

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function runCode(source_code: string): Promise<RunCodeResponse> {
  const response = await fetch(`${API_BASE_URL}/run-code`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      source_code
    })
  });

  if (!response.ok) {
    throw new Error(`Execution request failed with HTTP ${response.status}`);
  }

  return response.json();
}
