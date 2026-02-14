import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/demo/is-demo-mode";

export async function GET() {
  try {
    if (isDemoMode()) {
      const { getDemoSymbols } = await import("@/lib/demo");
      return NextResponse.json(getDemoSymbols());
    }

    const { listAvailableData } = await import("@/lib/data/ohlcv-storage");
    const data = await listAvailableData();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Failed to list symbols:", error);
    return NextResponse.json(
      { error: "Failed to list available data" },
      { status: 500 }
    );
  }
}
