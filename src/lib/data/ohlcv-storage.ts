import { put, list, del } from "@vercel/blob";
import type { OHLCVBar } from "@/types";

export async function uploadOHLCVData(
  symbol: string,
  timeframe: string,
  year: number,
  data: OHLCVBar[]
): Promise<string> {
  const path = `ohlcv/${symbol}/${timeframe}/${year}.json`;
  const jsonData = JSON.stringify(data);

  const blob = await put(path, jsonData, {
    access: "public",
    contentType: "application/json",
  });

  return blob.url;
}

export async function listAvailableData() {
  const { blobs } = await list({ prefix: "ohlcv/" });

  const symbolMap = new Map<
    string,
    { timeframes: Set<string>; years: Set<number> }
  >();

  for (const blob of blobs) {
    const parts = blob.pathname.split("/");
    // Pattern: ohlcv/{symbol}/{timeframe}/{year}.json
    if (parts.length >= 4) {
      const symbol = parts[1];
      const timeframe = parts[2];
      const yearStr = parts[3].replace(".json", "").replace(".parquet", "");
      const year = parseInt(yearStr, 10);

      if (!symbolMap.has(symbol)) {
        symbolMap.set(symbol, { timeframes: new Set(), years: new Set() });
      }
      const entry = symbolMap.get(symbol)!;
      entry.timeframes.add(timeframe);
      if (!isNaN(year)) entry.years.add(year);
    }
  }

  return Array.from(symbolMap.entries()).map(([symbol, info]) => ({
    symbol,
    timeframes: Array.from(info.timeframes),
    years: Array.from(info.years).sort(),
  }));
}

export async function getOHLCVBlobUrl(
  symbol: string,
  timeframe: string,
  year: number
): Promise<string | null> {
  const prefix = `ohlcv/${symbol}/${timeframe}/${year}`;
  const { blobs } = await list({ prefix });

  if (blobs.length === 0) return null;
  return blobs[0].url;
}

export async function deleteOHLCVData(
  symbol: string,
  timeframe: string,
  year: number
): Promise<void> {
  const prefix = `ohlcv/${symbol}/${timeframe}/${year}`;
  const { blobs } = await list({ prefix });

  for (const blob of blobs) {
    await del(blob.url);
  }
}
