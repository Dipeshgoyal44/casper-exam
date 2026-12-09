"use client";

import { useEffect } from "react";

/** Registers the offline service worker (production builds only). */
export function ServiceWorkerRegister() {
  useEffect(() => {
    // iPhone Safari only shows :active (pressed) styles when the page listens
    // for touches. Without it, taps give no feedback and feel missed.
    const noop = () => {};
    document.addEventListener("touchstart", noop, { passive: true });
    return () => document.removeEventListener("touchstart", noop);
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
  }, []);
  return null;
}
