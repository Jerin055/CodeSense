//ScoreDisplay.tsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import {
  Trophy,
  TrendingUp,
  CheckCircle,
  Zap,
  Eye,
  ChevronDown,
  Target,
  Award,
  Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { staggerContainer, staggerItem } from '@/lib/animations';
import { slideUpVariants } from '@/lib/animations';
interface ScoreDisplayProps {
  score: number;
  breakdown?: {
    correctness: number;
    efficiency: number;
    codeQuality: number;
  };
  scoreExplanation?: string[];
}

// Circular Progress Ring Component
function CircularScoreRing({ 
  score, 
  size = 140, 
  strokeWidth = 10,
  isVisible 
}: { 
  score: number; 
  size?: number; 
  strokeWidth?: number;
  isVisible: boolean;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  
  const getScoreColor = (s: number) => {
    if (s >= 8) return '#10b981';
    if (s >= 6) return '#3b82f6';
    if (s >= 4) return '#f59e0b';
    return '#ef4444';
  };
  
  const color = getScoreColor(score);
  const offset = circumference - (score / 10) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      {/* Glow effect */}
      <motion.div
        className="absolute inset-0 rounded-full"
        animate={{
          boxShadow: [
            `0 0 20px ${color}20`,
            `0 0 40px ${color}40`,
            `0 0 20px ${color}20`,
          ]
        }}
        transition={{ duration: 2, repeat: Infinity }}
      />
      
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted/20"
        />
        {/* Progress circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: isVisible ? offset : circumference }}
          transition={{ duration: 1.5, ease: 'easeOut', delay: 0.2 }}
        />
      </svg>
      
      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span 
          className="text-4xl font-bold"
          style={{ color }}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
        >
          {score.toFixed(1)}
        </motion.span>
        <span className="text-sm text-muted-foreground">/ 10</span>
      </div>
    </div>
  );
}

export function ScoreDisplay({ score, breakdown ,scoreExplanation}: ScoreDisplayProps) {
  const [showDetails, setShowDetails] = useState(false);

  const getScoreColor = (s: number) => {
    if (s >= 8) return 'text-green-400';
    if (s >= 6) return 'text-blue-400';
    if (s >= 4) return 'text-amber-400';
    return 'text-red-400';
  };

  const getScoreBgColor = (s: number) => {
    if (s >= 8) return 'bg-green-500/10 border-green-500/30';
    if (s >= 6) return 'bg-blue-500/10 border-blue-500/30';
    if (s >= 4) return 'bg-amber-500/10 border-amber-500/30';
    return 'bg-red-500/10 border-red-500/30';
  };

  const getScoreLabel = (s: number) => {
    if (s >= 8) return 'Excellent';
    if (s >= 6) return 'Good';
    if (s >= 4) return 'Fair';
    return 'Needs Improvement';
  };

  const getScoreIcon = (s: number) => {
    if (s >= 8) return <Award className="w-5 h-5 text-green-400" />;
    if (s >= 6) return <Trophy className="w-5 h-5 text-blue-400" />;
    if (s >= 4) return <Target className="w-5 h-5 text-amber-400" />;
    return <TrendingUp className="w-5 h-5 text-red-400" />;
  };

  const getLossReasons = () => {
    if (!breakdown) return [];
    const reasons: string[] = [];

    if (breakdown.correctness < 10) {
      reasons.push(`Correctness: lost ${(10 - breakdown.correctness).toFixed(1)} marks`);
    }
    if (breakdown.efficiency < 10) {
      reasons.push(`Optimization: lost ${(10 - breakdown.efficiency).toFixed(1)} marks`);
    }
    if (breakdown.codeQuality < 10) {
      reasons.push(`Readability: lost ${(10 - breakdown.codeQuality).toFixed(1)} marks`);
    }
    return reasons;
  };

  const lossReasons = getLossReasons();
if (!breakdown) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={slideUpVariants}
      >
        <Card className="glass-card p-8 text-center">
          <motion.div
            className="w-20 h-20 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4"
            animate={{ 
              boxShadow: [
                '0 0 0 0 rgba(245, 158, 11, 0)',
                '0 0 30px 5px rgba(245, 158, 11, 0.1)',
                '0 0 0 0 rgba(245, 158, 11, 0)',
              ]
            }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Trophy className="w-10 h-10 text-muted-foreground" />
          </motion.div>
          <h3 className="text-lg font-semibold mb-2">No Score Yet</h3>
          <p className="text-sm text-muted-foreground">
            Run your code to see your performance score and breakdown.
          </p>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
    >
      <Card className={cn(
        'glass-card overflow-hidden transition-all duration-300',
        getScoreBgColor(score)
      )}>
        {/* Header */}
        <motion.div 
          variants={staggerItem}
          className="p-6"
        >
          <div 
            className="flex items-center justify-between cursor-pointer"
            onClick={() => setShowDetails(!showDetails)}
          >
            <div className="flex items-center gap-3">
              <div className={cn('p-2 rounded-lg', getScoreBgColor(score))}>
                {getScoreIcon(score)}
              </div>
              <div>
                <h3 className="text-lg font-semibold">Performance Score</h3>
                <p className={cn('text-sm', getScoreColor(score))}>
                  {getScoreLabel(score)}
                </p>
              </div>
            </div>
            <motion.div
              animate={{ rotate: showDetails ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="w-5 h-5 text-muted-foreground" />
            </motion.div>
          </div>

          {/* Circular Score */}
          <div className="flex justify-center py-6">
            <CircularScoreRing score={score} isVisible={true} />
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-3 rounded-lg bg-muted/30">
              <div className="text-2xl font-bold text-green-400">
                {breakdown?.correctness.toFixed(1) || '0'}
              </div>
              <div className="text-xs text-muted-foreground">Correctness</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/30">
              <div className="text-2xl font-bold text-blue-400">
                {breakdown?.efficiency.toFixed(1) || '0'}
              </div>
              <div className="text-xs text-muted-foreground">Efficiency</div>
            </div>
            <div className="text-center p-3 rounded-lg bg-muted/30">
              <div className="text-2xl font-bold text-purple-400">
                {breakdown?.codeQuality.toFixed(1) || '0'}
              </div>
              <div className="text-xs text-muted-foreground">Quality</div>
            </div>
          </div>
        </motion.div>

        {/* Expanded Details */}
        <AnimatePresence>
          {showDetails && breakdown && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden border-t border-border/30"
            >
              <div className="p-6 space-y-6">
                {/* Loss Reasons */}
<div className="rounded-lg bg-muted/30 p-4">
  <div className="flex items-center gap-2 mb-3">
    <Sparkles className="w-4 h-4 text-primary" />
    <span className="font-medium text-sm">Where you lost marks</span>
  </div>

  {lossReasons.length === 0 ? (
    <div className="flex items-center gap-2 text-green-400">
      <CheckCircle className="w-4 h-4" />
      <span className="text-sm">Perfect score — no deductions!</span>
    </div>
  ) : (
    <ul className="space-y-2">
      {lossReasons.map((reason, i) => (
        <motion.li
          key={i}
          className="flex items-center gap-2 text-sm text-muted-foreground"
        >
          <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
          {reason}
        </motion.li>
      ))}
    </ul>
  )}
</div>

{/* 🔥 ADD THIS NEW BLOCK BELOW */}
{scoreExplanation && scoreExplanation.length > 0 && (
  <div className="rounded-lg bg-muted/20 p-4 mt-4">
    <div className="flex items-center gap-2 mb-2">
      <Sparkles className="w-4 h-4 text-blue-400" />
      <span className="font-medium text-sm">Detailed Feedback</span>
    </div>

    <div className="space-y-1">
      {scoreExplanation.map((msg, i) => (
        <div key={i} className="text-sm text-muted-foreground">
          • {msg}
        </div>
      ))}
    </div>
  </div>
)}

                {/* Progress Bars */}
                <div className="space-y-5">
                  {/* Correctness */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span className="text-sm font-medium">Correctness</span>
                      </div>
                      <span className="text-sm font-semibold text-green-400">
                        {breakdown.correctness.toFixed(1)}/10
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${breakdown.correctness * 10}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                      />
                    </div>
                  </div>

                  {/* Efficiency */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-blue-400" />
                        <span className="text-sm font-medium">Optimization</span>
                      </div>
                      <span className="text-sm font-semibold text-blue-400">
                        {breakdown.efficiency.toFixed(1)}/10
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${breakdown.efficiency * 10}%` }}
                        transition={{ duration: 1, delay: 0.4 }}
                      />
                    </div>
                  </div>
                    
                  {/* Code Quality */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        <Eye className="w-4 h-4 text-purple-400" />
                        <span className="text-sm font-medium">Readability</span>
                      </div>
                      <span className="text-sm font-semibold text-purple-400">
                        {breakdown.codeQuality.toFixed(1)}/10
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-purple-500 to-violet-400 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${breakdown.codeQuality * 10}%` }}
                        transition={{ duration: 1, delay: 0.5 }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toggle Hint */}
        {!showDetails && (
          <div className="px-6 pb-4 text-center">
            <span className="text-xs text-muted-foreground">
              Click to see detailed breakdown
            </span>
          </div>
        )}
      </Card>
    </motion.div>
  );
}