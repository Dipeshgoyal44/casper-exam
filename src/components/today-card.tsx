"use client";

import Link from "next/link";
import { Icon } from "./icons";
import { Button, ButtonLink, Card, Chip, Eyebrow, cx } from "./ui";
import { INTERVIEW_QUESTIONS } from "@/content/interview";
import type { Scenario } from "@/content/types";
import { PHASES, type Plan, type PhaseId, type TaskKind } from "@/lib/plan";
import { useApp } from "@/lib/store";

const PIP_SAYS: Record<PhaseId, string> = {
  feet: "Little steps. One good answer at a time.",
  build: "You’re building real momentum.",
  test: "Dress rehearsals now. You’re ready for this.",
  final: "Nearly there. Keep it gentle.",
  mmi: "Casper’s done! Now we talk it through.",
};

/** The one thing to do today, from Pip's path. */
export function TodayCard({ plan, next, doneToday }: { plan: Plan; next: Scenario | null; doneToday: boolean }) {
  const app = useApp();
  const href = taskHref(plan.today.kind, next, app.interviewPractised);
  const order: PhaseId[] = ["feet", "build", "test", "final"];
  const at = order.indexOf(plan.phase);

  return (
    <Card className="mt-4 p-5" data-testid="today-card">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">Today with Pip</h2>
        {doneToday ? (
          <Chip tone="green">
            <Icon name="check" size={16} /> Done
          </Chip>
        ) : plan.today.minutes ? (
          <Chip>~{plan.today.minutes} min</Chip>
        ) : null}
      </div>

      {plan.phase !== "mmi" && (
        <div className="mt-3" aria-label={`Week ${plan.week} of ${plan.weeks}: ${PHASES[plan.phase].name}`}>
          <div className="flex gap-1.5" aria-hidden>
            {order.map((p, i) => (
              <span
                key={p}
                className={cx("h-2 flex-1 rounded-full", i < at ? "bg-primary" : i === at ? "bg-accent" : "bg-surface-2")}
              />
            ))}
          </div>
          <p className="mt-2 text-sm text-ink-soft">
            Week {plan.week} of {plan.weeks} · <span className="font-semibold text-ink">{PHASES[plan.phase].name}</span>
          </p>
        </div>
      )}

      <div className="mt-4 rounded-2xl bg-primary-tint p-4">
        <p className="font-display text-2xl font-semibold leading-tight" data-testid="today-task">
          {doneToday ? "All done for today" : plan.today.title}
        </p>
        <p className="mt-1 text-ink-soft">{doneToday ? PIP_SAYS[plan.phase] : plan.today.sub}</p>
      </div>

      {href &&
        (doneToday ? (
          <ButtonLink href={href} variant="secondary" size="lg" className="mt-4" iconRight="arrowRight">
            One more?
          </ButtonLink>
        ) : (
          <ButtonLink href={href} size="lg" className="mt-4" iconRight="arrowRight">
            Start
          </ButtonLink>
        ))}

      {plan.extra === "official" && (
        <div className="mt-4 rounded-2xl border border-line p-4" data-testid="official-reminder">
          <Eyebrow>This week</Eyebrow>
          <p className="mt-1 font-semibold">Do Acuity’s official practice test, on a laptop</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <a
              href="https://acuityinsights.app/test-prep-casper/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 min-h-11 text-primary font-semibold mr-2"
            >
              How to find it <Icon name="external" size={16} />
            </a>
            <Button variant="secondary" onClick={() => app.saveFlags({ ...app.flags, officialDone: true })} icon="check">
              I’ve done it
            </Button>
          </div>
        </div>
      )}

      {plan.assumedDate && plan.phase !== "mmi" && (
        <p className="mt-4 text-sm text-ink-soft">
          Planning for mid-March, when Massey usually runs Casper.{" "}
          <Link href="/settings#profile" className="text-primary font-semibold">
            Add your date
          </Link>
        </p>
      )}
    </Card>
  );
}

function taskHref(kind: TaskKind, next: Scenario | null, practised: Record<string, number>): string | null {
  switch (kind) {
    case "typed":
      return next ? `/session/${next.id}?today=1` : "/practice";
    case "video":
      return next ? `/session/${next.id}?mode=video&today=1` : "/practice";
    case "interview": {
      // The question practised least recently (never-practised ones first).
      const q = [...INTERVIEW_QUESTIONS].sort((a, b) => (practised[a.id] ?? 0) - (practised[b.id] ?? 0))[0];
      return `/interview?q=${q.id}`;
    }
    case "mmi":
      return "/mmi";
    case "mock":
      return "/mock";
    case "story":
      return "/stories?new=1";
    case "checklist":
    case "testday":
      return "/checklist";
    case "rest":
      return null;
  }
}
