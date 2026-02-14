"use client";

import { useState } from "react";
import type { EconomicEvent, EventType, CreateEventInput } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

const EVENT_TYPES: { value: EventType; label: string }[] = [
  { value: "FED_RATE_CUT", label: "Fed Rate Cut" },
  { value: "FED_RATE_HIKE", label: "Fed Rate Hike" },
  { value: "EARNINGS_BEAT", label: "Earnings Beat" },
  { value: "EARNINGS_MISS", label: "Earnings Miss" },
  { value: "GEOPOLITICAL", label: "Geopolitical" },
  { value: "REGULATORY", label: "Regulatory" },
  { value: "MACRO_DATA", label: "Macro Data" },
  { value: "BLACK_SWAN", label: "Black Swan" },
  { value: "CUSTOM", label: "Custom" },
];

interface EventFormProps {
  event?: EconomicEvent;
  onSubmit: (input: CreateEventInput) => void;
  onCancel?: () => void;
  isSubmitting?: boolean;
}

export function EventForm({ event, onSubmit, onCancel, isSubmitting }: EventFormProps) {
  const [type, setType] = useState<EventType>(event?.type ?? "CUSTOM");
  const [timestamp, setTimestamp] = useState(
    event?.timestamp
      ? new Date(event.timestamp).toISOString().slice(0, 16)
      : ""
  );
  const [description, setDescription] = useState(event?.description ?? "");
  const [impactScore, setImpactScore] = useState(event?.impactScore ?? 0);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!timestamp || !description.trim()) return;
    onSubmit({
      type,
      timestamp: new Date(timestamp).toISOString(),
      description: description.trim(),
      impactScore,
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{event ? "Edit Event" : "New Event"}</CardTitle>
        <CardDescription>
          {event
            ? "Update the economic event details."
            : "Create a new economic event for the simulation."}
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="event-type">Event Type</Label>
            <Select
              id="event-type"
              value={type}
              onChange={(e) => setType(e.target.value as EventType)}
            >
              {EVENT_TYPES.map((et) => (
                <option key={et.value} value={et.value}>
                  {et.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="event-timestamp">Date & Time</Label>
            <Input
              id="event-timestamp"
              type="datetime-local"
              value={timestamp}
              onChange={(e) => setTimestamp(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="event-description">Description</Label>
            <textarea
              id="event-description"
              className={cn(
                "flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              )}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the event..."
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="impact-score">Impact Score</Label>
              <span className="text-sm tabular-nums text-muted-foreground">
                {impactScore > 0 ? "+" : ""}
                {impactScore}
              </span>
            </div>
            <Input
              id="impact-score"
              type="range"
              min={-10}
              max={10}
              step={1}
              value={impactScore}
              onChange={(e) => setImpactScore(Number(e.target.value))}
              className="h-2 cursor-pointer"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>-10 (Very Negative)</span>
              <span>0</span>
              <span>+10 (Very Positive)</span>
            </div>
          </div>
        </CardContent>
        <CardFooter className="justify-end gap-2">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            disabled={!timestamp || !description.trim() || isSubmitting}
          >
            {event ? "Update Event" : "Create Event"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
