/**
 * Paws and Think — official test facts and timings.
 *
 * EVERY timing in the app comes from this file. If Acuity or Massey change
 * anything, edit it here (and bump LAST_CHECKED). Nothing else needs to change.
 *
 * Sources were read directly on the date below. Where sources disagree we
 * record the conflict in `CONFLICTS` and show it in the app, rather than guess.
 */

export const LAST_CHECKED = "2026-12-09";

export type Source = {
  id: string;
  title: string;
  publisher: "Acuity Insights" | "Massey University";
  url: string;
  /** "Updated" date shown on the page itself, if it had one. */
  pageDate?: string;
  checked: string;
};

export const SOURCES: Source[] = [
  {
    id: "acuity-format",
    title: "What is the Casper test format and length?",
    publisher: "Acuity Insights",
    url: "https://intercom.help/acuityinsights/en/articles/4731665-what-is-the-casper-test-format-and-length",
    pageDate: "2026-03-11",
    checked: LAST_CHECKED,
  },
  {
    id: "acuity-casper",
    title: "Casper overview (aspects measured, sections)",
    publisher: "Acuity Insights",
    url: "https://acuityinsights.app/casper/",
    checked: LAST_CHECKED,
  },
  {
    id: "acuity-scoring",
    title: "How is the Casper test scored and evaluated?",
    publisher: "Acuity Insights",
    url: "https://intercom.help/acuityinsights/en/articles/4733606-how-is-the-casper-test-scored-and-evaluated",
    pageDate: "2026-03-10",
    checked: LAST_CHECKED,
  },
  {
    id: "acuity-testday",
    title: "What to know before, during and after your Casper test",
    publisher: "Acuity Insights",
    url: "https://intercom.help/acuityinsights/en/articles/8381195-what-to-know-before-during-and-after-casper-assessment",
    pageDate: "2026-03-18",
    checked: LAST_CHECKED,
  },
  {
    id: "massey-bvsc",
    title: "Bachelor of Veterinary Science (BVSc): entry and selection",
    publisher: "Massey University",
    url: "https://www.massey.ac.nz/study/all-qualifications-and-degrees/bachelor-of-veterinary-science-UBVTS/",
    checked: LAST_CHECKED,
  },
  {
    id: "massey-preselection",
    title: "BVSc Pre-selection",
    publisher: "Massey University",
    url: "https://www.massey.ac.nz/study/all-qualifications-and-degrees/bachelor-of-veterinary-science-pre-selection-UBVSP",
    checked: LAST_CHECKED,
  },
  {
    id: "massey-regs",
    title: "BVSc regulations (apply for 2027)",
    publisher: "Massey University",
    url: "https://www.massey.ac.nz/about/university-calendar-and-regulations/qualification-regulations/bachelor-of-veterinary-science/",
    checked: LAST_CHECKED,
  },
];

/** Casper format for the 2026–2027 admission cycle (source: acuity-format). */
export const CASPER = {
  cycle: "2026–2027",
  video: {
    scenarios: 4,
    questionsPerScenario: 2,
    /** Seconds to record each answer. Questions shown one at a time. */
    secondsPerQuestion: 60,
    /** Countdown before recording starts. */
    countdownSeconds: 10,
  },
  typed: {
    scenarios: 7,
    questionsPerScenario: 2,
    /** Seconds to answer BOTH questions together. */
    secondsPerScenario: 210,
  },
  /** Optional reflection period before answering, both sections. */
  reflectionSeconds: 30,
  breaks: {
    /** Optional break after the video section. */
    afterVideoSeconds: 600,
    /** Optional break after this many typed scenarios. */
    midTypedAfterScenario: 4,
    midTypedSeconds: 300,
  },
  totalMinutes: { min: 65, max: 85 },
  /** Order sections are presented in. */
  order: ["video", "typed"] as const,
} as const;

/** Massey MMI (source: massey-bvsc). */
export const MMI = {
  stations: 8,
  secondsPerStation: 480,
  /** Massey says "a short time" to read and prepare; exact time not published. */
  readingSecondsDefault: 120,
  readingSecondsIsOfficial: false,
  usualMonth: "May",
} as const;

export const MASSEY = {
  degree: "Bachelor of Veterinary Science (BVSc)",
  campus: "Manawatū (Palmerston North)",
  preselectionStarts: "late February",
  casperUsualMonth: "March",
  statUsualMonth: "March",
  mmiUsualMonth: "May",
  professionalPhaseStarts: "mid-July",
  minGpa: 5.0,
  workExperienceHours: 40,
  maxSelectionAttempts: 3,
  prerequisites: [
    { code: "123104", name: "Chemistry for Biological Systems" },
    { code: "124103", name: "Biophysical Principles" },
    { code: "162101", name: "Cell Biology" },
    { code: "199103", name: "Animals and the Environment" },
  ],
} as const;

export type Conflict = { id: string; summary: string; whatWeDo: string; sources: string[] };

export const CONFLICTS: Conflict[] = [
  {
    id: "length",
    summary:
      "Massey describes Casper as “a 2-hour online assessment”. Acuity says the test takes about 65–85 minutes.",
    whatWeDo:
      "We use Acuity’s timings. Massey’s 2 hours may include check-in and setup, so plan for 2 hours on the day.",
    sources: ["massey-bvsc", "acuity-format"],
  },
  {
    id: "aspects",
    summary:
      "Many prep sites list 10 aspects (including Equity and Professionalism). Acuity’s own page now lists 9, with Fairness.",
    whatWeDo: "We use Acuity’s current list of 9.",
    sources: ["acuity-casper"],
  },
  {
    id: "cycle",
    summary:
      "Acuity’s format is for the 2026–2027 cycle. A March 2027 Casper should fall in that cycle, but Acuity could change it.",
    whatWeDo:
      "Check the format in your Acuity account and the Dates and Fees page once you book. Change this file if it differs.",
    sources: ["acuity-format", "acuity-testday"],
  },
  {
    id: "device",
    summary:
      "The real test needs a computer with Chrome or Firefox. Phones, tablets and Safari aren’t allowed, and nor is speech-to-text.",
    whatWeDo:
      "Practise anywhere, but do your full mocks on a laptop in Chrome or Firefox, and type them yourself.",
    sources: ["acuity-testday", "acuity-format"],
  },
  {
    id: "mmi-reading",
    summary: "Massey says you get “a short time” to read each MMI station but doesn’t give an exact number.",
    whatWeDo: "MMI mode defaults to 2 minutes of reading. You can pick 1, 2 or 3 minutes before you start.",
    sources: ["massey-bvsc"],
  },
];

export function sourceById(id: string): Source | undefined {
  return SOURCES.find((s) => s.id === id);
}
