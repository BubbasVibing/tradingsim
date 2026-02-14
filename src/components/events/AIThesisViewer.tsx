"use client";

import type { AIThesis } from "@/types";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatNumber, formatPercent } from "@/lib/utils/formatters";

interface AIThesisViewerProps {
  thesis: AIThesis | null;
  isLoading?: boolean;
}

function confidenceBadge(confidence: number): {
  label: string;
  variant: "default" | "secondary" | "destructive" | "outline";
} {
  if (confidence >= 0.8) return { label: "High", variant: "default" };
  if (confidence >= 0.5) return { label: "Medium", variant: "secondary" };
  return { label: "Low", variant: "destructive" };
}

function SkeletonLine({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "h-4 animate-pulse rounded bg-muted",
        className
      )}
    />
  );
}

export function AIThesisViewer({ thesis, isLoading }: AIThesisViewerProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">AI Thesis</CardTitle>
          <CardDescription>Generating analysis...</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <SkeletonLine className="h-12" />
            <SkeletonLine className="h-12" />
            <SkeletonLine className="h-12" />
            <SkeletonLine className="h-12" />
          </div>
          <SkeletonLine className="w-3/4" />
          <SkeletonLine className="w-full" />
          <SkeletonLine className="w-5/6" />
          <SkeletonLine className="w-2/3" />
        </CardContent>
      </Card>
    );
  }

  if (!thesis) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">AI Thesis</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            No thesis generated. Select an event to generate an AI analysis.
          </p>
        </CardContent>
      </Card>
    );
  }

  const badge = confidenceBadge(thesis.confidence);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">AI Thesis</CardTitle>
            <CardDescription>
              Model: {thesis.modelVersion}
            </CardDescription>
          </div>
          <Badge variant={badge.variant}>{badge.label} Confidence</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">
              Price Impact
            </p>
            <p
              className={cn(
                "text-lg font-bold tabular-nums",
                thesis.priceImpactPercent >= 0
                  ? "text-green-600 dark:text-green-400"
                  : "text-red-600 dark:text-red-400"
              )}
            >
              {thesis.priceImpactPercent >= 0 ? "+" : ""}
              {formatPercent(thesis.priceImpactPercent / 100)}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">
              Volatility Multiplier
            </p>
            <p className="text-lg font-bold tabular-nums">
              {formatNumber(thesis.volatilityMultiplier)}x
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">
              Duration
            </p>
            <p className="text-lg font-bold tabular-nums">
              {thesis.durationDays} {thesis.durationDays === 1 ? "day" : "days"}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">
              Confidence
            </p>
            <p className="text-lg font-bold tabular-nums">
              {formatPercent(thesis.confidence)}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">
            Affected Sectors
          </p>
          <div className="flex flex-wrap gap-2">
            {thesis.affectedSectors.map((sector) => (
              <Badge
                key={sector.sector}
                variant={sector.impact >= 0 ? "secondary" : "destructive"}
              >
                {sector.sector}{" "}
                <span className="ml-1 tabular-nums">
                  {sector.impact >= 0 ? "+" : ""}
                  {formatPercent(sector.impact / 100)}
                </span>
              </Badge>
            ))}
            {thesis.affectedSectors.length === 0 && (
              <span className="text-sm text-muted-foreground">
                No specific sectors identified.
              </span>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">
            Reasoning
          </p>
          <p className="text-sm leading-relaxed">{thesis.reasoning}</p>
        </div>
      </CardContent>
    </Card>
  );
}
