import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Sparkles,
  AlertCircle,
  CheckCircle,
  Copy,
  Check,
  Lightbulb,
  ChevronDown,
  Zap,
  Clock,
  HardDrive,
  Target,
  TrendingUp,
  AlertTriangle,
  MessageSquare,
  Wrench,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { staggerContainer, staggerItem, slideUpVariants } from '@/lib/animations';
import { SkeletonFeedback } from './loaders/Skeleton';




interface FeedbackMessage {
  message?: string;
  failureSummary?: string[];
  issues?: string[];
  fixHints?: string[];
  nextStep?: string;
  optimalCode?: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  issue?: string;
  improvement?: string;
  complexity?: string;
  intro?: string;
  approach?: string;
  whyFailed?: string[];
  fix?: string[];
  betterApproach?: string;
}

interface FeedbackItem {
  type: 'error' | 'warning' | 'success' | 'info';
  category: string;
  message: FeedbackMessage | string;
}

interface AIFeedbackPanelProps {
  feedback: FeedbackItem[];
  isAnalyzing: boolean;
  optimalSolution?: any;
  mode: "AI" | "DATASET"; // ✅ CLEAN
}

// Color schemes for different feedback types
const typeStyles = {
  error: {
    icon: 'text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/30',
    glow: 'glow-severity-error',
    gradient: 'from-red-500/20 to-rose-500/10',
  },
  warning: {
    icon: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    glow: 'glow-severity-warning',
    gradient: 'from-amber-500/20 to-yellow-500/10',
  },
  success: {
    icon: 'text-green-400',
    bg: 'bg-green-500/10',
    border: 'border-green-500/30',
    glow: 'glow-severity-success',
    gradient: 'from-green-500/20 to-emerald-500/10',
  },
  info: {
    icon: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    glow: 'glow-severity-info',
    gradient: 'from-blue-500/20 to-cyan-500/10',
  }
};
// const [optimalSolution, setOptimalSolution] = useState<any>(null);
// const [showOptimal, setShowOptimal] = useState(false);

// {optimalSolution && (
//   <div className="mt-6">
//     {!showOptimal ? (
//       <button
//         onClick={() => setShowOptimal(true)}
//         className="bg-blue-500 text-white px-4 py-2 rounded"
//       >
//         View Optimal Solution
//       </button>
//     ) : (
//       <div className="mt-3">
//         <h3 className="font-semibold mb-2">Optimal Solution</h3>
//         <pre className="bg-black/40 p-4 rounded text-sm">
//           {optimalSolution.code}
//         </pre>

