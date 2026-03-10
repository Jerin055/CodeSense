// ScoreDisplay.tsx
import { useState } from "react";
import { Card } from "./ui/card";
import {
  Trophy,
  TrendingUp,
  CheckCircle,
  Zap,
  Eye,
  ChevronDown
} from "lucide-react";
import { Progress } from "./ui/progress";

interface ScoreDisplayProps {
  score: number;
  breakdown?: {
    correctness: number;
    efficiency: number;
    codeQuality: number;
  };
}

export function ScoreDisplay({ score, breakdown }: ScoreDisplayProps) {
  const [showDetails, setShowDetails] = useState(false);

  const getScoreColor = (score: number) => {
    if (score >= 8) return "text-success";
    if (score >= 6) return "text-warning";
    return "text-destructive";
  };

  const getGlowClass = (score: number) => {
    if (score >= 8) return "glow-accent";
    if (score >= 6) return "glow-primary";
    return "";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 8) return "Excellent (Optimal)";
    if (score >= 6) return "Good (Can be optimized)";
    if (score >= 4) return "Fair (Correct but weak)";
    return "Poor (Needs improvement)";
  };

  /* REAL loss calculation from backend numbers */
  const getLossReasons = () => {
    if (!breakdown) return [];

    const reasons: string[] = [];

    if (breakdown.correctness < 10) {
      reasons.push(
        `Correctness: lost ${10 - breakdown.correctness} marks`
      );
    }

    if (breakdown.efficiency < 10) {
      reasons.push(
        `Optimization: lost ${10 - breakdown.efficiency} marks`
      );
    }

    if (breakdown.codeQuality < 10) {
      reasons.push(
        `Readability: lost ${10 - breakdown.codeQuality} marks`
      );
    }

    return reasons;
  };

  const lossReasons = getLossReasons();

  return (
    <Card
      className={`p-8 border-border/50 bg-gradient-to-br from-card/60 to-muted/20 backdrop-blur-xl ${getGlowClass(
        score
      )}`}
    >
      {/* HEADER (CLICKABLE) */}
      <div
        className="flex items-center justify-between mb-4 cursor-pointer"
        onClick={() => setShowDetails(!showDetails)}
      >
        <div className="flex items-center gap-2">
          <Trophy className="w-6 h-6 text-accent" />
          <h3 className="text-2xl font-semibold tracking-tight">
            Performance Score
          </h3>
        </div>

        <div className="flex items-center gap-2 text-muted-foreground">
          <TrendingUp className="w-5 h-5" />
          <ChevronDown
            className={`w-4 h-4 transition-transform ${
              showDetails ? "rotate-180" : ""
            }`}
          />
        </div>
      </div>

      {/* MAIN SCORE */}
      <div className="flex items-baseline gap-3 mb-2">
        <div className={`text-6xl font-bold ${getScoreColor(score)}`}>
          {score.toFixed(1)}
        </div>
        <div className="text-3xl text-muted-foreground">/10</div>
      </div>

      <p className="text-sm text-muted-foreground mb-4">
        {getScoreLabel(score)}
      </p>

      {/* EXPANDABLE PANEL */}
      {showDetails && breakdown && (
        <div className="mt-6 space-y-4">
          <div className="rounded-lg border border-muted/40 bg-muted/10 p-4">
            <p className="font-semibold mb-2">
              🔍 Where you lost marks
            </p>

            {lossReasons.length === 0 ? (
              <p className="text-success">
                Perfect score — no deductions 🎉
              </p>
            ) : (
              <ul className="list-disc list-inside space-y-1 text-sm">
                {lossReasons.map((reason, i) => (
                  <li key={i}>{reason}</li>
                ))}
              </ul>
            )}
          </div>

          {/* BARS */}
          <div className="space-y-5">
            <div>
              <div className="flex justify-between items-center text-sm mb-2">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-success" />
                  <span className="font-medium">Correctness</span>
                </div>
                <span className="font-semibold">
                  {breakdown.correctness}/10
                </span>
              </div>
              <Progress
                value={breakdown.correctness * 10}
                className="h-2"
              />
            </div>

            <div>
              <div className="flex justify-between items-center text-sm mb-2">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-warning" />
                  <span className="font-medium">Optimization</span>
                </div>
                <span className="font-semibold">
                  {breakdown.efficiency}/10
                </span>
              </div>
              <Progress
                value={breakdown.efficiency * 10}
                className="h-2"
              />
            </div>

            <div>
              <div className="flex justify-between items-center text-sm mb-2">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-primary" />
                  <span className="font-medium">Readability</span>
                </div>
                <span className="font-semibold">
                  {breakdown.codeQuality}/10
                </span>
              </div>
              <Progress
                value={breakdown.codeQuality * 10}
                className="h-2"
              />
            </div>
          </div>
        </div>
      )}

      {!showDetails && (
        <p className="text-xs text-muted-foreground mt-4 text-center">
          Click the arrow to see where marks were lost
        </p>
      )}
    </Card>
  );
}
