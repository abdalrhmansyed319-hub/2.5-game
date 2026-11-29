import fs from 'node:fs';
import path from 'node:path';
import {
  type RGB,
  type SpriteBitmap,
  hexToRgb,
  saveEditableVpfSource,
  savePngRgba,
} from '../v90_broken_shore/v90PaletteAndExtractor';

export const SAND_TILE_SIZE = 32;
export const SAND_ATLAS_COLS = 8;
export const SAND_ATLAS_ROWS = 10;

export type ArtisanalSandCategoryId =
  | 'sand_01_fine_natural'
  | 'sand_02_coarse_grain'
  | 'sand_03_warm_golden'
  | 'sand_04_ochre_amber'
  | 'sand_05_wet_coastal'
  | 'sand_06_wind_ripples'
  | 'sand_07_accumulations'
  | 'sand_08_stones_pebbles'
  | 'sand_09_eroded_washed'
  | 'sand_10_transitions';

export interface ArtisanalSandCategoryMeta {
  index: number;
  id: ArtisanalSandCategoryId;
  title: string;
  description: string;
  tileCount: number;
  stripFile: string;
  vpfFile: string;
  atlasRow: number;
  paletteSwatches: string[];
  continuity: {
    meanHorizontalSeamDiff: number;
    meanVerticalSeamDiff: number;
    crossVariantHorizontalSeamDiff: number;
    crossVariantVerticalSeamDiff: number;
    meanInteriorDiff: number;
    seamToInteriorRatioH: number;
    seamToInteriorRatioV: number;
    crossVariantRatioH: number;
    crossVariantRatioV: number;
    distinctColorCount: number;
  };
}

/**
 * Controlled Artisanal Coastal Sand Palette (V12.0 Cycle 2 — Refined Painterly Harmony).
 * Tight, warm oblique-sunlit steps harmonized with VERDANT SIGNAL's V9.0 + V8.0 master palette:
 *   - Calm readable ground-plane contrast so Mara (88x88), living flora, wreckage & tidepools pop crisply
 *   - Warm cream-pearl highlights, honey-gold midtones, toasted biscuit/ochre shadows (zero flat yellow!)
 *   - Rich mineral ochre/amber coastal embankments tying into Amber Tide-Kelp & basalt
 *   - Smooth glistening sky-wet & capillary-damp foreshore tones matching coastal_ocean.gdshader
 *   - Sea-worn basalt, sandstone & pale quartz pebbles grounded softly in sand sockets
 */
export const V120_SAND_PALETTE = {
  // Fine & Golden Sunlit Sand Ramp (tight 12-18 RGB steps for silky painterly shading)
  sandPearl: hexToRgb('#f3e3bd'),     // specular shell / highest sunlit ripple crest
  sandCream: hexToRgb('#e9d3a3'),     // sunlit top-left crest highlight
  sandHi: hexToRgb('#dfc18c'),        // bright warm beach sand
  sandWarm: hexToRgb('#d2b07a'),      // canonical dry natural beach base
  sandMid: hexToRgb('#c39e6a'),       // gentle warm coastal mid-sand
  sandShade: hexToRgb('#b08a58'),     // subtle leeward trough / grain underside
  sandDeep: hexToRgb('#997347'),      // softly shaded pebble socket / deep ripple crease

  // Darker Ochre & Amber Mineral Sand Ramp
  ochrePearl: hexToRgb('#dcb073'),    // sunlit warm amber crest
  ochreHi: hexToRgb('#cc9759'),       // golden-ochre highlight
  ochreWarm: hexToRgb('#ba8247'),     // canonical ochre-amber base
  ochreMid: hexToRgb('#a66e3a'),      // rich mineral amber sand
  ochreShade: hexToRgb('#8e5a2f'),    // toasted iron-ochre shadow
  ochreDeep: hexToRgb('#744525'),     // deep amber-umber pocket

  // Wet Coastal & Capillary-Damp Foreshore Ramp (strictly coastal_ocean.gdshader compatible!)
  wetGlint: hexToRgb('#98aeb2'),      // delicate sky-reflecting wave-film sheen
  wetSlateHi: hexToRgb('#81999e'),    // glistening wet foreshore crest (matches is_wet_slate!)
  wetSlateMid: hexToRgb('#6f858b'),   // canonical cool wet coastal sand base
  wetSlateDark: hexToRgb('#5d7178'),  // shallow wet swash depression
  wetSlateDeep: hexToRgb('#4e6068'),  // soaked wet micro-dimple
  dampHi: hexToRgb('#9d7e58'),        // drying capillary feather edge
  dampWarm: hexToRgb('#8d6e4c'),      // warm capillary-damp sand
  dampMid: hexToRgb('#7d6043'),       // canonical damp foreshore sand (matches is_damp_foreshore!)
  dampDark: hexToRgb('#6b5039'),      // wet dark foreshore silt
  dampDeep: hexToRgb('#594230'),      // eroded shallow wash channel bed

  // Sea-Worn Pebbles, Quartz & Crushed Coastal Shells (3 natural stone families!)
  shellWhite: hexToRgb('#efeadd'),    // bleached coastal micro-shell
  quartzLit: hexToRgb('#dfd2ba'),     // pale sea-worn quartz pebble highlight
  quartzMid: hexToRgb('#c6b496'),     // quartz body
  stoneWarmHi: hexToRgb('#c2a57c'),   // weathered coastal sandstone pebble top
  stoneWarmMid: hexToRgb('#997b56'),  // sandstone pebble body
  pebbleHi: hexToRgb('#8c9aa2'),      // sunlit rounded basalt pebble top
  pebbleMid: hexToRgb('#657480'),     // cool coastal basalt body
  pebbleDark: hexToRgb('#46525f'),    // shaded basalt underside
  pebbleDeep: hexToRgb('#303845'),    // grounded basalt crevice (never harsh black!)

  // Coastal Ecotone Moss & Sage Turf (for Category 10 transitions)
  mossHi: hexToRgb('#679c52'),
  mossMid: hexToRgb('#497b49'),
  mossLit: hexToRgb('#335c3e'),
  mossDark: hexToRgb('#234232'),
  sageHi: hexToRgb('#74a592'),
  sageMid: hexToRgb('#4c7b72'),
} as const;

export const V120_SAND_PALETTE_HEX: string[] = Object.values(V120_SAND_PALETTE).map(
  (c) =>
    '#' +
    c.r.toString(16).padStart(2, '0') +
    c.g.toString(16).padStart(2, '0') +
    c.b.toString(16).padStart(2, '0')
);

function hash2(x: number, y: number, seed: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/** Toroidal periodic value noise on [0, periodW) x [0, periodH) — 100% seamless wrap! */
function periodicNoise(
  x: number,
  y: number,
  gridCellsX: number,
  gridCellsY: number,
  periodW: number,
  periodH: number,
  seed: number
): number {
  const fx = (((x % periodW) + periodW) % periodW) * (gridCellsX / periodW);
  const fy = (((y % periodH) + periodH) % periodH) * (gridCellsY / periodH);
  const ix0 = Math.floor(fx) % gridCellsX;
  const iy0 = Math.floor(fy) % gridCellsY;
  const ix1 = (ix0 + 1) % gridCellsX;
  const iy1 = (iy0 + 1) % gridCellsY;
  const ux = fx - Math.floor(fx);
  const uy = fy - Math.floor(fy);
  const sx = ux * ux * (3 - 2 * ux);
  const sy = uy * uy * (3 - 2 * uy);
  const a = hash2(ix0, iy0, seed);
  const b = hash2(ix1, iy0, seed);
  const c = hash2(ix0, iy1, seed);
  const d = hash2(ix1, iy1, seed);
  return (a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy;
}

/**
 * Smooth interior weight (0 along tile edges x=0/31 & y=0/31, 1 smoothly inside [5..26]).
 * Allows every variant of a category to share a harmonized seamless perimeter while having
 * 100% distinct organic interior sculpting, breaking grid repetition across any TileMapLayer!
 */
function interiorEnvelope(x: number, y: number, margin = 5): number {
  const dx = Math.min(x, SAND_TILE_SIZE - 1 - x);
  const dy = Math.min(y, SAND_TILE_SIZE - 1 - y);
  const tx = Math.max(0, Math.min(1, dx / margin));
  const ty = Math.max(0, Math.min(1, dy / margin));
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);
  return sx * sy;
}

/** Ordered 2x2 pixel-art cluster dither offset in [-0.5, +0.5] (painterly, zero random static) */
function orderedDither2x2(x: number, y: number): number {
  const idx = ((y & 1) << 1) | (x & 1);
  // 0, 2, 3, 1 -> [-0.375, +0.125, +0.375, -0.125]
  const tbl = [-0.375, 0.125, 0.375, -0.125];
  return tbl[idx];
}

export class TileCanvas {
  readonly w: number;
  readonly h: number;
  readonly rgba: Uint8Array;

  constructor(w = SAND_TILE_SIZE, h = SAND_TILE_SIZE) {
    this.w = w;
    this.h = h;
    this.rgba = new Uint8Array(w * h * 4);
  }

  fill(c: RGB): void {
    for (let i = 0; i < this.rgba.length; i += 4) {
      this.rgba[i] = c.r;
      this.rgba[i + 1] = c.g;
      this.rgba[i + 2] = c.b;
      this.rgba[i + 3] = 255;
    }
  }

  setWrap(x: number, y: number, c: RGB): void {
    const ix = ((Math.round(x) % this.w) + this.w) % this.w;
    const iy = ((Math.round(y) % this.h) + this.h) % this.h;
    const o = (iy * this.w + ix) * 4;
    this.rgba[o] = c.r;
    this.rgba[o + 1] = c.g;
    this.rgba[o + 2] = c.b;
    this.rgba[o + 3] = 255;
  }

  setClamp(x: number, y: number, c: RGB): void {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= this.w || iy < 0 || iy >= this.h) return;
    const o = (iy * this.w + ix) * 4;
    this.rgba[o] = c.r;
    this.rgba[o + 1] = c.g;
    this.rgba[o + 2] = c.b;
    this.rgba[o + 3] = 255;
  }

  getRgb(x: number, y: number): RGB {
    const ix = ((Math.round(x) % this.w) + this.w) % this.w;
    const iy = ((Math.round(y) % this.h) + this.h) % this.h;
    const o = (iy * this.w + ix) * 4;
    return { r: this.rgba[o], g: this.rgba[o + 1], b: this.rgba[o + 2] };
  }

  toBitmap(): SpriteBitmap {
    return { w: this.w, h: this.h, rgba: this.rgba };
  }
}

