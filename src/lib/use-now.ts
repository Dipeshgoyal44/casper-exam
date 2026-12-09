"use client";

import { useSyncExternalStore } from "react";

/** Current time, refreshed every 30 seconds. Returns 0 during server render. */
const INTERVAL = 30_000;
let snapshot = 0;
const listeners = new Set<() => void>();
let timer: number | undefined;

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (timer === undefined) {
    timer = window.setInterval(() => {
      snapshot = Date.now();
      listeners.forEach((l) => l());
    }, INTERVAL);
  }
  return () => {
    listeners.delete(cb);
    if (!listeners.size && timer !== undefined) {
      window.clearInterval(timer);
      timer = undefined;
    }
  };
}

function getSnapshot() {
  // Refresh lazily so the first client read is accurate.
  if (Date.now() - snapshot > INTERVAL) snapshot = Date.now();
  return snapshot;
}

export function useNow(): number {
  return useSyncExternalStore(subscribe, getSnapshot, () => 0);
}
