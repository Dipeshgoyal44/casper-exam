"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AiSettingsSection } from "@/components/ai-settings";
import { Icon } from "@/components/icons";
import { Button, ButtonLink, Card, Eyebrow, Page, Spinner, cx } from "@/components/ui";
import { LAST_CHECKED } from "@/config/casper";
import { deleteAllRecordings, exportBackup, importBackup, parseBackup, videoUsage, type Settings } from "@/lib/db";
import { formatBytes } from "@/lib/recorder";
import { useApp } from "@/lib/store";

export default function SettingsPage() {
  const app = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  if (!app.ready || !app.profile) return <Spinner />;
  const { profile, settings } = app;

  const setSetting = <K extends keyof Settings>(k: K, v: Settings[K]) => app.saveSettings({ ...settings, [k]: v });

  const doExport = async () => {
    const data = await exportBackup();
    const name = `paws-and-think-backup-${new Date().toISOString().slice(0, 10)}.json`;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const file = new File([blob], name, { type: "application/json" });
    // On phones, the share sheet is the reliable way to save a file
    // (downloads often do nothing in an app added to the iPhone Home Screen).
    if (navigator.canShare?.({ files: [file] }) && matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ files: [file], title: "Paws and Think backup" });
        setMsg({ ok: true, text: "Backup ready. Save it to Files or send it to yourself. Videos aren’t included." });
      } catch (e) {
        if ((e as DOMException)?.name !== "AbortError") setMsg({ ok: false, text: "Couldn’t share the backup. Try again." });
      }
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMsg({ ok: true, text: "Backup downloaded. Videos stay on this device and aren’t included." });
  };

  const doImport = async (f: File) => {
    try {
      const b = parseBackup(await f.text());
      if (!confirm("Replace your practice history on this device with this backup?")) return;
      await importBackup(b);
      await app.reload();
      setMsg({ ok: true, text: `Restored ${b.attempts.length} attempts.` });
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "Couldn’t read that file." });
    }
  };

  return (
    <Page className="pt-[max(1.5rem,env(safe-area-inset-top))]">
      <h1 className="pt-4 text-4xl font-semibold">Settings</h1>

      <section id="profile" className="mt-6">
        <Eyebrow>You</Eyebrow>
        <Card className="mt-2 divide-y divide-line">
          <Row label="Name">
            <input
              defaultValue={profile.name}
              onBlur={(e) => e.target.value.trim() && app.saveProfile({ ...profile, name: e.target.value.trim() })}
              className="w-40 min-h-11 text-right bg-transparent outline-none focus:text-primary"
              aria-label="Name"
              maxLength={40}
            />
          </Row>
          <Row label="Casper date">
            <input
              type="date"
              value={profile.testDate ?? ""}
              onChange={(e) => app.saveProfile({ ...profile, testDate: e.target.value || null })}
              className="min-h-11 bg-transparent text-right outline-none"
              aria-label="Casper test date"
            />
          </Row>
          <Row label="Days per week">
            <select
              value={profile.daysPerWeek}
              onChange={(e) => app.saveProfile({ ...profile, daysPerWeek: Number(e.target.value) })}
              className="min-h-11 min-w-14 bg-transparent text-right outline-none"
              aria-label="Days per week"
            >
              {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </Row>
        </Card>
      </section>

      <Reminder />

      <section className="mt-8">
        <Eyebrow>Look</Eyebrow>
        <div className="mt-2 grid grid-cols-3 rounded-full bg-surface-2 p-1" role="radiogroup" aria-label="Theme">
          {(["system", "light", "dark"] as const).map((t) => (
            <button
              key={t}
              role="radio"
              aria-checked={settings.theme === t}
              onClick={() => setSetting("theme", t)}
              className={cx(
                "h-11 rounded-full font-semibold capitalize inline-flex items-center justify-center gap-1.5",
                settings.theme === t ? "bg-surface shadow-soft" : "text-ink-soft",
              )}
            >
              {t !== "system" && <Icon name={t === "light" ? "sun" : "moon"} size={18} />}
              {t === "system" ? "Auto" : t}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <Eyebrow>Practice</Eyebrow>
        <Card className="mt-2 divide-y divide-line">
          <Row label="Thinking time" hint="Official: 30 seconds (optional in the test)">
            <select
              value={settings.reflectionSeconds}
              onChange={(e) => setSetting("reflectionSeconds", Number(e.target.value))}
              className="min-h-11 min-w-14 bg-transparent text-right outline-none"
              aria-label="Thinking time"
            >
              {[0, 10, 20, 30].map((s) => (
                <option key={s} value={s}>
                  {s}s
                </option>
              ))}
            </select>
          </Row>
        </Card>
      </section>

      <AiSettingsSection />

      <section className="mt-8">
        <Eyebrow>Your data</Eyebrow>
        <Card className="mt-2 p-5">
          <p className="text-ink-soft">
            Everything stays on this device. No account, no cloud. Export a backup now and then, especially before switching phones.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button variant="secondary" icon="download" onClick={doExport}>
              Export
            </Button>
            <Button variant="secondary" icon="upload" onClick={() => fileRef.current?.click()}>
              Import
            </Button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) doImport(f);
              e.target.value = "";
            }}
          />
          {msg && (
            <p role="status" className={cx("mt-3 text-sm", msg.ok ? "text-primary" : "text-danger")}>
              {msg.text}
            </p>
          )}
        </Card>
      </section>

      <VideoStorage />

      <section className="mt-8">
        <Link href="/about">
          <Card className="p-5 flex items-center gap-3 hover:border-ink-faint transition-colors">
            <Icon name="info" className="text-primary" />
            <span className="flex-1">
              <span className="block font-semibold">Sources and test facts</span>
              <span className="block text-sm text-ink-soft">Last checked {LAST_CHECKED}</span>
            </span>
            <Icon name="arrowRight" className="text-ink-faint" />
          </Card>
        </Link>
      </section>
    </Page>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 min-h-14 py-2">
      <span>
        <span className="block">{label}</span>
        {hint && <span className="block text-sm text-ink-soft">{hint}</span>}
      </span>
      {children}
    </div>
  );
}

