import OpenAI, { toFile } from "openai";
import type { NextRequest } from "next/server";
import { MAX_AUDIO_BYTES, RateLimiter, TRANSCRIBE_DEFAULT_MODEL } from "@/lib/ai-feedback";

export const maxDuration = 60;

/** Limits for the app's shared key. People using their own key aren't limited here. */
const perPerson = new RateLimiter(10, 60);
const everyone = new RateLimiter(120, 1000);

const TYPES = /^(audio|video)\/(wav|x-wav|mp4|m4a|x-m4a|mpeg|mp3|webm|ogg|quicktime)/;

function fail(status: number, error: string, message: string) {
  return Response.json({ error, message }, { status });
}

/**
 * Turns one spoken video answer into text with OpenAI, for AI feedback.
 * The app sends only the audio. Nothing is stored here.
 */
export async function POST(req: NextRequest) {
  const userKey = req.headers.get("x-user-api-key")?.trim();
  const apiKey = userKey || process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return fail(400, "no_key", "Feedback on video answers needs an OpenAI API key. Add one in Settings.");
  }

  let audio: File | null = null;
  try {
    const form = await req.formData();
    const f = form.get("audio");
    audio = f instanceof File ? f : null;
  } catch {}
  if (!audio || !audio.size || !TYPES.test(audio.type || "")) {
    return fail(400, "bad_request", "That recording couldn’t be read.");
  }
  if (audio.size > MAX_AUDIO_BYTES) {
    return fail(413, "too_big", "That recording is too long to transcribe.");
  }

  if (!userKey) {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const now = Date.now();
    const wait = everyone.check("all", now) || perPerson.check(ip, now);
    if (wait) {
      return fail(429, "rate_limited", `That’s a lot for now. Try again in ${wait > 120 ? `${Math.ceil(wait / 3600)} hours` : `${wait} seconds`}.`);
    }
  }

  const client = new OpenAI({ apiKey, maxRetries: 2 });
  try {
    const ext = audio.type.includes("wav") ? "wav" : audio.type.includes("webm") ? "webm" : audio.type.includes("ogg") ? "ogg" : "mp4";
    const res = await client.audio.transcriptions.create({
      file: await toFile(audio, `answer.${ext}`, { type: audio.type }),
      model: process.env.OPENAI_TRANSCRIBE_MODEL?.trim() || TRANSCRIBE_DEFAULT_MODEL,
      language: "en",
      response_format: "json",
    });
    return Response.json({ text: (res.text ?? "").trim() });
  } catch (e) {
    if (e instanceof OpenAI.APIError) {
      console.error("Transcription failed:", e.status, e.message);
      if (e.status === 401)
        return fail(401, "bad_key", userKey ? "Your OpenAI API key wasn’t accepted. Check it in Settings." : "The app’s OpenAI API key wasn’t accepted.");
      if (e.status === 429) return fail(429, "rate_limited", "OpenAI is busy or the key’s limit was reached. Try again in a minute.");
      if (e.status === 404 || e.status === 403)
        return fail(502, "api_error", "This OpenAI key can’t use the speech-to-text model.");
      if (e.status === 400) return fail(400, "api_error", "OpenAI couldn’t read that recording.");
      return fail(502, "api_error", "The speech-to-text service had a problem. Try again shortly.");
    }
    if (e instanceof Error) console.error("Transcription failed:", e.message);
    return fail(502, "failed", "Something went wrong turning the video into text. Try again shortly.");
  }
}
