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
| 3 · Extras | MMI stations (1, 3 or a full 8-station circuit) with timed follow-ups and changeovers, progress charts (sessions per week, each skill’s trend with a table view), 83 original scenarios | Done |
| 4 · Depth & AI | Self-rating levels explained per skill, 24 annotated strong example answers, an interview question bank (25 “about you” questions with guidance, private notes and timed out-loud practice), Know the profession (8 sourced NZ explainers with a checked date), optional AI feedback on typed answers, and on video answers via OpenAI speech-to-text | Done |
| 5 · Just for her | Pip’s path (a phased plan from today to the test date, one task a day: Find your feet → Build up → Test conditions with Saturday mocks → Final week, then MMI prep; reminds about Acuity’s official practice test), My stories (real experiences, shown on matching interview questions), 12 stickers in Pip’s sticker book, a test-day checklist for Casper and MMI day | Done |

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
4. No environment variables are needed. To offer AI feedback with a shared key, see below.
5. Click **Deploy**. You’ll get a URL like `paws-and-think.vercel.app`.
6. Optional: in Project → Settings → Domains, add a custom domain.

Every push to the production branch redeploys automatically; other branches get preview URLs.

### AI feedback (optional)

AI feedback is **off by default** and clearly labelled as practice feedback, not a Casper score. It works on typed answers only. There are two ways to give it an API key:

- **Own key on the phone (simplest):** in the app, Settings → AI feedback → turn it on → paste a key. The key stays on that phone and is never put in backup files. It’s sent with each feedback request to this app’s server, which passes it to Anthropic and doesn’t store it.
- **Shared key on Vercel:** Project → Settings → Environment Variables → add `ANTHROPIC_API_KEY` → redeploy. Everyone using the site can then get feedback without their own key, limited to 5 a minute and 30 a day per person, and 500 a day overall (best effort: the limits live in server memory, so treat them as a speed bump, not a guarantee).

Getting a key: sign in at <https://console.anthropic.com> (an Anthropic developer account, separate from a Claude.ai subscription), add some credit, and create a key under API keys. There’s no free tier, so **set a monthly spend limit** in the Console under Limits. That limit is the real protection against surprise bills.

Models (choose in Settings): Claude Opus 5.5 (default, roughly 5–10 US cents per answer), Claude Haiku 5.5 (well under a cent, less nuanced), or **OpenAI**. Opus requests have server-side refusal fallbacks enabled: if the model declines a request, the API retries it on a fallback model in the same call.

**OpenAI option:** uses OpenAI’s Responses API with the same prompt and the same strict JSON format, with `store: false` so OpenAI doesn’t keep the response. It needs an OpenAI key, kept separately from the Anthropic key: paste one in Settings after choosing OpenAI, or set `OPENAI_API_KEY` on Vercel as a shared key (same limits as above). The model is `gpt-5.4-mini` unless you set `OPENAI_MODEL` on Vercel to another model ID; check OpenAI’s pricing page for current prices before choosing. Get a key at <https://platform.openai.com> and set a monthly budget there too.

What is sent: the scenario, its questions, the things-to-consider list, the skill rubrics and the typed answers. Nothing else (no name, test date, videos or history).

**Feedback on video answers:** needs an OpenAI key (her own in Settings, or `OPENAI_API_KEY` on Vercel), whichever model gives the feedback. On the phone, the app pulls the sound out of each answer and turns it into a small 16 kHz mono WAV (about 1.9 MB a minute; videos never leave the phone). `/api/transcribe` sends that audio to OpenAI speech-to-text (`gpt-4o-mini-transcribe`, or `OPENAI_TRANSCRIBE_MODEL`). Nothing is stored on the server. The transcripts are saved with the attempt, shown under the feedback as “What you said”, and sent to `/api/feedback` with `spoken: true`, which tells the model to ignore filler words and transcription slips.

**Recording with the phone’s camera app:** next to “Turn on camera” there’s “Use the phone’s camera app (best on iPhone)”. For each answer she taps Record your answer; the phone’s own camera opens (`<input type="file" accept="video/*" capture="user">`), and the clip comes back into the app when she taps Use Video, which moves on to the next question. A clip that comes back after the timer moved on is still saved to the right question. This avoids in-page recording, which gave empty videos on her iPhone.

### Install on a phone

- **iPhone (Safari):** open the site → Share → **Add to Home Screen**. Opens full screen with its own icon. Installing matters on iPhone: home-screen apps keep their data, while Safari can clear website data after a period of non-use.
- **Android (Chrome):** open the site → menu → **Install app** (or accept the install prompt).

No Apple Developer membership or App Store needed. If you later want an App Store app, the same code can be wrapped with Capacitor.

## Testing: what was and wasn’t tested

Tested here (automated):

