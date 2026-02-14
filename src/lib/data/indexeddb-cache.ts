"use client";

import { openDB, type IDBPDatabase } from "idb";
import type { OHLCVBar, AIThesis } from "@/types";

const DB_NAME = "trading-sim-cache";
const DB_VERSION = 1;

interface TradingSimDB {
  ohlcv: {
    key: string; // `${symbol}/${timeframe}/${year}`
    value: {
      key: string;
      data: OHLCVBar[];
      cachedAt: number;
    };
  };
  theses: {
    key: number; // eventId
    value: {
      eventId: number;
      thesis: AIThesis;
      cachedAt: number;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<TradingSimDB>> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<TradingSimDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("ohlcv")) {
          db.createObjectStore("ohlcv", { keyPath: "key" });
        }
        if (!db.objectStoreNames.contains("theses")) {
          db.createObjectStore("theses", { keyPath: "eventId" });
        }
      },
    });
  }
  return dbPromise;
}

// ── OHLCV Cache ─────────────────────────────────────────────

const OHLCV_TTL = 24 * 60 * 60 * 1000; // 24 hours

export async function getCachedOHLCV(
  symbol: string,
  timeframe: string,
  year: number
): Promise<OHLCVBar[] | null> {
  const db = await getDB();
  const key = `${symbol}/${timeframe}/${year}`;
  const entry = await db.get("ohlcv", key);

  if (!entry) return null;
  if (Date.now() - entry.cachedAt > OHLCV_TTL) {
    await db.delete("ohlcv", key);
    return null;
  }

  return entry.data;
}

export async function setCachedOHLCV(
  symbol: string,
  timeframe: string,
  year: number,
  data: OHLCVBar[]
): Promise<void> {
  const db = await getDB();
  const key = `${symbol}/${timeframe}/${year}`;
  await db.put("ohlcv", { key, data, cachedAt: Date.now() });
}

// ── AI Thesis Cache ─────────────────────────────────────────

export async function getCachedThesis(
  eventId: number
): Promise<AIThesis | null> {
  const db = await getDB();
  const entry = await db.get("theses", eventId);
  return entry?.thesis || null;
}

export async function setCachedThesis(
  eventId: number,
  thesis: AIThesis
): Promise<void> {
  const db = await getDB();
  await db.put("theses", { eventId, thesis, cachedAt: Date.now() });
}

export async function getCachedThesesForEvents(
  eventIds: number[]
): Promise<Map<number, AIThesis>> {
  const db = await getDB();
  const result = new Map<number, AIThesis>();

  for (const id of eventIds) {
    const entry = await db.get("theses", id);
    if (entry) {
      result.set(id, entry.thesis);
    }
  }

  return result;
}

// ── Cache Management ────────────────────────────────────────

export async function clearCache(): Promise<void> {
  const db = await getDB();
  await db.clear("ohlcv");
  await db.clear("theses");
}

export async function getCacheStats() {
  const db = await getDB();
  const ohlcvCount = await db.count("ohlcv");
  const thesesCount = await db.count("theses");
  return { ohlcvEntries: ohlcvCount, thesesEntries: thesesCount };
}
