"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { StrategyBuilder } from "@/components/strategy/StrategyBuilder";
import { useStrategies } from "@/hooks/useStrategies";
import type { Strategy, CreateStrategyInput } from "@/types";

export default function EditStrategyPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { strategies, updateStrategy, isLoading: strategiesLoading } =
    useStrategies();
  const [strategy, setStrategy] = useState<Strategy | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (strategiesLoading) return;

    const id = Number(params.id);
    const found = strategies.find((s) => s.id === id);

    if (found) {
      setStrategy(found);
      setNotFound(false);
    } else {
      setNotFound(true);
    }
  }, [params.id, strategies, strategiesLoading]);

  async function handleSave(input: CreateStrategyInput) {
    if (!strategy) return;
    try {
      await updateStrategy({
        id: strategy.id,
        name: input.name,
        description: input.description,
        rules: input.rules,
      });
      router.push("/strategies");
    } catch {
      // Error is handled by the mutation in useStrategies
    }
  }

  function handleCancel() {
    router.back();
  }

  if (strategiesLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold">Edit Strategy</h1>
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Loading strategy...</p>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-bold">Edit Strategy</h1>
        <div className="flex flex-col items-center justify-center rounded-lg border bg-card p-12">
          <h3 className="text-lg font-medium">Strategy Not Found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            The strategy you are looking for does not exist or has been deleted.
          </p>
        </div>
      </div>
    );
  }

  if (!strategy) {
    return null;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Edit Strategy</h1>
      <StrategyBuilder
        strategy={strategy}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    </div>
  );
}
