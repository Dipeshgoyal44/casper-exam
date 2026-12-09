"use client";

import Link from "next/link";
import { InstallHint } from "@/components/install-hint";
import { Pip } from "@/components/mascots";
import { AspectIcon, Icon, Paw } from "@/components/icons";
import { Card, Eyebrow, Page, Spinner } from "@/components/ui";
import { LESSON_BY_ASPECT } from "@/content/lessons";
import { ALL_SCENARIOS } from "@/content/scenarios";
import { ASPECT_LABEL } from "@/content/types";
import { daysUntil, formatDate, greeting } from "@/lib/dates";
import { focusAspect, pickNext, weakestAspect } from "@/lib/srs";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/use-now";
import { computeStreak, dayKey } from "@/lib/streak";
import { buildPlan } from "@/lib/plan";
import { NewSticker } from "@/components/stickers";
import { TodayCard } from "@/components/today-card";

export default function Home() {
  const { ready, profile, stats, cards, attempts, stories, flags, interviewPractised } = useApp();
  const now = useNow();

  if (!ready || !profile) return <Spinner />;

  const practised = attempts.filter((a) => a.ratings && Object.keys(a.ratings).length).map((a) => a.createdAt);
  const streak = computeStreak(practised, now, profile.daysPerWeek);
  const focus = focusAspect(stats);
  const weakest = weakestAspect(stats);
  const next = pickNext(ALL_SCENARIOS, cards, stats, now);
  const days = profile.testDate ? daysUntil(profile.testDate, now) : null;
  const today = dayKey(now);
  const doneToday =
    streak.practisedToday ||
    stories.some((x) => dayKey(x.createdAt) === today) ||
    Object.values(interviewPractised).some((t) => dayKey(t) === today);
  const plan = buildPlan({
    now,
    testDate: profile.testDate,
    startedAt: profile.createdAt,
    storyCount: stories.length,
    officialDone: flags.officialDone,
  });

  return (
    <Page className="pt-[max(1.5rem,env(safe-area-inset-top))]">
      <header className="flex items-center gap-4 pt-2 pb-5 anim-rise">
        <Pip size={76} mood={doneToday ? "cheer" : "happy"} className="anim-bob shrink-0 -ml-1" />
        <div>
          <p className="text-ink-soft">
            {greeting(now)}, {profile.name}
          </p>
          <h1 className="text-[2rem] leading-[1.1] font-semibold">
            {doneToday ? "Nice work today." : "Ready for a wander?"}
          </h1>
        </div>
      </header>

      <InstallHint />

      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4">
          <Eyebrow>Casper</Eyebrow>
          {days === null ? (
            <Link href="/settings#profile" className="mt-1 block text-primary font-semibold leading-snug">
              Add your test date
            </Link>
          ) : days > 0 ? (
            <>
              <p className="font-display text-4xl font-semibold text-primary tabular-nums mt-0.5" data-testid="countdown">{days}</p>
              <p className="text-sm text-ink-soft">{days === 1 ? "day" : "days"} · {formatDate(profile.testDate!)}</p>
            </>
          ) : days === 0 ? (
            <p className="font-display text-2xl font-semibold text-primary mt-1">Today. You’ve got this.</p>
          ) : (
            <p className="font-display text-2xl font-semibold text-primary mt-1">Done! Proud of you.</p>
          )}
        </Card>
        <Card className="p-4 bg-accent-tint border-transparent">
          <Eyebrow className="text-accent-ink">Streak</Eyebrow>
          <p className="font-display text-4xl font-semibold text-accent-ink tabular-nums mt-0.5 flex items-center gap-2" data-testid="streak">
            {streak.current}
            <Paw size={22} className="text-accent" />
          </p>
          <p className="text-sm text-accent-ink">Best: {streak.best} {streak.best === 1 ? "day" : "days"}</p>
        </Card>
      </div>

      <NewSticker />

      <TodayCard plan={plan} next={next ?? null} doneToday={doneToday} />

      <Link href={weakest ? `/learn/${weakest}` : "/learn"} className="block mt-4">
        <Card className="p-5 flex items-center gap-4 hover:border-ink-faint transition-colors">
          <span className="size-12 shrink-0 rounded-2xl bg-accent-tint text-accent-ink grid place-items-center">
            <AspectIcon aspect={weakest ?? focus} />
          </span>
          <span className="flex-1">
            <span className="block text-sm text-ink-soft">
              {weakest ? `Needs some love · ${stats[weakest]!.score.toFixed(1)} / 5` : "Your weakest skill shows up here"}
            </span>
            <span className="block font-display text-xl font-semibold">
              {weakest ? ASPECT_LABEL[weakest] : "Finish a session to find out"}
            </span>
          </span>
          <Icon name="arrowRight" className="text-ink-faint" />
        </Card>
      </Link>

      {!weakest && (
        <p className="mt-6 text-sm text-ink-soft text-center px-6">
          {LESSON_BY_ASPECT[focus].quickTip}
        </p>
      )}
    </Page>
  );
}
