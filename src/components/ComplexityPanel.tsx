import { Card } from './ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';
import { Activity, TrendingUp, Zap, AlertCircle, CheckCircle } from 'lucide-react';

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
  if (score >= 80) return '#22c55e'; // green
  if (score >= 60) return '#eab308'; // yellow
  if (score >= 40) return '#f97316'; // orange
  return '#ef4444'; // red
};

// Get color for metrics bars
const getMetricColor = (value: number): string => {
  if (value >= 80) return '#22c55e';
  if (value >= 60) return '#3b82f6';
  if (value >= 40) return '#f97316';
  return '#ef4444';
};

// Compare user's complexity with optimal complexity
// Returns true if user's solution is optimal or better
const isOptimalEfficiency = (
  userTime: string, 
  optimalTime?: string
): boolean => {
  if (optimalTime === undefined || optimalTime === null || optimalTime === '') return false; // No valid optimal to compare, don't show as optimal
  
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
  
  // User is optimal if their complexity is at or below (better than) optimal
  return userLevel <= optimalLevel;
};


export function ComplexityPanel({ data, isAnalyzing }: ComplexityPanelProps) {
  const chartData = data?.metrics || [];
  const efficiencyScore = data?.efficiencyScore ?? 0;

  // Only show as optimal
  const hasOptimalToCompare = data?.optimalTimeComplexity != null && data?.optimalTimeComplexity !== '';
  const isOptimal = hasOptimalToCompare && data?.timeComplexity
    ? isOptimalEfficiency(data.timeComplexity, data.optimalTimeComplexity)
    : false;

  const getScoreLabel = (score: number, isOptimalFlag: boolean): string => {
    // Only show "Optimal" if both the efficiency is high enough AND it's actually optimal
    if (isOptimalFlag && score >= 80) return 'Optimal';
    if (score >= 80) return 'Good';
    if (score >= 60) return 'Fair';
    return 'Needs Improvement';
  };

  return (
    <Card className="p-6 space-y-6 border-border/50 bg-card/50 backdrop-blur">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold">Complexity Analysis</h3>
        </div>
          {efficiencyScore > 0 && !isAnalyzing && (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-sm text-muted-foreground">Efficiency</div>
                <div className="text-2xl font-bold" style={{ color: getScoreColor(efficiencyScore) }}>
                  {Math.round(efficiencyScore)}%
                </div>
              </div>
              <div 
                className="w-20 h-20 rounded-full flex items-center justify-center border-4 transition-all"
                style={{ 
                  borderColor: getScoreColor(efficiencyScore),
                  backgroundColor: `${getScoreColor(efficiencyScore)}15`
                }}
              >
                <span 
                  className="text-xs font-bold text-center leading-tight"
                  style={{ color: getScoreColor(efficiencyScore) }}
                >
                  {getScoreLabel(efficiencyScore, isOptimal)}
                </span>
              </div>
            </div>
          )}
      </div>

      {isAnalyzing ? (
        <div className="flex items-center justify-center py-12 text-muted-foreground">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <span className="ml-3">Analyzing complexity...</span>
        </div>
      ) : !data ? (
        <div className="text-center py-12 text-muted-foreground">
          No complexity data yet. Run your code to see performance metrics.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Main Complexity Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="p-4 border-border/30 bg-muted/20 hover:bg-muted/30 transition">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Time Complexity</div>
                  <div className="text-2xl font-bold text-primary">{data.timeComplexity}</div>
                </div>
                <TrendingUp className="w-5 h-5 text-muted-foreground" />
              </div>
            </Card>
            <Card className="p-4 border-border/30 bg-muted/20 hover:bg-muted/30 transition">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Space Complexity</div>
                  <div className="text-2xl font-bold text-primary">{data.spaceComplexity}</div>
                </div>
                <Zap className="w-5 h-5 text-muted-foreground" />
              </div>
            </Card>
          </div>

          {/* Performance Metrics Chart */}
          {chartData.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold mb-3 text-muted-foreground">Performance Metrics</h4>
              <div className="h-64 rounded-lg border border-border/20 bg-muted/10 p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 60 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="name" 
                      stroke="hsl(var(--muted-foreground))"
                      style={{ fontSize: '11px' }}
                      angle={-45}
                      textAnchor="end"
                      height={100}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))"
                      domain={[0, 100]}
                      style={{ fontSize: '12px' }}
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '0.5rem',
                      }}
                      formatter={(value: number) => [`${value.toFixed(0)}%`, 'Score']}
                    />
                    <Bar 
                      dataKey="value" 
                      radius={[8, 8, 0, 0]}
                    >
                      {chartData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={getMetricColor(entry.value)} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Recommendations */}
          {!isOptimal && efficiencyScore < 70 && (
            <Card className="p-4 border-l-4 border-l-yellow-500 bg-yellow-500/5 space-y-2">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm">Optimization Recommendations</h4>
                  <ul className="text-sm text-muted-foreground mt-2 space-y-1">
                    {efficiencyScore < 40 && <li>• Consider using more efficient algorithms</li>}
                    {data.timeComplexity.includes("^") && <li>• Try reducing nested loops or using advanced data structures</li>}
                    {data.timeComplexity === "O(2^n)" && <li>• Use dynamic programming or memoization instead of pure recursion</li>}
                    {data.optimalTimeComplexity && (
                      <li>• The optimal solution uses <span className="font-semibold">{data.optimalTimeComplexity}</span> - try to match that!</li>
                    )}
                  </ul>
                </div>
              </div>
            </Card>
          )}

          {isOptimal && efficiencyScore >= 80 && (
            <Card className="p-4 border-l-4 border-l-green-500 bg-green-500/5 space-y-2">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm">Optimal Solution!</h4>
                  <p className="text-sm text-muted-foreground mt-1">Your algorithm matches the optimal complexity.</p>
                </div>
              </div>
            </Card>
          )}
        </div>
      )}
    </Card>
  );
}