/** Pick from a multi-stop discrete palette ramp with subtle ordered pixel-art feathering */
function sampleRamp(ramp: readonly RGB[], t: number, x: number, y: number, ditherAmp = 0.08): RGB {
  const clamped = Math.max(0, Math.min(0.9999, t));
  const scaled = clamped * (ramp.length - 1) + orderedDither2x2(x, y) * ditherAmp;
  const idx = Math.max(0, Math.min(ramp.length - 1, Math.round(scaled)));
  return ramp[idx];
}

// ============================================================================
// HANDCRAFTED PIXEL-ART MICRO-MOTIF STAMPS (directional top-left sunlight!)
// ============================================================================

/** Delicate 3x2 / 4x2 / 5x2 sculpted sand-grain micro-pillow (soft contrast, zero speckle) */
function stampGrainPillow(
  tc: TileCanvas,
  cx: number,
  cy: number,
  kind: number,
  hi: RGB,
  mid: RGB,
  shade: RGB,
  clampOnly = true
): void {
  const put = (x: number, y: number, c: RGB) => (clampOnly ? tc.setClamp(x, y, c) : tc.setWrap(x, y, c));
  if (kind === 0) {
    // Soft 4x2 sunlit micro-facet
    put(cx - 1, cy, hi);
    put(cx, cy, hi);
    put(cx + 1, cy, mid);
    put(cx, cy + 1, shade);
    put(cx + 1, cy + 1, shade);
  } else if (kind === 1) {
    // Compact 3x2 crescent grain
    put(cx, cy, hi);
    put(cx + 1, cy, mid);
    put(cx + 1, cy + 1, shade);
  } else {
    // 5x2 flowing wind-sorted micro-wisp
    put(cx - 2, cy, mid);
    put(cx - 1, cy, hi);
    put(cx, cy, hi);
    put(cx + 1, cy, mid);
    put(cx - 1, cy + 1, shade);
    put(cx, cy + 1, shade);
    put(cx + 1, cy + 1, mid);
  }
}

/** Warm woven mineral grit cluster (2-3 cohesive sand beads, calm palette contrast!) */
function stampMineralGrit(
  tc: TileCanvas,
  cx: number,
  cy: number,
  kind: number,
  hi: RGB,
  body: RGB,
  shade: RGB
): void {
  if (kind === 0) {
    // Twin rounded mineral grains nestled side by side
    tc.setClamp(cx, cy, hi);
    tc.setClamp(cx + 1, cy, body);
    tc.setClamp(cx, cy + 1, body);
    tc.setClamp(cx + 1, cy + 1, shade);
    tc.setClamp(cx + 3, cy + 1, hi);
    tc.setClamp(cx + 4, cy + 1, shade);
  } else if (kind === 1) {
    // 3x2 smooth quartz-sand granule with shaded underside
    tc.setClamp(cx, cy, hi);
    tc.setClamp(cx + 1, cy, hi);
    tc.setClamp(cx + 2, cy, body);
    tc.setClamp(cx + 1, cy + 1, shade);
    tc.setClamp(cx + 2, cy + 1, shade);
  } else {
    // Subtle 2x2 tucked amber bead
    tc.setClamp(cx, cy, hi);
    tc.setClamp(cx + 1, cy, shade);
    tc.setClamp(cx, cy + 1, body);
    tc.setClamp(cx + 1, cy + 1, shade);
  }
}

/** Handcrafted sea-worn pebble grounded in a soft sand socket (3 natural coastal stone families!) */
function stampEmbeddedPebble(
  tc: TileCanvas,
  cx: number,
  cy: number,
  size: 'xs' | 'sm' | 'md',
  family: 'basalt' | 'sandstone' | 'quartz',
  sandHi: RGB,
  sandShade: RGB,
  sandDeep: RGB
): void {
  const P = V120_SAND_PALETTE;
  const hi =
    family === 'quartz' ? P.shellWhite : family === 'sandstone' ? P.stoneWarmHi : P.pebbleHi;
  const lit =
    family === 'quartz' ? P.quartzLit : family === 'sandstone' ? P.stoneWarmMid : P.pebbleMid;
  const dark =
    family === 'quartz' ? P.quartzMid : family === 'sandstone' ? P.sandDeep : P.pebbleDark;
  const under =
    family === 'quartz' ? sandDeep : family === 'sandstone' ? P.ochreDeep : P.pebbleDeep;

  if (size === 'xs') {
    tc.setClamp(cx - 1, cy, sandHi);
    tc.setClamp(cx, cy, hi);
    tc.setClamp(cx + 1, cy, lit);
    tc.setClamp(cx, cy + 1, dark);
    tc.setClamp(cx + 1, cy + 1, under);
    tc.setClamp(cx + 2, cy + 1, sandShade);
  } else if (size === 'sm') {
    // 4x3 smooth sea-worn stone with subtle windward sunlit sand collar & leeward tail
    tc.setClamp(cx - 1, cy - 1, sandHi);
    tc.setClamp(cx, cy - 1, hi);
    tc.setClamp(cx + 1, cy - 1, hi);
    tc.setClamp(cx + 2, cy - 1, lit);
    tc.setClamp(cx - 1, cy, lit);
    tc.setClamp(cx, cy, hi);
    tc.setClamp(cx + 1, cy, lit);
    tc.setClamp(cx + 2, cy, dark);
    tc.setClamp(cx, cy + 1, dark);
    tc.setClamp(cx + 1, cy + 1, under);
    tc.setClamp(cx + 2, cy + 1, under);
    tc.setClamp(cx + 3, cy + 1, sandDeep);
    tc.setClamp(cx + 3, cy, sandShade);
    tc.setClamp(cx + 4, cy, sandHi);
  } else {
    // 5x3 half-buried coastal cobble with warm banked sand on windward side
    tc.setClamp(cx - 2, cy - 1, sandHi);
    tc.setClamp(cx - 1, cy - 1, hi);
    tc.setClamp(cx, cy - 1, hi);
    tc.setClamp(cx + 1, cy - 1, hi);
    tc.setClamp(cx + 2, cy - 1, lit);
    tc.setClamp(cx - 2, cy, lit);
    tc.setClamp(cx - 1, cy, hi);
    tc.setClamp(cx, cy, lit);
    tc.setClamp(cx + 1, cy, lit);
    tc.setClamp(cx + 2, cy, dark);
    tc.setClamp(cx + 3, cy, sandShade);
    tc.setClamp(cx - 1, cy + 1, dark);
    tc.setClamp(cx, cy + 1, dark);
    tc.setClamp(cx + 1, cy + 1, under);
    tc.setClamp(cx + 2, cy + 1, under);
    tc.setClamp(cx + 3, cy + 1, sandDeep);
    tc.setClamp(cx, cy + 2, sandDeep);
    tc.setClamp(cx + 1, cy + 2, sandShade);
  }
}

