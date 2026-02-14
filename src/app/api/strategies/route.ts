import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/demo/is-demo-mode";
import { strategySchema } from "@/lib/utils/validators";

export async function GET() {
  try {
    if (isDemoMode()) {
      const { DEMO_STRATEGIES } = await import("@/lib/demo");
      return NextResponse.json(DEMO_STRATEGIES);
    }

    const { getStrategies } = await import("@/lib/db/queries");
    const strategies = await getStrategies();
    return NextResponse.json(strategies);
  } catch (error) {
    console.error("Failed to fetch strategies:", error);
    return NextResponse.json(
      { error: "Failed to fetch strategies" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    if (isDemoMode()) {
      const body = await req.json();
      const validated = strategySchema.parse(body);
      return NextResponse.json(
        { id: 100, ...validated },
        { status: 201 }
      );
    }

    const { createStrategy } = await import("@/lib/db/queries");
    const body = await req.json();
    const validated = strategySchema.parse(body);

    const id = await createStrategy(validated);
    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation failed", details: error },
        { status: 400 }
      );
    }
    console.error("Failed to create strategy:", error);
    return NextResponse.json(
      { error: "Failed to create strategy" },
      { status: 500 }
    );
  }
}
