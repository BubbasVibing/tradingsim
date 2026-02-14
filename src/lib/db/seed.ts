import { sql } from "@vercel/postgres";

/**
 * Seed the database with sample data for development.
 * Run via: npx tsx src/lib/db/seed.ts
 */
async function seed() {
  console.log("Seeding database...");

  // Create tables
  await sql`
    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      type VARCHAR(50) NOT NULL,
      timestamp TIMESTAMPTZ NOT NULL,
      description TEXT NOT NULL,
      impact_score DECIMAL(5, 2),
      metadata JSONB DEFAULT '{}',
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS ai_theses (
      id SERIAL PRIMARY KEY,
      event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
      thesis JSONB NOT NULL,
      confidence DECIMAL(3, 2),
      model_version VARCHAR(50),
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS strategies (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      description TEXT DEFAULT '',
      logic JSONB NOT NULL,
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS backtest_results (
      id SERIAL PRIMARY KEY,
      strategy_id INTEGER REFERENCES strategies(id) ON DELETE CASCADE,
      symbol VARCHAR(20) NOT NULL,
      timeframe VARCHAR(10) NOT NULL,
      start_date TIMESTAMPTZ NOT NULL,
      end_date TIMESTAMPTZ NOT NULL,
      initial_capital DECIMAL(18, 2),
      final_capital DECIMAL(18, 2),
      total_return DECIMAL(8, 4),
      sharpe_ratio DECIMAL(6, 4),
      sortino_ratio DECIMAL(6, 4),
      max_drawdown DECIMAL(6, 4),
      win_rate DECIMAL(5, 4),
      profit_factor DECIMAL(6, 4),
      total_trades INTEGER,
      winning_trades INTEGER,
      losing_trades INTEGER,
      avg_win DECIMAL(10, 2),
      avg_loss DECIMAL(10, 2),
      equity_curve_url TEXT,
      trades_url TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  // Seed sample events
  await sql`
    INSERT INTO events (type, timestamp, description, impact_score, metadata)
    VALUES
      ('FED_RATE_CUT', '2024-09-18T18:00:00Z', 'Federal Reserve cuts interest rates by 50bps to 4.75-5.00%', 8.5, '{"rate_change": -0.50, "previous_rate": 5.50}'),
      ('EARNINGS_BEAT', '2024-10-24T20:00:00Z', 'Tesla Q3 earnings beat expectations with strong delivery numbers', 6.0, '{"ticker": "TSLA", "eps_actual": 0.72, "eps_estimate": 0.58}'),
      ('GEOPOLITICAL', '2024-10-01T06:00:00Z', 'Escalation in Middle East tensions impacts oil markets', -4.5, '{"region": "Middle East", "commodity_impact": "oil"}'),
      ('MACRO_DATA', '2024-11-01T12:30:00Z', 'US Non-Farm Payrolls significantly below expectations', -3.0, '{"actual": 12000, "expected": 100000}'),
      ('REGULATORY', '2024-01-10T15:00:00Z', 'SEC approves spot Bitcoin ETFs', 9.0, '{"asset": "BTC", "etf_count": 11}')
    ON CONFLICT DO NOTHING
  `;

  // Seed a sample strategy
  await sql`
    INSERT INTO strategies (name, description, logic)
    VALUES (
      'RSI Mean Reversion',
      'Buy when RSI drops below 30 (oversold), sell when RSI rises above 70 (overbought)',
      ${JSON.stringify({
        rules: [
          {
            id: "rule-1",
            indicator: { type: "RSI", params: { period: 14 }, label: "RSI(14)" },
            operator: "<",
            value: 30,
            action: "BUY",
            size: 0.1,
            stopLoss: 5,
            takeProfit: 10,
          },
          {
            id: "rule-2",
            indicator: { type: "RSI", params: { period: 14 }, label: "RSI(14)" },
            operator: ">",
            value: 70,
            action: "SELL",
            size: 1.0,
          },
        ],
      })}
    )
    ON CONFLICT DO NOTHING
  `;

  console.log("Seed complete!");
}

seed().catch(console.error);
