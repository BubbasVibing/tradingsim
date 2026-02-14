"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import type { Strategy, CreateStrategyInput } from "@/types";

const STRATEGIES_KEY = ["strategies"] as const;

async function fetchStrategies(): Promise<Strategy[]> {
  const res = await fetch("/api/strategies");
  if (!res.ok) {
    throw new Error(`Failed to fetch strategies: ${res.statusText}`);
  }
  return res.json();
}

async function postStrategy(input: CreateStrategyInput): Promise<Strategy> {
  const res = await fetch("/api/strategies", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(`Failed to create strategy: ${res.statusText}`);
  }
  return res.json();
}

async function patchStrategy({
  id,
  ...data
}: Partial<Strategy> & { id: number }): Promise<Strategy> {
  const res = await fetch(`/api/strategies/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    throw new Error(`Failed to update strategy: ${res.statusText}`);
  }
  return res.json();
}

async function removeStrategy(id: number): Promise<void> {
  const res = await fetch(`/api/strategies/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) {
    throw new Error(`Failed to delete strategy: ${res.statusText}`);
  }
}

export function useStrategies() {
  const queryClient = useQueryClient();

  const {
    data: strategies = [],
    isLoading,
    error,
  } = useQuery<Strategy[]>({
    queryKey: STRATEGIES_KEY,
    queryFn: fetchStrategies,
  });

  const createMutation = useMutation({
    mutationFn: postStrategy,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STRATEGIES_KEY });
    },
  });

  const updateMutation = useMutation({
    mutationFn: patchStrategy,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STRATEGIES_KEY });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: removeStrategy,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STRATEGIES_KEY });
    },
  });

  return {
    strategies,
    isLoading,
    error,
    createStrategy: createMutation.mutateAsync,
    updateStrategy: updateMutation.mutateAsync,
    deleteStrategy: deleteMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}
