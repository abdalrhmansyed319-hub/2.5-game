/**
 * VERDANT SIGNAL V15.0 — R05 BASALT STEPPE
 * Deterministic 16-bit Mono 22050 Hz PCM WAV Environmental Audio Generator
 *
 * Synthesizes 6 bespoke R05 highland steppe audio assets inside the isolated study:
 *   1. r05_katabatic_wind_loop.wav   (5.0s seamless loop — broad highland crosswind & grass rustle)
 *   2. r05_wind_flute_cliff_loop.wav (4.0s seamless loop — haunting fifth-interval basalt organ-pipe acoustics)
 *   3. r05_horn_beast_call.wav       (1.8s — deep noble resonant chest-horn fifth chord for Keystone fa_11)
 *   4. r05_step_basalt.wav           (0.12s — crisp dry volcanic basalt stone footstep)
 *   5. r05_step_steppe_grass.wav     (0.12s — dry silver-ochre Wind-Grain grass brush footstep)
 *   6. r05_piezo_drill_hum.wav       (3.0s seamless loop — faint weathered SRV-01 piezo coil drone)
 */
import * as fs from 'node:fs';
import * as path from 'node:path';

const SAMPLE_RATE = 22050;

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function writeMonoWav16(filePath: string, samples: Float32Array): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0, 'ascii');
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8, 'ascii');
  buf.write('fmt ', 12, 'ascii');
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36, 'ascii');
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
}

/** Seamless crossfade loop wrapper so loop boundaries have zero click */
function makeSeamlessLoop(raw: Float32Array, xfadeSamples: number): Float32Array {
  const n = raw.length - xfadeSamples;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    if (i < xfadeSamples) {
      const a = i / xfadeSamples;
      out[i] = raw[i] * a + raw[n + i] * (1 - a);
    } else {
      out[i] = raw[i];
    }
  }
  return out;
}

/** 1. Broad highland katabatic crosswind + dry Wind-Grain grass sweep (5.0 s seamless loop) */
function synthKatabaticWindLoop(): Float32Array {
  const dur = 5.0;
  const xfade = Math.floor(SAMPLE_RATE * 0.4);
  const total = Math.floor(SAMPLE_RATE * dur) + xfade;
  const raw = new Float32Array(total);
  const rand = seededRand(15001);

  let lpLow = 0;
  let lpMid = 0;
  let lpHigh = 0;
  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const white = rand() * 2 - 1;
    // Slow katabatic swell envelopes (2-cycle harmonic so it wraps cleanly)
    const gust = 0.58 + 0.28 * Math.sin(2 * Math.PI * (t / dur)) + 0.14 * Math.sin(2 * Math.PI * (2 * t / dur) + 1.1);
    lpLow = lpLow * 0.965 + white * 0.035;
    lpMid = lpMid * 0.86 + white * 0.14;
    lpHigh = lpHigh * 0.55 + white * 0.45;
    const grassRustle = (lpHigh - lpMid) * (0.18 + 0.14 * gust);
    const windBody = lpLow * 1.65 * gust + (lpMid - lpLow) * 0.45 * gust;
    // Subtle deep sub-whistle around 220 Hz on gust peaks
    const whistle = Math.sin(2 * Math.PI * (208 + 18 * gust) * t) * Math.max(0, gust - 0.62) * 0.045;
    raw[i] = (windBody + grassRustle + whistle) * 0.48;
  }
  return makeSeamlessLoop(raw, xfade);
}

/** 2. Haunting basalt organ-pipe wind-flute harmonics (4.0 s seamless loop, D3 + A3 + E4 open fifths) */
function synthWindFluteCliffLoop(): Float32Array {
  const dur = 4.0;
  const xfade = Math.floor(SAMPLE_RATE * 0.35);
  const total = Math.floor(SAMPLE_RATE * dur) + xfade;
  const raw = new Float32Array(total);
  const rand = seededRand(15002);

  // Integer cycle counts over dur=4.0s for crystal-clean seamless looping!
  const f1 = 147.0; // ~D3 basalt pipe fundamental
  const f2 = 220.5; // ~A3 pure fifth
  const f3 = 330.75; // ~E4 airy ninth overtone
  let airLp = 0;
  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const breath = 0.65 + 0.35 * Math.sin(2 * Math.PI * (t / dur) + 0.5);
    const shimmer = 0.55 + 0.45 * Math.sin(2 * Math.PI * (2 * t / dur) + 1.8);
    const pipe1 = Math.sin(2 * Math.PI * f1 * t) * 0.36 * breath;
    const pipe2 = Math.sin(2 * Math.PI * f2 * t) * 0.24 * (0.6 + 0.4 * shimmer);
    const pipe3 = Math.sin(2 * Math.PI * f3 * t) * 0.11 * shimmer;
    airLp = airLp * 0.88 + (rand() * 2 - 1) * 0.12;
    raw[i] = (pipe1 + pipe2 + pipe3 + airLp * 0.22 * breath) * 0.52;
  }
  return makeSeamlessLoop(raw, xfade);
}

