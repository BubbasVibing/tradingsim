"use client";

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { TradingChart, type TradeMarker } from "@/components/charts/TradingChart";
import { useEvents } from "@/hooks/useEvents";
import { useStrategies } from "@/hooks/useStrategies";
import { useOHLCVData } from "@/hooks/useOHLCVData";
import { Play, RotateCcw } from "lucide-react";
import { formatDate } from "@/lib/utils/formatters";
import { cn } from "@/lib/utils";
import type { OHLCVBar } from "@/types";

// ── Watchlist tickers ──────────────────────────────────────────
const TICKERS = [
  { symbol: "BTCUSD", name: "Bitcoin" },
  { symbol: "AAPL", name: "Apple" },
  { symbol: "ETHUSD", name: "Ethereum" },
  { symbol: "SPY", name: "S&P 500" },
  { symbol: "TSLA", name: "Tesla" },
];

// Static placeholder prices for tickers without live data
const STATIC_PRICES: Record<string, { price: number; change: number }> = {
  ETHUSD: { price: 3421.85, change: 1.47 },
  SPY: { price: 518.26, change: 0.32 },
  TSLA: { price: 248.91, change: -2.14 },
};

// ── Helpers ────────────────────────────────────────────────────
function generateDemoTradeMarkers(bars: OHLCVBar[]): TradeMarker[] {
  const markers: TradeMarker[] = [];
  if (bars.length < 20) return markers;

  let inPosition = false;
  let entryPrice = 0;
  let consecutiveRed = 0;
  let consecutiveGreen = 0;

  for (let i = 1; i < bars.length; i++) {
    const bar = bars[i];
    const isRed = bar.close < bar.open;

    if (isRed) {
      consecutiveRed++;
      consecutiveGreen = 0;
    } else {
      consecutiveGreen++;
      consecutiveRed = 0;
    }

    if (!inPosition && consecutiveRed >= 3 && i < bars.length - 10) {
      markers.push({
        time: bar.timestamp,
        position: "belowBar",
        color: "#22c55e",
        shape: "arrowUp",
        text: "BUY",
      });
      inPosition = true;
      entryPrice = bar.close;
      consecutiveRed = 0;
    } else if (inPosition) {
      const gain = (bar.close - entryPrice) / entryPrice;
      if (gain >= 0.05 || gain <= -0.03 || consecutiveGreen >= 3) {
        markers.push({
          time: bar.timestamp,
          position: "aboveBar",
          color: "#ef4444",
          shape: "arrowDown",
          text: gain >= 0 ? "SELL +$" : "SELL",
        });
        inPosition = false;
        entryPrice = 0;
        consecutiveGreen = 0;
      }
    }
  }

  return markers;
}

