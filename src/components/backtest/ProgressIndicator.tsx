"use client";

import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/utils/formatters";

export interface ProgressIndicatorProps {
  progress: number;
  isRunning?: boolean;
  currentBar?: number;
  totalBars?: number;
}

export function ProgressIndicator({
  progress,
  isRunning = true,
  currentBar,
  totalBars,
}: ProgressIndicatorProps) {
  const percentage = Math.min(Math.max(progress, 0), 100);
  const isComplete = percentage >= 100 && !isRunning;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span
          className={cn(
            "font-medium",
            isComplete
              ? "text-green-600 dark:text-green-400"
              : "text-muted-foreground"
          )}
        >
          {isComplete
            ? "Backtest Complete"
            : isRunning
              ? "Running Backtest..."
              : "Ready"}
        </span>
        <span className="tabular-nums text-muted-foreground">
          {percentage.toFixed(1)}%
        </span>
      </div>

      <Progress value={percentage} />

      {isRunning && currentBar !== undefined && totalBars !== undefined && (
        <p className="text-xs text-muted-foreground">
          Processing bar {formatNumber(currentBar, 0)} of{" "}
          {formatNumber(totalBars, 0)}
        </p>
      )}
    </div>
  );
}
