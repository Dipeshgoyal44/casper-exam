import { describe, expect, it } from "vitest";
import { formatBytes, pickMimeType } from "./recorder";

describe("pickMimeType", () => {
  it("prefers MP4 when supported (iPhone Safari, newer Chrome)", () => {
    expect(pickMimeType((t) => t.startsWith("video/mp4"))).toBe("video/mp4;codecs=avc1,mp4a");
  });
  it("falls back to plain MP4", () => {
    expect(pickMimeType((t) => t === "video/mp4")).toBe("video/mp4");
  });
  it("falls back to WebM (older Android Chrome)", () => {
    expect(pickMimeType((t) => t.startsWith("video/webm"))).toBe("video/webm;codecs=vp9,opus");
  });
  it("returns empty when nothing is supported, and survives browsers that throw", () => {
    expect(pickMimeType(() => false)).toBe("");
    expect(
      pickMimeType(() => {
        throw new Error("nope");
      }),
    ).toBe("");
  });
});

describe("formatBytes", () => {
  it("formats sizes", () => {
    expect(formatBytes(500)).toBe("1 KB");
    expect(formatBytes(7.5 * 1024 * 1024)).toBe("7.5 MB");
  });
});
