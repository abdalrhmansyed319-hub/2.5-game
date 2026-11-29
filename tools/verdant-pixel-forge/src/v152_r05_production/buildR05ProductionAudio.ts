import * as fs from 'fs';
import * as path from 'path';

/**
 * VERDANT SIGNAL V15.2 — Production R05 Basalt Steppe Audio Generator
 * Writes 11 deterministic 16-bit mono PCM WAV files directly into production
 * game/audio/ambient/ and game/audio/sfx/ (ZERO machinery/drill hum!).
 */

const SR = 22050;

function writeWavMono16(outPath: string, samples: Float32Array): void {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const n = samples.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  fs.writeFileSync(outPath, buf);
}

function makeNoise(seed: number, len: number): Float32Array {
  const out = new Float32Array(len);
  let s = seed >>> 0;
  for (let i = 0; i < len; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    out[i] = (s / 0xffffffff) * 2 - 1;
  }
  return out;
}

function makeSeamlessLoop(raw: Float32Array): Float32Array {
  const fade = Math.min(2048, Math.floor(raw.length / 8));
  const out = new Float32Array(raw.length);
  out.set(raw);
  for (let i = 0; i < fade; i++) {
    const t = i / fade;
    out[i] = raw[i] * t + raw[raw.length - fade + i] * (1 - t);
  }
  return out;
}

