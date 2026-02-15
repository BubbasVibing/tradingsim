import { expose } from "comlink";
import Decimal from "decimal.js";
import { SMA, RSI, MACD, BollingerBands, EMA } from "technicalindicators";

// Types (inline since worker can't use @/ paths)
interface OHLCVBar {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface StrategyRule {
  id: string;
  indicator: { type: string; params: Record<string, number>; label: string };
  operator: string;
  value: number | { type: string; params: Record<string, number>; label: string };
  action: string;
  size: number;
  stopLoss?: number;
  takeProfit?: number;
}

interface Strategy {
  id: number;
  name: string;
  description: string;
  rules: StrategyRule[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface EconomicEvent {
  id: number;
  type: string;
  timestamp: string;
  description: string;
  impactScore: number;
  metadata: Record<string, unknown>;
  createdAt: string;
}

interface AIThesisData {
  priceImpactPercent: number;
  volatilityMultiplier: number;
  durationDays: number;
  confidence: number;
}

interface BacktestConfig {
  symbol: string;
  timeframe: string;
  startDate: string;
  endDate: string;
  strategy: Strategy;
  events: EconomicEvent[];
  initialCapital: number;
  commission?: number;
  slippage?: number;
  aiTheses?: Record<number, AIThesisData>; // eventId -> thesis data
}

interface Trade {
  id: string;
  entryTimestamp: number;
  exitTimestamp: number;
  action: string;
  entryPrice: number;
  exitPrice: number;
  size: number;
  pnl: number;
  pnlPercent: number;
  commission: number;
}

interface EquityPoint {
  timestamp: number;
  equity: number;
  drawdown: number;
}

interface BacktestMetrics {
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

interface BacktestResult {
  trades: Trade[];
  equityCurve: EquityPoint[];
  metrics: BacktestMetrics;
}

interface Position {
  entryTimestamp: number;
  entryPrice: number;
  size: number;
  direction: "LONG" | "SHORT";
  stopLoss?: number;
  takeProfit?: number;
}

class BacktestWorker {
  async runBacktest(config: BacktestConfig): Promise<BacktestResult> {
    // 1. Fetch OHLCV data
    const ohlcvData = await this.fetchOHLCVData(
      config.symbol,
      config.timeframe,
      config.startDate,
      config.endDate
    );

    if (ohlcvData.length === 0) {
      throw new Error("No OHLCV data available for the specified range");
    }

    // 2. Apply AI event impacts to future bars (clone data first to avoid mutation issues)
    const simulatedData = ohlcvData.map((bar) => ({ ...bar }));
    if (config.events.length > 0 && config.aiTheses) {
      this.applyEventImpacts(simulatedData, config.events, config.aiTheses);
    }

    // Send simulated data to client for chart animation
    self.postMessage({ type: "SIMULATED_DATA", bars: simulatedData });

    // 3. Run simulation
    let capital = new Decimal(config.initialCapital);
    const commission = config.commission || 0.001; // 0.1% default
    const slippage = config.slippage || 0.0005; // 0.05% default
    const trades: Trade[] = [];
    const equityCurve: EquityPoint[] = [];
    let position: Position | null = null;
    let peak = capital.toNumber();
    let tradeCounter = 0;

    const lookbackWindow = 200;

    for (let i = 0; i < simulatedData.length; i++) {
      const bar = simulatedData[i];
      const windowStart = Math.max(0, i - lookbackWindow);
      const lookback = simulatedData.slice(windowStart, i + 1);

      // Check stop loss / take profit on existing position
      if (position) {
        const exitResult = this.checkExitConditions(position, bar, slippage);
        if (exitResult) {
          const trade = this.closePosition(
            position,
            bar,
            exitResult.exitPrice,
            capital,
            commission
          );
          trade.id = `trade-${++tradeCounter}`;
          trades.push(trade);
          capital = capital.plus(trade.pnl).minus(trade.commission);
          position = null;
        }
      }

      // Evaluate strategy rules if we have enough lookback data
      if (lookback.length >= 50) {
        const signals = this.evaluateRules(config.strategy.rules, lookback);

        for (const signal of signals) {
          if (signal.action === "BUY" && !position) {
            const entryPrice = bar.close * (1 + slippage);
            const posSize = capital.mul(signal.size).toNumber();
            position = {
              entryTimestamp: bar.timestamp,
              entryPrice,
              size: posSize / entryPrice,
              direction: "LONG",
              stopLoss: signal.stopLoss
                ? entryPrice * (1 - signal.stopLoss / 100)
                : undefined,
              takeProfit: signal.takeProfit
                ? entryPrice * (1 + signal.takeProfit / 100)
                : undefined,
            };
          } else if (signal.action === "SELL" && position?.direction === "LONG") {
            const exitPrice = bar.close * (1 - slippage);
            const trade = this.closePosition(
              position,
              bar,
              exitPrice,
              capital,
              commission
            );
            trade.id = `trade-${++tradeCounter}`;
            trades.push(trade);
            capital = capital.plus(trade.pnl).minus(trade.commission);
            position = null;
          } else if (signal.action === "SHORT" && !position) {
            const entryPrice = bar.close * (1 - slippage);
            const posSize = capital.mul(signal.size).toNumber();
            position = {
              entryTimestamp: bar.timestamp,
              entryPrice,
              size: posSize / entryPrice,
              direction: "SHORT",
              stopLoss: signal.stopLoss
                ? entryPrice * (1 + signal.stopLoss / 100)
                : undefined,
              takeProfit: signal.takeProfit
                ? entryPrice * (1 - signal.takeProfit / 100)
                : undefined,
            };
          } else if (signal.action === "COVER" && position?.direction === "SHORT") {
            const exitPrice = bar.close * (1 + slippage);
            const trade = this.closePosition(
              position,
              bar,
              exitPrice,
              capital,
              commission
            );
            trade.id = `trade-${++tradeCounter}`;
            trades.push(trade);
            capital = capital.plus(trade.pnl).minus(trade.commission);
            position = null;
          }
        }
      }

      // Update equity curve
      const unrealizedPnl = position
        ? this.calculateUnrealizedPnl(position, bar.close)
        : 0;
      const equity = capital.plus(unrealizedPnl).toNumber();
      if (equity > peak) peak = equity;
      const drawdown = peak > 0 ? (peak - equity) / peak : 0;

      equityCurve.push({ timestamp: bar.timestamp, equity, drawdown });

      // Progress update every 100 bars
      if (i % 100 === 0) {
        self.postMessage({
          type: "PROGRESS",
          progress: (i / simulatedData.length) * 100,
          currentBar: i,
          totalBars: simulatedData.length,
        });
      }
    }

    // Close any remaining position at last bar
    if (position && simulatedData.length > 0) {
      const lastBar = simulatedData[simulatedData.length - 1];
      const trade = this.closePosition(
        position,
        lastBar,
        lastBar.close,
        capital,
        commission
      );
      trade.id = `trade-${++tradeCounter}`;
      trades.push(trade);
      capital = capital.plus(trade.pnl).minus(trade.commission);
    }

    // Final progress
    self.postMessage({
      type: "PROGRESS",
      progress: 100,
      currentBar: simulatedData.length,
      totalBars: simulatedData.length,
    });

    const metrics = this.calculateMetrics(
      trades,
      equityCurve,
      config.initialCapital
    );

    return { trades, equityCurve, metrics };
  }

  // Apply AI event impacts ONLY to future bars (no lookahead bias)
  private applyEventImpacts(
    bars: OHLCVBar[],
    events: EconomicEvent[],
    theses: Record<number, AIThesisData>
  ): void {
    for (const event of events) {
      const thesis = theses[event.id];
      if (!thesis) continue;

      const eventTimestamp = new Date(event.timestamp).getTime();
      const eventIndex = bars.findIndex((b) => b.timestamp >= eventTimestamp);
      if (eventIndex === -1) continue;

      const impactDuration = thesis.durationDays;
      const barsPerDay = this.estimateBarsPerDay(bars);
      const impactBars = impactDuration * barsPerDay;
      const priceImpact = thesis.priceImpactPercent / 100;
      const volMultiplier = thesis.volatilityMultiplier;

      // Apply to FUTURE bars only (eventIndex + 1 onwards)
      for (
        let j = eventIndex + 1;
        j < Math.min(eventIndex + 1 + impactBars, bars.length);
        j++
      ) {
        const decayFactor = 1 - (j - eventIndex - 1) / impactBars;
        const adjustedImpact = priceImpact * decayFactor * thesis.confidence;

        const multiplier = 1 + adjustedImpact;
        bars[j].open *= multiplier;
        bars[j].high *= multiplier;
        bars[j].low *= multiplier;
        bars[j].close *= multiplier;

        // Increase volatility
        const mid = (bars[j].high + bars[j].low) / 2;
        const range = bars[j].high - bars[j].low;
        const newRange = range * (1 + (volMultiplier - 1) * decayFactor);
        bars[j].high = mid + newRange / 2;
        bars[j].low = mid - newRange / 2;
      }
    }
  }

  private estimateBarsPerDay(bars: OHLCVBar[]): number {
    if (bars.length < 2) return 1;
    const totalMs = bars[bars.length - 1].timestamp - bars[0].timestamp;
    const totalDays = totalMs / (1000 * 60 * 60 * 24);
    if (totalDays === 0) return 1;
    return Math.round(bars.length / totalDays);
  }

  private evaluateRules(
    rules: StrategyRule[],
    bars: OHLCVBar[]
  ): Array<{ action: string; size: number; stopLoss?: number; takeProfit?: number }> {
    const closes = bars.map((b) => b.close);
    const signals: Array<{
      action: string;
      size: number;
      stopLoss?: number;
      takeProfit?: number;
    }> = [];

    for (const rule of rules) {
      const indicatorValue = this.getIndicatorValue(
        rule.indicator,
        bars,
        closes
      );
      if (indicatorValue === null) continue;

      let compareValue: number;
      if (typeof rule.value === "number") {
        compareValue = rule.value;
      } else {
        const v = this.getIndicatorValue(rule.value, bars, closes);
        if (v === null) continue;
        compareValue = v;
      }

      const prevCloses = closes.slice(0, -1);
      const prevBars = bars.slice(0, -1);

      let conditionMet = false;
      switch (rule.operator) {
        case "<":
          conditionMet = indicatorValue < compareValue;
          break;
        case ">":
          conditionMet = indicatorValue > compareValue;
          break;
        case "<=":
          conditionMet = indicatorValue <= compareValue;
          break;
        case ">=":
          conditionMet = indicatorValue >= compareValue;
          break;
        case "==":
          conditionMet = Math.abs(indicatorValue - compareValue) < 0.001;
          break;
        case "CROSSES_ABOVE": {
          const prevValue = this.getIndicatorValue(
            rule.indicator,
            prevBars,
            prevCloses
          );
          if (prevValue !== null) {
            conditionMet =
              prevValue <= compareValue && indicatorValue > compareValue;
          }
          break;
        }
        case "CROSSES_BELOW": {
          const prevValue = this.getIndicatorValue(
            rule.indicator,
            prevBars,
            prevCloses
          );
          if (prevValue !== null) {
            conditionMet =
              prevValue >= compareValue && indicatorValue < compareValue;
          }
          break;
        }
      }

      if (conditionMet) {
        signals.push({
          action: rule.action,
          size: rule.size,
          stopLoss: rule.stopLoss,
          takeProfit: rule.takeProfit,
        });
      }
    }

    return signals;
  }

  private getIndicatorValue(
    config: { type: string; params: Record<string, number> },
    bars: OHLCVBar[],
    closes: number[]
  ): number | null {
    try {
      switch (config.type) {
        case "SMA": {
          const period = config.params.period || 20;
          const vals = SMA.calculate({ period, values: closes });
          return vals.length > 0 ? vals[vals.length - 1] : null;
        }
        case "EMA": {
          const period = config.params.period || 20;
          const vals = EMA.calculate({ period, values: closes });
          return vals.length > 0 ? vals[vals.length - 1] : null;
        }
        case "RSI": {
          const period = config.params.period || 14;
          const vals = RSI.calculate({ period, values: closes });
          return vals.length > 0 ? vals[vals.length - 1] : null;
        }
        case "MACD": {
          const vals = MACD.calculate({
            values: closes,
            fastPeriod: config.params.fastPeriod || 12,
            slowPeriod: config.params.slowPeriod || 26,
            signalPeriod: config.params.signalPeriod || 9,
            SimpleMAOscillator: false,
            SimpleMASignal: false,
          });
          if (vals.length === 0) return null;
          const last = vals[vals.length - 1];
          return last.histogram ?? null;
        }
        case "BBANDS": {
          const vals = BollingerBands.calculate({
            period: config.params.period || 20,
            values: closes,
            stdDev: config.params.stdDev || 2,
          });
          if (vals.length === 0) return null;
          const last = vals[vals.length - 1];
          // Return the band specified by params.band (upper=1, middle=0, lower=-1)
          const band = config.params.band || 0;
          if (band > 0) return last.upper;
          if (band < 0) return last.lower;
          return last.middle;
        }
        case "VOLUME": {
          return bars[bars.length - 1].volume;
        }
        default:
          return closes[closes.length - 1]; // price
      }
    } catch {
      return null;
    }
  }

  private checkExitConditions(
    position: Position,
    bar: OHLCVBar,
    slippage: number
  ): { exitPrice: number } | null {
    if (position.direction === "LONG") {
      if (position.stopLoss && bar.low <= position.stopLoss) {
        return { exitPrice: position.stopLoss * (1 - slippage) };
      }
      if (position.takeProfit && bar.high >= position.takeProfit) {
        return { exitPrice: position.takeProfit * (1 - slippage) };
      }
    } else {
      if (position.stopLoss && bar.high >= position.stopLoss) {
        return { exitPrice: position.stopLoss * (1 + slippage) };
      }
      if (position.takeProfit && bar.low <= position.takeProfit) {
        return { exitPrice: position.takeProfit * (1 + slippage) };
      }
    }
    return null;
  }

  private closePosition(
    position: Position,
    bar: OHLCVBar,
    exitPrice: number,
    capital: Decimal,
    commissionRate: number
  ): Trade {
    const entryValue = position.size * position.entryPrice;
    const exitValue = position.size * exitPrice;
    const commissionCost = (entryValue + exitValue) * commissionRate;

    let pnl: number;
    if (position.direction === "LONG") {
      pnl = exitValue - entryValue - commissionCost;
    } else {
      pnl = entryValue - exitValue - commissionCost;
    }

    const pnlPercent = entryValue > 0 ? pnl / entryValue : 0;

    return {
      id: "",
      entryTimestamp: position.entryTimestamp,
      exitTimestamp: bar.timestamp,
      action: position.direction === "LONG" ? "BUY" : "SHORT",
      entryPrice: position.entryPrice,
      exitPrice,
      size: position.size,
      pnl,
      pnlPercent,
      commission: commissionCost,
    };
  }

  private calculateUnrealizedPnl(position: Position, currentPrice: number): number {
    if (position.direction === "LONG") {
      return (currentPrice - position.entryPrice) * position.size;
    } else {
      return (position.entryPrice - currentPrice) * position.size;
    }
  }

  private calculateMetrics(
    trades: Trade[],
    equityCurve: EquityPoint[],
    initialCapital: number
  ): BacktestMetrics {
    if (trades.length === 0) {
      return {
        totalReturn: 0, annualizedReturn: 0, sharpeRatio: 0, sortinoRatio: 0,
        maxDrawdown: 0, maxDrawdownDuration: 0, winRate: 0, profitFactor: 0,
        totalTrades: 0, winningTrades: 0, losingTrades: 0, avgWin: 0, avgLoss: 0,
        avgHoldingPeriod: 0, expectancy: 0,
      };
    }

    const winners = trades.filter((t) => t.pnl > 0);
    const losers = trades.filter((t) => t.pnl <= 0);
    const totalWins = winners.reduce((s, t) => s + t.pnl, 0);
    const totalLosses = Math.abs(losers.reduce((s, t) => s + t.pnl, 0));

    const finalEquity = equityCurve.length > 0
      ? equityCurve[equityCurve.length - 1].equity
      : initialCapital;
    const totalReturn = (finalEquity - initialCapital) / initialCapital;

    const firstTs = equityCurve[0]?.timestamp || 0;
    const lastTs = equityCurve[equityCurve.length - 1]?.timestamp || 0;
    const daysHeld = Math.max((lastTs - firstTs) / (86400000), 1);
    const annualizedReturn = Math.pow(1 + totalReturn, 365 / daysHeld) - 1;

    // Daily returns
    const dailyReturns: number[] = [];
    for (let i = 1; i < equityCurve.length; i++) {
      const prev = equityCurve[i - 1].equity;
      if (prev > 0) {
        dailyReturns.push((equityCurve[i].equity - prev) / prev);
      }
    }

    const sharpeRatio = this.calcSharpe(dailyReturns);
    const sortinoRatio = this.calcSortino(dailyReturns);

    let peak = equityCurve[0]?.equity || initialCapital;
    let maxDD = 0;
    let maxDDDuration = 0;
    let ddStart = 0;
    for (let i = 0; i < equityCurve.length; i++) {
      if (equityCurve[i].equity > peak) {
        peak = equityCurve[i].equity;
        ddStart = i;
      }
      const dd = (peak - equityCurve[i].equity) / peak;
      if (dd > maxDD) {
        maxDD = dd;
        maxDDDuration = i - ddStart;
      }
    }

    return {
      totalReturn,
      annualizedReturn,
      sharpeRatio,
      sortinoRatio,
      maxDrawdown: maxDD,
      maxDrawdownDuration: maxDDDuration,
      winRate: winners.length / trades.length,
      profitFactor: totalLosses > 0 ? totalWins / totalLosses : totalWins > 0 ? Infinity : 0,
      totalTrades: trades.length,
      winningTrades: winners.length,
      losingTrades: losers.length,
      avgWin: winners.length > 0 ? totalWins / winners.length : 0,
      avgLoss: losers.length > 0 ? totalLosses / losers.length : 0,
      avgHoldingPeriod: trades.reduce((s, t) => s + (t.exitTimestamp - t.entryTimestamp), 0) / trades.length / 86400000,
      expectancy: trades.reduce((s, t) => s + t.pnl, 0) / trades.length,
    };
  }

  private calcSharpe(returns: number[]): number {
    if (returns.length < 2) return 0;
    const rf = 0.05 / 252;
    const excess = returns.map((r) => r - rf);
    const mean = excess.reduce((s, r) => s + r, 0) / excess.length;
    const variance = excess.reduce((s, r) => s + (r - mean) ** 2, 0) / (excess.length - 1);
    const std = Math.sqrt(variance);
    return std === 0 ? 0 : (mean / std) * Math.sqrt(252);
  }

  private calcSortino(returns: number[]): number {
    if (returns.length < 2) return 0;
    const rf = 0.05 / 252;
    const excess = returns.map((r) => r - rf);
    const mean = excess.reduce((s, r) => s + r, 0) / excess.length;
    const neg = excess.filter((r) => r < 0);
    if (neg.length === 0) return mean > 0 ? Infinity : 0;
    const dsVariance = neg.reduce((s, r) => s + r ** 2, 0) / neg.length;
    const dsDev = Math.sqrt(dsVariance);
    return dsDev === 0 ? 0 : (mean / dsDev) * Math.sqrt(252);
  }

  private async fetchOHLCVData(
    symbol: string,
    timeframe: string,
    startDate: string,
    endDate: string
  ): Promise<OHLCVBar[]> {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const startYear = start.getFullYear();
    const endYear = end.getFullYear();
    const startTs = start.getTime();
    const endTs = end.getTime();

    const allData: OHLCVBar[] = [];

    for (let year = startYear; year <= endYear; year++) {
      try {
        const path = `ohlcv/${symbol}/${timeframe}/${year}.json`;
        const response = await fetch(`/api/data/fetch-blob?path=${encodeURIComponent(path)}`);
        if (!response.ok) continue;
        const data: OHLCVBar[] = await response.json();
        allData.push(...data);
      } catch {
        // Skip missing years
      }
    }

    return allData
      .filter((bar) => bar.timestamp >= startTs && bar.timestamp <= endTs)
      .sort((a, b) => a.timestamp - b.timestamp);
  }
}

expose(new BacktestWorker());
