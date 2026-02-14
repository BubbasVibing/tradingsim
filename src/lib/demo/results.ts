import type { SavedBacktestResult } from "@/types";

export const DEMO_RESULTS: SavedBacktestResult[] = [
  {
    id: 1,
    strategyId: 1,
    symbol: "BTCUSD",
    timeframe: "1d",
    startDate: "2024-01-01",
    endDate: "2024-12-31",
    initialCapital: 100000,
    finalCapital: 112450,
    totalReturn: 0.1245,
    sharpeRatio: 1.32,
    sortinoRatio: 1.87,
    maxDrawdown: 0.0823,
    winRate: 0.58,
    profitFactor: 1.65,
    totalTrades: 24,
    winningTrades: 14,
    losingTrades: 10,
    avgWin: 1890.5,
    avgLoss: -950.25,
    equityCurveUrl: null,
    tradesUrl: null,
    createdAt: "2024-12-15T10:30:00Z",
  },
  {
    id: 2,
    strategyId: 2,
    symbol: "AAPL",
    timeframe: "1d",
    startDate: "2024-01-01",
    endDate: "2024-12-31",
    initialCapital: 100000,
    finalCapital: 108320,
    totalReturn: 0.0832,
    sharpeRatio: 0.95,
    sortinoRatio: 1.22,
    maxDrawdown: 0.0645,
    winRate: 0.52,
    profitFactor: 1.38,
    totalTrades: 18,
    winningTrades: 9,
    losingTrades: 9,
    avgWin: 1620.0,
    avgLoss: -830.0,
    equityCurveUrl: null,
    tradesUrl: null,
    createdAt: "2024-12-20T14:15:00Z",
  },
];

export function getDemoResultById(
  id: number
): SavedBacktestResult | undefined {
  return DEMO_RESULTS.find((r) => r.id === id);
}
