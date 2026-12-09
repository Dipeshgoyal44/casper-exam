import { Eyebrow, cx } from "./ui";

/** Questions an interviewer can ask after almost any answer, to get past the rehearsed part. */
export const DIG_DEEPER = [
  "Why?",
  "What would you do first?",
  "How would the other person see it?",
  "What if that didn’t work?",
  "What’s the risk in doing that?",
  "Who else would you involve?",
  "Can you give me a real example?",
  "What did you learn from that?",
  "What would you do differently next time?",
  "If you had to sum up your answer in one sentence?",
];

/** A compact card of all-purpose follow-ups for whoever is playing the interviewer. */
export function DigDeeper({ className }: { className?: string }) {
  return (
    <section className={cx("mt-5", className)} data-testid="dig-deeper">
      <Eyebrow>Dig deeper (works after any answer)</Eyebrow>
      <ul className="mt-2 flex flex-wrap gap-2">
        {DIG_DEEPER.map((q) => (
          <li key={q} className="rounded-full border border-line bg-surface px-3 py-2 text-sm leading-snug">
            {q}
          </li>
        ))}
      </ul>
    </section>
  );
}