- **Timers:** unit tests against official values (30 s reflection, 3:30 typed, 10 s countdown + 60 s per video answer, 8 min MMI), drift-free phase changes, catch-up after the phone sleeps, pause/resume, skip rules. End-to-end tests drive a full typed session with a fake clock and check the clock reads 0:30 → 3:30 → 0:01 → locked, then auto-saves.
- **Flows:** onboarding, today’s session, review, streak, redo and compare, dark mode persistence, backup export, sources page, Back-navigation never double-saving.
- **Video:** record → replay → delete with Chromium’s fake camera; the no-camera “answer out loud” path; delete all videos in Settings; the phone-camera-app path (clips set on the file input, finishing without clips); a clip turned into WAV on the device, transcribed (API mocked) and given feedback. The transcription route was also run against a stand-in OpenAI server: shared key, own key, rejected key, bad file.
- **Full mock:** 4 video + 7 typed in order, 10-minute and 5-minute optional breaks (skip and run-out), summary.
- **Drive & hike:** names, roles swapping each round, feedback ratings saved only for the person preparing.
- **MMI:** reading time choice, 8-minute station, follow-ups appearing over time and on demand, 3-station circuit with changeovers, review.
- **Progress charts:** weekly sessions, skill trend values and the table view.
- **AI feedback:** off by default; key saved on device and kept out of backups; request contents; feedback shown, labelled and kept after saving the review; server error messages shown. The API is mocked in browser tests. The real route was checked for missing key, bad input, too-short answers and a rejected key (a real call to Anthropic returned “not authorised”, handled cleanly). Prompt building, output validation and rate limiting are unit tested.
- **Interview bank and Know the profession:** notes saving, timed practice, follow-ups, practised marks; every explainer has https sources and a checked date; every model answer belongs to a real scenario.
- **Your videos:** every recording listed newest first, played on tap, saved to the phone (share sheet or download) or deleted; linked from Settings and Progress.
- **Phone robustness:** the screen is kept awake on every timed screen and in Drive & hike, and released afterwards; video recording always finishes, even if the phone never reports that it stopped; iPhone Safari users who haven’t installed the app get a dismissible Home Screen reminder; backup export uses the phone’s share sheet where available.
- **Sweep:** every screen loaded in light and dark mode at 375 px wide, checking for console errors, content wider than the screen, unlabelled controls and small tap targets.
- **Content:** 80+ scenarios, every setting and skill well covered, te ao Māori and rural situations included, every acted scene has dialogue.
- **Offline:** after one visit, the app reloads and navigates with the network switched off (pages, fonts and scripts precached by the service worker).
- **Screen sizes:** Pixel 7 and iPhone 15 viewports.
- **Contrast:** all colour pairs checked against WCAG AA in light and dark.

Not tested yet (please check on real devices):

- **Real iPhone Safari and real Android Chrome.** The “iPhone” test run uses Chromium at iPhone size, not WebKit (WebKit isn’t available in this build environment).
- **Camera recording on real phones:** tested with a simulated camera only. iPhone Safari records MP4 and Android Chrome records WebM; both need a real-device check (permission prompt, front camera, playback after reopening the app).
- **Read-aloud voices:** uses the phone’s built-in voices (prefers NZ, then Australian, then British English). Voice quality and offline availability differ by phone; not testable here.
- **Offline on real phones:** the service worker is tested in Chromium. On iPhone, install to the Home Screen and open the app once with signal before relying on it offline.
- **Phone sleeping mid-timer:** the app asks the phone to keep the screen on (Screen Wake Lock: iPhone with iOS 16.4+, and in an installed app from iOS 18.4). On older phones, or in Low Power Mode, the screen can still lock, and recording stops if it does. Timers catch up when the screen wakes (unit tested).
- **Backup export on iPhone:** uses the share sheet (Save to Files). Not tried on a real iPhone.
- **The phone’s camera app on a real iPhone:** whether the clip comes back each time, and whether iPhone Safari can pull the sound out of its videos (if it can’t, only clips under 4 MB can be transcribed).
- **A real AI feedback response:** no API key was available here, so the quality of the feedback and the real response time (Opus can take 20–40 seconds) still need checking with a real key.
- **Screen readers:** semantic roles and labels are in place but haven’t been tried with VoiceOver/TalkBack.

## Updates and the offline cache

The app saves itself for offline use. After a new version is deployed, the first open shows the previous version while the new one downloads, and the next open uses it. To get an update straight away, open the app, close it fully, then open it again.

## Not covered

- **STAT.** Massey’s general pathway also uses STAT (a reasoning test run by ACER) in Stage One alongside Casper. The app links to ACER’s official material from Learn but has no STAT practice.

## Project layout

```
src/config/casper.ts        official facts, timings, sources, conflicts
src/content/                scenarios, lessons, model answers, interview bank, profession explainers
src/app/api/feedback/       AI feedback route (the only server code)
src/lib/                    timer engine, spaced repetition, streaks, IndexedDB storage, app store
src/app/                    screens (App Router)
src/components/             UI kit, icons, Pip the mascot
e2e/                        Playwright tests
docs/review/                review material (sample scenarios, design screenshots)
```
