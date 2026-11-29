import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface SpriteBitmap {
  w: number;
  h: number;
  rgba: Uint8Array;
}

export function hexToRgb(hex: string): RGB {
  const c = hex.replace('#', '');
  return {
    r: parseInt(c.slice(0, 2), 16),
    g: parseInt(c.slice(2, 4), 16),
    b: parseInt(c.slice(4, 6), 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    r.toString(16).padStart(2, '0') +
    g.toString(16).padStart(2, '0') +
    b.toString(16).padStart(2, '0')
  );
}

/**
 * VERDANT SIGNAL V15.0 — R05 BASALT STEPPE Curated 72-Color Master Palette
 * Anchored directly on:
 *   1. Dr. Mara Lin's unmodified ink & warm plum-shadow DNA (#1e0c1c, #2a1b31, #e69242, #eff2e5)
 *   2. V14.1 Official Canon Lock R05 swatches (#D8E2E6 sky, #8B9AA4 bg, #A29476 ground,
 *      #E64A2E accent, #4A7A8C water/quartz, #5E6E82 v13Shadow, #E6BF7A v13WarmLift)
 *   3. V14.1 R06 Resonant Quartz Peaks alpine horizon & R02 Singing Canopy NE ecotone bridge.
 */
export const R05_MASTER_HEX: readonly string[] = [
  // 1. Ink, Cool Plum-Brown Shadows & Deep Volcanic Basalt Core (10)
  '#1e0c1c', '#24182a', '#2e2236', '#3a3044', '#474357',
  '#56576b', '#676b7e', '#7b8192', '#9299a8', '#aeb6c2',

  // 2. Warm Sunlit Basalt Bevels & Golden Raking Rim-Light (7)
  '#593e30', '#78553b', '#996e48', '#b88854', '#d4a668', '#e6bf7a', '#f4dc9e',

  // 3. Silver-Ochre & Muted Golden Steppe Plains / Wind-Grain Grass (12)
  '#4f4435', '#635642', '#78694f', '#8e7d5f', '#a29476', '#b6a785',
  '#cbbd98', '#ded1ad', '#ece1c2', '#8f968a', '#adb5a6', '#cdd3c4',

  // 4. Crimson Snap-Burr Thistle & Iron-Oxide Earth Accents (8)
  '#4c1a1d', '#6b1e1f', '#8e2822', '#b33425', '#d4432a', '#e64a2e', '#f0744a', '#f7a676',

  // 5. Hardy Steppe Sage-Olive Foliage & Sun-Drop Bulb Honey Gold (8)
  '#344339', '#495c4e', '#627664', '#7f937c', '#9eb098', '#a66b28', '#d68f38', '#f5c768',

  // 6. R02 Singing Canopy Ecotone Bridge (NE Exit Continuity) (6)
  '#1a3026', '#284a36', '#3b6844', '#568950', '#79ab5b', '#a2c66d',

  // 7. Piezoelectric Quartz, Waystone Turquoise & R06 Distant Alpine Horizon (11)
  '#22384a', '#2f5368', '#3e6a7e', '#4a7a8c', '#639aa8', '#83bcc4', '#aee2e6',
  '#5e6e82', '#7b8fa3', '#a8bac9', '#d8e2e6',

  // 8. Surveyor-01 Weathered Aerospace Ivory / Titanium / Copper / Rust (10)
  '#46444a', '#636166', '#838182', '#a6a29c', '#c6bfa9', '#ddd6be', '#eff2e5',
  '#8c3c24', '#bd5d2c', '#e69242',
];

export const R05_MASTER_PALETTE: RGB[] = R05_MASTER_HEX.map(hexToRgb);

export function nearestR05Color(r: number, g: number, b: number): RGB {
  let best = R05_MASTER_PALETTE[0];
  let bestD = Infinity;
  for (let i = 0; i < R05_MASTER_PALETTE.length; i++) {
    const p = R05_MASTER_PALETTE[i];
    const dr = r - p.r;
    const dg = g - p.g;
    const db = b - p.b;
    const d = dr * dr * 0.299 + dg * dg * 0.587 + db * db * 0.114;
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best;
}

export function createBitmap(w: number, h: number): SpriteBitmap {
  return { w, h, rgba: new Uint8Array(w * h * 4) };
}

export function loadPngRgba(filePath: string): SpriteBitmap {
  const dims = execFileSync('identify', ['-format', '%w %h', filePath], { encoding: 'utf8' })
    .trim()
    .split(/\s+/)
    .map(Number);
  const w = dims[0];
  const h = dims[1];
  const buf = execFileSync('convert', [filePath, '-depth', '8', 'rgba:-'], {
    maxBuffer: w * h * 4 + 131072,
  });
  return { w, h, rgba: new Uint8Array(buf.buffer, buf.byteOffset, w * h * 4) };
}

export function savePngRgba(filePath: string, bmp: SpriteBitmap): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  execFileSync(
    'convert',
    [
      '-size',
      `${bmp.w}x${bmp.h}`,
      '-depth',
      '8',
      'rgba:-',
      '-strip',
      '-define',
      'png:compression-level=9',
      filePath,
    ],
    { input: Buffer.from(bmp.rgba), maxBuffer: bmp.w * bmp.h * 4 + 131072 }
  );
}

export function flipSpriteHorizontal(src: SpriteBitmap): SpriteBitmap {
  const out = createBitmap(src.w, src.h);
  for (let y = 0; y < src.h; y++) {
    for (let x = 0; x < src.w; x++) {
      const si = (y * src.w + (src.w - 1 - x)) * 4;
      const di = (y * src.w + x) * 4;
      out.rgba[di] = src.rgba[si];
      out.rgba[di + 1] = src.rgba[si + 1];
      out.rgba[di + 2] = src.rgba[si + 2];
      out.rgba[di + 3] = src.rgba[si + 3];
    }
  }
  return out;
}

export function upscaleNearest(src: SpriteBitmap, scale: number): SpriteBitmap {
  const out = createBitmap(src.w * scale, src.h * scale);
  for (let y = 0; y < out.h; y++) {
    const sy = Math.floor(y / scale);
    for (let x = 0; x < out.w; x++) {
      const sx = Math.floor(x / scale);
      const si = (sy * src.w + sx) * 4;
      const di = (y * out.w + x) * 4;
      out.rgba[di] = src.rgba[si];
      out.rgba[di + 1] = src.rgba[si + 1];
      out.rgba[di + 2] = src.rgba[si + 2];
      out.rgba[di + 3] = src.rgba[si + 3];
    }
  }
  return out;
}

export function blitAlpha(dst: SpriteBitmap, src: SpriteBitmap, dx: number, dy: number): void {
  const ix0 = Math.round(dx);
  const iy0 = Math.round(dy);
  for (let sy = 0; sy < src.h; sy++) {
    const ty = iy0 + sy;
    if (ty < 0 || ty >= dst.h) continue;
    for (let sx = 0; sx < src.w; sx++) {
      const tx = ix0 + sx;
      if (tx < 0 || tx >= dst.w) continue;
      const si = (sy * src.w + sx) * 4;
      const a = src.rgba[si + 3];
      if (a === 0) continue;
      const di = (ty * dst.w + tx) * 4;
      if (a >= 250) {
        dst.rgba[di] = src.rgba[si];
        dst.rgba[di + 1] = src.rgba[si + 1];
        dst.rgba[di + 2] = src.rgba[si + 2];
        dst.rgba[di + 3] = 255;
      } else {
        const fa = a / 255;
        const ia = 1 - fa;
        dst.rgba[di] = Math.round(dst.rgba[di] * ia + src.rgba[si] * fa);
        dst.rgba[di + 1] = Math.round(dst.rgba[di + 1] * ia + src.rgba[si + 1] * fa);
        dst.rgba[di + 2] = Math.round(dst.rgba[di + 2] * ia + src.rgba[si + 2] * fa);
        dst.rgba[di + 3] = Math.max(dst.rgba[di + 3], a);
      }
    }
  }
}

function isMagentaBg(r: number, g: number, b: number): boolean {
  // Generous detector for #FF00FF chroma key & slight JPEG/PNG magenta anti-aliasing edges
  return r > 175 && b > 175 && g < 115 && (r - g) > 85 && (b - g) > 85;
}

function isMagentaFringe(r: number, g: number, b: number): boolean {
  // Milder edge magenta spillover detector (never touches warm vermilion thistle reds where b is low!)
  return r > 110 && b > 110 && g < 105 && (r - g) > 38 && (b - g) > 38 && Math.abs(r - b) < 70;
}

/**
 * Bakes a raw concept sprite on solid #FF00FF chroma background into a crisp 1x
 * Verdant Signal pixel-art sprite:
 *   1. Flood-fills exterior magenta background (+ interior arch holes cleanly!)
 *   2. Strips magenta edge spill & dark-fringe decontamination
 *   3. Tight-crops foreground & downscales using crisp pixel-cluster sampling
 *   4. Snaps strictly to the curated 72-color R05 Master Palette
 *   5. Enforces crisp 1-px deep plum-ink (#1e0c1c) outer pixel boundary with zero stray orphans
 */
export function bakeR05SpriteFromRaw(
  rawPath: string,
  targetW: number,
  targetH: number,
  options?: { allowInteriorHoles?: boolean; keepExactOutline?: boolean }
): SpriteBitmap {
  const raw = loadPngRgba(rawPath);
  const rw = raw.w;
  const rh = raw.h;
  const bgMask = new Uint8Array(rw * rh); // 1 = transparent background

  // 1. Flood-fill from all border pixels matching magenta background
  const q = new Int32Array(rw * rh);
  let qHead = 0;
  let qTail = 0;
  const push = (idx: number) => {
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
      if (isMagentaBg(raw.rgba[o], raw.rgba[o + 1], raw.rgba[o + 2])) {
        push(ni);
      }
    }
  }

  // Optional interior magenta holes (e.g., under tripod legs, between arch pillars, between thistle stems)
  if (options?.allowInteriorHoles !== false) {
    for (let i = 0; i < rw * rh; i++) {
      if (bgMask[i] === 1) continue;
      const o = i * 4;
      if (isMagentaBg(raw.rgba[o], raw.rgba[o + 1], raw.rgba[o + 2])) {
        bgMask[i] = 1;
      }
    }
  }

  // 2. Strip 1-2 px magenta fringe adjacent to background
  for (let pass = 0; pass < 2; pass++) {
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

  // 3. Tight bounding box of remaining foreground pixels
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

  // Fit inside (targetW - 2, targetH - 2) preserving aspect ratio, bottom-centered!
  const availW = targetW - 2;
  const availH = targetH - 2;
  const scale = Math.min(availW / cropW, availH / cropH);
  const scaledW = Math.max(1, Math.round(cropW * scale));
  const scaledH = Math.max(1, Math.round(cropH * scale));
  const ox = Math.floor((targetW - scaledW) / 2);
  const oy = targetH - 1 - scaledH;

  const out = createBitmap(targetW, targetH);

  // 4. Crisp center-weighted cluster sampling & palette snapping (preserves sharp pixel art edges!)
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
          if (r + g + b < 130) darkCount++;
        }
      }

      if (total > 0 && fg / total >= 0.42) {
        const ar = sr / fg;
        const ag = sg / fg;
        const ab = sb / fg;
        // Preserve crisp dark pixel-art linework cleanly if strong dark strokes dominate the cell
        const col =
          darkCount / fg >= 0.46
            ? hexToRgb('#1e0c1c')
            : nearestR05Color(ar, ag, ab);
        const di = ((oy + ty) * targetW + (ox + tx)) * 4;
        out.rgba[di] = col.r;
        out.rgba[di + 1] = col.g;
        out.rgba[di + 2] = col.b;
        out.rgba[di + 3] = 255;
      }
    }
  }

  // 5. Remove single isolated 1-px speckles
  for (let y = 1; y < targetH - 1; y++) {
    for (let x = 1; x < targetW - 1; x++) {
      const di = (y * targetW + x) * 4;
      if (out.rgba[di + 3] === 0) continue;
      let nb = 0;
      if (out.rgba[((y - 1) * targetW + x) * 4 + 3] > 0) nb++;
      if (out.rgba[((y + 1) * targetW + x) * 4 + 3] > 0) nb++;
      if (out.rgba[(y * targetW + (x - 1)) * 4 + 3] > 0) nb++;
      if (out.rgba[(y * targetW + (x + 1)) * 4 + 3] > 0) nb++;
      if (nb === 0) {
        out.rgba[di + 3] = 0;
      }
    }
  }

  // 6. Crisp 1-px outer silhouette containment in Mara/R05 ink (#1e0c1c) if outer pixel is bright
  if (options?.keepExactOutline !== false) {
    const ink = hexToRgb('#1e0c1c');
    const edgeToDarken: number[] = [];
    for (let y = 1; y < targetH - 1; y++) {
      for (let x = 1; x < targetW - 1; x++) {
        const idx = y * targetW + x;
        const o = idx * 4;
        if (out.rgba[o + 3] === 0) continue;
        const touchesBg =
          out.rgba[(idx - 1) * 4 + 3] === 0 ||
          out.rgba[(idx + 1) * 4 + 3] === 0 ||
          out.rgba[(idx - targetW) * 4 + 3] === 0 ||
          out.rgba[(idx + targetW) * 4 + 3] === 0;
        if (!touchesBg) continue;
        // If outer border pixel isn't already dark outline, ensure crisp silhouette contrast
        const lum = out.rgba[o] * 0.3 + out.rgba[o + 1] * 0.59 + out.rgba[o + 2] * 0.11;
        if (lum > 110) {
          edgeToDarken.push(o);
        }
      }
    }
    // Keep thin warm sunlit top rims slightly softened (plum-brown), darken shadow edges to #1e0c1c
    const warmRim = hexToRgb('#3a3044');
    for (const o of edgeToDarken) {
      const idx = o / 4;
      const y = Math.floor(idx / targetW);
      const isTopEdge = y > 0 && out.rgba[(idx - targetW) * 4 + 3] === 0;
      const c = isTopEdge ? warmRim : ink;
      out.rgba[o] = c.r;
      out.rgba[o + 1] = c.g;
      out.rgba[o + 2] = c.b;
    }
  }

  return out;
}

