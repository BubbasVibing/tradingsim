"use client";

import type { EconomicEvent } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/utils/formatters";

interface EventTimelineProps {
  events: EconomicEvent[];
  onEventClick?: (event: EconomicEvent) => void;
  onDeleteEvent?: (id: number) => void;
}

function impactColor(score: number): string {
  if (score >= 5) return "text-green-600 dark:text-green-400";
  if (score > 0) return "text-green-500 dark:text-green-300";
  if (score === 0) return "text-muted-foreground";
  if (score > -5) return "text-red-500 dark:text-red-300";
  return "text-red-600 dark:text-red-400";
}

function eventTypeBadgeVariant(
  type: string
): "default" | "secondary" | "destructive" | "outline" {
  switch (type) {
    case "FED_RATE_CUT":
    case "FED_RATE_HIKE":
      return "default";
    case "BLACK_SWAN":
      return "destructive";
    case "EARNINGS_BEAT":
    case "EARNINGS_MISS":
      return "secondary";
    default:
      return "outline";
  }
}

function formatEventType(type: string): string {
  return type
    .split("_")
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ");
}

export function EventTimeline({
  events,
  onEventClick,
  onDeleteEvent,
}: EventTimelineProps) {
  if (events.length === 0) {
    return (
      <div className="text-center py-8 text-sm text-muted-foreground">
        No events to display.
      </div>
    );
  }

  const sorted = [...events].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  return (
    <div className="relative space-y-0">
      <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />

      {sorted.map((event) => (
        <div key={event.id} className="relative pl-10 pb-8 last:pb-0">
          <div
            className={cn(
              "absolute left-[13px] top-1.5 h-3 w-3 rounded-full border-2 border-background",
              event.impactScore >= 0 ? "bg-primary" : "bg-destructive"
            )}
          />

          <div
            className={cn(
              "rounded-md border p-4 space-y-2",
              onEventClick && "cursor-pointer hover:border-primary/50 transition-colors"
            )}
            onClick={onEventClick ? () => onEventClick(event) : undefined}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant={eventTypeBadgeVariant(event.type)}>
                  {formatEventType(event.type)}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {formatDateTime(event.timestamp)}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={cn(
                    "text-sm font-semibold tabular-nums",
                    impactColor(event.impactScore)
                  )}
                >
                  {event.impactScore > 0 ? "+" : ""}
                  {event.impactScore}
                </span>
                {onDeleteEvent && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-muted-foreground hover:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteEvent(event.id);
                    }}
                  >
                    Delete
                  </Button>
                )}
              </div>
            </div>
            <p className="text-sm">{event.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
