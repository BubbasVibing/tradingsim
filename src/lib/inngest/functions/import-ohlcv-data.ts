import { inngest } from "../client";
import { put } from "@vercel/blob";

export const importOHLCVData = inngest.createFunction(
  { id: "import-ohlcv-data", retries: 1 },
  { event: "data/import-requested" },
  async ({ event, step }) => {
    const { symbol, timeframe, data, year } = event.data as {
      symbol: string;
      timeframe: string;
      year: number;
      data: Array<{
        timestamp: number;
        open: number;
        high: number;
        low: number;
        close: number;
        volume: number;
      }>;
    };

    // Step 1: Validate and clean data
    const cleanedData = await step.run("validate-data", async () => {
      const sorted = [...data].sort((a, b) => a.timestamp - b.timestamp);

      // Remove duplicates by timestamp
      const seen = new Set<number>();
      return sorted.filter((bar) => {
        if (seen.has(bar.timestamp)) return false;
        seen.add(bar.timestamp);
        return (
          bar.open > 0 &&
          bar.high > 0 &&
          bar.low > 0 &&
          bar.close > 0 &&
          bar.volume >= 0
        );
      });
    });

    // Step 2: Compress and upload to Vercel Blob
    const blobUrl = await step.run("upload-to-blob", async () => {
      const path = `ohlcv/${symbol}/${timeframe}/${year}.json`;
      const jsonData = JSON.stringify(cleanedData);
      const blob = await put(path, jsonData, {
        access: "public",
        contentType: "application/json",
      });
      return blob.url;
    });

    return {
      success: true,
      symbol,
      timeframe,
      year,
      barCount: cleanedData.length,
      blobUrl,
    };
  }
);
