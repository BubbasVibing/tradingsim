import type { OHLCVBar, SymbolInfo } from "@/types";

// Seeded PRNG — mulberry32
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Box-Muller transform for normal distribution
function normalRandom(rand: () => number): number {
  const u1 = rand();
  const u2 = rand();
  return Math.sqrt(-2 * Math.log(u1 || 1e-10)) * Math.cos(2 * Math.PI * u2);
}

interface GenerateParams {
  symbol: string;
  timeframe: string;
  year: number;
}

interface SymbolConfig {
  startPrice: number;
  annualVol: number;
  annualDrift: number;
  tradingDaysPerYear: number;
  volumeBase: number;
}

const SYMBOL_CONFIGS: Record<string, SymbolConfig> = {
  BTCUSD: {
    startPrice: 42000,
    annualVol: 0.55,
    annualDrift: 0.15,
    tradingDaysPerYear: 365,
    volumeBase: 25000,
  },
  AAPL: {
    startPrice: 185,
    annualVol: 0.22,
    annualDrift: 0.1,
    tradingDaysPerYear: 252,
    volumeBase: 50_000_000,
  },
};

/**
 * Generate deterministic OHLCV data using Geometric Brownian Motion.
 * Same inputs always produce the same output.
 */
export function generateDemoOHLCV(params: GenerateParams): OHLCVBar[] {
  const config = SYMBOL_CONFIGS[params.symbol];
  if (!config) return [];

  // Create a deterministic seed from the params
  const seedStr = `${params.symbol}-${params.timeframe}-${params.year}`;
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = ((seed << 5) - seed + seedStr.charCodeAt(i)) | 0;
  }
  const rand = mulberry32(Math.abs(seed) || 1);

  const { startPrice, annualVol, annualDrift, tradingDaysPerYear, volumeBase } =
    config;

  const bars: OHLCVBar[] = [];
  const dt = 1 / tradingDaysPerYear;
  let price = startPrice;

  // Determine start date and number of bars
  const startDate = new Date(`${params.year}-01-01T00:00:00Z`);
  const endDate = new Date(`${params.year}-12-31T23:59:59Z`);

  // For daily timeframe, iterate day by day
  const msPerDay = 86400000;
  let currentDate = startDate.getTime();

  while (currentDate <= endDate.getTime()) {
    const date = new Date(currentDate);

    // For stocks, skip weekends
    if (params.symbol !== "BTCUSD") {
      const day = date.getUTCDay();
      if (day === 0 || day === 6) {
        currentDate += msPerDay;
        continue;
      }
    }

    // GBM step: S(t+dt) = S(t) * exp((mu - sigma^2/2)*dt + sigma*sqrt(dt)*Z)
    const z = normalRandom(rand);
    const drift = (annualDrift - 0.5 * annualVol * annualVol) * dt;
    const diffusion = annualVol * Math.sqrt(dt) * z;
    price = price * Math.exp(drift + diffusion);

    // Generate intraday OHLC from the close price
    const volatilityFactor = annualVol * Math.sqrt(dt);
    const intraHigh = price * (1 + Math.abs(normalRandom(rand)) * volatilityFactor * 0.5);
    const intraLow = price * (1 - Math.abs(normalRandom(rand)) * volatilityFactor * 0.5);
    const openOffset = normalRandom(rand) * volatilityFactor * 0.3;
    const open = price * (1 + openOffset);

    const high = Math.max(open, price, intraHigh);
    const low = Math.min(open, price, intraLow);

    // Volume with some randomness
    const volume = Math.round(
      volumeBase * (0.5 + rand() * 1.0) * (1 + Math.abs(z) * 0.5)
    );

    bars.push({
      timestamp: currentDate, // Unix milliseconds
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(price.toFixed(2)),
      volume,
    });

    currentDate += msPerDay;
  }

  return bars;
}

export function getDemoSymbols(): SymbolInfo[] {
  return [
    {
      symbol: "BTCUSD",
      name: "Bitcoin / US Dollar",
      type: "crypto",
      availableTimeframes: ["1d"],
      dataRange: { start: "2024-01-01", end: "2024-12-31" },
    },
    {
      symbol: "AAPL",
      name: "Apple Inc.",
      type: "stock",
      availableTimeframes: ["1d"],
      dataRange: { start: "2024-01-01", end: "2024-12-31" },
    },
  ];
}
