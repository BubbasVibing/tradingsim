"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { MetricsPanel } from "@/components/backtest/MetricsPanel";
import { ResultsTable } from "@/components/backtest/ResultsTable";
import type { SavedBacktestResult } from "@/types";

export default function BacktestResultPage() {
  const params = useParams<{ id: string }>();
  const [result, setResult] = useState<SavedBacktestResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchResult() {
      try {
        setIsLoading(true);
        setError(null);
        const res = await fetch(`/api/results/${params.id}`);
        if (!res.ok) {
          throw new Error(
            res.status === 404
              ? "Backtest result not found"
              : `Failed to fetch result: ${res.statusText}`
          );
        }
        const data: SavedBacktestResult = await res.json();
        setResult(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "An unexpected error occurred"
        );
      } finally {
        setIsLoading(false);
      }
    }

    if (params.id) {
      fetchResult();
    }
  }, [params.id]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Backtest Result</h1>
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Loading result...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Backtest Result</h1>
        <div className="rounded-md border border-destructive/50 bg-destructive/10 p-6 text-center">
          <p className="text-destructive">{error}</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Backtest Result</h1>
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Result not found.</p>
        </div>
      </div>
    );
  }

  const metrics = {
    totalReturn: result.totalReturn,
    annualizedReturn: 0,
    sharpeRatio: result.sharpeRatio,
    sortinoRatio: result.sortinoRatio,
    maxDrawdown: result.maxDrawdown,
    maxDrawdownDuration: 0,
    winRate: result.winRate,
    profitFactor: result.profitFactor,
    totalTrades: result.totalTrades,
    winningTrades: result.winningTrades,
    losingTrades: result.losingTrades,
    avgWin: result.avgWin,
    avgLoss: result.avgLoss,
    avgHoldingPeriod: 0,
    expectancy: 0,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Backtest Result</h1>
        <p className="mt-1 text-muted-foreground">
          {result.symbol} - {result.timeframe} | {result.startDate} to{" "}
          {result.endDate}
        </p>
      </div>

      <MetricsPanel metrics={metrics} />
      <ResultsTable trades={[]} />
    </div>
  );
}