export function buildAllR05ProductionAudio(gameRoot: string): string[] {
  const ambientDir = path.join(gameRoot, 'audio', 'ambient');
  const sfxDir = path.join(gameRoot, 'audio', 'sfx');
  const written: string[] = [];

  // 1. Katabatic dry steppe wind loop (5.0 s)
  {
    const len = SR * 5;
    const n = makeNoise(15201, len);
    const out = new Float32Array(len);
    let lp = 0;
    let bp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const gust = 0.58 + 0.34 * Math.sin(t * Math.PI * 0.8) + 0.14 * Math.sin(t * Math.PI * 2.0 + 1.1);
      lp += 0.045 * (n[i] - lp);
      bp += 0.11 * (lp - bp);
      const whistle = Math.sin(t * Math.PI * 2 * (348 + 26 * Math.sin(t * Math.PI * 0.8))) * 0.045 * gust;
      out[i] = (lp * 0.32 + (lp - bp) * 0.25) * gust + whistle;
    }
    const p = path.join(ambientDir, 'r05_katabatic_wind_loop.wav');
    writeWavMono16(p, makeSeamlessLoop(out));
    written.push(p);
  }

  // 2. Wind-Flute Ravine & L08 Whispering Monoliths acoustic organ loop (4.0 s)
  {
    const len = SR * 4;
    const n = makeNoise(15202, len);
    const out = new Float32Array(len);
    const freqs = [110.0, 164.81, 220.0, 329.63, 440.0];
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      lp += 0.05 * (n[i] - lp);
      let chord = 0;
      for (let k = 0; k < freqs.length; k++) {
        const swell = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 0.25 * (k + 1) + k * 1.1);
        chord += Math.sin(t * Math.PI * 2 * freqs[k]) * (0.10 / (k + 1)) * swell;
      }
      out[i] = chord + lp * 0.14;
    }
    const p = path.join(ambientDir, 'r05_wind_flute_cliff_loop.wav');
    writeWavMono16(p, makeSeamlessLoop(out));
    written.push(p);
  }

  // 3. The Resonance Scar — pure natural crystalline basalt fissure hum (3.5 s, ZERO machinery!)
  {
    const len = Math.floor(SR * 3.5);
    const n = makeNoise(15203, len);
    const out = new Float32Array(len);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      lp += 0.03 * (n[i] - lp);
      const shimmer = 0.55 + 0.45 * Math.sin(t * Math.PI * 2 * (1 / 3.5));
      const earthChord =
        Math.sin(t * Math.PI * 2 * 98.0) * 0.16 +
        Math.sin(t * Math.PI * 2 * 146.83) * 0.12 +
        Math.sin(t * Math.PI * 2 * 293.66) * 0.075 * shimmer +
        Math.sin(t * Math.PI * 2 * 587.33) * 0.035 * shimmer;
      out[i] = earthChord + lp * 0.08;
    }
    const p = path.join(ambientDir, 'r05_resonance_scar_hum.wav');
    writeWavMono16(p, makeSeamlessLoop(out));
    written.push(p);
  }

  // 4. Dry basalt stone footstep (0.14 s)
  {
    const len = Math.floor(SR * 0.14);
    const n = makeNoise(15204, len);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const env = Math.exp(-t * 38.0);
      const thud = Math.sin(t * Math.PI * 2 * (190 - t * 650)) * 0.45;
      out[i] = (n[i] * 0.42 + thud) * env;
    }
    const p = path.join(sfxDir, 'r05_step_basalt.wav');
    writeWavMono16(p, out);
    written.push(p);
  }

  // 5. Dry Wind-Grain steppe grass footstep (0.16 s)
  {
    const len = Math.floor(SR * 0.16);
    const n = makeNoise(15205, len);
    const out = new Float32Array(len);
    let prev = 0;
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const env = Math.sin(Math.min(1, t / 0.03) * Math.PI * 0.5) * Math.exp(-t * 20.0);
      const hp = n[i] - prev * 0.72;
      prev = n[i];
      out[i] = hp * env * 0.55;
    }
    const p = path.join(sfxDir, 'r05_step_steppe_grass.wav');
    writeWavMono16(p, out);
    written.push(p);
  }

  // 6. Predator ALERT guttural clicking-bark (0.34 s)
  {
    const len = Math.floor(SR * 0.34);
    const n = makeNoise(15206, len);
    const out = new Float32Array(len);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      lp += 0.16 * (n[i] - lp);
      const env = Math.sin(Math.min(1, t / 0.04) * Math.PI * 0.5) * Math.exp(-t * 8.5);
      const growl = Math.sin(t * Math.PI * 2 * (165 - t * 140) + Math.sin(t * Math.PI * 2 * 38) * 1.4);
      const click = Math.sin(t * Math.PI * 2 * 640) * Math.exp(-t * 45) * 0.35;
      out[i] = Math.tanh((growl * 0.65 + lp * 0.55 + click) * env * 1.45) * 0.78;
    }
    const p = path.join(sfxDir, 'r05_predator_alert.wav');
    writeWavMono16(p, out);
    written.push(p);
  }

  // 7. Predator ROAR — menacing alien sub-harmonic split-jaw warning roar (1.15 s)
  {
    const len = Math.floor(SR * 1.15);
    const n = makeNoise(15207, len);
    const out = new Float32Array(len);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      lp += 0.12 * (n[i] - lp);
      const env = Math.sin(Math.min(1, t / 0.12) * Math.PI * 0.5) * Math.exp(-Math.max(0, t - 0.35) * 2.9);
      const f0 = 96 - t * 34 + 9 * Math.sin(t * Math.PI * 2 * 18);
      const fm = Math.sin(t * Math.PI * 2 * f0 + Math.sin(t * Math.PI * 2 * (f0 * 1.49)) * 2.1);
      const sub = Math.sin(t * Math.PI * 2 * (f0 * 0.5)) * 0.55;
      const rasp = lp * 0.72 * (0.6 + 0.4 * Math.sin(t * Math.PI * 2 * 29));
      out[i] = Math.tanh((fm * 0.7 + sub + rasp) * env * 1.65) * 0.85;
    }
    const p = path.join(sfxDir, 'r05_predator_roar.wav');
    writeWavMono16(p, out);
    written.push(p);
  }

  // 8. Predator ATTACK STRIKE — violent claw slash & jaw snap (0.32 s)
  {
    const len = Math.floor(SR * 0.32);
    const n = makeNoise(15208, len);
    const out = new Float32Array(len);
    let prev = 0;
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const hp = n[i] - prev * 0.65;
      prev = n[i];
      const whoosh = hp * Math.sin(Math.min(1, t / 0.05) * Math.PI * 0.5) * Math.exp(-t * 11.5);
      const snap = Math.sin(t * Math.PI * 2 * (280 - t * 620)) * Math.exp(-t * 26.0) * 0.75;
      out[i] = Math.tanh((whoosh * 1.2 + snap) * 1.35) * 0.82;
    }
    const p = path.join(sfxDir, 'r05_predator_attack.wav');
    writeWavMono16(p, out);
    written.push(p);
  }

  // 9. Predator HIT STAGGER — carapace impact clack & recoil hiss (0.38 s)
  {
    const len = Math.floor(SR * 0.38);
    const n = makeNoise(15209, len);
    const out = new Float32Array(len);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      lp += 0.22 * (n[i] - lp);
      const clack = Math.sin(t * Math.PI * 2 * (420 - t * 880)) * Math.exp(-t * 32.0) * 0.75;
      const hiss = lp * Math.exp(-t * 6.5) * 0.62;
      const groan = Math.sin(t * Math.PI * 2 * (145 + t * 90)) * Math.exp(-t * 7.0) * 0.35;
      out[i] = Math.tanh((clack + hiss + groan) * 1.25) * 0.8;
    }
    const p = path.join(sfxDir, 'r05_predator_stagger.wav');
    writeWavMono16(p, out);
    written.push(p);
  }

  // 10. Basalt Pebble Lure Throw [R] — double-bounce stone click (0.28 s)
  {
    const len = Math.floor(SR * 0.28);
    const n = makeNoise(15210, len);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const b1 = Math.exp(-t * 58) * (Math.sin(t * Math.PI * 2 * 1420) * 0.55 + n[i] * 0.35);
      const t2 = Math.max(0, t - 0.11);
      const b2 = t > 0.11 ? Math.exp(-t2 * 70) * (Math.sin(t2 * Math.PI * 2 * 1760) * 0.42 + n[i] * 0.25) : 0;
      out[i] = (b1 + b2) * 0.85;
    }
    const p = path.join(sfxDir, 'r05_pebble_lure.wav');
    writeWavMono16(p, out);
    written.push(p);
  }

  // 11. Mara Field Transceiver Sonic Deterrent Burst [F] — crisp harmonic xenobiology repulsor (0.42 s)
  {
    const len = Math.floor(SR * 0.42);
    const out = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / SR;
      const env = Math.sin(Math.min(1, t / 0.025) * Math.PI * 0.5) * Math.exp(-t * 7.2);
      const sweep = 780 - t * 940 + 55 * Math.sin(t * Math.PI * 2 * 44);
      const s1 = Math.sin(t * Math.PI * 2 * Math.max(140, sweep));
      const s2 = Math.sin(t * Math.PI * 2 * Math.max(280, sweep * 1.5)) * 0.45;
      out[i] = Math.tanh((s1 + s2) * env * 1.35) * 0.78;
    }
    const p = path.join(sfxDir, 'r05_sonic_deterrent.wav');
    writeWavMono16(p, out);
    written.push(p);
  }

  return written;
}
