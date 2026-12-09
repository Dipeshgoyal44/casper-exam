"use client";

import { AspectIcon, Icon } from "@/components/icons";
import { ButtonLink, Card, Eyebrow, Page, TopBar, cx } from "@/components/ui";
import type { Lesson } from "@/content/lessons";
import { scenariosFor } from "@/content/scenarios";
import { ASPECT_LABEL } from "@/content/types";
import { useState } from "react";

export function LessonView({ lesson }: { lesson: Lesson }) {
  const [show, setShow] = useState<"weak" | "strong">("weak");
  const practice = scenariosFor(lesson.aspect)[0];
  const label = ASPECT_LABEL[lesson.aspect];

  return (
    <>
      <TopBar back="/learn" title={label} />
      <Page>
        <div className="pt-2 anim-rise">
          <span className="size-14 rounded-2xl bg-primary-tint text-primary grid place-items-center">
            <AspectIcon aspect={lesson.aspect} size={28} />
          </span>
          <h1 className="mt-4 text-4xl font-semibold">{label}</h1>
          <p className="mt-2 text-lg text-ink-soft">{lesson.oneLiner}</p>
        </div>

        <section className="mt-8">
          <h2 className="text-xl font-semibold">What it looks like</h2>
          <ul className="mt-3 space-y-2.5">
            {lesson.looksLike.map((t) => (
              <li key={t} className="flex gap-3">
                <Icon name="check" size={20} className="text-primary shrink-0 mt-0.5" strokeWidth={2.25} />
                {t}
              </li>
            ))}
          </ul>
          <h2 className="mt-6 text-xl font-semibold">Watch out for</h2>
          <ul className="mt-3 space-y-2.5">
            {lesson.traps.map((t) => (
              <li key={t} className="flex gap-3">
                <Icon name="close" size={20} className="text-accent shrink-0 mt-0.5" strokeWidth={2.25} />
                {t}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-8">
          <h2 className="text-xl font-semibold">Weak vs strong</h2>
          <Card className="mt-3 p-5">
            <Eyebrow>Made-up example</Eyebrow>
            <p className="mt-1">{lesson.example.situation}</p>
            <p className="mt-2 font-semibold">{lesson.example.question}</p>
          </Card>

          <div className="mt-4 grid grid-cols-2 rounded-full bg-surface-2 p-1" role="tablist" aria-label="Example answer">
            {(["weak", "strong"] as const).map((k) => (
              <button
                key={k}
                role="tab"
                aria-selected={show === k}
                onClick={() => setShow(k)}
                className={cx(
                  "h-11 rounded-full font-semibold transition-colors",
                  show === k ? "bg-surface shadow-soft text-ink" : "text-ink-soft",
                )}
              >
                {k === "weak" ? "Weak answer" : "Strong answer"}
              </button>
            ))}
          </div>

          <Card
            key={show}
            className={cx("mt-3 p-5 anim-rise border-l-4", show === "weak" ? "border-l-accent" : "border-l-primary")}
            role="tabpanel"
          >
            <p className="text-[1.05rem] leading-relaxed">{show === "weak" ? lesson.example.weak : lesson.example.strong}</p>
          </Card>

          {show === "strong" ? (
            <div className="mt-4">
              <Eyebrow>Why it works</Eyebrow>
              <ul className="mt-2 space-y-2">
                {lesson.example.why.map((w) => (
                  <li key={w} className="flex gap-3">
                    <Icon name="sparkle" size={18} className="text-primary shrink-0 mt-1" />
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-4 text-ink-soft">
              Not wrong, just thin. Tap <strong className="text-ink">Strong answer</strong> to see what’s missing.
            </p>
          )}
        </section>

        <Card className="mt-8 p-5 bg-primary-tint border-transparent">
          <Eyebrow className="text-primary">Pip’s tip</Eyebrow>
          <p className="mt-1 text-lg">{lesson.quickTip}</p>
        </Card>

        {practice && (
          <ButtonLink href={`/session/${practice.id}`} size="lg" className="mt-6" iconRight="arrowRight">
            Practise {label.toLowerCase()}
          </ButtonLink>
        )}
      </Page>
    </>
  );
}
