"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import type { EconomicEvent, CreateEventInput } from "@/types";

const EVENTS_KEY = ["events"] as const;

async function fetchEvents(): Promise<EconomicEvent[]> {
  const res = await fetch("/api/events");
  if (!res.ok) {
    throw new Error(`Failed to fetch events: ${res.statusText}`);
  }
  return res.json();
}

async function postEvent(input: CreateEventInput): Promise<EconomicEvent> {
  const res = await fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(`Failed to create event: ${res.statusText}`);
  }
  return res.json();
}

async function removeEvent(id: number): Promise<void> {
  const res = await fetch(`/api/events/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error(`Failed to delete event: ${res.statusText}`);
  }
}

export function useEvents() {
  const queryClient = useQueryClient();

  const {
    data: events = [],
    isLoading,
    error,
  } = useQuery<EconomicEvent[]>({
    queryKey: EVENTS_KEY,
    queryFn: fetchEvents,
  });

  const createMutation = useMutation({
    mutationFn: postEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EVENTS_KEY });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: removeEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EVENTS_KEY });
    },
  });

  return {
    events,
    isLoading,
    error,
    createEvent: createMutation.mutateAsync,
    deleteEvent: deleteMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}
