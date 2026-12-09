"use client";

import { useEffect, useRef, useState } from "react";
import * as T from "./timer";

/**
 * React wrapper around the pure timer engine. Starts at `startAt` (a timestamp
 * taken in the click handler that began the session). Re-renders ~4×/second.
 */
export function useTimer(
  phases: T.Phase[],
  startAt: number,
  onPhaseChange?: (p: T.Phase | undefined, done: boolean, index: number) => void,
) {
  const [state, setState] = useState<T.TimerState>(() => T.start(phases, startAt));
  const [now, setNow] = useState(startAt);
  const cb = useRef(onPhaseChange);
  useEffect(() => {
    cb.current = onPhaseChange;
  });

  useEffect(() => {
    if (state.done || state.pausedAt !== null) return;
    const step = () => {
      const t = Date.now();
      setNow(t);
      setState((s) => T.tick(s, t));
    };
    const id = window.setInterval(step, 250);
    document.addEventListener("visibilitychange", step);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", step);
    };
  }, [state]);

  const key = `${state.index}:${state.done}`;
  useEffect(() => {
    cb.current?.(T.current(state), state.done, state.index);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return {
    state,
    phase: T.current(state),
    remaining: T.remaining(state, now),
    done: state.done,
    paused: state.pausedAt != null,
    skip: () => setState((s) => T.skip(s, Date.now())),
    pause: () => setState((s) => T.pause(s, Date.now())),
    resume: () => {
      const t = Date.now();
      setNow(t);
      setState((s) => T.resume(s, t));
    },
  };
}
