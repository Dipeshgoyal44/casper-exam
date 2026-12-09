/** Renders every scenario as Markdown for human review: npm run scenarios:md */
import { ALL_SCENARIOS } from "../src/content/scenarios";
import { ASPECT_LABEL, SETTING_LABEL } from "../src/content/types";

const out: string[] = [
  `# All scenarios for review (${ALL_SCENARIOS.length})`,
  "",
  "_All scenarios are original and made up for practice. They are not real Casper questions and aren’t adapted from any paid prep material._",
  "",
];
for (const s of ALL_SCENARIOS) {
  out.push(`## ${s.id} · ${s.title}`, "");
  out.push(
    `**Setting:** ${SETTING_LABEL[s.setting]} · **Aspects:** ${s.aspects.map((a) => ASPECT_LABEL[a]).join(", ")} · **Style:** ${s.presentation === "scene" ? "acted scene (like Casper’s video-based prompts)" : "word-based"}${s.tags?.length ? ` · **Tags:** ${s.tags.join(", ")}` : ""}`,
    "",
  );
  if (s.role) out.push(`_${s.role}_`, "");
  for (const line of s.prompt.split("\n")) out.push(`> ${line}`, ">");
  out.pop();
  out.push("", "**Questions**", "", ...s.questions.map((q, i) => `${i + 1}. ${q}`), "");
  out.push("**Follow-ups** (MMI, drive mode, feedback giver)", "", ...s.followUps.map((q) => `- ${q}`), "");
  out.push("**Things to consider**", "", ...s.consider.map((q) => `- ${q}`), "", "---", "");
}
console.log(out.join("\n"));
