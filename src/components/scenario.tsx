import type { Scenario } from "@/content/types";
import { ASPECT_LABEL, SETTING_LABEL } from "@/content/types";
import { Chip, cx } from "./ui";

/** "COWORKER (quietly to you): text" → { who, aside, text } */
export function parseDialogue(line: string) {
  const m = line.match(/^([A-Z]{2,}(?: [A-Z]{2,})*)(?: \(([^)]*)\))?:\s*(.+)$/);
  return m ? { who: m[1], aside: m[2], text: m[3] } : null;
}

/** Renders a scenario prompt. Lines like "FARMER: ..." become dialogue. */
export function ScenarioPrompt({ scenario, className, large }: { scenario: Scenario; className?: string; large?: boolean }) {
  const lines = scenario.prompt.split("\n").filter(Boolean);
  return (
    <div className={cx("space-y-3", large ? "text-xl leading-relaxed" : "text-[1.05rem] leading-relaxed", className)}>
      {scenario.role && <p className="font-semibold text-primary">{scenario.role}</p>}
      {lines.map((line, i) => {
        const m = parseDialogue(line);
        if (m) {
          return (
            <p key={i} className="pl-4 border-l-2 border-primary/40">
              <span className="block text-xs font-bold tracking-wider text-ink-soft">
                {m.who}
                {m.aside && <span className="font-medium tracking-normal"> ({m.aside})</span>}
              </span>
              <span>“{m.text}”</span>
            </p>
          );
        }
        return <p key={i}>{line}</p>;
      })}
    </div>
  );
}

export function ScenarioMeta({ scenario }: { scenario: Scenario }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Chip>{SETTING_LABEL[scenario.setting]}</Chip>
      {scenario.aspects.map((a) => (
        <Chip key={a} tone="green">
          {ASPECT_LABEL[a]}
        </Chip>
      ))}
    </div>
  );
}

export function MadeUpNote() {
  return <p className="text-xs text-ink-faint">Made-up practice scenario. Not a real Casper question.</p>;
}
