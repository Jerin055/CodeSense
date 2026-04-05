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

// Mock data for demonstration
const MOCK_TEST_CASES = [
  { id: 1, input: '8', expected: 'Power of 2', actual: 'Power of 2', passed: true, time: 12 },
  { id: 2, input: '15', expected: 'Not Power of 2', actual: 'Not Power of 2', passed: true, time: 10 },
  { id: 3, input: '1', expected: 'Power of 2', actual: 'Power of 2', passed: true, time: 11 },
  { id: 4, input: '0', expected: 'Not Power of 2', actual: 'Not Power of 2', passed: true, time: 9 },
];

const MOCK_FEEDBACK = [
  {
    type: 'success' as const,
    category: 'Algorithm',
    message: {
      intro: 'Great job using bit manipulation!',
      approach: 'You used the clever trick (n & (n-1)) == 0 to check if a number is a power of 2.',
      betterApproach: 'This is already the optimal approach with O(1) time complexity.',
    }
  },
  {
    type: 'info' as const,
    category: 'Optimization',
    message: {
      intro: 'Your solution is already optimal!',
      issue: 'The current implementation uses bitwise AND operation.',
      improvement: 'This is the most efficient way to check for power of 2.',
      complexity: 'Time: O(1), Space: O(1) - Cannot be improved further.',
    }
  }
];

const MOCK_COMPLEXITY = {
  timeComplexity: 'O(1)',
  spaceComplexity: 'O(1)',
  optimalTimeComplexity: 'O(1)',
  optimalSpaceComplexity: 'O(1)',
  executionTime: 10.5,
  memoryUsage: 256,
  efficiencyScore: 95,
  metrics: [
    { name: 'Time Eff.', value: 95 },
    { name: 'Space Eff.', value: 98 },
    { name: 'Readability', value: 85 },
    { name: 'Best Practice', value: 90 },
  ]
};

