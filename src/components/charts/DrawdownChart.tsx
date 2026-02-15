"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import type { EquityPoint } from "@/types";
import { formatPercent, formatTimestamp } from "@/lib/utils/formatters";
import { cn } from "@/lib/utils";

interface DrawdownChartProps {
  equityCurve: EquityPoint[];
  height?: number;
  className?: string;
}

export function DrawdownChart({
  equityCurve,
  height = 250,
  className,
}: DrawdownChartProps) {
  if (equityCurve.length === 0) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-lg border bg-card p-6 text-muted-foreground",
          className
        )}
        style={{ height }}
      >
        No drawdown data available
      </div>
    );
  }

  // Drawdown values should be negative for the chart (convention: 0% at top, deeper drawdown below)
  const chartData = equityCurve.map((point) => ({
    timestamp: point.timestamp,
    drawdown: point.drawdown <= 0 ? point.drawdown : -point.drawdown,
  }));

  return (
    <div className={cn("rounded-lg border bg-card p-4", className)}>
      <h3 className="mb-3 text-sm font-medium text-muted-foreground">
        Drawdown
      </h3>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart
          data={chartData}
          margin={{ top: 5, right: 20, bottom: 5, left: 10 }}
        >
          <defs>
            <linearGradient id="drawdownGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" stopOpacity={0.05} />
              <stop offset="100%" stopColor="#ef4444" stopOpacity={0.3} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.04)" />
          <XAxis
            dataKey="timestamp"
            tickFormatter={(ts: number) => formatTimestamp(ts)}
            stroke="#525252"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: "#1a1a1a" }}
          />
          <YAxis
            tickFormatter={(val: number) => formatPercent(val)}
            stroke="#525252"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: "#1a1a1a" }}
            width={70}
            domain={["dataMin", 0]}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#121212",
              border: "1px solid #1f1f1f",
              borderRadius: "0.5rem",
              fontSize: "0.75rem",
            }}
            labelFormatter={(ts) => formatTimestamp(Number(ts))}
            formatter={(value) => [formatPercent(Number(value)), "Drawdown"]}
          />
          <Area
            type="monotone"
            dataKey="drawdown"
            stroke="#ef4444"
            strokeWidth={2}
            fill="url(#drawdownGradient)"
            dot={false}
            activeDot={{ r: 4, fill: "#ef4444", stroke: "#0a0a0a", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
