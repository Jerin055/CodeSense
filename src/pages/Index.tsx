import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

import {
  Play,
  Code2,
  Loader2,
  Zap,
  Clock,
  HardDrive,
  Terminal,
  BarChart3,
  MessageSquare,
  CheckCircle2,
  Copy,
  Check
} from 'lucide-react';

import { CodeEditor } from '@/components/CodeEditor';
import { ResultsPanel } from '@/components/ResultsPanel';
import { AIFeedbackPanel } from '@/components/AIFeedbackPanel';
import { ComplexityPanel } from '@/components/ComplexityPanel';
import { ScoreDisplay } from '@/components/ScoreDisplay';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { staggerContainer, staggerItem } from '@/lib/animations.ts';

const DEFAULT_CODE = `#include <stdio.h>

int main() {
    int n;
    
    scanf("%d", &n);
    
    if (n > 0 && (n & (n - 1)) == 0)
        printf("Power of 2");
    else
        printf("Not Power of 2");
    
    return 0;
}`;

const Index = () => {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [activeTab, setActiveTab] = useState('editor');
  const [isRunning, setIsRunning] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState<any>(null);

  const [testResults, setTestResults] = useState<any[]>([]);
  const [aiFeedback, setAiFeedback] = useState<any[]>([]);
  const [complexityData, setComplexityData] = useState<any>(null);
  const [score, setScore] = useState(0);
  const [scoreBreakdown, setScoreBreakdown] = useState<any>(null);

  const [showOptimal, setShowOptimal] = useState(false);
  const [optimalSolution, setOptimalSolution] = useState<any>(null);
  const [optimalCopied, setOptimalCopied] = useState(false);
const [mode, setMode] = useState<"AI" | "DATASET">("AI");

  const [error, setError] = useState<any>(null);
  const [scoreExplanation, setScoreExplanation] = useState<string[]>([]);
  // typing indicator
  const handleCodeChange = useCallback((value: string) => {
    setCode(value);
    setIsTyping(true);

    if (typingTimeout) clearTimeout(typingTimeout);

    const timeout = setTimeout(() => {
      setIsTyping(false);
    }, 1000);

    setTypingTimeout(timeout);
  }, [typingTimeout]);

  // ✅ REAL BACKEND CONNECTION
  const handleRunCode = async () => {
    if (!code.trim()) {
      toast.error('Please write some code first');
      return;
    }

    setTestResults([]);
  setAiFeedback([]);
  setComplexityData(null);
  setScore(0);
  setScoreBreakdown(null);
  setOptimalSolution(null);
  setError(null);
  setScoreExplanation([]);
  setShowOptimal(false);

  setIsRunning(true);
  setIsAnalyzing(true);

    // setActiveTab('results');

    try {
      const response = await fetch("http://localhost:5000/run-code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          source_code: code
        })
      });

      const data = await response.json();
      setMode(data.mode || "AI");
      console.log("Backend Response:", data);
      // setActiveTab('results');

      // 🔥 HANDLE COMPILATION ERROR
      if (data.status === "COMPILATION_ERROR") {
        setError(data.error);
        setTestResults([]); // clear testcases

        setAiFeedback(data.feedback || []);
        setComplexityData(data.complexity || null);
        setScore(0);
        setScoreBreakdown(null);

       setTimeout(() => {
  setIsRunning(false);
  setIsAnalyzing(false);

  setActiveTab('results'); // ✅ inside
}, 100);

        toast.error("Compilation Error");
        return;
      }

  // ✅ NORMAL FLOW
setError(null);
setTestResults(data.testCases || []);
setAiFeedback(data.feedback || []);
setComplexityData(data.complexity || null);
setScore(data.score || 0);
setScoreBreakdown(data.breakdown || null);
setScoreExplanation(data.scoreExplanation || []);
setOptimalSolution(data.optimalSolution || null);

// 🔥 STOP LOADING FIRST
setTimeout(() => {
  setIsRunning(false);
  setIsAnalyzing(false);

  // 🔥 THEN SWITCH TAB (IMPORTANT)
  setActiveTab('results');

}, 100);

      toast.success("Execution completed!");

    } catch (error) {
      console.error(error);
      toast.error("Failed to connect backend");

      setIsRunning(false);
      setIsAnalyzing(false);
    }
  };

  const tabs = [
    { key: 'editor', label: 'Editor', icon: Code2 },
    { key: 'results', label: 'Results', icon: Terminal },
    { key: 'feedback', label: 'AI Feedback', icon: MessageSquare },
    { key: 'complexity', label: 'Complexity', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-black">

      {/* HEADER */}
      <motion.header className="border-b sticky top-0 z-50 glass-card">
        <div className="container mx-auto px-6 py-4 flex justify-between">

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
              <Code2 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">
                <span className="text-blue-400">Code</span>
                <span className="text-violet-400">Sense</span>
              </h1>
            </div>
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
      </motion.header>

      {/* MAIN */}
      <main className="container mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">

        <div className="lg:col-span-2">
          <Tabs value={activeTab} onValueChange={setActiveTab}>

            <TabsList className="grid grid-cols-4 mb-4">
              {tabs.map(tab => (
                <TabsTrigger key={tab.key} value={tab.key}>
                  <tab.icon className="w-4 h-4 mr-1" />
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="editor">
              <CodeEditor value={code} onChange={handleCodeChange} isTyping={isTyping} />
            </TabsContent>

            <TabsContent value="results" >
              <ResultsPanel
                testCases={testResults}
                isRunning={isRunning}
                error={error}
                onGoToAI={() => setActiveTab("feedback")}
              />
            </TabsContent>
            <TabsContent value="feedback">
              <AIFeedbackPanel
                feedback={aiFeedback}
                isAnalyzing={isAnalyzing}
                optimalSolution={optimalSolution}
                mode={mode}
              />
            </TabsContent>

            <TabsContent value="complexity">
              <ComplexityPanel data={complexityData} isAnalyzing={isAnalyzing} />
            </TabsContent>

          </Tabs>
        </div>

        <div>
<ScoreDisplay 
  score={score} 
  breakdown={scoreBreakdown} 
  scoreExplanation={scoreExplanation}
/>        </div>

      </main>
    </div>
  );
};

export default Index;