import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/demo/is-demo-mode";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const resultId = parseInt(id, 10);

    if (isDemoMode()) {
      const { getDemoResultById } = await import("@/lib/demo");
      const result = getDemoResultById(resultId);
      if (!result) {
        return NextResponse.json(
          { error: "Result not found" },
          { status: 404 }
        );
      }
      return NextResponse.json(result);
    }

    const { getBacktestResultById } = await import("@/lib/db/queries");
    const result = await getBacktestResultById(resultId);

    if (!result) {
      return NextResponse.json({ error: "Result not found" }, { status: 404 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to fetch result:", error);
    return NextResponse.json(
      { error: "Failed to fetch result" },
      { status: 500 }
    );
  }
}
