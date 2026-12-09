"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AspectIcon, Icon } from "@/components/icons";
import { Pip } from "@/components/mascots";
import { MadeUpNote, ScenarioMeta, ScenarioPrompt } from "@/components/scenario";
import { Button, ButtonLink, Card, Eyebrow, cx } from "@/components/ui";
import { CASPER } from "@/config/casper";
import { LESSON_BY_ASPECT } from "@/content/lessons";
import { getScenario } from "@/content/scenarios";
import { ASPECT_LABEL } from "@/content/types";
import { uid } from "@/lib/db";
import { focusAspect } from "@/lib/srs";
import { useApp } from "@/lib/store";
import { buildPhases, formatClock } from "@/lib/timer";
import { useTimer } from "@/lib/use-timer";

type Step = "tip" | "brief" | "timed" | "saving";

export function SessionView({ scenarioId }: { scenarioId: string }) {
  const scenario = getScenario(scenarioId)!;
  const params = useSearchParams();
  const today = params.get("today") === "1";
  const redoOf = params.get("redo") ?? undefined;
  const router = useRouter();
  const { settings, stats, saveAttempt } = useApp();

  const [step, setStep] = useState<Step>(today ? "tip" : "brief");
  const [answers, setAnswers] = useState<[string, string]>(["", ""]);
  const answersRef = useRef(answers);
  const startedAt = useRef(0);

  const phases = useMemo(() => buildPhases("typed", { reflectionSeconds: settings.reflectionSeconds }), [settings.reflectionSeconds]);
  // Saved attempt id. Guards against saving twice if this page is restored by Back.
  const savedId = useRef<string | null>(null);
  const [savedAttempt, setSavedAttempt] = useState<string | null>(null);
  const finish = async () => {
    if (savedId.current) return;
    const id = uid();
    savedId.current = id;
    setStep("saving");
    await saveAttempt({
      id,
      scenarioId,
      mode: "typed",
      createdAt: startedAt.current || Date.now(),
      answers: answersRef.current,
      redoOf,
    });
    setSavedAttempt(id);
    router.replace(`/review?attempt=${id}${today ? "&today=1" : ""}`);
  };
  const timer = useTimer(phases, (_p, done) => {
    if (done) {
      if (navigator.vibrate) navigator.vibrate(200);
      setTimeout(finish, 1200);
    }
  });

  // Warn before leaving mid-answer.
  useEffect(() => {
    if (step !== "timed") return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [step]);

  const focus = focusAspect(stats);
  const answering = timer.phase?.kind === "answer" || timer.done;
  const low = answering && !timer.done && timer.remaining <= 30;
  const total = timer.phase?.seconds ?? 1;
  const pct = timer.done ? 0 : (timer.remaining / total) * 100;

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="sticky top-0 z-20 bg-bg/90 backdrop-blur-md pt-[env(safe-area-inset-top)] border-b border-line">
        <div className="mx-auto max-w-xl flex items-center gap-2 px-3 h-14">
          <button
            onClick={() => {
              if (step !== "timed" || confirm("Leave this scenario? Your answers won’t be saved.")) router.back();
            }}
            className="size-11 grid place-items-center rounded-full hover:bg-surface-2"
            aria-label="Close"
          >
            <Icon name="close" />
          </button>
          <p className="flex-1 font-semibold truncate">{scenario.title}</p>
          {step === "timed" && (
            <div
              className={cx(
                "flex items-center gap-2 rounded-full px-3 h-10 font-semibold tabular-nums transition-colors",
                low ? "bg-accent-tint text-accent-ink" : "bg-surface-2",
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
        {step === "timed" && (
          <div className="h-1 bg-surface-2">
            <div
              className={cx("h-full transition-[width] duration-300 ease-linear", low ? "bg-accent" : "bg-primary")}
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
      </header>

      <main className="mx-auto max-w-xl w-full flex-1 px-5 pb-36">
        {step === "tip" && (
          <div className="pt-8 anim-rise">
            <Pip size={88} mood="think" className="anim-bob" />
            <Eyebrow className="mt-6">Step 1 of 3 · Quick tip</Eyebrow>
            <h1 className="mt-1 text-3xl font-semibold flex items-center gap-3">
              <AspectIcon aspect={focus} className="text-primary" size={28} />
              {ASPECT_LABEL[focus]}
            </h1>
            <p className="mt-4 text-xl leading-relaxed">{LESSON_BY_ASPECT[focus].quickTip}</p>
            <p className="mt-6 text-ink-soft">Keep it in mind for the next scenario.</p>
          </div>
        )}

        {step === "brief" && (
          <div className="pt-6 anim-rise">
            {today && <Eyebrow>Step 2 of 3 · Typed scenario</Eyebrow>}
            <h1 className="mt-1 text-3xl font-semibold">{scenario.title}</h1>
            <div className="mt-3">
              <ScenarioMeta scenario={scenario} />
            </div>
            <Card className="mt-6 p-5">
              <Eyebrow>How this works</Eyebrow>
              <ul className="mt-2 space-y-1.5 text-ink-soft">
                <li>• {settings.reflectionSeconds} seconds to read and think (skip if you’re ready).</li>
                <li>
                  • Then {formatClock(CASPER.typed.secondsPerScenario)} to type answers to <strong className="text-ink">both</strong> questions,
                  same as the real test.
                </li>
                <li>• Typos don’t matter. Your thinking does.</li>
              </ul>
            </Card>
            <MadeUpNote />
          </div>
        )}

        {step === "saving" && savedAttempt && (
          <div className="pt-16 flex flex-col items-center text-center anim-rise">
            <Pip size={96} mood="cheer" />
            <p className="mt-4 text-xl font-semibold">This one’s saved.</p>
            <div className="mt-6 flex gap-3">
              <ButtonLink href={`/review?attempt=${savedAttempt}`} variant="secondary">See review</ButtonLink>
              <ButtonLink href={`/session/${scenarioId}`}>Try again</ButtonLink>
            </div>
          </div>
        )}

        {step === "timed" && (
          <div className="pt-6">
            <ScenarioPrompt scenario={scenario} className={answering ? "text-ink-soft" : ""} large={!answering} />
            {!answering && (
              <div className="mt-10 flex flex-col items-center text-center anim-rise">
                <p className="text-ink-soft">Take a moment to think</p>
                <p className="font-display text-6xl font-semibold tabular-nums mt-1">{timer.remaining}</p>
              </div>
            )}
            {answering && (
              <div className="mt-8 space-y-6 anim-rise">
                {scenario.questions.map((q, i) => (
                  <label key={i} className="block">
                    <span className="block font-semibold text-lg leading-snug">
                      <span className="text-primary mr-1">{i + 1}.</span> {q}
                    </span>
                    <textarea
                      value={answers[i]}
                      readOnly={timer.done}
                      onChange={(e) => {
                        const next = [...answers] as [string, string];
                        next[i] = e.target.value;
                        answersRef.current = next;
                        setAnswers(next);
                      }}
                      rows={6}
                      autoFocus={i === 0}
                      spellCheck={false}
                      autoCorrect="off"
                      className="mt-2 w-full rounded-2xl border border-line bg-surface p-4 text-[1.05rem] leading-relaxed outline-none focus:border-primary resize-y read-only:opacity-70"
                      aria-label={`Answer to question ${i + 1}`}
                    />
                    <span className="mt-1 block text-right text-sm text-ink-faint tabular-nums">
                      {words(answers[i])} words
                    </span>
                  </label>
                ))}
                {timer.done && (
                  <p className="text-center font-semibold text-primary anim-pop" role="status">
                    Time’s up. Saving your answers…
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="fixed bottom-0 inset-x-0 z-20 bg-bg/90 backdrop-blur-md border-t border-line pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto max-w-xl px-5 flex gap-3">
          {step === "tip" && (
            <Button size="lg" onClick={() => setStep("brief")} iconRight="arrowRight">
              Got it
            </Button>
          )}
          {step === "brief" && (
            <Button
              size="lg"
              icon="play"
              onClick={() => {
                startedAt.current = Date.now();
                setStep("timed");
                timer.start();
              }}
            >
              Start the clock
            </Button>
          )}
          {step === "timed" && !timer.done && (
            <>
              <Button
                variant="secondary"
                className="w-14 px-0 shrink-0"
                onClick={timer.paused ? timer.resume : timer.pause}
                aria-label={timer.paused ? "Resume" : "Pause (practice only)"}
                title="The real test can’t be paused"
              >
                <Icon name={timer.paused ? "play" : "pause"} />
              </Button>
              <Button size="lg" className="flex-1" onClick={timer.skip} iconRight="arrowRight">
                {answering ? "I’m done" : "I’m ready"}
              </Button>
            </>
          )}
        </div>
        {timer.paused && <p className="text-center text-sm text-ink-soft mt-2">Paused. The real test can’t be paused.</p>}
      </footer>
    </div>
  );
}

function words(s: string) {
  return s.trim() ? s.trim().split(/\s+/).length : 0;
}
