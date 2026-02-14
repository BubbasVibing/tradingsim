"use client";

import Link from "next/link";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TradingChart } from "@/components/charts/TradingChart";
import { useEvents } from "@/hooks/useEvents";
import { useStrategies } from "@/hooks/useStrategies";
import { useOHLCVData } from "@/hooks/useOHLCVData";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, Calendar, TrendingUp, PlayCircle } from "lucide-react";
import { formatDate } from "@/lib/utils/formatters";
import type { SavedBacktestResult } from "@/types";

export default function DashboardPage() {
  const { events, isLoading: eventsLoading } = useEvents();
  const { strategies, isLoading: strategiesLoading } = useStrategies();
  const { data: results = [] } = useQuery<SavedBacktestResult[]>({
    queryKey: ["backtest-results"],
    queryFn: async () => {
      const res = await fetch("/api/results");
      if (!res.ok) throw new Error("Failed to fetch results");
      return res.json();
    },
  });

  const { data: ohlcvData } = useOHLCVData({
    symbol: "BTCUSD",
    timeframe: "1d",
    year: 2024,
  });

  const isLoading = eventsLoading || strategiesLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="h-4 w-24 animate-pulse rounded bg-muted" />
              </CardHeader>
              <CardContent>
                <div className="h-8 w-16 animate-pulse rounded bg-muted" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const recentEvents = events.slice(-5).reverse();
  const recentStrategies = strategies.slice(-5).reverse();

  const backtestCount = results.length;
  const avgReturn =
    results.length > 0
      ? results.reduce((sum, r) => sum + r.totalReturn, 0) / results.length
      : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="flex items-center gap-2">
          <Link href="/strategies/new">
            <Button variant="outline" size="sm">
              New Strategy
            </Button>
          </Link>
          <Link href="/backtest">
            <Button variant="outline" size="sm">
              Run Backtest
            </Button>
          </Link>
          <Link href="/events">
            <Button variant="outline" size="sm">
              Add Event
            </Button>
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Strategies
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{strategies.length}</div>
            <p className="text-xs text-muted-foreground">
              Trading strategies configured
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{events.length}</div>
            <p className="text-xs text-muted-foreground">
              Economic events tracked
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Backtests Run</CardTitle>
            <PlayCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{backtestCount}</div>
            <p className="text-xs text-muted-foreground">
              Total simulations executed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Return</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {avgReturn !== null
                ? `${(avgReturn * 100).toFixed(1)}%`
                : "--"}
            </div>
            <p className="text-xs text-muted-foreground">
              Average backtest return
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Market Overview Chart */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Market Overview - BTCUSD</CardTitle>
            <Link href="/backtest">
              <Button variant="outline" size="sm">
                Run Backtest
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {ohlcvData.length > 0 ? (
            <TradingChart
              data={ohlcvData}
              height={400}
              eventMarkers={events.map((e) => ({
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
          ) : (
            <div className="flex items-center justify-center py-12">
              <p className="text-muted-foreground">Loading chart data...</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Events */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Recent Events</CardTitle>
              <Link href="/events">
                <Button variant="ghost" size="sm">
                  View all
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {recentEvents.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No events yet. Add your first economic event to get started.
              </p>
            ) : (
              <div className="space-y-3">
                {recentEvents.map((event) => (
                  <div
                    key={event.id}
                    className="flex items-center justify-between rounded-md border p-3"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {event.description}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {event.type} - Impact: {event.impactScore}/10
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(event.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Strategies */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Recent Strategies</CardTitle>
              <Link href="/strategies">
                <Button variant="ghost" size="sm">
                  View all
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {recentStrategies.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No strategies yet. Create your first trading strategy to get
                started.
              </p>
            ) : (
              <div className="space-y-3">
                {recentStrategies.map((strategy) => (
                  <div
                    key={strategy.id}
                    className="flex items-center justify-between rounded-md border p-3"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {strategy.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {strategy.rules.length}{" "}
                        {strategy.rules.length === 1 ? "rule" : "rules"}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(strategy.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
