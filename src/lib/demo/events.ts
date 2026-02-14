import type { EconomicEvent } from "@/types";
import type { AIThesis } from "@/types";

export const DEMO_EVENTS: EconomicEvent[] = [
  {
    id: 1,
    type: "FED_RATE_CUT",
    timestamp: "2024-09-18T18:00:00Z",
    description:
      "Federal Reserve cuts interest rates by 50bps to 4.75-5.00%",
    impactScore: 8.5,
    metadata: { rate_change: -0.5, previous_rate: 5.5 },
    createdAt: "2024-09-18T18:00:00Z",
  },
  {
    id: 2,
    type: "EARNINGS_BEAT",
    timestamp: "2024-10-24T20:00:00Z",
    description:
      "Tesla Q3 earnings beat expectations with strong delivery numbers",
    impactScore: 6.0,
    metadata: { ticker: "TSLA", eps_actual: 0.72, eps_estimate: 0.58 },
    createdAt: "2024-10-24T20:00:00Z",
  },
  {
    id: 3,
    type: "GEOPOLITICAL",
    timestamp: "2024-10-01T06:00:00Z",
    description: "Escalation in Middle East tensions impacts oil markets",
    impactScore: -4.5,
    metadata: { region: "Middle East", commodity_impact: "oil" },
    createdAt: "2024-10-01T06:00:00Z",
  },
  {
    id: 4,
    type: "MACRO_DATA",
    timestamp: "2024-11-01T12:30:00Z",
    description: "US Non-Farm Payrolls significantly below expectations",
    impactScore: -3.0,
    metadata: { actual: 12000, expected: 100000 },
    createdAt: "2024-11-01T12:30:00Z",
  },
  {
    id: 5,
    type: "REGULATORY",
    timestamp: "2024-01-10T15:00:00Z",
    description: "SEC approves spot Bitcoin ETFs",
    impactScore: 9.0,
    metadata: { asset: "BTC", etf_count: 11 },
    createdAt: "2024-01-10T15:00:00Z",
  },
  {
    id: 6,
    type: "EARNINGS_MISS",
    timestamp: "2024-07-25T20:00:00Z",
    description:
      "Intel Q2 earnings miss with weak guidance, announces layoffs",
    impactScore: -5.5,
    metadata: { ticker: "INTC", eps_actual: 0.02, eps_estimate: 0.1 },
    createdAt: "2024-07-25T20:00:00Z",
  },
  {
    id: 7,
    type: "FED_RATE_HIKE",
    timestamp: "2024-03-20T18:00:00Z",
    description: "Fed holds rates steady but signals fewer cuts than expected",
    impactScore: -2.0,
    metadata: { rate_change: 0, forward_guidance: "hawkish" },
    createdAt: "2024-03-20T18:00:00Z",
  },
];

const DEMO_THESES: Record<number, AIThesis> = {
  1: {
    id: 1,
    eventId: 1,
    priceImpactPercent: 3.2,
    affectedSectors: [
      { sector: "Technology", impact: 4.1 },
      { sector: "Real Estate", impact: 5.2 },
      { sector: "Financials", impact: -2.1 },
    ],
    volatilityMultiplier: 1.8,
    durationDays: 30,
    confidence: 0.82,
    reasoning:
      "A 50bps rate cut is larger than the typical 25bps move, signaling the Fed sees urgency in supporting economic growth. This benefits rate-sensitive sectors like real estate and tech through lower borrowing costs, while potentially compressing bank net interest margins. Crypto assets like Bitcoin tend to rally on monetary easing as the dollar weakens and risk appetite increases.",
    modelVersion: "demo-v1",
    createdAt: "2024-09-18T18:05:00Z",
  },
  2: {
    id: 2,
    eventId: 2,
    priceImpactPercent: 2.5,
    affectedSectors: [
      { sector: "Automotive", impact: 5.0 },
      { sector: "Clean Energy", impact: 3.2 },
    ],
    volatilityMultiplier: 1.5,
    durationDays: 14,
    confidence: 0.75,
    reasoning:
      "Tesla's earnings beat driven by strong delivery numbers suggests improving demand and manufacturing efficiency. The positive surprise in EPS likely triggers short covering and momentum buying. The impact should spread to the broader EV and clean energy ecosystem.",
    modelVersion: "demo-v1",
    createdAt: "2024-10-24T20:05:00Z",
  },
  3: {
    id: 3,
    eventId: 3,
    priceImpactPercent: -1.8,
    affectedSectors: [
      { sector: "Energy", impact: 6.5 },
      { sector: "Airlines", impact: -4.0 },
      { sector: "Defense", impact: 3.0 },
    ],
    volatilityMultiplier: 2.2,
    durationDays: 45,
    confidence: 0.65,
    reasoning:
      "Geopolitical tensions in the Middle East create supply disruption risk for oil markets. Energy stocks benefit from higher oil prices, while airlines face margin compression. Defense sector sees increased spending expectations. Elevated uncertainty drives a significant volatility increase across equity markets.",
    modelVersion: "demo-v1",
    createdAt: "2024-10-01T06:05:00Z",
  },
  5: {
    id: 5,
    eventId: 5,
    priceImpactPercent: 8.5,
    affectedSectors: [
      { sector: "Cryptocurrency", impact: 9.0 },
      { sector: "Financials", impact: 3.5 },
    ],
    volatilityMultiplier: 2.5,
    durationDays: 60,
    confidence: 0.9,
    reasoning:
      "SEC approval of spot Bitcoin ETFs represents a landmark regulatory milestone that opens institutional access to Bitcoin. This dramatically increases the addressable market for BTC, bringing in pension funds, endowments, and retail investors through familiar brokerage accounts. Historical precedent from gold ETF approval suggests sustained price appreciation.",
    modelVersion: "demo-v1",
    createdAt: "2024-01-10T15:05:00Z",
  },
};

export function getDemoEventById(id: number): EconomicEvent | undefined {
  return DEMO_EVENTS.find((e) => e.id === id);
}

export function getDemoEventWithThesis(
  id: number
): { event: EconomicEvent; thesis: AIThesis | null } | null {
  const event = getDemoEventById(id);
  if (!event) return null;
  return { event, thesis: DEMO_THESES[id] ?? null };
}
