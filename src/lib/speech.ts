/**
 * Read-aloud using the phone's built-in voices (works offline on iPhone and
 * most Android phones). Prefers NZ, then Australian, then British English.
 */

const PREFERRED = ["en-NZ", "en-AU", "en-GB", "en-IE", "en-US", "en"];

export function speechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
}

export function pickVoice(voices: Pick<SpeechSynthesisVoice, "lang" | "localService" | "name">[]) {
  for (const lang of PREFERRED) {
    const matches = voices.filter((v) => v.lang.replace("_", "-").toLowerCase().startsWith(lang.toLowerCase()));
    if (matches.length) return matches.find((v) => v.localService) ?? matches[0];
  }
  return voices[0];
}

let cachedVoice: SpeechSynthesisVoice | undefined;

function voice(): SpeechSynthesisVoice | undefined {
  if (cachedVoice) return cachedVoice;
  const v = pickVoice(window.speechSynthesis.getVoices()) as SpeechSynthesisVoice | undefined;
  if (v) cachedVoice = v;
  return v;
}

if (typeof window !== "undefined" && speechSupported()) {
  window.speechSynthesis.addEventListener?.("voiceschanged", () => {
    cachedVoice = undefined;
  });
}

/** Splits text into sentence-sized chunks: Chrome cuts off long utterances after ~15 seconds. */
export function chunkForSpeech(text: string, max = 180): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) ?? [text];
  const out: string[] = [];
  let cur = "";
  for (const s of sentences) {
    if (cur && (cur + s).length > max) {
      out.push(cur.trim());
      cur = "";
    }
    cur += s;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

// Chrome can garbage-collect an utterance mid-speech and never fire onend; keep references.
const live = new Set<SpeechSynthesisUtterance>();
let generation = 0;

function utter(text: string, rate: number, gen: number): Promise<"ended" | "failed" | "cancelled"> {
  return new Promise((resolve) => {
    if (gen !== generation) return resolve("cancelled");
    const u = new SpeechSynthesisUtterance(text);
    const v = voice();
    if (v) {
      u.voice = v;
      u.lang = v.lang;
    }
    // No voice yet (Android loads them late): leave lang unset so the phone's default voice is used.
    // Asking for a language the phone doesn't have makes some phones stay silent.
    u.rate = rate;
    live.add(u);
    const done = (r: "ended" | "failed") => {
      live.delete(u);
      resolve(gen === generation ? r : "cancelled");
    };
    u.onend = () => done("ended");
    u.onerror = (e) => done(e.error === "interrupted" || e.error === "canceled" ? "ended" : "failed");
    const synth = window.speechSynthesis;
    synth.resume(); // Chrome sometimes gets stuck paused
    synth.speak(u);
  });
}

/** Speak text. Resolves when finished (or straight away if speech isn't available). */
export async function speak(text: string, rate = 0.95): Promise<void> {
  if (!speechSupported() || !text.trim()) return;
  const synth = window.speechSynthesis;
  const gen = ++generation;
  if (synth.speaking || synth.pending) {
    synth.cancel();
    // Chrome ignores speak() straight after cancel().
    await new Promise((r) => setTimeout(r, 120));
  }
  for (const chunk of chunkForSpeech(text)) {
    const r = await utter(chunk, rate, gen);
    if (r !== "ended") return;
  }
}

/**
 * Says a short line and reports whether the phone actually started speaking.
 * (An iPhone on silent still "speaks", just muted, so the UI also explains that.)
 */
export function testVoice(): Promise<boolean> {
  if (!speechSupported()) return Promise.resolve(false);
  stopSpeaking();
  const gen = ++generation;
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance("Kia ora! This is how your questions will sound.");
    const v = voice();
    if (v) {
      u.voice = v;
      u.lang = v.lang;
    }
    live.add(u);
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      resolve(ok && gen === generation);
    };
    u.onstart = () => finish(true);
    u.onend = () => {
      live.delete(u);
      finish(true);
    };
    u.onerror = () => {
      live.delete(u);
      finish(false);
    };
    window.speechSynthesis.resume();
    window.speechSynthesis.speak(u);
    setTimeout(() => finish(false), 3000);
  });
}

export function stopSpeaking() {
  if (!speechSupported()) return;
  generation++;
  window.speechSynthesis.cancel();
}

/** Turns a scenario prompt into something natural to listen to. */
export function promptForSpeech(role: string | undefined, prompt: string): string {
  const lines = prompt.split("\n").map((l) => {
    const m = l.match(/^([A-Z]{2,}(?: [A-Z]{2,})*)(?: \(([^)]*)\))?:\s*(.+)$/);
    if (!m) return l;
    const who = m[1].charAt(0) + m[1].slice(1).toLowerCase();
    return `${who} says: ${m[3]}`;
  });
  return [role, ...lines].filter(Boolean).join(" ");
}
