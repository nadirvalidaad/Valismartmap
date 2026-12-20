"use client";

import { useSyncExternalStore } from "react";

interface Options<T> {
  key: string;
  empty: T;
  parse: (raw: string | null) => T;
  serialize: (value: T) => string;
}

/**
 * Generic device-local store backed by localStorage, shared by demo-mode
 * modules. Data never leaves the browser.
 */
export function createLocalStore<T>({ key, empty, parse, serialize }: Options<T>) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null | undefined;
  let cached: T = empty;

  const readRaw = () => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null; // storage blocked
    }
  };

  const getSnapshot = (): T => {
    const raw = readRaw();
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cached = parse(raw);
    }
    return cached;
  };

  const subscribe = (cb: () => void) => {
    listeners.add(cb);
    window.addEventListener("storage", cb);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", cb);
    };
  };

  return {
    useStore: (): T => useSyncExternalStore(subscribe, getSnapshot, () => empty),
    /** Apply a change and persist it. Returns false if the browser refused to store it. */
    mutate(fn: (value: T) => T): boolean {
      try {
        window.localStorage.setItem(key, serialize(fn(getSnapshot())));
      } catch {
        return false;
      }
      listeners.forEach((l) => l());
      return true;
    },
  };
}

export const browserCtx = {
  id: () => crypto.randomUUID(),
  now: () => new Date().toISOString(),
};
