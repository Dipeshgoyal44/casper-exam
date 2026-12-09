"use client";

import { useEffect } from "react";

/**
 * Keeps the screen on while `active`. Phones otherwise dim and lock mid-answer
 * (iPhone's default auto-lock is 30 seconds), which stops video recording and
 * hides the timer. Re-acquires the lock when the app comes back to the front,
 * since browsers drop it when hidden. Does nothing where unsupported.
 */
/** What the last wake lock request did, for diagnostics. */
export let wakeLockStatus = "not requested";

export function useWakeLock(active = true) {
  useEffect(() => {
    if (!active || typeof navigator === "undefined") return;
    if (!("wakeLock" in navigator)) {
      wakeLockStatus = "unsupported";
      return;
    }
    let lock: WakeLockSentinel | null = null;
    let live = true;
    const request = async () => {
      if (document.visibilityState !== "visible" || (lock && !lock.released)) return;
      try {
        const l = await navigator.wakeLock.request("screen");
        wakeLockStatus = "on";
        l.addEventListener?.("release", () => {
          wakeLockStatus = "released";
        });
        if (live) lock = l;
        else void l.release();
      } catch (e) {
        wakeLockStatus = `failed (${(e as Error)?.name || "error"})`;
        /* low battery mode, or not allowed: carry on without it */
      }
    };
    void request();
    document.addEventListener("visibilitychange", request);
    return () => {
      live = false;
      document.removeEventListener("visibilitychange", request);
      void lock?.release().catch(() => {});
    };
  }, [active]);
}
