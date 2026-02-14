import { SMA, EMA, RSI, MACD, BollingerBands, ATR } from "technicalindicators";
import type { OHLCVBar } from "@/types";

export function calculateSMA(closes: number[], period: number): number[] {
  return SMA.calculate({ period, values: closes });
}

export function calculateEMA(closes: number[], period: number): number[] {
  return EMA.calculate({ period, values: closes });
}

export function calculateRSI(closes: number[], period: number): number[] {
  return RSI.calculate({ period, values: closes });
}

export function calculateMACD(
  closes: number[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9
) {
  return MACD.calculate({
    values: closes,
    fastPeriod,
    slowPeriod,
    signalPeriod,
    SimpleMAOscillator: false,
    SimpleMASignal: false,
  });
}

export function calculateBollingerBands(
  closes: number[],
  period = 20,
  stdDev = 2
) {
  return BollingerBands.calculate({
    period,
    values: closes,
    stdDev,
  });
}

export function calculateATR(bars: OHLCVBar[], period = 14): number[] {
  return ATR.calculate({
    high: bars.map((b) => b.high),
    low: bars.map((b) => b.low),
    close: bars.map((b) => b.close),
    period,
  });
}

export interface ComputedIndicators {
  sma: Record<number, number | undefined>;
  ema: Record<number, number | undefined>;
  rsi: number | undefined;
  macd: {
    MACD: number | undefined;
    signal: number | undefined;
    histogram: number | undefined;
  };
  bbands: {
    upper: number | undefined;
    middle: number | undefined;
    lower: number | undefined;
  };
  atr: number | undefined;
}

/**
 * Compute all standard indicators for the latest bar given a lookback window.
 */
export function computeIndicatorsForBar(
  bars: OHLCVBar[],
  smaPeriods: number[] = [20, 50, 200],
  emaPeriods: number[] = [12, 26],
  rsiPeriod = 14,
  atrPeriod = 14
): ComputedIndicators {
  const closes = bars.map((b) => b.close);

  const sma: Record<number, number | undefined> = {};
  for (const p of smaPeriods) {
    const vals = calculateSMA(closes, p);
    sma[p] = vals.length > 0 ? vals[vals.length - 1] : undefined;
  }

  const ema: Record<number, number | undefined> = {};
  for (const p of emaPeriods) {
    const vals = calculateEMA(closes, p);
    ema[p] = vals.length > 0 ? vals[vals.length - 1] : undefined;
  }

  const rsiVals = calculateRSI(closes, rsiPeriod);
  const rsi = rsiVals.length > 0 ? rsiVals[rsiVals.length - 1] : undefined;

  const macdVals = calculateMACD(closes);
  const lastMACD = macdVals.length > 0 ? macdVals[macdVals.length - 1] : null;

  const bbandsVals = calculateBollingerBands(closes);
  const lastBB =
    bbandsVals.length > 0 ? bbandsVals[bbandsVals.length - 1] : null;

  const atrVals = calculateATR(bars, atrPeriod);
  const atr = atrVals.length > 0 ? atrVals[atrVals.length - 1] : undefined;

  return {
    sma,
    ema,
    rsi,
    macd: {
      MACD: lastMACD?.MACD,
      signal: lastMACD?.signal,
      histogram: lastMACD?.histogram,
    },
    bbands: {
      upper: lastBB?.upper,
      middle: lastBB?.middle,
      lower: lastBB?.lower,
    },
    atr,
  };
}
