"use client";

import Link from "next/link";
import { useState } from "react";
import { AspectIcon, Icon } from "./icons";
import { Button, Card } from "./ui";
import { ASPECT_LABEL, type Scenario } from "@/content/types";
import { AI_MODELS, type AiFeedback } from "@/lib/ai-feedback";
import { saveAttempt, type Attempt } from "@/lib/db";
import { keyFor, useAi } from "@/lib/use-ai";

/** Optional AI feedback on typed answers. Hidden unless turned on in Settings. */
export function AiFeedbackCard({ attempt, scenario, onSaved }: { attempt: Attempt; scenario: Scenario; onSaved: (a: Attempt) => void }) {
  const { ai, serverKey, hasKey } = useAi();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const fb = attempt.aiFeedback;
  if (!fb && (!ai?.enabled || attempt.mode !== "typed" || !attempt.answers)) return null;

  async function ask() {
    if (!ai || !attempt.answers) return;
    setBusy(true);
    setError("");
    try {
      const headers: Record<string, string> = { "content-type": "application/json" };
      const key = keyFor(ai);
      if (key) headers["x-user-api-key"] = key;
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers,
        body: JSON.stringify({ scenarioId: scenario.id, answers: attempt.answers, model: ai.model }),
      });
      const json = (await res.json().catch(() => ({}))) as { feedback?: AiFeedback; message?: string };
      if (!res.ok || !json.feedback) throw new Error(json.message || "Couldn’t get feedback. Try again shortly.");
      const updated = { ...attempt, aiFeedback: json.feedback };
      await saveAttempt(updated);
      onSaved(updated);
    } catch (e) {
      setError(
        typeof navigator !== "undefined" && !navigator.onLine
          ? "You’re offline. AI feedback needs the internet."
          : e instanceof Error
            ? e.message
            : "Couldn’t get feedback.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-8" data-testid="ai-feedback">
      <div className="flex items-center gap-2">
        <h2 className="text-2xl font-semibold">AI feedback</h2>
        <span className="rounded-full bg-accent-tint text-accent-ink text-xs font-semibold px-2.5 py-1">Not a Casper score</span>
      </div>

      {fb ? (
        <Card className="mt-3 p-5 anim-rise">
          <p className="leading-relaxed">{fb.summary}</p>
          {fb.strengths.length > 0 && (
            <>
              <p className="mt-5 font-semibold">What worked</p>
              <ul className="mt-2 space-y-2">
                {fb.strengths.map((s) => (
                  <li key={s} className="flex gap-2">
                    <Icon name="check" size={18} className="text-primary shrink-0 mt-0.5" />
                    {s}
                  </li>
                ))}
              </ul>
            </>
          )}
          <div className="mt-5 rounded-2xl bg-primary-tint p-4">
            <p className="font-semibold text-primary">One thing to try next time</p>
            <p className="mt-1">{fb.improve}</p>
          </div>
          {fb.aspects.length > 0 && (
            <ul className="mt-5 space-y-3">
              {fb.aspects.map((a) => (
                <li key={a.aspect} className="flex gap-3">
                  <span className="size-9 shrink-0 rounded-xl bg-surface-2 text-primary grid place-items-center">
                    <AspectIcon aspect={a.aspect} size={18} />
                  </span>
                  <span>
                    <span className="block font-semibold">{ASPECT_LABEL[a.aspect]}</span>
                    <span className="block text-ink-soft">{a.comment}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-5 text-sm text-ink-faint">
            From {AI_MODELS[fb.model]?.label ?? "an AI model"}. AI can be wrong: weigh it against the skill guides and your own judgement.
            It doesn’t predict your Casper result.
          </p>
        </Card>
      ) : !hasKey && serverKey !== null ? (
        <Card className="mt-3 p-5">
          <p className="text-ink-soft">AI feedback is on, but there’s no API key to use yet.</p>
          <Link href="/settings#ai" className="mt-2 inline-flex items-center gap-1 text-primary font-semibold">
            Add a key in Settings <Icon name="arrowRight" size={18} />
          </Link>
        </Card>
      ) : (
        <Card className="mt-3 p-5">
          <p className="text-ink-soft">
            An AI coach reads your typed answers and points out what worked and one thing to improve. Your answers are sent to Anthropic to
            do this.
          </p>
          <Button className="mt-4" icon="sparkle" onClick={ask} disabled={busy || !ai}>
            {busy ? "Reading your answers…" : "Get AI feedback"}
          </Button>
          {busy && <p className="mt-2 text-sm text-ink-soft">This can take up to half a minute.</p>}
          {error && (
            <p role="alert" className="mt-3 text-sm text-danger">
              {error}
            </p>
          )}
        </Card>
      )}
    </section>
  );
}
