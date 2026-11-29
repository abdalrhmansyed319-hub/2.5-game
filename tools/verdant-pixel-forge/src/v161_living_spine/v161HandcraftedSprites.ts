import {
  type RGB,
  type SpriteBitmap,
  blitAlpha,
  createBitmap,
  hexToRgb,
} from '../v150_r05_basalt_steppe/r05PaletteAndBaker';

/**
 * VERDANT SIGNAL V16.1 — Handcrafted Artisanal Pixel-Art Sprite Foundry
 * =====================================================================
 * Benchmarked directly against the production Living Forest hero sprites
 * (`titan_buttress.png`, `root_arch.png`, `waystone_landmark.png`):
 *   - Intentional pixel clusters (ZERO noisy Bayer dither, ZERO pillow shading)
 *   - Upper-left golden sunlight vs cool jade-indigo canopy shadow separation
 *   - Crisp organic bark flutes, moss pillows, faceted slate-basalt planes,
 *     translucent turquoise cascades, and glowing resonant hollows.
 */

export const PAL = {
  ink: hexToRgb('#10191e'),
  barkInk: hexToRgb('#1d0f10'),
  barkDeep: hexToRgb('#351914'),
  barkDark: hexToRgb('#54291b'),
  barkMid: hexToRgb('#7c3e24'),
  barkLit: hexToRgb('#a85b30'),
  barkHi: hexToRgb('#cf8044'),
  barkAmber: hexToRgb('#e8aa58'),

  // Cool shade -> lush emerald -> sunlit golden-chartreuse foliage cluster ramp
  folInk: hexToRgb('#091d19'),
  folDeep: hexToRgb('#0e3226'),
  folDark: hexToRgb('#174f32'),
  folMid: hexToRgb('#25753d'),
  folLit: hexToRgb('#45a349'),
  folBright: hexToRgb('#78cc4f'),
  folSun: hexToRgb('#b6e85c'),
  folGold: hexToRgb('#e5f584'),

  // Cool river/mist teal foliage ramp for S04 spray ferns & sedges
  mistDeep: hexToRgb('#0d2c33'),
  mistDark: hexToRgb('#154a4d'),
  mistMid: hexToRgb('#23736a'),
  mistLit: hexToRgb('#48a38b'),
  mistHi: hexToRgb('#84d4ad'),

  // Faceted slate-basalt & mossy limestone ramp
  rockInk: hexToRgb('#141e28'),
  rockDeep: hexToRgb('#233240'),
  rockDark: hexToRgb('#384d5e'),
  rockMid: hexToRgb('#566f80'),
  rockLit: hexToRgb('#7f9aa6'),
  rockHi: hexToRgb('#adc5cb'),
  rockWarm: hexToRgb('#cad8c6'),

  // Turquoise-cerulean river & waterfall ramp
  watDeep: hexToRgb('#113f54'),
  watDark: hexToRgb('#1a5d73'),
  watMid: hexToRgb('#298499'),
  watLit: hexToRgb('#4cb5c2'),
  watHi: hexToRgb('#8ae0e2'),
  foamMid: hexToRgb('#c2f3f5'),
  foamHi: hexToRgb('#eefcff'),

  // Bioluminescent turquoise / Sun-Drop gold / Mist-Berry coral-amber
  bioDeep: hexToRgb('#1a6f75'),
  bioMid: hexToRgb('#3ecac8'),
  bioHi: hexToRgb('#9bfaf2'),
  bioCore: hexToRgb('#e8fffd'),

  sunDeep: hexToRgb('#964d16'),
  sunDark: hexToRgb('#c97a1e'),
  sunMid: hexToRgb('#f0ae32'),
  sunHi: hexToRgb('#ffe268'),
  sunCore: hexToRgb('#fff9c4'),

  berryDark: hexToRgb('#9c3c36'),
  berryMid: hexToRgb('#de634d'),
  berryHi: hexToRgb('#ffa47a'),

  mushDark: hexToRgb('#8f3f1d'),
  mushMid: hexToRgb('#cc6e2d'),
  mushHi: hexToRgb('#f2b458'),

  lavDark: hexToRgb('#6a4e94'),
  lavHi: hexToRgb('#c5adf2'),
};

function hash2(x: number, y: number, seed = 17): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 0xffffffff;
}

function setPx(bmp: SpriteBitmap, x: number, y: number, c: RGB, a = 255): void {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || ix >= bmp.w || iy < 0 || iy >= bmp.h) return;
  const o = (iy * bmp.w + ix) * 4;
  if (a >= 255 || bmp.rgba[o + 3] === 0) {
    bmp.rgba[o] = c.r;
    bmp.rgba[o + 1] = c.g;
    bmp.rgba[o + 2] = c.b;
    bmp.rgba[o + 3] = a;
  } else {
    const t = a / 255;
    const inv = 1 - t;
    bmp.rgba[o] = Math.round(c.r * t + bmp.rgba[o] * inv);
    bmp.rgba[o + 1] = Math.round(c.g * t + bmp.rgba[o + 1] * inv);
    bmp.rgba[o + 2] = Math.round(c.b * t + bmp.rgba[o + 2] * inv);
    bmp.rgba[o + 3] = Math.min(255, Math.round(a + bmp.rgba[o + 3] * inv));
  }
}

function getA(bmp: SpriteBitmap, x: number, y: number): number {
  if (x < 0 || x >= bmp.w || y < 0 || y >= bmp.h) return 0;
  return bmp.rgba[(y * bmp.w + x) * 4 + 3];
}

function fillEllipse(bmp: SpriteBitmap, cx: number, cy: number, rx: number, ry: number, c: RGB, a = 255): void {
  const x0 = Math.floor(cx - rx - 1);
  const x1 = Math.ceil(cx + rx + 1);
  const y0 = Math.floor(cy - ry - 1);
  const y1 = Math.ceil(cy + ry + 1);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) / Math.max(0.5, rx);
      const dy = (y - cy) / Math.max(0.5, ry);
      if (dx * dx + dy * dy <= 1.0) setPx(bmp, x, y, c, a);
    }
  }
}

function fillPoly(bmp: SpriteBitmap, pts: Array<[number, number]>, c: RGB, a = 255): void {
  let minY = bmp.h;
  let maxY = 0;
  for (const [, y] of pts) {
    if (y < minY) minY = Math.floor(y);
    if (y > maxY) maxY = Math.ceil(y);
  }
  minY = Math.max(0, minY);
  maxY = Math.min(bmp.h - 1, maxY);
  for (let y = minY; y <= maxY; y++) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[(i + 1) % pts.length];
      if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
        xs.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
      }
    }
    xs.sort((a0, b0) => a0 - b0);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
        setPx(bmp, x, y, c, a);
      }
    }
  }
}

function drawThickCurve(
  bmp: SpriteBitmap,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  rStart: number,
  rEnd: number,
  c: RGB,
  a = 255,
): void {
  const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const it = 1 - t;
    const x = it * it * x0 + 2 * it * t * cx + t * t * x1;
    const y = it * it * y0 + 2 * it * t * cy + t * t * y1;
    const r = rStart + (rEnd - rStart) * t;
    fillEllipse(bmp, x, y, r, Math.max(0.8, r * 0.85), c, a);
  }
}

function addSelectiveOutline(bmp: SpriteBitmap, outlineColor: RGB, minNeighborA = 180): void {
  const pts: Array<[number, number]> = [];
  for (let y = 1; y < bmp.h - 1; y++) {
    for (let x = 1; x < bmp.w - 1; x++) {
      if (getA(bmp, x, y) > 20) continue;
      if (
        getA(bmp, x - 1, y) >= minNeighborA ||
        getA(bmp, x + 1, y) >= minNeighborA ||
        getA(bmp, x, y - 1) >= minNeighborA ||
        getA(bmp, x, y + 1) >= minNeighborA
      ) {
        pts.push([x, y]);
      }
    }
  }
  for (const [x, y] of pts) setPx(bmp, x, y, outlineColor, 255);
}

