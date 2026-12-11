"use client";

import { useState } from "react";
import { Icon } from "./icons";
import { Button, Card, Eyebrow, cx } from "./ui";
import {
  AI_MODELS,
  PROVIDER_LABEL,
  looksLikeKey,
  type AiModel,
} from "@/lib/ai-feedback";
import { useAi } from "@/lib/use-ai";

export function AiSettingsSection() {
  const { ai, serverKey, save } = useAi();
  const [keyInput, setKeyInput] = useState("");
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState("");
  if (!ai) return null;

  const provider = AI_MODELS[ai.model]?.provider ?? "anthropic";
  const providerName = PROVIDER_LABEL[provider];
  const keyField = provider === "openai" ? "openaiKey" : "apiKey";
  const ownKey = ai[keyField].trim();
  const looksValid = looksLikeKey(provider, keyInput);

  return (
    <section className="mt-8" id="ai">
      <Eyebrow>AI feedback</Eyebrow>
      <Card className="mt-2 p-5">
        <div className="flex items-start gap-4">
          <span className="flex-1">
            <span className="block font-semibold">
              Get AI feedback on your answers
            </span>
            <span className="block text-sm text-ink-soft">
              Optional and off by default. A button appears on the review
              screen. It’s practice feedback, not a Casper score. Video
              answers need an OpenAI key, to turn speech into text.
            </span>
          </span>
          <button
            role="switch"
            aria-checked={ai.enabled}
            aria-label="AI feedback"
            onClick={() => save({ ...ai, enabled: !ai.enabled })}
            className={cx(
              "relative mt-1 h-8 w-14 shrink-0 rounded-full transition-colors",
              ai.enabled ? "bg-primary" : "bg-surface-2 border border-line",
            )}
          >
            <span
              className={cx(
                "absolute top-1 left-1 size-6 rounded-full bg-surface shadow-soft transition-transform",
                ai.enabled && "translate-x-6",
              )}
            />
          </button>
        </div>

        {ai.enabled && (
          <div className="mt-5 space-y-5 anim-rise">
            <fieldset>
              <legend className="font-semibold">Model</legend>
              <div
                className="mt-2 space-y-2"
                role="radiogroup"
                aria-label="Model"
              >
                {(Object.keys(AI_MODELS) as AiModel[]).map((m) => (
                  <button
                    key={m}
                    role="radio"
                    aria-checked={ai.model === m}
                    onClick={() => {
                      save({ ...ai, model: m });
                      setKeyInput("");
                      setMsg("");
                    }}
                    className={cx(
                      "w-full text-left rounded-2xl border p-3 flex gap-3 items-start transition-colors",
                      ai.model === m
                        ? "border-primary bg-primary-tint"
                        : "border-line hover:border-ink-faint",
                    )}
                  >
                    <span
                      className={cx(
                        "mt-0.5 size-5 shrink-0 rounded-full border-2 grid place-items-center",
                        ai.model === m ? "border-primary" : "border-ink-faint",
                      )}
                    >
                      {ai.model === m && (
                        <span className="size-2.5 rounded-full bg-primary" />
                      )}
                    </span>
                    <span>
                      <span className="block font-semibold">
                        {AI_MODELS[m].label}
                        {m === "opus" && (
                          <span className="font-normal text-ink-soft">
                            {" "}
                            · recommended
                          </span>
                        )}
                      </span>
                      <span className="block text-sm text-ink-soft">
                        {AI_MODELS[m].note}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <p className="font-semibold">{providerName} API key</p>
              {serverKey && (
                <p
                  className="mt-1 text-sm text-ink-soft"
                  data-testid="server-key"
                >
                  This app has a shared key set up, so you don’t need your own.
                  Shared use is limited to 30 a day.
                </p>
              )}
              {ownKey ? (
                <div className="mt-2 flex items-center gap-3 rounded-2xl border border-line p-3">
                  <Icon name="check" className="text-primary shrink-0" />
                  <span className="flex-1 min-w-0">
                    <span className="block font-semibold">
                      Your key is saved
                    </span>
                    <span className="block text-sm text-ink-soft font-mono truncate">
                      {ownKey.slice(0, 10)}…{ownKey.slice(-4)}
                    </span>
                  </span>
                  <Button
                    variant="danger"
                    onClick={() => {
                      save({ ...ai, [keyField]: "" });
                      setMsg("Key removed from this phone.");
                    }}
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <form
                  className="mt-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!looksValid) return;
                    save({ ...ai, [keyField]: keyInput.trim() });
                    setKeyInput("");
                    setMsg("Key saved on this phone.");
                  }}
                >
                  <label htmlFor="api-key" className="text-sm text-ink-soft">
                    {serverKey
                      ? `Or use your own ${providerName} API key`
                      : `Your ${providerName} API key`}
                  </label>
                  <div className="mt-1 flex gap-2">
                    <input
                      id="api-key"
                      type={show ? "text" : "password"}
                      value={keyInput}
                      onChange={(e) => setKeyInput(e.target.value)}
                      placeholder={provider === "openai" ? "sk-…" : "sk-ant-…"}
                      autoComplete="off"
                      spellCheck={false}
                      className="flex-1 min-w-0 rounded-2xl border border-line bg-surface px-4 h-12 font-mono text-base focus:outline-none focus:border-primary"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setShow(!show)}
                      aria-label={show ? "Hide key" : "Show key"}
                    >
                      {show ? "Hide" : "Show"}
                    </Button>
                  </div>
                  {keyInput && !looksValid && (
                    <p className="mt-1 text-sm text-danger">
                      {provider === "openai"
                        ? "OpenAI keys start with sk- and are quite long. (An sk-ant- key is an Anthropic key: pick a Claude model for that.)"
                        : "Anthropic keys start with sk-ant- and are quite long."}
                    </p>
                  )}
                  <Button type="submit" className="mt-3" disabled={!looksValid}>
                    Save key
                  </Button>
                </form>
              )}
              {msg && (
                <p role="status" className="mt-2 text-sm text-primary">
                  {msg}
                </p>
              )}
              {!serverKey && !ownKey && serverKey !== null && (
                <p className="mt-2 text-sm text-ink-soft">
                  No shared key is set up, so add your own to use AI feedback.
                </p>
              )}
            </div>

            <details className="rounded-2xl bg-surface-2 p-4 text-sm">
              <summary className="font-semibold cursor-pointer">
                How to get a key, and privacy
              </summary>
              <ul className="mt-3 space-y-2 text-ink-soft list-disc pl-5">
                {provider === "openai" ? (
                  <li>
                    Create a key at platform.openai.com (an OpenAI developer
                    account, separate from a ChatGPT subscription).
                  </li>
                ) : (
                  <li>
                    Create a key at console.anthropic.com (an Anthropic
                    developer account, separate from a Claude chat
                    subscription).
                  </li>
                )}
                <li>
                  Your keys stay on this phone. They aren’t put in backup files.
                  Remove them any time.
                </li>
                <li>
                  When you ask for feedback, your typed answers and the scenario
                  are sent through this app’s server to {providerName}. Your key
                  goes with them for that request only and isn’t stored on the
                  server.
                </li>
                <li>
                  For a video answer, only the sound is sent: OpenAI turns it
                  into text, which is then used like a typed answer. The video
                  itself and anything else stay on this phone.
                </li>
                <li>Don’t put names or private details in answers you send.</li>
              </ul>
            </details>
          </div>
        )}
      </Card>
    </section>
  );
}
