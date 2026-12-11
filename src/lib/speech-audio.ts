/**
 * Pulls the sound out of a video answer on the phone and makes a small
 * speech-quality WAV (16 kHz, mono, 16-bit), so only audio is sent for
 * transcription and it fits the server's upload limit (about 1.9 MB a minute).
 */

export const SPEECH_RATE = 16_000;

/** Encodes mono samples (-1..1) as a 16-bit PCM WAV. */
export function encodeWav(samples: Float32Array, sampleRate = SPEECH_RATE): Blob {
  const buf = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(buf);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, 36 + samples.length * 2, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true); // fmt chunk size
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * 2, true); // byte rate
  v.setUint16(32, 2, true); // block align
  v.setUint16(34, 16, true); // bits per sample
  str(36, "data");
  v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([buf], { type: "audio/wav" });
}

/** Longest answer we transcribe, in seconds (answers are 60 seconds; the camera app can run over). */
export const MAX_SPEECH_SECONDS = 120;

/** Video (or audio) → speech WAV. Throws if the phone can't decode the recording. */
export async function speechWav(media: Blob): Promise<Blob> {
  type AC = typeof AudioContext;
  const Ctx: AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: AC }).webkitAudioContext;
  const bytes = await media.arrayBuffer();
  const ctx = new Ctx();
  let decoded: AudioBuffer;
  try {
    decoded = await new Promise<AudioBuffer>((resolve, reject) => {
      // Callbacks as well as the promise, for older Safari.
      ctx.decodeAudioData(bytes, resolve, reject)?.catch?.(reject);
    });
  } finally {
    void ctx.close?.().catch(() => {});
  }
  // OfflineAudioContext with one channel mixes stereo down to mono as it renders.
  return resampled(decoded);
}

async function resampled(decoded: AudioBuffer): Promise<Blob> {
  const seconds = Math.min(decoded.duration, MAX_SPEECH_SECONDS);
  const frames = Math.max(1, Math.ceil(seconds * SPEECH_RATE));
  const off = new OfflineAudioContext(1, frames, SPEECH_RATE);
  const src = off.createBufferSource();
  src.buffer = decoded;
  src.connect(off.destination);
  src.start();
  const out = await off.startRendering();
  return encodeWav(out.getChannelData(0));
}