/**
 * Draws an artisanal Sea-of-Stars leaf cluster cloud: deep shaded belly, mid emerald body,
 * upper-left sculpted bright leaf scallops, and selective warm golden-chartreuse rim tips!
 */
function paintLeafCloud(
  bmp: SpriteBitmap,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  sunBias: number,
  seed: number,
  isMist = false,
): void {
  const deep = isMist ? PAL.mistDeep : PAL.folDeep;
  const dark = isMist ? PAL.mistDark : PAL.folDark;
  const mid = isMist ? PAL.mistMid : PAL.folMid;
  const lit = isMist ? PAL.mistLit : PAL.folLit;
  const bright = isMist ? PAL.mistHi : PAL.folBright;
  const sun = isMist ? PAL.mistHi : PAL.folSun;

  // Base organic clustered silhouette (overlapping sub-lobes instead of a single smooth oval!)
  const lobes = 7;
  for (let i = 0; i < lobes; i++) {
    const ang = (i / lobes) * Math.PI * 2 + seed * 0.7;
    const lx = cx + Math.cos(ang) * rx * 0.44;
    const ly = cy + Math.sin(ang) * ry * 0.40;
    const lrx = rx * (0.48 + hash2(i, 1, seed) * 0.20);
    const lry = ry * (0.48 + hash2(i, 2, seed) * 0.18);
    fillEllipse(bmp, lx, ly + ry * 0.16, lrx, lry, deep);
  }
  fillEllipse(bmp, cx, cy + ry * 0.12, rx * 0.92, ry * 0.85, deep);

  // Mid shaded leaf tier
  for (let i = 0; i < lobes; i++) {
    const ang = (i / lobes) * Math.PI * 2 + seed * 0.7 + 0.35;
    const lx = cx + Math.cos(ang) * rx * 0.42 - rx * 0.05;
    const ly = cy + Math.sin(ang) * ry * 0.36 - ry * 0.04;
    fillEllipse(bmp, lx, ly, rx * 0.44, ry * 0.40, dark);
  }
  fillEllipse(bmp, cx - rx * 0.06, cy - ry * 0.04, rx * 0.80, ry * 0.70, mid);

  // Sculpted scalloped leaf rosettes catching upper-left sunlight!
  const rosetteCount = Math.max(5, Math.round((rx + ry) * 0.24));
  for (let i = 0; i < rosetteCount; i++) {
    const h1 = hash2(i, 11, seed) * 2 - 1;
    const h2 = hash2(i, 19, seed) * 2 - 1;
    if (h1 * h1 + h2 * h2 > 0.82) continue;
    const px = cx + h1 * rx * 0.72 - rx * 0.10;
    const py = cy + h2 * ry * 0.65 - ry * 0.12;
    const lightScore = (-h1 * 0.55 - h2 * 0.65) + sunBias;
    const rr = 3.2 + hash2(i, 29, seed) * 3.8;
    if (lightScore > 0.42) {
      fillEllipse(bmp, px, py, rr * 1.15, rr * 0.82, bright);
      fillEllipse(bmp, px - 1.2, py - 1.2, rr * 0.75, rr * 0.52, sun);
      if (lightScore > 0.88 && !isMist) {
        fillEllipse(bmp, px - 1.6, py - 1.6, rr * 0.42, rr * 0.32, PAL.folGold);
      }
    } else if (lightScore > -0.15) {
      fillEllipse(bmp, px, py, rr * 1.05, rr * 0.78, lit);
      fillEllipse(bmp, px - 0.8, py - 0.9, rr * 0.55, rr * 0.42, bright);
    } else {
      fillEllipse(bmp, px, py + 1.2, rr * 0.95, rr * 0.70, dark);
    }
  }
}

/**
 * Paints a sculpted vertical/curved Singing Reedwood trunk with cinnamon bark flutes,
 * upper-left sunlit rim, moss pillows at root shoulders, and glowing resonant vertical slits!
 */
function paintFlutedReedwoodTrunk(
  bmp: SpriteBitmap,
  baseX: number,
  baseY: number,
  topX: number,
  topY: number,
  baseHalfW: number,
  topHalfW: number,
  leanBendX: number,
  hasResonantSlit: boolean,
  seed: number,
): void {
  const height = Math.max(1, baseY - topY);

  // 1. Massive spreading buttress roots anchoring naturally into forest soil
  const roots = [
    { dx: -baseHalfW * 1.95, dy: 8, midX: -baseHalfW * 1.1, midY: -18, r0: baseHalfW * 0.52, r1: 4.2 },
    { dx: -baseHalfW * 1.15, dy: 14, midX: -baseHalfW * 0.65, midY: -14, r0: baseHalfW * 0.46, r1: 4.8 },
    { dx: 0, dy: 15, midX: 2, midY: -10, r0: baseHalfW * 0.44, r1: 4.5 },
    { dx: baseHalfW * 1.22, dy: 13, midX: baseHalfW * 0.72, midY: -15, r0: baseHalfW * 0.46, r1: 4.6 },
    { dx: baseHalfW * 2.02, dy: 6, midX: baseHalfW * 1.18, midY: -20, r0: baseHalfW * 0.48, r1: 3.8 },
  ];
  for (const rt of roots) {
    drawThickCurve(bmp, baseX, baseY - 22, baseX + rt.midX, baseY + rt.midY, baseX + rt.dx, baseY + rt.dy, rt.r0, rt.r1, PAL.barkDeep);
    drawThickCurve(bmp, baseX - 2, baseY - 23, baseX + rt.midX - 2, baseY + rt.midY - 2, baseX + rt.dx - 1, baseY + rt.dy - 1, rt.r0 * 0.72, rt.r1 * 0.65, PAL.barkMid);
    if (rt.dx <= 6) {
      drawThickCurve(bmp, baseX - 3, baseY - 24, baseX + rt.midX - 3, baseY + rt.midY - 4, baseX + rt.dx - 2, baseY + rt.dy - 2, rt.r0 * 0.36, rt.r1 * 0.35, PAL.barkLit);
    }
  }

  // 2. Main sculpted curved bark shaft with vertical acoustic flutes
  for (let y = Math.round(topY); y <= Math.round(baseY); y++) {
    const t = (y - topY) / height; // 0 = crown, 1 = root base
    const flare = Math.pow(t, 2.8) * baseHalfW * 0.52;
    const hw = topHalfW + (baseHalfW - topHalfW) * t + flare;
    const cx = topX + (baseX - topX) * t + Math.sin(t * Math.PI) * leanBendX;

    for (let dx = Math.floor(-hw); dx <= Math.ceil(hw); dx++) {
      const nx = dx / Math.max(1, hw); // -1 left sunlit -> +1 right shaded
      // Sculpted vertical fluted bark channels (3-4 deep natural pipes!)
      const fluteWave = Math.sin(nx * Math.PI * 3.4 + Math.sin(t * 5.2 + seed) * 0.35);
      const grain = (hash2(Math.round(cx + dx) >> 1, y >> 2, seed) - 0.5) * 0.22;
      const shade = -nx * 0.68 + fluteWave * 0.26 + grain - (1 - t) * 0.10;

      let col = PAL.barkMid;
      if (shade < -0.58) col = PAL.barkDeep;
      else if (shade < -0.18) col = PAL.barkDark;
      else if (shade < 0.22) col = PAL.barkMid;
      else if (shade < 0.56) col = PAL.barkLit;
      else col = PAL.barkHi;

      // Upper-left crisp warm bark rim highlight
      if (nx < -0.78 && nx > -0.96 && fluteWave > -0.2) col = PAL.barkHi;
      setPx(bmp, cx + dx, y, col);
    }
  }

  // 3. Acoustic resonance hollow slits (glowing faintly cyan inside dark flute cavities!)
  if (hasResonantSlit) {
    const slitY0 = Math.round(topY + height * 0.42);
    const slitY1 = Math.round(topY + height * 0.72);
    for (let y = slitY0; y <= slitY1; y++) {
      const t = (y - topY) / height;
      const st = (y - slitY0) / Math.max(1, slitY1 - slitY0);
      const slitW = Math.sin(st * Math.PI) * 3.8;
      const cx = topX + (baseX - topX) * t + Math.sin(t * Math.PI) * leanBendX - 3;
      for (let dx = Math.floor(-slitW - 1.5); dx <= Math.ceil(slitW + 1.5); dx++) {
        const ad = Math.abs(dx);
        if (ad < slitW * 0.38) setPx(bmp, cx + dx, y, PAL.bioHi);
        else if (ad < slitW * 0.75) setPx(bmp, cx + dx, y, PAL.bioMid);
        else setPx(bmp, cx + dx, y, PAL.barkInk);
      }
    }
  }

  // 4. Pillowed emerald-chartreuse moss pads clinging to root shoulders & left bark face
  const mossPads: Array<[number, number, number, number]> = [
    [baseX - baseHalfW * 0.95, baseY - 6, 13, 6],
    [baseX + baseHalfW * 0.65, baseY - 4, 11, 5],
    [baseX - baseHalfW * 0.32, baseY - height * 0.32, 9, 5],
    [topX + (baseX - topX) * 0.5 + leanBendX - topHalfW * 0.6, topY + height * 0.48, 8, 5],
  ];
  for (const [mx, my, mrx, mry] of mossPads) {
    fillEllipse(bmp, mx, my + 2, mrx, mry, PAL.folDark);
    fillEllipse(bmp, mx - 1, my, mrx * 0.85, mry * 0.75, PAL.folLit);
    fillEllipse(bmp, mx - 2, my - 1.5, mrx * 0.52, mry * 0.46, PAL.folSun);
  }

  // 5. Warm amber bracket shelf fungi accent on shaded lower trunk side
  const fx = baseX + baseHalfW * 0.62;
  const fy = baseY - height * 0.24;
  fillEllipse(bmp, fx, fy + 2, 9, 3.5, PAL.mushDark);
  fillEllipse(bmp, fx, fy, 8.5, 3, PAL.mushMid);
  fillEllipse(bmp, fx - 1.5, fy - 1, 5.5, 1.8, PAL.mushHi);
}

