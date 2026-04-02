// AIFeedbackPanel.tsx
import { useState } from 'react';
import { Card } from './ui/card';
import {
  Sparkles,
  AlertCircle,
  CheckCircle,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Zap,
  Clock,
  HardDrive,
  Lightbulb,
  Target,
  TrendingUp,
  AlertTriangle,
  Code2,
  Terminal
} from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { formatCodeSimple } from '@/lib/codeFormatter';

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
}

// Color schemes for different feedback types
const typeStyles = {
  error: {
    icon: 'text-red-500',
    bg: 'bg-red-500/10',
    border: 'border-red-500/30',
  },
  warning: {
    icon: 'text-amber-500',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
  },
  success: {
    icon: 'text-green-500',
    bg: 'bg-green-500/10',
    border: 'border-green-500/30',
  },
  info: {
    icon: 'text-blue-500',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
  }
};

export function AIFeedbackPanel({
  feedback,
  isAnalyzing
}: AIFeedbackPanelProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [expandedCode, setExpandedCode] = useState<{ [key: number]: boolean }>({});

  const handleCopy = async (code: string, index: number) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const toggleExpand = (index: number) => {
    setExpandedCode(prev => ({ ...prev, [index]: !prev[index] }));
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

  const renderFeedbackContent = () => {
    if (isAnalyzing) {
      return (
        <div className="flex flex-col items-center justify-center py-12 space-y-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-4 border-muted"></div>
            <div className="absolute top-0 left-0 w-12 h-12 rounded-full border-4 border-violet-500 border-t-transparent animate-spin"></div>
          </div>
          <div className="text-center">
            <p className="text-base font-medium">Analyzing your code...</p>
            <p className="text-xs text-muted-foreground">Finding issues and optimizations</p>
          </div>
        </div>
      );
    }

    if (feedback.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-12 space-y-3 text-center">
          <div className="p-3 rounded-full bg-muted">
            <Code2 className="w-6 h-6 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-medium">No AI feedback yet</p>
            <p className="text-xs text-muted-foreground">Run your code to get suggestions</p>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {feedback.map((item, index) => {
          const style = typeStyles[item.type] || typeStyles.info;
          const msgObj = isFeedbackMessage(item.message) ? item.message : null;

          return (
            <Card
              key={index}
              className={`p-4 border ${style.border} ${style.bg}`}
            >
              <div className="flex items-start gap-3">
                {/* Icon */}
                <div className={`p-1.5 rounded-lg ${style.bg} ${style.icon} mt-0.5`}>
                  {getIcon(item.type)}
                </div>

                <div className="flex-1 space-y-3 min-w-0">

                  {/* Category Badge */}
                  <Badge variant={getBadgeVariant(item.type)} className="text-xs px-2 py-0.5">
                    {item.category}
                  </Badge>

                  {!msgObj ? (
                    <p className="text-sm">{String(item.message)}</p>
                  ) : (
                    <>
                      {/* 🔥 Mentor Style Feedback */}
                      {msgObj.intro && (
                        <div className="space-y-2">

                          {/* Intro */}
                          <p className="text-sm font-semibold text-violet-300">
                            {msgObj.intro}
                          </p>

                          {/* Approach */}
                          {msgObj.approach && (
                            <div className="flex items-start gap-2 text-xs text-blue-300">
                              <Target className="w-3.5 h-3.5 mt-0.5" />
                              <span>{msgObj.approach}</span>
                            </div>
                          )}

                          {/* Why Failed */}
                          {msgObj.whyFailed && msgObj.whyFailed.length > 0 && (
                            <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 space-y-1.5">
                              <div className="flex items-center gap-2 text-red-400 text-xs font-semibold">
                                <AlertCircle className="w-3.5 h-3.5" />
                                <span>Why your code failed</span>
                              </div>
                              <ul className="list-disc list-inside text-xs space-y-0.5">
                                {msgObj.whyFailed.map((f, i) => (
                                  <li key={i} className="text-red-300">{f}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Fix */}
                          {msgObj.fix && msgObj.fix.length > 0 && (
                            <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-3 space-y-1.5">
                              <div className="flex items-center gap-2 text-green-400 text-xs font-semibold">
                                <CheckCircle className="w-3.5 h-3.5" />
                                <span>How to fix it</span>
                              </div>
                              <ul className="list-disc list-inside text-xs space-y-0.5">
                                {msgObj.fix.map((f, i) => (
                                  <li key={i} className="text-green-300">{f}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Better Approach */}
                          {msgObj.betterApproach && (
                            <div className="flex items-start gap-2 text-xs text-yellow-300">
                              <TrendingUp className="w-3.5 h-3.5 mt-0.5" />
                              <span>{msgObj.betterApproach}</span>
                            </div>
                          )}
                        </div>
                      )}
                      {/* Optimization Feedback */}
                      {msgObj.issue && (
                        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 space-y-2">
                          <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold">
                            <Target className="w-3.5 h-3.5" />
                            <span>Optimization Opportunity</span>
                          </div>
                          <div className="text-sm space-y-1">
                            <div className="flex items-start gap-2">
                              <span className="text-amber-500">•</span>
                              <span>{msgObj.issue}</span>
                            </div>
                            {msgObj.improvement && (
                              <div className="flex items-start gap-2">
                                <CheckCircle className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                                <span className="text-green-400 text-xs">{msgObj.improvement}</span>
                              </div>
                            )}
                            {msgObj.complexity && (
                              <div className="flex items-start gap-2">
                                <TrendingUp className="w-3.5 h-3.5 text-blue-500 mt-0.5 flex-shrink-0" />
                                <span className="text-blue-400 text-xs">{msgObj.complexity}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Main Message */}
                      {msgObj.message && (
                        <p className="text-sm font-medium">
                          {msgObj.message}
                        </p>
                      )}

                      {/* Failure Summary */}
                      {msgObj.failureSummary && msgObj.failureSummary.length > 0 && (
                        <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 space-y-1.5">
                          <div className="flex items-center gap-2 text-red-400 text-xs font-semibold">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>Why your code failed</span>
                          </div>
                          <ul className="list-disc list-inside text-xs space-y-0.5">
                            {msgObj.failureSummary.map((f, i) => (
                              <li key={i} className="text-red-300">{f}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Issues */}
                      {msgObj.issues && msgObj.issues.length > 0 && (
                        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 space-y-1.5">
                          <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold">
                            <Lightbulb className="w-3.5 h-3.5" />
                            <span>What went wrong</span>
                          </div>
                          <ul className="list-disc list-inside text-xs space-y-0.5">
                            {msgObj.issues.map((issue, i) => (
                              <li key={i} className="text-amber-300">{issue}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Fix Hints */}
                      {msgObj.fixHints && msgObj.fixHints.length > 0 && (
                        <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-3 space-y-1.5">
                          <div className="flex items-center gap-2 text-green-400 text-xs font-semibold">
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>How to fix it</span>
                          </div>
                          <ul className="list-disc list-inside text-xs space-y-0.5">
                            {msgObj.fixHints.map((hint, i) => (
                              <li key={i} className="text-green-300">{hint}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Next Step */}
                      {msgObj.nextStep && (
                        <div className="flex items-center gap-2 text-xs font-medium text-primary">
                          <Terminal className="w-3.5 h-3.5" />
                          <span>{msgObj.nextStep}</span>
                        </div>
                      )}

                      {/* Optimal Solution */}
                      {msgObj.optimalCode && (
                        <div className="rounded-xl border border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-purple-500/5 p-3 mt-2">
                          {/* Header */}
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <Zap className="w-4 h-4 text-blue-400" />
                              <p className="text-sm font-semibold text-blue-400">
                                Optimal Solution
                              </p>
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
                            <div className="flex flex-wrap gap-1.5 mb-2">
                              {msgObj.timeComplexity && (
                                <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-blue-500/10 border border-blue-500/20">
                                  <Clock className="w-3 h-3 text-blue-400" />
                                  <span className="text-xs text-blue-300">
                                    {msgObj.timeComplexity}
                                  </span>
                                </div>
                              )}
                              {msgObj.spaceComplexity && (
                                <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-purple-500/10 border border-purple-500/20">
                                  <HardDrive className="w-3 h-3 text-purple-400" />
                                  <span className="text-xs text-purple-300">
                                    {msgObj.spaceComplexity}
                                  </span>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Code Block */}
                          <div className="relative rounded-lg overflow-hidden border border-blue-500/10">
                            <div className="flex items-center justify-between px-2 py-1.5 bg-muted/50 border-b border-blue-500/10">
                              <div className="flex items-center gap-2">
                                <div className="flex gap-1">
                                  <div className="w-2 h-2 rounded-full bg-red-400"></div>
                                  <div className="w-2 h-2 rounded-full bg-amber-400"></div>
                                  <div className="w-2 h-2 rounded-full bg-green-400"></div>
                                </div>
                                <span className="text-[10px] text-muted-foreground font-mono">solution.c</span>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => toggleExpand(index)}
                                className="h-5 px-1.5 text-[10px] text-muted-foreground hover:text-foreground"
                              >
                                {expandedCode[index] ? (
                                  <ChevronUp className="w-3 h-3" />
                                ) : (
                                  <ChevronDown className="w-3 h-3" />
                                )}
                              </Button>
                            </div>
                            <div className={`p-2 bg-[#1e1e1e] text-xs font-mono overflow-x-auto ${expandedCode[index] ? 'max-h-none' : 'max-h-32'}`}>
                              <code className="text-blue-300 whitespace-pre">
                                {formatCodeSimple(msgObj.optimalCode)}
                              </code>
                            </div>
                            {!expandedCode[index] && (
                              <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-[#1e1e1e] to-transparent flex items-end justify-center pb-1">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => toggleExpand(index)}
                                  className="text-[10px] h-6 bg-background/80"
                                >
                                  Show More
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    );
  };

  return (
    <Card className="h-full flex flex-col border-border/50 bg-gradient-to-br from-card to-card/80 text-sm overflow-hidden">
      {/* HEADER */}
      <div className="flex-shrink-0 p-3 border-b border-border/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold">
                AI Feedback
              </h3>
            </div>
          </div>

          {/* Summary Badges */}
          {feedback.length > 0 && !isAnalyzing && (
            <div className="flex items-center gap-1.5">
              {errorCount > 0 && (
                <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-red-500/10 border border-red-500/20">
                  <AlertCircle className="w-2.5 h-2.5 text-red-500" />
                  <span className="text-[10px] font-medium text-red-400">{errorCount}</span>
                </div>
              )}
              {warningCount > 0 && (
                <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20">
                  <AlertTriangle className="w-2.5 h-2.5 text-amber-500" />
                  <span className="text-[10px] font-medium text-amber-400">{warningCount}</span>
                </div>
              )}
              {successCount > 0 && (
                <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-green-500/10 border border-green-500/20">
                  <CheckCircle className="w-2.5 h-2.5 text-green-500" />
                  <span className="text-[10px] font-medium text-green-400">{successCount}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* CONTENT - Scrollable */}
      <div className="flex-1 overflow-y-auto p-3">
        {renderFeedbackContent()}
      </div>
    </Card>
  );
}

