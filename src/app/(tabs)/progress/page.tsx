"use client";

import Link from "next/link";
import { Pip } from "@/components/mascots";
import { AspectIcon, Icon } from "@/components/icons";
import { ButtonLink, Card, Chip, Eyebrow, Page, Spinner } from "@/components/ui";
import { getScenario } from "@/content/scenarios";
import { ASPECTS, ASPECT_LABEL } from "@/content/types";
import { formatWhen } from "@/lib/dates";
import { useApp } from "@/lib/store";

export default function Progress() {
  const { ready, stats, attempts } = useApp();
  if (!ready) return <Spinner />;

  return (
    <Page className="pt-[max(1.5rem,env(safe-area-inset-top))]">
      <h1 className="pt-4 text-4xl font-semibold">Progress</h1>
      <p className="mt-2 text-ink-soft">From your own ratings. A guide to where to focus, not a prediction of your Casper score.</p>

      {attempts.length === 0 ? (
        <Card className="mt-6 p-8 text-center flex flex-col items-center">
          <Pip size={96} mood="rest" />
          <p className="mt-4 text-lg font-semibold">Nothing here yet</p>
          <p className="text-ink-soft">Finish a scenario and rate yourself to see your skills grow.</p>
          <ButtonLink href="/practice" className="mt-5">
            Start practising
          </ButtonLink>
        </Card>
      ) : (
        <>
          <Card className="mt-6 p-5">
            <Eyebrow>Skills</Eyebrow>
            <ul className="mt-3 space-y-3">
              {ASPECTS.map((a) => {
                const s = stats[a];
                return (
                  <li key={a}>
                    <Link href={`/learn/${a}`} className="flex items-center gap-3">
                      <AspectIcon aspect={a} size={20} className="text-primary shrink-0" />
                      <span className="w-32 shrink-0 text-[0.95rem]">{ASPECT_LABEL[a]}</span>
                      <span className="flex-1 h-2.5 rounded-full bg-surface-2 overflow-hidden" aria-hidden>
                        {s && (
                          <span
                            className="block h-full rounded-full bg-primary transition-[width] duration-700"
                            style={{ width: `${(s.score / 5) * 100}%` }}
                          />
                        )}
                      </span>
                      <span className="w-14 text-right text-sm tabular-nums text-ink-soft">
                        {s ? s.score.toFixed(1) : "–"}
                        <span className="sr-only"> out of 5 from {s?.count ?? 0} ratings</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Card>

          <h2 className="mt-8 mb-3 text-2xl font-semibold">History</h2>
          <ul className="space-y-3">
            {attempts.map((a) => {
              const s = getScenario(a.scenarioId);
              const rated = a.ratings && Object.keys(a.ratings).length > 0;
              const vals = rated ? Object.values(a.ratings!) : [];
              const avg = vals.length ? vals.reduce((x, y) => x + (y ?? 0), 0) / vals.length : 0;
              return (
                <li key={a.id}>
                  <Link href={`/review?attempt=${a.id}`}>
                    <Card className="p-4 flex items-center gap-3 hover:border-ink-faint transition-colors">
                      <span className="flex-1 min-w-0">
                        <span className="block font-semibold truncate">{s?.title ?? a.scenarioId}</span>
                        <span className="block text-sm text-ink-soft">
                          {formatWhen(a.createdAt)} · {a.mode}
                          {a.redoOf ? " · redo" : ""}
                        </span>
                      </span>
                      {rated ? <Chip tone="green">{avg.toFixed(1)}</Chip> : <Chip tone="honey">Not rated</Chip>}
                      <Icon name="arrowRight" size={18} className="text-ink-faint" />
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