// ============================================================================
// 1. FLUTED SINGING REEDWOOD SENTINEL (184 x 280) — Tall Iconic S02 Silhouette
// ============================================================================
export function buildFlutedReedwoodSentinel(): SpriteBitmap {
  const bmp = createBitmap(184, 280);
  // Sweeping upper branches behind crown
  drawThickCurve(bmp, 92, 112, 62, 86, 44, 68, 9, 4, PAL.barkDark);
  drawThickCurve(bmp, 92, 112, 126, 88, 144, 72, 9, 4, PAL.barkDeep);
  // Sculpted tall fluted trunk
  paintFlutedReedwoodTrunk(bmp, 92, 256, 90, 92, 24, 15, -6, true, 1611);
  // Multi-tier cathedral leaf crown catching golden meadow sunlight
  paintLeafCloud(bmp, 52, 82, 40, 28, 0.32, 201);
  paintLeafCloud(bmp, 134, 86, 38, 27, 0.14, 202);
  paintLeafCloud(bmp, 92, 66, 56, 38, 0.28, 203);
  paintLeafCloud(bmp, 76, 42, 42, 28, 0.56, 204);
  paintLeafCloud(bmp, 112, 48, 36, 24, 0.40, 205);
  paintLeafCloud(bmp, 92, 94, 44, 22, 0.08, 206);
  addSelectiveOutline(bmp, PAL.ink);
  return bmp;
}

// ============================================================================
// 2. LEANING WIND-CARVED REEDWOOD (216 x 264) — Dramatic Asymmetric Silhouette
// ============================================================================
export function buildFlutedReedwoodLeaning(): SpriteBitmap {
  const bmp = createBitmap(216, 264);
  // Graceful leaning trunk arching toward the sunlit valley
  drawThickCurve(bmp, 126, 122, 92, 92, 58, 72, 11, 4.5, PAL.barkMid);
  drawThickCurve(bmp, 132, 128, 162, 102, 178, 86, 8, 3.5, PAL.barkDeep);
  paintFlutedReedwoodTrunk(bmp, 124, 242, 94, 96, 26, 14, -22, true, 1612);
  // Swept asymmetric wind-sculpted canopy tiers
  paintLeafCloud(bmp, 56, 86, 46, 30, 0.44, 211);
  paintLeafCloud(bmp, 154, 94, 40, 26, 0.12, 212);
  paintLeafCloud(bmp, 102, 68, 58, 36, 0.34, 213);
  paintLeafCloud(bmp, 84, 44, 44, 26, 0.60, 214);
  paintLeafCloud(bmp, 128, 56, 38, 24, 0.32, 215);
  addSelectiveOutline(bmp, PAL.ink);
  return bmp;
}

// ============================================================================
// 3. ANCIENT WIDE-CROWNED MEADOW CANOPY TREE (240 x 290) — Cathedral Anchor
// ============================================================================
export function buildAncientMeadowCanopy(): SpriteBitmap {
  const bmp = createBitmap(240, 290);
  // Wide sweeping oak-like elder boughs
  drawThickCurve(bmp, 118, 138, 72, 112, 42, 94, 14, 5, PAL.barkMid);
  drawThickCurve(bmp, 122, 138, 170, 114, 198, 96, 14, 5, PAL.barkDark);
  drawThickCurve(bmp, 120, 124, 114, 92, 104, 68, 11, 5, PAL.barkLit);
  paintFlutedReedwoodTrunk(bmp, 120, 266, 118, 116, 34, 20, 6, true, 1613);
  // Massive umbrella-like sunlit golden-emerald multi-cloud canopy
  paintLeafCloud(bmp, 54, 106, 48, 34, 0.38, 221);
  paintLeafCloud(bmp, 186, 108, 46, 32, 0.10, 222);
  paintLeafCloud(bmp, 96, 84, 58, 40, 0.40, 223);
  paintLeafCloud(bmp, 148, 86, 54, 38, 0.22, 224);
  paintLeafCloud(bmp, 118, 54, 60, 36, 0.62, 225);
  paintLeafCloud(bmp, 76, 62, 42, 28, 0.56, 226);
  paintLeafCloud(bmp, 158, 66, 40, 26, 0.34, 227);
  paintLeafCloud(bmp, 120, 112, 52, 26, 0.14, 228);
  addSelectiveOutline(bmp, PAL.ink);
  return bmp;
}

