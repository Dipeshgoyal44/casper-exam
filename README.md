# Paws and Think

A calm, friendly practice app for the **Casper** test and **MMI**, built for a future vet applying to Massey University’s BVSc (Aotearoa New Zealand).

- Mobile-first, installable web app (PWA). No login, no cloud: everything is stored on the device (IndexedDB).
- Official timings live in one file: [`src/config/casper.ts`](src/config/casper.ts), with sources, a “last checked” date and the places where sources disagree.
- All scenarios are original and labelled as made up. None are copied from real tests or paid prep material.

> Independent study helper. Not made by or connected to Acuity Insights or Massey University. Self-ratings are not Casper scores.

## Status

| Stage | What | State |
| --- | --- | --- |
| 1 · Core practice | Onboarding, Home (countdown, today’s 10 min, streak, weakest skill), Learn (9 lessons, weak vs strong), typed practice with official timing, review (self-rating, one thing to improve, redo + compare), spaced repetition, basic progress, settings, backup export/import, sources page | Done |
| 2 · Video & drive | Video recording (record, replay, delete, on-device), full mock with optional breaks, drive & hike mode (offline, big buttons, read-aloud, two players, roles swap), offline service worker, delete-all-videos with storage readout | Done |
| 3 · Extras | MMI stations (1, 3 or a full 8-station circuit) with timed follow-ups and changeovers, progress charts (sessions per week, each skill’s trend with a table view), 83 original scenarios | Done (AI feedback not added: waiting on your OK) |

Content: 83 original scenarios across vet, study, work, friends & whānau and community settings (all in `docs/review/scenarios.md` for review), 9 lessons. Regenerate the review file with `npm run scenarios:md`.

## Run it

Requires Node 20+ (22 recommended).

```bash
npm install
npm run dev          # http://localhost:3000
```

Checks:

```bash
npm run lint
npm run typecheck    # generates Next route types, then tsc
npm test             # unit tests (timer, spaced repetition, streaks, storage, backup)
npm run build        # also writes public/sw.js (the offline service worker)
npx playwright test --trace off   # end-to-end, needs a build first
```

## Changing official timings

Edit [`src/config/casper.ts`](src/config/casper.ts) and bump `LAST_CHECKED`. Every screen and timer reads from there. If a source changes, add or update an entry in `CONFLICTS` so the app shows it.

## Deploy to Vercel

1. Push this repo to GitHub (already done if you’re reading this there).
2. Go to <https://vercel.com/new>, sign in with GitHub and **Import** the `casper-exam` repository.
3. Framework preset: **Next.js** (auto-detected). Leave build command (`next build`) and output settings as default.
4. No environment variables are needed for v1.
5. Click **Deploy**. You’ll get a URL like `paws-and-think.vercel.app`.
6. Optional: in Project → Settings → Domains, add a custom domain.

Every push to the production branch redeploys automatically; other branches get preview URLs.

### Install on a phone

- **iPhone (Safari):** open the site → Share → **Add to Home Screen**. Opens full screen with its own icon. Installing matters on iPhone: home-screen apps keep their data, while Safari can clear website data after a period of non-use.
- **Android (Chrome):** open the site → menu → **Install app** (or accept the install prompt).

No Apple Developer membership or App Store needed. If you later want an App Store app, the same code can be wrapped with Capacitor.

## Testing: what was and wasn’t tested

Tested here (automated):

- **Timers:** unit tests against official values (30 s reflection, 3:30 typed, 10 s countdown + 60 s per video answer, 8 min MMI), drift-free phase changes, catch-up after the phone sleeps, pause/resume, skip rules. End-to-end tests drive a full typed session with a fake clock and check the clock reads 0:30 → 3:30 → 0:01 → locked, then auto-saves.
- **Flows:** onboarding, today’s session, review, streak, redo and compare, dark mode persistence, backup export, sources page, Back-navigation never double-saving.
- **Video:** record → replay → delete with Chromium’s fake camera; the no-camera “answer out loud” path; delete all videos in Settings.
- **Full mock:** 4 video + 7 typed in order, 10-minute and 5-minute optional breaks (skip and run-out), summary.
- **Drive & hike:** names, roles swapping each round, feedback ratings saved only for the person preparing.
- **MMI:** reading time choice, 8-minute station, follow-ups appearing over time and on demand, 3-station circuit with changeovers, review.
- **Progress charts:** weekly sessions, skill trend values and the table view.
- **Content:** 80+ scenarios, every setting and skill well covered, te ao Māori and rural situations included, every acted scene has dialogue.
- **Offline:** after one visit, the app reloads and navigates with the network switched off (pages, fonts and scripts precached by the service worker).
- **Screen sizes:** Pixel 7 and iPhone 15 viewports.
- **Contrast:** all colour pairs checked against WCAG AA in light and dark.

Not tested yet (please check on real devices):

- **Real iPhone Safari and real Android Chrome.** The “iPhone” test run uses Chromium at iPhone size, not WebKit (WebKit isn’t available in this build environment).
- **Camera recording on real phones:** tested with a simulated camera only. iPhone Safari records MP4 and Android Chrome records WebM; both need a real-device check (permission prompt, front camera, playback after reopening the app).
- **Read-aloud voices:** uses the phone’s built-in voices (prefers NZ, then Australian, then British English). Voice quality and offline availability differ by phone; not testable here.
- **Offline on real phones:** the service worker is tested in Chromium. On iPhone, install to the Home Screen and open the app once with signal before relying on it offline.
- **Phone sleeping mid-timer:** timers catch up from the clock when the screen wakes (unit tested), but recording stops if the phone locks.
- **Screen readers:** semantic roles and labels are in place but haven’t been tried with VoiceOver/TalkBack.

## Project layout

```
src/config/casper.ts        official facts, timings, sources, conflicts
src/content/                scenarios, lessons, types
src/lib/                    timer engine, spaced repetition, streaks, IndexedDB storage, app store
src/app/                    screens (App Router)
src/components/             UI kit, icons, Pip the mascot
e2e/                        Playwright tests
docs/review/                review material (sample scenarios, design screenshots)
```
