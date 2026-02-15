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
import { formatCurrency, formatTimestamp } from "@/lib/utils/formatters";
import { cn } from "@/lib/utils";

interface PerformanceChartProps {
  equityCurve: EquityPoint[];
  height?: number;
  className?: string;
}

export function PerformanceChart({
  equityCurve,
  height = 350,
  className,
}: PerformanceChartProps) {
  if (equityCurve.length === 0) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-lg border bg-card p-6 text-muted-foreground",
          className
        )}
        style={{ height }}
      >
        No equity data available
      </div>
    );
  }

  return (
    <div className={cn("rounded-lg border bg-card p-4", className)}>
      <h3 className="mb-3 text-sm font-medium text-muted-foreground">
        Equity Curve
      </h3>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart
          data={equityCurve}
          margin={{ top: 5, right: 20, bottom: 5, left: 10 }}
        >
          <defs>
            <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22c55e" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#22c55e" stopOpacity={0.02} />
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
            tickFormatter={(val: number) => formatCurrency(val, 0)}
            stroke="#525252"
            fontSize={11}
            tickLine={false}
            axisLine={{ stroke: "#1a1a1a" }}
            width={80}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#121212",
              border: "1px solid #1f1f1f",
              borderRadius: "0.5rem",
              fontSize: "0.75rem",
            }}
            labelFormatter={(ts) => formatTimestamp(Number(ts))}
            formatter={(value) => [formatCurrency(Number(value)), "Equity"]}
          />
          <Area
            type="monotone"
            dataKey="equity"
            stroke="#22c55e"
            strokeWidth={2}
            fill="url(#equityGradient)"
            dot={false}
            activeDot={{ r: 4, fill: "#22c55e", stroke: "#0a0a0a", strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
