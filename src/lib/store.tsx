"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Aspect } from "@/content/types";
import * as DB from "./db";
import { newCard, review, updateAspects, type AspectStats, type Card } from "./srs";

type State = {
  ready: boolean;
  profile: DB.Profile | null;
  settings: DB.Settings;
  stats: AspectStats;
  cards: Record<string, Card>;
  attempts: DB.Attempt[];
  stories: DB.Story[];
  flags: DB.PlanFlags;
  /** Interview questions practised (id → when), for the plan and stickers. */
  interviewPractised: Record<string, number>;
};

type Actions = {
  saveStories(list: DB.Story[]): Promise<void>;
  saveFlags(f: DB.PlanFlags): Promise<void>;
  saveProfile(p: DB.Profile): Promise<void>;
  saveSettings(s: DB.Settings): Promise<void>;
  /** Save an attempt; if it has ratings, update spaced repetition and aspect scores. */
  saveAttempt(a: DB.Attempt): Promise<void>;
  reload(): Promise<void>;
};

const Ctx = createContext<(State & Actions) | null>(null);

export const THEME_KEY = "pt-theme";

export function applyTheme(theme: DB.Settings["theme"]) {
  const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {}
}

/** Runs before paint to avoid a flash of the wrong theme. */
export const themeBootScript = `(function(){try{var t=localStorage.getItem('${THEME_KEY}')||'system';var d=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark')}catch(e){}})()`;

async function loadAll(): Promise<State> {
  const [profile, settings, stats, cards, attempts, stories, flags, interview] = await Promise.all([
    DB.getProfile(),
    DB.getSettings(),
    DB.getAspectStats(),
    DB.getCards(),
    DB.listAttempts(),
    DB.getStories(),
    DB.getFlags(),
    DB.getInterviewNotes(),
  ]);
  return { ready: true, profile, settings, stats, cards, attempts, stories, flags, interviewPractised: interview.practised };
}

const PUBLIC_PATHS = ["/welcome", "/about"];

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({
    ready: false,
    profile: null,
    settings: DB.DEFAULT_SETTINGS,
    stats: {},
    cards: {},
    attempts: [],
    stories: [],
    flags: DB.DEFAULT_FLAGS,
    interviewPractised: {},
  });
  const router = useRouter();
  const path = usePathname();

  const reload = useCallback(async () => {
    setState(await loadAll());
  }, []);

  useEffect(() => {
    let live = true;
    // Ask the browser to keep our data (helps on iOS and Android).
    navigator.storage?.persist?.().catch(() => {});
    loadAll()
      .then((s) => live && setState(s))
      .catch(() => live && setState((s) => ({ ...s, ready: true })));
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!state.ready) return;
    applyTheme(state.settings.theme);
    if (state.settings.theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const on = () => applyTheme("system");
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [state.ready, state.settings.theme]);

  useEffect(() => {
    if (state.ready && !state.profile && !PUBLIC_PATHS.some((p) => path.startsWith(p))) {
      router.replace("/welcome");
    }
  }, [state.ready, state.profile, path, router]);

  const actions = useMemo<Actions>(
    () => ({
      reload,
      async saveProfile(p) {
        await DB.saveProfile(p);
        setState((s) => ({ ...s, profile: p }));
      },
      async saveStories(list) {
        await DB.saveStories(list);
        setState((s) => ({ ...s, stories: list }));
      },
      async saveFlags(f) {
        await DB.saveFlags(f);
        setState((s) => ({ ...s, flags: f }));
      },
      async saveSettings(st) {
        await DB.saveSettings(st);
        setState((s) => ({ ...s, settings: st }));
      },
      async saveAttempt(a) {
        const before = await DB.getAttempt(a.id);
        await DB.saveAttempt(a);
        const ratings = a.ratings ?? {};
        const values = Object.values(ratings).filter((v): v is number => typeof v === "number");
        // Only schedule once per attempt, so editing a review doesn't double-count.
        const firstRating = !before?.ratings || Object.keys(before.ratings).length === 0;
        if (values.length && firstRating) {
          const now = a.createdAt;
          const current = (await DB.getCards())[a.scenarioId] ?? newCard(a.scenarioId, now);
          const quality = values.reduce((x, y) => x + y, 0) / values.length;
          await DB.saveCard(review(current, quality, now));
          const stats = updateAspects(await DB.getAspectStats(), ratings as Partial<Record<Aspect, number>>);
          await DB.saveAspectStats(stats);
        }
        await reload();
      },
    }),
    [reload],
  );

  const value = useMemo(() => ({ ...state, ...actions }), [state, actions]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be inside AppProvider");
  return v;
}
