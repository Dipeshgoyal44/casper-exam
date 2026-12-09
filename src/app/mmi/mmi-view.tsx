"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { Pip } from "@/components/mascots";
import { ScenarioPrompt } from "@/components/scenario";
import { SessionShell } from "@/components/session-shell";
import { Button, ButtonLink, Card, Chip, Eyebrow, LeafBurst, Spinner, cx } from "@/components/ui";
import { LAST_CHECKED, MMI, MASSEY } from "@/config/casper";
import { ALL_SCENARIOS, getScenario } from "@/content/scenarios";
import type { Scenario } from "@/content/types";
import { uid, type Attempt } from "@/lib/db";
import { followUpsDue, pickCircuit } from "@/lib/mmi";
import { DigDeeper } from "@/components/dig-deeper";
import { useApp } from "@/lib/store";
import { buildPhases, formatClock, type Phase } from "@/lib/timer";
import { useTimer } from "@/lib/use-timer";

const CIRCUITS = [1, 3, MMI.stations];
const READING_CHOICES = [60, 120, 180];
const CHANGEOVER_SECONDS = 60;

type Stage =
  | { type: "intro" }
  | { type: "station"; index: number; startAt: number }
  | { type: "changeover"; next: number; startAt: number }
  | { type: "done" };

export function MmiView() {
  const router = useRouter();
  const params = useSearchParams();
  const app = useApp();
  const [size, setSize] = useState(1);
  const [stations, setStations] = useState<Scenario[]>([]);
  const [stage, setStage] = useState<Stage>({ type: "intro" });
  const [saved, setSaved] = useState<Attempt[]>([]);
  const [circuitId] = useState(uid);

  if (!app.ready) return <Spinner />;
  const reading = app.settings.mmiReadingSeconds;
  const fixed = params.get("id") ? getScenario(params.get("id")!) : undefined;

  const close = () => {
    if (stage.type === "intro" || stage.type === "done" || confirm("Leave the MMI? Stations you’ve finished are saved.")) router.push("/practice");
  };

  const finishStation = (index: number, startAt: number) => {
    const a: Attempt = {
      id: uid(),
      scenarioId: stations[index].id,
      mode: "mmi",
      createdAt: startAt,
      mockId: stations.length > 1 ? circuitId : undefined,
    };
    void app.saveAttempt(a).then(() => setSaved((s) => [...s, a]));
    if (index + 1 < stations.length) setStage({ type: "changeover", next: index + 1, startAt: Date.now() });
    else setStage({ type: "done" });
  };

  if (stage.type === "station") {
    return (
      <Station
        key={stage.index}
        scenario={stations[stage.index]}
        title={stations.length > 1 ? `Station ${stage.index + 1} of ${stations.length}` : "MMI station"}
        readingSeconds={reading}
        startAt={stage.startAt}
        onClose={close}
        onDone={() => finishStation(stage.index, stage.startAt)}
      />
    );
  }

  if (stage.type === "changeover") {
    return (
      <Changeover
        key={stage.next}
        startAt={stage.startAt}
        next={stage.next}
        total={stations.length}
        onClose={close}
        onDone={() => setStage({ type: "station", index: stage.next, startAt: Date.now() })}
      />
    );
  }

  if (stage.type === "done") return <Done stations={stations} saved={saved} />;

  // ---- intro
  return (
    <SessionShell
      title="MMI stations"
      onClose={close}
      footer={
        <Button
          size="lg"
          icon="play"
          onClick={() => {
            setStations(fixed ? [fixed] : pickCircuit(ALL_SCENARIOS, app.cards, size));
            setStage({ type: "station", index: 0, startAt: Date.now() });
          }}
        >
          {fixed || size === 1 ? "Start the station" : `Start ${size} stations`}
        </Button>
      }
    >
      <div className="pt-6">
        <Pip size={72} mood="think" />
        <h1 className="mt-4 text-3xl font-semibold">Multiple mini interviews</h1>
        <p className="mt-2 text-ink-soft">
          Massey’s MMI is {MMI.stations} stations of {MMI.secondsPerStation / 60} minutes, usually in {MMI.usualMonth}. You read a short
          scenario, then talk it through with an interviewer who asks follow-ups. Checked {LAST_CHECKED}.
        </p>

        <Card className="mt-6 p-5 space-y-5">
          {fixed ? (
            <p>
              <span className="text-ink-soft">Station:</span> <strong>{fixed.title}</strong>
            </p>
          ) : (
            <fieldset>
              <legend className="font-semibold">How many stations?</legend>
              <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label="How many stations?">
                {CIRCUITS.map((n) => (
                  <ChoiceButton key={n} checked={size === n} onClick={() => setSize(n)}>
                    {n === MMI.stations ? `${n} (full)` : n}
                  </ChoiceButton>
                ))}
              </div>
              <p className="mt-2 text-sm text-ink-soft">
                About {Math.round((size * (reading + MMI.secondsPerStation) + (size - 1) * CHANGEOVER_SECONDS) / 60)} minutes.
              </p>
            </fieldset>
          )}
          <fieldset>
            <legend className="font-semibold">Reading time</legend>
            <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Reading time">
              {READING_CHOICES.map((s) => (
                <ChoiceButton key={s} checked={reading === s} onClick={() => app.saveSettings({ ...app.settings, mmiReadingSeconds: s })}>
                  {s / 60} min
                </ChoiceButton>
              ))}
            </div>
            <p className="mt-2 text-sm text-ink-soft">Massey says “a short time” but doesn’t give a number.</p>
          </fieldset>
        </Card>

        <Card className="mt-4 p-5">
          <Eyebrow>Best with a partner</Eyebrow>
          <p className="mt-2 text-ink-soft">
            Hand the phone to a friend once the station starts. They play the interviewer: ask the questions, then the follow-ups as they
            appear. On your own? Answer out loud as if someone’s across the table.
          </p>
        </Card>
        <p className="mt-4 text-sm text-ink-faint">{MASSEY.degree}. Practice only: these stations are made up.</p>
      </div>
    </SessionShell>
  );
}

