import Decimal from "decimal.js";

export interface DecimalOHLCVBar {
  timestamp: number;
  open: Decimal;
  high: Decimal;
  low: Decimal;
  close: Decimal;
  volume: Decimal;
}

export interface Position {
  entryTimestamp: number;
  entryPrice: Decimal;
  size: Decimal;
  direction: "LONG" | "SHORT";
  stopLoss?: Decimal;
  takeProfit?: Decimal;
}

export interface SignalResult {
  action: "BUY" | "SELL" | "SHORT" | "COVER" | "HOLD";
  size: number;
  stopLoss?: number;
  takeProfit?: number;
  reason?: string;
}

export interface IndicatorValues {
  sma: Map<number, number[]>; // period -> values
  ema: Map<number, number[]>;
  rsi: Map<number, number[]>;
  macd: { MACD: number[]; signal: number[]; histogram: number[] } | null;
  bbands: {
    upper: number[];
    middle: number[];
    lower: number[];
  } | null;
  atr: Map<number, number[]>;
}