const Index = () => {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [activeTab, setActiveTab] = useState('editor');
  const [isRunning, setIsRunning] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState<ReturnType<typeof setTimeout> | null>(null);

  const [testResults, setTestResults] = useState<any[]>([]);
  const [aiFeedback, setAiFeedback] = useState<any[]>([]);
  const [complexityData, setComplexityData] = useState<any>(null);
  const [score, setScore] = useState(0);
  const [scoreBreakdown, setScoreBreakdown] = useState<any>(null);
  
  const [showOptimal, setShowOptimal] = useState(false);
  const [optimalSolution, setOptimalSolution] = useState<any>(null);
  const [optimalCopied, setOptimalCopied] = useState(false);

  // Handle code change with typing indicator
  const handleCodeChange = useCallback((value: string) => {
    setCode(value);
    setIsTyping(true);
    
    if (typingTimeout) {
      clearTimeout(typingTimeout);
    }
    
    const timeout = setTimeout(() => {
      setIsTyping(false);
    }, 1000);
    
    setTypingTimeout(timeout);
  }, [typingTimeout]);

  // Simulate running code
  const handleRunCode = async () => {
    if (!code.trim()) {
      toast.error('Please write some code first');
      return;
    }

    // Reset state
    setTestResults([]);
    setAiFeedback([]);
    setComplexityData(null);
    setScore(0);
    setScoreBreakdown(null);

    setIsRunning(true);
    setIsAnalyzing(true);
    setActiveTab('results');

    // Simulate API delay
    setTimeout(() => {
      setTestResults(MOCK_TEST_CASES);
      setIsRunning(false);
      
      // Switch to feedback tab after a delay
      setTimeout(() => {
        setAiFeedback(MOCK_FEEDBACK);
        setComplexityData(MOCK_COMPLEXITY);
        setScore(8.5);
        setScoreBreakdown({
          correctness: 10,
          efficiency: 9.5,
          codeQuality: 6
        });
        setIsAnalyzing(false);
        toast.success('Analysis complete!');
      }, 1500);
    }, 2000);
  };

  // Tab configuration
  const tabs = [
    { key: 'editor', label: 'Editor', icon: Code2 },
    { key: 'results', label: 'Results', icon: Terminal },
    { key: 'feedback', label: 'AI Feedback', icon: MessageSquare },
    { key: 'complexity', label: 'Complexity', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <motion.header 
        className="border-b border-border/50 sticky top-0 z-50 glass-card"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <motion.div 
              className="flex items-center gap-3"
              whileHover={{ scale: 1.02 }}
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-glow-blue">
                <Code2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">
                  <span className="text-blue-400">Code</span>
                  <span className="text-violet-400">Sense</span>
                </h1>
                <p className="text-xs text-muted-foreground">AI-Powered Code Analyzer</p>
              </div>
            </motion.div>

            {/* Run Button */}
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                onClick={handleRunCode}
                disabled={isRunning}
                className={cn(
                  'btn-press bg-gradient-to-r from-blue-500 to-violet-600 text-white',
                  'hover:from-blue-600 hover:to-violet-700 shadow-glow-blue',
                  isRunning && 'opacity-80'
                )}
              >
                {isRunning ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Run & Analyze
                  </>
                )}
              </Button>
            </motion.div>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Editor & Tabs */}
          <motion.div 
            className="lg:col-span-2"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              {/* Tab List */}
              <motion.div variants={staggerItem}>
                <TabsList className="grid grid-cols-4 mb-4 bg-muted/30 p-1 rounded-xl">
                  {tabs.map((tab) => (
                    <TabsTrigger
                      key={tab.key}
                      value={tab.key}
                      className={cn(
                        'rounded-lg text-sm font-medium transition-all duration-200',
                        'data-[state=active]:bg-background data-[state=active]:shadow-md',
                        'data-[state=active]:text-primary',
                        'flex items-center justify-center gap-2'
                      )}
                    >
                      <tab.icon className="w-4 h-4" />
                      <span className="hidden sm:inline">{tab.label}</span>
                      {tab.key === 'results' && testResults.length > 0 && (
                        <Badge variant="secondary" className="ml-1 text-xs">
                          {testResults.filter(t => t.passed).length}/{testResults.length}
                        </Badge>
                      )}
                      {tab.key === 'feedback' && aiFeedback.length > 0 && (
                        <Badge variant="secondary" className="ml-1 text-xs">
                          {aiFeedback.length}
                        </Badge>
                      )}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </motion.div>

              {/* Editor Tab */}
              <TabsContent value="editor" className="mt-0">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="h-[600px]"
                >
                  <CodeEditor
                    value={code}
                    onChange={handleCodeChange}
                    isTyping={isTyping}
                  />
                </motion.div>
              </TabsContent>

              {/* Results Tab */}
              <TabsContent value="results" className="mt-0">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <ResultsPanel
                    testCases={testResults}
                    isRunning={isRunning}
                    onGoToAI={() => setActiveTab('feedback')}
                  />
                </motion.div>
              </TabsContent>

              {/* AI Feedback Tab */}
              <TabsContent value="feedback" className="mt-0">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="h-[600px] overflow-auto"
                >
                  <AIFeedbackPanel
                    feedback={aiFeedback}
                    isAnalyzing={isAnalyzing}
                  />
                </motion.div>
              </TabsContent>

              {/* Complexity Tab */}
              <TabsContent value="complexity" className="mt-0">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <ComplexityPanel
                    data={complexityData}
                    isAnalyzing={isAnalyzing}
                  />
                </motion.div>
              </TabsContent>
            </Tabs>
          </motion.div>

          {/* Right Column - Score */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <ScoreDisplay 
              score={score} 
              breakdown={scoreBreakdown} 
            />
            
            {/* Quick Stats */}
            {score > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-6 space-y-4"
              >
                <div className="glass-card p-4">
                  <h4 className="text-sm font-medium text-muted-foreground mb-3">
                    Quick Stats
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-green-400" />
                        <span className="text-sm">Tests Passed</span>
                      </div>
                      <span className="text-sm font-medium">
                        {testResults.filter(t => t.passed).length}/{testResults.length}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-blue-400" />
                        <span className="text-sm">Avg. Execution</span>
                      </div>
                      <span className="text-sm font-medium">
                        {complexityData?.executionTime || 0}ms
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <HardDrive className="w-4 h-4 text-purple-400" />
                        <span className="text-sm">Memory Used</span>
                      </div>
                      <span className="text-sm font-medium">
                        {complexityData?.memoryUsage || 0}KB
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </main>

      {/* Optimal Solution Modal */}
      <Dialog open={showOptimal} onOpenChange={setShowOptimal}>
        <DialogContent className="max-w-4xl w-[90vw] max-h-[85vh] overflow-hidden flex flex-col glass-card">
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
            <div className="flex-1 overflow-hidden rounded-lg border border-blue-500/20 bg-[#1e1e1e]">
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
              <pre className="p-4 overflow-auto h-[400px] text-sm font-mono whitespace-pre text-blue-300">
                {optimalSolution?.code || DEFAULT_CODE}
              </pre>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Index;