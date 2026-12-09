"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/icons";
import { ButtonLink, Card, Chip, Eyebrow, Page, Spinner, cx } from "@/components/ui";
import { ALL_SCENARIOS } from "@/content/scenarios";
import { ASPECTS, ASPECT_LABEL, SETTING_LABEL, type Aspect, type Setting } from "@/content/types";
import { CASPER, MMI } from "@/config/casper";
import { pickNext } from "@/lib/srs";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/use-now";
import { formatClock } from "@/lib/timer";

type ModeDef = { title: string; sub: string; icon: IconName; href: ((nextId: string) => string) | null };
const MODES: ModeDef[] = [
  { title: "Typed response", sub: `${formatClock(CASPER.typed.secondsPerScenario)} for two questions`, icon: "practice", href: (id) => `/session/${id}` },
  { title: "Video response", sub: `${CASPER.video.secondsPerQuestion}s per question, recorded`, icon: "play", href: (id) => `/session/${id}?mode=video` },
  { title: "Full mock", sub: `${CASPER.video.scenarios + CASPER.typed.scenarios} scenarios with breaks`, icon: "clock", href: () => "/mock" },
  { title: "Drive & hike", sub: "Offline, read aloud, two players", icon: "drive", href: () => "/drive" },
  { title: "Interview questions", sub: "About you: why vet, your experience", icon: "collaboration", href: () => "/interview" },
  { title: "MMI stations", sub: `${MMI.stations} × ${MMI.secondsPerStation / 60} min with follow-ups`, icon: "communication", href: () => "/mmi" },
];

/** How many scenarios to list before "Show all", so the page isn't one endless scroll. */
const PREVIEW = 8;

export default function Practice() {
  const { ready, cards, stats } = useApp();
  const [setting, setSetting] = useState<Setting | "all">("all");
  const [aspect, setAspect] = useState<Aspect | "all">("all");
  const [showAll, setShowAll] = useState(false);
  const now = useNow();
  if (!ready) return <Spinner />;

  const next = pickNext(ALL_SCENARIOS, cards, stats, now);
  const list = ALL_SCENARIOS.filter(
    (s) => (setting === "all" || s.setting === setting) && (aspect === "all" || s.aspects.includes(aspect)),
  );

  return (
    <Page className="pt-[max(1.5rem,env(safe-area-inset-top))]">
      <h1 className="pt-4 text-4xl font-semibold">Practise</h1>

      {next && (
        <Card className="mt-6 p-5 bg-primary text-primary-ink border-transparent">
          <Eyebrow className="text-primary-ink/80">Up next for you</Eyebrow>
          <p className="mt-1 font-display text-2xl font-semibold">{next.title}</p>
          <p className="mt-1 text-primary-ink/85">
            {cards[next.id] ? "Due for another go" : "New"} · {ASPECT_LABEL[next.aspects[0]]}
          </p>
          <ButtonLink href={`/session/${next.id}`} variant="secondary" className="mt-4 border-transparent" iconRight="arrowRight">
            Start typed
          </ButtonLink>
        </Card>
      )}

      <h2 className="mt-8 text-2xl font-semibold">Modes</h2>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {MODES.map((m) => {
          const body = (
            <Card className={cx("p-4 h-full transition-colors", m.href ? "hover:border-ink-faint" : "opacity-60")}>
              <Icon name={m.icon} className="text-primary" />
              <p className="mt-3 font-semibold leading-tight">{m.title}</p>
              <p className="text-sm text-ink-soft leading-snug mt-0.5">{m.sub}</p>
              {!m.href && <Chip className="mt-2 text-xs">Coming next</Chip>}
            </Card>
          );
          return m.href && next ? (
            <Link key={m.title} href={m.href(next.id)}>
              {body}
            </Link>
          ) : (
            <div key={m.title} aria-disabled>
              {body}
            </div>
          );
        })}
      </div>

      <Card className="mt-6 p-5" data-testid="official-practice">
        <Eyebrow>From Acuity, the makers of Casper</Eyebrow>
        <p className="mt-1 text-lg font-semibold leading-snug">Do the official practice test too</p>
        <p className="mt-1 text-ink-soft">
          Real past tests are never released. This one is free in your Acuity account, in the real format. Do it at least once, on a laptop, close to test day.
        </p>
        <a
          href="https://acuityinsights.app/test-prep-casper/"
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex items-center gap-1 min-h-11 text-primary font-semibold"
        >
          Acuity’s Casper prep page <Icon name="external" size={16} />
        </a>
      </Card>

      <h2 className="mt-8 text-2xl font-semibold">All scenarios</h2>
      <p className="text-sm text-ink-soft">All made up for practice. {ALL_SCENARIOS.length} so far.</p>
      <div className="mt-3 -mx-5 px-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" aria-label="Filter by setting">
        {(["all", ...Object.keys(SETTING_LABEL)] as (Setting | "all")[]).map((s) => (
          <FilterChip key={s} active={setting === s} onClick={() => setSetting(s)}>
            {s === "all" ? "All" : SETTING_LABEL[s]}
          </FilterChip>
        ))}
      </div>
      <div className="mt-2 -mx-5 px-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" aria-label="Filter by skill">
        {(["all", ...ASPECTS] as (Aspect | "all")[]).map((a) => (
          <FilterChip key={a} active={aspect === a} onClick={() => setAspect(a)}>
            {a === "all" ? "Any skill" : ASPECT_LABEL[a]}
          </FilterChip>
        ))}
      </div>

      <ul className="mt-4 space-y-3">
        {(showAll || setting !== "all" || aspect !== "all" ? list : list.slice(0, PREVIEW)).map((s) => {
          const c = cards[s.id];
          const due = c && c.due <= now;
          return (
            <li key={s.id}>
              <Link href={`/session/${s.id}`}>
                <Card className="p-4 flex items-center gap-3 hover:border-ink-faint transition-colors">
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold">{s.title}</span>
                    <span className="block text-sm text-ink-soft truncate">
                      {SETTING_LABEL[s.setting]} · {s.aspects.map((a) => ASPECT_LABEL[a]).join(", ")}
                    </span>
                  </span>
                  {due ? <Chip tone="honey">Due</Chip> : c ? <Chip>Done</Chip> : <Chip tone="green">New</Chip>}
                </Card>
              </Link>
            </li>
          );
        })}
        {!list.length && <p className="text-ink-soft py-6 text-center">Nothing matches those filters yet.</p>}
      </ul>
      {!showAll && setting === "all" && aspect === "all" && list.length > PREVIEW && (
        <button onClick={() => setShowAll(true)} className="mt-3 w-full min-h-12 rounded-full border border-line font-semibold text-primary">
          Show all {list.length}
        </button>
      )}
    </Page>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cx(
        "shrink-0 h-10 rounded-full px-4 text-sm font-semibold border transition-colors",
        active ? "bg-ink text-bg border-ink" : "bg-surface border-line text-ink-soft",
      )}
    >
      {children}
    </button>
  );
}
