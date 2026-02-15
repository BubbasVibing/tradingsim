"use client";

import { useState, useMemo, useCallback } from "react";
import { BacktestConfig } from "@/components/backtest/BacktestConfig";
import { ProgressIndicator } from "@/components/backtest/ProgressIndicator";
import { MetricsPanel } from "@/components/backtest/MetricsPanel";
import { ResultsTable } from "@/components/backtest/ResultsTable";
import { TradingChart, type TradeMarker } from "@/components/charts/TradingChart";
import { PerformanceChart } from "@/components/charts/PerformanceChart";
import { DrawdownChart } from "@/components/charts/DrawdownChart";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useBacktest } from "@/hooks/useBacktest";
import { useStrategies } from "@/hooks/useStrategies";
import { useEvents } from "@/hooks/useEvents";
import { useBacktestStore } from "@/store/backtest-store";
import type { BacktestConfig as BacktestConfigType } from "@/types";

export default function BacktestPage() {
  const {
    runBacktest,
    isRunning,
    progress,
    result,
    error,
    animationPhase,
    simulatedBars,
    animationProgress,
    setAnimationPhase,
    setAnimationProgress,
  } = useBacktest();
  const { strategies, isLoading: strategiesLoading } = useStrategies();
  const { events, isLoading: eventsLoading } = useEvents();
  const { currentConfig } = useBacktestStore();
  const [activeTab, setActiveTab] = useState("chart");

  // Build trade markers from completed result
  const tradeMarkers = useMemo((): TradeMarker[] | null => {
    if (!result) return null;
    const markers: TradeMarker[] = [];
    for (const trade of result.trades) {
      // Entry marker
      markers.push({
        time: trade.entryTimestamp,
        position: trade.action === "BUY" || trade.action === "SHORT" ? "belowBar" : "aboveBar",
        color: trade.action === "BUY" ? "#22c55e" : "#ef4444",
        shape: trade.action === "BUY" ? "arrowUp" : "arrowDown",
        text: trade.action,
      });
      // Exit marker
      markers.push({
        time: trade.exitTimestamp,
        position: trade.action === "BUY" ? "aboveBar" : "belowBar",
        color: trade.action === "BUY" ? "#ef4444" : "#22c55e",
        shape: trade.action === "BUY" ? "arrowDown" : "arrowUp",
        text: trade.action === "BUY" ? "SELL" : "COVER",
      });
    }
    return markers;
  }, [result]);

  // Event markers filtered to current config date range
  const eventMarkers = useMemo(() => {
    if (!currentConfig) return [];
    return events
      .filter((e) => {
        const eventTime = new Date(e.timestamp).getTime();
        const start = new Date(currentConfig.startDate).getTime();
        const end = new Date(currentConfig.endDate).getTime();
        return eventTime >= start && eventTime <= end;
      })
      .map((e) => ({
        time: new Date(e.timestamp).getTime(),
        label: e.type,
        color:
          e.impactScore >= 7
            ? "#ef4444"
            : e.impactScore >= 4
              ? "#f59e0b"
              : "#22c55e",
      }));
  }, [events, currentConfig]);

  const handleAnimationComplete = useCallback(() => {
    setAnimationPhase("complete");
  }, [setAnimationPhase]);

  function handleRun(formData: {
    symbol: string;
    timeframe: string;
    startDate: string;
    endDate: string;
    strategyId: number;
    initialCapital: number;
  }) {
    const selectedStrategy = strategies.find(
      (s) => s.id === formData.strategyId
    );
    if (!selectedStrategy) return;

    setActiveTab("chart");

    const config: BacktestConfigType = {
      symbol: formData.symbol,
      timeframe: formData.timeframe,
      startDate: formData.startDate,
      endDate: formData.endDate,
      strategy: selectedStrategy,
      events: events,
      initialCapital: formData.initialCapital,
    };

    runBacktest(config);
  }

  const isLoading = strategiesLoading || eventsLoading;
  const isAnimating = animationPhase === "animating";
  const showChart = isAnimating || animationPhase === "complete";
  const isBusy = isRunning || isAnimating;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Backtesting</h1>
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Loading configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Backtesting</h1>

      <div className="grid gap-6 lg:grid-cols-[350px_1fr]">
        {/* Left Sidebar - Config Form */}
        <div className="space-y-4">
          <BacktestConfig
            strategies={strategies}
            onRun={handleRun}
            isRunning={isBusy}
          />
          {error && (
            <div className="rounded-md border border-destructive/50 bg-destructive/10 p-3">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}
        </div>

        {/* Right Side - Charts and Results */}
        <div className="space-y-4">
          {/* Waiting phase: worker computing */}
          {animationPhase === "waiting" && (
            <ProgressIndicator progress={progress} />
          )}

          {/* Idle: no results */}
          {animationPhase === "idle" && !result && (
            <div className="flex items-center justify-center rounded-lg border bg-card p-12">
              <div className="text-center">
                <h3 className="text-lg font-medium">No Results Yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Configure and run a backtest to see results here.
                </p>
              </div>
            </div>
          )}

          {/* Animating or Complete: show chart and tabs */}
          {showChart && (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="chart">
                  Chart
                  {isAnimating && (
                    <span className="ml-2 inline-flex h-2 w-2 rounded-full bg-primary animate-glow-pulse" />
                  )}
                </TabsTrigger>
                <TabsTrigger value="equity" disabled={isAnimating}>
                  Equity Curve
                </TabsTrigger>
                <TabsTrigger value="drawdown" disabled={isAnimating}>
                  Drawdown
                </TabsTrigger>
                <TabsTrigger value="trades" disabled={isAnimating}>
                  Trades
                </TabsTrigger>
                <TabsTrigger value="metrics" disabled={isAnimating}>
                  Metrics
                </TabsTrigger>
              </TabsList>

              <TabsContent value="chart" className="mt-4 space-y-3">
                {isAnimating && (
                  <div className="flex items-center gap-3 rounded-md border border-border/50 bg-card px-4 py-2">
                    <span className="inline-flex h-2 w-2 rounded-full bg-primary animate-status-blink" />
                    <span className="text-sm font-medium text-primary">
                      Simulating...
                    </span>
                    <span className="ml-auto text-xs tabular-nums text-muted-foreground">
                      {animationProgress.toFixed(0)}%
                    </span>
                  </div>
                )}
                <TradingChart
                  data={
                    animationPhase === "complete" && simulatedBars.length > 0
                      ? simulatedBars
                      : []
                  }
                  animationData={isAnimating ? simulatedBars : null}
                  tradeMarkers={tradeMarkers}
                  onAnimationComplete={handleAnimationComplete}
                  onAnimationProgress={setAnimationProgress}
                  eventMarkers={
                    animationPhase === "complete" ? eventMarkers : undefined
                  }
                />
              </TabsContent>

              <TabsContent value="equity" className="mt-4">
                {result && <PerformanceChart equityCurve={result.equityCurve} />}
              </TabsContent>

              <TabsContent value="drawdown" className="mt-4">
                {result && <DrawdownChart equityCurve={result.equityCurve} />}
              </TabsContent>

              <TabsContent value="trades" className="mt-4">
                {result && <ResultsTable trades={result.trades} />}
              </TabsContent>

              <TabsContent value="metrics" className="mt-4">
                {result && <MetricsPanel metrics={result.metrics} />}
              </TabsContent>
            </Tabs>
          )}
        </div>
      </div>
    </div>
  );
}
