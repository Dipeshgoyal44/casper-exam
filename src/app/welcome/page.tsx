"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pip } from "@/components/mascots";
import { Button, Card, cx } from "@/components/ui";
import { Icon } from "@/components/icons";
import { MASSEY } from "@/config/casper";
import { useApp } from "@/lib/store";

const STEPS = ["name", "date", "days"] as const;

export default function Welcome() {
  const { saveProfile, profile } = useApp();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(profile?.name ?? "");
  const [date, setDate] = useState(profile?.testDate ?? "");
  const [days, setDays] = useState(profile?.daysPerWeek ?? 5);

  const finish = async () => {
    await saveProfile({
      name: name.trim(),
      testDate: date || null,
      daysPerWeek: days,
      createdAt: profile?.createdAt ?? Date.now(),
    });
    router.replace("/");
  };

  const current = STEPS[step];
  const canNext = current !== "name" || name.trim().length > 0;

  return (
    <main className="mx-auto max-w-md min-h-dvh px-6 pt-[max(3rem,env(safe-area-inset-top))] pb-10 flex flex-col">
      <div className="flex gap-1.5" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
        {STEPS.map((s, i) => (
          <span key={s} className={cx("h-1.5 flex-1 rounded-full transition-colors", i <= step ? "bg-primary" : "bg-line")} />
        ))}
      </div>

      <div key={current} className="anim-rise flex-1 flex flex-col pt-10">
        {current === "name" && (
          <>
            <Pip size={112} className="anim-bob -ml-2" />
            <h1 className="mt-6 text-4xl font-semibold leading-tight">Kia ora! I’m Pip.</h1>
            <p className="mt-3 text-lg text-ink-soft">
              I’ll help you get ready for Casper and the MMI, ten calm minutes at a time. What should I call you?
            </p>
            <label className="mt-8 block">
              <span className="text-sm font-semibold text-ink-soft">Your first name</span>
              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && canNext && setStep(1)}
                className="mt-2 w-full rounded-2xl border border-line bg-surface px-4 h-14 text-xl outline-none focus:border-primary"
                autoComplete="given-name"
                maxLength={40}
              />
            </label>
          </>
        )}

        {current === "date" && (
          <>
            <Icon name="calendar" size={40} className="text-primary" />
            <h1 className="mt-6 text-4xl font-semibold leading-tight">When’s your Casper test?</h1>
            <p className="mt-3 text-lg text-ink-soft">
              Massey usually runs Casper in {MASSEY.casperUsualMonth}. Check the exact date in your Acuity account. You can change this
              any time.
            </p>
            <label className="mt-8 block">
              <span className="text-sm font-semibold text-ink-soft">Test date</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-line bg-surface px-4 h-14 text-xl outline-none focus:border-primary"
              />
            </label>
            <button className="mt-4 self-start text-primary font-semibold" onClick={() => { setDate(""); setStep(2); }}>
              I haven’t booked yet
            </button>
          </>
        )}

        {current === "days" && (
          <>
            <Icon name="leaf" size={40} className="text-primary" />
            <h1 className="mt-6 text-4xl font-semibold leading-tight">How many days a week?</h1>
            <p className="mt-3 text-lg text-ink-soft">
              Little and often beats cramming. Rest days won’t break your streak.
            </p>
            <div className="mt-8 grid grid-cols-7 gap-2" role="radiogroup" aria-label="Days per week">
              {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                <button
                  key={d}
                  role="radio"
                  aria-checked={days === d}
                  onClick={() => setDays(d)}
                  className={cx(
                    "aspect-square rounded-2xl text-xl font-semibold border transition-colors",
                    days === d ? "bg-primary text-primary-ink border-primary" : "bg-surface border-line text-ink",
                  )}
                >
                  {d}
                </button>
              ))}
            </div>
            <Card className="mt-6 p-4 text-ink-soft">
              {days} × 10 minutes = {days * 10 < 60 ? `${days * 10} minutes` : `${Math.round(days * 10 / 6) / 10} hours`} a week. Nice and doable.
            </Card>
          </>
        )}
      </div>

      <div className="flex gap-3 pt-8">
        {step > 0 && (
          <Button variant="secondary" onClick={() => setStep(step - 1)} aria-label="Back" className="w-14 px-0">
            <Icon name="arrowLeft" />
          </Button>
        )}
        <Button
          size="lg"
          className="flex-1"
          disabled={!canNext}
          onClick={() => (step < STEPS.length - 1 ? setStep(step + 1) : finish())}
          iconRight={step < STEPS.length - 1 ? "arrowRight" : undefined}
        >
          {step < STEPS.length - 1 ? "Next" : "Let’s go"}
        </Button>
      </div>
    </main>
  );
}
