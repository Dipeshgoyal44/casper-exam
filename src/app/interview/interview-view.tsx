"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { SessionShell } from "@/components/session-shell";
import { Button, ButtonLink, Card, Eyebrow, Page, Spinner, TopBar, cx } from "@/components/ui";
import {
  GROUP_BLURB,
  GROUP_SKILLS,
  GROUP_LABEL,
  INTERVIEW_BY_ID,
  INTERVIEW_GROUPS,
  INTERVIEW_QUESTIONS,
  INTERVIEW_TIMING,
  type InterviewQuestion,
} from "@/content/interview";
import { StoryCard } from "@/app/stories/stories-view";
import { DigDeeper } from "@/components/dig-deeper";
import { getInterviewNotes, saveInterviewNotes, type InterviewNotes } from "@/lib/db";
import { speak, speechSupported, stopSpeaking } from "@/lib/speech";
import { formatWhen } from "@/lib/dates";
import { useApp } from "@/lib/store";
import { formatClock, type Phase } from "@/lib/timer";
import { useTimer } from "@/lib/use-timer";

export function InterviewView() {
  const id = useSearchParams().get("q");
  const [notes, setNotes] = useState<InterviewNotes | null>(null);

  useEffect(() => {
    let live = true;
    getInterviewNotes().then((n) => live && setNotes(n));
    return () => {
      live = false;
    };
  }, []);

  if (!notes) return <Spinner />;
  const q = id ? INTERVIEW_BY_ID[id] : undefined;
  if (q) return <Question key={q.id} q={q} notes={notes} setNotes={setNotes} />;
  return <List notes={notes} />;
}

// ---------------------------------------------------------------- list

