import type { OHLCVBar } from './market-data';
import type { EconomicEvent } from './events';
import type { Strategy, TradeAction } from './strategy';

export interface BacktestConfig {
  symbol: string;
  timeframe: string;
  startDate: string;
  endDate: string;
  strategy: Strategy;
  events: EconomicEvent[];
  initialCapital: number;
  commission?: number; // percentage per trade
  slippage?: number; // percentage
}

export interface Trade {
  id: string;
  entryTimestamp: number;
  exitTimestamp: number;
  action: TradeAction;
  entryPrice: number;
  exitPrice: number;
  size: number;
  pnl: number;
  pnlPercent: number;
  commission: number;
}

export interface EquityPoint {
  timestamp: number;
  equity: number;
  drawdown: number;
}

export interface BacktestMetrics {
  totalReturn: number;
  annualizedReturn: number;
  sharpeRatio: number;
  sortinoRatio: number;
  maxDrawdown: number;
  maxDrawdownDuration: number;
  winRate: number;
  profitFactor: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  avgWin: number;
  avgLoss: number;
  avgHoldingPeriod: number;
  expectancy: number;
}

export interface BacktestResult {
  id?: number;
  config: BacktestConfig;
  trades: Trade[];
  equityCurve: EquityPoint[];
  metrics: BacktestMetrics;
  createdAt?: string;
}

export interface BacktestProgress {
  type: 'PROGRESS';
  progress: number;
  currentBar: number;
  totalBars: number;
}

export interface SavedBacktestResult {
  id: number;
  strategyId: number;
  symbol: string;
  timeframe: string;
  startDate: string;
  endDate: string;
  initialCapital: number;
  finalCapital: number;
  totalReturn: number;
  sharpeRatio: number;
  sortinoRatio: number;
  maxDrawdown: number;
  winRate: number;
  profitFactor: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  avgWin: number;
  avgLoss: number;
  equityCurveUrl: string | null;
  tradesUrl: string | null;
  createdAt: string;
}
