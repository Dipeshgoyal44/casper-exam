import Anthropic from "@anthropic-ai/sdk";
import { connection, type NextRequest } from "next/server";
import { getScenario } from "@/content/scenarios";
import {
  AI_MODELS,
  FEEDBACK_SCHEMA,
  MAX_ANSWER_CHARS,
  RateLimiter,
  buildSystemPrompt,
  buildUserPrompt,
  parseFeedback,
  type AiModel,
} from "@/lib/ai-feedback";

export const maxDuration = 120;

/** Limits for the app's shared key. People using their own key aren't limited here. */
const perPerson = new RateLimiter(5, 30);
const everyone = new RateLimiter(60, 500);

function fail(status: number, error: string, message: string) {
  return Response.json({ error, message }, { status });
}

/** Lets the app know whether a shared key is set up on the server. */
export async function GET() {
  await connection();
  return Response.json({ serverKey: !!process.env.ANTHROPIC_API_KEY });
}

export async function POST(req: NextRequest) {
  const userKey = req.headers.get("x-user-api-key")?.trim();
  const apiKey = userKey || process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return fail(400, "no_key", "AI feedback isn’t set up. Add your own API key in Settings.");
  }

  let body: { scenarioId?: unknown; answers?: unknown; model?: unknown };
  try {
    body = await req.json();
  } catch {
    return fail(400, "bad_request", "That request wasn’t valid.");
  }
  const scenario = typeof body.scenarioId === "string" ? getScenario(body.scenarioId) : undefined;
  const answers = body.answers;
  if (
    !scenario ||
    !Array.isArray(answers) ||
    answers.length !== 2 ||
    !answers.every((a) => typeof a === "string" && a.length <= MAX_ANSWER_CHARS)
  ) {
    return fail(400, "bad_request", "That request wasn’t valid.");
  }
  if (!answers.some((a: string) => a.trim().length >= 20)) {
    return fail(400, "too_short", "Write a bit more first. There isn’t enough to give feedback on.");
  }
  const model: AiModel = body.model === "haiku" ? "haiku" : "opus";

  if (!userKey) {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const now = Date.now();
    const wait = everyone.check("all", now) || perPerson.check(ip, now);
    if (wait) {
      return fail(429, "rate_limited", `That’s a lot of feedback for now. Try again in ${wait > 120 ? `${Math.ceil(wait / 3600)} hours` : `${wait} seconds`}.`);
    }
  }

  const client = new Anthropic({ apiKey, maxRetries: 2 });
  const request = {
    max_tokens: 8000,
    system: buildSystemPrompt(),
    messages: [{ role: "user" as const, content: buildUserPrompt(scenario, answers as [string, string]) }],
  };

  try {
    const res =
      model === "opus"
        ? await client.beta.messages.create({
            ...request,
            model: AI_MODELS.opus.id,
            // If the request is declined, the API retries it on a fallback model.
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default",
            output_config: { effort: "medium", format: { type: "json_schema", schema: FEEDBACK_SCHEMA } },
          })
        : await client.messages.create({
            ...request,
            model: AI_MODELS.haiku.id,
            output_config: { format: { type: "json_schema", schema: FEEDBACK_SCHEMA } },
          });

    if (res.stop_reason === "refusal") {
      return fail(422, "refused", "The AI couldn’t give feedback on this one. Try rewording your answer, or use the self-review.");
    }
    if (res.stop_reason === "max_tokens") {
      return fail(502, "incomplete", "The feedback was cut short. Please try again.");
    }
    const text = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    const feedback = parseFeedback(text, scenario.aspects);
    return Response.json({ feedback: { ...feedback, model, createdAt: Date.now() } });
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) {
      return fail(401, "bad_key", userKey ? "Your API key wasn’t accepted. Check it in Settings." : "The app’s API key wasn’t accepted.");
    }
    if (e instanceof Anthropic.PermissionDeniedError) {
      return fail(403, "no_access", "This API key can’t use that model. Try the other model in Settings.");
    }
    if (e instanceof Anthropic.RateLimitError) {
      return fail(429, "rate_limited", "The AI service is busy or the key’s limit was reached. Try again in a minute.");
    }
    if (e instanceof Anthropic.BadRequestError) {
      console.error("AI feedback bad request:", e.message);
      return fail(400, "api_error", "The AI service couldn’t process this. If you use your own key, check it has credit.");
    }
    if (e instanceof Anthropic.APIError) {
      return fail(502, "api_error", "The AI service had a problem. Try again shortly.");
    }
    if (e instanceof SyntaxError || e instanceof Error) {
      console.error("AI feedback failed:", e.message);
    }
    return fail(502, "failed", "Something went wrong getting feedback. Try again shortly.");
  }
}
