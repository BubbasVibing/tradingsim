"use client";

import { useRouter } from "next/navigation";
import { StrategyBuilder } from "@/components/strategy/StrategyBuilder";
import { useStrategies } from "@/hooks/useStrategies";
import type { CreateStrategyInput } from "@/types";

export default function NewStrategyPage() {
  const router = useRouter();
  const { createStrategy, isCreating } = useStrategies();

  async function handleSave(input: CreateStrategyInput) {
    try {
      await createStrategy(input);
      router.push("/strategies");
    } catch {
      // Error is handled by the mutation in useStrategies
    }
  }

  function handleCancel() {
    router.back();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold">New Strategy</h1>
      <StrategyBuilder onSave={handleSave} onCancel={handleCancel} />
    </div>
  );
}
