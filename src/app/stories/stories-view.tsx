"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AspectIcon, Icon } from "@/components/icons";
import { Pip } from "@/components/mascots";
import { Button, Card, Eyebrow, Page, Spinner, TopBar, cx } from "@/components/ui";
import { ASPECTS, ASPECT_LABEL, type Aspect } from "@/content/types";
import { uid, type Story } from "@/lib/db";
import { useApp } from "@/lib/store";

/** Ideas to get her started: tap one to use it as a title. */
export const STORY_PROMPTS = [
  "Something I saw at the vet clinic",
  "A time a team plan went wrong",
  "When I helped someone who was struggling",
  "A mistake I learned from",
  "Something hard I stuck with",
  "Working with someone very different to me",
  "A time I had to speak up",
  "Juggling study, work and whānau",
];

export function StoriesView() {
  const app = useApp();
  const startNew = useSearchParams().get("new") === "1";
  const [editing, setEditing] = useState<Story | "new" | null>(startNew ? "new" : null);
  if (!app.ready) return <Spinner />;

  const save = async (st: Story) => {
    const exists = app.stories.some((x) => x.id === st.id);
    await app.saveStories(exists ? app.stories.map((x) => (x.id === st.id ? st : x)) : [st, ...app.stories]);
    setEditing(null);
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this story?")) return;
    await app.saveStories(app.stories.filter((x) => x.id !== id));
    setEditing(null);
  };

  if (editing) {
    return (
      <StoryForm
        initial={editing === "new" ? null : editing}
        onCancel={() => setEditing(null)}
        onSave={save}
        onDelete={editing === "new" ? undefined : () => remove(editing.id)}
      />
    );
  }

  return (
    <>
      <TopBar title="Stories" back />
      <Page>
        <div className="flex items-center gap-4 pt-2">
          <Pip size={64} mood="happy" className="anim-bob shrink-0" />
          <div>
            <h1 className="text-4xl font-semibold">My stories</h1>
            <p className="text-ink-soft">Real moments you can use in answers.</p>
          </div>
        </div>
        <p className="mt-4 text-ink-soft">
          Interviewers love a real example. Jot each one down once, while it’s fresh, and tag the skills it shows. They’ll pop up on
          matching interview questions. Just for you, on this phone.
        </p>

        <Button size="lg" className="mt-5" icon="plus" onClick={() => setEditing("new")}>
          Add a story
        </Button>

        {app.stories.length === 0 ? (
          <Card className="mt-6 p-5">
            <Eyebrow>Need an idea?</Eyebrow>
            <ul className="mt-2 space-y-1.5 text-ink-soft">
              {STORY_PROMPTS.slice(0, 5).map((p) => (
                <li key={p} className="flex gap-2">
                  <Icon name="leaf" size={18} className="text-primary shrink-0 mt-0.5" />
                  {p}
                </li>
              ))}
            </ul>
          </Card>
        ) : (
          <ul className="mt-6 space-y-3">
            {app.stories.map((st) => (
              <li key={st.id}>
                <button onClick={() => setEditing(st)} className="w-full text-left">
                  <StoryCard story={st} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Page>
    </>
  );
}

export function StoryCard({ story, compact }: { story: Story; compact?: boolean }) {
  return (
    <Card className={cx("p-4 hover:border-ink-faint transition-colors", compact && "p-3")} data-testid="story">
      <p className="font-semibold leading-snug">{story.title}</p>
      {story.what && <p className={cx("mt-1 text-ink-soft", compact ? "text-sm line-clamp-2" : "line-clamp-3")}>{story.what}</p>}
      {story.learned && !compact && (
        <p className="mt-2 text-sm">
          <span className="font-semibold text-primary">Learned: </span>
          {story.learned}
        </p>
      )}
      {story.skills.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {story.skills.map((a) => (
            <span key={a} className="inline-flex items-center gap-1 rounded-full bg-primary-tint text-primary text-xs font-semibold px-2 py-1">
              <AspectIcon aspect={a} size={14} />
              {ASPECT_LABEL[a]}
            </span>
          ))}
        </div>
      )}
    </Card>
  );
}

function StoryForm({
  initial,
  onSave,
  onCancel,
  onDelete,
}: {
  initial: Story | null;
  onSave: (s: Story) => void;
  onCancel: () => void;
  onDelete?: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [what, setWhat] = useState(initial?.what ?? "");
  const [learned, setLearned] = useState(initial?.learned ?? "");
  const [skills, setSkills] = useState<Aspect[]>(initial?.skills ?? []);
  const toggle = (a: Aspect) => setSkills((s) => (s.includes(a) ? s.filter((x) => x !== a) : [...s, a]));

  const submit = () => {
    const now = Date.now();
    onSave({
      id: initial?.id ?? uid(),
      title: title.trim(),
      what: what.trim(),
      learned: learned.trim(),
      skills: ASPECTS.filter((a) => skills.includes(a)),
      createdAt: initial?.createdAt ?? now,
      updatedAt: now,
    });
  };

  const field = "mt-1.5 w-full rounded-2xl border border-line bg-surface p-4 text-base leading-relaxed outline-none focus:border-primary";

  return (
    <>
      <TopBar title={initial ? "Edit story" : "New story"} right={<Button variant="ghost" onClick={onCancel}>Cancel</Button>} />
      <Page>
        <label className="block pt-2">
          <span className="font-semibold">A short title</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={cx(field, "h-14 py-0")} placeholder="Calving at Nana’s farm" maxLength={80} />
        </label>
        {!title && (
          <div className="mt-2 flex gap-2 overflow-x-auto no-scrollbar -mx-5 px-5" aria-label="Ideas">
            {STORY_PROMPTS.map((p) => (
              <button key={p} onClick={() => setTitle(p)} className="shrink-0 rounded-full border border-line px-3 h-10 text-sm text-ink-soft">
                {p}
              </button>
            ))}
          </div>
        )}
        <label className="mt-5 block">
          <span className="font-semibold">What happened?</span>
          <span className="block text-sm text-ink-soft">The situation, and what you did. A few lines is plenty.</span>
          <textarea value={what} onChange={(e) => setWhat(e.target.value)} rows={4} className={field} />
        </label>
        <label className="mt-5 block">
          <span className="font-semibold">What did you learn?</span>
          <span className="block text-sm text-ink-soft">This is the part interviewers care about most.</span>
          <textarea value={learned} onChange={(e) => setLearned(e.target.value)} rows={3} className={field} />
        </label>
        <fieldset className="mt-5">
          <legend className="font-semibold">Skills it shows</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {ASPECTS.map((a) => {
              const on = skills.includes(a);
              return (
                <button
                  key={a}
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => toggle(a)}
                  className={cx(
                    "inline-flex items-center gap-1.5 rounded-full px-3 h-11 text-sm font-semibold border transition-colors",
                    on ? "bg-primary text-primary-ink border-primary" : "border-line text-ink-soft",
                  )}
                >
                  <AspectIcon aspect={a} size={16} />
                  {ASPECT_LABEL[a]}
                </button>
              );
            })}
          </div>
        </fieldset>
        <Button size="lg" className="mt-8" onClick={submit} disabled={!title.trim()} icon="check">
          Save story
        </Button>
        {onDelete && (
          <Button variant="danger" className="mt-3 w-full" onClick={onDelete}>
            Delete story
          </Button>
        )}
      </Page>
    </>
  );
}
