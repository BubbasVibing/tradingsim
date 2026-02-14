export type EventType =
  | 'FED_RATE_CUT'
  | 'FED_RATE_HIKE'
  | 'EARNINGS_BEAT'
  | 'EARNINGS_MISS'
  | 'GEOPOLITICAL'
  | 'REGULATORY'
  | 'MACRO_DATA'
  | 'BLACK_SWAN'
  | 'CUSTOM';

export interface EconomicEvent {
  id: number;
  type: EventType;
  timestamp: string;
  description: string;
  impactScore: number;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface CreateEventInput {
  type: EventType;
  timestamp: string;
  description: string;
  impactScore: number;
  metadata?: Record<string, unknown>;
}
