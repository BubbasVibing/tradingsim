import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/demo/is-demo-mode";
import { eventSchema } from "@/lib/utils/validators";

export async function GET(req: Request) {
  try {
    if (isDemoMode()) {
      const { DEMO_EVENTS } = await import("@/lib/demo");
      return NextResponse.json(DEMO_EVENTS);
    }

    const { getEvents } = await import("@/lib/db/queries");
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") || "50", 10);
    const offset = parseInt(searchParams.get("offset") || "0", 10);

    const events = await getEvents(limit, offset);
    return NextResponse.json(events);
  } catch (error) {
    console.error("Failed to fetch events:", error);
    return NextResponse.json(
      { error: "Failed to fetch events" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    if (isDemoMode()) {
      const body = await req.json();
      const validated = eventSchema.parse(body);
      return NextResponse.json(
        { id: 100, message: "Event created (demo mode).", ...validated },
        { status: 201 }
      );
    }

    const { createEvent } = await import("@/lib/db/queries");
    const { inngest } = await import("@/lib/inngest/client");
    const body = await req.json();
    const validated = eventSchema.parse(body);

    const eventId = await createEvent(validated);

    // Trigger AI thesis generation via Inngest
    await inngest.send({
      name: "event/created",
      data: {
        id: eventId,
        type: validated.type,
        timestamp: validated.timestamp,
        description: validated.description,
        impactScore: validated.impactScore,
      },
    });

    return NextResponse.json(
      {
        id: eventId,
        message: "Event created. AI thesis generation in progress.",
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation failed", details: error },
        { status: 400 }
      );
    }
    console.error("Failed to create event:", error);
    return NextResponse.json(
      { error: "Failed to create event" },
      { status: 500 }
    );
  }
}
