"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStrategies } from "@/hooks/useStrategies";
import { StrategyCard } from "@/components/strategy/StrategyCard";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function StrategiesPage() {
  const router = useRouter();
  const { strategies, isLoading, deleteStrategy, isDeleting } =
    useStrategies();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Strategies</h1>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-48 animate-pulse rounded-lg border bg-muted"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Strategies</h1>
        <Link href="/strategies/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Strategy
          </Button>
        </Link>
      </div>

      {strategies.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border bg-card p-12">
          <h3 className="text-lg font-medium">No Strategies Yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Create your first trading strategy to get started with backtesting.
          </p>
          <Link href="/strategies/new" className="mt-4">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create First Strategy
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {strategies.map((strategy) => (
            <StrategyCard
              key={strategy.id}
              strategy={strategy}
              onEdit={() => router.push(`/strategies/${strategy.id}`)}
              onDelete={() => {
                if (
                  window.confirm(
                    `Are you sure you want to delete "${strategy.name}"?`
                  )
                ) {
                  deleteStrategy(strategy.id);
                }
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
