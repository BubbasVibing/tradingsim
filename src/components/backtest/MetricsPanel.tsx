"use client";

import type { BacktestMetrics } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  formatCurrency,
  formatPercent,
  formatNumber,
} from "@/lib/utils/formatters";

export interface MetricsPanelProps {
  metrics: BacktestMetrics;
  initialCapital?: number;
}

interface MetricItem {
  label: string;
  value: string;
  colorize: boolean;
  rawValue: number;
}

export function MetricsPanel({ metrics, initialCapital = 100000 }: MetricsPanelProps) {
  const finalCapital = initialCapital * (1 + metrics.totalReturn);

  const items: MetricItem[] = [
    {
      label: "Total Return",
      value: formatPercent(metrics.totalReturn),
      colorize: true,
      rawValue: metrics.totalReturn,
    },
    {
      label: "Annualized Return",
      value: formatPercent(metrics.annualizedReturn),
      colorize: true,
      rawValue: metrics.annualizedReturn,
    },
    {
      label: "Sharpe Ratio",
      value: formatNumber(metrics.sharpeRatio),
      colorize: true,
      rawValue: metrics.sharpeRatio,
    },
    {
      label: "Sortino Ratio",
      value: formatNumber(metrics.sortinoRatio),
      colorize: true,
      rawValue: metrics.sortinoRatio,
    },
    {
      label: "Max Drawdown",
      value: formatPercent(metrics.maxDrawdown),
      colorize: true,
      rawValue: -Math.abs(metrics.maxDrawdown),
    },
    {
      label: "Win Rate",
      value: formatPercent(metrics.winRate),
      colorize: false,
      rawValue: metrics.winRate,
    },
    {
      label: "Profit Factor",
      value: formatNumber(metrics.profitFactor),
      colorize: true,
      rawValue: metrics.profitFactor - 1,
    },
    {
      label: "Total Trades",
      value: formatNumber(metrics.totalTrades, 0),
      colorize: false,
      rawValue: metrics.totalTrades,
    },
    {
      label: "Avg Win",
      value: formatCurrency(metrics.avgWin),
      colorize: false,
      rawValue: metrics.avgWin,
    },
    {
      label: "Avg Loss",
      value: formatCurrency(metrics.avgLoss),
      colorize: false,
      rawValue: metrics.avgLoss,
    },
    {
      label: "Expectancy",
      value: formatCurrency(metrics.expectancy),
      colorize: true,
      rawValue: metrics.expectancy,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-md border p-4">
        <div className="text-sm text-muted-foreground">
          Initial: {formatCurrency(initialCapital)}
        </div>
        <div
          className={cn(
            "text-lg font-bold tabular-nums",
            metrics.totalReturn >= 0
              ? "text-green-600 dark:text-green-400"
              : "text-red-600 dark:text-red-400"
          )}
        >
          Final: {formatCurrency(finalCapital)}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <Card key={item.label}>
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                {item.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <p
                className={cn(
                  "text-lg font-bold tabular-nums",
                  item.colorize && item.rawValue > 0
                    ? "text-green-600 dark:text-green-400"
                    : item.colorize && item.rawValue < 0
                      ? "text-red-600 dark:text-red-400"
                      : ""
                )}
              >
                {item.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
