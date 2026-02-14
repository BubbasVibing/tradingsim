"use client";

import { create } from "zustand";
import type { Strategy, StrategyRule } from "@/types";

interface StrategyState {
  strategies: Strategy[];
  activeStrategy: Strategy | null;
  editingRules: StrategyRule[];
  setStrategies: (strategies: Strategy[]) => void;
  setActiveStrategy: (strategy: Strategy | null) => void;
  setEditingRules: (rules: StrategyRule[]) => void;
  addRule: (rule: StrategyRule) => void;
  updateRule: (id: string, rule: Partial<StrategyRule>) => void;
  removeRule: (id: string) => void;
}

export const useStrategyStore = create<StrategyState>((set) => ({
  strategies: [],
  activeStrategy: null,
  editingRules: [],

  setStrategies: (strategies) => set({ strategies }),

  setActiveStrategy: (activeStrategy) =>
    set({
      activeStrategy,
      editingRules: activeStrategy?.rules ?? [],
    }),

  setEditingRules: (editingRules) => set({ editingRules }),

  addRule: (rule) =>
    set((state) => ({
      editingRules: [...state.editingRules, rule],
    })),

  updateRule: (id, partial) =>
    set((state) => ({
      editingRules: state.editingRules.map((r) =>
        r.id === id ? { ...r, ...partial } : r
      ),
    })),

  removeRule: (id) =>
    set((state) => ({
      editingRules: state.editingRules.filter((r) => r.id !== id),
    })),
}));
