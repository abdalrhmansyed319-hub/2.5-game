import * as fs from 'fs';
import * as path from 'path';

/**
 * VERDANT SIGNAL V16.1 — Organic Spatial Audio Synthesis for S02 Meadows & Lower S04 Gorge
 * Generates seamless 16-bit 22050 Hz mono PCM WAV files routed into existing AudioDirector buses:
 *   - game/audio/ambient/glf_meadow_breeze_loop.wav   (warm sunlit wind-chime meadow rustle)
 *   - game/audio/ambient/glf_river_cascade_loop.wav   (lush roaring waterfall + bubbling rapids)
 *   - game/audio/sfx/glf_amphitheater_chime.wav       (polyphonic 5-tree Resonance Amphitheater fifths!)
 *   - game/audio/sfx/glf_step_river_stone.wav         (crisp wet mossy stone footstep)
 */

const SAMPLE_RATE = 22050;

function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

function writeMonoWav(filePath: string, samples: Float32Array): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const dataLen = samples.length * 2;
  const buf = Buffer.alloc(44 + dataLen);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataLen, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(1, 22); // Mono
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataLen, 40);

  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
}

/** Seamless crossfaded loop utility so loops never click at wrap boundaries. */
function makeSeamlessLoop(raw: Float32Array, fadeSamples: number): Float32Array {
  const n = raw.length - fadeSamples;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    if (i < fadeSamples) {
      const t = i / fadeSamples;
      const a = Math.sin(t * Math.PI * 0.5);
      const b = Math.cos(t * Math.PI * 0.5);
      out[i] = raw[i] * a + raw[n + i] * b;
    } else {
      out[i] = raw[i];
    }
  }
  return out;
}

function synthMeadowBreezeLoop(): Float32Array {
  const durSec = 6.0;
  const fade = Math.round(SAMPLE_RATE * 0.6);
  const total = Math.round(SAMPLE_RATE * durSec) + fade;
  const raw = new Float32Array(total);
  const rng = makeRng(16101);

  let lp1 = 0;
  let lp2 = 0;
  let bp = 0;
  // Gentle harmonic reed-chime shimmer freqs (D major pentatonic airy drone)
  const reedFreqs = [293.66, 440.0, 587.33, 659.25];

  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const white = rng() * 2 - 1;
    // Soft tall-grass breeze filter
    lp1 += (white - lp1) * 0.085;
    lp2 += (lp1 - lp2) * 0.032;
    bp = lp1 - lp2;

    const swell = 0.58 + 0.34 * Math.sin(t * Math.PI * 2 * (1 / 6.0)) + 0.14 * Math.sin(t * 2.1);
    let reed = 0;
    for (let k = 0; k < reedFreqs.length; k++) {
      const env = 0.5 + 0.5 * Math.sin(t * (0.45 + k * 0.21) + k * 1.4);
      reed += Math.sin(2 * Math.PI * reedFreqs[k] * t) * env * (0.018 / (k + 1));
    }
    raw[i] = (bp * 0.38 * swell + lp2 * 0.16 + reed * swell) * 0.85;
  }
  return makeSeamlessLoop(raw, fade);
}

function synthRiverCascadeLoop(): Float32Array {
  const durSec = 5.0;
  const fade = Math.round(SAMPLE_RATE * 0.55);
  const total = Math.round(SAMPLE_RATE * durSec) + fade;
  const raw = new Float32Array(total);
  const rng = makeRng(16102);

  let low = 0;
  let mid = 0;
  let hi = 0;
  let bubblePhase = 0;
  let bubbleFreq = 520;
  let bubbleAmp = 0;

  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const n = rng() * 2 - 1;
    // Deep waterfall rumble + rushing spray broadband texture
    low += (n - low) * 0.024;
    mid += (n - mid) * 0.14;
    hi = n - mid;

    // Occasional bubbly rapids resonance droplets
    if (rng() < 0.0014) {
      bubbleFreq = 460 + rng() * 780;
      bubbleAmp = 0.08 + rng() * 0.07;
      bubblePhase = 0;
    }
    bubbleAmp *= 0.994;
    bubblePhase += (2 * Math.PI * bubbleFreq) / SAMPLE_RATE;
    const bubble = Math.sin(bubblePhase) * bubbleAmp;

    const surge = 0.84 + 0.16 * Math.sin(t * 1.9) + 0.08 * Math.sin(t * 4.3);
    raw[i] = (low * 0.56 + (mid - low) * 0.34 + hi * 0.09 + bubble) * surge * 0.78;
  }
  return makeSeamlessLoop(raw, fade);
}

function synthAmphitheaterChime(): Float32Array {
  const durSec = 2.8;
  const total = Math.round(SAMPLE_RATE * durSec);
  const out = new Float32Array(total);
  // Layered hollow Singing Reedwood fifths answering in staggered spatial bloom!
  const notes = [
    { start: 0.0, freq: 293.66, amp: 0.28 },   // D4
    { start: 0.11, freq: 440.0, amp: 0.24 },   // A4 (perfect fifth!)
    { start: 0.24, freq: 587.33, amp: 0.20 },  // D5
    { start: 0.39, freq: 659.25, amp: 0.16 },  // E5
    { start: 0.54, freq: 880.0, amp: 0.12 },   // A5 shimmer
  ];

  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    let sum = 0;
    for (const note of notes) {
      const lt = t - note.start;
      if (lt < 0) continue;
      const attack = Math.min(1, lt / 0.045);
      const decay = Math.exp(-lt * 1.55);
      const vib = 1 + 0.003 * Math.sin(lt * 22);
      const body =
        Math.sin(2 * Math.PI * note.freq * vib * lt) +
        0.32 * Math.sin(2 * Math.PI * note.freq * 2.0 * lt) * Math.exp(-lt * 2.4) +
        0.12 * Math.sin(2 * Math.PI * note.freq * 3.0 * lt) * Math.exp(-lt * 3.5);
      sum += body * attack * decay * note.amp;
    }
    out[i] = Math.tanh(sum * 0.95) * 0.85;
  }
  return out;
}

function synthRiverStoneStep(): Float32Array {
  const durSec = 0.24;
  const total = Math.round(SAMPLE_RATE * durSec);
  const out = new Float32Array(total);
  const rng = makeRng(16104);
  let lp = 0;
  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const n = rng() * 2 - 1;
    lp += (n - lp) * 0.22;
    const click = Math.sin(2 * Math.PI * (240 + 420 * Math.exp(-t * 48)) * t) * Math.exp(-t * 34);
    const splash = (n - lp) * Math.exp(-t * 16) * 0.42;
    out[i] = (click * 0.46 + lp * Math.exp(-t * 24) * 0.40 + splash) * 0.82;
  }
  return out;
}

export function buildAllV161Audio(gameRoot: string): string[] {
  const files: Array<{ rel: string; data: Float32Array }> = [
    { rel: 'audio/ambient/glf_meadow_breeze_loop.wav', data: synthMeadowBreezeLoop() },
    { rel: 'audio/ambient/glf_river_cascade_loop.wav', data: synthRiverCascadeLoop() },
    { rel: 'audio/sfx/glf_amphitheater_chime.wav', data: synthAmphitheaterChime() },
    { rel: 'audio/sfx/glf_step_river_stone.wav', data: synthRiverStoneStep() },
  ];
  const written: string[] = [];
  for (const f of files) {
    const full = path.join(gameRoot, f.rel);
    writeMonoWav(full, f.data);
    written.push(f.rel);
  }
  return written;
}
