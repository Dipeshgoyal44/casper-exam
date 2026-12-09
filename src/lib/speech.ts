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

/** Speak text. Resolves when finished (or immediately if speech isn't available). */
export function speak(text: string, rate = 0.95): Promise<void> {
  if (!speechSupported() || !text.trim()) return Promise.resolve();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    const v = voice();
    if (v) {
      u.voice = v;
      u.lang = v.lang;
    } else {
      u.lang = "en-NZ";
    }
    u.rate = rate;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
  });
}

export function stopSpeaking() {
  if (speechSupported()) window.speechSynthesis.cancel();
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
