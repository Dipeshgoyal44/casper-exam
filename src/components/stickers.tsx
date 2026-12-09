"use client";

import { Icon } from "./icons";
import { Button, Card, cx } from "./ui";
import { Pip } from "./mascots";
import { STICKERS, earnedStickers, type Sticker } from "@/lib/stickers";
import { useApp } from "@/lib/store";
import { computeStreak } from "@/lib/streak";
import { useNow } from "@/lib/use-now";

function useEarned() {
  const app = useApp();
  const now = useNow();
  const practised = app.attempts.filter((a) => a.ratings && Object.keys(a.ratings).length).map((a) => a.createdAt);
  const best = computeStreak(practised, now, 7).best;
  return earnedStickers({
    attempts: app.attempts,
    stats: app.stats,
    stories: app.stories,
    interviewPractised: app.interviewPractised,
    bestStreak: best,
  });
}

export function StickerBadge({ s, earned, size = 64 }: { s: Sticker; earned: boolean; size?: number }) {
  return (
    <span
      className={cx(
        "relative grid place-items-center rounded-full shrink-0 rotate-[-6deg] transition-transform",
        earned
          ? s.tone === "green"
            ? "bg-primary text-primary-ink shadow-soft ring-4 ring-primary-tint"
            : "bg-accent text-white shadow-soft ring-4 ring-accent-tint"
          : "bg-surface-2 text-ink-faint border-2 border-dashed border-line",
      )}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <Icon name={s.icon} size={Math.round(size * 0.42)} />
    </span>
  );
}

/** Pip hands over any sticker she hasn't seen yet. */
export function NewSticker() {
  const app = useApp();
  const earned = useEarned();
  const fresh = STICKERS.find((s) => earned.has(s.id) && !app.flags.stickersSeen.includes(s.id));
  if (!fresh) return null;
  const markAll = () => app.saveFlags({ ...app.flags, stickersSeen: STICKERS.filter((s) => earned.has(s.id)).map((s) => s.id) });
  return (
    <Card className="mt-4 p-4 flex items-center gap-4 anim-pop border-accent/40" data-testid="new-sticker">
      <StickerBadge s={fresh} earned size={60} />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-ink-soft">Pip gave you a sticker!</p>
        <p className="font-display text-xl font-semibold leading-tight">{fresh.title}</p>
        <p className="text-sm text-ink-soft">{fresh.how}</p>
      </div>
      <Button variant="secondary" onClick={markAll} className="shrink-0 px-4">
        Yay
      </Button>
    </Card>
  );
}

/** All stickers, earned in colour and the rest as dashed outlines. */
export function StickerBook() {
  const earned = useEarned();
  return (
    <section className="mt-8" data-testid="sticker-book">
      <div className="flex items-end justify-between">
        <h2 className="text-2xl font-semibold">Pip’s stickers</h2>
        <p className="text-sm text-ink-soft tabular-nums">
          {earned.size} of {STICKERS.length}
        </p>
      </div>
      <Card className="mt-3 p-4">
        <ul className="grid grid-cols-3 gap-x-2 gap-y-5">
          {STICKERS.map((s) => {
            const got = earned.has(s.id);
            return (
              <li key={s.id} className="flex flex-col items-center text-center">
                <StickerBadge s={s} earned={got} />
                <span className={cx("mt-2 text-sm font-semibold leading-tight", !got && "text-ink-faint")}>{s.title}</span>
                <span className="text-xs text-ink-soft leading-snug mt-0.5">{got ? "Earned" : s.how}</span>
              </li>
            );
          })}
        </ul>
      </Card>
      <p className="mt-3 flex items-center gap-2 text-sm text-ink-soft">
        <Pip size={28} mood="happy" /> Collect them all by test day?
      </p>
    </section>
  );
}
