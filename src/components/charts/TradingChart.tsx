"use client";

import { useEffect, useRef } from "react";
import {
  createChart,
  type IChartApi,
  type ISeriesApi,
  type CandlestickData,
  type UTCTimestamp,
  type SeriesMarker,
  type Time,
} from "lightweight-charts";
import type { OHLCVBar } from "@/types";
import { cn } from "@/lib/utils";

export interface TradeMarker {
  time: number;
  position: "aboveBar" | "belowBar";
  color: string;
  shape: "arrowUp" | "arrowDown";
  text: string;
}

interface TradingChartProps {
  data: OHLCVBar[];
  eventMarkers?: Array<{ time: number; label: string; color: string }>;
  height?: number;
  className?: string;
  // Animation mode
  animationData?: OHLCVBar[] | null;
  tradeMarkers?: TradeMarker[] | null;
  onAnimationComplete?: () => void;
  onAnimationProgress?: (pct: number) => void;
}

export function TradingChart({
  data,
  eventMarkers,
  height = 500,
  className,
  animationData,
  tradeMarkers,
  onAnimationComplete,
  onAnimationProgress,
}: TradingChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);

  // Animation refs
  const animationFrameRef = useRef<number | null>(null);
  const currentBarIndexRef = useRef(0);
  const animationStartTimeRef = useRef(0);

  // Stable callback refs to avoid re-triggering animation effect
  const onCompleteRef = useRef(onAnimationComplete);
  onCompleteRef.current = onAnimationComplete;
  const onProgressRef = useRef(onAnimationProgress);
  onProgressRef.current = onAnimationProgress;
  const tradeMarkersRef = useRef(tradeMarkers);
  tradeMarkersRef.current = tradeMarkers;

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      height,
      layout: {
        background: { color: "#0a0a0a" },
        textColor: "#737373",
        fontFamily: "ui-monospace, monospace",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: "rgba(255, 255, 255, 0.03)" },
        horzLines: { color: "rgba(255, 255, 255, 0.04)" },
      },
      crosshair: {
        mode: 0,
        vertLine: {
          color: "#a3a3a3",
          style: 2,
          labelBackgroundColor: "#262626",
        },
        horzLine: {
          color: "#a3a3a3",
          style: 2,
          labelBackgroundColor: "#262626",
        },
      },
      rightPriceScale: {
        borderColor: "#1a1a1a",
      },
      timeScale: {
        borderColor: "#1a1a1a",
        timeVisible: true,
      },
    });

    const series = chart.addCandlestickSeries({
      upColor: "#22c55e",
      downColor: "#ef4444",
      borderDownColor: "#ef4444",
      borderUpColor: "#22c55e",
      wickDownColor: "#ef4444",
      wickUpColor: "#22c55e",
    });

    chartRef.current = chart;
    seriesRef.current = series;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width } = entry.contentRect;
        chart.applyOptions({ width });
      }
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [height]);

  // Animation effect — progressively reveal bars
  useEffect(() => {
    if (!animationData || animationData.length === 0 || !seriesRef.current) return;

    const bars = animationData;
    const series = seriesRef.current;
    const chart = chartRef.current;

    // Clear existing data for fresh animation
    series.setData([]);
    series.setMarkers([]);

    // Adaptive timing: target ~10 seconds, clamped 5-15s
    const totalBars = bars.length;
    const durationMs = Math.max(5_000, Math.min(15_000, 10_000));

    const revealedMarkers: SeriesMarker<Time>[] = [];
    const revealedMarkerKeys = new Set<string>();
    currentBarIndexRef.current = 0;
    animationStartTimeRef.current = performance.now();

    function tick(now: number) {
      const elapsed = now - animationStartTimeRef.current;
      const fraction = Math.min(elapsed / durationMs, 1);
      const targetIndex = Math.min(
        Math.floor(fraction * totalBars),
        totalBars - 1
      );

      // Reveal bars from current index to target
      while (currentBarIndexRef.current <= targetIndex) {
        const bar = bars[currentBarIndexRef.current];
        series.update({
          time: (bar.timestamp / 1000) as UTCTimestamp,
          open: bar.open,
          high: bar.high,
          low: bar.low,
          close: bar.close,
        });

        // Add trade markers as they become visible
        const markers = tradeMarkersRef.current;
        if (markers) {
          for (const m of markers) {
            const key = `${m.time}-${m.text}`;
            if (m.time <= bar.timestamp && !revealedMarkerKeys.has(key)) {
              revealedMarkerKeys.add(key);
              revealedMarkers.push({
                time: (m.time / 1000) as UTCTimestamp,
                position: m.position,
                color: m.color,
                shape: m.shape,
                text: m.text,
              });
              revealedMarkers.sort(
                (a, b) => (a.time as number) - (b.time as number)
              );
              series.setMarkers([...revealedMarkers]);
            }
          }
        }

        currentBarIndexRef.current++;
      }

      // Auto-scroll to keep latest bar visible
      chart?.timeScale().scrollToRealTime();

      // Report progress
      onProgressRef.current?.(fraction * 100);

      if (fraction < 1) {
        animationFrameRef.current = requestAnimationFrame(tick);
      } else {
        animationFrameRef.current = null;
        onCompleteRef.current?.();
      }
    }

    animationFrameRef.current = requestAnimationFrame(tick);

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [animationData]);

  // Static data mode — show all data at once (when not animating)
  useEffect(() => {
    // Skip when animation is active
    if (animationData && animationData.length > 0) return;
    if (!seriesRef.current || data.length === 0) return;

    const chartData: CandlestickData[] = data.map((bar) => ({
      time: (bar.timestamp / 1000) as UTCTimestamp,
      open: bar.open,
      high: bar.high,
      low: bar.low,
      close: bar.close,
    }));

    seriesRef.current.setData(chartData);

    if (eventMarkers && eventMarkers.length > 0) {
      const markers: SeriesMarker<Time>[] = eventMarkers.map((m) => ({
        time: (m.time / 1000) as UTCTimestamp,
        position: "aboveBar" as const,
        color: m.color,
        shape: "arrowDown" as const,
        text: m.label,
      }));
      seriesRef.current.setMarkers(
        markers.sort((a, b) => (a.time as number) - (b.time as number))
      );
    }

    chartRef.current?.timeScale().fitContent();
  }, [data, eventMarkers, animationData]);

  return (
    <div
      ref={containerRef}
      className={cn("rounded-lg border bg-card p-2", className)}
    />
  );
}
