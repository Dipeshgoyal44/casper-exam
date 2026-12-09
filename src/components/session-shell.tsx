"use client";

import type { ReactNode } from "react";
import { Icon } from "./icons";
import { cx } from "./ui";
import { formatClock } from "@/lib/timer";
import { useWakeLock } from "@/lib/use-wake-lock";

export type ShellTimer = { remaining: number; total: number; done: boolean; low?: boolean };

/** Full-screen layout for timed practice: header with close + timer, content, sticky footer. */
export function SessionShell({
  title,
  onClose,
  timer,
  footer,
  footerNote,
  children,
}: {
  title: string;
  onClose: () => void;
  timer?: ShellTimer;
  footer?: ReactNode;
  footerNote?: ReactNode;
  children: ReactNode;
}) {
  // Every timed practice screen uses this shell: keep the phone awake on it.
  useWakeLock();
  const pct = timer ? (timer.done ? 0 : (timer.remaining / Math.max(1, timer.total)) * 100) : 0;
  return (
    <div className="min-h-dvh flex flex-col">
      <header className="sticky top-0 z-20 bg-bg/90 backdrop-blur-md pt-[env(safe-area-inset-top)] border-b border-line">
        <div className="mx-auto max-w-xl flex items-center gap-2 px-3 h-14">
          <button onClick={onClose} className="size-11 grid place-items-center rounded-full hover:bg-surface-2" aria-label="Close">
            <Icon name="close" />
          </button>
          <p className="flex-1 font-semibold truncate">{title}</p>
          {timer && (
            <div
              className={cx(
                "flex items-center gap-2 rounded-full px-3 h-10 font-semibold tabular-nums transition-colors",
                timer.low ? "bg-accent-tint text-accent-ink" : "bg-surface-2",
              )}
              role="timer"
              aria-live="off"
              data-testid="timer"
            >
              <Icon name="clock" size={18} />
              {timer.done ? "0:00" : formatClock(timer.remaining)}
            </div>
          )}
        </div>
        {timer && (
          <div className="h-1 bg-surface-2">
            <div
              className={cx("h-full transition-[width] duration-300 ease-linear", timer.low ? "bg-accent" : "bg-primary")}
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
      </header>
      <main className="mx-auto max-w-xl w-full flex-1 px-5 pb-36">{children}</main>
      {footer && (
        <footer className="fixed bottom-0 inset-x-0 z-20 bg-bg/90 backdrop-blur-md border-t border-line pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
          <div className="mx-auto max-w-xl px-5 flex gap-3">{footer}</div>
          {footerNote && <p className="text-center text-sm text-ink-soft mt-2 px-5">{footerNote}</p>}
        </footer>
      )}
    </div>
  );
}
