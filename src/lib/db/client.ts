import { sql } from "@vercel/postgres";

export { sql };

export async function initializeDatabase() {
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

  await sql`CREATE INDEX IF NOT EXISTS idx_events_timestamp ON events(timestamp DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_events_type ON events(type)`;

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

  await sql`CREATE INDEX IF NOT EXISTS idx_ai_theses_event ON ai_theses(event_id)`;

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

  await sql`CREATE INDEX IF NOT EXISTS idx_backtest_strategy ON backtest_results(strategy_id, created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_backtest_symbol ON backtest_results(symbol)`;
}
