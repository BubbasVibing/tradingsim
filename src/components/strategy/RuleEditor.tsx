"use client";

import { useState } from "react";
import type { StrategyRule, IndicatorType, ComparisonOperator, TradeAction } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

const INDICATOR_TYPES: IndicatorType[] = [
  "SMA",
  "EMA",
  "RSI",
  "MACD",
  "BBANDS",
  "ATR",
  "VOLUME",
];

const COMPARISON_OPERATORS: { value: ComparisonOperator; label: string }[] = [
  { value: "<", label: "Less than (<)" },
  { value: ">", label: "Greater than (>)" },
  { value: "<=", label: "Less or equal (<=)" },
  { value: ">=", label: "Greater or equal (>=)" },
  { value: "CROSSES_ABOVE", label: "Crosses Above" },
  { value: "CROSSES_BELOW", label: "Crosses Below" },
];

const TRADE_ACTIONS: TradeAction[] = ["BUY", "SELL", "SHORT", "COVER"];

interface RuleEditorProps {
  rule?: StrategyRule;
  onSave: (rule: StrategyRule) => void;
  onDelete?: () => void;
  onCancel?: () => void;
}

export function RuleEditor({ rule, onSave, onDelete, onCancel }: RuleEditorProps) {
  const [indicatorType, setIndicatorType] = useState<IndicatorType>(
    rule?.indicator.type ?? "SMA"
  );
  const [period, setPeriod] = useState<number>(
    rule?.indicator.params.period ?? 14
  );
  const [operator, setOperator] = useState<ComparisonOperator>(
    rule?.operator ?? ">"
  );
  const [value, setValue] = useState<number>(
    typeof rule?.value === "number" ? rule.value : 0
  );
  const [action, setAction] = useState<TradeAction>(rule?.action ?? "BUY");
  const [size, setSize] = useState<number>(rule?.size ?? 0.1);
  const [stopLoss, setStopLoss] = useState<number>(rule?.stopLoss ?? 0);
  const [takeProfit, setTakeProfit] = useState<number>(rule?.takeProfit ?? 0);

  function handleSave() {
    const newRule: StrategyRule = {
      id: rule?.id ?? crypto.randomUUID(),
      indicator: {
        type: indicatorType,
        params: { period },
        label: `${indicatorType}(${period})`,
      },
      operator,
      value,
      action,
      size,
      stopLoss: stopLoss > 0 ? stopLoss : undefined,
      takeProfit: takeProfit > 0 ? takeProfit : undefined,
    };
    onSave(newRule);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          {rule ? "Edit Rule" : "New Rule"}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="indicator-type">Indicator</Label>
            <Select
              id="indicator-type"
              value={indicatorType}
              onChange={(e) => setIndicatorType(e.target.value as IndicatorType)}
            >
              {INDICATOR_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="period">Period</Label>
            <Input
              id="period"
              type="number"
              min={1}
              value={period}
              onChange={(e) => setPeriod(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="operator">Condition</Label>
            <Select
              id="operator"
              value={operator}
              onChange={(e) =>
                setOperator(e.target.value as ComparisonOperator)
              }
            >
              {COMPARISON_OPERATORS.map((op) => (
                <option key={op.value} value={op.value}>
                  {op.label}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="comp-value">Value</Label>
            <Input
              id="comp-value"
              type="number"
              step="any"
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="action">Action</Label>
            <Select
              id="action"
              value={action}
              onChange={(e) => setAction(e.target.value as TradeAction)}
            >
              {TRADE_ACTIONS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="size">Position Size (0-1)</Label>
            <Input
              id="size"
              type="number"
              min={0}
              max={1}
              step={0.01}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="stop-loss">Stop Loss %</Label>
            <Input
              id="stop-loss"
              type="number"
              min={0}
              step={0.1}
              value={stopLoss}
              onChange={(e) => setStopLoss(Number(e.target.value))}
              placeholder="0 = disabled"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="take-profit">Take Profit %</Label>
            <Input
              id="take-profit"
              type="number"
              min={0}
              step={0.1}
              value={takeProfit}
              onChange={(e) => setTakeProfit(Number(e.target.value))}
              placeholder="0 = disabled"
            />
          </div>
        </div>
      </CardContent>
      <CardFooter className="justify-between">
        <div>
          {onDelete && (
            <Button variant="destructive" size="sm" onClick={onDelete}>
              Delete
            </Button>
          )}
        </div>
        <div className="flex gap-2">
          {onCancel && (
            <Button variant="outline" size="sm" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button size="sm" onClick={handleSave}>
            {rule ? "Update Rule" : "Add Rule"}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