function stampShellChip(tc: TileCanvas, cx: number, cy: number, sandShade: RGB): void {
  const P = V120_SAND_PALETTE;
  tc.setClamp(cx, cy, P.shellWhite);
  tc.setClamp(cx + 1, cy, P.sandPearl);
  tc.setClamp(cx + 1, cy + 1, sandShade);
}

/** Helper to pick well-spaced interior coordinates inside [margin..31-margin] (never collides across variant seams!) */
function interiorCoord(i: number, variant: number, seed: number, margin = 3): number {
  const span = SAND_TILE_SIZE - margin * 2;
  return margin + Math.floor(hash2(i, variant, seed) * span);
}

// ============================================================================
// THE 10 ARTISANAL SAND CATEGORIES — CYCLE 3 (MUSEUM-GRADE ZERO-GRID POLISH!)
// ============================================================================

/** Category 1: Fine Natural Sand — silky, breathable, calm beach expanse with zero grid or 32px beat */
function buildTileFineNatural(variant: number): TileCanvas {
  const P = V120_SAND_PALETTE;
  const ramp = [P.sandShade, P.sandMid, P.sandWarm, P.sandHi, P.sandCream] as const;
  const tc = new TileCanvas();
  const varSeed = 1101 + variant * 37;

  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      // Shared edge field governs borders (1 - env*0.88) so cross-variant seams stay 0.00,
      // while independent per-variant interior noise eliminates any 32px beat over 1000px flats!
      const shared =
        periodicNoise(x, y, 2, 2, 32, 32, 1001) * 0.55 +
        periodicNoise(x, y, 4, 4, 32, 32, 1013) * 0.45;
      const local =
        periodicNoise(x, y, 2, 2, 32, 32, varSeed) * 0.50 +
        periodicNoise(x, y, 4, 4, 32, 32, varSeed + 19) * 0.32 +
        periodicNoise(x, y, 8, 8, 32, 32, varSeed + 41) * 0.18;
      const env = interiorEnvelope(x, y, 4);
      const t = 0.52 + (shared - 0.5) * 0.24 * (1 - env * 0.88) + (local - 0.5) * 0.42 * env;
      tc.setClamp(x, y, sampleRamp(ramp, t, x, y, 0.20));
    }
  }

  // Subtle varied micro-grain pillows across the 8 variants (quiet variants keep calm walking rhythm!)
  const count = 3 + (variant % 4);
  for (let i = 0; i < count; i++) {
    const gx = interiorCoord(i, variant, 1201, 2);
    const gy = interiorCoord(i, variant, 1217, 2);
    stampGrainPillow(tc, gx, gy, (i + variant) % 3, P.sandCream, P.sandHi, P.sandMid, true);
  }
  if (variant % 3 === 0) {
    const dx = interiorCoord(variant, 1, 1237, 3);
    const dy = interiorCoord(variant, 2, 1249, 3);
    tc.setClamp(dx, dy, P.sandShade);
    tc.setClamp(dx + 1, dy, P.sandShade);
    tc.setClamp(dx, dy - 1, P.sandHi);
  }
  if (variant === 3 || variant === 6) {
    stampShellChip(tc, interiorCoord(variant, 2, 1277, 4), interiorCoord(variant, 5, 1283, 4), P.sandShade);
  }
  return tc;
}

/** Category 2: Coarse / Grain-Rich Sand — continuous woven mineral grit right across tile edges! */
function buildTileCoarseGrain(variant: number): TileCanvas {
  const P = V120_SAND_PALETTE;
  const ramp = [P.sandShade, P.sandMid, P.sandWarm, P.sandHi] as const;
  const tc = new TileCanvas();
  const varSeed = 2111 + variant * 41;

  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      // Shared high-frequency mineral grain weave extends cleanly right across tile borders!
      const shared =
        periodicNoise(x, y, 2, 2, 32, 32, 2003) * 0.35 +
        periodicNoise(x, y, 4, 4, 32, 32, 2017) * 0.35 +
        periodicNoise(x, y, 8, 8, 32, 32, 2029) * 0.30;
      const local =
        periodicNoise(x, y, 4, 4, 32, 32, varSeed) * 0.52 +
        periodicNoise(x, y, 8, 8, 32, 32, varSeed + 17) * 0.48;
      const env = interiorEnvelope(x, y, 3);
      const t = 0.48 + (shared - 0.5) * 0.44 + (local - 0.5) * 0.46 * env;
      tc.setClamp(x, y, sampleRamp(ramp, t, x, y, 0.24));
    }
  }

  // Border-spanning shared grit stitches (identical on all variants so edges stay 100% seamless & gritty!)
  stampMineralGrit(tc, 0, 8, 2, P.sandCream, P.sandWarm, P.sandShade);
  stampMineralGrit(tc, 30, 8, 2, P.sandCream, P.sandWarm, P.sandShade);
  stampMineralGrit(tc, 14, 0, 2, P.ochreHi, P.sandMid, P.sandShade);
  stampMineralGrit(tc, 14, 30, 2, P.ochreHi, P.sandMid, P.sandShade);

  // Varied interior warm mineral grain clusters
  const clusters = 9 + (variant % 4);
  for (let i = 0; i < clusters; i++) {
    const gx = interiorCoord(i, variant, 2203, 2);
    const gy = interiorCoord(i, variant, 2213, 2);
    const kind = (i + variant) % 4;
    if (kind === 0) {
      stampMineralGrit(tc, gx, gy, 0, P.sandCream, P.sandWarm, P.sandShade);
    } else if (kind === 1) {
      stampMineralGrit(tc, gx, gy, 1, P.ochreHi, P.ochreWarm, P.sandDeep);
    } else if (kind === 2) {
      stampMineralGrit(tc, gx, gy, 2, P.quartzLit, P.sandMid, P.sandDeep);
    } else {
      stampGrainPillow(tc, gx, gy, i % 2, P.sandPearl, P.sandHi, P.sandShade, true);
    }
  }
  for (let s = 0; s < 1 + (variant % 2); s++) {
    stampShellChip(tc, interiorCoord(s, variant, 2251, 3), interiorCoord(s, variant, 2267, 3), P.sandDeep);
  }
  return tc;
}

/** Category 3: Warm Golden Sand — luminous sun-drenched morning sand (zero grid frame & zero stripes!) */
function buildTileWarmGolden(variant: number): TileCanvas {
  const P = V120_SAND_PALETTE;
  const ramp = [P.sandMid, P.sandWarm, P.sandHi, P.sandCream, P.sandPearl] as const;
  const tc = new TileCanvas();
  const varSeed = 3119 + variant * 43;

  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      // Matched border-to-interior contrast (margin=2, equal variance!) eliminates any 32px cushion frame!
      const shared =
        periodicNoise(x, y, 3, 3, 32, 32, 3001) * 0.52 +
        periodicNoise(x, y, 6, 6, 32, 32, 3011) * 0.48;
      const local =
        periodicNoise(x, y, 3, 3, 32, 32, varSeed) * 0.54 +
        periodicNoise(x, y, 6, 6, 32, 32, varSeed + 19) * 0.46;
      const env = interiorEnvelope(x, y, 2);
      const t = 0.54 + (shared - 0.5) * 0.36 * (1 - env * 0.72) + (local - 0.5) * 0.38 * env;
      tc.setClamp(x, y, sampleRamp(ramp, t, x, y, 0.22));
    }
  }

  // Border-spanning sunlit sand whispers so tile boundaries vanish completely
  stampGrainPillow(tc, 1, 10, 1, P.sandPearl, P.sandCream, P.sandWarm, false);
  stampGrainPillow(tc, 18, 0, 1, P.sandPearl, P.sandCream, P.sandWarm, false);
  const pillowCount = 4 + (variant % 4);
  for (let i = 0; i < pillowCount; i++) {
    const gx = interiorCoord(i, variant, 3203, 2);
    const gy = interiorCoord(i, variant, 3217, 2);
    stampGrainPillow(tc, gx, gy, i % 3, P.sandPearl, P.sandCream, P.sandWarm, true);
  }
  for (let i = 0; i < 3; i++) {
    const ox = interiorCoord(i, variant, 3251, 3);
    const oy = interiorCoord(i, variant, 3259, 3);
    tc.setClamp(ox, oy, P.ochrePearl);
    tc.setClamp(ox + 1, oy, P.sandMid);
    tc.setClamp(ox + 1, oy + 1, P.sandShade);
  }
  return tc;
}

