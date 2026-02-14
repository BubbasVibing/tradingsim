import type { Strategy } from "@/types";

export const DEMO_STRATEGIES: Strategy[] = [
  {
    id: 1,
    name: "RSI Mean Reversion",
    description:
      "Buy when RSI drops below 30 (oversold), sell when RSI rises above 70 (overbought)",
    rules: [
      {
        id: "rule-1",
        indicator: { type: "RSI", params: { period: 14 }, label: "RSI(14)" },
        operator: "<",
        value: 30,
        action: "BUY",
        size: 0.1,
        stopLoss: 5,
        takeProfit: 10,
      },
      {
        id: "rule-2",
        indicator: { type: "RSI", params: { period: 14 }, label: "RSI(14)" },
        operator: ">",
        value: 70,
        action: "SELL",
        size: 1.0,
      },
    ],
    isActive: true,
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: 2,
    name: "SMA Crossover",
    description:
      "Buy when the 20-period SMA crosses above the 50-period SMA, sell on the reverse crossover",
    rules: [
      {
        id: "rule-3",
        indicator: { type: "SMA", params: { period: 20 }, label: "SMA(20)" },
        operator: "CROSSES_ABOVE",
        value: { type: "SMA", params: { period: 50 }, label: "SMA(50)" },
        action: "BUY",
        size: 0.15,
        stopLoss: 3,
        takeProfit: 8,
      },
      {
        id: "rule-4",
        indicator: { type: "SMA", params: { period: 20 }, label: "SMA(20)" },
        operator: "CROSSES_BELOW",
        value: { type: "SMA", params: { period: 50 }, label: "SMA(50)" },
        action: "SELL",
        size: 1.0,
      },
    ],
    isActive: true,
    createdAt: "2024-02-01T14:30:00Z",
    updatedAt: "2024-02-01T14:30:00Z",
  },
];

export function getDemoStrategyById(id: number): Strategy | undefined {
  return DEMO_STRATEGIES.find((s) => s.id === id);
}
