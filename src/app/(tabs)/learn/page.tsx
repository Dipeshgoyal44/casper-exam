"use client";

import Link from "next/link";
import { AspectIcon, Icon } from "@/components/icons";
import { Card, Eyebrow, Page } from "@/components/ui";
import { GENERAL_TIPS, LESSONS } from "@/content/lessons";
import { ASPECT_LABEL } from "@/content/types";
import { CASPER, MASSEY } from "@/config/casper";
import { useApp } from "@/lib/store";

export default function Learn() {
  const { stats } = useApp();
  return (
    <Page className="pt-[max(1.5rem,env(safe-area-inset-top))]">
      <h1 className="pt-4 text-4xl font-semibold">Learn</h1>
      <p className="mt-2 text-ink-soft">
        Casper looks at {LESSONS.length} skills. Each lesson takes about 3 minutes and shows a weak and a strong answer side by side.
      </p>

      <Card className="mt-6 p-5">
        <Eyebrow>How Casper works ({CASPER.cycle})</Eyebrow>
        <ul className="mt-3 space-y-2 text-[0.98rem]">
          <li>
            <strong>{CASPER.video.scenarios} video scenarios</strong> first: {CASPER.video.questionsPerScenario} questions each, one at a
            time, {CASPER.video.secondsPerQuestion / 60} minute to record each answer.
          </li>
          <li>
            Then <strong>{CASPER.typed.scenarios} typed scenarios</strong>: {CASPER.typed.questionsPerScenario} questions shown together,{" "}
            {CASPER.typed.secondsPerScenario / 60} minutes to type both.
          </li>
          <li>
            An optional {CASPER.reflectionSeconds}-second think before each, and optional breaks. About {CASPER.totalMinutes.min}–
            {CASPER.totalMinutes.max} minutes total.
          </li>
        </ul>
        <Link href="/about" className="mt-2 inline-flex items-center gap-1 min-h-11 text-primary font-semibold">
          Sources and Massey details <Icon name="arrowRight" size={18} />
        </Link>
      </Card>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <Link href="/profession">
          <Card className="p-4 h-full hover:border-ink-faint transition-colors">
            <Icon name="library" className="text-primary" />
            <p className="mt-3 font-semibold leading-tight">Know the profession</p>
            <p className="text-sm text-ink-soft leading-snug mt-0.5">NZ vet issues, with sources</p>
          </Card>
        </Link>
        <Link href="/stories">
          <Card className="p-4 h-full hover:border-ink-faint transition-colors">
            <Icon name="library" className="text-accent" />
            <p className="mt-3 font-semibold leading-tight">My stories</p>
            <p className="text-sm text-ink-soft leading-snug mt-0.5">Real examples for your answers</p>
          </Card>
        </Link>
        <Link href="/checklist">
          <Card className="p-4 h-full hover:border-ink-faint transition-colors">
            <Icon name="check" className="text-accent" />
            <p className="mt-3 font-semibold leading-tight">Test-day checklist</p>
            <p className="text-sm text-ink-soft leading-snug mt-0.5">So the day itself is calm</p>
          </Card>
        </Link>
        <Link href="/interview">
          <Card className="p-4 h-full hover:border-ink-faint transition-colors">
            <Icon name="communication" className="text-primary" />
            <p className="mt-3 font-semibold leading-tight">Interview questions</p>
            <p className="text-sm text-ink-soft leading-snug mt-0.5">Why vet, your experience, and more</p>
          </Card>
        </Link>
      </div>

      <h2 className="mt-8 mb-3 text-2xl font-semibold">The skills</h2>
      <ul className="space-y-3">
        {LESSONS.map((l) => {
          const s = stats[l.aspect];
          return (
            <li key={l.aspect}>
              <Link href={`/learn/${l.aspect}`}>
                <Card className="p-4 flex items-center gap-4 hover:border-ink-faint transition-colors">
                  <span className="size-12 shrink-0 rounded-2xl bg-primary-tint text-primary grid place-items-center">
                    <AspectIcon aspect={l.aspect} />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold text-lg">{ASPECT_LABEL[l.aspect]}</span>
                    <span className="block text-sm text-ink-soft leading-snug">{l.oneLiner}</span>
                  </span>
                  {s && <span className="text-sm font-semibold text-ink-soft tabular-nums">{s.score.toFixed(1)}</span>}
                </Card>
              </Link>
            </li>
          );
        })}
      </ul>

      <Card className="mt-8 p-5 bg-accent-tint border-transparent" data-testid="stat-note">
        <Eyebrow className="text-accent-ink">Don’t forget STAT</Eyebrow>
        <p className="mt-2 text-accent-ink">
          On Massey’s general pathway, Stage One is Casper <strong>and</strong> STAT (Special Tertiary Admissions Test), both usually in{" "}
          {MASSEY.statUsualMonth}. STAT is a reasoning test (verbal and quantitative) run by ACER. This app doesn’t cover it, so use
          ACER’s official preparation material.
        </p>
        <a
          href="https://stat.acer.org/"
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex items-center gap-1 min-h-11 font-semibold text-accent-ink underline underline-offset-4"
        >
          STAT on ACER’s website <Icon name="external" size={16} />
        </a>
      </Card>

      <h2 className="mt-8 mb-3 text-2xl font-semibold">Good to know</h2>
      <Card className="p-5">
        <ul className="space-y-3">
          {GENERAL_TIPS.map((t) => (
            <li key={t} className="flex gap-3">
              <Icon name="leaf" size={20} className="text-primary shrink-0 mt-0.5" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </Card>
    </Page>
  );
}
