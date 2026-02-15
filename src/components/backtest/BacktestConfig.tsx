"use client";

import { useState, useEffect } from "react";
import type { Strategy } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

const TIMEFRAMES = [
  { value: "1m", label: "1 Minute" },
  { value: "5m", label: "5 Minutes" },
  { value: "15m", label: "15 Minutes" },
  { value: "1h", label: "1 Hour" },
  { value: "4h", label: "4 Hours" },
  { value: "1d", label: "1 Day" },
  { value: "1w", label: "1 Week" },
];

interface BacktestConfigProps {
  strategies: Strategy[];
  onRun: (config: {
    symbol: string;
    timeframe: string;
    startDate: string;
    endDate: string;
    strategyId: number;
    initialCapital: number;
  }) => void;
  isRunning: boolean;
}

export function BacktestConfig({
  strategies,
  onRun,
  isRunning,
}: BacktestConfigProps) {
  const [symbol, setSymbol] = useState("AAPL");
  const [timeframe, setTimeframe] = useState("1d");
  const [startDate, setStartDate] = useState("2024-01-01");
  const [endDate, setEndDate] = useState("2024-12-31");
  const [strategyId, setStrategyId] = useState<number>(0);
  const [initialCapital, setInitialCapital] = useState(10000);

  // Auto-select first strategy when strategies load
  useEffect(() => {
    if (strategies.length > 0 && strategyId === 0) {
      setStrategyId(strategies[0].id);
    }
  }, [strategies, strategyId]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!symbol || !startDate || !endDate || !strategyId) return;
    onRun({
      symbol: symbol.toUpperCase(),
      timeframe,
      startDate,
      endDate,
      strategyId,
      initialCapital,
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Simulation Config</CardTitle>
        <CardDescription>
          Set up your backtest parameters and run the simulation.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="symbol">Symbol</Label>
              <Select
                id="symbol"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
              >
                <option value="AAPL">AAPL</option>
                <option value="BTCUSD">BTCUSD</option>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="timeframe">Timeframe</Label>
              <Select
                id="timeframe"
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
              >
                {TIMEFRAMES.map((tf) => (
                  <option key={tf.value} value={tf.value}>
                    {tf.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start-date">Start Date</Label>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="end-date">End Date</Label>
              <Input
                id="end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="strategy-select">Strategy</Label>
              <Select
                id="strategy-select"
                value={strategyId}
                onChange={(e) => setStrategyId(Number(e.target.value))}
              >
                {strategies.length === 0 ? (
                  <option value={0} disabled>
                    No strategies available
                  </option>
                ) : (
                  strategies.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))
                )}
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="initial-capital">Initial Capital ($)</Label>
              <Input
                id="initial-capital"
                type="number"
                min={1}
                step={100}
                value={initialCapital}
                onChange={(e) => setInitialCapital(Number(e.target.value))}
              />
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button
            type="submit"
            disabled={isRunning || !symbol || !startDate || !endDate || !strategyId}
            className="w-full"
          >
            {isRunning ? "Simulating..." : "Run Simulation"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
