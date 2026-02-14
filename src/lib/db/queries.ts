import { sql } from "@vercel/postgres";
import type {
  EconomicEvent,
  CreateEventInput,
  AIThesis,
  Strategy,
  CreateStrategyInput,
  SavedBacktestResult,
} from "@/types";

// ── Events ──────────────────────────────────────────────────

export async function getEvents(limit = 50, offset = 0) {
  const { rows } = await sql`
    SELECT id, type, timestamp, description, impact_score, metadata, created_at
    FROM events
    ORDER BY timestamp DESC
    LIMIT ${limit} OFFSET ${offset}
  `;
  return rows.map(mapEventRow);
}

export async function getEventById(id: number) {
  const { rows } = await sql`
    SELECT id, type, timestamp, description, impact_score, metadata, created_at
    FROM events WHERE id = ${id}
  `;
  return rows[0] ? mapEventRow(rows[0]) : null;
}

export async function getEventsByType(type: string) {
  const { rows } = await sql`
    SELECT id, type, timestamp, description, impact_score, metadata, created_at
    FROM events WHERE type = ${type}
    ORDER BY timestamp DESC
  `;
  return rows.map(mapEventRow);
}

export async function createEvent(input: CreateEventInput): Promise<number> {
  const { rows } = await sql`
    INSERT INTO events (type, timestamp, description, impact_score, metadata)
    VALUES (${input.type}, ${input.timestamp}, ${input.description},
            ${input.impactScore}, ${JSON.stringify(input.metadata || {})})
    RETURNING id
  `;
  return rows[0].id;
}

export async function updateEvent(id: number, input: Partial<CreateEventInput>) {
  const fields: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  if (input.type !== undefined) {
    fields.push(`type = $${paramIndex++}`);
    values.push(input.type);
  }
  if (input.timestamp !== undefined) {
    fields.push(`timestamp = $${paramIndex++}`);
    values.push(input.timestamp);
  }
  if (input.description !== undefined) {
    fields.push(`description = $${paramIndex++}`);
    values.push(input.description);
  }
  if (input.impactScore !== undefined) {
    fields.push(`impact_score = $${paramIndex++}`);
    values.push(input.impactScore);
  }
  if (input.metadata !== undefined) {
    fields.push(`metadata = $${paramIndex++}`);
    values.push(JSON.stringify(input.metadata));
  }

  if (fields.length === 0) return;

  // Use raw sql for dynamic updates
  await sql.query(
    `UPDATE events SET ${fields.join(", ")} WHERE id = $${paramIndex}`,
    [...values, id]
  );
}

export async function deleteEvent(id: number) {
  await sql`DELETE FROM events WHERE id = ${id}`;
}

// ── AI Theses ───────────────────────────────────────────────

export async function getThesisForEvent(eventId: number) {
  const { rows } = await sql`
    SELECT id, event_id, thesis, confidence, model_version, created_at
    FROM ai_theses WHERE event_id = ${eventId}
    ORDER BY created_at DESC LIMIT 1
  `;
  return rows[0] ? mapThesisRow(rows[0]) : null;
}

export async function getAllTheses() {
  const { rows } = await sql`
    SELECT id, event_id, thesis, confidence, model_version, created_at
    FROM ai_theses ORDER BY created_at DESC
  `;
  return rows.map(mapThesisRow);
}

export async function saveThesis(
  eventId: number,
  thesis: object,
  confidence: number,
  modelVersion: string
) {
  const { rows } = await sql`
    INSERT INTO ai_theses (event_id, thesis, confidence, model_version)
    VALUES (${eventId}, ${JSON.stringify(thesis)}, ${confidence}, ${modelVersion})
    RETURNING id
  `;
  return rows[0].id;
}

// ── Strategies ──────────────────────────────────────────────

export async function getStrategies() {
  const { rows } = await sql`
    SELECT id, name, description, logic, is_active, created_at, updated_at
    FROM strategies ORDER BY updated_at DESC
  `;
  return rows.map(mapStrategyRow);
}

export async function getStrategyById(id: number) {
  const { rows } = await sql`
    SELECT id, name, description, logic, is_active, created_at, updated_at
    FROM strategies WHERE id = ${id}
  `;
  return rows[0] ? mapStrategyRow(rows[0]) : null;
}

export async function createStrategy(input: CreateStrategyInput): Promise<number> {
  const { rows } = await sql`
    INSERT INTO strategies (name, description, logic)
    VALUES (${input.name}, ${input.description || ""}, ${JSON.stringify({ rules: input.rules })})
    RETURNING id
  `;
  return rows[0].id;
}

export async function updateStrategy(id: number, input: Partial<CreateStrategyInput>) {
  if (input.name !== undefined) {
    await sql`UPDATE strategies SET name = ${input.name}, updated_at = NOW() WHERE id = ${id}`;
  }
  if (input.description !== undefined) {
    await sql`UPDATE strategies SET description = ${input.description}, updated_at = NOW() WHERE id = ${id}`;
  }
  if (input.rules !== undefined) {
    await sql`UPDATE strategies SET logic = ${JSON.stringify({ rules: input.rules })}, updated_at = NOW() WHERE id = ${id}`;
  }
}