function VideoStorage() {
  const [usage, setUsage] = useState<{ count: number; bytes: number } | null>(null);
  const [quota, setQuota] = useState<number | null>(null);

  useEffect(() => {
    let live = true;
    videoUsage().then((u) => live && setUsage(u));
    navigator.storage
      ?.estimate?.()
      .then((e) => live && e.quota && setQuota(e.quota))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const clear = async () => {
    if (!confirm("Delete every practice video on this device? Your ratings and notes stay. This can’t be undone.")) return;
    await deleteAllRecordings();
    setUsage({ count: 0, bytes: 0 });
  };

  return (
    <section className="mt-8">
      <Eyebrow>Videos</Eyebrow>
      <Card className="mt-2 p-5">
        <p data-testid="video-usage" className="font-semibold">
          {usage === null
            ? "Checking…"
            : usage.count === 0
              ? "No videos saved"
              : `${usage.count} ${usage.count === 1 ? "video" : "videos"} · ${formatBytes(usage.bytes)}`}
        </p>
        <p className="mt-1 text-ink-soft">
          Videos stay inside this app on this phone (not in your Photos) and aren’t in backups. Open one to save a copy to your phone.
          {quota ? ` About ${formatBytes(quota)} of space is available to the app.` : ""}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <ButtonLink href="/videos" variant="secondary" icon="play">
            See your videos
          </ButtonLink>
          <ButtonLink href="/camera-check" variant="secondary">
            Camera check
          </ButtonLink>
          <Button variant="danger" disabled={!usage?.count} onClick={clear}>
            Delete all videos
          </Button>
        </div>
      </Card>
    </section>
  );
}

/** Adds a repeating daily reminder to her phone’s calendar (no notifications or account needed). */
function Reminder() {
  const [time, setTime] = useState("19:00");
  return (
    <section className="mt-8">
      <Eyebrow>Daily reminder</Eyebrow>
      <Card className="mt-2 p-5">
        <p className="text-ink-soft leading-snug">Pip can nudge you each day through your phone’s calendar, with an alert.</p>
        <div className="mt-3 flex flex-col gap-3">
          <label className="flex items-center justify-between gap-2 font-semibold">
            Remind me at
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value || "19:00")}
              className="min-h-11 rounded-xl border border-line bg-surface px-3 font-normal"
              aria-label="Reminder time"
            />
          </label>
          <a
            href={`/api/reminder?time=${encodeURIComponent(time)}`}
            className="inline-flex items-center justify-center gap-2 min-h-12 rounded-full bg-primary text-primary-ink font-semibold px-4"
            data-testid="add-reminder"
          >
            <Icon name="calendar" size={18} />
            Add to calendar
          </a>
        </div>
      </Card>
    </section>
  );
}
