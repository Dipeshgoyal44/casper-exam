import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { connection, type NextRequest } from "next/server";
import { getScenario } from "@/content/scenarios";
import {
  AI_MODELS,
  FEEDBACK_SCHEMA,
  MAX_ANSWER_CHARS,
  OPENAI_DEFAULT_MODEL,
  PROVIDER_LABEL,
  RateLimiter,
  buildSystemPrompt,
  buildUserPrompt,
  parseFeedback,
  parseModel,
  type AiModel,
} from "@/lib/ai-feedback";

export const maxDuration = 120;

/** Limits for the app's shared keys. People using their own key aren't limited here. */
const perPerson = new RateLimiter(5, 30);
const everyone = new RateLimiter(60, 500);

/** A failure with a message that's safe and useful to show in the app. */
class Fail extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

function fail(status: number, error: string, message: string) {
  return Response.json({ error, message }, { status });
}

const REFUSED = new Fail(
  422,
  "refused",
  "The AI couldn’t give feedback on this one. Try rewording your answer, or use the self-review.",
);
const CUT_SHORT = new Fail(
  502,
  "incomplete",
  "The feedback was cut short. Please try again.",
);

/** Lets the app know which shared keys are set up on the server. */
export async function GET() {
  await connection();
  return Response.json({
    serverKey: !!process.env.ANTHROPIC_API_KEY,
    openaiServerKey: !!process.env.OPENAI_API_KEY,
  });
}

export async function POST(req: NextRequest) {
  let body: { scenarioId?: unknown; answers?: unknown; model?: unknown; spoken?: unknown };
  try {
    body = await req.json();
  } catch {
    return fail(400, "bad_request", "That request wasn’t valid.");
  }
  const model = parseModel(body.model);
  const provider = AI_MODELS[model].provider;
  const userKey = req.headers.get("x-user-api-key")?.trim();
  const apiKey =
    userKey ||
    (provider === "openai"
      ? process.env.OPENAI_API_KEY
      : process.env.ANTHROPIC_API_KEY);
  if (!apiKey) {
    return fail(
      400,
      "no_key",
      `AI feedback isn’t set up for this model. Add your own ${PROVIDER_LABEL[provider]} API key in Settings.`,
    );
  }

  const scenario =
    typeof body.scenarioId === "string"
      ? getScenario(body.scenarioId)
      : undefined;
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
    return fail(
      400,
      "too_short",
      body.spoken === true
        ? "There wasn’t enough speech in the videos to give feedback on."
        : "Write a bit more first. There isn’t enough to give feedback on.",
    );
  }

  if (!userKey) {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const now = Date.now();
    const wait = everyone.check("all", now) || perPerson.check(ip, now);
    if (wait) {
      return fail(
        429,
        "rate_limited",
        `That’s a lot of feedback for now. Try again in ${wait > 120 ? `${Math.ceil(wait / 3600)} hours` : `${wait} seconds`}.`,
      );
    }
  }

  const system = buildSystemPrompt(body.spoken === true);
  const user = buildUserPrompt(scenario, answers as [string, string]);
  try {
    const text =
      provider === "openai"
        ? await askOpenAI(apiKey, system, user, !!userKey)
        : await askClaude(apiKey, model, system, user, !!userKey);
    const feedback = parseFeedback(text, scenario.aspects);
    return Response.json({
      feedback: { ...feedback, model, createdAt: Date.now() },
    });
  } catch (e) {
    if (e instanceof Fail) return fail(e.status, e.code, e.message);
    if (e instanceof Error) console.error("AI feedback failed:", e.message);
    return fail(
      502,
      "failed",
      "Something went wrong getting feedback. Try again shortly.",
    );
  }
}

/** Errors shared by both providers, in plain words. */
function keyProblem(
  status: number | undefined,
  ownKey: boolean,
  provider: string,
): Fail | null {
  if (status === 401)
    return new Fail(
      401,
      "bad_key",
      ownKey
        ? `Your ${provider} API key wasn’t accepted. Check it in Settings.`
        : `The app’s ${provider} API key wasn’t accepted.`,
    );
  if (status === 403)
    return new Fail(
      403,
      "no_access",
      "This API key can’t use that model. Try another model in Settings.",
    );
  if (status === 429)
    return new Fail(
      429,
      "rate_limited",
      "The AI service is busy or the key’s limit was reached. Try again in a minute.",
    );
  if (status === 400)
    return new Fail(
      400,
      "api_error",
      "The AI service couldn’t process this. If you use your own key, check it has credit.",
    );
  return null;
}

async function askClaude(
  apiKey: string,
  model: AiModel,
  system: string,
  user: string,
  ownKey: boolean,
): Promise<string> {
  const client = new Anthropic({ apiKey, maxRetries: 2 });
  const request = {
    max_tokens: 8000,
    system,
    messages: [{ role: "user" as const, content: user }],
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
            output_config: {
              effort: "medium",
              format: { type: "json_schema", schema: FEEDBACK_SCHEMA },
            },
          })
        : await client.messages.create({
            ...request,
            model: AI_MODELS.haiku.id,
            output_config: {
              format: { type: "json_schema", schema: FEEDBACK_SCHEMA },
            },
          });
    if (res.stop_reason === "refusal") throw REFUSED;
    if (res.stop_reason === "max_tokens") throw CUT_SHORT;
    return res.content
      .flatMap((b) => (b.type === "text" ? [b.text] : []))
      .join("");
  } catch (e) {
    if (e instanceof Anthropic.APIError) {
      if (e instanceof Anthropic.BadRequestError)
        console.error("AI feedback bad request:", e.message);
      throw (
        keyProblem(e.status, ownKey, "Anthropic") ??
        new Fail(
          502,
          "api_error",
          "The AI service had a problem. Try again shortly.",
        )
      );
    }
    throw e;
  }
}

async function askOpenAI(
  apiKey: string,
  system: string,
  user: string,
  ownKey: boolean,
): Promise<string> {
  const client = new OpenAI({ apiKey, maxRetries: 2 });
  try {
    const res = await client.responses.create({
      model: process.env.OPENAI_MODEL?.trim() || OPENAI_DEFAULT_MODEL,
      instructions: system,
      input: user,
      max_output_tokens: 8000,
      store: false,
      text: {
        format: {
          type: "json_schema",
          name: "feedback",
          strict: true,
          schema: FEEDBACK_SCHEMA as unknown as Record<string, unknown>,
        },
      },
    });
    const refused = res.output.some(
      (item) =>
        item.type === "message" &&
        item.content.some((c) => c.type === "refusal"),
    );
    if (refused || res.incomplete_details?.reason === "content_filter")
      throw REFUSED;
    if (res.status === "incomplete") throw CUT_SHORT;
    return res.output_text;
  } catch (e) {
    if (e instanceof OpenAI.APIError) {
      if (e instanceof OpenAI.BadRequestError)
        console.error("AI feedback bad request (OpenAI):", e.message);
      if (e instanceof OpenAI.NotFoundError)
        throw new Fail(
          502,
          "api_error",
          "The OpenAI model isn’t available to this key. Set OPENAI_MODEL on the server, or try a Claude model.",
        );
      throw (
        keyProblem(e.status, ownKey, "OpenAI") ??
        new Fail(
          502,
          "api_error",
          "The AI service had a problem. Try again shortly.",
        )
      );
    }
    throw e;
  }
}