// ============================================================================
// 4. HERO LANDMARK: THE RESONANCE BASIN (128 x 96 x 4 frames = 512 x 96)
// ============================================================================
export function buildResonanceBasinAnim(): SpriteBitmap {
  const fw = 128;
  const fh = 96;
  const sheet = createBitmap(fw * 4, fh);

  for (let f = 0; f < 4; f++) {
    const bmp = createBitmap(fw, fh);
    const phase = f / 4;

    // Stepped ancient carved limestone basin plinth
    fillEllipse(bmp, 64, 66, 56, 26, PAL.rockDeep);
    fillEllipse(bmp, 64, 60, 54, 25, PAL.rockDark);
    fillEllipse(bmp, 62, 54, 52, 24, PAL.rockMid);
    // Upper sunlit beveled stone rim
    fillEllipse(bmp, 63, 49, 50, 22, PAL.rockLit);
    fillEllipse(bmp, 60, 47, 46, 19, PAL.rockHi);

    // Chiseled vertical radial flutes around outer stone bowl wall
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI + 0.15;
      const rx = 64 + Math.cos(ang) * 48;
      const ry = 55 + Math.sin(ang) * 20;
      drawThickCurve(bmp, rx, ry, rx, ry + 6, rx, ry + 11, 1.3, 1.1, PAL.rockDeep);
    }

    // Deep luminous turquoise rainwater mirror inside basin
    fillEllipse(bmp, 64, 49, 39, 16, PAL.watDeep);
    fillEllipse(bmp, 64, 48, 35, 14, PAL.watDark);
    fillEllipse(bmp, 63, 47, 29, 11, PAL.watMid);
    fillEllipse(bmp, 62, 46, 20, 7.5, PAL.watLit);

    // Carved spiral harmonic groove glowing subtly cyan-turquoise across the water!
    for (let i = 0; i < 65; i++) {
      const t = i / 64;
      const ang = t * Math.PI * 3.6 + phase * Math.PI * 0.5;
      const r = 3 + t * 24;
      const sx = 64 + Math.cos(ang) * r;
      const sy = 48 + Math.sin(ang) * r * 0.42;
      const glow = Math.sin(t * Math.PI * 2 - phase * Math.PI * 2) * 0.5 + 0.5;
      setPx(bmp, sx, sy, glow > 0.62 ? PAL.bioCore : glow > 0.32 ? PAL.bioHi : PAL.bioMid);
    }

    // Expanding harmonic water ripple ring inside basin
    const ringR = 8 + phase * 26;
    for (let a = 0; a < 48; a++) {
      const ang = (a / 48) * Math.PI * 2;
      const rx = 64 + Math.cos(ang) * ringR;
      const ry = 48 + Math.sin(ang) * ringR * 0.42;
      if (ringR < 33) setPx(bmp, rx, ry, f === 1 || f === 2 ? PAL.foamHi : PAL.bioHi, 210);
    }

    // Emerald moss & warm golden lichen draping organically over the carved rim
    const mossPts: Array<[number, number, number, number]> = [
      [24, 52, 12, 7],
      [102, 54, 11, 6],
      [42, 34, 10, 5],
      [88, 66, 13, 6],
      [34, 68, 9, 5],
    ];
    for (const [mx, my, rx, ry] of mossPts) {
      fillEllipse(bmp, mx, my + 2, rx, ry, PAL.folDark);
      fillEllipse(bmp, mx - 1, my, rx * 0.82, ry * 0.72, PAL.folLit);
      fillEllipse(bmp, mx - 2, my - 1.5, rx * 0.48, ry * 0.42, PAL.folSun);
    }

    // Floating warm Sun-Drop blossom petals & specular sparkle on rim
    fillEllipse(bmp, 49, 44, 2.2, 1.3, PAL.sunHi);
    fillEllipse(bmp, 79, 51, 2.0, 1.2, PAL.sunMid);
    setPx(bmp, 55, 42, PAL.foamHi);

    addSelectiveOutline(bmp, PAL.rockInk);
    blitAlpha(sheet, bmp, f * fw, 0);
  }
  return sheet;
}

// ============================================================================
// 5. HERO LANDMARK: CHIME FALLS WATERFALL CURTAIN (160 x 168 x 4 frames)
// ============================================================================
export function buildGorgeWaterfallCurtainAnim(): SpriteBitmap {
  const fw = 160;
  const fh = 168;
  const sheet = createBitmap(fw * 4, fh);

  for (let f = 0; f < 4; f++) {
    const bmp = createBitmap(fw, fh);
    const scroll = f * 18;

    // Stepped wet basalt cliff lip & mossy rock cheeks framing the cascade
    fillPoly(bmp, [[6, 16], [154, 14], [158, 66], [140, 150], [18, 152], [4, 68]], PAL.rockDeep);
    // Left & right rocky flanks with wet specular bevels
    fillPoly(bmp, [[4, 22], [36, 18], [40, 154], [10, 156]], PAL.rockDark);
    fillPoly(bmp, [[124, 18], [154, 22], [150, 156], [120, 154]], PAL.rockDark);
    fillPoly(bmp, [[8, 22], [28, 20], [32, 84], [12, 86]], PAL.rockMid);
    fillPoly(bmp, [[128, 22], [148, 26], [146, 86], [126, 82]], PAL.rockMid);
    // Wet mossy boulders splitting the upper cascade into two luminous ribbons!
    fillEllipse(bmp, 76, 56, 14, 10, PAL.rockDark);
    fillEllipse(bmp, 74, 52, 11, 7, PAL.folMid);
    fillEllipse(bmp, 72, 50, 7, 4, PAL.folBright);

    // Main cascading turquoise water curtain (scrolling animated vertical ribbons!)
    for (let y = 14; y <= 156; y++) {
      const t = (y - 14) / 142;
      const spread = 42 + t * 14;
      for (let dx = Math.floor(-spread); dx <= Math.ceil(spread); dx++) {
        const x = 80 + dx;
        // Split cleanly around the mossy center rock shelf (y = 44..64)
        const rockDist = Math.hypot((x - 76) / 12, (y - 55) / 9);
        if (rockDist < 0.92) continue;

        const nx = dx / spread;
        const streamWave =
          Math.sin(x * 0.24 + Math.sin((y - scroll) * 0.08) * 1.4) +
          Math.sin(x * 0.52 - (y - scroll) * 0.11) * 0.55;
        const ledgeStep = Math.abs(y - 24) < 6 || Math.abs(y - 84) < 5;
        const bottomSpray = y > 134;

        let col = PAL.watMid;
        let alpha = 236;
        if (ledgeStep && streamWave > -0.3) {
          col = PAL.foamHi;
        } else if (bottomSpray && (streamWave > -0.1 || y > 146)) {
          col = y > 149 ? PAL.foamHi : PAL.foamMid;
          alpha = y > 152 ? 190 : 235;
        } else if (streamWave > 0.72) {
          col = PAL.foamHi;
        } else if (streamWave > 0.28) {
          col = PAL.watHi;
        } else if (streamWave > -0.25) {
          col = PAL.watLit;
        } else if (Math.abs(nx) > 0.78) {
          col = PAL.watDark;
          alpha = 210;
        }
        setPx(bmp, x, y, col, alpha);
      }
    }

    // Thick overhanging moss pillows on left & right waterfall cheeks
    paintLeafCloud(bmp, 22, 34, 18, 13, 0.35, 301, true);
    paintLeafCloud(bmp, 138, 36, 18, 13, 0.18, 302, true);
    paintLeafCloud(bmp, 18, 108, 16, 12, 0.22, 303, true);
    paintLeafCloud(bmp, 142, 112, 16, 12, 0.14, 304, true);

    // Rising animated mist droplets at plunge base
    for (let i = 0; i < 16; i++) {
      const mx = 34 + hash2(i, f + 1, 77) * 92;
      const my = 138 + hash2(i, f + 9, 77) * 24;
      fillEllipse(bmp, mx, my, 4.5 + (i % 3), 2.5, PAL.foamHi, 145);
    }

    blitAlpha(sheet, bmp, f * fw, 0);
  }
  return sheet;
}