function fmtPrice(price: number): string {
  return price.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// ── Component ──────────────────────────────────────────────────
export default function DashboardPage() {
  const { events, isLoading: eventsLoading } = useEvents();
  const { strategies, isLoading: strategiesLoading } = useStrategies();
  const { data: btcData } = useOHLCVData({ symbol: "BTCUSD", timeframe: "1d", year: 2024 });
  const { data: aaplData } = useOHLCVData({ symbol: "AAPL", timeframe: "1d", year: 2024 });

  const [selectedTicker, setSelectedTicker] = useState("BTCUSD");
  const [simPhase, setSimPhase] = useState<"idle" | "animating" | "complete">("idle");
  const [simProgress, setSimProgress] = useState(0);

  // Compute prices for tickers with real data
  const tickerPrices = useMemo(() => {
    const prices: Record<string, { price: number; change: number }> = {
      ...STATIC_PRICES,
    };
    if (btcData.length > 0) {
      const first = btcData[0].close;
      const last = btcData[btcData.length - 1].close;
      prices.BTCUSD = { price: last, change: ((last - first) / first) * 100 };
    }
    if (aaplData.length > 0) {
      const first = aaplData[0].close;
      const last = aaplData[aaplData.length - 1].close;
      prices.AAPL = { price: last, change: ((last - first) / first) * 100 };
    }
    return prices;
  }, [btcData, aaplData]);

  // Active chart data
  const chartData = useMemo(() => {
    if (selectedTicker === "BTCUSD") return btcData;
    if (selectedTicker === "AAPL") return aaplData;
    return [];
  }, [selectedTicker, btcData, aaplData]);

  const hasChartData = chartData.length > 0;

  const demoTradeMarkers = useMemo(() => {
    if (chartData.length === 0) return null;
    return generateDemoTradeMarkers(chartData);
  }, [chartData]);

  // Event markers filtered to chart data range
  const eventMarkers = useMemo(() => {
    if (chartData.length === 0) return [];
    const rangeStart = chartData[0].timestamp;
    const rangeEnd = chartData[chartData.length - 1].timestamp;
    return events
      .filter((e) => {
        const t = new Date(e.timestamp).getTime();
        return t >= rangeStart && t <= rangeEnd;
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
  }, [events, chartData]);

  const handleSelectTicker = useCallback((symbol: string) => {
    setSelectedTicker(symbol);
    setSimPhase("idle");
    setSimProgress(0);
  }, []);

  const handlePlaySimulation = useCallback(() => {
    if (!hasChartData) return;
    setSimPhase("animating");
    setSimProgress(0);
  }, [hasChartData]);

  const handleAnimationComplete = useCallback(() => {
    setSimPhase("complete");
  }, []);

  const handleReset = useCallback(() => {
    setSimPhase("idle");
    setSimProgress(0);
  }, []);

  const isLoading = eventsLoading || strategiesLoading;

  // ── Loading skeleton ──────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="space-y-3">
        <div className="flex gap-px">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-[52px] flex-1 animate-pulse bg-muted/20 first:rounded-l-md last:rounded-r-md"
            />
          ))}
        </div>
        <div className="h-[480px] animate-pulse rounded-lg bg-muted/10" />
      </div>
    );
  }

  const activePriceData = tickerPrices[selectedTicker];
  const recentEvents = events.slice(-4).reverse();
  const recentStrategies = strategies.slice(-4).reverse();

  return (
    <div className="space-y-3">
      {/* ── Ticker Strip ─────────────────────────────────────── */}
      <div className="flex gap-px overflow-x-auto rounded-md border border-border/30">
        {TICKERS.map((t, idx) => {
          const isActive = t.symbol === selectedTicker;
          const priceData = tickerPrices[t.symbol];
          const isFirst = idx === 0;
          const isLast = idx === TICKERS.length - 1;

          return (
            <button
              key={t.symbol}
              onClick={() => handleSelectTicker(t.symbol)}
              className={cn(
                "flex-1 min-w-[120px] px-3 py-2.5 text-left transition-colors border-r border-border/20 last:border-r-0",
                isFirst && "rounded-l-md",
                isLast && "rounded-r-md",
                isActive
                  ? "bg-primary/[0.06]"
                  : "bg-transparent hover:bg-card/40"
              )}
            >
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "text-[11px] font-semibold tracking-wide",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  {t.symbol}
                </span>
                {priceData && (
                  <span
                    className={cn(
                      "text-[10px] font-mono tabular-nums",
                      priceData.change >= 0
                        ? "text-success"
                        : "text-destructive"
                    )}
                  >
                    {priceData.change >= 0 ? "+" : ""}
                    {priceData.change.toFixed(2)}%
                  </span>
                )}
              </div>
              <div className="mt-1">
                <span
                  className={cn(
                    "font-mono text-[13px] tabular-nums",
                    isActive ? "text-foreground" : "text-foreground/70"
                  )}
                >
                  {priceData ? fmtPrice(priceData.price) : "\u2014"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* ── Chart ────────────────────────────────────────────── */}
      <div className="rounded-lg border border-border/30">
        {/* Header bar */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-border/20">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold tracking-wide">
              {selectedTicker}
            </span>
            {activePriceData && (
              <>
                <span className="font-mono text-sm tabular-nums text-foreground/90">
                  {fmtPrice(activePriceData.price)}
                </span>
                <span
                  className={cn(
                    "font-mono text-xs tabular-nums",
                    activePriceData.change >= 0
                      ? "text-success"
                      : "text-destructive"
                  )}
                >
                  {activePriceData.change >= 0 ? "+" : ""}
                  {activePriceData.change.toFixed(2)}%
                </span>
              </>
            )}
            <span className="text-[11px] text-muted-foreground/60">
              1D
            </span>
            {simPhase === "animating" && (
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-status-blink" />
                <span className="text-[11px] font-medium text-primary tabular-nums">
                  {simProgress.toFixed(0)}%
                </span>
              </div>
            )}
            {simPhase === "complete" && (
              <span className="text-[11px] text-success">Complete</span>
            )}
          </div>

          <div className="flex items-center gap-1">
            {simPhase === "idle" && hasChartData && (
              <Button
                size="sm"
                variant="ghost"
                onClick={handlePlaySimulation}
                className="h-7 gap-1.5 px-2.5 text-[11px] text-muted-foreground hover:text-foreground"
              >
                <Play className="h-3 w-3" />
                Simulate
              </Button>
            )}
            {simPhase === "complete" && (
              <Button
                size="sm"
                variant="ghost"
                onClick={handleReset}
                className="h-7 gap-1.5 px-2.5 text-[11px] text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Chart body */}
        <div className="p-1">
          {hasChartData ? (
            <TradingChart
              data={simPhase === "animating" ? [] : chartData}
              height={440}
              animationData={simPhase === "animating" ? chartData : null}
              tradeMarkers={simPhase !== "idle" ? demoTradeMarkers : null}
              onAnimationComplete={handleAnimationComplete}
              onAnimationProgress={setSimProgress}
              eventMarkers={
                simPhase !== "animating" ? eventMarkers : undefined
              }
            />
          ) : (
            <div className="flex items-center justify-center h-[440px]">
              <p className="text-sm text-muted-foreground">
                No data available for {selectedTicker}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── Bottom panels ────────────────────────────────────── */}
      <div className="grid gap-3 md:grid-cols-2">
        {/* Events */}
        <div className="rounded-lg border border-border/30">
          <div className="flex items-center justify-between px-3 py-2 border-b border-border/20">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Events
            </span>
            <Link
              href="/events"
              className="text-[11px] text-muted-foreground/60 hover:text-foreground transition-colors"
            >
              View all
            </Link>
          </div>
          {recentEvents.length === 0 ? (
            <div className="px-3 py-6 text-center">
              <p className="text-xs text-muted-foreground">
                No events tracked
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/15">
              {recentEvents.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between px-3 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] leading-tight truncate">
                      {event.description}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {event.type} &middot; Impact {event.impactScore}/10
                    </p>
                  </div>
                  <span className="ml-3 text-[11px] text-muted-foreground/60 whitespace-nowrap">
                    {formatDate(event.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Strategies */}
        <div className="rounded-lg border border-border/30">
          <div className="flex items-center justify-between px-3 py-2 border-b border-border/20">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Strategies
            </span>
            <Link
              href="/strategies"
              className="text-[11px] text-muted-foreground/60 hover:text-foreground transition-colors"
            >
              View all
            </Link>
          </div>
          {recentStrategies.length === 0 ? (
            <div className="px-3 py-6 text-center">
              <p className="text-xs text-muted-foreground">
                No strategies configured
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/15">
              {recentStrategies.map((strategy) => (
                <div
                  key={strategy.id}
                  className="flex items-center justify-between px-3 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] leading-tight truncate">
                      {strategy.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {strategy.rules.length}{" "}
                      {strategy.rules.length === 1 ? "rule" : "rules"}
                    </p>
                  </div>
                  <span className="ml-3 text-[11px] text-muted-foreground/60 whitespace-nowrap">
                    {formatDate(strategy.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
