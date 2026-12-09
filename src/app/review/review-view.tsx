"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AspectIcon, Icon, Paw } from "@/components/icons";
import { Pip } from "@/components/mascots";
import { AiFeedbackCard } from "@/components/ai-feedback-card";
import { AttemptAnswers } from "@/components/attempt-answers";
import { MadeUpNote, ScenarioPrompt } from "@/components/scenario";
import { Button, ButtonLink, Card, Eyebrow, LeafBurst, Page, Spinner, TopBar, cx } from "@/components/ui";
import { LESSON_BY_ASPECT } from "@/content/lessons";
import { MODEL_ANSWERS } from "@/content/model-answers";
import { RATING_LABELS, ratingMeaning } from "@/content/rating";
import { ALL_SCENARIOS, getScenario } from "@/content/scenarios";
import { ASPECT_LABEL, type Aspect } from "@/content/types";
import { getAttempt, type Attempt } from "@/lib/db";
import { formatWhen } from "@/lib/dates";
import { pickNext } from "@/lib/srs";
import { useApp } from "@/lib/store";
import { computeStreak } from "@/lib/streak";
import { useNow } from "@/lib/use-now";


export function ReviewView() {
  const params = useSearchParams();
  const id = params.get("attempt");
  const today = params.get("today") === "1";
  const router = useRouter();
  const app = useApp();
  const [attempt, setAttempt] = useState<Attempt | null | undefined>(undefined);
  const [previous, setPrevious] = useState<Attempt | null>(null);
  const [ratings, setRatings] = useState<Partial<Record<Aspect, number>>>({});
  const [improve, setImprove] = useState("");
  const now = useNow();
  const [celebrate, setCelebrate] = useState<null | { streak: number; first: boolean }>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    let live = true;
    (async () => {
      const a = (await getAttempt(id)) ?? null;
      if (!live) return;
      setAttempt(a);
      if (a?.ratings) setRatings(a.ratings);
      if (a?.improve) setImprove(a.improve);
      if (a?.redoOf) setPrevious((await getAttempt(a.redoOf)) ?? null);
    })();
    return () => {
      live = false;
    };
  }, [id]);

  if (attempt === undefined || !app.ready) return <Spinner />;
  if (!attempt) {
    return (
      <>
        <TopBar back="/" title="Review" />
        <Page>
          <p className="pt-10 text-center text-ink-soft">We couldn’t find that attempt.</p>
        </Page>
      </>
    );
  }
  const scenario = getScenario(attempt.scenarioId);
  if (!scenario) return null;

  const rated = !!attempt.ratings && Object.keys(attempt.ratings).length > 0;
  const allRated = scenario.aspects.every((a) => ratings[a]);

  const save = async () => {
    if (saving) return;
    setSaving(true);
    const before = computeStreak(
      app.attempts.filter((a) => a.ratings && Object.keys(a.ratings).length).map((a) => a.createdAt),
      Date.now(),
      app.profile?.daysPerWeek ?? 7,
    );
    const updated: Attempt = { ...attempt, ratings, improve: improve.trim() || undefined };
    await app.saveAttempt(updated);
    setAttempt(updated);
    const after = computeStreak(
      [...app.attempts.filter((a) => a.ratings && Object.keys(a.ratings).length).map((a) => a.createdAt), Date.now()],
      Date.now(),
      app.profile?.daysPerWeek ?? 7,
    );
    setCelebrate({ streak: after.current, first: !before.practisedToday });
    window.scrollTo({ top: 0 });
  };

  if (celebrate) {
    const next = pickNext(ALL_SCENARIOS, app.cards, app.stats, now, new Set([scenario.id]));
    return (
      <main className="mx-auto max-w-md min-h-dvh px-6 flex flex-col items-center justify-center text-center pb-10">
        <LeafBurst show={celebrate.first} />
        <Pip size={128} mood="cheer" className="anim-pop" />
        <h1 className="mt-6 text-4xl font-semibold anim-rise">{today ? "That’s today done." : "Nicely done."}</h1>
        {celebrate.first ? (
          <p className="mt-3 text-lg text-ink-soft anim-rise flex items-center gap-2 justify-center">
            Streak: <strong className="text-accent-ink bg-accent-tint rounded-full px-3 py-0.5 inline-flex items-center gap-1.5">{celebrate.streak} <Paw size={16} className="text-accent" /></strong>
          </p>
        ) : (
          <p className="mt-3 text-lg text-ink-soft">Every rep makes the real thing feel more familiar.</p>
        )}
        {improve.trim() && (
          <Card className="mt-6 p-4 text-left w-full">
            <Eyebrow>Next time</Eyebrow>
            <p className="mt-1">{improve.trim()}</p>
          </Card>
        )}
        <div className="mt-8 w-full space-y-3">
          <ButtonLink href={`/session/${scenario.id}?redo=${attempt.id}`} variant="secondary" size="lg" icon="redo">
            Redo this one and compare
          </ButtonLink>
          {next && (
            <ButtonLink href={`/session/${next.id}`} variant="secondary" size="lg" iconRight="arrowRight">
              Another scenario
            </ButtonLink>
          )}
          <ButtonLink href="/" size="lg">
            Back home
          </ButtonLink>
        </div>
      </main>
    );
  }

  return (
    <>
      <TopBar back={rated ? true : "/"} title={rated ? "Your attempt" : today ? "Step 2 of 2 · Review" : "Review"} />
      <Page nav={false}>
        <div className="pt-2">
          <Eyebrow>{formatWhen(attempt.createdAt)}</Eyebrow>
          <h1 className="text-3xl font-semibold mt-1">{scenario.title}</h1>
        </div>

        <details className="mt-4 group">
          <summary className="cursor-pointer text-primary font-semibold list-none flex items-center gap-1">
            <Icon name="arrowRight" size={18} className="transition-transform group-open:rotate-90" /> Show the scenario
          </summary>
          <Card className="mt-3 p-5">
            <ScenarioPrompt scenario={scenario} />
            <div className="mt-3"><MadeUpNote /></div>
          </Card>
        </details>

        {previous ? (
          <Compare scenario={scenario} before={previous} after={attempt} ratings={ratings} />
        ) : (
          <AttemptAnswers attempt={attempt} questions={scenario.questions} scenario={scenario} />
        )}

        <section className="mt-8">
          <h2 className="text-2xl font-semibold">Things to consider</h2>
          <p className="mt-1 text-ink-soft">Not a model answer. Did yours touch on these?</p>
          <ul className="mt-3 space-y-2.5">
            {scenario.consider.map((c) => (
              <li key={c} className="flex gap-3">
                <Icon name="leaf" size={20} className="text-primary shrink-0 mt-0.5" />
                {c}
              </li>
            ))}
          </ul>
        </section>

        <AiFeedbackCard attempt={attempt} scenario={scenario} onSaved={setAttempt} />

        {MODEL_ANSWERS[scenario.id] && <ModelAnswerCard id={scenario.id} questions={scenario.questions} rated={rated} />}

        <section className="mt-8">
          <h2 className="text-2xl font-semibold">Rate yourself</h2>
          <p className="mt-1 text-ink-soft">Be honest, not harsh. This picks what comes back and when. It isn’t a Casper score.</p>
          <div className="mt-4 space-y-4">
            {scenario.aspects.map((a) => (
              <Card key={a} className="p-4">
                <div className="flex items-center gap-2 font-semibold">
                  <AspectIcon aspect={a} size={20} className="text-primary" /> {ASPECT_LABEL[a]}
                </div>
                <p className="text-sm text-ink-soft mt-1">A 5 looks like: {LESSON_BY_ASPECT[a].rubric}</p>
                <div className="mt-3 grid grid-cols-5 gap-1.5" role="radiogroup" aria-label={`${ASPECT_LABEL[a]} rating`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      role="radio"
                      aria-checked={ratings[a] === n}
                      aria-label={`${n}: ${RATING_LABELS[n]}`}
                      disabled={rated}
                      onClick={() => setRatings({ ...ratings, [a]: n })}
                      className={cx(
                        "h-12 rounded-xl font-semibold text-lg border transition-colors disabled:cursor-default",
                        ratings[a] === n
                          ? "bg-primary text-primary-ink border-primary"
                          : ratings[a] && n < ratings[a]!
                            ? "bg-primary-tint border-primary-tint text-primary"
                            : "bg-surface border-line",
                      )}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <p className="mt-2 min-h-10 text-sm text-ink-soft" data-testid={`meaning-${a}`}>
                  {ratings[a] ? (
                    <>
                      <strong className="text-ink">{RATING_LABELS[ratings[a]!]}:</strong> {ratingMeaning(a, ratings[a]!)}
                    </>
                  ) : (
                    "Tap a number to see what it means."
                  )}
                </p>
              </Card>
            ))}
          </div>
        </section>

        <section className="mt-8">
          <label className="block">
            <span className="text-2xl font-semibold font-display">One thing to improve</span>
            <span className="block mt-1 text-ink-soft">Just one. Small and specific works best.</span>
            <textarea
              value={improve}
              onChange={(e) => setImprove(e.target.value)}
              readOnly={rated}
              rows={3}
              placeholder="e.g. Ask what the other person needs before suggesting a fix"
              className="mt-3 w-full rounded-2xl border border-line bg-surface p-4 outline-none focus:border-primary placeholder:text-ink-faint"
            />
          </label>
        </section>

        <div className="mt-6 space-y-3">
          {!rated ? (
            <Button size="lg" disabled={!allRated || saving} onClick={save}>
              {allRated ? "Save review" : "Rate each skill to save"}
            </Button>
          ) : (
            <ButtonLink href={`/session/${scenario.id}?redo=${attempt.id}`} size="lg" icon="redo">
              Redo and compare
            </ButtonLink>
          )}
          {!rated && (
            <button className="w-full text-center text-ink-soft py-2" onClick={() => router.push("/")}>
              Skip for now
            </button>
          )}
        </div>
      </Page>
    </>
  );
}

