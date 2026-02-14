import type { Trade, EquityPoint, BacktestMetrics } from "@/types";

export function calculateMetrics(
  trades: Trade[],
  equityCurve: EquityPoint[],
  initialCapital: number
): BacktestMetrics {
  if (trades.length === 0) {
    return {
      totalReturn: 0,
      annualizedReturn: 0,
      sharpeRatio: 0,
      sortinoRatio: 0,
      maxDrawdown: 0,
      maxDrawdownDuration: 0,
      winRate: 0,
      profitFactor: 0,
      totalTrades: 0,
      winningTrades: 0,
      losingTrades: 0,
      avgWin: 0,
      avgLoss: 0,
      avgHoldingPeriod: 0,
      expectancy: 0,
    };
  }

  const winningTrades = trades.filter((t) => t.pnl > 0);
  const losingTrades = trades.filter((t) => t.pnl <= 0);

  const totalWins = winningTrades.reduce((sum, t) => sum + t.pnl, 0);
  const totalLosses = Math.abs(losingTrades.reduce((sum, t) => sum + t.pnl, 0));

  const finalEquity =
    equityCurve.length > 0
      ? equityCurve[equityCurve.length - 1].equity
      : initialCapital;

  const totalReturn = (finalEquity - initialCapital) / initialCapital;

  // Annualized return
  const firstTs = equityCurve[0]?.timestamp || 0;
  const lastTs = equityCurve[equityCurve.length - 1]?.timestamp || 0;
  const daysHeld = Math.max((lastTs - firstTs) / (1000 * 60 * 60 * 24), 1);
  const annualizedReturn =
    Math.pow(1 + totalReturn, 365 / daysHeld) - 1;

  // Daily returns for Sharpe/Sortino
  const dailyReturns = calculateDailyReturns(equityCurve);
  const sharpeRatio = calculateSharpeRatio(dailyReturns);
  const sortinoRatio = calculateSortinoRatio(dailyReturns);

  // Max drawdown
  const { maxDrawdown, maxDrawdownDuration } =
    calculateMaxDrawdown(equityCurve);

  const winRate =
    trades.length > 0 ? winningTrades.length / trades.length : 0;
  const profitFactor = totalLosses > 0 ? totalWins / totalLosses : totalWins > 0 ? Infinity : 0;

  const avgWin =
    winningTrades.length > 0 ? totalWins / winningTrades.length : 0;
  const avgLoss =
    losingTrades.length > 0 ? totalLosses / losingTrades.length : 0;

  const avgHoldingPeriod =
    trades.length > 0
      ? trades.reduce(
          (sum, t) => sum + (t.exitTimestamp - t.entryTimestamp),
          0
        ) /
        trades.length /
        (1000 * 60 * 60 * 24)
      : 0;

  const expectancy =
    trades.length > 0
      ? trades.reduce((sum, t) => sum + t.pnl, 0) / trades.length
      : 0;

  return {
    totalReturn,
    annualizedReturn,
    sharpeRatio,
    sortinoRatio,
    maxDrawdown,
    maxDrawdownDuration,
    winRate,
    profitFactor,
    totalTrades: trades.length,
    winningTrades: winningTrades.length,
    losingTrades: losingTrades.length,
    avgWin,
    avgLoss,
    avgHoldingPeriod,
    expectancy,
  };
}

function calculateDailyReturns(equityCurve: EquityPoint[]): number[] {
  if (equityCurve.length < 2) return [];

  const returns: number[] = [];
  for (let i = 1; i < equityCurve.length; i++) {
    const prev = equityCurve[i - 1].equity;
    const curr = equityCurve[i].equity;
    if (prev > 0) {
      returns.push((curr - prev) / prev);
    }
  }
  return returns;
}

function calculateSharpeRatio(
  dailyReturns: number[],
  riskFreeRate = 0.05
): number {
  if (dailyReturns.length < 2) return 0;

  const dailyRf = riskFreeRate / 252;
  const excessReturns = dailyReturns.map((r) => r - dailyRf);

  const mean =
    excessReturns.reduce((sum, r) => sum + r, 0) / excessReturns.length;
  const variance =
    excessReturns.reduce((sum, r) => sum + (r - mean) ** 2, 0) /
    (excessReturns.length - 1);
  const stdDev = Math.sqrt(variance);

  if (stdDev === 0) return 0;
  return (mean / stdDev) * Math.sqrt(252); // Annualize
}

function calculateSortinoRatio(
  dailyReturns: number[],
  riskFreeRate = 0.05
): number {
  if (dailyReturns.length < 2) return 0;

  const dailyRf = riskFreeRate / 252;
  const excessReturns = dailyReturns.map((r) => r - dailyRf);
  const mean =
    excessReturns.reduce((sum, r) => sum + r, 0) / excessReturns.length;

  // Downside deviation: only negative returns
  const negativeReturns = excessReturns.filter((r) => r < 0);
  if (negativeReturns.length === 0) return mean > 0 ? Infinity : 0;

  const downsideVariance =
    negativeReturns.reduce((sum, r) => sum + r ** 2, 0) /
    negativeReturns.length;
  const downsideDev = Math.sqrt(downsideVariance);

  if (downsideDev === 0) return 0;
  return (mean / downsideDev) * Math.sqrt(252);
}

function calculateMaxDrawdown(equityCurve: EquityPoint[]): {
  maxDrawdown: number;
  maxDrawdownDuration: number;
} {
  if (equityCurve.length === 0) {
    return { maxDrawdown: 0, maxDrawdownDuration: 0 };
  }

  let peak = equityCurve[0].equity;
  let maxDrawdown = 0;
  let maxDrawdownDuration = 0;
  let currentDrawdownStart = 0;

  for (let i = 0; i < equityCurve.length; i++) {
    const equity = equityCurve[i].equity;

    if (equity > peak) {
      peak = equity;
      currentDrawdownStart = i;
    }

    const drawdown = (peak - equity) / peak;
    if (drawdown > maxDrawdown) {
      maxDrawdown = drawdown;
      maxDrawdownDuration = i - currentDrawdownStart;
    }
  }

  return { maxDrawdown, maxDrawdownDuration };
}
