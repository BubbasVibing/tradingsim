"use client";

import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { OHLCVBar } from "@/types";
import { getCachedOHLCV, setCachedOHLCV } from "@/lib/data/indexeddb-cache";

interface FetchOHLCVParams {
  symbol: string;
  timeframe: string;
  year: number;
}

const OHLCV_KEY = "ohlcv-data";

/**
 * Fetches OHLCV data from the API with an IndexedDB caching layer.
 * On cache hit the network call is skipped entirely; on miss the data is
 * fetched from `/api/data/fetch-blob` and then persisted into IndexedDB for
 * subsequent loads.
 */
async function fetchWithCache(params: FetchOHLCVParams): Promise<OHLCVBar[]> {
  const { symbol, timeframe, year } = params;

  // 1. Try IndexedDB cache first
  const cached = await getCachedOHLCV(symbol, timeframe, year);
  if (cached) {
    return cached;
  }

  // 2. Fetch from Vercel Blob via our API route
  const searchParams = new URLSearchParams({
    symbol,
    timeframe,
    year: String(year),
  });

  const res = await fetch(`/api/data/fetch-blob?${searchParams.toString()}`);
  if (!res.ok) {
    throw new Error(
      `Failed to fetch OHLCV data for ${symbol}/${timeframe}/${year}: ${res.statusText}`
    );
  }

  const data: OHLCVBar[] = await res.json();

  // 3. Persist into IndexedDB for next time
  await setCachedOHLCV(symbol, timeframe, year, data);

  return data;
}

export function useOHLCVData(params: FetchOHLCVParams | null) {
  const queryClient = useQueryClient();

  const {
    data = [],
    isLoading,
    error,
    refetch,
  } = useQuery<OHLCVBar[]>({
    queryKey: [
      OHLCV_KEY,
      params?.symbol,
      params?.timeframe,
      params?.year,
    ],
    queryFn: () => {
      if (!params) return Promise.resolve([]);
      return fetchWithCache(params);
    },
    enabled: params !== null,
    staleTime: 24 * 60 * 60 * 1000, // 24 hours -- mirrors the IndexedDB TTL
    gcTime: 30 * 60 * 1000, // keep in React Query cache for 30 min
  });

  /**
   * Imperatively fetch data for arbitrary params (useful when you need to
   * load data outside the component's own query, e.g. for a backtest that
   * spans multiple years).
   */
  const fetchData = useCallback(
    async (fetchParams: FetchOHLCVParams): Promise<OHLCVBar[]> => {
      return queryClient.fetchQuery({
        queryKey: [
          OHLCV_KEY,
          fetchParams.symbol,
          fetchParams.timeframe,
          fetchParams.year,
        ],
        queryFn: () => fetchWithCache(fetchParams),
        staleTime: 24 * 60 * 60 * 1000,
      });
    },
    [queryClient]
  );

  return { data, isLoading, error, fetchData, refetch };
}
