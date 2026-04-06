//ResultsPanel.tsx

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertTriangle, 
  ChevronDown,
  Terminal,
  Play,
  Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { staggerContainer, staggerItem, slideUpVariants } from '@/lib/animations';
import { SkeletonResults } from './loaders/Skeleton';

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
  onGoToAI: () => void;
  error?: any;
}

export function ResultsPanel({
  testCases,
  isRunning,
  onGoToAI,
  error
}: ResultsPanelProps) {
  const [expandedCases, setExpandedCases] = useState<Set<number>>(new Set());
  
  const passedCount = testCases.filter(tc => tc.passed).length;
  const totalCount = testCases.length;
  const hasFailure = testCases.some(tc => tc.passed === false);
  const progress = totalCount > 0 ? (passedCount / totalCount) * 100 : 0;
const hasEverRun = testCases.length > 0;
  const toggleExpand = (id: number) => {
    setExpandedCases(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const getStatusIcon = (passed?: boolean) => {
    if (passed === undefined) return <Clock className="w-5 h-5 text-muted-foreground" />;
    return passed ? (
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      >
        <CheckCircle2 className="w-5 h-5 text-green-500" />
      </motion.div>
    ) : (
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      >
        <XCircle className="w-5 h-5 text-red-500" />
      </motion.div>
    );
  };

  const getStatusBadge = (passed?: boolean) => {
    if (passed === undefined) return <Badge variant="outline">Pending</Badge>;
    return passed ? (
      <Badge className="bg-green-500/10 text-green-400 border-green-500/30 hover:bg-green-500/20">
        Passed
      </Badge>
    ) : (
      <Badge variant="destructive" className="bg-red-500/10 text-red-400 border-red-500/30 hover:bg-red-500/20">
        Failed
      </Badge>
    );
  };

  if (isRunning) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="h-full"
      >
        <div className="glass-card p-8 space-y-6 h-full">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div
                className="p-2 rounded-lg bg-primary/10"
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              >
                <Zap className="w-5 h-5 text-primary" />
              </motion.div>
              <h3 className="text-xl font-semibold">Running Tests</h3>
            </div>
          </div>
          
          {/* Animated Progress */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Executing test cases...</span>
              <motion.span 
                className="text-primary font-medium"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                Processing
              </motion.span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
                initial={{ width: '0%' }}
                animate={{ width: ['0%', '30%', '60%', '80%', '100%'] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>
          </div>
          
          <SkeletonResults />
        </div>
      </motion.div>
    );
  }

//  if (isRunning) {
//   return (
//     <motion.div
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       className="h-full"
//     >
//       <div className="glass-card p-8 space-y-6 h-full">
//         <div className="flex items-center gap-3">
//           <motion.div
//             className="p-2 rounded-lg bg-primary/10"
//             animate={{ rotate: 360 }}
//             transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
//           >
//             <Zap className="w-5 h-5 text-primary" />
//           </motion.div>
//           <h3 className="text-xl font-semibold">Running Tests</h3>
//         </div>

//         <SkeletonResults />
//       </div>
//     </motion.div>
//   );
// }

// 🔥 FIXED LOGIC
// ✅ COMPILATION ERROR UI (ADD HERE)
if (!isRunning && error?.type === "Compilation Error") {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={slideUpVariants}
      className="h-full"
    >
      <div className="glass-card p-6 space-y-4">

        <div className="flex items-center gap-2 text-red-400 text-lg font-semibold">
          ❌ Compilation Error
        </div>

        <div className="bg-black/40 p-4 rounded text-sm whitespace-pre-wrap font-mono text-red-300">
          {error.details}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={onGoToAI}
          className="border-red-500/30 text-red-400 hover:bg-red-500/10"
        >
          View AI Feedback
        </Button>

      </div>
    </motion.div>
  );
}

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className="space-y-6"
    >
      {/* Header with Progress */}
      <motion.div variants={staggerItem}>
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={cn(
                'p-2 rounded-lg',
                hasFailure ? 'bg-red-500/10' : 'bg-green-500/10'
              )}>
                {hasFailure ? (
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                )}
              </div>
              <div>
                <h3 className="text-xl font-semibold">Test Results</h3>
                <p className="text-sm text-muted-foreground">
                  {passedCount} of {totalCount} test cases passed
                </p>
              </div>
            </div>
            <Badge
              variant={passedCount === totalCount ? 'default' : 'destructive'}
              className={cn(
                'px-3 py-1.5 text-sm',
                passedCount === totalCount && 'bg-green-500/10 text-green-400 border-green-500/30'
              )}
            >
              {passedCount}/{totalCount} Passed
            </Badge>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Success Rate</span>
              <span className={cn(
                'font-medium',
                progress >= 80 ? 'text-green-400' : progress >= 50 ? 'text-amber-400' : 'text-red-400'
              )}>
                {Math.round(progress)}%
              </span>
            </div>
            <div className="h-3 bg-muted rounded-full overflow-hidden">
              <motion.div
                className={cn(
                  'h-full rounded-full',
                  progress >= 80 ? 'bg-gradient-to-r from-green-500 to-emerald-400' :
                  progress >= 50 ? 'bg-gradient-to-r from-amber-500 to-yellow-400' :
                  'bg-gradient-to-r from-red-500 to-rose-400'
                )}
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </div>
          </div>

          {/* Failure Banner */}
          <AnimatePresence>
            {hasFailure && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="rounded-lg border border-red-500/30 bg-red-500/5 p-4"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-red-400 mb-1">
                      Some test cases failed
                    </p>
                    <p className="text-sm text-red-300/80 mb-3">
                      Check the AI Feedback tab for detailed analysis and suggestions on how to fix the issues.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onGoToAI}
                      className="border-red-500/30 text-red-400 hover:bg-red-500/10 hover:text-red-300"
                    >
                      View AI Feedback
                      <ChevronDown className="w-4 h-4 ml-1 rotate-[-90deg]" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Test Cases */}
      <motion.div variants={staggerItem} className="space-y-3">
        {testCases.map((tc, index) => (
          <motion.div
            key={tc.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1, duration: 0.4 }}
          >
            <Card
              className={cn(
                'overflow-hidden transition-all duration-300',
                'border-border/50 bg-card/40 backdrop-blur-sm',
                tc.passed === false && 'glow-severity-error border-red-500/30',
                tc.passed === true && 'border-green-500/20',
                'hover:bg-card/60'
              )}
            >
              {/* Test Case Header */}
              <button
                onClick={() => toggleExpand(tc.id)}
                className="w-full p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  {getStatusIcon(tc.passed)}
                  <span className="font-medium">Test Case {tc.id}</span>
                  {getStatusBadge(tc.passed)}
                </div>
                <div className="flex items-center gap-3">
                  {tc.time && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {tc.time}ms
                    </div>
                  )}
                  <motion.div
                    animate={{ rotate: expandedCases.has(tc.id) ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  </motion.div>
                </div>
              </button>

              {/* Expanded Content */}
              <AnimatePresence>
                {expandedCases.has(tc.id) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 space-y-3">
                      <div className="grid gap-3">
                        {/* Input */}
                        <div className="space-y-1">
                          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                            Input
                          </span>
                          <pre className="p-3 rounded-lg bg-muted/50 font-mono text-sm overflow-x-auto">
                            {tc.input}
                          </pre>
                        </div>

                        {/* Expected */}
                        <div className="space-y-1">
                          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                            Expected Output
                          </span>
                          <pre className="p-3 rounded-lg bg-muted/50 font-mono text-sm overflow-x-auto">
                            {tc.expected}
                          </pre>
                        </div>

                        {/* Actual */}
                        <div className="space-y-1">
                          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                            Your Output
                          </span>
                          <pre className={cn(
                            'p-3 rounded-lg font-mono text-sm overflow-x-auto',
                            tc.passed 
                              ? 'bg-green-500/10 text-green-400 border border-green-500/20' 
                              : 'bg-red-500/10 text-red-400 border border-red-500/20'
                          )}>
                            {tc.actual || tc.error || 'No output'}
                          </pre>
                        </div>

                        {/* Error Message */}
                        {tc.error && !tc.passed && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-3 rounded-lg bg-red-500/10 border border-red-500/20"
                          >
                            <span className="text-xs font-medium text-red-400">Error: </span>
                            <span className="text-sm text-red-300">{tc.error}</span>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>

    
  );
  
}