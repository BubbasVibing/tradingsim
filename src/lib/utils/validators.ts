import { z } from "zod";

export const eventSchema = z.object({
  type: z.enum([
    "FED_RATE_CUT",
    "FED_RATE_HIKE",
    "EARNINGS_BEAT",
    "EARNINGS_MISS",
    "GEOPOLITICAL",
    "REGULATORY",
    "MACRO_DATA",
    "BLACK_SWAN",
    "CUSTOM",
  ]),
  timestamp: z.string().datetime(),
  description: z.string().min(1).max(2000),
  impactScore: z.number().min(-10).max(10),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const strategyRuleSchema = z.object({
  id: z.string(),
  indicator: z.object({
    type: z.enum(["SMA", "EMA", "RSI", "MACD", "BBANDS", "ATR", "STOCH", "VOLUME"]),
    params: z.record(z.string(), z.number()),
    label: z.string(),
  }),
  operator: z.enum(["<", ">", "<=", ">=", "==", "CROSSES_ABOVE", "CROSSES_BELOW"]),
  value: z.union([
    z.number(),
    z.object({
      type: z.enum(["SMA", "EMA", "RSI", "MACD", "BBANDS", "ATR", "STOCH", "VOLUME"]),
      params: z.record(z.string(), z.number()),
      label: z.string(),
    }),
  ]),
  action: z.enum(["BUY", "SELL", "SHORT", "COVER", "HOLD"]),
  size: z.number().min(0).max(1),
  stopLoss: z.number().optional(),
  takeProfit: z.number().optional(),
});

export const strategySchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(2000).optional(),
  rules: z.array(strategyRuleSchema).min(1),
});

export const backtestConfigSchema = z.object({
  symbol: z.string().min(1),
  timeframe: z.string().min(1),
  startDate: z.string(),
  endDate: z.string(),
  strategyId: z.number(),
  eventIds: z.array(z.number()).optional(),
  initialCapital: z.number().positive(),
  commission: z.number().min(0).max(1).optional(),
  slippage: z.number().min(0).max(1).optional(),
});

export type EventInput = z.infer<typeof eventSchema>;
export type StrategyInput = z.infer<typeof strategySchema>;
export type BacktestConfigInput = z.infer<typeof backtestConfigSchema>;