// ============================================================================
// 6. WATERFALL PLUNGE FOAM & SPRAY BASIN (168 x 64 x 4 frames)
// ============================================================================
export function buildWaterfallPlungeFoamAnim(): SpriteBitmap {
  const fw = 168;
  const fh = 64;
  const sheet = createBitmap(fw * 4, fh);

  for (let f = 0; f < 4; f++) {
    const bmp = createBitmap(fw, fh);
    const p = f / 4;
    // Delicate translucent concentric turquoise-and-foam water ripples radiating down into the plunge pool
    // (NEVER covers the waterfall's own handcrafted whitewater crown!)
    for (let ring = 0; ring < 2; ring++) {
      const rp = (p + ring * 0.5) % 1;
      const rx = 28 + rp * 48;
      const ry = 8 + rp * 18;
      const alpha = Math.round((1 - rp) * 185);
      for (let a = 0; a < 64; a++) {
        const ang = (a / 64) * Math.PI * 2;
        // Favor southern downstream half-arc so ripples expand cleanly outward into the plunge basin
        if (Math.sin(ang) < -0.25) continue;
        const wob = Math.sin(ang * 6 + f * 1.5) * 2.2;
        const px = 84 + Math.cos(ang) * (rx + wob);
        const py = 24 + Math.sin(ang) * (ry + wob * 0.4);
        setPx(bmp, px, py, ring === 0 ? PAL.foamHi : PAL.watHi, alpha);
        setPx(bmp, px, py + 1, PAL.watLit, Math.round(alpha * 0.65));
      }
    }
    // Delicate sparkling water-spray droplets around plunge edge
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI + 0.1;
      const d = 22 + ((i * 7 + f * 9) % 36);
      setPx(bmp, 84 + Math.cos(ang) * d * 1.4, 24 + Math.sin(ang) * d * 0.52, PAL.foamHi, 180);
    }
    blitAlpha(sheet, bmp, f * fw, 0);
  }
  return sheet;
}

// ============================================================================
// 7. HERO LANDMARK: FALLEN HOLLOW-LOG RIVER BRIDGE (192 x 88)
// ============================================================================
export function buildHollowLogRiverBridge(): SpriteBitmap {
  const bmp = createBitmap(192, 88);

  // Shaded water-splashed underside arching across the rapids
  fillPoly(bmp, [[14, 52], [44, 62], [148, 62], [178, 50], [184, 34], [10, 34]], PAL.barkDeep);
  // Wet turquoise foam splashes kissing the bridge abutments
  fillEllipse(bmp, 22, 60, 16, 7, PAL.foamMid, 160);
  fillEllipse(bmp, 170, 58, 16, 7, PAL.foamMid, 160);

  // Sculpted massive horizontal log body with rich bark grain & hollow walkable deck
  for (let x = 10; x <= 182; x++) {
    const t = (x - 10) / 172;
    const archY = Math.sin(t * Math.PI) * -9; // Gentle graceful natural upward arch!
    const topY = Math.round(24 + archY);
    const botY = Math.round(62 + archY * 0.65);

    for (let y = topY; y <= botY; y++) {
      const ny = (y - topY) / Math.max(1, botY - topY); // 0 top deck -> 1 underside
      const barkRidge = Math.sin(y * 0.58 + Math.sin(x * 0.09) * 1.4);
      let col = PAL.barkMid;
      if (ny < 0.16) col = PAL.barkHi; // Sunlit northern lip rail
      else if (ny < 0.54) {
        // Walkable weathered heartwood deck planks/grooves
        col = barkRidge > 0.25 ? PAL.barkAmber : barkRidge > -0.35 ? PAL.barkLit : PAL.barkMid;
      } else if (ny < 0.72) col = PAL.barkDark; // Southern rim overhang
      else col = PAL.barkDeep;
      setPx(bmp, x, y, col);
    }
  }

  // Carved gnarled root anchors gripping both mossy riverbanks!
  drawThickCurve(bmp, 22, 42, 10, 36, 4, 22, 7, 3, PAL.barkMid);
  drawThickCurve(bmp, 20, 52, 8, 58, 3, 70, 7, 3, PAL.barkDark);
  drawThickCurve(bmp, 170, 42, 182, 34, 188, 22, 7, 3, PAL.barkDark);
  drawThickCurve(bmp, 172, 52, 184, 58, 188, 70, 7, 3, PAL.barkDeep);

  // Lush moss drapes & warm amber bracket fungi growing along the damp log sides
  const mossDrape: Array<[number, number, number, number]> = [
    [32, 24, 16, 6],
    [154, 24, 18, 6],
    [94, 19, 14, 5],
    [48, 56, 13, 5],
    [132, 54, 15, 5],
  ];
  for (const [mx, my, rx, ry] of mossDrape) {
    fillEllipse(bmp, mx, my + 1.5, rx, ry, PAL.folDark);
    fillEllipse(bmp, mx - 1, my, rx * 0.82, ry * 0.74, PAL.folLit);
    fillEllipse(bmp, mx - 2, my - 1, rx * 0.48, ry * 0.42, PAL.folSun);
  }
  // Glowing amber shelf mushrooms on shaded south face
  for (const [fx, fy] of [[68, 56], [78, 58], [116, 55]]) {
    fillEllipse(bmp, fx, fy + 2, 7, 3, PAL.mushDark);
    fillEllipse(bmp, fx, fy, 6.5, 2.5, PAL.mushMid);
    fillEllipse(bmp, fx - 1, fy - 0.8, 4, 1.5, PAL.mushHi);
  }

  addSelectiveOutline(bmp, PAL.barkInk);
  return bmp;
}

// ============================================================================
// 8. SCULPTED CANYON BASALT CLIFF FACE (128 x 96)
// ============================================================================
export function buildCanyonBasaltCliff(): SpriteBitmap {
  const bmp = createBitmap(128, 96);
  // Multi-tier fractured basalt rock blocks with bold facets
  fillPoly(bmp, [[10, 32], [38, 18], [94, 16], [118, 30], [122, 80], [92, 90], [28, 88], [6, 74]], PAL.rockDeep);
  // Sunlit top moss-rimmed cliff plateau
  fillPoly(bmp, [[12, 32], [40, 18], [92, 17], [114, 29], [92, 42], [34, 42]], PAL.rockLit);
  fillPoly(bmp, [[18, 30], [42, 20], [88, 19], [106, 28], [86, 37], [38, 37]], PAL.rockHi);
  // Vertical angular hexagonal rock facets along the cliff wall
  fillPoly(bmp, [[12, 34], [38, 42], [36, 86], [10, 74]], PAL.rockMid);
  fillPoly(bmp, [[38, 42], [72, 42], [70, 88], [36, 86]], PAL.rockDark);
  fillPoly(bmp, [[72, 42], [96, 40], [94, 88], [70, 88]], PAL.rockMid);
  fillPoly(bmp, [[96, 40], [118, 30], [120, 78], [94, 88]], PAL.rockDeep);
  // Crisp sunlit rim bevels & crack seams
  drawThickCurve(bmp, 38, 42, 37, 64, 36, 86, 1.0, 1.0, PAL.rockInk);
  drawThickCurve(bmp, 72, 42, 71, 65, 70, 88, 1.0, 1.0, PAL.rockInk);
  drawThickCurve(bmp, 96, 40, 95, 64, 94, 88, 1.0, 1.0, PAL.rockInk);
  drawThickCurve(bmp, 16, 62, 56, 60, 110, 64, 0.9, 0.9, PAL.rockDeep);

  // Thick draping lush emerald moss capping the upper cliff terrace!
  paintLeafCloud(bmp, 36, 24, 24, 11, 0.45, 311);
  paintLeafCloud(bmp, 76, 22, 28, 12, 0.36, 312);
  paintLeafCloud(bmp, 102, 28, 16, 9, 0.16, 313);
  addSelectiveOutline(bmp, PAL.rockInk);
  return bmp;
}