function List({ notes }: { notes: InterviewNotes }) {
  const done = INTERVIEW_QUESTIONS.filter((q) => notes.practised[q.id]).length;
  return (
    <>
      <TopBar title="Interview questions" back="/practice" />
      <Page>
        <h1 className="pt-2 text-4xl font-semibold">About you</h1>
        <p className="mt-2 text-ink-soft">
          The personal questions that come up at interviews and MMI stations. Each one has what they’re listening for, a shape for your
          answer, and space for private notes. Then say it out loud against the clock.
        </p>
        <p className="mt-3 text-sm text-ink-soft">
          {done} of {INTERVIEW_QUESTIONS.length} practised. Written for practice: common types of question, not ones from a real
          interview.
        </p>

        {INTERVIEW_GROUPS.map((g) => (
          <section key={g} className="mt-8">
            <h2 className="text-2xl font-semibold">{GROUP_LABEL[g]}</h2>
            <p className="text-sm text-ink-soft">{GROUP_BLURB[g]}</p>
            <ul className="mt-3 space-y-2">
              {INTERVIEW_QUESTIONS.filter((q) => q.group === g).map((q) => {
                const at = notes.practised[q.id];
                const hasDraft = !!notes.drafts[q.id]?.trim();
                return (
                  <li key={q.id}>
                    <Link href={`/interview?q=${q.id}`}>
                      <Card className="p-4 flex items-center gap-3 hover:border-ink-faint transition-colors">
                        <span
                          className={cx(
                            "size-7 shrink-0 rounded-full grid place-items-center",
                            at ? "bg-primary text-primary-ink" : "border border-line",
                          )}
                          aria-hidden
                        >
                          {at && <Icon name="check" size={16} />}
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="block font-semibold leading-snug">{q.question}</span>
                          {(at || hasDraft) && (
                            <span className="block text-sm text-ink-soft">
                              {[at && `Practised ${formatWhen(at)}`, hasDraft && "Notes saved"].filter(Boolean).join(" · ")}
                            </span>
                          )}
                        </span>
                        <Icon name="arrowRight" size={18} className="text-ink-faint shrink-0" />
                      </Card>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </Page>
    </>
  );
}

// ---------------------------------------------------------------- one question

type Stage = { kind: "prep" } | { kind: "run"; startAt: number } | { kind: "after" };

function Question({
  q,
  notes,
  setNotes,
}: {
  q: InterviewQuestion;
  notes: InterviewNotes;
  setNotes: (n: InterviewNotes) => void;
}) {
  const { settings } = useApp();
  const [stage, setStage] = useState<Stage>({ kind: "prep" });
  const [draft, setDraft] = useState(notes.drafts[q.id] ?? "");
  const [saved, setSaved] = useState(true);
  const saveTimer = useRef<number | undefined>(undefined);
  const latest = useRef(notes);
  useEffect(() => {
    latest.current = notes;
  });
  useEffect(() => () => window.clearTimeout(saveTimer.current), []);

  const idx = INTERVIEW_QUESTIONS.findIndex((x) => x.id === q.id);
  const next = INTERVIEW_QUESTIONS[(idx + 1) % INTERVIEW_QUESTIONS.length];

  function persist(n: InterviewNotes) {
    latest.current = n;
    setNotes(n);
    return saveInterviewNotes(n);
  }

  function onDraft(text: string) {
    setDraft(text);
    setSaved(false);
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(async () => {
      await persist({ ...latest.current, drafts: { ...latest.current.drafts, [q.id]: text } });
      setSaved(true);
    }, 500);
  }

  function start() {
    if (settings.readAloud && speechSupported()) void speak(q.question);
    setStage({ kind: "run", startAt: Date.now() });
  }

  async function finish() {
    stopSpeaking();
    setStage({ kind: "after" });
    await persist({ ...latest.current, practised: { ...latest.current.practised, [q.id]: Date.now() } });
  }

  if (stage.kind === "run") {
    return <Run q={q} startAt={stage.startAt} onClose={() => {
          stopSpeaking();
          setStage({ kind: "prep" });
        }} onDone={finish} />;
  }

  return (
    <>
      <TopBar title={GROUP_LABEL[q.group]} back="/interview" />
      <Page>
        <h1 className="pt-2 text-3xl font-semibold leading-tight">{q.question}</h1>
        {speechSupported() && (
          <Button variant="ghost" className="mt-2 -ml-3" icon="volume" onClick={() => void speak(q.question)}>
            Hear it
          </Button>
        )}

        {stage.kind === "after" && (
          <Card className="mt-6 p-5 border-primary/40 anim-rise" data-testid="interview-after">
            <Eyebrow>Nicely done. They might ask next</Eyebrow>
            <ul className="mt-2 space-y-2">
              {q.followUps.map((f) => (
                <li key={f} className="flex gap-2">
                  <Icon name="arrowRight" size={18} className="text-primary shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-ink-soft">Try answering one out loud now. Then jot anything worth keeping in your notes.</p>
            <DigDeeper />
          </Card>
        )}

        <Card className="mt-6 p-5">
          <Eyebrow>What they’re listening for</Eyebrow>
          <p className="mt-2 leading-relaxed">{q.lookingFor}</p>
        </Card>

        <Card className="mt-3 p-5">
          <Eyebrow>A good shape</Eyebrow>
          <ol className="mt-2 space-y-2">
            {q.shape.map((s, i) => (
              <li key={s} className="flex gap-3">
                <span className="size-6 shrink-0 rounded-full bg-primary-tint text-primary text-sm font-semibold grid place-items-center">
                  {i + 1}
                </span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </Card>

        <Card className="mt-3 p-5">
          <Eyebrow>Try to avoid</Eyebrow>
          <ul className="mt-2 space-y-2">
            {q.avoid.map((a) => (
              <li key={a} className="flex gap-3">
                <Icon name="close" size={18} className="text-accent-ink shrink-0 mt-0.5" />
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </Card>

        <StoriesThatFit q={q} />

        <section className="mt-6">
          <label htmlFor="draft" className="text-xl font-semibold">
            Your notes
          </label>
          <p className="text-sm text-ink-soft">
            Bullet points, not a script. They stay on this phone, and in backups you export.
          </p>
          <textarea
            id="draft"
            value={draft}
            onChange={(e) => onDraft(e.target.value)}
            rows={6}
            placeholder="The moment that started it… What I learned… Why it still matters…"
            className="mt-3 w-full rounded-2xl border border-line bg-surface p-4 text-base leading-relaxed focus:outline-none focus:border-primary"
          />
          <p className="mt-1 text-sm text-ink-faint h-5" aria-live="polite" data-testid="draft-status">
            {draft && (saved ? "Saved on this phone" : "Saving…")}
          </p>
        </section>

        <div className="mt-6 space-y-3">
          <Button size="lg" icon="play" onClick={start}>
            {stage.kind === "after" ? "Practise again" : "Practise out loud"}
          </Button>
          <p className="text-center text-sm text-ink-soft">
            {INTERVIEW_TIMING.thinkSeconds} seconds to think, then {INTERVIEW_TIMING.speakSeconds / 60} minutes to speak.
          </p>
          <ButtonLink href={`/interview?q=${next.id}`} variant="secondary" size="lg" iconRight="arrowRight">
            Next question
          </ButtonLink>
        </div>
      </Page>
    </>
  );
}

function Run({ q, startAt, onClose, onDone }: { q: InterviewQuestion; startAt: number; onClose: () => void; onDone: () => void }) {
  const phases = useMemo<Phase[]>(
    () => [
      { kind: "reflect", seconds: INTERVIEW_TIMING.thinkSeconds, skippable: true, label: "Think it over" },
      { kind: "answer", seconds: INTERVIEW_TIMING.speakSeconds, skippable: true, label: "Speak" },
    ],
    [],
  );
  const finished = useRef(false);
  const timer = useTimer(phases, startAt, (_p, done) => {
    if (done && !finished.current) {
      finished.current = true;
      onDone();
    }
  });
  const thinking = timer.phase?.kind === "reflect";
  const total = timer.phase?.seconds ?? 1;

  return (
    <SessionShell
      title={thinking ? "Think it over" : "Say it out loud"}
      onClose={onClose}
      timer={{ remaining: timer.remaining, total, done: timer.done, low: !thinking && timer.remaining <= 20 }}
      footer={
        <Button size="lg" onClick={timer.skip} aria-disabled={timer.settling || undefined} disabled={timer.done} iconRight="arrowRight">
          {thinking ? "Start speaking" : "I’m done"}
        </Button>
      }
    >
      <div className="pt-10 text-center anim-rise">
        <Eyebrow>{thinking ? "Plan your points" : "Speak as if they’re across the table"}</Eyebrow>
        <p className="mt-4 font-display text-3xl font-semibold leading-tight">{q.question}</p>
        <p className="mt-10 font-display text-6xl font-semibold tabular-nums" aria-hidden>
          {formatClock(timer.remaining)}
        </p>
        {!thinking && (
          <ol className="mt-10 text-left space-y-2 text-ink-soft">
            {q.shape.map((s, i) => (
              <li key={s} className="flex gap-3">
                <span className="tabular-nums font-semibold text-primary">{i + 1}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </SessionShell>
  );
}

function StoriesThatFit({ q }: { q: InterviewQuestion }) {
  const { stories } = useApp();
  const skills = GROUP_SKILLS[q.group];
  const fit = stories.filter((s) => s.skills.some((a) => skills.includes(a)));
  const list = (fit.length ? fit : stories).slice(0, 3);
  return (
    <section className="mt-6" data-testid="stories-that-fit">
      <h2 className="text-xl font-semibold">Your stories that could fit</h2>
      {list.length ? (
        <>
          <ul className="mt-3 space-y-2">
            {list.map((s) => (
              <li key={s.id}>
                <StoryCard story={s} compact />
              </li>
            ))}
          </ul>
          <Link href="/stories" className="mt-1 inline-flex items-center gap-1 min-h-11 text-primary font-semibold">
            All my stories <Icon name="arrowRight" size={18} />
          </Link>
        </>
      ) : (
        <Card className="mt-3 p-4">
          <p className="text-ink-soft">A real example makes this answer. You haven’t added any stories yet.</p>
          <Link href="/stories?new=1" className="mt-1 inline-flex items-center gap-1 min-h-11 text-primary font-semibold">
            Add your first story <Icon name="arrowRight" size={18} />
          </Link>
        </Card>
      )}
    </section>
  );
}
