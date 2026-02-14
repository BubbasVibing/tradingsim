"use client";

import { useState } from "react";
import { useEvents } from "@/hooks/useEvents";
import { EventTimeline } from "@/components/events/EventTimeline";
import { EventForm } from "@/components/events/EventForm";
import { AIThesisViewer } from "@/components/events/AIThesisViewer";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import type { EconomicEvent, CreateEventInput, AIThesis } from "@/types";

export default function EventsPage() {
  const { events, isLoading, createEvent, deleteEvent, isCreating } =
    useEvents();
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EconomicEvent | null>(
    null
  );
  const [thesis, setThesis] = useState<AIThesis | null>(null);
  const [thesisLoading, setThesisLoading] = useState(false);
  const [thesisDialogOpen, setThesisDialogOpen] = useState(false);

  async function handleCreateEvent(input: CreateEventInput) {
    try {
      await createEvent(input);
      setAddDialogOpen(false);
    } catch {
      // Error is handled by the mutation in useEvents
    }
  }

  async function handleDeleteEvent(id: number) {
    if (window.confirm("Are you sure you want to delete this event?")) {
      try {
        await deleteEvent(id);
        if (selectedEvent?.id === id) {
          setSelectedEvent(null);
          setThesis(null);
          setThesisDialogOpen(false);
        }
      } catch {
        // Error is handled by the mutation in useEvents
      }
    }
  }

  async function handleEventClick(event: EconomicEvent) {
    setSelectedEvent(event);
    setThesisDialogOpen(true);
    setThesis(null);
    setThesisLoading(true);

    try {
      const res = await fetch(`/api/events/${event.id}`);
      if (res.ok) {
        const data = await res.json();
        if (data.thesis) {
          setThesis(data.thesis);
        }
      }
    } catch {
      // Silently handle - thesis may not exist
    } finally {
      setThesisLoading(false);
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Economic Events</h1>
        </div>
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Loading events...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Economic Events</h1>
        <Button onClick={() => setAddDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Event
        </Button>
        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Add Economic Event</DialogTitle>
            </DialogHeader>
            <EventForm onSubmit={handleCreateEvent} isSubmitting={isCreating} />
          </DialogContent>
        </Dialog>
      </div>

      {events.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border bg-card p-12">
          <h3 className="text-lg font-medium">No Events Yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Add your first economic event to start analyzing market impacts.
          </p>
          <Button className="mt-4" onClick={() => setAddDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add First Event
          </Button>
        </div>
      ) : (
        <EventTimeline
          events={events}
          onEventClick={handleEventClick}
          onDeleteEvent={handleDeleteEvent}
        />
      )}

      {/* AI Thesis Dialog */}
      <Dialog open={thesisDialogOpen} onOpenChange={setThesisDialogOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {selectedEvent
                ? `AI Thesis - ${selectedEvent.description}`
                : "AI Thesis"}
            </DialogTitle>
          </DialogHeader>
          {thesisLoading ? (
            <div className="flex items-center justify-center py-8">
              <p className="text-muted-foreground">Loading AI thesis...</p>
            </div>
          ) : thesis ? (
            <AIThesisViewer thesis={thesis} />
          ) : (
            <div className="flex items-center justify-center py-8">
              <p className="text-muted-foreground">
                No AI thesis available for this event.
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
