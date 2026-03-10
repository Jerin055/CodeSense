// ResultsPanel.tsx
import { Card } from './ui/card';
import { CheckCircle2, XCircle, Clock, AlertTriangle } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

interface TestCase {
  id: number;
  input: string;
  expected: string;
  actual?: string;
  passed?: boolean;
  error?: string;
  time?: number;
}

interface ResultsPanelProps {
  testCases: TestCase[];
  isRunning: boolean;
  onGoToAI: () => void;   // 🔑 NEW
}

export function ResultsPanel({
  testCases,
  isRunning,
  onGoToAI
}: ResultsPanelProps) {

  const passedCount = testCases.filter(tc => tc.passed).length;
  const totalCount = testCases.length;
  const hasFailure = testCases.some(tc => tc.passed === false);

  return (
    <Card className="p-8 space-y-6 border-border/50 bg-card/60 backdrop-blur-xl text-[15px] leading-relaxed">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-semibold tracking-tight">
          Test Results
        </h3>
        {!isRunning && totalCount > 0 && (
          <Badge
            variant={passedCount === totalCount ? "default" : "destructive"}
            className="px-3 py-1 text-sm"
          >
            {passedCount}/{totalCount} Passed
          </Badge>
        )}
      </div>

      {/* GUIDANCE BANNER */}
      {!isRunning && hasFailure && (
        <div className="flex items-start gap-3 p-4 rounded-lg border border-destructive/40 bg-destructive/10">
          <AlertTriangle className="w-5 h-5 text-destructive mt-0.5" />
          <div className="flex-1 space-y-2">
            <p className="font-semibold text-destructive">
              Some testcases failed
            </p>
            <p className="text-sm text-destructive/80">
              Go to AI Feedback to understand what went wrong and how to fix it.
            </p>
            <Button
              variant="destructive"
              size="sm"
              onClick={onGoToAI}
              className="mt-2"
            >
              Go to AI Feedback →
            </Button>
          </div>
        </div>
      )}

      {/* LOADING */}
      {isRunning ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <span className="ml-3 text-lg">Running tests...</span>
        </div>
      ) : testCases.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          No test results yet. Run your code to see results.
        </div>
      ) : (
        <div className="space-y-4">
          {testCases.map((tc) => (
            <Card
              key={tc.id}
              className="p-5 border-border/40 bg-muted/10 hover:bg-muted/20 transition"
            >
              {/* TESTCASE HEADER */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  {tc.passed ? (
                    <CheckCircle2 className="w-5 h-5 text-success" />
                  ) : (
                    <XCircle className="w-5 h-5 text-destructive" />
                  )}
                  <span className="font-medium">
                    Test Case {tc.id}
                  </span>
                </div>

                {tc.time && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {tc.time}ms
                  </div>
                )}
              </div>

              {/* TESTCASE BODY */}
              <div className="space-y-3 text-sm font-mono">

                <div>
                  <span className="text-muted-foreground">Input</span>
                  <pre className="mt-1 p-3 bg-muted/30 rounded-md">
                    {tc.input}
                  </pre>
                </div>

                <div>
                  <span className="text-muted-foreground">Expected</span>
                  <pre className="mt-1 p-3 bg-muted/30 rounded-md">
                    {tc.expected}
                  </pre>
                </div>

                <div>
                  <span className="text-muted-foreground">Actual</span>
                  <pre
                    className={`mt-1 p-3 rounded-md ${
                      tc.passed
                        ? "bg-success/10"
                        : "bg-destructive/10"
                    }`}
                  >
                    {tc.actual || tc.error || "No output"}
                  </pre>
                </div>

                {!tc.passed && tc.error && (
                  <p className="text-xs text-destructive">
                    Reason: {tc.error}
                  </p>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </Card>
  );
}
