"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { Pip } from "@/components/mascots";
import { Card, Eyebrow, Page, Spinner, TopBar, cx } from "@/components/ui";
import { useApp } from "@/lib/store";

type Item = { id: string; text: string; link?: { href: string; label: string } };

export const CHECKLIST: { title: string; when: string; items: Item[] }[] = [
  {
    title: "Before Casper",
    when: "A few weeks out",
    items: [
      { id: "book", text: "Book your Casper test date in your Acuity account, well before the deadline." },
      { id: "official", text: "Do Acuity’s official practice test on the laptop you’ll use.", link: { href: "https://acuityinsights.app/test-prep-casper/", label: "Acuity prep" } },
      { id: "syscheck", text: "Run Acuity’s system check on that laptop (camera, mic, browser)." },
      { id: "mock", text: "Do at least one full mock in this app, start to finish.", link: { href: "/mock", label: "Full mock" } },
      { id: "id", text: "Check your confirmation email for what ID and setup you need." },
    ],
  },
  {
    title: "Casper day",
    when: "On the day",
    items: [
      { id: "laptop", text: "Laptop on charge, with Chrome or Firefox. No phone or tablet, no Safari." },
      { id: "room", text: "Quiet room, good light on your face, door closed. Tell your household." },
      { id: "nospeech", text: "Speech-to-text and other helpers switched off." },
      { id: "water", text: "Water and a snack nearby for the optional breaks." },
      { id: "early", text: "Log in early. Breathe. Read each scenario twice before answering." },
    ],
  },
  {
    title: "MMI day",
    when: "Usually May, on the Manawatū campus",
    items: [
      { id: "travel", text: "Plan travel to Palmerston North and aim to arrive early." },
      { id: "outfit", text: "Smart, comfortable clothes and shoes you can stand in." },
      { id: "stories", text: "Reread your stories the night before.", link: { href: "/stories", label: "My stories" } },
      { id: "profession", text: "Skim Know the profession.", link: { href: "/profession", label: "Know the profession" } },
      { id: "reset", text: "Each station is a fresh start. Leave the last one at the door." },
    ],
  },
];

export function Checklist() {
  const app = useApp();
  if (!app.ready) return <Spinner />;
  const ticks = app.flags.checklist;
  const toggle = (id: string) => app.saveFlags({ ...app.flags, checklist: { ...ticks, [id]: !ticks[id] } });
  const total = CHECKLIST.reduce((n, s) => n + s.items.length, 0);
  const done = CHECKLIST.reduce((n, s) => n + s.items.filter((i) => ticks[i.id]).length, 0);

  return (
    <>
      <TopBar title="Checklist" back />
      <Page>
        <div className="flex items-center gap-4 pt-2">
          <Pip size={64} mood={done === total ? "cheer" : "happy"} className="anim-bob shrink-0" />
          <div>
            <h1 className="text-4xl font-semibold leading-tight">Test-day checklist</h1>
            <p className="text-ink-soft tabular-nums">
              {done} of {total} ticked
            </p>
          </div>
        </div>
        {CHECKLIST.map((sec) => (
          <section key={sec.title} className="mt-7">
            <Eyebrow>{sec.when}</Eyebrow>
            <h2 className="text-2xl font-semibold">{sec.title}</h2>
            <Card className="mt-3 divide-y divide-line">
              {sec.items.map((it) => {
                const on = !!ticks[it.id];
                return (
                  <div key={it.id} className="flex items-start gap-3 p-4">
                    <button
                      role="checkbox"
                      aria-checked={on}
                      aria-label={it.text}
                      onClick={() => toggle(it.id)}
                      className={cx(
                        "size-8 shrink-0 rounded-full grid place-items-center border-2 transition-colors -mt-0.5",
                        on ? "bg-primary border-primary text-primary-ink" : "border-line",
                      )}
                    >
                      {on && <Icon name="check" size={18} strokeWidth={2.5} />}
                    </button>
                    <div className="flex-1">
                      <p className={cx("leading-snug", on && "text-ink-soft line-through decoration-ink-faint")}>{it.text}</p>
                      {it.link &&
                        (it.link.href.startsWith("http") ? (
                          <a href={it.link.href} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 min-h-10 text-sm text-primary font-semibold">
                            {it.link.label} <Icon name="external" size={14} />
                          </a>
                        ) : (
                          <Link href={it.link.href} className="mt-1 inline-flex items-center gap-1 min-h-10 text-sm text-primary font-semibold">
                            {it.link.label} <Icon name="arrowRight" size={14} />
                          </Link>
                        ))}
                    </div>
                  </div>
                );
              })}
            </Card>
          </section>
        ))}
      </Page>
    </>
  );
}
