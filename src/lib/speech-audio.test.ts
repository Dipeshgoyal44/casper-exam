import { describe, expect, it } from "vitest";
import { encodeWav, SPEECH_RATE } from "./speech-audio";

describe("encodeWav", () => {
  it("writes a 16 kHz mono 16-bit WAV header and clamps samples", async () => {
    const wav = encodeWav(new Float32Array([0, 1, -1, 2]));
    expect(wav.type).toBe("audio/wav");
    const v = new DataView(await wav.arrayBuffer());
    const text = (o: number) => String.fromCharCode(...[0, 1, 2, 3].map((i) => v.getUint8(o + i)));
    expect(text(0)).toBe("RIFF");
    expect(text(8)).toBe("WAVE");
    expect(v.getUint16(22, true)).toBe(1);
    expect(v.getUint32(24, true)).toBe(SPEECH_RATE);
    expect(v.getUint16(34, true)).toBe(16);
    expect(v.getUint32(40, true)).toBe(8);
    expect(wav.size).toBe(52);
    expect([0, 1, 2, 3].map((i) => v.getInt16(44 + i * 2, true))).toEqual([0, 32767, -32768, 32767]);
  });

  it("is under the upload limit for a full minute", () => {
    expect(encodeWav(new Float32Array(SPEECH_RATE * 60)).size).toBeLessThan(2_000_000);
  });
});