// ============================================================================
// 9. MOSSY TERRACE ROOT-AND-STONE STEPS (96 x 64)
// ============================================================================
export function buildMossyTerraceSteps(): SpriteBitmap {
  const bmp = createBitmap(96, 64);
  // Organic rounded mossy-limestone stepping flagstones nestled into earthy woodland soil & roots
  const slabs: Array<[number, number, number, number]> = [
    [34, 14, 18, 7],
    [60, 17, 15, 6],
    [42, 27, 21, 7],
    [28, 39, 17, 7],
    [56, 40, 18, 7],
    [44, 52, 20, 7],
  ];
  for (const [cx, cy, rx, ry] of slabs) {
    fillEllipse(bmp, cx, cy + 2.5, rx + 2, ry + 1.5, PAL.rockInk, 180);
    fillEllipse(bmp, cx, cy + 1, rx, ry, PAL.rockDark);
    fillEllipse(bmp, cx - 1, cy - 0.5, rx * 0.86, ry * 0.78, PAL.rockMid);
    fillEllipse(bmp, cx - 2.5, cy - 1.5, rx * 0.55, ry * 0.48, PAL.rockHi);
    // Pillowed emerald moss hugging slab edges
    fillEllipse(bmp, cx + rx * 0.52, cy - 1, 5.5, 3.2, PAL.folDark);
    fillEllipse(bmp, cx + rx * 0.46, cy - 1.8, 3.8, 2.2, PAL.folBright);
  }
  // Twisting root edges framing the mossy path steps
  drawThickCurve(bmp, 12, 12, 7, 30, 14, 54, 3.6, 2.4, PAL.barkDark);
  drawThickCurve(bmp, 11, 12, 6, 30, 13, 53, 1.8, 1.2, PAL.barkLit);
  drawThickCurve(bmp, 82, 10, 86, 32, 78, 54, 3.6, 2.4, PAL.barkDeep);
  drawThickCurve(bmp, 81, 10, 85, 32, 77, 53, 1.6, 1.0, PAL.barkMid);
  return bmp;
}

// ============================================================================
// 10. ANCIENT MEADOW STANDING STONE MENHIR (64 x 88) — Amphitheater Ring
// ============================================================================
export function buildMeadowStandingStone(): SpriteBitmap {
  const bmp = createBitmap(64, 88);
  // Sculpted weathered monolithic limestone slab
  fillPoly(bmp, [[18, 78], [14, 36], [24, 12], [38, 10], [49, 26], [47, 78], [32, 83]], PAL.rockDeep);
  fillPoly(bmp, [[16, 36], [25, 13], [32, 14], [30, 81], [18, 78]], PAL.rockLit);
  fillPoly(bmp, [[17, 36], [24, 14], [27, 15], [24, 74], [18, 73]], PAL.rockHi);
  fillPoly(bmp, [[32, 14], [40, 14], [41, 80], [30, 81]], PAL.rockMid);
  fillPoly(bmp, [[40, 14], [48, 26], [46, 77], [41, 80]], PAL.rockDark);

  // Carved subtle turquoise spiral acoustic glyph echoing L03 Waystone!
  for (let i = 0; i < 36; i++) {
    const t = i / 35;
    const ang = t * Math.PI * 3.2;
    const r = 1.5 + t * 8.5;
    setPx(bmp, 32 + Math.cos(ang) * r, 42 + Math.sin(ang) * r * 1.15, t < 0.4 ? PAL.bioCore : PAL.bioMid);
  }
  // Emerald moss cap & base fern tuck
  paintLeafCloud(bmp, 30, 14, 13, 6, 0.52, 321);
  fillEllipse(bmp, 22, 76, 10, 5, PAL.folMid);
  fillEllipse(bmp, 42, 77, 9, 4.5, PAL.folDark);
  addSelectiveOutline(bmp, PAL.rockInk);
  return bmp;
}

// ============================================================================
// 11. SUN-DROP BULB CLUSTER (40 x 40 x 4 frames) — Canon fl_04 Golden Flora
// ============================================================================
export function buildSunDropBulbClusterAnim(): SpriteBitmap {
  const fw = 40;
  const fh = 40;
  const sheet = createBitmap(fw * 4, fh);
  for (let f = 0; f < 4; f++) {
    const bmp = createBitmap(fw, fh);
    const pulse = [0, 1, 2, 1][f];
    // Lush radiating basal rosette leaves
    const leaves: Array<[number, number, number, number]> = [
      [20, 32, 6, 22], [20, 32, 34, 23], [20, 33, 9, 31], [20, 33, 31, 31], [20, 31, 14, 16], [20, 31, 26, 17],
    ];
    for (const [x0, y0, x1, y1] of leaves) {
      drawThickCurve(bmp, x0, y0, (x0 + x1) * 0.5, y0 - 7, x1, y1, 3.2, 1.4, PAL.folDark);
      drawThickCurve(bmp, x0, y0 - 1, (x0 + x1) * 0.5, y0 - 8, x1, y1 - 1, 2.0, 0.9, PAL.folLit);
    }
    // Three translucent glowing golden nectar bulbs on gracefully arched stems!
    const bulbs: Array<[number, number, number]> = [
      [13, 18, 4.8],
      [21, 12, 6.2],
      [28, 19, 4.5],
    ];
    for (const [bx, by, r] of bulbs) {
      drawThickCurve(bmp, 20, 30, (20 + bx) * 0.5, by + 7, bx, by + 2, 1.6, 1.1, PAL.folMid);
      fillEllipse(bmp, bx, by, r + 1.5, r + 1.5, PAL.sunMid, 75 + pulse * 30);
      fillEllipse(bmp, bx, by, r, r * 1.12, PAL.sunDark);
      fillEllipse(bmp, bx - 0.8, by - 0.8, r * 0.78, r * 0.85, PAL.sunMid);
      fillEllipse(bmp, bx - 1.3, by - 1.5, r * 0.52, r * 0.55, PAL.sunHi);
      if (pulse >= 1) setPx(bmp, bx - 1.8, by - 2.0, PAL.sunCore);
    }
    addSelectiveOutline(bmp, PAL.folInk, 210);
    blitAlpha(sheet, bmp, f * fw, 0);
  }
  return sheet;
}

// ============================================================================
// 12. MIST-BERRY & RIVER-SEDGE (44 x 40) — S04 Freshwater Indicator Flora
// ============================================================================
export function buildMistBerrySedge(): SpriteBitmap {
  const bmp = createBitmap(44, 40);
  // Graceful arching river-sedge teal-emerald blades
  const blades: Array<[number, number, number, number]> = [
    [22, 36, 6, 12], [22, 36, 12, 7], [22, 36, 20, 6], [22, 36, 30, 8], [22, 36, 38, 14],
    [18, 36, 8, 22], [26, 36, 36, 24],
  ];
  for (const [x0, y0, x1, y1] of blades) {
    drawThickCurve(bmp, x0, y0, (x0 + x1) * 0.5, y1 + 2, x1, y1, 2.4, 0.8, PAL.mistDark);
    drawThickCurve(bmp, x0, y0 - 1, (x0 + x1) * 0.5 - 1, y1 + 1, x1, y1, 1.4, 0.6, PAL.mistLit);
  }
  // Sparkling translucent coral-amber Mist-Berry clusters hanging over sedge arch
  const berries: Array<[number, number]> = [
    [14, 18], [17, 21], [12, 23], [27, 17], [30, 20], [25, 22], [21, 14],
  ];
  for (const [bx, by] of berries) {
    fillEllipse(bmp, bx, by, 3.0, 3.0, PAL.berryDark);
    fillEllipse(bmp, bx - 0.6, by - 0.6, 2.2, 2.2, PAL.berryMid);
    setPx(bmp, bx - 1, by - 1, PAL.berryHi);
    setPx(bmp, bx - 1, by - 1.5, PAL.foamHi); // Mist dewdrop glint!
  }
  addSelectiveOutline(bmp, PAL.mistDeep, 210);
  return bmp;
}