//         <div className="text-sm mt-2 text-muted-foreground">
//           Time: {optimalSolution.timeComplexity} <br />
//           Space: {optimalSolution.spaceComplexity}
//         </div>
//       </div>
//     )}
//   </div>
// )}
export function AIFeedbackPanel({
  feedback,
  isAnalyzing,
  optimalSolution,
  mode
}: AIFeedbackPanelProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({});
const [showOptimal, setShowOptimal] = useState(false);
  const handleCopy = async (code: string, index: number) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const toggleSection = (key: string) => {
    setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Get counts for summary
  const errorCount = feedback.filter(f => f.type === 'error').length;
  const warningCount = feedback.filter(f => f.type === 'warning').length;
  const successCount = feedback.filter(f => f.type === 'success').length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'error':
        return <AlertCircle className="w-5 h-5" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5" />;
      case 'success':
        return <CheckCircle className="w-5 h-5" />;
      default:
        return <Lightbulb className="w-5 h-5" />;
    }
  };

  const getBadgeVariant = (type: string) => {
    switch (type) {
      case 'error':
        return 'destructive';
      case 'warning':
        return 'secondary';
      case 'success':
        return 'default';
      default:
        return 'outline';
    }
  };

  const isFeedbackMessage = (msg: FeedbackMessage | string): msg is FeedbackMessage => {
    return typeof msg === 'object' && msg !== null;
  };

  if (isAnalyzing) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="h-full"
      >
        <div className="glass-card p-6 h-full space-y-6">
          <div className="flex items-center gap-3">
            <motion.div
              className="p-2 rounded-lg bg-primary/10"
              animate={{
                boxShadow: [
                  '0 0 0 0 rgba(139, 92, 246, 0)',
                  '0 0 20px 5px rgba(139, 92, 246, 0.2)',
                  '0 0 0 0 rgba(139, 92, 246, 0)',
                ]
              }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Sparkles className="w-5 h-5 text-primary" />
            </motion.div>
            <div>
              <h3 className="text-lg font-semibold">AI Analysis</h3>
              <motion.p
                className="text-sm text-muted-foreground"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                Analyzing your code...
              </motion.p>
            </div>
          </div>

          {/* Animated Analysis Steps */}
          <div className="space-y-3">
            {['Parsing code structure', 'Detecting patterns', 'Analyzing complexity', 'Generating suggestions'].map((step, i) => (
              <motion.div
                key={step}
                className="flex items-center gap-3 p-3 rounded-lg bg-muted/30"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.2 }}
              >
                <motion.div
                  className="w-4 h-4 rounded-full border-2 border-primary/30 border-t-primary"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                />
                <span className="text-sm text-muted-foreground">{step}</span>
              </motion.div>
            ))}
          </div>

          <SkeletonFeedback />
        </div>
      </motion.div>
    );
  }

  if (feedback.length === 0) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={slideUpVariants}
        className="h-full"
      >
        <div className="glass-card p-8 h-full flex flex-col items-center justify-center text-center">
          <motion.div
            className="w-20 h-20 rounded-2xl bg-muted/50 flex items-center justify-center mb-6"
            animate={{
              boxShadow: [
                '0 0 0 0 rgba(139, 92, 246, 0)',
                '0 0 30px 5px rgba(139, 92, 246, 0.1)',
                '0 0 0 0 rgba(139, 92, 246, 0)',
              ]
            }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Sparkles className="w-10 h-10 text-muted-foreground" />
          </motion.div>
          <h3 className="text-xl font-semibold mb-2">No AI Feedback Yet</h3>
          <p className="text-muted-foreground max-w-sm mb-6">
            Run your code to get AI-powered suggestions, optimization tips, and detailed analysis.
          </p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Zap className="w-4 h-4" />
            <span>Powered by advanced code analysis</span>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className="space-y-4"
    >
      {/* Header */}
      <motion.div variants={staggerItem}>
        <div className="glass-card p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">AI Feedback</h3>
                <p className="text-xs text-muted-foreground">
                  {feedback.length} suggestion{feedback.length !== 1 ? 's' : ''} found
                </p>
              </div>
            </div>

            {/* Summary Badges */}
            <div className="flex items-center gap-2">
              {errorCount > 0 && (
                <motion.div
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/10 border border-red-500/20"
                  whileHover={{ scale: 1.05 }}
                >
                  <AlertCircle className="w-3.5 h-3.5 text-red-400" />
                  <span className="text-xs font-medium text-red-400">{errorCount}</span>
                </motion.div>
              )}
              {warningCount > 0 && (
                <motion.div
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20"
                  whileHover={{ scale: 1.05 }}
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-xs font-medium text-amber-400">{warningCount}</span>
                </motion.div>
              )}
              {successCount > 0 && (
                <motion.div
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/20"
                  whileHover={{ scale: 1.05 }}
                >
                  <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                  <span className="text-xs font-medium text-green-400">{successCount}</span>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Feedback Items */}
      {feedback.map((item, index) => {
        const style = typeStyles[item.type] || typeStyles.info;
        const msgObj = isFeedbackMessage(item.message) ? item.message : null;
        const sectionKey = `feedback-${index}`;
        const isExpanded = expandedSections[sectionKey] !== false;

        return (
          <motion.div
            key={index}
            variants={staggerItem}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card
              className={cn(
                'overflow-hidden transition-all duration-300',
                'border bg-gradient-to-br',
                style.border,
                style.gradient,
                item.type === 'error' && style.glow
              )}
            >
              {/* Header */}
              <button
                onClick={() => toggleSection(sectionKey)}
                className="w-full p-4 flex items-start gap-3"
              >
                <div className={cn('p-2 rounded-lg mt-0.5', style.bg, style.icon)}>
                  {getIcon(item.type)}
                </div>
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge
                      variant={getBadgeVariant(item.type)}
                      className={cn(
                        'text-xs',
                        item.type === 'error' && 'bg-red-500/20 text-red-300 border-red-500/30',
                        item.type === 'warning' && 'bg-amber-500/20 text-amber-300 border-amber-500/30',
                        item.type === 'success' && 'bg-green-500/20 text-green-300 border-green-500/30',
                      )}
                    >
                      {item.category}
                    </Badge>
                  </div>
                  {!msgObj && (
                    <p className="text-sm">{String(item.message)}</p>
                  )}
                </div>
                <motion.div
                  animate={{ rotate: isExpanded ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="mt-1"
                >
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                </motion.div>
              </button>

              {/* Content */}
              <AnimatePresence>
                {isExpanded && msgObj && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 space-y-4">
                      {/* Intro */}
                      {msgObj.intro && (
                        <div className="flex items-start gap-2">
                          <MessageSquare className="w-4 h-4 text-violet-400 mt-0.5 flex-shrink-0" />
                          <p className="text-sm text-foreground/90">{msgObj.intro}</p>
                        </div>
                      )}

                      {/* Approach */}
                      {msgObj.approach && (
                        <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-500/5 border border-blue-500/20">
                          <Target className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="text-xs font-medium text-blue-400 uppercase tracking-wider">Approach</span>
                            <p className="text-sm text-blue-300/90 mt-1">{msgObj.approach}</p>
                          </div>
                        </div>
                      )}

                      {/* Why Failed */}
                      {msgObj.whyFailed && msgObj.whyFailed.length > 0 && (
                        <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-4 space-y-2">
                          <div className="flex items-center gap-2 text-red-400">
                            <X className="w-4 h-4" />
                            <span className="text-sm font-medium">Why your code failed</span>
                          </div>
                          <ul className="space-y-1.5">
                            {msgObj.whyFailed.map((f, i) => (
                              <motion.li
                                key={i}
                                className="flex items-start gap-2 text-sm text-red-300/90"
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                              >
                                <span className="text-red-400 mt-1">•</span>
                                {f}
                              </motion.li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Fix */}
                      {msgObj.fix && msgObj.fix.length > 0 && (
                        <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-4 space-y-2">
                          <div className="flex items-center gap-2 text-green-400">
                            <Wrench className="w-4 h-4" />
                            <span className="text-sm font-medium">How to fix it</span>
                          </div>
                          <ul className="space-y-1.5">
                            {msgObj.fix.map((f, i) => (
                              <motion.li
                                key={i}
                                className="flex items-start gap-2 text-sm text-green-300/90"
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                              >
                                <CheckCircle className="w-3.5 h-3.5 mt-0.5 text-green-400 flex-shrink-0" />
                                {f}
                              </motion.li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Better Approach */}
                      {msgObj.betterApproach && (
                        <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
                          <TrendingUp className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="text-xs font-medium text-amber-400 uppercase tracking-wider">Better Approach</span>
                            <p className="text-sm text-amber-300/90 mt-1">{msgObj.betterApproach}</p>
                          </div>
                        </div>
                      )}
                      {mode === "DATASET" && optimalSolution &&  (
  <div className="mt-6 glass-card p-4">
                          {!showOptimal ? (
                            <Button onClick={() => setShowOptimal(true)}>
                              View Optimal Solution
                            </Button>
                          ) : (
                            <div className="mt-3 space-y-3">
                              <div className="flex items-center gap-2">
                                <Zap className="w-4 h-4 text-blue-400" />
                                <span className="font-semibold text-blue-400">Optimal Solution</span>
                              </div>

                              <pre className="bg-[#1e1e1e] p-4 rounded text-sm overflow-x-auto">
                                <code className="text-blue-300">
                                  {optimalSolution.code}
                                </code>
                              </pre>

                              <div className="text-sm text-muted-foreground">
                                Time: {optimalSolution.timeComplexity} <br />
                                Space: {optimalSolution.spaceComplexity}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                      {/* Optimal Solution */}
                      {mode === "DATASET" && msgObj.optimalCode && (
                        <div className="rounded-xl border border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-purple-500/5 p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Zap className="w-4 h-4 text-blue-400" />
                              <span className="text-sm font-medium text-blue-400">Optimal Solution</span>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleCopy(msgObj.optimalCode!, index)}
                              className="h-7 px-2 text-xs text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
                            >
                              {copiedIndex === index ? (
                                <>
                                  <Check className="w-3 h-3 mr-1" />
                                  Copied!
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3 mr-1" />
                                  Copy
                                </>
                              )}
                            </Button>
                          </div>

                          {/* Complexity Badges */}
                          {(msgObj.timeComplexity || msgObj.spaceComplexity) && (
                            <div className="flex flex-wrap gap-2">
                              {msgObj.timeComplexity && (
                                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20">
                                  <Clock className="w-3 h-3 text-blue-400" />
                                  <span className="text-xs text-blue-300">{msgObj.timeComplexity}</span>
                                </div>
                              )}
                              {msgObj.spaceComplexity && (
                                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/20">
                                  <HardDrive className="w-3 h-3 text-purple-400" />
                                  <span className="text-xs text-purple-300">{msgObj.spaceComplexity}</span>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Code Block */}
                          <div className="relative rounded-lg overflow-hidden border border-blue-500/10">
                            <div className="flex items-center justify-between px-3 py-2 bg-muted/50 border-b border-blue-500/10">
                              <div className="flex items-center gap-2">
                                <div className="flex gap-1">
                                  <div className="w-2.5 h-2.5 rounded-full bg-red-400/50" />
                                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400/50" />
                                  <div className="w-2.5 h-2.5 rounded-full bg-green-400/50" />
                                </div>
                                <span className="text-[10px] text-muted-foreground font-mono">solution.c</span>
                              </div>
                            </div>
                            <pre className="p-3 bg-[#1e1e1e] text-xs font-mono overflow-x-auto max-h-48">
                              <code className="text-blue-300">{msgObj.optimalCode}</code>
                            </pre>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
}