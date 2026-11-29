import * as fs from 'fs';
import {
  type SpriteBitmap,
  blitAlpha,
  createBitmap,
  hexToRgb,
  loadPngRgba,
} from '../v150_r05_basalt_steppe/r05PaletteAndBaker';

/**
 * VERDANT SIGNAL V16.1 — Living Forest Chroma-Key & Crisp Pixel-Art Baker
 * =======================================================================
 * Strips #FF00FF magenta backgrounds + 2-pass magenta fringe cleanly while preserving
 * the exact original handcrafted Living Forest emerald/cinnamon/slate/turquoise colors
 * (no harsh R05 palette distortion!) and downsamples with crisp nearest/cluster sampling
 * to exact native 640x360 production dimensions!
 */

function isMagentaBg(r: number, g: number, b: number): boolean {
  return r > 175 && b > 165 && g < 115 && r - g > 70 && b - g > 65;
}

function isMagentaFringe(r: number, g: number, b: number): boolean {
  // Catch pink/magenta anti-aliased edge pixels without harming lavender/purple shelf fungi!
  return r > 145 && b > 135 && g < 120 && r - g > 48 && b - g > 42 && Math.abs(r - b) < 75;
}

export function bakeLivingForestHeroFromRaw(
  rawPath: string,
  targetW: number,
  targetH: number,
  options?: {
    allowInteriorHoles?: boolean;
    cropSubRect?: { xFrac: number; yFrac: number; wFrac: number; hFrac: number };
    softBottomMistFade?: boolean;
  },
): SpriteBitmap | null {
  if (!fs.existsSync(rawPath)) return null;
  let raw = loadPngRgba(rawPath);

  if (options?.cropSubRect) {
    const cx0 = Math.floor(raw.w * options.cropSubRect.xFrac);
    const cy0 = Math.floor(raw.h * options.cropSubRect.yFrac);
    const cw = Math.max(1, Math.floor(raw.w * options.cropSubRect.wFrac));
    const ch = Math.max(1, Math.floor(raw.h * options.cropSubRect.hFrac));
    const sub = createBitmap(cw, ch);
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const si = ((cy0 + y) * raw.w + (cx0 + x)) * 4;
        const di = (y * cw + x) * 4;
        sub.rgba[di] = raw.rgba[si];
        sub.rgba[di + 1] = raw.rgba[si + 1];
        sub.rgba[di + 2] = raw.rgba[si + 2];
        sub.rgba[di + 3] = raw.rgba[si + 3];
      }
    }
    raw = sub;
  }

  const rw = raw.w;
  const rh = raw.h;
  const bgMask = new Uint8Array(rw * rh);
  const q = new Int32Array(rw * rh);
  let qHead = 0;
  let qTail = 0;

  const push = (idx: number): void => {
    if (bgMask[idx] === 0) {
      bgMask[idx] = 1;
      q[qTail++] = idx;
    }
  };

  for (let x = 0; x < rw; x++) {
    const t = x * 4;
    if (isMagentaBg(raw.rgba[t], raw.rgba[t + 1], raw.rgba[t + 2])) push(x);
    const bIdx = (rh - 1) * rw + x;
    const b = bIdx * 4;
    if (isMagentaBg(raw.rgba[b], raw.rgba[b + 1], raw.rgba[b + 2])) push(bIdx);
  }
  for (let y = 0; y < rh; y++) {
    const lIdx = y * rw;
    const l = lIdx * 4;
    if (isMagentaBg(raw.rgba[l], raw.rgba[l + 1], raw.rgba[l + 2])) push(lIdx);
    const rIdx = y * rw + (rw - 1);
    const r = rIdx * 4;
    if (isMagentaBg(raw.rgba[r], raw.rgba[r + 1], raw.rgba[r + 2])) push(rIdx);
  }

  while (qHead < qTail) {
    const idx = q[qHead++];
    const x = idx % rw;
    const y = (idx - x) / rw;
    const nbs = [
      x > 0 ? idx - 1 : -1,
      x + 1 < rw ? idx + 1 : -1,
      y > 0 ? idx - rw : -1,
      y + 1 < rh ? idx + rw : -1,
    ];
    for (const ni of nbs) {
      if (ni < 0 || bgMask[ni] === 1) continue;
      const o = ni * 4;
      if (isMagentaBg(raw.rgba[o], raw.rgba[o + 1], raw.rgba[o + 2])) push(ni);
    }
  }

  if (options?.allowInteriorHoles !== false) {
    for (let i = 0; i < rw * rh; i++) {
      if (bgMask[i] === 1) continue;
      const o = i * 4;
      if (isMagentaBg(raw.rgba[o], raw.rgba[o + 1], raw.rgba[o + 2])) bgMask[i] = 1;
    }
  }

  // Strip 3 passes of anti-aliased pink/magenta fringe adjacent to transparent background!
  for (let pass = 0; pass < 3; pass++) {
    const toMark: number[] = [];
    for (let y = 1; y < rh - 1; y++) {
      for (let x = 1; x < rw - 1; x++) {
        const idx = y * rw + x;
        if (bgMask[idx] === 1) continue;
        if (
          bgMask[idx - 1] === 1 ||
          bgMask[idx + 1] === 1 ||
          bgMask[idx - rw] === 1 ||
          bgMask[idx + rw] === 1
        ) {
          const o = idx * 4;
          if (isMagentaFringe(raw.rgba[o], raw.rgba[o + 1], raw.rgba[o + 2])) {
            toMark.push(idx);
          }
        }
      }
    }
    for (const idx of toMark) bgMask[idx] = 1;
  }

  let minX = rw;
  let minY = rh;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < rh; y++) {
    for (let x = 0; x < rw; x++) {
      if (bgMask[y * rw + x] === 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const cropW = Math.max(1, maxX - minX + 1);
  const cropH = Math.max(1, maxY - minY + 1);
  const availW = targetW - 2;
  const availH = targetH - 2;
  const scale = Math.min(availW / cropW, availH / cropH);
  const scaledW = Math.max(1, Math.round(cropW * scale));
  const scaledH = Math.max(1, Math.round(cropH * scale));
  const ox = Math.floor((targetW - scaledW) / 2);
  const oy = targetH - 1 - scaledH;

  const out = createBitmap(targetW, targetH);
  const ink = hexToRgb('#101c1c');

  for (let ty = 0; ty < scaledH; ty++) {
    const sy0 = minY + (ty / scaledH) * cropH;
    const sy1 = minY + ((ty + 1) / scaledH) * cropH;
    const iy0 = Math.max(minY, Math.floor(sy0));
    const iy1 = Math.min(maxY, Math.ceil(sy1) - 1);
    for (let tx = 0; tx < scaledW; tx++) {
      const sx0 = minX + (tx / scaledW) * cropW;
      const sx1 = minX + ((tx + 1) / scaledW) * cropW;
      const ix0 = Math.max(minX, Math.floor(sx0));
      const ix1 = Math.min(maxX, Math.ceil(sx1) - 1);

      let total = 0;
      let fg = 0;
      let sr = 0;
      let sg = 0;
      let sb = 0;
      let darkCount = 0;
      for (let sy = iy0; sy <= iy1; sy++) {
        for (let sx = ix0; sx <= ix1; sx++) {
          total++;
          const idx = sy * rw + sx;
          if (bgMask[idx] === 1) continue;
          const o = idx * 4;
          const r = raw.rgba[o];
          const g = raw.rgba[o + 1];
          const b = raw.rgba[o + 2];
          if (isMagentaFringe(r, g, b)) continue;
          fg++;
          sr += r;
          sg += g;
          sb += b;
          if (r + g + b < 110) darkCount++;
        }
      }

      if (total > 0 && fg / total >= 0.44) {
        let r = Math.round(sr / fg);
        let g = Math.round(sg / fg);
        let b = Math.round(sb / fg);
        if (darkCount / fg >= 0.48) {
          r = ink.r;
          g = ink.g;
          b = ink.b;
        } else {
          // Subtle de-magenta safeguard on outer halo pixels
          if (r > 135 && b > 135 && g < 110 && r - g > 42 && b - g > 42) {
            continue;
          }
          // Quantize gently to crisp 24-step color clusters for authentic pixel-art luster
          r = Math.min(255, Math.round(r / 8) * 8);
          g = Math.min(255, Math.round(g / 8) * 8);
          b = Math.min(255, Math.round(b / 8) * 8);
        }
        let alpha = 255;
        if (options?.softBottomMistFade && ty > scaledH * 0.84) {
          // Clean smooth mist edge at bottom plunge foam
          const lum = (r + g + b) / 3;
          if (lum > 180 && b >= r) {
            const ft = (ty - scaledH * 0.84) / (scaledH * 0.16);
            alpha = Math.max(95, Math.round(255 * (1 - ft * 0.42)));
          }
        }
        const di = ((oy + ty) * targetW + (ox + tx)) * 4;
        out.rgba[di] = r;
        out.rgba[di + 1] = g;
        out.rgba[di + 2] = b;
        out.rgba[di + 3] = alpha;
      }
    }
  }
  return out;
}

/**
 * Animates a baked Resonance Basin into a crisp 4-frame shimmering harmonic water pulse!
 */
export function animateResonanceBasin(base: SpriteBitmap): SpriteBitmap {
  const sheet = createBitmap(base.w * 4, base.h);
  for (let f = 0; f < 4; f++) {
    const copy = createBitmap(base.w, base.h);
    copy.rgba.set(base.rgba);
    const pulse = [0.0, 0.24, 0.44, 0.20][f];
    const cx = base.w * 0.5;
    const cy = base.h * 0.36;
    const waveR = 6 + f * 9;

    for (let y = 0; y < copy.h; y++) {
      for (let x = 0; x < copy.w; x++) {
        const o = (y * copy.w + x) * 4;
        if (copy.rgba[o + 3] === 0) continue;
        const r = copy.rgba[o];
        const g = copy.rgba[o + 1];
        const b = copy.rgba[o + 2];
        // Brighten glowing cyan-turquoise water & spiral glyphs!
        if (g > 130 && b > 135 && g + b > r * 1.9) {
          const d = Math.hypot((x - cx) * 0.8, (y - cy) * 1.5);
          const ringBoost = Math.abs(d - waveR) < 3.2 ? 0.42 : 0.0;
          const k = pulse + ringBoost;
          copy.rgba[o] = Math.min(255, Math.round(r + 48 * k));
          copy.rgba[o + 1] = Math.min(255, Math.round(g + 56 * k));
          copy.rgba[o + 2] = Math.min(255, Math.round(b + 52 * k));
        }
      }
    }
    blitAlpha(sheet, copy, f * base.w, 0);
  }
  return sheet;
}

/**
 * Animates our baked Chime Falls Waterfall Cascade into a vibrant 4-frame scrolling cascade!
 */
export function animateWaterfallCascade(base: SpriteBitmap): SpriteBitmap {
  const sheet = createBitmap(base.w * 4, base.h);
  for (let f = 0; f < 4; f++) {
    const copy = createBitmap(base.w, base.h);
    copy.rgba.set(base.rgba);
    const shift = f * 7;
    for (let y = 0; y < copy.h; y++) {
      for (let x = 0; x < copy.w; x++) {
        const o = (y * copy.w + x) * 4;
        if (copy.rgba[o + 3] === 0) continue;
        const r = copy.rgba[o];
        const g = copy.rgba[o + 1];
        const b = copy.rgba[o + 2];
        // Target ONLY bright cyan/aqua/white falling water & foam pixels (leave mossy boulders untouched!)
        const isWater = b > 155 && g > 145 && b >= r * 1.15;
        if (!isWater) continue;
        const streak = Math.sin((y - shift) * 0.42 + x * 0.22);
        const foam = y > copy.h * 0.72 && Math.sin(x * 0.35 + f * 1.57) > 0.35;
        if (streak > 0.58 || foam) {
          copy.rgba[o] = Math.min(255, r + 42);
          copy.rgba[o + 1] = Math.min(255, g + 34);
          copy.rgba[o + 2] = Math.min(255, b + 28);
        } else if (streak < -0.58) {
          copy.rgba[o] = Math.max(0, r - 18);
          copy.rgba[o + 1] = Math.max(0, g - 12);
        }
      }
    }
    blitAlpha(sheet, copy, f * base.w, 0);
  }
  return sheet;
}

/**
 * Animates our baked Sun-Drop Bulb Cluster into a 4-frame warm breathing nectar pulse!
 */
export function animateSunDropBulbs(base: SpriteBitmap): SpriteBitmap {
  const sheet = createBitmap(base.w * 4, base.h);
  for (let f = 0; f < 4; f++) {
    const copy = createBitmap(base.w, base.h);
    copy.rgba.set(base.rgba);
    const pulse = [0.0, 0.16, 0.30, 0.14][f];
    for (let i = 0; i < copy.rgba.length; i += 4) {
      if (copy.rgba[i + 3] === 0) continue;
      const r = copy.rgba[i];
      const g = copy.rgba[i + 1];
      const b = copy.rgba[i + 2];
      // Golden-amber nectar bulbs!
      if (r > 180 && g > 105 && b < 95) {
        copy.rgba[i] = Math.min(255, Math.round(r + 36 * pulse));
        copy.rgba[i + 1] = Math.min(255, Math.round(g + 48 * pulse));
        copy.rgba[i + 2] = Math.min(255, Math.round(b + 54 * pulse));
      }
    }
    blitAlpha(sheet, copy, f * base.w, 0);
  }
  return sheet;
}