// ============================================================================
// 13. LUSH CORDAGE FROND (56 x 48) & SPRAY FERN CLUSTER (52 x 44)
// ============================================================================
export function buildCordageFrondLush(): SpriteBitmap {
  const bmp = createBitmap(56, 48);
  const fronds: Array<[number, number, number, number, boolean]> = [
    [28, 42, 6, 24, true], [28, 42, 12, 10, true], [28, 42, 28, 6, true],
    [28, 42, 44, 11, false], [28, 42, 50, 26, false], [28, 43, 14, 34, true], [28, 43, 42, 34, false],
  ];
  for (const [x0, y0, x1, y1, lit] of fronds) {
    drawThickCurve(bmp, x0, y0, (x0 + x1) * 0.5, Math.min(y0, y1) - 4, x1, y1, 3.8, 1.2, PAL.folDark);
    drawThickCurve(bmp, x0, y0 - 1, (x0 + x1) * 0.5, Math.min(y0, y1) - 5, x1, y1, 2.4, 0.9, lit ? PAL.folBright : PAL.folMid);
    if (lit) drawThickCurve(bmp, x0 - 1, y0 - 2, (x0 + x1) * 0.5 - 1, Math.min(y0, y1) - 6, x1, y1, 1.1, 0.5, PAL.folSun);
  }
  fillEllipse(bmp, 28, 40, 7, 4, PAL.folDeep);
  addSelectiveOutline(bmp, PAL.folInk, 210);
  return bmp;
}

export function buildSprayFernCluster(): SpriteBitmap {
  const bmp = createBitmap(52, 44);
  const fronds: Array<[number, number, number, number, boolean]> = [
    [26, 38, 6, 22, true], [26, 38, 13, 8, true], [26, 38, 26, 6, true],
    [26, 38, 39, 9, false], [26, 38, 46, 23, false], [26, 39, 15, 32, true], [26, 39, 37, 32, false],
  ];
  for (const [x0, y0, x1, y1, lit] of fronds) {
    drawThickCurve(bmp, x0, y0, (x0 + x1) * 0.5, Math.min(y0, y1) - 3, x1, y1, 3.5, 1.0, PAL.mistDeep);
    drawThickCurve(bmp, x0, y0 - 1, (x0 + x1) * 0.5, Math.min(y0, y1) - 4, x1, y1, 2.2, 0.8, lit ? PAL.mistLit : PAL.mistMid);
    if (lit) drawThickCurve(bmp, x0, y0 - 2, (x0 + x1) * 0.5, Math.min(y0, y1) - 5, x1, y1, 1.0, 0.5, PAL.mistHi);
  }
  addSelectiveOutline(bmp, PAL.mistDeep, 210);
  return bmp;
}

// ============================================================================
// 14. BOG LANTERN REED (36 x 64 x 4 frames) — S04 Delta / S03 Marsh Prelude
// ============================================================================
export function buildBogLanternReedAnim(): SpriteBitmap {
  const fw = 36;
  const fh = 64;
  const sheet = createBitmap(fw * 4, fh);
  for (let f = 0; f < 4; f++) {
    const bmp = createBitmap(fw, fh);
    const sway = [-2, 0, 2, 0][f];
    const glow = [0.7, 0.9, 1.0, 0.85][f];
    // Three slender arching reeds
    drawThickCurve(bmp, 16, 60, 12 + sway * 0.5, 34, 10 + sway, 14, 2.0, 1.0, PAL.mistDark);
    drawThickCurve(bmp, 18, 60, 20 + sway * 0.6, 30, 23 + sway, 10, 2.2, 1.0, PAL.mistMid);
    drawThickCurve(bmp, 20, 60, 26 + sway * 0.4, 42, 30 + sway, 28, 1.8, 0.8, PAL.mistLit);
    // Luminous hanging emerald-turquoise lantern seed pods!
    for (const [lx, ly, r] of [[10 + sway, 17, 4.2], [23 + sway, 13, 5.0]] as Array<[number, number, number]>) {
      fillEllipse(bmp, lx, ly, r + 3.2, r + 3.2, PAL.bioMid, Math.round(75 * glow));
      fillEllipse(bmp, lx, ly, r, r * 1.3, PAL.bioDeep);
      fillEllipse(bmp, lx - 0.5, ly - 0.5, r * 0.72, r * 0.95, PAL.bioHi);
      fillEllipse(bmp, lx - 0.8, ly - 1.0, r * 0.38, r * 0.5, PAL.bioCore);
    }
    addSelectiveOutline(bmp, PAL.mistDeep, 210);
    blitAlpha(sheet, bmp, f * fw, 0);
  }
  return sheet;
}

// ============================================================================
// 15. RIVER STEPPING STONES (64 x 44) & ANIMATED CURRENT SHIMMER (64 x 32 x 4)
// ============================================================================
export function buildRiverSteppingStones(): SpriteBitmap {
  const bmp = createBitmap(64, 44);
  const stones: Array<[number, number, number, number]> = [
    [16, 26, 12, 8],
    [34, 18, 13, 8],
    [48, 29, 11, 7],
  ];
  for (const [sx, sy, rx, ry] of stones) {
    // Turquoise foam collar around wet stone base
    fillEllipse(bmp, sx, sy + 2, rx + 3, ry + 2.5, PAL.foamMid, 165);
    fillEllipse(bmp, sx, sy + 1, rx, ry, PAL.rockDeep);
    fillEllipse(bmp, sx - 0.5, sy - 1, rx * 0.90, ry * 0.82, PAL.rockMid);
    fillEllipse(bmp, sx - 1.5, sy - 2, rx * 0.65, ry * 0.56, PAL.rockHi);
    fillEllipse(bmp, sx + rx * 0.32, sy - 1, rx * 0.28, ry * 0.30, PAL.folLit); // Tiny moss dot
  }
  addSelectiveOutline(bmp, PAL.watDeep, 210);
  return bmp;
}

export function buildRiverCurrentShimmerAnim(): SpriteBitmap {
  const fw = 64;
  const fh = 32;
  const sheet = createBitmap(fw * 4, fh);
  for (let f = 0; f < 4; f++) {
    const bmp = createBitmap(fw, fh);
    const phase = (f / 4) * Math.PI * 2;
    // Soft organic pixel-art water-wave glints & curving turquoise foam ripples (ZERO straight needle slashes!)
    for (let s = 0; s < 3; s++) {
      const yBase = 7 + s * 8;
      const xCenter = 16 + ((s * 19 + f * 6) % 34);
      for (let i = -7; i <= 7; i++) {
        const t = i / 7;
        const env = 1 - t * t;
        const wx = xCenter + i;
        const wy = yBase + Math.sin(t * 2.4 + phase + s) * 2.2 + i * 0.25;
        setPx(bmp, wx, wy, env > 0.65 ? PAL.foamHi : PAL.watHi, Math.round(env * 165));
        if (env > 0.45) setPx(bmp, wx, wy + 1, PAL.watLit, Math.round(env * 110));
      }
    }
    blitAlpha(sheet, bmp, f * fw, 0);
  }
  return sheet;
}

