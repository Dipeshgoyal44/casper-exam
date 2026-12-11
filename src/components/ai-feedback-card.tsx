"use client";

import Link from "next/link";
import { useState } from "react";
import { AspectIcon, Icon } from "./icons";
import { Button, Card } from "./ui";
import { ASPECT_LABEL, type Scenario } from "@/content/types";
import { AI_MODELS, MAX_AUDIO_BYTES, PROVIDER_LABEL, type AiFeedback } from "@/lib/ai-feedback";
import { recordingsFor, saveAttempt, type Attempt, type AiSettings } from "@/lib/db";
import { speechWav } from "@/lib/speech-audio";
import { keyFor, useAi } from "@/lib/use-ai";

/** Turns each video answer into text: sound is pulled out on the phone and only that is sent to OpenAI. */
async function transcribe(attempt: Attempt, ai: AiSettings): Promise<[string, string]> {
  const recs = await recordingsFor(attempt.id);
  const out: [string, string] = ["", ""];
  for (const q of [0, 1] as const) {
    const rec = recs.find((r) => r.question === q);
    if (!rec?.blob.size) continue;
    let audio: Blob;
    try {
      audio = await speechWav(rec.blob);
    } catch {
      // The phone couldn't decode it: send the recording itself if it's small enough.
      if (rec.blob.size > MAX_AUDIO_BYTES) throw new Error(`Couldn’t get the sound out of answer ${q + 1} on this phone.`);
      audio = rec.blob;
    }
    const form = new FormData();
    form.append("audio", audio, audio.type.includes("wav") ? "answer.wav" : "answer.mp4");
    const headers: Record<string, string> = {};
    if (ai.openaiKey.trim()) headers["x-user-api-key"] = ai.openaiKey.trim();
    const res = await fetch("/api/transcribe", { method: "POST", headers, body: form });
    const json = (await res.json().catch(() => ({}))) as { text?: string; message?: string };
    if (!res.ok || typeof json.text !== "string") throw new Error(json.message || `Couldn’t turn answer ${q + 1} into text. Try again shortly.`);
    out[q] = json.text;
  }
  return out;
}

/** Optional AI feedback on typed answers, or on video answers via a transcript. Hidden unless turned on in Settings. */
export function AiFeedbackCard({ attempt, scenario, onSaved }: { attempt: Attempt; scenario: Scenario; onSaved: (a: Attempt) => void }) {
  const { ai, serverKey, hasKey, canTranscribe, checked } = useAi();
  const [busy, setBusy] = useState<"" | "transcribing" | "reading">("");
  const [error, setError] = useState("");

  const fb = attempt.aiFeedback;
  const video = attempt.mode === "video" && !!attempt.recordingIds?.length;
  if (!fb && (!ai?.enabled || (attempt.mode === "typed" ? !attempt.answers : !video))) return null;
  const provider = ai ? AI_MODELS[ai.model].provider : "anthropic";

  async function ask() {
    if (!ai) return;
    setError("");
    try {
      let current = attempt;
      let answers = attempt.answers;
      if (video) {
        answers = attempt.transcripts;
        if (!answers) {
          setBusy("transcribing");
          answers = await transcribe(attempt, ai);
          current = { ...attempt, transcripts: answers };
          await saveAttempt(current);
          onSaved(current);
        }
      }
      if (!answers) return;
      setBusy("reading");
      const headers: Record<string, string> = { "content-type": "application/json" };
      const key = keyFor(ai);
      if (key) headers["x-user-api-key"] = key;
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers,
        body: JSON.stringify({ scenarioId: scenario.id, answers, model: ai.model, spoken: video }),
      });
      const json = (await res.json().catch(() => ({}))) as { feedback?: AiFeedback; message?: string };
      if (!res.ok || !json.feedback) throw new Error(json.message || "Couldn’t get feedback. Try again shortly.");
      const updated = { ...current, aiFeedback: json.feedback };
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
      setBusy("");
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
      ) : video && !canTranscribe && checked ? (
        <Card className="mt-3 p-5">
          <p className="text-ink-soft">Feedback on video answers needs an OpenAI API key, to turn what you said into text.</p>
          <Link href="/settings#ai" className="mt-2 inline-flex items-center gap-1 text-primary font-semibold">
            Add a key in Settings <Icon name="arrowRight" size={18} />
          </Link>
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
            {video
              ? `An AI coach reads what you said and points out what worked and one thing to improve. Only the sound is sent: OpenAI turns it into text, then ${PROVIDER_LABEL[provider]} gives the feedback. The video stays on this phone.`
              : `An AI coach reads your typed answers and points out what worked and one thing to improve. Your answers are sent to ${PROVIDER_LABEL[provider]} to do this.`}
          </p>
          <Button className="mt-4" icon="sparkle" onClick={ask} disabled={!!busy || !ai}>
            {busy === "transcribing" ? "Listening to your answers…" : busy ? "Reading your answers…" : "Get AI feedback"}
          </Button>
          {busy && <p className="mt-2 text-sm text-ink-soft">This can take up to a minute.</p>}
          {error && (
            <p role="alert" className="mt-3 text-sm text-danger">
              {error}
            </p>
          )}
        </Card>
      )}
      {attempt.transcripts && <Transcripts scenario={scenario} transcripts={attempt.transcripts} />}
    </section>
  );
}

/** What she said, as transcribed. Useful on its own: reading it back shows filler and missing steps. */
function Transcripts({ scenario, transcripts }: { scenario: Scenario; transcripts: [string, string] }) {
  return (
    <details className="mt-3 rounded-2xl bg-surface-2 p-4" data-testid="transcripts">
      <summary className="font-semibold cursor-pointer">What you said (transcript)</summary>
      {scenario.questions.map((q, i) => (
        <div key={i} className="mt-3">
          <p className="text-sm font-semibold text-ink-soft">Question {i + 1}: {q}</p>
          <p className="mt-1 whitespace-pre-wrap">{transcripts[i] || "(no speech picked up)"}</p>
        </div>
      ))}
    </details>
  );
}
