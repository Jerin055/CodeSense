import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Play, Code2, Trophy, Loader2, X, Copy, Check, Zap, Clock, HardDrive } from "lucide-react";
import { CodeEditor } from "@/components/CodeEditor";
import { ResultsPanel } from "@/components/ResultsPanel";
import { AIFeedbackPanel } from "@/components/AIFeedbackPanel";
import { ComplexityPanel } from "@/components/ComplexityPanel";
import { ScoreDisplay } from "@/components/ScoreDisplay";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";

const DEFAULT_CODE = `#include <stdio.h>

int main() {
    int n;
    int fact = 1;

    scanf("%d", &n);

    for (int i = 1; i <= n; i++) {
        fact *= i;
    }

    printf("%lld\\n", fact);
    return 0;
}
`;

const Index = () => {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [activeTab, setActiveTab] = useState("editor");
  const [isRunning, setIsRunning] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [testResults, setTestResults] = useState<any[]>([]);
  const [aiFeedback, setAiFeedback] = useState<any[]>([]);
  const [complexityData, setComplexityData] = useState<any>(null);

  const [score, setScore] = useState(0);
  const [scoreBreakdown, setScoreBreakdown] = useState<any>(null);

  const [canShowOptimal, setCanShowOptimal] = useState(false);
  const [optimalSolution, setOptimalSolution] = useState<any>(null);
  const [showOptimal, setShowOptimal] = useState(false);
  
  // Optimal solution modal state
  const [optimalCopied, setOptimalCopied] = useState(false);

  const handleRunCode = async () => {
    if (!code.trim()) {
      toast.error("Please write some code first");
      return;
    }

    /* RESET STATE */
    setIsEditing(false);
    setTestResults([]);
    setAiFeedback([]);
    setComplexityData(null);
    setScore(0);
    setScoreBreakdown(null);
    setCanShowOptimal(false);
    setOptimalSolution(null);
    setShowOptimal(false);

    setIsRunning(true);
    setIsAnalyzing(true);

    try {
      const res = await fetch("/run-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source_code: code })
      });

      const data = await res.json();
      setActiveTab("results");

      /* AI ONLY */
      if (data.status === "AI_ONLY") {
        setAiFeedback(data.feedback || []);
        setActiveTab("feedback");
        toast.info("Problem not found — showing AI feedback only");
        return;
      }

      /* TEST RESULTS */
      if (Array.isArray(data.testcases)) {
        setTestResults(
          data.testcases.map((tc: any, i: number) => ({
            id: i + 1,
            input: tc.input,
            expected: tc.expected,
            actual: tc.actual,
            passed: tc.passed,
            error: tc.error
          }))
        );

        if (data.testcases.some((tc: any) => !tc.passed)) {
          toast.error("Testcases failed — check AI Feedback");
        } else {
          toast.success(`Accepted — ${data.problemName}`);
        }
      }

      /* SCORE */
      setScore(data.score ?? 0);
      setScoreBreakdown(data.breakdown ?? null);

      /* AI FEEDBACK */
      setAiFeedback(data.feedback || []);

      /* AUTO SWITCH TO AI IF ERROR */
      if (
        data.status === "logic_error" ||
        data.status === "compile_error"
      ) {
        setActiveTab("feedback");
      }

      /* OPTIMAL */
      setCanShowOptimal(Boolean(data.optimalSolution?.code));
      setOptimalSolution(data.optimalSolution || null);

      /* COMPLEXITY */
      setComplexityData(data.complexity ?? null);

    } catch (err) {
      console.error(err);
      toast.error("Server error while running code");
    } finally {
      setIsRunning(false);
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">

      {/* HEADER */}
      <header className="border-b sticky top-0 z-10 bg-card/40 backdrop-blur-xl">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Code2 />
            <h1 className="text-2xl font-semibold tracking-tight">
              CodeSense
            </h1>
          </div>

          <Button onClick={handleRunCode} disabled={isRunning}>
            {isRunning ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Run & Analyze
              </>
            )}
          </Button>
        </div>
      </header>

      {/* MAIN */}
      <div className="container mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* LEFT */}
        <div className="lg:col-span-2">
          <Tabs value={activeTab} onValueChange={setActiveTab}>

            {/* TABS */}
            <TabsList className="grid grid-cols-4 mb-4 bg-muted/30 p-1 rounded-xl">
              {[
                { key: "editor", label: "Editor" },
                { key: "results", label: "Results" },
                { key: "feedback", label: "AI Feedback" },
                { key: "complexity", label: "Complexity" }
              ].map(tab => (
                <TabsTrigger
                  key={tab.key}
                  value={tab.key}
                  className={`
                    rounded-lg text-[15px] tracking-wider transition-all
                    data-[state=active]:bg-background
                    data-[state=active]:shadow
                    data-[state=active]:font-semibold
                    data-[state=active]:text-primary
                    ${tab.key === "editor" && isEditing
                      ? "ring-2 ring-primary/50"
                      : ""}
                  `}
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {/* EDITOR */}
            <TabsContent value="editor" className="h-[600px]">
              <CodeEditor
                value={code}
                onChange={(v) => {
                  setCode(v);
                  setIsEditing(true);
                  setActiveTab("editor");
                }}
              />
            </TabsContent>

            {/* RESULTS */}
            <TabsContent value="results">
              <ResultsPanel
                testCases={testResults}
                isRunning={isRunning}
                onGoToAI={() => setActiveTab("feedback")}
              />
            </TabsContent>

            {/* AI FEEDBACK */}
            <TabsContent value="feedback">
              <AIFeedbackPanel
                feedback={aiFeedback}
                isAnalyzing={isAnalyzing}
              />

              {canShowOptimal && optimalSolution && (
                <div className="mt-6">
                  <Button
                    variant="secondary"
                    onClick={() => setShowOptimal(true)}
                    className="w-full bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-500/30 hover:from-blue-500/20 hover:to-purple-500/20"
                  >
                    <Zap className="w-4 h-4 mr-2 text-blue-400" />
                    View Optimal Solution
                  </Button>
                </div>
              )}
            </TabsContent>

            {/* COMPLEXITY */}
            <TabsContent value="complexity">
              <ComplexityPanel
                data={complexityData}
                isAnalyzing={isAnalyzing}
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* RIGHT */}
        <div>
          {score > 0 ? (
            <ScoreDisplay score={score} breakdown={scoreBreakdown} />
          ) : (
            <div className="p-6 border border-dashed rounded-lg text-center text-muted-foreground">
              <Trophy className="mx-auto mb-2" />
              Run code to see score
            </div>
          )}
        </div>
      </div>

      {/* OPTIMAL SOLUTION MODAL */}
      <Dialog open={showOptimal} onOpenChange={setShowOptimal}>
        <DialogContent className="max-w-4xl w-[90vw] max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-400" />
              <span>Optimal Solution</span>
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 overflow-hidden flex flex-col space-y-4">
            {/* Complexity Badges */}
            {(optimalSolution?.timeComplexity || optimalSolution?.spaceComplexity) && (
              <div className="flex flex-wrap gap-2">
                {optimalSolution?.timeComplexity && (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20">
                    <Clock className="w-3.5 h-3.5 text-blue-400" />
                    <span className="text-xs font-medium text-blue-300">
                      Time: {optimalSolution.timeComplexity}
                    </span>
                  </div>
                )}
                {optimalSolution?.spaceComplexity && (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20">
                    <HardDrive className="w-3.5 h-3.5 text-purple-400" />
                    <span className="text-xs font-medium text-purple-300">
                      Space: {optimalSolution.spaceComplexity}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Code Block */}
            <div className="flex-1 overflow-hidden rounded-lg border border-blue-500/20 bg-editor dark:bg-[#1e1e1e]">
              <div className="flex items-center justify-between px-4 py-2 bg-muted/50 border-b border-blue-500/10">
                <span className="text-sm text-muted-foreground font-mono">optimal_solution.c</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={async () => {
                    if (optimalSolution?.code) {
                      await navigator.clipboard.writeText(optimalSolution.code);
                      setOptimalCopied(true);
                      setTimeout(() => setOptimalCopied(false), 2000);
                    }
                  }}
                  className="h-8 px-3 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
                >
                  {optimalCopied ? (
                    <>
                      <Check className="w-4 h-4 mr-1" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-1" />
                      Copy Code
                    </>
                  )}
                </Button>
              </div>
              <pre className="p-4 overflow-auto h-[400px] text-sm font-mono">
                {optimalSolution?.code}
              </pre>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Index;