/**
 * Saves an editable Verdant Pixel Forge (.vpf.json) source file with RLE-indexed pixel data.
 */
export function saveEditableVpfSource(
  vpfPath: string,
  name: string,
  bmp: SpriteBitmap,
  meta: Record<string, unknown>
): void {
  fs.mkdirSync(path.dirname(vpfPath), { recursive: true });
  const palMap = new Map<string, number>();
  const palette: string[] = ['transparent'];
  const runs: Array<[number, number]> = [];
  let curIdx = -1;
  let curLen = 0;

  for (let i = 0; i < bmp.w * bmp.h; i++) {
    const o = i * 4;
    let idx = 0;
    if (bmp.rgba[o + 3] >= 128) {
      const hex = rgbToHex(bmp.rgba[o], bmp.rgba[o + 1], bmp.rgba[o + 2]);
      const existing = palMap.get(hex);
      if (existing !== undefined) {
        idx = existing;
      } else {
        idx = palette.length;
        palette.push(hex);
        palMap.set(hex, idx);
      }
    }
    if (idx === curIdx) {
      curLen++;
    } else {
      if (curLen > 0) runs.push([curIdx, curLen]);
      curIdx = idx;
      curLen = 1;
    }
  }
  if (curLen > 0) runs.push([curIdx, curLen]);

  const doc = {
    schema: 'verdant-pixel-forge/v1',
    milestone: 'V15.0_R05_BASALT_STEPPE',
    name,
    width: bmp.w,
    height: bmp.h,
    palette,
    rlePixels: runs,
    metadata: meta,
  };
  fs.writeFileSync(vpfPath, JSON.stringify(doc, null, 2), 'utf8');
}

export function verifyZeroMagentaResidue(bmp: SpriteBitmap): number {
  let bad = 0;
  for (let i = 0; i < bmp.w * bmp.h; i++) {
    const o = i * 4;
    if (bmp.rgba[o + 3] < 128) continue;
    if (isMagentaBg(bmp.rgba[o], bmp.rgba[o + 1], bmp.rgba[o + 2])) bad++;
  }
  return bad;
}
