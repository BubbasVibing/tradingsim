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

interface TradingChartProps {
  data: OHLCVBar[];
  eventMarkers?: Array<{ time: number; label: string; color: string }>;
  height?: number;
  className?: string;
}

export function TradingChart({
  data,
  eventMarkers,
  height = 500,
  className,
}: TradingChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      height,
      layout: {
        background: { color: "transparent" },
        textColor: "#9ca3af",
      },
      grid: {
        vertLines: { color: "#1f2937" },
        horzLines: { color: "#1f2937" },
      },
      crosshair: {
        mode: 0,
      },
      rightPriceScale: {
        borderColor: "#374151",
      },
      timeScale: {
        borderColor: "#374151",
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

  // Update data and markers when they change
  useEffect(() => {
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
  }, [data, eventMarkers]);

  return (
    <div
      ref={containerRef}
      className={cn("rounded-lg border bg-card p-2", className)}
    />
  );
}
