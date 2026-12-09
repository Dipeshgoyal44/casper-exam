"use client";

import { useCallback, useEffect, useState } from "react";
import { DEFAULT_AI, getAiSettings, saveAiSettings, type AiSettings } from "./db";

/**
 * AI feedback settings on this device, plus whether the server has a shared
 * key (null while checking or offline).
 */
export function useAi() {
  const [ai, setAi] = useState<AiSettings | null>(null);
  const [serverKey, setServerKey] = useState<boolean | null>(null);

  useEffect(() => {
    let live = true;
    getAiSettings()
      .then((a) => live && setAi(a))
      .catch(() => live && setAi(DEFAULT_AI));
    fetch("/api/feedback", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { serverKey?: boolean } | null) => live && setServerKey(j ? !!j.serverKey : null))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const save = useCallback(async (a: AiSettings) => {
    setAi(a);
    await saveAiSettings(a);
  }, []);

  const hasKey = !!ai?.apiKey.trim() || serverKey === true;
  return { ai, serverKey, hasKey, save };
}
