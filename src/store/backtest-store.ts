"use client";

import { create } from "zustand";
import type { BacktestConfig, BacktestResult } from "@/types";

interface BacktestState {
  isRunning: boolean;
  progress: number;
  currentConfig: BacktestConfig | null;
  result: BacktestResult | null;
  error: string | null;
  history: BacktestResult[];
  setRunning: (running: boolean) => void;
  setProgress: (progress: number) => void;
  setConfig: (config: BacktestConfig) => void;
  setResult: (result: BacktestResult) => void;
  setError: (error: string | null) => void;
  addToHistory: (result: BacktestResult) => void;
  clearResult: () => void;
}

export const useBacktestStore = create<BacktestState>((set) => ({
  isRunning: false,
  progress: 0,
  currentConfig: null,
  result: null,
  error: null,
  history: [],

  setRunning: (isRunning) => set({ isRunning }),

  setProgress: (progress) => set({ progress }),

  setConfig: (currentConfig) => set({ currentConfig, error: null }),

  setResult: (result) =>
    set({ result, isRunning: false, progress: 100 }),

  setError: (error) => set({ error, isRunning: false }),

  addToHistory: (result) =>
    set((state) => ({ history: [...state.history, result] })),

  clearResult: () => set({ result: null, progress: 0, error: null }),
}));
