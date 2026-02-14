"use client";

import type { Trade } from "@/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import {
  formatCurrency,
  formatTimestamp,
  cn_pnl,
  cn_pnl_percent,
} from "@/lib/utils/formatters";

interface ResultsTableProps {
  trades: Trade[];
}

export function ResultsTable({ trades }: ResultsTableProps) {
  if (trades.length === 0) {
    return (
      <div className="text-center py-8 text-sm text-muted-foreground">
        No trades to display.
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Entry Date</TableHead>
          <TableHead>Exit Date</TableHead>
          <TableHead>Action</TableHead>
          <TableHead className="text-right">Entry Price</TableHead>
          <TableHead className="text-right">Exit Price</TableHead>
          <TableHead className="text-right">Size</TableHead>
          <TableHead className="text-right">P&L</TableHead>
          <TableHead className="text-right">P&L%</TableHead>
          <TableHead className="text-right">Commission</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {trades.map((trade) => (
          <TableRow key={trade.id}>
            <TableCell>{formatTimestamp(trade.entryTimestamp)}</TableCell>
            <TableCell>{formatTimestamp(trade.exitTimestamp)}</TableCell>
            <TableCell className="font-medium">{trade.action}</TableCell>
            <TableCell className="text-right tabular-nums">
              {formatCurrency(trade.entryPrice)}
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {formatCurrency(trade.exitPrice)}
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {trade.size.toFixed(4)}
            </TableCell>
            <TableCell
              className={cn(
                "text-right tabular-nums font-medium",
                trade.pnl >= 0
                  ? "text-green-600 dark:text-green-400"
                  : "text-red-600 dark:text-red-400"
              )}
            >
              {cn_pnl(trade.pnl)}
            </TableCell>
            <TableCell
              className={cn(
                "text-right tabular-nums",
                trade.pnlPercent >= 0
                  ? "text-green-600 dark:text-green-400"
                  : "text-red-600 dark:text-red-400"
              )}
            >
              {cn_pnl_percent(trade.pnlPercent)}
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {formatCurrency(trade.commission)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