function ChoiceButton({ checked, onClick, children }: { checked: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      role="radio"
      aria-checked={checked}
      onClick={onClick}
      className={cx(
        "h-12 rounded-xl font-semibold border transition-colors",
        checked ? "bg-primary text-primary-ink border-primary" : "bg-surface border-line hover:border-ink-faint",
      )}
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------- station

function Station({
  scenario,
  title,
  readingSeconds,
  startAt,
  onClose,
  onDone,
}: {
  scenario: Scenario;
  title: string;
  readingSeconds: number;
  startAt: number;
  onClose: () => void;
  onDone: () => void;
}) {
  const phases = useMemo(() => buildPhases("mmi", { mmiReadingSeconds: readingSeconds }), [readingSeconds]);
  const finished = useRef(false);
  const [asked, setAsked] = useState(0);
  const timer = useTimer(phases, startAt, (_p, done) => {
    if (done && !finished.current) {
      finished.current = true;
      setTimeout(onDone, 1200);
    }
  });

  const reading = timer.phase?.kind === "read";
  const total = timer.phase?.seconds ?? 1;
  const due = reading ? 0 : followUpsDue(total - timer.remaining, total, scenario.followUps.length);
  const shown = Math.max(asked, due);

  return (
    <SessionShell
      title={reading ? `${title} · Read` : title}
      onClose={onClose}
      timer={{ remaining: timer.remaining, total, done: timer.done, low: !reading && timer.remaining <= 60 }}
      footer={
        <Button size="lg" onClick={timer.skip} aria-disabled={timer.settling || undefined} disabled={timer.done} iconRight="arrowRight">
          {reading ? "Enter the room" : "End station"}
        </Button>
      }
    >
      <div className="pt-6">
        {reading ? (
          <>
            <Eyebrow>On the door</Eyebrow>
            <ScenarioPrompt scenario={scenario} large className="mt-2" />
            <p className="mt-8 text-center text-ink-soft">
              Read it and plan. You go in in{" "}
              <span className="font-semibold text-ink tabular-nums">{formatClock(timer.remaining)}</span>.
            </p>
          </>
        ) : (
          <div className="anim-rise">
            <details className="rounded-2xl border border-line bg-surface p-4">
              <summary className="font-semibold cursor-pointer">The scenario</summary>
              <ScenarioPrompt scenario={scenario} className="mt-3" />
            </details>

            <Eyebrow className="mt-6">Interviewer asks</Eyebrow>
            <ol className="mt-2 space-y-3">
              {scenario.questions.map((q, i) => (
                <li key={q}>
                  <Card className="p-4 text-lg leading-snug">
                    <span className="text-primary font-semibold mr-1">{i + 1}.</span> {q}
                  </Card>
                </li>
              ))}
            </ol>

            {scenario.followUps.length > 0 && (
              <section className="mt-6" aria-live="polite">
                <Eyebrow>Follow-ups</Eyebrow>
                <ol className="mt-2 space-y-3">
                  {scenario.followUps.slice(0, shown).map((f) => (
                    <li key={f} className="anim-rise">
                      <Card className="p-4 text-lg leading-snug border-primary/40">{f}</Card>
                    </li>
                  ))}
                </ol>
                {shown < scenario.followUps.length ? (
                  <Button variant="secondary" className="mt-3 w-full" icon="plus" onClick={() => setAsked(shown + 1)}>
                    Next follow-up ({scenario.followUps.length - shown} left)
                  </Button>
                ) : (
                  <>
                    <p className="mt-3 text-sm text-ink-soft">That’s every written follow-up. Keep going with these, or let them wrap up.</p>
                    <DigDeeper className="mt-3" />
                  </>
                )}
              </section>
            )}

            {timer.done && (
              <p className="mt-6 text-center font-semibold text-primary anim-pop" role="status">
                Time. Thank the interviewer and step out.
              </p>
            )}
          </div>
        )}
      </div>
    </SessionShell>
  );
}

// ---------------------------------------------------------------- between stations

function Changeover({
  startAt,
  next,
  total,
  onClose,
  onDone,
}: {
  startAt: number;
  next: number;
  total: number;
  onClose: () => void;
  onDone: () => void;
}) {
  const phases = useMemo<Phase[]>(() => [{ kind: "break", seconds: CHANGEOVER_SECONDS, skippable: true, label: "Move on" }], []);
  const timer = useTimer(phases, startAt, (_p, done) => done && onDone());
  return (
    <SessionShell
      title="Next station"
      onClose={onClose}
      footer={
        <Button size="lg" onClick={timer.skip} aria-disabled={timer.settling || undefined} iconRight="arrowRight">
          I’m ready
        </Button>
      }
    >
      <div className="pt-12 flex flex-col items-center text-center anim-rise">
        <Pip size={96} mood="rest" />
        <h1 className="mt-6 text-3xl font-semibold">Leave the last one at the door.</h1>
        <p className="mt-2 text-ink-soft">Every station is a fresh start. A slow breath, then the next one.</p>
        <p className="mt-8 font-display text-6xl font-semibold tabular-nums" data-testid="changeover-timer">
          {formatClock(timer.remaining)}
        </p>
        <p className="mt-6 text-ink-soft">
          Up next: station {next + 1} of {total}
        </p>
      </div>
    </SessionShell>
  );
}

function Done({ stations, saved }: { stations: Scenario[]; saved: Attempt[] }) {
  if (saved.length < stations.length) return <Spinner />;
  const byScenario = new Map(saved.map((a) => [a.scenarioId, a]));
  return (
    <main className="mx-auto max-w-xl px-5 pt-[max(2rem,env(safe-area-inset-top))] pb-16">
      <LeafBurst show />
      <div className="flex flex-col items-center text-center">
        <Pip size={120} mood="cheer" className="anim-pop" />
        <h1 className="mt-5 text-4xl font-semibold">{stations.length > 1 ? "Circuit done!" : "Station done!"}</h1>
        <p className="mt-2 text-lg text-ink-soft">Talking it through out loud is the hard part. Nice work.</p>
      </div>
      <h2 className="mt-10 text-2xl font-semibold">Rate how it went</h2>
      <p className="text-ink-soft">If someone played the interviewer, ask them too.</p>
      <ul className="mt-4 space-y-3">
        {stations.map((s, i) => {
          const a = byScenario.get(s.id);
          return (
            <li key={s.id}>
              <Link href={a ? `/review?attempt=${a.id}` : "#"}>
                <Card className="p-4 flex items-center gap-3 hover:border-ink-faint transition-colors">
                  <span className="size-8 shrink-0 rounded-full bg-surface-2 grid place-items-center text-sm font-semibold">{i + 1}</span>
                  <span className="flex-1 min-w-0 font-semibold truncate">{s.title}</span>
                  <Chip tone="honey">Rate</Chip>
                  <Icon name="arrowRight" size={18} className="text-ink-faint" />
                </Card>
              </Link>
            </li>
          );
        })}
      </ul>
      <ButtonLink href="/" size="lg" className="mt-8">
        Back home
      </ButtonLink>
    </main>
  );
}