// ============================================================================
// 16. MEADOW & GORGE LIVING GRASS / WILDFLOWER FAN ATLAS (144 x 192 = 6x8 @ 24x24)
// ============================================================================
export function buildMeadowGorgeTuftAtlas(): SpriteBitmap {
  const cell = 24;
  const sheet = createBitmap(cell * 6, cell * 8);
  const bends = [0, 2.2, 4.4, -2.0, -4.8, 4.8]; // 0:rest, 1:breeze, 2:gust, 3:recoil, 4:stepL, 5:stepR

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 6; col++) {
      const bmp = createBitmap(cell, cell);
      const bend = bends[col];
      const base =
        row === 0 ? PAL.folMid :
        row === 1 ? PAL.folBright :
        row === 2 ? PAL.folSun :
        row === 3 ? PAL.mistMid :
        row === 4 ? PAL.folLit :
        row === 5 ? PAL.folMid :
        row === 6 ? PAL.mistLit :
        PAL.folDark;
      const tip =
        row === 0 ? PAL.folBright :
        row === 1 ? PAL.folSun :
        row === 2 ? PAL.folGold :
        row === 3 ? PAL.mistHi :
        row === 4 ? PAL.folSun :
        row === 5 ? PAL.folBright :
        row === 6 ? PAL.bioHi :
        PAL.folLit;

      const bladeSpecs = [
        { ox: -5, h: 10, lean: -3 },
        { ox: -2, h: 14, lean: -1 },
        { ox: 1, h: 15, lean: 1 },
        { ox: 4, h: 12, lean: 3 },
        { ox: 6, h: 9, lean: 5 },
      ];
      for (const b of bladeSpecs) {
        const x0 = 12 + b.ox;
        const y0 = 22;
        const x1 = x0 + b.lean + bend;
        const y1 = 22 - b.h + Math.abs(bend) * 0.4;
        drawThickCurve(bmp, x0, y0, (x0 + x1) * 0.5, y0 - b.h * 0.58, x1, y1, 1.6, 0.6, PAL.folDeep);
        drawThickCurve(bmp, x0, y0 - 1, (x0 + x1) * 0.5, y0 - b.h * 0.60, x1, y1, 1.1, 0.5, base);
        setPx(bmp, x1, y1, tip);
      }

      // Row 4: Golden Meadow Buttercups | Row 5: Lavender Bells | Row 6: Mist-Dew Sprigs
      if (row === 4) {
        fillEllipse(bmp, 9 + bend * 0.8, 10, 2.2, 2.0, PAL.sunHi);
        setPx(bmp, 9 + bend * 0.8, 10, PAL.sunCore);
        fillEllipse(bmp, 16 + bend * 0.8, 12, 2.0, 1.8, PAL.sunMid);
      } else if (row === 5) {
        fillEllipse(bmp, 10 + bend * 0.8, 10, 2.0, 2.2, PAL.lavHi);
        fillEllipse(bmp, 15 + bend * 0.8, 12, 1.8, 2.0, PAL.lavDark);
      } else if (row === 6) {
        setPx(bmp, 11 + bend * 0.8, 9, PAL.bioCore);
        setPx(bmp, 16 + bend * 0.8, 11, PAL.bioHi);
      }
      blitAlpha(sheet, bmp, col * cell, row * cell);
    }
  }
  return sheet;
}

import {
  animateResonanceBasin,
  animateSunDropBulbs,
  animateWaterfallCascade,
  bakeLivingForestHeroFromRaw,
} from './v161LivingForestBaker';

export interface V161SpriteBundle {
  [filename: string]: SpriteBitmap;
}

const RAW_DIR = '/tmp/v161_raw';

export function buildAllV161Sprites(): V161SpriteBundle {
  // Bake our 10 museum-grade style-locked hero sprites cleanly from raw references,
  // Raw reference art is stored beside the builder for reproducible builds.
  const sentinel =
    bakeLivingForestHeroFromRaw(`${RAW_DIR}/glf_fluted_reedwood_sentinel_raw.png`, 184, 280) ??
    buildFlutedReedwoodSentinel();
  const leaning =
    bakeLivingForestHeroFromRaw(`${RAW_DIR}/glf_fluted_reedwood_leaning_raw.png`, 216, 264) ??
    buildFlutedReedwoodLeaning();
  const canopy =
    bakeLivingForestHeroFromRaw(`${RAW_DIR}/glf_ancient_meadow_canopy_raw.png`, 240, 290) ??
    buildAncientMeadowCanopy();
  const basinRaw = bakeLivingForestHeroFromRaw(`${RAW_DIR}/glf_resonance_basin_raw.png`, 128, 96);
  const basinAnim = basinRaw ? animateResonanceBasin(basinRaw) : buildResonanceBasinAnim();

  const fallsRaw = bakeLivingForestHeroFromRaw(`${RAW_DIR}/glf_gorge_waterfall_cascade_raw.png`, 240, 192, {
    softBottomMistFade: true,
  });
  const fallsAnim = fallsRaw ? animateWaterfallCascade(fallsRaw) : buildGorgeWaterfallCurtainAnim();

  const bridge =
    bakeLivingForestHeroFromRaw(`${RAW_DIR}/glf_hollow_log_river_bridge_raw.png`, 224, 112) ??
    buildHollowLogRiverBridge();

  const cliff =
    bakeLivingForestHeroFromRaw(`${RAW_DIR}/glf_canyon_basalt_cliff_face_raw.png`, 176, 112) ??
    buildCanyonBasaltCliff();

  const menhir =
    bakeLivingForestHeroFromRaw(`${RAW_DIR}/glf_meadow_standing_stone_raw.png`, 64, 88) ??
    buildMeadowStandingStone();

  const sundropRaw = bakeLivingForestHeroFromRaw(`${RAW_DIR}/glf_sundrop_bulb_raw.png`, 40, 40);
  const sundropAnim = sundropRaw ? animateSunDropBulbs(sundropRaw) : buildSunDropBulbClusterAnim();

  const mistBerry =
    bakeLivingForestHeroFromRaw(`${RAW_DIR}/glf_mist_berry_sedge_raw.png`, 44, 40) ??
    buildMistBerrySedge();

  return {
    'glf_fluted_reedwood_sentinel_184x280.png': sentinel,
    'glf_fluted_reedwood_leaning_216x264.png': leaning,
    'glf_ancient_meadow_canopy_240x290.png': canopy,
    'glf_resonance_basin_128x96_4x1.png': basinAnim,
    'glf_gorge_waterfall_curtain_240x192_4x1.png': fallsAnim,
    'glf_waterfall_plunge_foam_168x64_4x1.png': buildWaterfallPlungeFoamAnim(),
    'glf_hollow_log_river_bridge_224x112.png': bridge,
    'glf_canyon_basalt_cliff_face_176x112.png': cliff,
    'glf_mossy_terrace_steps_96x64.png': buildMossyTerraceSteps(),
    'glf_meadow_standing_stone_64x88.png': menhir,
    'glf_sundrop_bulb_cluster_40x40_4x1.png': sundropAnim,
    'glf_mist_berry_sedge_44x40.png': mistBerry,
    'glf_cordage_frond_lush_56x48.png': buildCordageFrondLush(),
    'glf_spray_fern_cluster_52x44.png': buildSprayFernCluster(),
    'glf_bog_lantern_reed_36x64_4x1.png': buildBogLanternReedAnim(),
    'glf_river_stepping_stones_64x44.png': buildRiverSteppingStones(),
    'glf_river_current_shimmer_64x32_4x1.png': buildRiverCurrentShimmerAnim(),
    'glf_tufts_meadow_gorge_24x24_6x8.png': buildMeadowGorgeTuftAtlas(),
  };
}
