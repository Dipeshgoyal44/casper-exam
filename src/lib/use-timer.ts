"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as T from "./timer";

/** React wrapper around the pure timer engine. Re-renders ~4×/second while running. */
export function useTimer(phases: T.Phase[] | null, onPhaseChange?: (p: T.Phase | undefined, done: boolean) => void) {
  const [state, setState] = useState<T.TimerState | null>(null);
  const [now, setNow] = useState(0);
  const cb = useRef(onPhaseChange);
  useEffect(() => {
    cb.current = onPhaseChange;
  });

  const startTimer = useCallback(() => {
    if (!phases) return;
    const t = Date.now();
    setNow(t);
    setState(T.start(phases, t));
  }, [phases]);

  useEffect(() => {
    if (!state || state.done || state.pausedAt !== null) return;
    const step = () => {
      const t = Date.now();
      setNow(t);
      setState((s) => (s ? T.tick(s, t) : s));
    };
    const id = window.setInterval(step, 250);
    document.addEventListener("visibilitychange", step);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", step);
    };
  }, [state]);

  const key = state ? `${state.index}:${state.done}` : "";
  useEffect(() => {
    if (!state) return;
    cb.current?.(T.current(state), state.done);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return {
    state,
    phase: state ? T.current(state) : undefined,
    remaining: state ? T.remaining(state, now) : 0,
    done: state?.done ?? false,
    paused: state?.pausedAt != null,
    start: startTimer,
    skip: () => setState((s) => (s ? T.skip(s, Date.now()) : s)),
    pause: () => setState((s) => (s ? T.pause(s, Date.now()) : s)),
    resume: () => {
      const t = Date.now();
      setNow(t);
      setState((s) => (s ? T.resume(s, t) : s));
    },
  };
}
