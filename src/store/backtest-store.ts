"use client";

import { create } from "zustand";
import type { BacktestConfig, BacktestResult } from "@/types";
import type { OHLCVBar } from "@/types";

export type AnimationPhase = "idle" | "waiting" | "animating" | "complete";

interface BacktestState {
  isRunning: boolean;
  progress: number;
  currentConfig: BacktestConfig | null;
  result: BacktestResult | null;
  error: string | null;
  history: BacktestResult[];

  // Animation state
  animationPhase: AnimationPhase;
  simulatedBars: OHLCVBar[];
  animationProgress: number;

  setRunning: (running: boolean) => void;
  setProgress: (progress: number) => void;
  setConfig: (config: BacktestConfig) => void;
  setResult: (result: BacktestResult) => void;
  setError: (error: string | null) => void;
  addToHistory: (result: BacktestResult) => void;
  clearResult: () => void;

  // Animation actions
  setSimulatedBars: (bars: OHLCVBar[]) => void;
  setAnimationPhase: (phase: AnimationPhase) => void;
  setAnimationProgress: (progress: number) => void;
}

export const useBacktestStore = create<BacktestState>((set) => ({
  isRunning: false,
  progress: 0,
  currentConfig: null,
  result: null,
  error: null,
  history: [],
  animationPhase: "idle",
  simulatedBars: [],
  animationProgress: 0,

  setRunning: (isRunning) =>
    set({
      isRunning,
      animationPhase: isRunning ? "waiting" : "idle",
      simulatedBars: isRunning ? [] : [],
      animationProgress: 0,
    }),

  setProgress: (progress) => set({ progress }),

  setConfig: (currentConfig) => set({ currentConfig, error: null }),

  setResult: (result) => set({ result, progress: 100 }),

  setError: (error) => set({ error, isRunning: false, animationPhase: "idle" }),

  addToHistory: (result) =>
    set((state) => ({ history: [...state.history, result] })),

  clearResult: () =>
    set({
      result: null,
      progress: 0,
      error: null,
      animationPhase: "idle",
      simulatedBars: [],
      animationProgress: 0,
    }),

  setSimulatedBars: (simulatedBars) =>
    set({ simulatedBars, animationPhase: "animating" }),

  setAnimationPhase: (animationPhase) => set((state) => ({
    animationPhase,
    isRunning: animationPhase === "complete" ? false : state.isRunning,
  })),

  setAnimationProgress: (animationProgress) => set({ animationProgress }),
}));
