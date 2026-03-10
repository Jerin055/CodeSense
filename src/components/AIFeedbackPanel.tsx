// AIFeedbackPanel.tsx
import { useState } from 'react';
import { Card } from './ui/card';
import { Sparkles, AlertCircle, CheckCircle, Info, Copy, Check, ChevronDown, ChevronUp, Zap, Clock, HardDrive } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';

interface FeedbackMessage {
  message?: string;
  failureSummary?: string[];
  issues?: string[];
  fixHints?: string[];
  nextStep?: string;
  optimalCode?: string;
  timeComplexity?: string;
  spaceComplexity?: string;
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

export function AIFeedbackPanel({
  feedback,
  isAnalyzing
}: AIFeedbackPanelProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [expandedCode, setExpandedCode] = useState<{[key: number]: boolean}>({});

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

  const getIcon = (type: string) => {
    switch (type) {
      case 'error':
        return <AlertCircle className="w-5 h-5 text-destructive" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-warning" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-success" />;
      default:
        return <Info className="w-5 h-5 text-primary" />;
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

  return (
    <Card className="p-8 space-y-6 border-border/50 bg-card/60 backdrop-blur-xl text-[15px] leading-relaxed">

      {/* HEADER */}
      <div className="flex items-center gap-3">
        <Sparkles className="w-6 h-6 text-accent" />
        <h3 className="text-3xl font-semibold tracking-tight">
          AI Code Analysis
        </h3>
      </div>

      {isAnalyzing ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
          <span className="ml-3 text-lg">Analyzing your code...</span>
        </div>
      ) : feedback.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          No AI feedback yet. Run your code to get suggestions.
        </div>
      ) : (
        <div className="space-y-6">
          {feedback.map((item, index) => (
            <Card
              key={index}
              className="p-6 border-border/40 bg-muted/10 hover:bg-muted/20 transition"
            >
              <div className="flex items-start gap-4">
                {getIcon(item.type)}

                <div className="flex-1 space-y-4">

                  <div className="flex items-center gap-2">
                    <Badge variant={getBadgeVariant(item.type)} className="px-3 py-1">
                      {item.category}
                    </Badge>
                  </div>

                  {typeof item.message === 'string' ? (
                    <p>{item.message}</p>
                  ) : (
                    <>
                      {item.message.message && (
                        <p className="font-medium text-base">
                          {item.message.message}
                        </p>
                      )}

                      {item.message.failureSummary?.length > 0 && (
                        <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4">
                          <p className="font-semibold text-destructive tracking-wide mb-2">
                            ❌ Why your code failed
                          </p>
                          <ul className="list-disc list-inside space-y-1">
                            {item.message.failureSummary.map((f, i) => (
                              <li key={i}>{f}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {item.message.issues?.length > 0 && (
                        <div className="rounded-lg border border-yellow-400/40 bg-yellow-400/10 p-4">
                          <p className="font-semibold text-yellow-400 tracking-wide mb-2">
                            🧠 What went wrong
                          </p>
                          <ul className="list-disc list-inside space-y-1">
                            {item.message.issues.map((issue, i) => (
                              <li key={i}>{issue}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {item.message.fixHints?.length > 0 && (
                        <div className="rounded-lg border border-green-400/40 bg-green-400/10 p-4">
                          <p className="font-semibold text-green-400 tracking-wide mb-2">
                            🛠 How to fix it
                          </p>
                          <ul className="list-disc list-inside space-y-1">
                            {item.message.fixHints.map((hint, i) => (
                              <li key={i}>{hint}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {item.message.nextStep && (
                        <p className="pt-3 font-medium text-primary">
                          ▶ {item.message.nextStep}
                        </p>
                      )}

                      {item.message.optimalCode && (
                        <div className="rounded-xl border border-blue-500/30 bg-gradient-to-br from-blue-500/5 to-purple-500/5 p-5 mt-4">
                          {/* Header */}
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                              <Zap className="w-5 h-5 text-blue-400" />
                              <p className="font-semibold text-blue-400 tracking-wide">
                                Optimal Solution
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleCopy(item.message.optimalCode!, index)}
                              className="h-8 px-3 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
                            >
                              {copiedIndex === index ? (
                                <>
                                  <Check className="w-4 h-4 mr-1" />
                                  Copied!
                                </>
                              ) : (
                                <>
                                  <Copy className="w-4 h-4 mr-1" />
                                  Copy
                                </>
                              )}
                            </Button>
                          </div>

                          {/* Complexity Badges */}
                          {(item.message.timeComplexity || item.message.spaceComplexity) && (
                            <div className="flex flex-wrap gap-2 mb-4">
                              {item.message.timeComplexity && (
                                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20">
                                  <Clock className="w-3.5 h-3.5 text-blue-400" />
                                  <span className="text-xs font-medium text-blue-300">
                                    Time: {item.message.timeComplexity}
                                  </span>
                                </div>
                              )}
                              {item.message.spaceComplexity && (
                                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20">
                                  <HardDrive className="w-3.5 h-3.5 text-purple-400" />
                                  <span className="text-xs font-medium text-purple-300">
                                    Space: {item.message.spaceComplexity}
                                  </span>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Code Block */}
                          <div className="relative rounded-lg overflow-hidden border border-blue-500/20">
                            <div className="absolute top-0 left-0 right-0 h-8 bg-muted/80 backdrop-blur flex items-center justify-between px-3 border-b border-blue-500/10">
                              <span className="text-xs text-muted-foreground font-mono">solution.c</span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => toggleExpand(index)}
                                className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground"
                              >
                                {expandedCode[index] ? (
                                  <>
                                    <ChevronUp className="w-3 h-3 mr-1" />
                                    Collapse
                                  </>
                                ) : (
                                  <>
                                    <ChevronDown className="w-3 h-3 mr-1" />
                                    Expand
                                  </>
                                )}
                              </Button>
                            </div>
                            <pre className={`mt-8 p-4 bg-editor dark:bg-editor-dark text-sm font-mono overflow-x-auto ${expandedCode[index] ? 'max-h-none' : 'max-h-64'}`}>
                              {item.message.optimalCode}
                            </pre>
                            {!expandedCode[index] && (
                              <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-editor dark:from-editor-dark to-transparent flex items-end justify-center pb-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => toggleExpand(index)}
                                  className="text-xs bg-background/80 hover:bg-background"
                                >
                                  Show Full Code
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
          ))}
        </div>
      )}
    </Card>
  );
}
