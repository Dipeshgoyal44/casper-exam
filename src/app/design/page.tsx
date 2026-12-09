import { Moss, Pip } from "@/components/mascots";

export const metadata = { title: "Design directions · Paws and Think" };

type Dir = "bush" | "paddock";

function HomeMock({ dir, dark }: { dir: Dir; dark: boolean }) {
  const paddock = dir === "paddock";
  const shell = paddock
    ? "rounded-card border-2 border-[var(--edge)] shadow-[4px_4px_0_0_var(--edge)]"
    : "rounded-card border border-line shadow-[0_6px_20px_-8px_rgba(40,60,30,0.25)]";
  const card = `${shell} bg-surface`;
  const Mascot = paddock ? Moss : Pip;
  return (
    <div
      data-dir={dir}
      className={`${dark ? "dark" : ""} w-[390px] h-[844px] overflow-hidden bg-bg text-ink font-body relative`}
      data-testid={`mock-${dir}-${dark ? "dark" : "light"}`}
    >
      {/* header */}
      <div className={`px-6 pt-12 ${paddock ? "bg-surface-2 pb-6 mb-5 rounded-b-[2.5rem]" : "pb-8"} relative`}>
        {!paddock && (
          <svg className="absolute right-0 top-0 opacity-40" width="160" height="120" viewBox="0 0 160 120" aria-hidden>
            <path d="M150 0 C120 40 100 60 60 80" stroke="var(--primary)" strokeWidth="2" fill="none" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <ellipse key={i} cx={140 - i * 15} cy={14 + i * 12} rx="10" ry="4" fill="var(--primary)" transform={`rotate(${30 + i * 4} ${140 - i * 15} ${14 + i * 12})`} />
            ))}
          </svg>
        )}
        <div className="flex items-center gap-4">
          <Mascot size={84} className="anim-bob shrink-0" />
          <div>
            <p className="text-ink-soft text-base">Kia ora, Sam 👋</p>
            <h1 className="font-display text-[2rem] leading-tight font-bold">
              {paddock ? "Let’s get thinking!" : "Ready for a wander?"}
            </h1>
          </div>
        </div>
      </div>

      <div className="px-5 space-y-4">
        {/* countdown + streak */}
        <div className="grid grid-cols-2 gap-3">
          <div className={`${card} p-4`}>
            <p className="text-sm text-ink-soft">Casper in</p>
            <p className="font-display text-4xl font-bold text-primary">94</p>
            <p className="text-sm text-ink-soft">days · 13 Mar</p>
          </div>
          <div className={`${shell} bg-accent-soft p-4`}>
            <p className="text-sm text-accent-ink">Streak</p>
            <p className="font-display text-4xl font-bold text-accent-ink">
              4 <span aria-hidden>🐾</span>
            </p>
            <p className="text-sm text-accent-ink">Best: 6 days</p>
          </div>
        </div>

        {/* today */}
        <div className={`${card} p-5`}>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold">Today’s 10 minutes</h2>
            <span className="text-sm rounded-full bg-surface-2 px-3 py-1 font-semibold text-primary">3 steps</span>
          </div>
          <ol className="mt-3 space-y-2 text-[1.05rem]">
            <li className="flex gap-3 items-center"><span className="size-7 rounded-full bg-primary text-primary-ink grid place-items-center text-sm font-bold">✓</span> Quick lesson: Fairness</li>
            <li className="flex gap-3 items-center"><span className="size-7 rounded-full border-2 border-primary grid place-items-center text-sm font-bold text-primary">2</span> Typed scenario · 3.5 min</li>
            <li className="flex gap-3 items-center"><span className="size-7 rounded-full border-2 border-primary grid place-items-center text-sm font-bold text-primary">3</span> Rate yourself</li>
          </ol>
          <button
            className={`mt-4 w-full rounded-full bg-primary text-primary-ink font-bold text-lg py-4 ${paddock ? "border-2 border-[var(--edge)] shadow-[0_4px_0_0_var(--edge)]" : ""}`}
          >
            Keep going →
          </button>
        </div>

        {/* weakest */}
        <div className={`${card} p-5 flex items-center gap-4`}>
          <div className="size-14 rounded-2xl bg-accent-soft grid place-items-center text-2xl" aria-hidden>⚖️</div>
          <div className="flex-1">
            <p className="text-sm text-ink-soft">Needs love · 2.4/5</p>
            <p className="font-display text-xl font-bold">Fairness</p>
          </div>
          <span className="text-primary font-bold">Practise</span>
        </div>
      </div>

      {/* nav */}
      <nav className={`absolute bottom-0 inset-x-0 bg-surface border-t ${paddock ? "border-t-2 border-[var(--edge)]" : "border-line"} px-4 pb-7 pt-3`}>
        <ul className="flex justify-between text-xs font-semibold text-ink-soft">
          {[
            ["🏡", "Home"],
            ["📖", "Learn"],
            ["✏️", "Practise"],
            ["🚗", "Drive"],
            ["📈", "Progress"],
          ].map(([icon, label], i) => (
            <li key={label} className={`flex flex-col items-center gap-1 px-2 ${i === 0 ? "text-primary" : ""}`}>
              <span className={`text-2xl ${i === 0 ? (paddock ? "bg-accent rounded-full px-3" : "bg-surface-2 rounded-full px-3") : "px-3"}`} aria-hidden>{icon}</span>
              {label}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

export default function DesignPage() {
  return (
    <main className="p-6 space-y-10 bg-neutral-200 min-h-screen">
      {(["bush", "paddock"] as Dir[]).map((dir) => (
        <section key={dir} data-testid={`dir-${dir}`}>
          <h2 className="text-2xl font-bold mb-3 text-neutral-900">
            {dir === "bush" ? "A · Bush walk (Pip the kiwi)" : "B · Sunny paddock (Moss the pup)"}
          </h2>
          <div className="flex gap-6 flex-wrap">
            <HomeMock dir={dir} dark={false} />
            <HomeMock dir={dir} dark />
          </div>
        </section>
      ))}
    </main>
  );
}
