"use client";

import { useState } from "react";
import type { Strategy, StrategyRule, CreateStrategyInput } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { RuleEditor } from "./RuleEditor";

interface StrategyBuilderProps {
  strategy?: Strategy;
  onSave: (input: CreateStrategyInput) => void;
  onCancel?: () => void;
}

export function StrategyBuilder({
  strategy,
  onSave,
  onCancel,
}: StrategyBuilderProps) {
  const [name, setName] = useState(strategy?.name ?? "");
  const [description, setDescription] = useState(strategy?.description ?? "");
  const [rules, setRules] = useState<StrategyRule[]>(strategy?.rules ?? []);
  const [showRuleEditor, setShowRuleEditor] = useState(false);
  const [editingRuleIndex, setEditingRuleIndex] = useState<number | null>(null);

  function handleAddRule(rule: StrategyRule) {
    setRules((prev) => [...prev, rule]);
    setShowRuleEditor(false);
  }

  function handleUpdateRule(rule: StrategyRule) {
    if (editingRuleIndex === null) return;
    setRules((prev) => {
      const next = [...prev];
      next[editingRuleIndex] = rule;
      return next;
    });
    setEditingRuleIndex(null);
  }

  function handleDeleteRule(index: number) {
    setRules((prev) => prev.filter((_, i) => i !== index));
    setEditingRuleIndex(null);
  }

  function handleSave() {
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      description: description.trim() || undefined,
      rules,
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {strategy ? "Edit Strategy" : "New Strategy"}
        </CardTitle>
        <CardDescription>
          Define your trading strategy with a set of rules.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="strategy-name">Name</Label>
          <Input
            id="strategy-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Mean Reversion RSI"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="strategy-description">Description</Label>
          <textarea
            id="strategy-description"
            className={cn(
              "flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            )}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what this strategy does..."
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label>Rules ({rules.length})</Label>
            {!showRuleEditor && editingRuleIndex === null && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowRuleEditor(true)}
              >
                Add Rule
              </Button>
            )}
          </div>

          {rules.map((rule, index) =>
            editingRuleIndex === index ? (
              <RuleEditor
                key={rule.id}
                rule={rule}
                onSave={handleUpdateRule}
                onDelete={() => handleDeleteRule(index)}
                onCancel={() => setEditingRuleIndex(null)}
              />
            ) : (
              <div
                key={rule.id}
                className="flex items-center justify-between rounded-md border p-3"
              >
                <div className="flex items-center gap-2 text-sm">
                  <Badge variant="secondary">{rule.indicator.type}</Badge>
                  <span className="text-muted-foreground">
                    ({rule.indicator.params.period})
                  </span>
                  <span className="font-mono">{rule.operator}</span>
                  <span>
                    {typeof rule.value === "number"
                      ? rule.value
                      : rule.value.label}
                  </span>
                  <Badge
                    variant={
                      rule.action === "BUY" || rule.action === "COVER"
                        ? "default"
                        : "destructive"
                    }
                  >
                    {rule.action}
                  </Badge>
                  <span className="text-muted-foreground">
                    {(rule.size * 100).toFixed(0)}%
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingRuleIndex(index)}
                >
                  Edit
                </Button>
              </div>
            )
          )}

          {showRuleEditor && (
            <RuleEditor
              onSave={handleAddRule}
              onCancel={() => setShowRuleEditor(false)}
            />
          )}

          {rules.length === 0 && !showRuleEditor && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No rules yet. Add a rule to get started.
            </p>
          )}
        </div>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button onClick={handleSave} disabled={!name.trim()}>
          {strategy ? "Update Strategy" : "Save Strategy"}
        </Button>
      </CardFooter>
    </Card>
  );
}
