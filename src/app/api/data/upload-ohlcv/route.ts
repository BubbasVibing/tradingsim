import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/demo/is-demo-mode";
import { z } from "zod";

const uploadSchema = z.object({
  symbol: z.string().min(1).max(20),
  timeframe: z.string().min(1).max(10),
  year: z.number().int().min(2000).max(2100),
  data: z.array(
    z.object({
      timestamp: z.number(),
      open: z.number().positive(),
      high: z.number().positive(),
      low: z.number().positive(),
      close: z.number().positive(),
      volume: z.number().min(0),
    })
  ),
});

export async function POST(req: Request) {
  try {
    if (isDemoMode()) {
      const body = await req.json();
      const validated = uploadSchema.parse(body);
      return NextResponse.json(
        {
          success: true,
          symbol: validated.symbol,
          timeframe: validated.timeframe,
          year: validated.year,
          barCount: validated.data.length,
          blobUrl: "demo://local",
        },
        { status: 201 }
      );
    }

    const { uploadOHLCVData } = await import("@/lib/data/ohlcv-storage");
    const body = await req.json();
    const validated = uploadSchema.parse(body);

    // Sort by timestamp and deduplicate
    const sorted = [...validated.data].sort(
      (a, b) => a.timestamp - b.timestamp
    );
    const seen = new Set<number>();
    const deduped = sorted.filter((bar) => {
      if (seen.has(bar.timestamp)) return false;
      seen.add(bar.timestamp);
      return true;
    });

    const blobUrl = await uploadOHLCVData(
      validated.symbol,
      validated.timeframe,
      validated.year,
      deduped
    );

    return NextResponse.json(
      {
        success: true,
        symbol: validated.symbol,
        timeframe: validated.timeframe,
        year: validated.year,
        barCount: deduped.length,
        blobUrl,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }
    console.error("Failed to upload OHLCV data:", error);
    return NextResponse.json(
      { error: "Failed to upload data" },
      { status: 500 }
    );
  }
}
