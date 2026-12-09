"use client";

import Link from "next/link";
import { StickerBook } from "@/components/stickers";
import { useState } from "react";
import { SkillTrend, WeeklyBars } from "@/components/charts";
import { Pip } from "@/components/mascots";
import { AspectIcon, Icon } from "@/components/icons";
import {
  ButtonLink,
  Card,
  Chip,
  Eyebrow,
  Page,
  Spinner,
  cx,
} from "@/components/ui";
import { getScenario } from "@/content/scenarios";
import { ASPECTS, ASPECT_LABEL, type Aspect } from "@/content/types";
import { formatWhen } from "@/lib/dates";
import { skillSeries, weeklyCounts } from "@/lib/progress";
import { weakestAspect } from "@/lib/srs";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/use-now";

const MODE_LABEL = {
  typed: "Typed",
  video: "Video",
  mmi: "MMI",
  drive: "Drive & hike",
} as const;

export default function Progress() {
  const { ready, stats, attempts } = useApp();
  const now = useNow();
  const [picked, setPicked] = useState<Aspect | null>(null);
  if (!ready) return <Spinner />;
  const rated = ASPECTS.filter((a) => stats[a]);
  const aspect = picked ?? weakestAspect(stats) ?? rated[0] ?? null;
  const series = aspect ? skillSeries(attempts, aspect) : [];
  const weeks = now ? weeklyCounts(attempts, now) : [];

  return (
    <Page className="pt-[max(1.5rem,env(safe-area-inset-top))]">
      <h1 className="pt-4 text-4xl font-semibold">Progress</h1>
      <p className="mt-2 text-ink-soft">
        From your own ratings. A guide to where to focus, not a prediction of
        your Casper score.
      </p>

      {attempts.length === 0 ? (
        <>
          <Card className="mt-6 p-8 text-center flex flex-col items-center">
            <Pip size={96} mood="rest" />
            <p className="mt-4 text-lg font-semibold">Nothing here yet</p>
            <p className="text-ink-soft">
              Finish a scenario and rate yourself to see your skills grow.
            </p>
            <ButtonLink href="/practice" className="mt-5">
              Start practising
            </ButtonLink>
          </Card>
          <StickerBook />
        </>
      ) : (
        <>
          <Card className="mt-6 p-5">
            <Eyebrow>Skills</Eyebrow>
            <ul className="mt-3 space-y-3">
              {ASPECTS.map((a) => {
                const s = stats[a];
                return (
                  <li key={a}>
                    <Link
                      href={`/learn/${a}`}
                      className="flex items-center gap-3"
                    >
                      <AspectIcon
                        aspect={a}
                        size={20}
                        className="text-primary shrink-0"
                      />
                      <span className="w-32 shrink-0 text-[0.95rem]">
                        {ASPECT_LABEL[a]}
                      </span>
                      <span
                        className="flex-1 h-2.5 rounded-full bg-surface-2 overflow-hidden"
                        aria-hidden
                      >
                        {s && (
                          <span
                            className="block h-full rounded-full bg-primary transition-[width] duration-700"
                            style={{ width: `${(s.score / 5) * 100}%` }}
                          />
                        )}
                      </span>
                      <span className="w-14 text-right text-sm tabular-nums text-ink-soft">
                        {s ? s.score.toFixed(1) : "–"}
                        <span className="sr-only">
                          {" "}
                          out of 5 from {s?.count ?? 0} ratings
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Card>

          {weeks.length > 0 && (
            <Card className="mt-4 p-5">
              <Eyebrow>Sessions per week</Eyebrow>
              <p className="mt-1 text-ink-soft text-sm">
                {attempts.length}{" "}
                {attempts.length === 1 ? "session" : "sessions"} in total
              </p>
              <div className="mt-4">
                <WeeklyBars weeks={weeks} />
              </div>
            </Card>
          )}

          {aspect && (
            <section className="mt-4">
              <div
                className="flex gap-2 overflow-x-auto -mx-5 px-5 pb-1 no-scrollbar"
                role="radiogroup"
                aria-label="Skill to chart"
              >
                {rated.map((a) => (
                  <button
                    key={a}
                    role="radio"
                    aria-checked={a === aspect}
                    onClick={() => setPicked(a)}
                    ref={
                      a === aspect
                        ? (el) => {
                            // Keep the chosen chip visible without scrolling the page.
                            const row = el?.parentElement;
                            if (el && row)
                              row.scrollLeft =
                                el.offsetLeft - row.offsetLeft - 20;
                          }
                        : undefined
                    }
                    className={cx(
                      "shrink-0 h-10 px-4 rounded-full border text-sm font-semibold transition-colors",
                      a === aspect
                        ? "bg-primary text-primary-ink border-primary"
                        : "bg-surface border-line",
                    )}
                  >
                    {ASPECT_LABEL[a]}
                  </button>
                ))}
              </div>
              <Card className="mt-3 p-5">
                <Eyebrow>{ASPECT_LABEL[aspect]} over time</Eyebrow>
                <p className="mt-1 text-ink-soft text-sm">
                  Dots are your ratings (1–5). The line is the trend.
                </p>
                <div className="mt-4" data-testid="skill-trend">
                  {series.length > 0 ? (
                    <SkillTrend points={series} label={ASPECT_LABEL[aspect]} />
                  ) : null}
                </div>
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer text-ink-soft">
                    Show as a table
                  </summary>
                  <table className="mt-2 w-full tabular-nums">
                    <thead>
                      <tr className="text-left text-ink-soft">
                        <th className="font-normal py-1">Date</th>
                        <th className="font-normal">Scenario</th>
                        <th className="font-normal text-right">Rating</th>
                        <th className="font-normal text-right">Trend</th>
                      </tr>
                    </thead>
                    <tbody>
                      {series.map((p) => (
                        <tr key={p.attemptId} className="border-t border-line">
                          <td className="py-1.5">{formatWhen(p.at)}</td>
                          <td className="truncate max-w-32">
                            {getScenario(p.scenarioId)?.title}
                          </td>
                          <td className="text-right">{p.rating}</td>
                          <td className="text-right">{p.trend.toFixed(1)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </details>
              </Card>
            </section>
          )}

          <StickerBook />

          <h2 className="mt-8 mb-3 text-2xl font-semibold">History</h2>
          {attempts.some((x) => x.recordingIds?.length) && (
            <Link
              href="/videos"
              className="-mt-1 mb-3 inline-flex items-center gap-1 min-h-11 text-primary font-semibold"
            >
              <Icon name="play" size={18} /> Your videos
            </Link>
          )}
          <ul className="space-y-3">
            {attempts.map((a) => {
              const s = getScenario(a.scenarioId);
              const rated = a.ratings && Object.keys(a.ratings).length > 0;
              const vals = rated ? Object.values(a.ratings!) : [];
              const avg = vals.length
                ? vals.reduce((x, y) => x + (y ?? 0), 0) / vals.length
                : 0;
              return (
                <li key={a.id}>
                  <Link href={`/review?attempt=${a.id}`}>
                    <Card className="p-4 flex items-center gap-3 hover:border-ink-faint transition-colors">
                      <span className="flex-1 min-w-0">
                        <span className="block font-semibold truncate">
                          {s?.title ?? a.scenarioId}
                        </span>
                        <span className="block text-sm text-ink-soft">
                          {formatWhen(a.createdAt)} · {MODE_LABEL[a.mode]}
                          {a.redoOf ? " · redo" : ""}
                        </span>
                      </span>
                      {rated ? (
                        <Chip tone="green">{avg.toFixed(1)}</Chip>
                      ) : (
                        <Chip tone="honey">Not rated</Chip>
                      )}
                      <Icon
                        name="arrowRight"
                        size={18}
                        className="text-ink-faint"
                      />
                    </Card>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Page>
  );
}
