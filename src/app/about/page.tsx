import { Icon } from "@/components/icons";
import { Card, Eyebrow, Page, TopBar } from "@/components/ui";
import { CASPER, CONFLICTS, LAST_CHECKED, MASSEY, MMI, SOURCES, sourceById } from "@/config/casper";

export const metadata = { title: "Sources and test facts" };

export default function About() {
  return (
    <>
      <TopBar back title="Sources and test facts" />
      <Page nav={false}>
        <p className="pt-2 text-ink-soft">
          Facts in this app were checked against official pages on <strong className="text-ink">{LAST_CHECKED}</strong>. Things change,
          so always confirm in your Acuity account and with Massey’s vet selection advisers.
        </p>

        <h2 className="mt-8 text-2xl font-semibold">Casper ({CASPER.cycle} cycle)</h2>
        <Card className="mt-3 p-5">
          <ul className="space-y-2">
            <li>
              {CASPER.video.scenarios} video-response scenarios, then {CASPER.typed.scenarios} typed-response scenarios.
            </li>
            <li>
              Video: {CASPER.video.questionsPerScenario} questions one at a time, {CASPER.video.secondsPerQuestion} seconds each, after a{" "}
              {CASPER.video.countdownSeconds}-second countdown.
            </li>
            <li>
              Typed: {CASPER.typed.questionsPerScenario} questions shown together, {CASPER.typed.secondsPerScenario / 60} minutes total.
            </li>
            <li>Optional {CASPER.reflectionSeconds}-second reflection before answering.</li>
            <li>
              Optional breaks: {CASPER.breaks.afterVideoSeconds / 60} min after video, {CASPER.breaks.midTypedSeconds / 60} min after typed
              scenario {CASPER.breaks.midTypedAfterScenario}.
            </li>
            <li>
              About {CASPER.totalMinutes.min}–{CASPER.totalMinutes.max} minutes. Scored by trained human raters, compared with other
              applicants.
            </li>
          </ul>
        </Card>

        <h2 className="mt-8 text-2xl font-semibold">Massey BVSc selection</h2>
        <Card className="mt-3 p-5">
          <ul className="space-y-2">
            <li>
              Pre-selection semester on the {MASSEY.campus} campus, starting {MASSEY.preselectionStarts}.
            </li>
            <li>
              Prerequisites:{" "}
              {MASSEY.prerequisites.map((p) => `${p.code} ${p.name}`).join(", ")}.
            </li>
            <li>
              Casper and STAT usually in {MASSEY.casperUsualMonth}. General pathway: these decide who’s invited to the MMI.
            </li>
            <li>
              MMI usually in {MASSEY.mmiUsualMonth}, in person: {MMI.stations} stations × {MMI.secondsPerStation / 60} minutes.
            </li>
            <li>
              Final ranking (general pathway) uses MMI and Casper, if GPA ≥ {MASSEY.minGpa.toFixed(1)} and all prerequisites are passed.
              VetMAP is a holistic, one-stage pathway for Māori and Pacific applicants.
            </li>
            <li>
              Also needed: {MASSEY.workExperienceHours} hours of vet clinic work experience. Maximum {MASSEY.maxSelectionAttempts} attempts.
            </li>
          </ul>
        </Card>

        <h2 className="mt-8 text-2xl font-semibold">Where sources disagree</h2>
        <div className="mt-3 space-y-3">
          {CONFLICTS.map((c) => (
            <Card key={c.id} className="p-5">
              <div className="flex gap-3">
                <Icon name="warn" className="text-accent shrink-0 mt-0.5" />
                <div>
                  <p>{c.summary}</p>
                  <p className="mt-2 text-ink-soft">
                    <strong className="text-ink">What we do:</strong> {c.whatWeDo}
                  </p>
                  <p className="mt-2 text-sm text-ink-faint">
                    {c.sources.map((s) => sourceById(s)?.publisher).filter((v, i, a) => a.indexOf(v) === i).join(" · ")}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <h2 className="mt-8 text-2xl font-semibold">Sources</h2>
        <ul className="mt-3 space-y-3">
          {SOURCES.map((s) => (
            <li key={s.id}>
              <a href={s.url} target="_blank" rel="noreferrer">
                <Card className="p-4 flex gap-3 hover:border-ink-faint transition-colors">
                  <span className="flex-1">
                    <Eyebrow>{s.publisher}</Eyebrow>
                    <span className="block font-semibold">{s.title}</span>
                    <span className="block text-sm text-ink-soft">
                      {s.pageDate ? `Page dated ${s.pageDate} · ` : ""}Checked {s.checked}
                    </span>
                  </span>
                  <Icon name="external" size={18} className="text-ink-faint shrink-0 mt-1" />
                </Card>
              </a>
            </li>
          ))}
        </ul>

        <Card className="mt-8 p-5 bg-surface-2 border-transparent">
          <p className="text-ink-soft">
            Paws and Think is an independent study helper. It isn’t made by or connected to Acuity Insights or Massey University. All
            scenarios are made up for practice, and self-ratings aren’t Casper scores.
          </p>
        </Card>
      </Page>
    </>
  );
}
