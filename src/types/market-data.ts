export interface OHLCVBar {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface SymbolInfo {
  symbol: string;
  name: string;
  type: 'crypto' | 'stock' | 'forex' | 'index';
  availableTimeframes: string[];
  dataRange: {
    start: string;
    end: string;
  };
}

export type Timeframe = '1m' | '5m' | '15m' | '1h' | '4h' | '1d' | '1w';

export interface DataChunkMeta {
  symbol: string;
  timeframe: Timeframe;
  year: number;
  month?: number;
  blobUrl: string;
  barCount: number;
}
