export type IndicatorType = 'SMA' | 'EMA' | 'RSI' | 'MACD' | 'BBANDS' | 'ATR' | 'STOCH' | 'VOLUME';

export type ComparisonOperator = '<' | '>' | '<=' | '>=' | '==' | 'CROSSES_ABOVE' | 'CROSSES_BELOW';

export type TradeAction = 'BUY' | 'SELL' | 'SHORT' | 'COVER' | 'HOLD';

export interface IndicatorConfig {
  type: IndicatorType;
  params: Record<string, number>;
  label: string;
}

export interface StrategyRule {
  id: string;
  indicator: IndicatorConfig;
  operator: ComparisonOperator;
  value: number | IndicatorConfig;
  action: TradeAction;
  size: number; // fraction of capital (0-1)
  stopLoss?: number; // percentage
  takeProfit?: number; // percentage
}

export interface Strategy {
  id: number;
  name: string;
  description: string;
  rules: StrategyRule[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStrategyInput {
  name: string;
  description?: string;
  rules: StrategyRule[];
}