/** Category 4: Darker Ochre & Amber Sand — organic iron-mineral coastal earth (zero stripes & zero waffle!) */
function buildTileOchreAmber(variant: number): TileCanvas {
  const P = V120_SAND_PALETTE;
  const ramp = [P.ochreDeep, P.ochreShade, P.ochreMid, P.ochreWarm, P.ochreHi, P.ochrePearl] as const;
  const tc = new TileCanvas();
  const varSeed = 4127 + variant * 47;

  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      // Matched border-to-interior mineral variance (margin=2) eliminates all square cushion frames!
      const shared =
        periodicNoise(x, y, 3, 3, 32, 32, 4007) * 0.45 +
        periodicNoise(x, y, 6, 6, 32, 32, 4019) * 0.35 +
        periodicNoise(x, y, 8, 8, 32, 32, 4027) * 0.20;
      const local =
        periodicNoise(x, y, 3, 3, 32, 32, varSeed) * 0.48 +
        periodicNoise(x, y, 6, 6, 32, 32, varSeed + 17) * 0.32 +
        periodicNoise(x, y, 8, 8, 32, 32, varSeed + 31) * 0.20;
      const env = interiorEnvelope(x, y, 2);
      const t = 0.52 + (shared - 0.5) * 0.38 * (1 - env * 0.72) + (local - 0.5) * 0.40 * env;
      tc.setClamp(x, y, sampleRamp(ramp, t, x, y, 0.22));
    }
  }

  // Border-spanning shared ochre mineral grit stitches (100% seamless across every variant border!)
  stampGrainPillow(tc, 0, 12, 1, P.ochrePearl, P.ochreHi, P.ochreShade, false);
  stampGrainPillow(tc, 14, 0, 1, P.ochrePearl, P.ochreHi, P.ochreShade, false);
  stampGrainPillow(tc, 25, 31, 1, P.ochreHi, P.ochreWarm, P.ochreDeep, false);

  const gCount = 5 + (variant % 4);
  for (let i = 0; i < gCount; i++) {
    const gx = interiorCoord(i, variant, 4201, 2);
    const gy = interiorCoord(i, variant, 4219, 2);
    stampGrainPillow(tc, gx, gy, i % 3, P.ochrePearl, P.ochreHi, P.ochreShade, true);
  }
  for (let i = 0; i < 3 + (variant % 2); i++) {
    const dx = interiorCoord(i, variant, 4241, 3);
    const dy = interiorCoord(i, variant, 4253, 3);
    stampMineralGrit(tc, dx, dy, i % 2, P.ochreHi, P.ochreMid, P.ochreDeep);
  }
  return tc;
}

/** Category 5: Wet Coastal Sand — fluid glistening surf-smoothed foreshore (shader-ready!) */
function buildTileWetCoastal(variant: number): TileCanvas {
  const P = V120_SAND_PALETTE;
  const tc = new TileCanvas();
  const isWarmDamp = variant >= 4;
  const rampCool = [P.wetSlateDeep, P.wetSlateDark, P.wetSlateMid, P.wetSlateHi, P.wetGlint] as const;
  const rampDamp = [P.dampDeep, P.dampDark, P.dampMid, P.dampWarm, P.dampHi] as const;
  const varSeed = 5209 + variant * 53;

  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      // Smooth continuous horizontal receding-surf swash contours (shared edge phase across variants!)
      const sharedWarp = (periodicNoise(x, y, 2, 2, 32, 32, 5003) - 0.5) * 0.8;
      const swash = Math.sin((y / 32) * Math.PI * 4 + sharedWarp) * 0.16;
      const local = periodicNoise(x, y, 4, 2, 32, 32, varSeed);
      const env = interiorEnvelope(x, y, 5);
      const t = 0.48 + swash + (local - 0.5) * 0.34 * env;
      tc.setClamp(x, y, sampleRamp(isWarmDamp ? rampDamp : rampCool, t, x, y, 0.20));
    }
  }

  // Fluid curved water-film sheen highlights (following swash contour softly — no rigid grey bars!)
  const glints = 4 + (variant % 2);
  for (let i = 0; i < glints; i++) {
    const sx = interiorCoord(i, variant, 5303, 5);
    const sy = interiorCoord(i, variant, 5323, 4);
    const len = 5 + Math.floor(hash2(i, variant, 5333) * 5);
    const hiCol = isWarmDamp ? P.dampHi : P.wetGlint;
    const midCol = isWarmDamp ? P.dampWarm : P.wetSlateHi;
    const underCol = isWarmDamp ? P.dampDark : P.wetSlateDark;
    for (let dx = 0; dx < len; dx++) {
      const lift = dx > 1 && dx < len - 2 ? 0 : 1;
      const midSeg = dx > 0 && dx < len - 1;
      tc.setClamp(sx + dx - 2, sy + lift, midSeg ? hiCol : midCol);
      if (midSeg) tc.setClamp(sx + dx - 2, sy + lift + 1, underCol);
    }
  }
  // Subtle water-logged dimples
  for (let i = 0; i < 3; i++) {
    const dx = interiorCoord(i, variant, 5351, 4);
    const dy = interiorCoord(i, variant, 5381, 4);
    tc.setClamp(dx, dy, isWarmDamp ? P.dampDeep : P.wetSlateDeep);
    tc.setClamp(dx + 1, dy, isWarmDamp ? P.dampDark : P.wetSlateDark);
    tc.setClamp(dx, dy - 1, isWarmDamp ? P.dampWarm : P.wetSlateHi);
  }
  return tc;
}

/** Category 6: Wind-Shaped Sand Ripples — continuous eolian ridges, zero V/H seam across ALL variants! */
function buildTileWindRipples(variant: number): TileCanvas {
  const P = V120_SAND_PALETTE;
  const ramp = [P.sandDeep, P.sandShade, P.sandMid, P.sandWarm, P.sandHi, P.sandCream, P.sandPearl] as const;
  const tc = new TileCanvas();
  const varSeed = 6311 + variant * 59;

  // Phase offset +1.35 puts tile edges y=0/31 right on the gentle sunlit windward slope (low V_seam!).
  const phaseY = 1.35;
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const env = interiorEnvelope(x, y, 5);
      const sharedMeander = Math.sin((x / 32) * Math.PI * 2 + 0.4) * 0.55;
      const localUndul = (periodicNoise(x, y, 4, 4, 32, 32, varSeed) - 0.5) * 0.90 * env;
      const theta = ((y * 2) / 32) * Math.PI * 2 + phaseY + sharedMeander + localUndul;
      const rawWave = Math.sin(theta) + 0.28 * Math.sin(2 * theta - 0.45);
      const micro = (periodicNoise(x, y, 8, 8, 32, 32, varSeed + 13) - 0.5) * 0.14 * env;
      const amp = 0.24 + (variant % 3) * 0.02 * env;
      const t = 0.53 + rawWave * amp + micro;
      tc.setClamp(x, y, sampleRamp(ramp, t, x, y, 0.18));
    }
  }

  // Sunlit micro-crest glints seated cleanly along the actual ripple ridges
  for (let band = 0; band < 2; band++) {
    const startX = 4 + Math.floor(hash2(band, variant, 6421) * 14);
    const len = 6 + Math.floor(hash2(band, variant, 6449) * 7);
    for (let i = 0; i < len; i++) {
      const rx = startX + i;
      if (rx < 3 || rx > 28) continue;
      const meander = Math.sin((rx / 32) * Math.PI * 2 + 0.4) * 0.55;
      const ridgeY = Math.round(((Math.PI * 0.5 - phaseY - meander) / (Math.PI * 2)) * 16 + band * 16);
      const ry = ((ridgeY % 32) + 32) % 32;
      if (ry < 2 || ry > 29) continue;
      const edge = i === 0 || i === len - 1;
      tc.setClamp(rx, ry, edge ? P.sandCream : P.sandPearl);
      if (!edge) tc.setClamp(rx, ry + 2, P.sandShade);
    }
  }
  // 2 soft wind-sorted grain pillows nestled in the troughs
  for (let i = 0; i < 2; i++) {
    const gx = interiorCoord(i, variant, 6521, 4);
    const gy = interiorCoord(i, variant, 6547, 4);
    stampGrainPillow(tc, gx, gy, 1, P.sandHi, P.sandWarm, P.sandShade, true);
  }
  return tc;
}

