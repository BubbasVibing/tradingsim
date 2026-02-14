"use client";

import { useState, useMemo } from "react";
import { BacktestConfig } from "@/components/backtest/BacktestConfig";
import { ProgressIndicator } from "@/components/backtest/ProgressIndicator";
import { MetricsPanel } from "@/components/backtest/MetricsPanel";
import { ResultsTable } from "@/components/backtest/ResultsTable";
import { TradingChart } from "@/components/charts/TradingChart";
import { PerformanceChart } from "@/components/charts/PerformanceChart";
import { DrawdownChart } from "@/components/charts/DrawdownChart";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useBacktest } from "@/hooks/useBacktest";
import { useStrategies } from "@/hooks/useStrategies";
import { useEvents } from "@/hooks/useEvents";
import { useOHLCVData } from "@/hooks/useOHLCVData";
import { useBacktestStore } from "@/store/backtest-store";
import type { BacktestConfig as BacktestConfigType } from "@/types";

export default function BacktestPage() {
  const { runBacktest, isRunning, progress, result, error } = useBacktest();
  const { strategies, isLoading: strategiesLoading } = useStrategies();
  const { events, isLoading: eventsLoading } = useEvents();
  const { currentConfig } = useBacktestStore();
  const [activeTab, setActiveTab] = useState("chart");

  // Derive OHLCV fetch params from the current config
  const ohlcvParams = useMemo(() => {
    if (!currentConfig) return null;
    const year = new Date(currentConfig.startDate).getFullYear();
    return {
      symbol: currentConfig.symbol,
      timeframe: currentConfig.timeframe,
      year,
    };
  }, [currentConfig]);

  const { data: ohlcvData } = useOHLCVData(ohlcvParams);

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

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Backtesting</h1>
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Loading configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Backtesting</h1>

      <div className="grid gap-6 lg:grid-cols-[350px_1fr]">
        {/* Left Sidebar - Config Form */}
        <div className="space-y-4">
          <BacktestConfig
            strategies={strategies}
            onRun={handleRun}
            isRunning={isRunning}
          />
          {error && (
            <div className="rounded-md border border-destructive/50 bg-destructive/10 p-3">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}
        </div>

        {/* Right Side - Charts and Results */}
        <div className="space-y-4">
          {isRunning && <ProgressIndicator progress={progress} />}

          {!isRunning && !result && (
            <div className="flex items-center justify-center rounded-lg border bg-card p-12">
              <div className="text-center">
                <h3 className="text-lg font-medium">No Results Yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Configure and run a backtest to see results here.
                </p>
              </div>
            </div>
          )}

          {result && (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="chart">Chart</TabsTrigger>
                <TabsTrigger value="equity">Equity Curve</TabsTrigger>
                <TabsTrigger value="drawdown">Drawdown</TabsTrigger>
                <TabsTrigger value="trades">Trades</TabsTrigger>
                <TabsTrigger value="metrics">Metrics</TabsTrigger>
              </TabsList>

              <TabsContent value="chart" className="mt-4">
                <TradingChart
                  data={ohlcvData}
                  eventMarkers={events
                    .filter((e) => {
                      if (!currentConfig) return false;
                      const eventTime = new Date(e.timestamp).getTime();
                      const start = new Date(
                        currentConfig.startDate
                      ).getTime();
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
                    }))}
                />
              </TabsContent>

              <TabsContent value="equity" className="mt-4">
                <PerformanceChart equityCurve={result.equityCurve} />
              </TabsContent>

              <TabsContent value="drawdown" className="mt-4">
                <DrawdownChart equityCurve={result.equityCurve} />
              </TabsContent>

              <TabsContent value="trades" className="mt-4">
                <ResultsTable trades={result.trades} />
              </TabsContent>

              <TabsContent value="metrics" className="mt-4">
                <MetricsPanel metrics={result.metrics} />
              </TabsContent>
            </Tabs>
          )}
        </div>
      </div>
    </div>
  );
}
