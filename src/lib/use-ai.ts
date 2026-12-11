"use client";

import { useCallback, useEffect, useState } from "react";
import { AI_MODELS } from "./ai-feedback";
import { DEFAULT_AI, getAiSettings, saveAiSettings, type AiSettings } from "./db";

/** The saved key for the chosen model’s provider. */
export function keyFor(ai: AiSettings): string {
  return (AI_MODELS[ai.model]?.provider === "openai" ? ai.openaiKey : ai.apiKey).trim();
}

/**
 * AI feedback settings on this device, plus whether the server has a shared
 * key (null while checking or offline).
 */
export function useAi() {
  const [ai, setAi] = useState<AiSettings | null>(null);
  const [serverKeys, setServerKeys] = useState<{ anthropic: boolean; openai: boolean } | null>(null);

  useEffect(() => {
    let live = true;
    getAiSettings()
      .then((a) => live && setAi(a))
      .catch(() => live && setAi(DEFAULT_AI));
    fetch("/api/feedback", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { serverKey?: boolean; openaiServerKey?: boolean } | null) =>
        live && setServerKeys(j ? { anthropic: !!j.serverKey, openai: !!j.openaiServerKey } : null),
      )
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const save = useCallback(async (a: AiSettings) => {
    setAi(a);
    await saveAiSettings(a);
  }, []);

  // Whether the server has a shared key for the chosen model’s provider (null while checking or offline).
  const provider = ai ? AI_MODELS[ai.model]?.provider ?? "anthropic" : "anthropic";
  const serverKey = serverKeys ? serverKeys[provider] : null;
  const hasKey = (!!ai && !!keyFor(ai)) || serverKey === true;
  // Video answers are turned into text with OpenAI, whichever model gives the feedback.
  const canTranscribe = (!!ai && !!ai.openaiKey.trim()) || serverKeys?.openai === true;
  return { ai, serverKey, hasKey, canTranscribe, checked: serverKeys !== null, save };
}
