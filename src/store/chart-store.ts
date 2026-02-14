"use client";

import { create } from "zustand";
import type { OHLCVBar } from "@/types";

interface ChartState {
  symbol: string;
  timeframe: string;
  data: OHLCVBar[];
  visibleRange: { from: number; to: number } | null;
  overlays: string[]; // active indicator overlays
  eventMarkers: Array<{ timestamp: number; label: string; color: string }>;
  setSymbol: (symbol: string) => void;
  setTimeframe: (timeframe: string) => void;
  setData: (data: OHLCVBar[]) => void;
  setVisibleRange: (range: { from: number; to: number } | null) => void;
  toggleOverlay: (overlay: string) => void;
  setEventMarkers: (
    markers: Array<{ timestamp: number; label: string; color: string }>
  ) => void;
}

export const useChartStore = create<ChartState>((set) => ({
  symbol: "BTCUSD",
  timeframe: "1d",
  data: [],
  visibleRange: null,
  overlays: [],
  eventMarkers: [],

  setSymbol: (symbol) => set({ symbol }),

  setTimeframe: (timeframe) => set({ timeframe }),

  setData: (data) => set({ data }),

  setVisibleRange: (visibleRange) => set({ visibleRange }),

  toggleOverlay: (overlay) =>
    set((state) => ({
      overlays: state.overlays.includes(overlay)
        ? state.overlays.filter((o) => o !== overlay)
        : [...state.overlays, overlay],
    })),

  setEventMarkers: (eventMarkers) => set({ eventMarkers }),
}));