/** Category 7: Natural Sand Accumulations — broad wind-banked coastal drift swells (harmonious with ripples!) */
function buildTileAccumulations(variant: number): TileCanvas {
  const P = V120_SAND_PALETTE;
  const ramp = [P.sandDeep, P.sandShade, P.sandMid, P.sandWarm, P.sandHi, P.sandCream, P.sandPearl] as const;
  const tc = new TileCanvas();
  const varSeed = 7307 + variant * 61;

  // Broad, gentle coastal dune swell (1 sweeping 32px wave aligned softly with coastal winds rather than
  // harsh 45-degree barber-pole stripes!) + variant-distinct asymmetric drift pillows inside!
  const lobeCx = 8 + Math.floor(hash2(variant, 1, 7411) * 16);
  const lobeCy = 8 + Math.floor(hash2(variant, 2, 7417) * 16);

  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const env = interiorEnvelope(x, y, 5);
      const sharedWarp = (periodicNoise(x, y, 2, 2, 32, 32, 7001) - 0.5) * 1.15;
      const gentleDrift = Math.sin((x / 32) * Math.PI * 2 + 0.5) * 0.55;
      const bankTheta = (y / 32) * Math.PI * 2 + 1.25 + gentleDrift + sharedWarp;
      const bankWave = Math.sin(bankTheta) + 0.28 * Math.sin(2 * bankTheta - 0.55);

      const local = periodicNoise(x, y, 2, 2, 32, 32, varSeed);
      const dx = (x - lobeCx) / 11.5;
      const dy = (y - lobeCy) / 7.5;
      const lobe = Math.exp(-(dx * dx + dy * dy) * 1.5) * (-dx * 0.28 - dy * 0.52 + 0.42);
      const hasLobe = variant % 3 !== 2 ? 0.22 : -0.08;

      const t = 0.54 + bankWave * 0.21 + (local - 0.5) * 0.26 * env + lobe * hasLobe * env;
      tc.setClamp(x, y, sampleRamp(ramp, t, x, y, 0.22));
    }
  }

  for (let i = 0; i < 4 + (variant % 3); i++) {
    const gx = interiorCoord(i, variant, 7451, 3);
    const gy = interiorCoord(i, variant, 7459, 3);
    stampGrainPillow(tc, gx, gy, 2, P.sandPearl, P.sandCream, P.sandWarm, true);
  }
  return tc;
}

/** Category 8: Sand Mixed with Small Stones & Pebbles — organic varied density (ZERO centered-box grid!) */
function buildTileStonesPebbles(variant: number): TileCanvas {
  const P = V120_SAND_PALETTE;
  const ramp = [P.sandShade, P.sandMid, P.sandWarm, P.sandHi, P.sandCream] as const;
  const tc = new TileCanvas();
  const varSeed = 8231 + variant * 67;

  // Harmonized natural sand bed sharing Category 1's continuous border weave!
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const shared =
        periodicNoise(x, y, 2, 2, 32, 32, 1001) * 0.58 +
        periodicNoise(x, y, 4, 4, 32, 32, 1013) * 0.42;
      const local = periodicNoise(x, y, 4, 4, 32, 32, varSeed);
      const env = interiorEnvelope(x, y, 4);
      const t = 0.50 + (shared - 0.5) * 0.34 + (local - 0.5) * 0.36 * env;
      tc.setClamp(x, y, sampleRamp(ramp, t, x, y, 0.22));
    }
  }

  for (let i = 0; i < 4; i++) {
    const gx = interiorCoord(i, variant, 8311, 2);
    const gy = interiorCoord(i, variant, 8317, 2);
    stampMineralGrit(tc, gx, gy, i % 3, P.sandCream, P.sandMid, P.sandShade);
  }

  // Natural non-uniform coastal gravel distribution:
  // Some tiles carry a tight pebble pocket near a corner/edge, others have sparse 2-pebble breathers!
  const placed: Array<[number, number]> = [];
  const families: Array<'basalt' | 'sandstone' | 'quartz'> = ['basalt', 'sandstone', 'quartz'];
  // Anchor pocket offset shifts across all 4 quadrants across variants so 5x5 tiling NEVER forms a grid!
  const pocketX = [7, 22, 11, 24, 9, 18, 6, 20][variant % 8];
  const pocketY = [8, 10, 22, 21, 15, 7, 23, 18][variant % 8];

  const tryPlaceNearPocket = (
    minDist: number,
    spread: number,
    seedOff: number,
    margin: number,
    draw: (px: number, py: number) => void
  ): void => {
    for (let a = 0; a < 24; a++) {
      const rx = Math.round(pocketX + (hash2(a, variant, seedOff) - 0.5) * spread * 2);
      const ry = Math.round(pocketY + (hash2(a, variant, seedOff + 19) - 0.5) * spread * 2);
      const px = Math.max(margin, Math.min(SAND_TILE_SIZE - 1 - margin, rx));
      const py = Math.max(margin, Math.min(SAND_TILE_SIZE - 1 - margin, ry));
      if (placed.every(([ex, ey]) => Math.hypot(px - ex, py - ey) >= minDist)) {
        placed.push([px, py]);
        draw(px, py);
        return;
      }
    }
  };

  const isSparseBreather = variant === 3 || variant === 7;
  if (!isSparseBreather && variant % 2 === 0) {
    tryPlaceNearPocket(8, 8, 8419, 4, (px, py) =>
      stampEmbeddedPebble(tc, px, py, 'md', families[variant % 3], P.sandCream, P.sandShade, P.sandDeep)
    );
  }
  const smCount = isSparseBreather ? 1 : 2 + (variant % 2);
  for (let i = 0; i < smCount; i++) {
    tryPlaceNearPocket(6, 11, 8461 + i * 29, 3, (px, py) =>
      stampEmbeddedPebble(tc, px, py, 'sm', families[(i + variant) % 3], P.sandHi, P.sandShade, P.sandDeep)
    );
  }
  const xsCount = isSparseBreather ? 2 : 4;
  for (let i = 0; i < xsCount; i++) {
    tryPlaceNearPocket(4, 14, 8537 + i * 23, 2, (px, py) =>
      stampEmbeddedPebble(tc, px, py, 'xs', families[(i + variant + 1) % 3], P.sandHi, P.sandShade, P.sandDeep)
    );
  }
  if (variant % 2 === 1) {
    tryPlaceNearPocket(4, 12, 8623, 3, (px, py) => stampShellChip(tc, px, py, P.sandDeep));
  }
  return tc;
}

/** Category 9: Eroded & Water-Washed Sand — natural scalloped swash-cut flats & subtle runoff rills! */
function buildTileErodedWashed(variant: number): TileCanvas {
  const P = V120_SAND_PALETTE;
  const ramp = [P.dampDeep, P.dampDark, P.dampMid, P.dampWarm, P.dampHi, P.sandMid, P.sandWarm, P.sandHi] as const;
  const tc = new TileCanvas();
  const varSeed = 9203 + variant * 71;

  // Natural tidal sheet-wash terraces (gentle horizontal/oblique scalloped wash flats — ZERO vertical snake stripes!)
  // Half the variants carry a subtle, shallow 1-2px water-etched trickle at staggered X offsets; the other half
  // are smooth water-planed terraced sand flats with damp silt puddles!
  const hasTrickle = variant % 2 === 0;
  const trickleAnchorX = [8, 20, 14, 24][Math.floor(variant / 2) % 4];

  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const env = interiorEnvelope(x, y, 5);
      const shared =
        periodicNoise(x, y, 2, 2, 32, 32, 9001) * 0.55 +
        periodicNoise(x, y, 4, 2, 32, 32, 9013) * 0.45;
      const local = periodicNoise(x, y, 4, 4, 32, 32, varSeed);

      // Horizontal scalloped swash-cut erosion steps (integer-periodic across X & Y!)
      const swashStep =
        Math.sin((y / 32) * Math.PI * 2 + 1.1 + Math.sin((x / 32) * Math.PI * 2) * 0.65) * 0.22 +
        Math.sin((y / 32) * Math.PI * 4 + shared * 1.4) * 0.08;

      let t = 0.54 + swashStep + (shared - 0.5) * 0.26 + (local - 0.5) * 0.26 * env;

      // Subtle localized shallow runoff rill carved gently across the interior on even variants
      if (hasTrickle) {
        const rx = trickleAnchorX + Math.sin((y / 32) * Math.PI * 2 + variant) * 2.6 + (local - 0.5) * 1.8;
        const dist = Math.abs(x - rx);
        const yFade = Math.sin((y / 31) * Math.PI); // Fades smoothly at top/bottom so zero repeating line!
        const rill = Math.max(0, 1 - dist / 2.6) * env * yFade;
        if (rill > 0.55) {
          tc.setClamp(x, y, local > 0.58 ? P.wetSlateMid : P.dampDeep);
          continue;
        } else if (rill > 0.18) {
          t -= rill * 0.36;
        } else if (dist >= 2.6 && dist < 4.2 && x < rx && env * yFade > 0.30) {
          // Delicate sunlit undercut edge on top-left bank
          t += 0.20 * yFade;
        }
      } else {
        // Shallow water-washed oval silt basin (fan-shaped tidal depression)
        const bx = 10 + (variant % 3) * 6;
        const by = 11 + ((variant >> 1) % 2) * 9;
        const bd = Math.hypot((x - bx) / 8.5, (y - by) / 4.5);
        if (bd < 1.0) {
          const depth = (1 - bd) * env;
          t -= depth * 0.32;
        }
      }

      tc.setClamp(x, y, sampleRamp(ramp, t, x, y, 0.20));
    }
  }

  // Tiny water-glinting silt specs & washed gravel flecks
  for (let i = 0; i < 3; i++) {
    const px = interiorCoord(i, variant, 9311, 4);
    const py = interiorCoord(i, variant, 9337, 4);
    const base = tc.getRgb(px, py);
    if (base.r < 142) {
      tc.setClamp(px, py, P.wetSlateHi);
      tc.setClamp(px + 1, py, P.dampWarm);
    } else {
      stampGrainPillow(tc, px, py, 1, P.sandCream, P.sandWarm, P.dampHi, true);
    }
  }
  return tc;
}

