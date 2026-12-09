"use client";

import { useState, useSyncExternalStore } from "react";
import { Icon } from "./icons";
import { Card } from "./ui";

const KEY = "pt-install-hint-dismissed";

/** True in iPhone/iPad Safari when the app isn't installed to the Home Screen. */
function needsInstall(): boolean {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const standalone =
    (navigator as Navigator & { standalone?: boolean }).standalone === true || matchMedia("(display-mode: standalone)").matches;
  let dismissed = false;
  try {
    dismissed = localStorage.getItem(KEY) === "1";
  } catch {
    /* private mode */
  }
  return ios && !standalone && !dismissed;
}

const noop = () => () => {};

/**
 * Safari can clear a website's saved data after about a week without a visit.
 * Apps added to the Home Screen keep it, so nudge iPhone users to install.
 */
export function InstallHint() {
  const show = useSyncExternalStore(noop, needsInstall, () => false);
  const [hidden, setHidden] = useState(false);
  if (!show || hidden) return null;
  return (
    <Card className="mb-5 p-4 flex gap-3 items-start anim-rise" data-testid="install-hint">
      <Icon name="share" className="text-primary shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="font-semibold">Add Paws and Think to your Home Screen</p>
        <p className="mt-1 text-sm text-ink-soft">
          Tap Share, then <strong>Add to Home Screen</strong>. On iPhone, that keeps your practice saved. Safari can clear it after a
          week without a visit. It also works offline and full screen.
        </p>
      </div>
      <button
        onClick={() => {
          try {
            localStorage.setItem(KEY, "1");
          } catch {}
          setHidden(true);
        }}
        className="size-11 -m-2 grid place-items-center rounded-full hover:bg-surface-2 shrink-0"
        aria-label="Dismiss"
      >
        <Icon name="close" size={18} />
      </button>
    </Card>
  );
}
