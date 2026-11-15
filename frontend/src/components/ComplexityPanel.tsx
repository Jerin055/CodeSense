import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  ReferenceLine
} from 'recharts';
import { 
  Activity, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  HardDrive,
  Target,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { staggerContainer, staggerItem } from '@/lib/animations';
import { SkeletonComplexity } from './loaders/Skeleton';

interface MetricData {
  name: string;
  value: number;
  category?: string;
  label?: string;
}

interface ComplexityData {
  timeComplexity: string;
  spaceComplexity: string;
  optimalTimeComplexity?: string;
  optimalSpaceComplexity?: string;
  executionTime: number;
  memoryUsage: number;
  efficiencyScore?: number;
  metrics?: MetricData[];
}

interface ComplexityPanelProps {
  data: ComplexityData | null;
  isAnalyzing: boolean;
}

// Get color based on efficiency score
const getScoreColor = (score: number): string => {
  if (score >= 80) return '#10b981'; // green
  if (score >= 60) return '#f59e0b'; // yellow
  if (score >= 40) return '#f97316'; // orange
  return '#ef4444'; // red
};

// Get color for metrics bars
const getMetricColor = (value: number): string => {
  if (value >= 80) return '#10b981';
  if (value >= 60) return '#3b82f6';
  if (value >= 40) return '#f97316';
  return '#ef4444';
};

// Compare user's complexity with optimal complexity
const isOptimalEfficiency = (
  userTime: string, 
  optimalTime?: string
): boolean => {
  if (!optimalTime) return false;
  
  const complexityOrder: Record<string, number> = {
    'O(1)': 0,
    'O(log n)': 1,
    'O(√n)': 2,
    'O(n)': 3,
    'O(n log n)': 4,
    'O(n^2)': 5,
    'O(n^3)': 6,
    'O(2^n)': 7,
    'O(n!)': 8
  };
  
  const userLevel = complexityOrder[userTime] ?? 99;
  const optimalLevel = complexityOrder[optimalTime] ?? 99;
  
  return userLevel <= optimalLevel;
};

// Circular Progress Component
function CircularProgress({ 
  value, 
  size = 80, 
  strokeWidth = 8,
  color 
}: { 
  value: number; 
  size?: number; 
  strokeWidth?: number;
  color: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted/30"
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
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-lg font-bold" style={{ color }}>
          {Math.round(value)}%
        </span>
      </div>
    </div>
  );
}

export function ComplexityPanel({ data, isAnalyzing }: ComplexityPanelProps) {
  const chartData = data?.metrics || [];
  const efficiencyScore = data?.efficiencyScore ?? 0;
  const scoreColor = getScoreColor(efficiencyScore);
  
  const hasOptimalToCompare = data?.optimalTimeComplexity != null && data?.optimalTimeComplexity !== '';
  const isOptimal = hasOptimalToCompare && data?.timeComplexity
    ? isOptimalEfficiency(data.timeComplexity, data.optimalTimeComplexity)
    : false;

  const getScoreBadge = (score: number, isOptimalFlag: boolean) => {
    if (isOptimalFlag && score >= 80) {
      return (
        <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
          <CheckCircle className="w-3 h-3 mr-1" />
          Optimal
        </Badge>
      );
    }
    if (score >= 80) {
      return (
        <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
          <Sparkles className="w-3 h-3 mr-1" />
          Excellent
        </Badge>
      );
    }
    if (score >= 60) {
      return (
        <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">
          <TrendingUp className="w-3 h-3 mr-1" />
          Good
        </Badge>
      );
    }
    if (score >= 40) {
      return (
        <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30">
          <Activity className="w-3 h-3 mr-1" />
          Fair
        </Badge>
      );
    }
    return (
      <Badge className="bg-red-500/20 text-red-300 border-red-500/30">
        <AlertCircle className="w-3 h-3 mr-1" />
        Needs Work
      </Badge>
    );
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
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            >
              <Activity className="w-5 h-5 text-primary" />
            </motion.div>
            <div>
              <h3 className="text-lg font-semibold">Complexity Analysis</h3>
              <motion.p 
                className="text-sm text-muted-foreground"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                Calculating metrics...
              </motion.p>
            </div>
          </div>
          <SkeletonComplexity />
        </div>
      </motion.div>
    );
  }

  if (!data) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="h-full"
      >
        <div className="glass-card p-8 h-full flex flex-col items-center justify-center text-center">
          <motion.div
            className="w-20 h-20 rounded-2xl bg-muted/50 flex items-center justify-center mb-6"
            animate={{ 
              boxShadow: [
                '0 0 0 0 rgba(59, 130, 246, 0)',
                '0 0 30px 5px rgba(59, 130, 246, 0.1)',
                '0 0 0 0 rgba(59, 130, 246, 0)',
              ]
            }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <BarChart className="w-10 h-10 text-muted-foreground" />
          </motion.div>
          <h3 className="text-xl font-semibold mb-2">No Complexity Data</h3>
          <p className="text-muted-foreground max-w-sm">
            Run your code to see time and space complexity analysis with performance metrics.
          </p>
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
      {/* Header with Score */}
      <motion.div variants={staggerItem}>
        <Card className="glass-card p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Activity className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold">Complexity Analysis</h3>
                <p className="text-sm text-muted-foreground">
                  Performance metrics and optimization insights
                </p>
              </div>
            </div>
            
            {efficiencyScore > 0 && (
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-sm text-muted-foreground mb-1">Efficiency Score</div>
                  {getScoreBadge(efficiencyScore, isOptimal)}
                </div>
                <CircularProgress 
                  value={efficiencyScore} 
                  color={scoreColor}
                />
              </div>
            )}
          </div>
        </Card>
      </motion.div>

      {/* Complexity Cards */}
      <motion.div variants={staggerItem}>
        <div className="grid grid-cols-2 gap-4">
          {/* Time Complexity */}
          <Card className="glass-card-hover p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl -mr-16 -mt-16" />
            <div className="relative">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 rounded-lg bg-blue-500/10">
                  <Clock className="w-5 h-5 text-blue-400" />
                </div>
                {hasOptimalToCompare && (
                  <Badge 
                    variant="outline" 
                    className={cn(
                      'text-xs',
                      isOptimal 
                        ? 'border-green-500/30 text-green-400 bg-green-500/10' 
                        : 'border-amber-500/30 text-amber-400 bg-amber-500/10'
                    )}
                  >
                    {isOptimal ? 'Optimal' : 'Can Improve'}
                  </Badge>
                )}
              </div>
              <div className="text-sm text-muted-foreground mb-1">Time Complexity</div>
              <div className="text-3xl font-bold text-blue-400 font-mono">
                {data.timeComplexity}
              </div>
              {data.optimalTimeComplexity && (
                <div className="flex items-center gap-2 mt-2 text-xs">
                  <span className="text-muted-foreground">Optimal:</span>
                  <span className={cn(
                    'font-mono',
                    isOptimal ? 'text-green-400' : 'text-amber-400'
                  )}>
                    {data.optimalTimeComplexity}
                  </span>
                </div>
              )}
            </div>
          </Card>

          {/* Space Complexity */}
          <Card className="glass-card-hover p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl -mr-16 -mt-16" />
            <div className="relative">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 rounded-lg bg-purple-500/10">
                  <HardDrive className="w-5 h-5 text-purple-400" />
                </div>
              </div>
              <div className="text-sm text-muted-foreground mb-1">Space Complexity</div>
              <div className="text-3xl font-bold text-purple-400 font-mono">
                {data.spaceComplexity}
              </div>
              {data.optimalSpaceComplexity && (
                <div className="flex items-center gap-2 mt-2 text-xs">
                  <span className="text-muted-foreground">Optimal:</span>
                  <span className="font-mono text-green-400">
                    {data.optimalSpaceComplexity}
                  </span>
                </div>
              )}
            </div>
          </Card>
        </div>
      </motion.div>

      {/* Performance Metrics Chart */}
      {chartData.length > 0 && (
        <motion.div variants={staggerItem}>
          <Card className="glass-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <BarChart className="w-4 h-4 text-muted-foreground" />
              <h4 className="text-sm font-medium text-muted-foreground">Performance Metrics</h4>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.5)" />
                  <XAxis 
                    dataKey="name" 
                    stroke="hsl(var(--muted-foreground))"
                    style={{ fontSize: '11px' }}
                    tickLine={false}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))"
                    domain={[0, 100]}
                    style={{ fontSize: '12px' }}
                    tickLine={false}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '0.5rem',
                      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
                    }}
                    formatter={(value: number) => [`${value.toFixed(0)}%`, 'Score']}
                  />
                  <ReferenceLine y={80} stroke="#10b981" strokeDasharray="3 3" />
                  <Bar 
                    dataKey="value" 
                    radius={[6, 6, 0, 0]}
                    animationDuration={1000}
                  >
                    {chartData.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={getMetricColor(entry.value)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Recommendations */}
      {!isOptimal && efficiencyScore < 70 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-l-4 border-l-amber-500 bg-amber-500/5 p-5">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10">
                <Target className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <h4 className="font-semibold text-amber-400 mb-2">Optimization Recommendations</h4>
                <ul className="space-y-2 text-sm text-amber-300/80">
                  {efficiencyScore < 40 && (
                    <li className="flex items-center gap-2">
                      <ArrowRight className="w-3.5 h-3.5" />
                      Consider using more efficient algorithms
                    </li>
                  )}
                  {data.timeComplexity?.includes('^') && (
                    <li className="flex items-center gap-2">
                      <ArrowRight className="w-3.5 h-3.5" />
                      Try reducing nested loops or using advanced data structures
                    </li>
                  )}
                  {data.timeComplexity === 'O(2^n)' && (
                    <li className="flex items-center gap-2">
                      <ArrowRight className="w-3.5 h-3.5" />
                      Use dynamic programming or memoization instead of pure recursion
                    </li>
                  )}
                  {data.optimalTimeComplexity && (
                    <li className="flex items-center gap-2">
                      <ArrowRight className="w-3.5 h-3.5" />
                      The optimal solution uses <span className="font-mono font-semibold text-amber-400">{data.optimalTimeComplexity}</span> — try to match that!
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {isOptimal && efficiencyScore >= 80 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-l-4 border-l-green-500 bg-green-500/5 p-5 glow-severity-success">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <CheckCircle className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <h4 className="font-semibold text-green-400 mb-1">Optimal Solution!</h4>
                <p className="text-sm text-green-300/80">
                  Your algorithm matches the optimal time complexity. Great job!
                </p>
              </div>
            </div>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}