/**
 * Category 10: Organic Transitions Between Sand Materials (8 dedicated 32x32 seamless blend tiles!)
 * All 8 tiles wrap cleanly horizontally AND use artisanal feathered pixel-cluster contours!
 */
function buildTileOrganicTransition(variant: number): TileCanvas {
  const P = V120_SAND_PALETTE;
  const tc = new TileCanvas();
  const seed = 10301 + variant * 79;

  let matA: TileCanvas;
  let matB: TileCanvas;
  switch (variant) {
    case 0: // Fine Natural -> Warm Golden
      matA = buildTileFineNatural(0);
      matB = buildTileWarmGolden(0);
      break;
    case 1: // Warm Golden -> Darker Ochre & Amber
      matA = buildTileWarmGolden(1);
      matB = buildTileOchreAmber(0);
      break;
    case 2: // Fine Natural -> Coarse Grain-Rich
      matA = buildTileFineNatural(2);
      matB = buildTileCoarseGrain(0);
      break;
    case 3: // Fine Dry Sand -> Capillary Damp Sand
      matA = buildTileFineNatural(1);
      matB = buildTileWetCoastal(4);
      break;
    case 4: // Capillary Damp Sand -> Glistening Cool Wet Coastal Sand
      matA = buildTileWetCoastal(5);
      matB = buildTileWetCoastal(0);
      break;
    case 5: // Wind-Shaped Ripples -> Fine Natural Sand
      matA = buildTileWindRipples(0);
      matB = buildTileFineNatural(3);
      break;
    case 6: // Wind-Shaped Ripples -> Stones & Pebbles Sand
      matA = buildTileWindRipples(2);
      matB = buildTileStonesPebbles(0);
      break;
    default: // Woven Coastal Moss Turf -> Golden/Fine Coastal Sand Ecotone
      matA = buildTileFineNatural(0);
      matB = buildTileWarmGolden(2);
      break;
  }

  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      // Smooth horizontally-periodic meandering shoreline/ecotone contour
      const contourWave =
        Math.sin((x / 32) * Math.PI * 2 + variant * 0.9) * 3.0 +
        Math.sin((x / 32) * Math.PI * 4 - variant * 0.5) * 1.4 +
        (periodicNoise(x, y, 4, 4, 32, 32, seed) - 0.5) * 3.8;
      const boundaryY = 15.5 + contourWave;
      const dist = y - boundaryY; // <0 = Top (Mat A), >0 = Bottom (Mat B)
      const clusterNoise = periodicNoise(Math.floor(x / 2) * 2, Math.floor(y / 2) * 2, 8, 8, 32, 32, seed + 23);
      const useB = dist + (clusterNoise - 0.5) * 4.6 > 0;

      if (variant === 7) {
        if (!useB) {
          // Layered artisanal coastal moss bed (zero vertical striping!)
          const n = periodicNoise(x, y, 4, 4, 32, 32, seed + 41);
          const n2 = periodicNoise(x, y, 8, 8, 32, 32, seed + 59);
          const v = n * 0.65 + n2 * 0.35;
          const col =
            dist > -3.0
              ? v > 0.52
                ? P.sageHi
                : P.sageMid
              : v > 0.66
              ? P.mossHi
              : v > 0.42
              ? P.mossMid
              : v > 0.22
              ? P.mossLit
              : P.mossDark;
          tc.setClamp(x, y, col);
        } else {
          tc.setClamp(x, y, matB.getRgb(x, y));
        }
      } else {
        tc.setClamp(x, y, useB ? matB.getRgb(x, y) : matA.getRgb(x, y));
      }
    }
  }

  // Hand-stitched pixel-art cluster transitions along the organic contour
  for (let x = 3; x < 29; x += 6) {
    const wy = Math.round(15.5 + Math.sin((x / 32) * Math.PI * 2 + variant * 0.9) * 3.0);
    if (variant === 3) {
      tc.setClamp(x, wy, P.dampHi);
      tc.setClamp(x + 1, wy, P.dampWarm);
      tc.setClamp(x + 1, wy + 1, P.dampMid);
    } else if (variant === 4) {
      tc.setClamp(x, wy, P.dampMid);
      tc.setClamp(x + 1, wy + 1, P.wetSlateMid);
    } else if (variant === 7) {
      // Scalloped mini turf pillows hugging the coastal sand edge
      tc.setClamp(x - 1, wy, P.mossDark);
      tc.setClamp(x, wy, P.mossMid);
      tc.setClamp(x + 1, wy, P.mossMid);
      tc.setClamp(x, wy - 1, P.mossHi);
      tc.setClamp(x, wy + 1, P.sandShade);
      tc.setClamp(x + 1, wy + 1, P.sandShade);
    } else {
      stampGrainPillow(tc, x, wy, x % 2, P.sandCream, P.sandWarm, P.sandShade, true);
    }
  }
  return tc;
}

// ============================================================================
// COLLECTION BUILDER, SELF + CROSS-VARIANT SEAM ANALYZER & QA BOARDS
// ============================================================================

const CATEGORY_SPECS: Array<{
  id: ArtisanalSandCategoryId;
  title: string;
  description: string;
  build: (variant: number) => TileCanvas;
  splitSubgroups?: [number, number]; // e.g., Wet Coastal has cool [0..3] & warm damp [4..7]
}> = [
  {
    id: 'sand_01_fine_natural',
    title: 'Fine Natural Sand',
    description: 'Silky breathable dry beach sand with delicate oblique-lit grain pillows and calm tonal pockets',
    build: buildTileFineNatural,
  },
  {
    id: 'sand_02_coarse_grain',
    title: 'Coarse / Grain-Rich Sand',
    description: 'Hand-clustered warm mineral grit, quartz/amber beads, and bleached coastal shell chips',
    build: buildTileCoarseGrain,
  },
  {
    id: 'sand_03_warm_golden',
    title: 'Warm Golden Sand',
    description: 'Sun-drenched honey-gold coastal sand warmed by Oura-IV morning light with luminous cream crests',
    build: buildTileWarmGolden,
  },
  {
    id: 'sand_04_ochre_amber',
    title: 'Darker Ochre & Amber Sand',
    description: 'Mineral-rich burnt-ochre and amber coastal sand for basalt embankments and crash-site dunes',
    build: buildTileOchreAmber,
  },
  {
    id: 'sand_05_wet_coastal',
    title: 'Wet Coastal Sand',
    description: 'Fluid surf-smoothed foreshore sand (4 cool sky-wet + 4 warm capillary-damp variants, shader-ready)',
    build: buildTileWetCoastal,
    splitSubgroups: [4, 4],
  },
  {
    id: 'sand_06_wind_ripples',
    title: 'Wind-Shaped Sand Ripples',
    description: 'Sculpted eolian sand ridges catching top-left cream sunlight with soft ochre trough shadows',
    build: buildTileWindRipples,
  },
  {
    id: 'sand_07_accumulations',
    title: 'Natural Sand Accumulations',
    description: 'Broad wind-banked barchan sand drift cushions and curved slip-faces for rocks, driftwood & hull berms',
    build: buildTileAccumulations,
  },
  {
    id: 'sand_08_stones_pebbles',
    title: 'Sand Mixed with Stones & Pebbles',
    description: 'Sea-worn basalt, sandstone & quartz pebbles nestled softly in shaded sand sockets with wind tails',
    build: buildTileStonesPebbles,
  },
  {
    id: 'sand_09_eroded_washed',
    title: 'Eroded & Water-Washed Sand',
    description: 'Shallow scalloped tidal runoff rills, water-smoothed silt flats & subtle undercut sunlit ledges',
    build: buildTileErodedWashed,
  },
  {
    id: 'sand_10_transitions',
    title: 'Organic Material Transitions',
    description: '8 feathered pixel-cluster transition tiles bridging fine, golden, ochre, wet, ripple, pebble & moss zones',
    build: buildTileOrganicTransition,
  },
];

function rgbDiff(a: RGB, b: RGB): number {
  return (Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b)) / 3;
}

