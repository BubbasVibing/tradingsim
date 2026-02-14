import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/demo/is-demo-mode";
import { strategySchema } from "@/lib/utils/validators";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const strategyId = parseInt(id, 10);

    if (isDemoMode()) {
      const { getDemoStrategyById } = await import("@/lib/demo");
      const strategy = getDemoStrategyById(strategyId);
      if (!strategy) {
        return NextResponse.json(
          { error: "Strategy not found" },
          { status: 404 }
        );
      }
      return NextResponse.json(strategy);
    }

    const { getStrategyById } = await import("@/lib/db/queries");
    const strategy = await getStrategyById(strategyId);

    if (!strategy) {
      return NextResponse.json(
        { error: "Strategy not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(strategy);
  } catch (error) {
    console.error("Failed to fetch strategy:", error);
    return NextResponse.json(
      { error: "Failed to fetch strategy" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (isDemoMode()) {
      return NextResponse.json({ success: true });
    }

    const { updateStrategy } = await import("@/lib/db/queries");
    const body = await req.json();
    const validated = strategySchema.partial().parse(body);
    await updateStrategy(parseInt(id, 10), validated);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to update strategy:", error);
    return NextResponse.json(
      { error: "Failed to update strategy" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (isDemoMode()) {
      return NextResponse.json({ success: true });
    }

    const { deleteStrategy } = await import("@/lib/db/queries");
    await deleteStrategy(parseInt(id, 10));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete strategy:", error);
    return NextResponse.json(
      { error: "Failed to delete strategy" },
      { status: 500 }
    );
  }
}
