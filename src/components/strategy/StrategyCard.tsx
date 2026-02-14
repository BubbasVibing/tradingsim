"use client";

import type { Strategy } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { formatDate } from "@/lib/utils/formatters";

interface StrategyCardProps {
  strategy: Strategy;
  onEdit?: () => void;
  onDelete?: () => void;
  onSelect?: () => void;
}

export function StrategyCard({
  strategy,
  onEdit,
  onDelete,
  onSelect,
}: StrategyCardProps) {
  return (
    <Card
      className={onSelect ? "cursor-pointer hover:border-primary/50 transition-colors" : undefined}
      onClick={onSelect}
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">{strategy.name}</CardTitle>
            {strategy.description && (
              <CardDescription>{strategy.description}</CardDescription>
            )}
          </div>
          <Badge variant={strategy.isActive ? "default" : "secondary"}>
            {strategy.isActive ? "Active" : "Inactive"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span>
            {strategy.rules.length}{" "}
            {strategy.rules.length === 1 ? "rule" : "rules"}
          </span>
          <span>Created {formatDate(strategy.createdAt)}</span>
        </div>
      </CardContent>
      {(onEdit || onDelete) && (
        <CardFooter className="gap-2">
          {onEdit && (
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
            >
              Edit
            </Button>
          )}
          {onDelete && (
            <Button
              variant="destructive"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
            >
              Delete
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  );
}
