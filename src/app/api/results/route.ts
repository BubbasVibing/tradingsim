import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/demo/is-demo-mode";

export async function GET(req: Request) {
  try {
    if (isDemoMode()) {
      const { DEMO_RESULTS } = await import("@/lib/demo");
      const { searchParams } = new URL(req.url);
      const strategyId = searchParams.get("strategyId");
      const results = strategyId
        ? DEMO_RESULTS.filter(
            (r) => r.strategyId === parseInt(strategyId, 10)
          )
        : DEMO_RESULTS;
      return NextResponse.json(results);
    }

    const { getBacktestResults } = await import("@/lib/db/queries");
    const { searchParams } = new URL(req.url);
    const strategyId = searchParams.get("strategyId");
    const limit = parseInt(searchParams.get("limit") || "20", 10);

    const results = await getBacktestResults(
      strategyId ? parseInt(strategyId, 10) : undefined,
      limit
    );

    return NextResponse.json(results);
  } catch (error) {
    console.error("Failed to fetch results:", error);
    return NextResponse.json(
      { error: "Failed to fetch results" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    if (isDemoMode()) {
      const body = await req.json();
      return NextResponse.json(
        { id: 100, ...body },
        { status: 201 }
      );
    }

    const { saveBacktestResult } = await import("@/lib/db/queries");
    const { put } = await import("@vercel/blob");
    const body = await req.json();

    // Optionally store equity curve and trades in Vercel Blob
    let equityCurveUrl: string | undefined;
    let tradesUrl: string | undefined;

    if (body.equityCurve && body.equityCurve.length > 0) {
      const blob = await put(
        `results/${Date.now()}/equity-curve.json`,
        JSON.stringify(body.equityCurve),
        { access: "public", contentType: "application/json" }
      );
      equityCurveUrl = blob.url;
    }

    if (body.trades && body.trades.length > 0) {
      const blob = await put(
        `results/${Date.now()}/trades.json`,
        JSON.stringify(body.trades),
        { access: "public", contentType: "application/json" }
      );
      tradesUrl = blob.url;
    }

    const id = await saveBacktestResult({
      strategyId: body.strategyId,
      symbol: body.symbol,
      timeframe: body.timeframe,
      startDate: body.startDate,
      endDate: body.endDate,
      initialCapital: body.initialCapital,
      finalCapital: body.finalCapital,
      totalReturn: body.totalReturn,
      sharpeRatio: body.sharpeRatio,
      sortinoRatio: body.sortinoRatio,
      maxDrawdown: body.maxDrawdown,
      winRate: body.winRate,
      profitFactor: body.profitFactor,
      totalTrades: body.totalTrades,
      winningTrades: body.winningTrades,
      losingTrades: body.losingTrades,
      avgWin: body.avgWin,
      avgLoss: body.avgLoss,
      equityCurveUrl,
      tradesUrl,
    });

    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    console.error("Failed to save result:", error);
    return NextResponse.json(
      { error: "Failed to save result" },
      { status: 500 }
    );
  }
}