function Compare({
  scenario,
  before,
  after,
  ratings,
}: {
  scenario: NonNullable<ReturnType<typeof getScenario>>;
  before: Attempt;
  after: Attempt;
  ratings: Partial<Record<Aspect, number>>;
}) {
  const [tab, setTab] = useState<"after" | "before">("after");
  const shown = tab === "after" ? after : before;
  return (
    <section className="mt-6" data-testid="compare">
      <h2 className="text-2xl font-semibold">Then vs now</h2>
      {before.improve && (
        <Card className="mt-3 p-4 bg-accent-tint border-transparent">
          <Eyebrow className="text-accent-ink">Last time you wanted to</Eyebrow>
          <p className="mt-1 text-accent-ink">{before.improve}</p>
        </Card>
      )}
      <div className="mt-4 grid grid-cols-2 rounded-full bg-surface-2 p-1" role="tablist">
        {(["before", "after"] as const).map((k) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={cx("h-11 rounded-full font-semibold", tab === k ? "bg-surface shadow-soft" : "text-ink-soft")}
          >
            {k === "before" ? `First try · ${new Date(before.createdAt).toLocaleDateString("en-NZ", { day: "numeric", month: "short" })}` : "This try"}
          </button>
        ))}
      </div>
      <div key={tab} className="anim-rise">
        <AttemptAnswers attempt={shown} questions={scenario.questions} />
      </div>
      {before.ratings && Object.keys(ratings).length > 0 && (
        <Card className="mt-4 p-4">
          <Eyebrow>Your ratings</Eyebrow>
          <ul className="mt-2 space-y-1.5">
            {scenario.aspects.map((a) => {
              const b = before.ratings?.[a];
              const n = ratings[a];
              const d = b && n ? n - b : 0;
              return (
                <li key={a} className="flex items-center justify-between">
                  <span>{ASPECT_LABEL[a]}</span>
                  <span className="tabular-nums font-semibold">
                    {b ?? "–"} → {n ?? "–"}
                    {d !== 0 && (
                      <span className={cx("ml-2 text-sm", d > 0 ? "text-primary" : "text-accent")}>{d > 0 ? `+${d}` : d}</span>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </section>
  );
}

function ModelAnswerCard({ id, questions, rated }: { id: string; questions: [string, string]; rated: boolean }) {
  const m = MODEL_ANSWERS[id];
  return (
    <section className="mt-8">
      <details className="group rounded-3xl border border-line bg-surface p-5" data-testid="model-answer">
        <summary className="cursor-pointer list-none flex items-center gap-3">
          <Icon name="sparkle" className="text-primary shrink-0" />
          <span className="flex-1">
            <span className="block font-semibold">See a strong example answer</span>
            <span className="block text-sm text-ink-soft">
              {rated ? "One good way to answer, not the only one." : "Tip: rate yourself first, so it doesn’t sway you."}
            </span>
          </span>
          <Icon name="arrowRight" size={18} className="text-ink-faint transition-transform group-open:rotate-90" />
        </summary>
        <div className="mt-5 space-y-5">
          {questions.map((q, i) => (
            <div key={q}>
              <p className="font-semibold">
                <span className="text-primary mr-1">{i + 1}.</span>
                {q}
              </p>
              <p className="mt-2 leading-relaxed">{m.answers[i]}</p>
            </div>
          ))}
          <div className="rounded-2xl bg-primary-tint p-4">
            <p className="font-semibold text-primary">Why it works</p>
            <ul className="mt-2 space-y-1.5">
              {m.why.map((w) => (
                <li key={w} className="flex gap-2">
                  <Icon name="check" size={18} className="text-primary shrink-0 mt-0.5" />
                  {w}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-sm text-ink-soft">
            Written for practice. Any personal examples in it are made up: in your answers, use your own experiences.
          </p>
        </div>
      </details>
    </section>
  );
}
