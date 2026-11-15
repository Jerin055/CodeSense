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
  Code2,
  FileCode,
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

interface OptimalSolutionData {
  code?: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  notes?: string;
}

interface AIFeedbackPanelProps {
  feedback: FeedbackItem[];
  isAnalyzing: boolean;
  optimalSolution?: OptimalSolutionData | null;
  mode: "AI" | "DATASET";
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

/**
 * Format raw / minified C code into clean, indented multi-line code
 */
export function formatCCode(code: string): string {
  if (!code) return '';

  const rawLines = code.trim().split(/\r?\n/);
  if (rawLines.length > 5 && rawLines.some(l => l.startsWith('    ') || l.startsWith('\t'))) {
    return code.trim();
  }

  const indentStr = '    ';
  let indent = 0;
  let inString = false;
  let quoteChar = '';
  let parenDepth = 0;

  const src = code.replace(/\r\n/g, '\n').trim();
  const tokens: { type: 'code' | 'symbol'; text: string }[] = [];
  let buffer = '';

  for (let i = 0; i < src.length; i++) {
    const char = src[i];

    if (inString) {
      buffer += char;
      if (char === quoteChar && src[i - 1] !== '\\') {
        inString = false;
      }
    } else {
      if (char === '"' || char === "'") {
        inString = true;
        quoteChar = char;
        buffer += char;
      } else if (char === '(') {
        parenDepth++;
        buffer += char;
      } else if (char === ')') {
        parenDepth = Math.max(0, parenDepth - 1);
        buffer += char;
      } else if (char === ';' && parenDepth > 0) {
        // Semicolon inside for(...) header
        buffer += '; ';
      } else if (char === '{' || char === '}' || char === ';' || char === '\n') {
        if (buffer.trim()) {
          tokens.push({ type: 'code', text: buffer.trim() });
        }
        tokens.push({ type: 'symbol', text: char });
        buffer = '';
      } else {
        buffer += char;
      }
    }
  }
  if (buffer.trim()) {
    tokens.push({ type: 'code', text: buffer.trim() });
  }

  const lines: string[] = [];
  let currentLine = '';

  for (let i = 0; i < tokens.length; i++) {
    const { text } = tokens[i];

    if (text === '\n') {
      if (currentLine.trim()) {
        lines.push(indentStr.repeat(indent) + currentLine.trim());
        currentLine = '';
      }
    } else if (text === '{') {
      if (currentLine.trim()) {
        lines.push(indentStr.repeat(indent) + currentLine.trim() + ' {');
        currentLine = '';
      } else {
        if (lines.length > 0 && !lines[lines.length - 1].endsWith('{')) {
          lines[lines.length - 1] += ' {';
        } else {
          lines.push(indentStr.repeat(indent) + '{');
        }
      }
      indent++;
    } else if (text === '}') {
      if (currentLine.trim()) {
        lines.push(indentStr.repeat(indent) + currentLine.trim());
        currentLine = '';
      }
      indent = Math.max(0, indent - 1);
      lines.push(indentStr.repeat(indent) + '}');
    } else if (text === ';') {
      currentLine += ';';
      lines.push(indentStr.repeat(indent) + currentLine.trim());
      currentLine = '';
    } else {
      if (text.startsWith('#include')) {
        if (currentLine.trim()) {
          lines.push(indentStr.repeat(indent) + currentLine.trim());
          currentLine = '';
        }
        lines.push(text);
        lines.push('');
      } else {
        const parts = text.split(/("[^"\\]*(?:\\.[^"\\]*)*"|'[^'\\]*(?:\\.[^'\\]*)*')/g);
        const cleanedText = parts.map((part, idx) => {
          if (idx % 2 === 1) return part;
          return part
            .replace(/\bif\s*\(/g, 'if (')
            .replace(/\bfor\s*\(/g, 'for (')
            .replace(/\bwhile\s*\(/g, 'while (')
            .replace(/\belse\s+if\s*\(/g, 'else if (')
            .replace(/\belse\s*\{/g, 'else {')
            .replace(/,\s*/g, ', ')
            .replace(/\s+/g, ' ');
        }).join('');

        if (currentLine) {
          currentLine += ' ' + cleanedText.trim();
        } else {
          currentLine = cleanedText.trim();
        }
      }
    }
  }

  if (currentLine.trim()) {
    lines.push(indentStr.repeat(indent) + currentLine.trim());
  }

  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * Syntax highlighter for C lines
 */
function highlightSyntax(line: string) {
  if (!line) return <span>&nbsp;</span>;

  // Handle include lines
  if (line.trim().startsWith('#include')) {
    const parts = line.split(/(<[^>]+>|"[^"]+")/);
    return (
      <>
        <span className="text-pink-400 font-semibold">{parts[0]}</span>
        {parts[1] && <span className="text-emerald-400">{parts[1]}</span>}
        {parts[2] && <span>{parts[2]}</span>}
      </>
    );
  }

  // Handle line comments
  if (line.trim().startsWith('//')) {
    return <span className="text-muted-foreground/60 italic">{line}</span>;
  }

  // Tokenize line into strings, keywords, numbers, and identifiers
  const regex = /("[^"\\]*(?:\\.[^"\\]*)*"|'[^'\\]*(?:\\.[^'\\]*)*'|\b(?:int|long|float|double|char|void|bool|unsigned|signed|short)\b|\b(?:if|else|for|while|do|return|break|continue|switch|case|default|sizeof|struct|typedef)\b|\b(?:printf|scanf|main|malloc|free|abs|strlen|strcmp)\b|\b\d+\b|\/\/.*$)/g;

  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(<span key={lastIndex}>{line.slice(lastIndex, match.index)}</span>);
    }
    const token = match[0];
    if (token.startsWith('"') || token.startsWith("'")) {
      parts.push(<span key={match.index} className="text-emerald-400">{token}</span>);
    } else if (token.startsWith('//')) {
      parts.push(<span key={match.index} className="text-muted-foreground/60 italic">{token}</span>);
    } else if (/^(int|long|float|double|char|void|bool|unsigned|signed|short)$/.test(token)) {
      parts.push(<span key={match.index} className="text-cyan-400 font-medium">{token}</span>);
    } else if (/^(if|else|for|while|do|return|break|continue|switch|case|default|sizeof|struct|typedef)$/.test(token)) {
      parts.push(<span key={match.index} className="text-purple-400 font-semibold">{token}</span>);
    } else if (/^(printf|scanf|main|malloc|free|abs|strlen|strcmp)$/.test(token)) {
      parts.push(<span key={match.index} className="text-blue-400">{token}</span>);
    } else if (/^\d+$/.test(token)) {
      parts.push(<span key={match.index} className="text-amber-400">{token}</span>);
    } else {
      parts.push(<span key={match.index}>{token}</span>);
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    parts.push(<span key={lastIndex}>{line.slice(lastIndex)}</span>);
  }

  return parts;
}

export function AIFeedbackPanel({
  feedback,
  isAnalyzing,
  optimalSolution,
  mode
}: AIFeedbackPanelProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({});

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

  const hasTopLevelApproach = feedback.some(
    f => f.category?.toLowerCase() === 'approach'
  );

  // Check if we have an optimal solution to display
  const rawOptimalCode = optimalSolution?.code || feedback.find(f => isFeedbackMessage(f.message) && f.message.optimalCode)?.message as any;
  const optimalCodeString = typeof rawOptimalCode === 'string' ? rawOptimalCode : (rawOptimalCode?.optimalCode || optimalSolution?.code || '');
  const formattedOptimalCode = formatCCode(optimalCodeString);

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
                    <p className="text-sm font-medium text-foreground/90">{String(item.message)}</p>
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
                        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-background/40 border border-border/40">
                          <MessageSquare className="w-4 h-4 text-violet-400 mt-0.5 flex-shrink-0" />
                          <p className="text-sm font-medium text-foreground/90 leading-relaxed">{msgObj.intro}</p>
                        </div>
                      )}

                      {/* Approach: ONLY show if not already displayed as a standalone top-level card */}
                      {msgObj.approach && !hasTopLevelApproach && (
                        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-blue-500/5 border border-blue-500/20">
                          <Target className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Approach</span>
                            <p className="text-sm text-blue-300/90 mt-1">{msgObj.approach}</p>
                          </div>
                        </div>
                      )}

                      {/* Why Failed */}
                      {msgObj.whyFailed && msgObj.whyFailed.length > 0 && (
                        <div className="rounded-xl border border-red-500/25 bg-red-500/5 p-4 space-y-2.5">
                          <div className="flex items-center gap-2 text-red-400 font-medium">
                            <X className="w-4 h-4" />
                            <span className="text-sm font-semibold">Why your code failed</span>
                          </div>
                          <ul className="space-y-1.5 pl-1">
                            {msgObj.whyFailed.map((f, i) => (
                              <motion.li
                                key={i}
                                className="flex items-start gap-2 text-sm text-red-300/90 leading-relaxed"
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                              >
                                <span className="text-red-400 mt-1 font-bold">•</span>
                                <span>{f}</span>
                              </motion.li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Fix */}
                      {msgObj.fix && msgObj.fix.length > 0 && (
                        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4 space-y-2.5">
                          <div className="flex items-center gap-2 text-emerald-400 font-medium">
                            <Wrench className="w-4 h-4" />
                            <span className="text-sm font-semibold">How to fix it</span>
                          </div>
                          <ul className="space-y-2 pl-1">
                            {msgObj.fix.map((f, i) => (
                              <motion.li
                                key={i}
                                className="flex items-start gap-2.5 text-sm text-emerald-300/95 leading-relaxed font-mono text-xs sm:text-sm"
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                              >
                                <CheckCircle className="w-4 h-4 mt-0.5 text-emerald-400 flex-shrink-0" />
                                <span>{f}</span>
                              </motion.li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Better Approach */}
                      {msgObj.betterApproach && (
                        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
                          <TrendingUp className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Better Approach</span>
                            <p className="text-sm text-amber-300/90 mt-1 leading-relaxed">{msgObj.betterApproach}</p>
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

      {/* Dedicated Optimal Solution Section */}
      {formattedOptimalCode && (
        <motion.div
          variants={staggerItem}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-6"
        >
          <Card className="overflow-hidden border border-blue-500/30 bg-gradient-to-br from-blue-950/20 via-background to-purple-950/20 shadow-xl backdrop-blur-sm">
            {/* Header */}
            <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 border-b border-border/50 bg-muted/20">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 text-blue-400 shadow-inner">
                  <Zap className="w-5 h-5 text-blue-400 fill-blue-400/20" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-base text-foreground tracking-tight">Optimal Solution</h4>
                    <Badge variant="outline" className="text-[11px] font-semibold bg-blue-500/10 text-blue-300 border-blue-500/30">
                      Standard C Reference
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Verified optimal algorithm with target time and space efficiency
                  </p>
                </div>
              </div>

              {/* Actions & Badges */}
              <div className="flex items-center gap-2 flex-wrap">
                {optimalSolution?.timeComplexity && (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-semibold text-blue-300">
                    <Clock className="w-3.5 h-3.5 text-blue-400" />
                    <span>Time: {optimalSolution.timeComplexity}</span>
                  </div>
                )}
                {optimalSolution?.spaceComplexity && (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-xs font-semibold text-purple-300">
                    <HardDrive className="w-3.5 h-3.5 text-purple-400" />
                    <span>Space: {optimalSolution.spaceComplexity}</span>
                  </div>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopy(formattedOptimalCode, 999)}
                  className="h-8 px-3 text-xs border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-300 transition-colors"
                >
                  {copiedIndex === 999 ? (
                    <>
                      <Check className="w-3.5 h-3.5 mr-1.5 text-green-400" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 mr-1.5" />
                      Copy Code
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Code Window Box */}
            <div className="p-4 sm:p-5">
              <div className="rounded-xl overflow-hidden border border-border/60 bg-[#0d1117] shadow-2xl">
                {/* Window Chrome */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-[#161b22] border-b border-border/40 select-none">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                      <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                      <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
                    </div>
                    <div className="ml-2 flex items-center gap-1.5 text-xs text-muted-foreground/80 font-mono font-medium">
                      <FileCode className="w-3.5 h-3.5 text-blue-400" />
                      <span>optimal_solution.c</span>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-muted-foreground/60">
                    {formattedOptimalCode.split('\n').length} lines
                  </span>
                </div>

                {/* Code Lines with Line Numbers */}
                <div className="p-4 overflow-x-auto max-h-[460px] font-mono text-xs sm:text-sm leading-relaxed">
                  <table className="w-full border-collapse">
                    <tbody>
                      {formattedOptimalCode.split('\n').map((line, idx) => (
                        <tr key={idx} className="hover:bg-white/[0.03] transition-colors">
                          <td className="pr-4 text-right select-none text-muted-foreground/40 font-mono text-xs w-8 align-top">
                            {idx + 1}
                          </td>
                          <td className="whitespace-pre text-[#c9d1d9] font-mono pl-1">
                            {highlightSyntax(line)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}