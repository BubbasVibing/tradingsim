"use client";

import { useEffect, useRef, useCallback } from "react";
import { wrap, type Remote } from "comlink";
import type { BacktestConfig, BacktestResult, BacktestProgress } from "@/types";
import { useBacktestStore } from "@/store/backtest-store";

// Worker interface matching what backtest.worker.ts exposes via Comlink
interface BacktestWorkerAPI {
  runBacktest(config: BacktestConfig): Promise<BacktestResult>;
}

export function useBacktest() {
  const workerRef = useRef<Worker | null>(null);
  const apiRef = useRef<Remote<BacktestWorkerAPI> | null>(null);

  const {
    isRunning,
    progress,
    result,
    error,
    setRunning,
    setProgress,
    setConfig,
    setResult,
    setError,
    addToHistory,
  } = useBacktestStore();

  // Initialize the web worker and wrap it with Comlink
  useEffect(() => {
    const worker = new Worker(
      new URL("@/workers/backtest.worker.ts", import.meta.url),
      { type: "module" }
    );

    // Listen for raw progress messages posted outside of Comlink's RPC channel
    worker.addEventListener("message", (event: MessageEvent) => {
      const data = event.data as BacktestProgress | undefined;
      if (data && data.type === "PROGRESS") {
        setProgress(data.progress);
      }
    });

    apiRef.current = wrap<BacktestWorkerAPI>(worker);
    workerRef.current = worker;

    return () => {
      worker.terminate();
      workerRef.current = null;
      apiRef.current = null;
    };
  }, [setProgress]);

  const runBacktest = useCallback(
    async (config: BacktestConfig): Promise<BacktestResult | null> => {
      if (!apiRef.current) {
        setError("Backtest worker is not initialized");
        return null;
      }

      try {
        setConfig(config);
        setRunning(true);
        setProgress(0);

        const backtestResult = await apiRef.current.runBacktest(config);

        setResult(backtestResult);
        addToHistory(backtestResult);

        return backtestResult;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Backtest failed unexpectedly";
        setError(message);
        return null;
      }
    },
    [setConfig, setRunning, setProgress, setResult, setError, addToHistory]
  );

  return { runBacktest, isRunning, progress, result, error };
}
