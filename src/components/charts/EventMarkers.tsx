"use client";

import { useState } from "react";
import type { EconomicEvent, EventType } from "@/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/utils/formatters";

interface EventMarkersProps {
  events: EconomicEvent[];
  onEventClick?: (event: EconomicEvent) => void;
  className?: string;
}

const EVENT_COLORS: Record<EventType, string> = {
  FED_RATE_CUT: "#22c55e",
  FED_RATE_HIKE: "#ef4444",
  EARNINGS_BEAT: "#3b82f6",
  EARNINGS_MISS: "#f97316",
  GEOPOLITICAL: "#a855f7",
  REGULATORY: "#eab308",
  MACRO_DATA: "#06b6d4",
  BLACK_SWAN: "#ec4899",
  CUSTOM: "#6b7280",
};

const EVENT_LABELS: Record<EventType, string> = {
  FED_RATE_CUT: "Rate Cut",
  FED_RATE_HIKE: "Rate Hike",
  EARNINGS_BEAT: "Earnings Beat",
  EARNINGS_MISS: "Earnings Miss",
  GEOPOLITICAL: "Geopolitical",
  REGULATORY: "Regulatory",
  MACRO_DATA: "Macro Data",
  BLACK_SWAN: "Black Swan",
  CUSTOM: "Custom",
};

export function EventMarkers({
  events,
  onEventClick,
  className,
}: EventMarkersProps) {
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  if (events.length === 0) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-lg border bg-card p-6 text-sm text-muted-foreground",
          className
        )}
      >
        No events to display
      </div>
    );
  }

  const sortedEvents = [...events].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  return (
    <div className={cn("rounded-lg border bg-card p-4", className)}>
      <h3 className="mb-4 text-sm font-medium text-muted-foreground">
        Event Timeline
      </h3>

      {/* Timeline bar */}
      <div className="relative">
        <div className="absolute left-3 top-0 h-full w-px bg-border" />

        <div className="space-y-4">
          {sortedEvents.map((event) => {
            const color = EVENT_COLORS[event.type];
            const isHovered = hoveredId === event.id;

            return (
              <div
                key={event.id}
                className={cn(
                  "relative flex cursor-pointer items-start gap-3 pl-8 transition-opacity",
                  onEventClick && "hover:opacity-80"
                )}
                onMouseEnter={() => setHoveredId(event.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onEventClick?.(event)}
              >
                {/* Dot on timeline */}
                <div
                  className={cn(
                    "absolute left-1.5 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-background transition-transform",
                    isHovered && "scale-125"
                  )}
                  style={{ backgroundColor: color }}
                />

                {/* Event content */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className="shrink-0 text-[10px]"
                      style={{ borderColor: color, color }}
                    >
                      {EVENT_LABELS[event.type]}
                    </Badge>
                    <span className="text-[11px] text-muted-foreground">
                      {formatDateTime(event.timestamp)}
                    </span>
                  </div>

                  {/* Description shown on hover */}
                  <p
                    className={cn(
                      "mt-1 text-xs leading-relaxed text-foreground/80 transition-all",
                      isHovered
                        ? "max-h-20 opacity-100"
                        : "max-h-0 overflow-hidden opacity-0"
                    )}
                  >
                    {event.description}
                  </p>

                  {/* Impact score indicator */}
                  {isHovered && (
                    <div className="mt-1.5 flex items-center gap-1.5">
                      <span className="text-[10px] text-muted-foreground">
                        Impact:
                      </span>
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <div
                            key={i}
                            className={cn(
                              "h-1.5 w-3 rounded-sm",
                              i < event.impactScore
                                ? "opacity-100"
                                : "opacity-20"
                            )}
                            style={{
                              backgroundColor:
                                i < event.impactScore ? color : "#6b7280",
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
