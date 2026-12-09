import { describe, expect, it } from "vitest";
import { assumedTestDate, buildPlan } from "./plan";

const at = (s: string) => new Date(`${s}T10:00:00`).getTime();
const base = { startedAt: at("2026-12-09"), storyCount: 0, officialDone: false };

describe("plan", () => {
  it("assumes mid-March when no date is booked", () => {
    expect(assumedTestDate(at("2026-12-09"))).toBe("2027-03-15");
    expect(assumedTestDate(at("2027-03-10"))).toBe("2027-03-15");
    expect(assumedTestDate(at("2027-04-01"))).toBe("2028-03-15");
  });

  it("moves through the phases towards the test", () => {
    const p = (d: string) => buildPlan({ ...base, now: at(d), testDate: "2027-03-12" });
    expect(p("2026-12-09").phase).toBe("feet");
    expect(p("2026-12-09").week).toBe(1);
    expect(p("2027-01-15").phase).toBe("build");
    expect(p("2027-02-20").phase).toBe("test");
    expect(p("2027-03-08").phase).toBe("final");
    expect(p("2027-03-10").today.kind).toBe("checklist");
    expect(p("2027-03-11").today.kind).toBe("rest");
    expect(p("2027-03-12").today.kind).toBe("testday");
    expect(p("2027-03-20").phase).toBe("mmi");
  });

  it("schedules mocks on Saturdays in test conditions, and the official test a few weeks out", () => {
    const sat = buildPlan({ ...base, now: at("2027-02-20"), testDate: "2027-03-12" }); // a Saturday
    expect(sat.today.kind).toBe("mock");
    expect(sat.extra).toBe("official");
    expect(buildPlan({ ...base, officialDone: true, now: at("2027-02-20"), testDate: "2027-03-12" }).extra).toBeNull();
    expect(buildPlan({ ...base, now: at("2027-01-05"), testDate: "2027-03-12" }).extra).toBeNull();
  });

  it("asks for stories until there are enough, then practises with them", () => {
    const days = Array.from({ length: 30 }, (_, k) => at("2026-12-09") + k * 86_400_000);
    const kinds = (n: number) => days.map((now) => buildPlan({ ...base, storyCount: n, now, testDate: "2027-03-12" }).today.kind);
    expect(kinds(0)).toContain("story");
    expect(kinds(6)).not.toContain("story");
  });

  it("works for a test only a few days away", () => {
    const p = buildPlan({ ...base, startedAt: at("2027-03-05"), now: at("2027-03-05"), testDate: "2027-03-12" });
    expect(p.phase).toBe("final");
    expect(p.weeks).toBe(1);
  });
});