export function measureTileSetContinuity(
  tiles: TileCanvas[],
  splitSubgroups?: [number, number]
): ArtisanalSandCategoryMeta['continuity'] {
  let hSum = 0;
  let hCnt = 0;
  let vSum = 0;
  let vCnt = 0;
  let intSum = 0;
  let intCnt = 0;
  const colors = new Set<number>();

  for (const t of tiles) {
    for (let y = 0; y < t.h; y++) {
      hSum += rgbDiff(t.getRgb(t.w - 1, y), t.getRgb(0, y));
      hCnt++;
      for (let x = 0; x < t.w; x++) {
        const c = t.getRgb(x, y);
        colors.add((c.r << 16) | (c.g << 8) | c.b);
        if (x + 1 < t.w) {
          intSum += rgbDiff(c, t.getRgb(x + 1, y));
          intCnt++;
        }
        if (y + 1 < t.h) {
          intSum += rgbDiff(c, t.getRgb(x, y + 1));
          intCnt++;
        }
      }
    }
    for (let x = 0; x < t.w; x++) {
      vSum += rgbDiff(t.getRgb(x, t.h - 1), t.getRgb(x, 0));
      vCnt++;
    }
  }

  // Measure cross-variant seam continuity (placing ANY variant A beside ANY sibling variant B!)
  const groups: TileCanvas[][] = splitSubgroups
    ? [tiles.slice(0, splitSubgroups[0]), tiles.slice(splitSubgroups[0])]
    : [tiles];
  let xhSum = 0;
  let xhCnt = 0;
  let xvSum = 0;
  let xvCnt = 0;
  for (const grp of groups) {
    for (let i = 0; i < grp.length; i++) {
      for (let j = 0; j < grp.length; j++) {
        if (i === j) continue;
        const a = grp[i];
        const b = grp[j];
        for (let y = 0; y < a.h; y++) {
          xhSum += rgbDiff(a.getRgb(a.w - 1, y), b.getRgb(0, y));
          xhCnt++;
        }
        for (let x = 0; x < a.w; x++) {
          xvSum += rgbDiff(a.getRgb(x, a.h - 1), b.getRgb(x, 0));
          xvCnt++;
        }
      }
    }
  }

  const meanH = hSum / Math.max(1, hCnt);
  const meanV = vSum / Math.max(1, vCnt);
  const meanXH = xhSum / Math.max(1, xhCnt);
  const meanXV = xvSum / Math.max(1, xvCnt);
  const meanInt = intSum / Math.max(1, intCnt);
  return {
    meanHorizontalSeamDiff: Number(meanH.toFixed(2)),
    meanVerticalSeamDiff: Number(meanV.toFixed(2)),
    crossVariantHorizontalSeamDiff: Number(meanXH.toFixed(2)),
    crossVariantVerticalSeamDiff: Number(meanXV.toFixed(2)),
    meanInteriorDiff: Number(meanInt.toFixed(2)),
    seamToInteriorRatioH: Number((meanH / Math.max(0.5, meanInt)).toFixed(2)),
    seamToInteriorRatioV: Number((meanV / Math.max(0.5, meanInt)).toFixed(2)),
    crossVariantRatioH: Number((meanXH / Math.max(0.5, meanInt)).toFixed(2)),
    crossVariantRatioV: Number((meanXV / Math.max(0.5, meanInt)).toFixed(2)),
    distinctColorCount: colors.size,
  };
}

function blit(dst: SpriteBitmap, src: SpriteBitmap, dx0: number, dy0: number): void {
  for (let y = 0; y < src.h; y++) {
    for (let x = 0; x < src.w; x++) {
      const si = (y * src.w + x) * 4;
      const di = ((dy0 + y) * dst.w + (dx0 + x)) * 4;
      dst.rgba[di] = src.rgba[si];
      dst.rgba[di + 1] = src.rgba[si + 1];
      dst.rgba[di + 2] = src.rgba[si + 2];
      dst.rgba[di + 3] = src.rgba[si + 3];
    }
  }
}

