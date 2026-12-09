import { describe, expect, it } from "vitest";
import { CASPER, MMI } from "@/config/casper";
import { buildPhases, current, formatClock, pause, remaining, resume, skip, start, tick } from "./timer";

const T0 = 1_000_000;
const s = (n: number) => n * 1000;

describe("buildPhases uses official timings from config", () => {
  it("typed: 30s reflection then 3.5 min for both questions", () => {
    const p = buildPhases("typed");
    expect(p.map((x) => [x.kind, x.seconds])).toEqual([
      ["reflect", 30],
      ["answer", 210],
    ]);
    expect(p[1].seconds).toBe(CASPER.typed.secondsPerScenario);
  });

  it("video: reflection, then 10s countdown + 60s recording per question, one at a time", () => {
    const p = buildPhases("video");
    expect(p.map((x) => [x.kind, x.seconds, x.question])).toEqual([
      ["reflect", 30, undefined],
      ["countdown", 10, 0],
      ["record", 60, 0],
      ["countdown", 10, 1],
      ["record", 60, 1],
    ]);
  });

  it("mmi: reading time then an 8-minute station", () => {
    const p = buildPhases("mmi");
    expect(p[1].seconds).toBe(MMI.secondsPerStation);
    expect(p[1].seconds).toBe(480);
    expect(buildPhases("mmi", { mmiReadingSeconds: 60 })[0].seconds).toBe(60);
  });

  it("drive: think, then 60s spoken answer per question", () => {
    expect(buildPhases("drive").map((x) => [x.kind, x.seconds, x.question])).toEqual([
      ["reflect", 30, undefined],
      ["answer", 60, 0],
      ["answer", 60, 1],
    ]);
  });

  it("countdown before recording cannot be skipped", () => {
    expect(buildPhases("video").find((x) => x.kind === "countdown")!.skippable).toBe(false);
  });
});

describe("timer engine", () => {
  it("counts down from wall-clock time", () => {
    const t = start(buildPhases("typed"), T0);
    expect(remaining(t, T0)).toBe(30);
    expect(remaining(t, T0 + 500)).toBe(30);
    expect(remaining(t, T0 + s(29.5))).toBe(1);
  });

  it("advances phases exactly on time without drift", () => {
    let t = start(buildPhases("typed"), T0);
    t = tick(t, T0 + s(30));
    expect(current(t)!.kind).toBe("answer");
    expect(t.phaseStartedAt).toBe(T0 + s(30));
    expect(remaining(t, T0 + s(30))).toBe(210);
  });

  it("catches up after a long sleep (e.g. phone locked)", () => {
    let t = start(buildPhases("video"), T0);
    t = tick(t, T0 + s(30 + 10 + 60 + 5)); // into second countdown
    expect(current(t)!.kind).toBe("countdown");
    expect(current(t)!.question).toBe(1);
    expect(remaining(t, T0 + s(105))).toBe(5);
  });

  it("finishes when all phases have run out", () => {
    let t = start(buildPhases("typed"), T0);
    t = tick(t, T0 + s(240));
    expect(t.done).toBe(true);
    expect(remaining(t, T0 + s(999))).toBe(0);
  });

  it("skip jumps to the next phase now, and ends after the last", () => {
    let t = start(buildPhases("typed"), T0);
    t = skip(t, T0 + s(5));
    expect(current(t)!.kind).toBe("answer");
    expect(remaining(t, T0 + s(5))).toBe(210);
    t = skip(t, T0 + s(10));
    expect(t.done).toBe(true);
  });

  it("skip does nothing during the recording countdown", () => {
    let t = start(buildPhases("video"), T0);
    t = skip(t, T0); // skip reflection
    const before = t;
    t = skip(t, T0 + s(1));
    expect(t).toBe(before);
  });

  it("pause freezes time and resume carries on", () => {
    let t = start(buildPhases("typed"), T0);
    t = pause(t, T0 + s(10));
    expect(remaining(t, T0 + s(100))).toBe(20);
    expect(tick(t, T0 + s(100))).toBe(t);
    t = resume(t, T0 + s(100));
    expect(remaining(t, T0 + s(100))).toBe(20);
    t = tick(t, T0 + s(120));
    expect(current(t)!.kind).toBe("answer");
  });

  it("formats clock", () => {
    expect(formatClock(210)).toBe("3:30");
    expect(formatClock(9)).toBe("0:09");
  });
});
