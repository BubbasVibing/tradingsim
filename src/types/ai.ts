export interface SectorImpact {
  sector: string;
  impact: number;
}

export interface AIThesis {
  id: number;
  eventId: number;
  priceImpactPercent: number;
  affectedSectors: SectorImpact[];
  volatilityMultiplier: number;
  durationDays: number;
  confidence: number;
  reasoning: string;
  modelVersion: string;
  createdAt: string;
}

export interface AIThesisRaw {
  priceImpactPercent: number;
  affectedSectors: SectorImpact[];
  volatilityMultiplier: number;
  durationDays: number;
  confidence: number;
  reasoning: string;
}
