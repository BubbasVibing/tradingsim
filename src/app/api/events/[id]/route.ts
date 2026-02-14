import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/demo/is-demo-mode";
import { eventSchema } from "@/lib/utils/validators";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const eventId = parseInt(id, 10);

    if (isDemoMode()) {
      const { getDemoEventWithThesis } = await import("@/lib/demo");
      const result = getDemoEventWithThesis(eventId);
      if (!result) {
        return NextResponse.json({ error: "Event not found" }, { status: 404 });
      }
      return NextResponse.json({ ...result.event, thesis: result.thesis });
    }

    const { getEventById, getThesisForEvent } = await import(
      "@/lib/db/queries"
    );
    const event = await getEventById(eventId);

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // Also fetch associated AI thesis
    const thesis = await getThesisForEvent(eventId);

    return NextResponse.json({ ...event, thesis });
  } catch (error) {
    console.error("Failed to fetch event:", error);
    return NextResponse.json(
      { error: "Failed to fetch event" },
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

    const { updateEvent } = await import("@/lib/db/queries");
    const body = await req.json();
    const validated = eventSchema.partial().parse(body);
    await updateEvent(parseInt(id, 10), validated);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to update event:", error);
    return NextResponse.json(
      { error: "Failed to update event" },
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

    const { deleteEvent } = await import("@/lib/db/queries");
    await deleteEvent(parseInt(id, 10));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete event:", error);
    return NextResponse.json(
      { error: "Failed to delete event" },
      { status: 500 }
    );
  }
}
