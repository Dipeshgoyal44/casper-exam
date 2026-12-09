import Link from "next/link";
import { Icon } from "@/components/icons";
import { ButtonLink, Card, Eyebrow, Page, TopBar } from "@/components/ui";
import { EXPLAINERS, PROFESSION_CHECKED } from "@/content/profession";

export const metadata = { title: "Know the profession" };

const checked = new Date(`${PROFESSION_CHECKED}T12:00:00`).toLocaleDateString("en-NZ", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default function ProfessionPage() {
  return (
    <>
      <TopBar title="Know the profession" back="/learn" />
      <Page>
        <h1 className="pt-2 text-4xl font-semibold">Know the profession</h1>
        <p className="mt-2 text-ink-soft">
          Short explainers on what’s happening for vets in Aotearoa. Handy for interview questions like “What’s a big issue facing vets?”, and
          for Casper scenarios set in a clinic or on a farm.
        </p>
        <p className="mt-3 text-sm text-ink-soft" data-testid="checked">
          Facts last checked {checked}. Rules and numbers change, so follow the sources before you quote them.
        </p>

        <nav className="mt-6 -mx-5 px-5 flex gap-2 overflow-x-auto no-scrollbar" aria-label="Topics">
          {EXPLAINERS.map((e) => (
            <a
              key={e.id}
              href={`#${e.id}`}
              className="shrink-0 rounded-full border border-line bg-surface px-4 h-10 inline-flex items-center text-sm font-semibold hover:border-ink-faint"
            >
              {e.title}
            </a>
          ))}
        </nav>

        <div className="mt-6 space-y-4">
          {EXPLAINERS.map((e) => (
            <Card key={e.id} id={e.id} className="p-5 scroll-mt-20">
              <h2 className="text-2xl font-semibold">{e.title}</h2>
              <p className="mt-1 text-ink-soft">{e.summary}</p>
              <ul className="mt-4 space-y-2.5">
                {e.points.map((p) => (
                  <li key={p} className="flex gap-3">
                    <Icon name="leaf" size={18} className="text-primary shrink-0 mt-1" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 rounded-2xl bg-primary-tint p-4">
                <Eyebrow className="text-primary">In an interview</Eyebrow>
                <p className="mt-1">{e.inInterview}</p>
              </div>
              <p className="mt-4 text-sm font-semibold text-ink-soft">Sources</p>
              <ul className="mt-1 space-y-1">
                {e.sources.map((s) => (
                  <li key={s.url}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-primary font-semibold hover:underline"
                    >
                      {s.label} <Icon name="external" size={14} />
                    </a>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>

        <Card className="mt-6 p-5">
          <p className="font-semibold">Put it into words</p>
          <p className="mt-1 text-ink-soft">The interview bank has questions on these topics, with a timer for answering out loud.</p>
          <ButtonLink href="/interview" className="mt-4" iconRight="arrowRight">
            Interview questions
          </ButtonLink>
        </Card>
        <p className="mt-6 text-sm text-ink-soft">
          Summaries written for study, in plain words. Not official advice. <Link href="/about" className="text-primary font-semibold">About this app</Link>
        </p>
      </Page>
    </>
  );
}