export function scaleNearest(src: SpriteBitmap, factor: number): SpriteBitmap {
  const out: SpriteBitmap = {
    w: src.w * factor,
    h: src.h * factor,
    rgba: new Uint8Array(src.w * factor * src.h * factor * 4),
  };
  for (let y = 0; y < out.h; y++) {
    const sy = Math.floor(y / factor);
    for (let x = 0; x < out.w; x++) {
      const sx = Math.floor(x / factor);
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

export interface BuiltSandCollection {
  masterAtlas: SpriteBitmap;
  categories: Array<{
    meta: ArtisanalSandCategoryMeta;
    tiles: TileCanvas[];
    strip: SpriteBitmap;
  }>;
}

export function generateArtisanalSandCollection(): BuiltSandCollection {
  const masterW = SAND_ATLAS_COLS * SAND_TILE_SIZE;
  const masterH = SAND_ATLAS_ROWS * SAND_TILE_SIZE;
  const masterAtlas: SpriteBitmap = {
    w: masterW,
    h: masterH,
    rgba: new Uint8Array(masterW * masterH * 4),
  };

  const categories: BuiltSandCollection['categories'] = [];

  for (let row = 0; row < CATEGORY_SPECS.length; row++) {
    const spec = CATEGORY_SPECS[row];
    const tiles: TileCanvas[] = [];
    const strip: SpriteBitmap = {
      w: SAND_ATLAS_COLS * SAND_TILE_SIZE,
      h: SAND_TILE_SIZE,
      rgba: new Uint8Array(SAND_ATLAS_COLS * SAND_TILE_SIZE * SAND_TILE_SIZE * 4),
    };

    const swatches = new Set<string>();
    for (let col = 0; col < SAND_ATLAS_COLS; col++) {
      const tile = spec.build(col);
      tiles.push(tile);
      const tb = tile.toBitmap();
      blit(strip, tb, col * SAND_TILE_SIZE, 0);
      blit(masterAtlas, tb, col * SAND_TILE_SIZE, row * SAND_TILE_SIZE);
      for (let i = 0; i < tb.rgba.length; i += 4) {
        swatches.add(
          '#' +
            tb.rgba[i].toString(16).padStart(2, '0') +
            tb.rgba[i + 1].toString(16).padStart(2, '0') +
            tb.rgba[i + 2].toString(16).padStart(2, '0')
        );
      }
    }

    const continuity = measureTileSetContinuity(tiles, spec.splitSubgroups);
    categories.push({
      meta: {
        index: row + 1,
        id: spec.id,
        title: spec.title,
        description: spec.description,
        tileCount: SAND_ATLAS_COLS,
        stripFile: `game/assets/world/broken_shore/sand_artisanal/${spec.id}_256x32.png`,
        vpfFile: `game/assets/_vpf_sources/v120_artisanal_sand/${spec.id}.vpf.json`,
        atlasRow: row,
        paletteSwatches: [...swatches].sort(),
        continuity,
      },
      tiles,
      strip,
    });
  }

  return { masterAtlas, categories };
}

/**
 * Samples a continuous, grid-free pixel from any sand category using multi-variant cross-seamless tiles!
 */
export function sampleArtisanalSandPixel(
  collection: BuiltSandCollection,
  catIndex: number,
  worldX: number,
  worldY: number,
  subVariantRange?: [number, number]
): RGB {
  const tx = Math.floor(worldX / SAND_TILE_SIZE);
  const ty = Math.floor(worldY / SAND_TILE_SIZE);
  const lx = ((Math.floor(worldX) % SAND_TILE_SIZE) + SAND_TILE_SIZE) % SAND_TILE_SIZE;
  const ly = ((Math.floor(worldY) % SAND_TILE_SIZE) + SAND_TILE_SIZE) % SAND_TILE_SIZE;
  const start = subVariantRange ? subVariantRange[0] : 0;
  const count = subVariantRange ? subVariantRange[1] : SAND_ATLAS_COLS;
  const v = start + Math.floor(hash2(tx, ty, 3307 + catIndex * 53) * count);
  return collection.categories[catIndex].tiles[v].getRgb(lx, ly);
}

/**
 * Renders Cycle QA boards: 3x contact sheet, 5x5 cross-variant tiling stress test, and
 * organic multi-material beach biome composition (feathered pixel-cluster transitions!).
 */
export function renderSandQaBoards(
  collection: BuiltSandCollection,
  outDir: string,
  cycleTag: string
): { contactSheetPath: string; tilingBoardPath: string; biomeBoardPath: string } {
  fs.mkdirSync(outDir, { recursive: true });

  // 1. Contact sheet of all 10 categories at 3x zoom
  const padY = 4;
  const sheetW = SAND_ATLAS_COLS * SAND_TILE_SIZE + 16;
  const sheetH = SAND_ATLAS_ROWS * (SAND_TILE_SIZE + padY) + 12;
  const sheet: SpriteBitmap = { w: sheetW, h: sheetH, rgba: new Uint8Array(sheetW * sheetH * 4) };
  for (let i = 0; i < sheet.rgba.length; i += 4) {
    sheet.rgba[i] = 22;
    sheet.rgba[i + 1] = 28;
    sheet.rgba[i + 2] = 34;
    sheet.rgba[i + 3] = 255;
  }
  for (let r = 0; r < collection.categories.length; r++) {
    blit(sheet, collection.categories[r].strip, 8, 6 + r * (SAND_TILE_SIZE + padY));
  }
  const contactSheetPath = path.join(outDir, `v120_sand_${cycleTag}_contact_sheet_3x.png`);
  savePngRgba(contactSheetPath, scaleNearest(sheet, 3));

  // 2. Large 5x5 cross-variant tiling stress test (tests mixed neighbor variants across 160x160 per material!)
  const panelTiles = 5;
  const panelPx = panelTiles * SAND_TILE_SIZE;
  const gap = 8;
  const boardW = 3 * panelPx + 4 * gap;
  const boardH = 3 * panelPx + 4 * gap;
  const board: SpriteBitmap = { w: boardW, h: boardH, rgba: new Uint8Array(boardW * boardH * 4) };
  for (let i = 0; i < board.rgba.length; i += 4) {
    board.rgba[i] = 18;
    board.rgba[i + 1] = 24;
    board.rgba[i + 2] = 30;
    board.rgba[i + 3] = 255;
  }
  for (let idx = 0; idx < 9; idx++) {
    const gx = idx % 3;
    const gy = Math.floor(idx / 3);
    const ox = gap + gx * (panelPx + gap);
    const oy = gap + gy * (panelPx + gap);
    const cat = collection.categories[idx];
    for (let ty = 0; ty < panelTiles; ty++) {
      for (let tx = 0; tx < panelTiles; tx++) {
        const vIdx =
          idx === 4
            ? tx < 3
              ? Math.floor(hash2(tx, ty, 505) * 4)
              : 4 + Math.floor(hash2(tx, ty, 505) * 4)
            : Math.floor(hash2(tx, ty, 900 + idx * 17) * SAND_ATLAS_COLS);
        blit(board, cat.tiles[vIdx].toBitmap(), ox + tx * SAND_TILE_SIZE, oy + ty * SAND_TILE_SIZE);
      }
    }
  }
  const tilingBoardPath = path.join(outDir, `v120_sand_${cycleTag}_tiling_5x5_2x.png`);
  savePngRgba(tilingBoardPath, scaleNearest(board, 2));

  // 3. Organic Multi-Material Beach Biome Composition (320x224 @ 2x = 640x448)
  const bw = 320;
  const bh = 224;
  const biome: SpriteBitmap = { w: bw, h: bh, rgba: new Uint8Array(bw * bh * 4) };
  const P = V120_SAND_PALETTE;

  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      const nMacro = periodicNoise(x, y, 4, 3, bw, bh, 4001);
      const nMed = periodicNoise(x, y, 10, 7, bw, bh, 4019);
      const nCluster = periodicNoise(Math.floor(x / 2) * 2, Math.floor(y / 2) * 2, 24, 18, bw, bh, 4073);
      const yWarp = y + (nMacro - 0.5) * 24 + (nMed - 0.5) * 10 + (nCluster - 0.5) * 5;
      const xPocket = periodicNoise(x, y, 5, 4, bw, bh, 4057) + (nCluster - 0.5) * 0.14;

      let c: RGB;
      if (yWarp < 22) {
        // Coastal moss-turf ecotone fringe
        const n = periodicNoise(x, y, 12, 8, bw, bh, 4111);
        c = yWarp > 17 ? (n > 0.5 ? P.sageHi : P.sageMid) : n > 0.62 ? P.mossHi : n > 0.34 ? P.mossMid : P.mossDark;
      } else if (yWarp < 64) {
        // Upper dunes: Ochre-Amber embankments + Wind-Banked Accumulations + Golden Sand
        c =
          xPocket > 0.62
            ? sampleArtisanalSandPixel(collection, 3, x, y)
            : xPocket > 0.34
            ? sampleArtisanalSandPixel(collection, 6, x, y)
            : sampleArtisanalSandPixel(collection, 2, x, y);
      } else if (yWarp < 118) {
        // Mid-beach: Wind-Shaped Ripples blending organically into Fine Natural & Golden Sand
        c =
          xPocket > 0.56
            ? sampleArtisanalSandPixel(collection, 5, x, y)
            : xPocket > 0.28
            ? sampleArtisanalSandPixel(collection, 2, x, y)
            : sampleArtisanalSandPixel(collection, 0, x, y);
      } else if (yWarp < 156) {
        // Lower beach: Pebble-Mixed Pockets + Coarse Grain-Rich Sand + Fine Natural
        c =
          xPocket > 0.62
            ? sampleArtisanalSandPixel(collection, 7, x, y)
            : xPocket > 0.32
            ? sampleArtisanalSandPixel(collection, 1, x, y)
            : sampleArtisanalSandPixel(collection, 0, x, y);
      } else if (yWarp < 182) {
        // Eroded Water-Washed Sand transitioning into Damp Capillary Foreshore
        c =
          xPocket > 0.42
            ? sampleArtisanalSandPixel(collection, 8, x, y)
            : sampleArtisanalSandPixel(collection, 4, x, y, [4, 4]);
      } else if (yWarp < 200) {
        // Warm Capillary-Damp Foreshore
        c = sampleArtisanalSandPixel(collection, 4, x, y, [4, 4]);
      } else {
        // Cool Glistening Wet Coastal Foreshore
        c = sampleArtisanalSandPixel(collection, 4, x, y, [0, 4]);
      }

      const o = (y * bw + x) * 4;
      biome.rgba[o] = c.r;
      biome.rgba[o + 1] = c.g;
      biome.rgba[o + 2] = c.b;
      biome.rgba[o + 3] = 255;
    }
  }
  const biomeBoardPath = path.join(outDir, `v120_sand_${cycleTag}_biome_composition_2x.png`);
  savePngRgba(biomeBoardPath, scaleNearest(biome, 2));

  return { contactSheetPath, tilingBoardPath, biomeBoardPath };
}

/** Saves all 10 production PNG strips, master atlas, catalog JSON, and all 11 editable .vpf.json sources */
export function saveArtisanalSandCollection(
  collection: BuiltSandCollection,
  repoRoot: string
): void {
  const prodDir = path.join(repoRoot, 'game/assets/world/broken_shore/sand_artisanal');
  const vpfDir = path.join(repoRoot, 'game/assets/_vpf_sources/v120_artisanal_sand');
  fs.mkdirSync(prodDir, { recursive: true });
  fs.mkdirSync(vpfDir, { recursive: true });

  for (const cat of collection.categories) {
    savePngRgba(path.join(repoRoot, cat.meta.stripFile), cat.strip);
    saveEditableVpfSource(path.join(repoRoot, cat.meta.vpfFile), cat.meta.id, cat.strip, {
      category: 'v120_artisanal_sand',
      title: cat.meta.title,
      tileSize: SAND_TILE_SIZE,
      tileCount: cat.meta.tileCount,
      atlasRow: cat.meta.atlasRow,
      description: cat.meta.description,
    });
  }

  const atlasPngRel = 'game/assets/world/broken_shore/sand_artisanal/v120_artisanal_sand_master_atlas_256x320.png';
  const atlasVpfRel = 'game/assets/_vpf_sources/v120_artisanal_sand/v120_artisanal_sand_master_atlas.vpf.json';
  savePngRgba(path.join(repoRoot, atlasPngRel), collection.masterAtlas);
  saveEditableVpfSource(path.join(repoRoot, atlasVpfRel), 'v120_artisanal_sand_master_atlas', collection.masterAtlas, {
    category: 'v120_artisanal_sand_atlas',
    tileSize: SAND_TILE_SIZE,
    cols: SAND_ATLAS_COLS,
    rows: SAND_ATLAS_ROWS,
    totalTiles: SAND_ATLAS_COLS * SAND_ATLAS_ROWS,
  });

  const catalog = {
    version: 'V12.0',
    collectionName: 'VERDANT SIGNAL — Artisanal Handcrafted Broken Shore Sand Collection',
    tileSizePx: SAND_TILE_SIZE,
    atlasCols: SAND_ATLAS_COLS,
    atlasRows: SAND_ATLAS_ROWS,
    totalTiles: SAND_ATLAS_COLS * SAND_ATLAS_ROWS,
    masterAtlasPng: atlasPngRel,
    masterAtlasVpf: atlasVpfRel,
    masterPaletteCount: V120_SAND_PALETTE_HEX.length,
    masterPaletteHex: V120_SAND_PALETTE_HEX,
    categories: collection.categories.map((c) => c.meta),
  };
  fs.writeFileSync(
    path.join(prodDir, 'v120_artisanal_sand_catalog.json'),
    JSON.stringify(catalog, null, 2) + '\n'
  );
}
