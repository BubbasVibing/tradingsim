import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/demo/is-demo-mode";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    if (isDemoMode()) {
      const { generateDemoOHLCV } = await import("@/lib/demo");

      // Support both param styles:
      // 1. symbol/timeframe/year (from useOHLCVData hook)
      // 2. path=ohlcv/BTCUSD/1d/2024.json (legacy)
      const symbol = searchParams.get("symbol");
      const timeframe = searchParams.get("timeframe");
      const yearParam = searchParams.get("year");
      const path = searchParams.get("path");

      let sym: string;
      let tf: string;
      let year: number;

      if (symbol && timeframe && yearParam) {
        sym = symbol;
        tf = timeframe;
        year = parseInt(yearParam, 10);
      } else if (path) {
        // Parse path like "ohlcv/BTCUSD/1d/2024.json"
        const parts = path.replace(".json", "").split("/");
        if (parts.length < 4) {
          return NextResponse.json(
            { error: "Invalid path format" },
            { status: 400 }
          );
        }
        sym = parts[1];
        tf = parts[2];
        year = parseInt(parts[3], 10);
      } else {
        return NextResponse.json(
          { error: "Missing parameters" },
          { status: 400 }
        );
      }

      const data = generateDemoOHLCV({ symbol: sym, timeframe: tf, year });
      return new NextResponse(JSON.stringify(data), {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "public, max-age=3600, s-maxage=86400",
        },
      });
    }

    const path = searchParams.get("path");

    if (!path) {
      return NextResponse.json(
        { error: "Missing 'path' parameter" },
        { status: 400 }
      );
    }

    // Validate path format to prevent directory traversal
    if (path.includes("..") || !path.startsWith("ohlcv/")) {
      return NextResponse.json(
        { error: "Invalid path" },
        { status: 400 }
      );
    }

    const { list } = await import("@vercel/blob");

    // Find the blob URL
    const { blobs } = await list({ prefix: path });

    if (blobs.length === 0) {
      return NextResponse.json(
        { error: "Data not found" },
        { status: 404 }
      );
    }

    // Fetch the blob content and stream it back
    const blobUrl = blobs[0].url;
    const response = await fetch(blobUrl);

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to fetch blob data" },
        { status: 502 }
      );
    }

    const data = await response.text();

    return new NextResponse(data, {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
      },
    });
  } catch (error) {
    console.error("Failed to fetch blob:", error);
    return NextResponse.json(
      { error: "Failed to fetch data" },
      { status: 500 }
    );
  }
}