export async function deleteStrategy(id: number) {
  await sql`DELETE FROM strategies WHERE id = ${id}`;
}

// ── Backtest Results ────────────────────────────────────────

export async function getBacktestResults(strategyId?: number, limit = 20) {
  if (strategyId) {
    const { rows } = await sql`
      SELECT * FROM backtest_results
      WHERE strategy_id = ${strategyId}
      ORDER BY created_at DESC LIMIT ${limit}
    `;
    return rows.map(mapBacktestRow);
  }
  const { rows } = await sql`
    SELECT * FROM backtest_results
    ORDER BY created_at DESC LIMIT ${limit}
  `;
  return rows.map(mapBacktestRow);
}

export async function getBacktestResultById(id: number) {
  const { rows } = await sql`
    SELECT * FROM backtest_results WHERE id = ${id}
  `;
  return rows[0] ? mapBacktestRow(rows[0]) : null;
}

export async function saveBacktestResult(result: {
  strategyId: number;
  symbol: string;
  timeframe: string;
  startDate: string;
  endDate: string;
  initialCapital: number;
  finalCapital: number;
  totalReturn: number;
  sharpeRatio: number;
  sortinoRatio: number;
  maxDrawdown: number;
  winRate: number;
  profitFactor: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  avgWin: number;
  avgLoss: number;
  equityCurveUrl?: string;
  tradesUrl?: string;
}): Promise<number> {
  const { rows } = await sql`
    INSERT INTO backtest_results (
      strategy_id, symbol, timeframe, start_date, end_date,
      initial_capital, final_capital, total_return, sharpe_ratio, sortino_ratio,
      max_drawdown, win_rate, profit_factor, total_trades, winning_trades,
      losing_trades, avg_win, avg_loss, equity_curve_url, trades_url
    ) VALUES (
      ${result.strategyId}, ${result.symbol}, ${result.timeframe},
      ${result.startDate}, ${result.endDate},
      ${result.initialCapital}, ${result.finalCapital},
      ${result.totalReturn}, ${result.sharpeRatio}, ${result.sortinoRatio},
      ${result.maxDrawdown}, ${result.winRate}, ${result.profitFactor},
      ${result.totalTrades}, ${result.winningTrades}, ${result.losingTrades},
      ${result.avgWin}, ${result.avgLoss},
      ${result.equityCurveUrl || null}, ${result.tradesUrl || null}
    ) RETURNING id
  `;
  return rows[0].id;
}

// ── Row mappers ─────────────────────────────────────────────

function mapEventRow(row: Record<string, unknown>): EconomicEvent {
  return {
    id: row.id as number,
    type: row.type as EconomicEvent["type"],
    timestamp: (row.timestamp as Date).toISOString(),
    description: row.description as string,
    impactScore: Number(row.impact_score),
    metadata: (row.metadata as Record<string, unknown>) || {},
    createdAt: (row.created_at as Date).toISOString(),
  };
}

function mapThesisRow(row: Record<string, unknown>): AIThesis {
  const thesis = row.thesis as Record<string, unknown>;
  return {
    id: row.id as number,
    eventId: row.event_id as number,
    priceImpactPercent: Number(thesis.priceImpactPercent),
    affectedSectors: thesis.affectedSectors as AIThesis["affectedSectors"],
    volatilityMultiplier: Number(thesis.volatilityMultiplier),
    durationDays: Number(thesis.durationDays),
    confidence: Number(row.confidence),
    reasoning: thesis.reasoning as string,
    modelVersion: row.model_version as string,
    createdAt: (row.created_at as Date).toISOString(),
  };
}

function mapStrategyRow(row: Record<string, unknown>): Strategy {
  const logic = row.logic as { rules: Strategy["rules"] };
  return {
    id: row.id as number,
    name: row.name as string,
    description: (row.description as string) || "",
    rules: logic.rules || [],
    isActive: row.is_active as boolean,
    createdAt: (row.created_at as Date).toISOString(),
    updatedAt: (row.updated_at as Date).toISOString(),
  };
}

function mapBacktestRow(row: Record<string, unknown>): SavedBacktestResult {
  return {
    id: row.id as number,
    strategyId: row.strategy_id as number,
    symbol: row.symbol as string,
    timeframe: row.timeframe as string,
    startDate: (row.start_date as Date).toISOString(),
    endDate: (row.end_date as Date).toISOString(),
    initialCapital: Number(row.initial_capital),
    finalCapital: Number(row.final_capital),
    totalReturn: Number(row.total_return),
    sharpeRatio: Number(row.sharpe_ratio),
    sortinoRatio: Number(row.sortino_ratio),
    maxDrawdown: Number(row.max_drawdown),
    winRate: Number(row.win_rate),
    profitFactor: Number(row.profit_factor),
    totalTrades: row.total_trades as number,
    winningTrades: row.winning_trades as number,
    losingTrades: row.losing_trades as number,
    avgWin: Number(row.avg_win),
    avgLoss: Number(row.avg_loss),
    equityCurveUrl: row.equity_curve_url as string | null,
    tradesUrl: row.trades_url as string | null,
    createdAt: (row.created_at as Date).toISOString(),
  };
}
