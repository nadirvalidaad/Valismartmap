"use client";

import { useSyncExternalStore } from "react";
import { EMPTY_DB, STORAGE_KEY, parseDb, serializeDb, type Ctx, type LocalDb } from "./store";

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedDb: LocalDb = EMPTY_DB;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // storage blocked (e.g. private mode)
  }
}

function getSnapshot(): LocalDb {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedDb = parseDb(raw);
  }
  return cachedDb;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export function useLocalDb(): LocalDb {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY_DB);
}

export const browserCtx: Ctx = {
  id: () => crypto.randomUUID(),
  now: () => new Date().toISOString(),
};

/** Apply a change and persist it. Returns false if the browser refused to store it. */
export function mutateLocalDb(fn: (db: LocalDb) => LocalDb): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, serializeDb(fn(getSnapshot())));
  } catch {
    return false;
  }
  listeners.forEach((l) => l());
  return true;
}