/** 3. Noble deep brassy infrasonic-overtone call of the Keystone Resonant Horn-Beast (1.8 s) */
function synthHornBeastCall(): Float32Array {
  const dur = 1.8;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  const rand = seededRand(15003);

  let breathLp = 0;
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const env =
      Math.min(1, t / 0.18) *
      (t > 1.15 ? Math.max(0, 1 - (t - 1.15) / 0.65) : 1.0);
    // Warm resonant pitch glide: rises gently from 92 Hz -> 110 Hz (A2), settling cleanly on 98 Hz (G2)
    const freq = 92 + 18 * Math.sin(Math.min(1, t / 1.1) * Math.PI) + 2.2 * Math.sin(2 * Math.PI * 3.8 * t);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const hornFund = Math.sin(phase) * 0.46;
    const horn2 = Math.sin(phase * 2.0) * 0.28;
    const horn3 = Math.sin(phase * 3.0) * 0.16; // rich hollow basalt-flute third harmonic!
    const horn5 = Math.sin(phase * 4.99) * 0.06;
    breathLp = breathLp * 0.90 + (rand() * 2 - 1) * 0.10;
    out[i] = (hornFund + horn2 + horn3 + horn5 + breathLp * 0.15) * env * 0.68;
  }
  return out;
}

/** 4. Crisp dry volcanic basalt slab footstep (0.12 s) */
function synthStepBasalt(): Float32Array {
  const dur = 0.12;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  const rand = seededRand(15004);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const atk = Math.min(1, t / 0.003);
    const tap = Math.sin(2 * Math.PI * 265 * t) * Math.exp(-t * 58) * 0.38;
    const slate = Math.sin(2 * Math.PI * 690 * t) * Math.exp(-t * 68) * 0.22;
    const grit = (rand() * 2 - 1) * Math.exp(-t * 82) * 0.34;
    out[i] = atk * (tap + slate + grit) * 0.62;
  }
  return out;
}

/** 5. Crisp dry Wind-Grain highland grass step (0.12 s) */
function synthStepSteppeGrass(): Float32Array {
  const dur = 0.12;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  const rand = seededRand(15005);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.sin(Math.min(1, t / dur) * Math.PI);
    const w = rand() * 2 - 1;
    lp = lp * 0.68 + w * 0.32;
    const swish = (w - lp) * 0.55 + lp * 0.25;
    out[i] = swish * env * 0.52;
  }
  return out;
}

/** 6. Subtle weathered Surveyor-01 Piezo-Extraction Drill coil hum (3.0 s seamless loop) */
function synthPiezoDrillHum(): Float32Array {
  const dur = 3.0;
  const xfade = Math.floor(SAMPLE_RATE * 0.2);
  const total = Math.floor(SAMPLE_RATE * dur) + xfade;
  const raw = new Float32Array(total);
  const rand = seededRand(15006);
  for (let i = 0; i < total; i++) {
    const t = i / SAMPLE_RATE;
    const pulse = 0.72 + 0.28 * Math.sin(2 * Math.PI * (2 * t / dur));
    const mains = Math.sin(2 * Math.PI * 120 * t) * 0.22;
    const piezo = Math.sin(2 * Math.PI * 480 * t) * 0.10 * pulse;
    const quartz = Math.sin(2 * Math.PI * 840 * t) * 0.05 * pulse;
    const crackle = rand() > 0.996 ? (rand() * 2 - 1) * 0.18 : 0;
    raw[i] = (mains + piezo + quartz + crackle) * 0.45;
  }
  return makeSeamlessLoop(raw, xfade);
}

export interface R05AudioManifestEntry {
  file: string;
  durationSec: number;
  sampleRateHz: number;
  channels: number;
  bitDepth: number;
  seamlessLoop: boolean;
  role: string;
}

export function generateAllR05Audio(audioDir: string): R05AudioManifestEntry[] {
  const items: Array<{ name: string; samples: Float32Array; loop: boolean; role: string }> = [
    { name: 'r05_katabatic_wind_loop.wav', samples: synthKatabaticWindLoop(), loop: true, role: 'Primary R05 highland katabatic crosswind & Wind-Grain grass ambience' },
    { name: 'r05_wind_flute_cliff_loop.wav', samples: synthWindFluteCliffLoop(), loop: true, role: 'Spatial basalt organ-pipe fifth harmonics at L08 Monoliths & Wind-Flute Ravine' },
    { name: 'r05_horn_beast_call.wav', samples: synthHornBeastCall(), loop: false, role: 'Keystone Resonant Horn-Beast Matriarch acoustic reply to Mara Field Lens' },
    { name: 'r05_step_basalt.wav', samples: synthStepBasalt(), loop: false, role: 'Dry fractured flood-basalt terrace & stone bridge footstep' },
    { name: 'r05_step_steppe_grass.wav', samples: synthStepSteppeGrass(), loop: false, role: 'Dry silver-ochre Wind-Grain steppe prairie footstep' },
    { name: 'r05_piezo_drill_hum.wav', samples: synthPiezoDrillHum(), loop: true, role: 'Spatial weathered piezo-coil hum at abandoned Surveyor-01 Drill Pylon' },
  ];

  const manifest: R05AudioManifestEntry[] = [];
  for (const it of items) {
    const outPath = path.join(audioDir, it.name);
    writeMonoWav16(outPath, it.samples);
    manifest.push({
      file: `audio/${it.name}`,
      durationSec: Number((it.samples.length / SAMPLE_RATE).toFixed(2)),
      sampleRateHz: SAMPLE_RATE,
      channels: 1,
      bitDepth: 16,
      seamlessLoop: it.loop,
      role: it.role,
    });
  }
  return manifest;
}
