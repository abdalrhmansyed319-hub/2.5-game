/**
 * VERDANT SIGNAL V13.0 — Magical World Lighting Assets & Showcase Layout Builder (Iteration 2).
 *
 * Generates hardware-aware (Intel HD Graphics 3000 / GL Compatibility) lighting textures,
 * composes the 1152x720 showcase floor strictly from existing approved V8.0 Living Forest
 * and V12.0 Broken Shore artisanal sand floors (pristine sunlit cove with zero wreck gouge),
 * bakes the matching 288x180 world sunlight lightmap from exact canopy geometry, and exports
 * v130_lighting_showcase_data.json as the single source of truth shared between Godot 4.7.2
 * and the offline native-1x reviewer.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  loadPngRgba,
  saveEditableVpfSource,
  savePngRgba,
  type SpriteBitmap,
} from '../v90_broken_shore/v90PaletteAndExtractor';

export const SHOWCASE_W = 1152;
export const SHOWCASE_H = 720;
export const LIGHTMAP_W = 288; // exact 1/4 scale of 1152x720 (smooth bilinear in GL Compatibility)
export const LIGHTMAP_H = 180;

export type LightingQualityId = 'low' | 'medium' | 'high';

export interface ShowcasePropPlacement {
  id: string;
  assetPath: string; // relative to game/
  x: number;
  y: number;
  offsetY: number;
  layer: 'ysort' | 'canopy';
  swayKind?: 0 | 1 | 2;
  /** Optional canopy shadow disk projected onto the world lightmap */
  shadowRx?: number;
  shadowRy?: number;
  shadowOffX?: number;
  shadowOffY?: number;
  shadowStrength?: number;
  /** Optional solid collider radius for playable showcase walkability */
  colRx?: number;
  colRy?: number;
  colOffY?: number;
}

export interface ShowcaseSunShaftPlacement {
  id: string;
  texture: 'wide' | 'mid' | 'slender';
  x: number; // world center X
  y: number; // world center Y
  scaleX: number;
  scaleY: number;
  intensity: number;
  phase: number;
  minQuality: 0 | 1 | 2; // 0=low, 1=medium, 2=high
  groundPoolX: number;
  groundPoolY: number;
  groundPoolRx: number;
  groundPoolRy: number;
}

export interface ShowcaseSunOpening {
  x: number;
  y: number;
  rx: number;
  ry: number;
  strength: number; // pushes lightmap toward 1.0 (direct sunlight)
  warmth: number;   // boosts golden ground bounce
}

export interface ShowcaseAtmospherePreset {
  id: string;
  displayName: string;
  description: string;
  cameraCenter: [number, number];
  maraPos: [number, number];
  maraFacingRow: number; // 0=down, 1=up, 2=right, 3=left
  /** Multiplicative RGB in deepest shade (cool jade-teal-indigo, NEVER flat black!) */
  shadowTint: [number, number, number];
  /** Multiplicative RGB in direct sunlight */
  sunMulTint: [number, number, number];
  /** Additive warm golden highlight lift applied ONLY inside sunlit areas */
  sunWarmLift: [number, number, number];
  /** Richness of organic leaf-gap dapple modulation */
  dappleContrast: number;
  /** Multiplier for volumetric sun shaft brightness */
  shaftStrength: number;
  /** Ground golden bounce pool intensity */
  groundPoolStrength: number;
  /** Subtle atmospheric depth haze RGB & opacity (distant canopy air scatter) */
  depthHazeColor: [number, number, number];
  depthHazeStrength: number;
  /** Floating particle sun-catch brightness */
  moteBrightness: number;
  /** Dynamic character tint endpoints (shade -> sunlit) */
  playerShadeTint: [number, number, number];
  playerSunTint: [number, number, number];
}

export interface ShowcaseTuftPlacement {
  x: number;
  y: number;
  biome: 'forest' | 'coastal';
  row: number;
  col: number;
}

export interface V130ShowcaseManifest {
  version: string;
  worldSize: [number, number];
  lightmapSize: [number, number];
  nativeViewport: [number, number];
  presets: ShowcaseAtmospherePreset[];
  sunOpenings: ShowcaseSunOpening[];
  sunShafts: ShowcaseSunShaftPlacement[];
  props: ShowcasePropPlacement[];
  tufts: ShowcaseTuftPlacement[];
}

const BAYER_4X4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

function bayerDither(x: number, y: number): number {
  const idx = ((y & 3) << 2) | (x & 3);
  return BAYER_4X4[idx] / 16.0 - 0.5;
}

function hash2d(ix: number, iy: number, seed: number): number {
  let h = (ix * 374761393 + iy * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-6, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function periodicNoise(
  x: number,
  y: number,
  cellsX: number,
  cellsY: number,
  w: number,
  h: number,
  seed: number
): number {
  const fx = (x / w) * cellsX;
  const fy = (y / h) * cellsY;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);
  const ix0 = ((x0 % cellsX) + cellsX) % cellsX;
  const iy0 = ((y0 % cellsY) + cellsY) % cellsY;
  const ix1 = (ix0 + 1) % cellsX;
  const iy1 = (iy0 + 1) % cellsY;
  const n00 = hash2d(ix0, iy0, seed);
  const n10 = hash2d(ix1, iy0, seed);
  const n01 = hash2d(ix0, iy1, seed);
  const n11 = hash2d(ix1, iy1, seed);
  return (n00 * (1 - sx) + n10 * sx) * (1 - sy) + (n01 * (1 - sx) + n11 * sx) * sy;
}

function vnoise(x: number, y: number, scale: number, seed: number): number {
  const fx = x / scale;
  const fy = y / scale;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);
  const n00 = hash2d(x0, y0, seed);
  const n10 = hash2d(x0 + 1, y0, seed);
  const n01 = hash2d(x0, y0 + 1, seed);
  const n11 = hash2d(x0 + 1, y0 + 1, seed);
  return (n00 * (1 - sx) + n10 * sx) * (1 - sy) + (n01 * (1 - sx) + n11 * sx) * sy;
}

/**
 * 1. Seamless 256x256 Organic Leaf-Canopy Dapple Texture (Iteration 2 — crisper sun-coin readability!)
 *    R = sunlit leaf-gap openings (high organic contrast for lyrical dappled ground patches)
 *    G = larger bough shadow clusters
 *    B = crisp micro-leaf sun sparkle mask
 */
export function buildCanopyDappleTile(): SpriteBitmap {
  const w = 256;
  const h = 256;
  const rgba = new Uint8Array(w * h * 4);

  const coins: Array<{ cx: number; cy: number; rx: number; ry: number; ang: number; amp: number }> = [];
  for (let i = 0; i < 48; i++) {
    coins.push({
      cx: hash2d(i, 1, 7103) * w,
      cy: hash2d(i, 2, 7109) * h,
      rx: 13 + hash2d(i, 3, 7121) * 22,
      ry: 7 + hash2d(i, 4, 7127) * 14,
      ang: -0.40 + hash2d(i, 5, 7129) * 0.80,
      amp: 0.50 + hash2d(i, 6, 7151) * 0.50,
    });
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const nBig = periodicNoise(x, y, 4, 4, w, h, 7001);
      const nMed = periodicNoise(x, y, 8, 8, w, h, 7013);
      const nLeaf = periodicNoise(x, y, 16, 16, w, h, 7027);
      const nMicro = periodicNoise(x, y, 32, 32, w, h, 7039);

      let coinSum = 0;
      for (const c of coins) {
        let dx = x - c.cx;
        let dy = y - c.cy;
        if (dx > w * 0.5) dx -= w;
        if (dx < -w * 0.5) dx += w;
        if (dy > h * 0.5) dy -= h;
        if (dy < -h * 0.5) dy += h;
        const ca = Math.cos(c.ang);
        const sa = Math.sin(c.ang);
        const rx = dx * ca + dy * sa;
        const ry = -dx * sa + dy * ca;
        const d2 = (rx / c.rx) ** 2 + (ry / c.ry) ** 2;
        if (d2 < 1.15) {
          coinSum += Math.pow(Math.max(0, 1 - d2 / 1.15), 1.65) * c.amp;
        }
      }

      // S-curve contrast shaping so dappled light pools read unmistakably on moss, grass & paths!
      const rawR = nBig * 0.30 + nMed * 0.24 + nLeaf * 0.12 + Math.min(0.85, coinSum) * 0.68;
      const dappleR = smoothstep(0.18, 0.88, rawR);
      const boughG = smoothstep(0.14, 0.86, nBig * 0.56 + nMed * 0.32 + nLeaf * 0.12);
      const shimmerB = smoothstep(0.44, 0.82, nLeaf * 0.58 + nMicro * 0.42);

      const d = bayerDither(x, y) * 2.0;
      const o = (y * w + x) * 4;
      rgba[o] = clampByte(dappleR * 255 + d);
      rgba[o + 1] = clampByte(boughG * 255 + d);
      rgba[o + 2] = clampByte(shimmerB * 255 + d);
      rgba[o + 3] = 255;
    }
  }
  return { w, h, rgba };
}

/**
 * 2. Organic Multi-Filament Volumetric Sun Shaft Texture (Iteration 2 — lacy canopy rays + warm honey halo!)
 */
export function buildSunShaftTexture(
  w: number,
  h: number,
  seed: number,
  filamentCount: number
): SpriteBitmap {
  const rgba = new Uint8Array(w * h * 4);
  const filaments: Array<{ u: number; width: number; amp: number; startV: number; endV: number }> = [];
  for (let i = 0; i < filamentCount; i++) {
    const frac = filamentCount === 1 ? 0.5 : (i + 0.5) / filamentCount;
    filaments.push({
      u: 0.18 + frac * 0.64 + (hash2d(i, 1, seed) - 0.5) * 0.08,
      width: 0.068 + hash2d(i, 2, seed) * 0.068,
      amp: 0.62 + hash2d(i, 3, seed) * 0.38,
      startV: 0.01 + hash2d(i, 4, seed) * 0.08,
      endV: 0.78 + hash2d(i, 5, seed) * 0.17,
    });
  }

  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    for (let x = 0; x < w; x++) {
      const u = x / (w - 1);
      // Graceful 24-degree warm morning sun slant upper-left -> lower-right
      const diagShift = (v - 0.5) * 0.48;
      const uRay = u - diagShift;
      const spread = 0.68 + v * 0.48;
      const uNorm = (uRay - 0.5) / spread + 0.5;

      const centerDist = Math.abs(uNorm - 0.5) * 2.0;
      const broadEnv = Math.pow(Math.max(0, 1.0 - smoothstep(0.0, 0.94, centerDist)), 1.65);

      let filSum = 0;
      for (const f of filaments) {
        const df = Math.abs(uNorm - f.u) / f.width;
        if (df < 2.3) {
          const vFadeIn = smoothstep(f.startV - 0.04, f.startV + 0.12, v);
          const vFadeOut = 1.0 - smoothstep(f.endV - 0.28, f.endV + 0.04, v);
          filSum += Math.exp(-df * df * 1.55) * f.amp * vFadeIn * vFadeOut;
        }
      }

      const topEntry = smoothstep(0.0, 0.13, v);
      const bottomExit = 1.0 - smoothstep(0.58, 0.99, v);
      const airGrad = 0.62 + 0.38 * (1.0 - v);
      const canopyBreak = 0.80 + 0.20 * vnoise(uNorm * 88, v * 52, 11, seed + 41);

      const intensity = Math.max(
        0,
        Math.min(
          1,
          (broadEnv * 0.34 + Math.min(1.05, filSum * 0.78) * 0.82) *
            topEntry *
            bottomExit *
            airGrad *
            canopyBreak
        )
      );

      // Rich warm golden-ivory core -> luminous honey-amber edges (never chalky white or muddy orange!)
      const core = smoothstep(0.16, 0.80, intensity);
      const r = 250 + core * 5;
      const g = 200 + core * 44;
      const b = 96 + core * 92;
      const d = bayerDither(x, y) * 2.2;
      const o = (y * w + x) * 4;
      rgba[o] = clampByte(r);
      rgba[o + 1] = clampByte(g);
      rgba[o + 2] = clampByte(b);
      rgba[o + 3] = clampByte(intensity * 255 + d);
    }
  }
  return { w, h, rgba };
}

/**
 * 3. Organic Dappled Sunlit Ground Pool (192x112) — broad leafy-edged sunlit bounce pool!
 */
export function buildSunGroundPoolTexture(): SpriteBitmap {
  const w = 192;
  const h = 112;
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const ny = (y / (h - 1)) * 2 - 1;
    for (let x = 0; x < w; x++) {
      const nx = (x / (w - 1)) * 2 - 1;
      const warp = (vnoise(x, y, 22, 8111) - 0.5) * 0.30 + (vnoise(x, y, 10, 8123) - 0.5) * 0.14;
      const dist = Math.hypot(nx * 0.96, ny * 1.06) + warp;
      const mask = Math.pow(Math.max(0, 1.0 - smoothstep(0.05, 0.96, dist)), 1.35);
      // Leafy internal sun-dapple flecks so the pool feels organically broken up by foliage!
      const leafBreak = 0.66 + 0.34 * smoothstep(0.22, 0.80, vnoise(x, y, 13, 8147));
      const alpha = Math.max(0, Math.min(1, mask * leafBreak));
      const d = bayerDither(x, y) * 2.0;
      const o = (y * w + x) * 4;
      rgba[o] = 255;
      rgba[o + 1] = clampByte(222 + alpha * 24);
      rgba[o + 2] = clampByte(116 + alpha * 54);
      rgba[o + 3] = clampByte(alpha * 255 + d);
    }
  }
  return { w, h, rgba };
}

/**
 * 4. Soft Organic Canopy Contact Shadow Patch (192x128) — deep cool jade-indigo tree shadow
 */
export function buildCanopyShadeBlobTexture(): SpriteBitmap {
  const w = 192;
  const h = 128;
  const rgba = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const ny = (y / (h - 1)) * 2 - 1;
    for (let x = 0; x < w; x++) {
      const nx = (x / (w - 1)) * 2 - 1;
      const warp = (vnoise(x, y, 24, 8311) - 0.5) * 0.28 + (vnoise(x, y, 10, 8329) - 0.5) * 0.12;
      const dist = Math.hypot(nx * 1.02, ny * 1.08) + warp;
      const alpha = Math.pow(Math.max(0, 1.0 - smoothstep(0.08, 0.96, dist)), 1.55);
      const d = bayerDither(x, y) * 2.0;
      const o = (y * w + x) * 4;
      // Rich cool forest jade-indigo shadow (NEVER flat black!)
      rgba[o] = 20;
      rgba[o + 1] = 46;
      rgba[o + 2] = 64;
      rgba[o + 3] = clampByte(alpha * 255 + d);
    }
  }
  return { w, h, rgba };
}

/**
 * 5. Crisp Pixel-Art Floating Golden Pollen / Dust Mote Atlas (16x8 -> 4 sprites of 4x4)
 *    Iteration 2: crisper luminous warm-ivory centers with delicate golden rim so motes visibly
 *    sparkle inside sun shafts while staying restrained and unmistakably pixel-art!
 */
export function buildSunMoteSprites(): SpriteBitmap {
  const w = 16;
  const h = 8;
  const rgba = new Uint8Array(w * h * 4);
  const put = (x: number, y: number, r: number, g: number, b: number, a: number) => {
    const o = (y * w + x) * 4;
    rgba[o] = r;
    rgba[o + 1] = g;
    rgba[o + 2] = b;
    rgba[o + 3] = a;
  };
  // Sprite 0 (0..3): crisp 2x2 glowing pollen speck
  put(1, 1, 255, 252, 224, 255);
  put(2, 1, 255, 232, 152, 150);
  put(1, 2, 255, 230, 148, 150);
  put(2, 2, 248, 212, 118, 95);
  // Sprite 1 (4..7): warm luminous 3x3 cross sparkle
  put(5, 2, 255, 254, 236, 255);
  put(4, 2, 255, 234, 156, 165);
  put(6, 2, 255, 234, 156, 165);
  put(5, 1, 255, 240, 174, 170);
  put(5, 3, 255, 226, 138, 150);
  // Sprite 2 (8..11): soft-halo golden airborne seed
  put(9, 2, 255, 254, 232, 255);
  put(10, 2, 255, 246, 198, 225);
  put(9, 1, 255, 228, 144, 135);
  put(10, 1, 255, 224, 136, 100);
  put(9, 3, 255, 224, 136, 110);
  put(8, 2, 255, 222, 132, 115);
  // Sprite 3 (12..15): tiny floating sun-glint diamond
  put(13, 2, 255, 252, 222, 255);
  put(14, 2, 255, 236, 164, 185);
  put(13, 1, 255, 232, 154, 145);
  put(13, 3, 255, 220, 134, 115);
  return { w, h, rgba };
}

/**
 * Curated Showcase Layout Manifest (Iteration 2):
 *  - ZERO flat-topped exposed titan trunks (every giant trunk crowned cleanly or full_tree_*!)
 *  - Mara 100% clearly visible in an open focal clearing/path/beach in ALL 4 showcase views!
 *  - Rich warm-sun vs cool-teal-jade contrast with lyrical dappled light & luminous volumetric rays!
 */
export function buildV130ShowcaseManifest(): V130ShowcaseManifest {
  const presets: ShowcaseAtmospherePreset[] = [
    {
      id: 'warm_morning_sunlight',
      displayName: '1. Warm Morning Sunlight (Sunlit Glade)',
      description: 'Golden morning sunlight spilling across an open woodland glade framed by cool emerald canopy shade.',
      cameraCenter: [810, 212],
      maraPos: [774, 246],
      maraFacingRow: 2, // open sunlit glade right beside Waystone & golden morning shaft — 100% unobstructed boots-to-helmet!
      shadowTint: [0.49, 0.68, 0.82],
      sunMulTint: [1.04, 1.00, 0.90],
      sunWarmLift: [0.27, 0.195, 0.048],
      dappleContrast: 0.52,
      shaftStrength: 0.96,
      groundPoolStrength: 0.22,
      depthHazeColor: [0.98, 0.91, 0.66],
      depthHazeStrength: 0.082,
      moteBrightness: 1.15,
      playerShadeTint: [0.80, 0.91, 0.98],
      playerSunTint: [1.07, 1.02, 0.91],
    },
    {
      id: 'dense_canopy_shade',
      displayName: '2. Dense Canopy Shade (Cathedral Grove)',
      description: 'Deep, luminous cool jade-teal canopy shadows preserving crisp fern, moss & bark details with piercing sun flecks.',
      cameraCenter: [378, 224],
      maraPos: [516, 342],
      maraFacingRow: 3, // standing in open shaded mossy glade looking west into the dense cathedral canopy & sunbeam!
      shadowTint: [0.45, 0.65, 0.80],
      sunMulTint: [1.03, 0.99, 0.89],
      sunWarmLift: [0.26, 0.185, 0.042],
      dappleContrast: 0.58,
      shaftStrength: 0.90,
      groundPoolStrength: 0.21,
      depthHazeColor: [0.46, 0.78, 0.84],
      depthHazeStrength: 0.070,
      moteBrightness: 1.08,
      playerShadeTint: [0.79, 0.91, 0.99],
      playerSunTint: [1.06, 1.01, 0.90],
    },
    {
      id: 'sunlight_breaking_canopy',
      displayName: '3. Sunlight Breaking Through Canopy (Shaded Path)',
      description: 'Sweeping multi-filament golden shafts cutting diagonally across a shaded forest trail, lighting dust & moss.',
      cameraCenter: [564, 316],
      maraPos: [554, 384],
      maraFacingRow: 2, // open woodland path at the edge of the golden sunbeam & Root Arch!
      shadowTint: [0.47, 0.66, 0.81],
      sunMulTint: [1.04, 1.00, 0.90],
      sunWarmLift: [0.28, 0.20, 0.048],
      dappleContrast: 0.54,
      shaftStrength: 1.06,
      groundPoolStrength: 0.23,
      depthHazeColor: [0.97, 0.89, 0.64],
      depthHazeStrength: 0.084,
      moteBrightness: 1.24,
      playerShadeTint: [0.80, 0.91, 0.98],
      playerSunTint: [1.06, 1.01, 0.91],
    },
    {
      id: 'balanced_coastal_light',
      displayName: '4. Balanced Coastal Lighting (Artisanal Sand Ecotone)',
      description: 'Crisp sunlit V12 artisanal sand cove meeting cool forest-edge shade — natural coastal brilliance without orange wash.',
      cameraCenter: [596, 536],
      maraPos: [586, 548],
      maraFacingRow: 2, // open golden artisanal sand cove beside crystal tidepool & driftwood!
      shadowTint: [0.55, 0.73, 0.87],
      sunMulTint: [1.02, 1.00, 0.95],
      sunWarmLift: [0.15, 0.115, 0.036],
      dappleContrast: 0.38,
      shaftStrength: 0.84,
      groundPoolStrength: 0.18,
      depthHazeColor: [0.88, 0.95, 0.96],
      depthHazeStrength: 0.058,
      moteBrightness: 0.88,
      playerShadeTint: [0.83, 0.92, 0.99],
      playerSunTint: [1.05, 1.01, 0.94],
    },
  ];

  // Generous organic sunlit clearings & dappled shaft landing zones
  const sunOpenings: ShowcaseSunOpening[] = [
    // Main Golden Sunlit Glade (NE) — broad warm morning clearing around Waystone & Mara
    { x: 806, y: 248, rx: 196, ry: 126, strength: 1.0, warmth: 1.0 },
    { x: 930, y: 206, rx: 120, ry: 84, strength: 0.88, warmth: 0.88 },
    // Hero diagonal sun-shaft pools slicing across the Shaded Woodland Path (Center)
    { x: 540, y: 374, rx: 118, ry: 66, strength: 0.94, warmth: 0.95 },
    { x: 666, y: 394, rx: 112, ry: 64, strength: 0.92, warmth: 0.92 },
    // Piercing jewel-like golden sun pockets inside the Dense Cathedral Grove (NW)
    { x: 404, y: 308, rx: 84, ry: 50, strength: 0.84, warmth: 0.88 },
    { x: 256, y: 266, rx: 60, ry: 38, strength: 0.62, warmth: 0.65 },
    // Open luminous coastal transition & artisanal sand beach (South)
    { x: 590, y: 584, rx: 545, ry: 146, strength: 0.96, warmth: 0.56 },
    { x: 940, y: 510, rx: 220, ry: 130, strength: 0.92, warmth: 0.60 },
  ];

  // Carefully art-directed multi-filament diagonal sun shafts anchored cleanly to canopy gaps!
  const sunShafts: ShowcaseSunShaftPlacement[] = [
    // 1. Grand morning shaft pouring down into the Sunlit Glade across Mara & Waystone
    {
      id: 'shaft_glade_main',
      texture: 'wide',
      x: 774,
      y: 162,
      scaleX: 1.32,
      scaleY: 1.14,
      intensity: 0.36,
      phase: 0.2,
      minQuality: 0,
      groundPoolX: 816,
      groundPoolY: 266,
      groundPoolRx: 1.62,
      groundPoolRy: 1.32,
    },
    // 2. Hero sun shaft slicing diagonally through the Root Arch gap onto Mara's Shaded Forest Path!
    {
      id: 'shaft_path_hero',
      texture: 'wide',
      x: 502,
      y: 252,
      scaleX: 1.22,
      scaleY: 1.12,
      intensity: 0.38,
      phase: 1.4,
      minQuality: 0,
      groundPoolX: 548,
      groundPoolY: 374,
      groundPoolRx: 1.48,
      groundPoolRy: 1.24,
    },
    // 3. Companion shaft illuminating the eastern path approach toward the glade & beach
    {
      id: 'shaft_path_east',
      texture: 'mid',
      x: 626,
      y: 282,
      scaleX: 1.14,
      scaleY: 1.06,
      intensity: 0.32,
      phase: 2.7,
      minQuality: 1,
      groundPoolX: 668,
      groundPoolY: 396,
      groundPoolRx: 1.36,
      groundPoolRy: 1.14,
    },
    // 4. Piercing cathedral sunbeam breaking through the dense NW forest crowns beside Mara!
    {
      id: 'shaft_cathedral_pierce',
      texture: 'mid',
      x: 364,
      y: 204,
      scaleX: 1.10,
      scaleY: 1.06,
      intensity: 0.35,
      phase: 3.9,
      minQuality: 1,
      groundPoolX: 406,
      groundPoolY: 312,
      groundPoolRx: 1.18,
      groundPoolRy: 0.96,
    },
    // 5. Delicate sunlit glade east filament (High quality enrichment)
    {
      id: 'shaft_glade_rim',
      texture: 'slender',
      x: 902,
      y: 134,
      scaleX: 1.04,
      scaleY: 0.98,
      intensity: 0.26,
      phase: 4.8,
      minQuality: 2,
      groundPoolX: 940,
      groundPoolY: 226,
      groundPoolRx: 1.14,
      groundPoolRy: 0.96,
    },
    // 6. Soft coastal forest-edge sunbeam skimming the ecotone treeline onto artisanal sand (Medium/High)
    {
      id: 'shaft_coastal_edge',
      texture: 'wide',
      x: 734,
      y: 416,
      scaleX: 1.10,
      scaleY: 0.94,
      intensity: 0.23,
      phase: 5.4,
      minQuality: 1,
      groundPoolX: 774,
      groundPoolY: 508,
      groundPoolRx: 1.24,
      groundPoolRy: 0.98,
    },
  ];

  // Cleanly composed production assets — ZERO exposed flat trunk tops & ZERO obscured Mara positions!
  const props: ShowcasePropPlacement[] = [
    // === ZONE 1: DENSE FOREST CATHEDRAL (NW) ===
    {
      id: 'cathedral_tree_nw',
      assetPath: 'assets/world/living_forest/sprites/full_tree_broad_base.png',
      x: 134,
      y: 232,
      offsetY: -124,
      layer: 'ysort',
      shadowRx: 146,
      shadowRy: 88,
      shadowOffX: 28,
      shadowOffY: -10,
      shadowStrength: 0.92,
      colRx: 42,
      colRy: 20,
      colOffY: -16,
    },
    {
      id: 'cathedral_tree_north',
      assetPath: 'assets/world/living_forest/sprites/full_tree_redwood.png',
      x: 286,
      y: 196,
      offsetY: -148,
      layer: 'ysort',
      shadowRx: 136,
      shadowRy: 84,
      shadowOffX: 24,
      shadowOffY: -10,
      shadowStrength: 0.90,
      colRx: 34,
      colRy: 18,
      colOffY: -14,
    },
    {
      id: 'cathedral_tree_mid',
      assetPath: 'assets/world/living_forest/sprites/full_tree_rock.png',
      x: 454,
      y: 212,
      offsetY: -117,
      layer: 'ysort',
      shadowRx: 132,
      shadowRy: 80,
      shadowOffX: 24,
      shadowOffY: -8,
      shadowStrength: 0.88,
      colRx: 38,
      colRy: 18,
      colOffY: -14,
    },
    {
      id: 'cathedral_tree_sw',
      assetPath: 'assets/world/living_forest/sprites/full_tree_redwood.png',
      x: 148,
      y: 392,
      offsetY: -148,
      layer: 'ysort',
      shadowRx: 140,
      shadowRy: 84,
      shadowOffX: 24,
      shadowOffY: -8,
      shadowStrength: 0.88,
      colRx: 36,
      colRy: 18,
      colOffY: -14,
    },
    {
      id: 'cathedral_hollow_log',
      assetPath: 'assets/world/living_forest/sprites/fallen_hollow_log.png',
      x: 266,
      y: 344,
      offsetY: -71,
      layer: 'ysort',
      shadowRx: 92,
      shadowRy: 44,
      shadowOffX: 12,
      shadowOffY: 4,
      shadowStrength: 0.58,
      colRx: 68,
      colRy: 20,
      colOffY: -12,
    },
    {
      id: 'cathedral_boulder_1',
      assetPath: 'assets/world/living_forest/sprites/mossy_boulder_cluster.png',
      x: 432,
      y: 268,
      offsetY: -56,
      layer: 'ysort',
      shadowRx: 66,
      shadowRy: 36,
      shadowOffX: 10,
      shadowOffY: 2,
      shadowStrength: 0.50,
      colRx: 44,
      colRy: 20,
      colOffY: -12,
    },
    {
      id: 'cathedral_bush_dark_1',
      assetPath: 'assets/world/living_forest/sprites/bush_mid_dark.png',
      x: 194,
      y: 278,
      offsetY: -48,
      layer: 'ysort',
      swayKind: 1,
      shadowRx: 60,
      shadowRy: 34,
      shadowOffX: 8,
      shadowOffY: 4,
      shadowStrength: 0.54,
    },
    {
      id: 'cathedral_fern_1',
      assetPath: 'assets/world/living_forest/sprites/fern_cluster.png',
      x: 288,
      y: 246,
      offsetY: -30,
      layer: 'ysort',
      swayKind: 1,
    },
    {
      id: 'cathedral_fern_2',
      assetPath: 'assets/world/living_forest/sprites/fern_cluster_flip.png',
      x: 422,
      y: 332,
      offsetY: -30,
      layer: 'ysort',
      swayKind: 1,
    },
    {
      id: 'cathedral_fern_3',
      assetPath: 'assets/world/living_forest/sprites/fern_cluster_small.png',
      x: 234,
      y: 304,
      offsetY: -24,
      layer: 'ysort',
      swayKind: 1,
    },

    // === ZONE 2: GOLDEN SUNLIT GLADE (NE) — open clearing framing Mara, Waystone & Chime Outcrop! ===
    {
      id: 'glade_tree_north_left',
      assetPath: 'assets/world/living_forest/sprites/full_tree_broad_base.png',
      x: 626,
      y: 162,
      offsetY: -124,
      layer: 'ysort',
      shadowRx: 136,
      shadowRy: 78,
      shadowOffX: 20,
      shadowOffY: -8,
      shadowStrength: 0.86,
      colRx: 40,
      colRy: 18,
      colOffY: -14,
    },
    {
      id: 'glade_tree_north_right',
      assetPath: 'assets/world/living_forest/sprites/full_tree_redwood_flip.png',
      x: 1022,
      y: 184,
      offsetY: -148,
      layer: 'ysort',
      shadowRx: 134,
      shadowRy: 82,
      shadowOffX: 16,
      shadowOffY: -8,
      shadowStrength: 0.86,
      colRx: 34,
      colRy: 18,
      colOffY: -14,
    },
    {
      id: 'glade_tree_east_frame',
      assetPath: 'assets/world/living_forest/sprites/full_tree_rock_flip.png',
      x: 1044,
      y: 346,
      offsetY: -117,
      layer: 'ysort',
      shadowRx: 130,
      shadowRy: 76,
      shadowOffX: 16,
      shadowOffY: -8,
      shadowStrength: 0.82,
      colRx: 40,
      colRy: 20,
      colOffY: -14,
    },
    {
      id: 'glade_waystone',
      assetPath: 'assets/world/living_forest/sprites/waystone_landmark.png',
      x: 862,
      y: 234,
      offsetY: -74,
      layer: 'ysort',
      shadowRx: 52,
      shadowRy: 26,
      shadowOffX: 14,
      shadowOffY: 4,
      shadowStrength: 0.42,
      colRx: 26,
      colRy: 14,
      colOffY: -10,
    },
    {
      id: 'glade_chime_outcrop',
      assetPath: 'assets/world/living_forest/sprites/clearing_chime_outcrop.png',
      x: 928,
      y: 312,
      offsetY: -44,
      layer: 'ysort',
      shadowRx: 56,
      shadowRy: 28,
      shadowOffX: 12,
      shadowOffY: 4,
      shadowStrength: 0.40,
      colRx: 36,
      colRy: 16,
      colOffY: -10,
    },
    {
      id: 'glade_boulder_small',
      assetPath: 'assets/world/living_forest/sprites/mossy_boulder_small.png',
      x: 706,
      y: 222,
      offsetY: -37,
      layer: 'ysort',
      shadowRx: 46,
      shadowRy: 24,
      shadowOffX: 10,
      shadowOffY: 4,
      shadowStrength: 0.38,
      colRx: 30,
      colRy: 14,
      colOffY: -8,
    },
    {
      id: 'glade_bush_mid_1',
      assetPath: 'assets/world/living_forest/sprites/bush_mid.png',
      x: 684,
      y: 344,
      offsetY: -46,
      layer: 'ysort',
      swayKind: 1,
      shadowRx: 52,
      shadowRy: 28,
      shadowOffX: 10,
      shadowOffY: 4,
      shadowStrength: 0.44,
    },
    {
      id: 'glade_fern_1',
      assetPath: 'assets/world/living_forest/sprites/fern_cluster_small_flip.png',
      x: 842,
      y: 314,
      offsetY: -24,
      layer: 'ysort',
      swayKind: 1,
    },
    {
      id: 'glade_fern_2',
      assetPath: 'assets/world/living_forest/sprites/fern_cluster.png',
      x: 944,
      y: 256,
      offsetY: -30,
      layer: 'ysort',
      swayKind: 1,
    },

    // === ZONE 3: SHADED WOODLAND PATH & ROOT ARCH (CENTER) ===
    {
      id: 'path_root_arch',
      assetPath: 'assets/world/living_forest/sprites/root_arch.png',
      x: 562,
      y: 302,
      offsetY: -66,
      layer: 'ysort',
      shadowRx: 88,
      shadowRy: 44,
      shadowOffX: 12,
      shadowOffY: 4,
      shadowStrength: 0.58,
    },
    {
      id: 'path_flank_tree_left',
      assetPath: 'assets/world/living_forest/sprites/full_tree_rock_flip.png',
      x: 318,
      y: 446,
      offsetY: -117,
      layer: 'ysort',
      shadowRx: 132,
      shadowRy: 76,
      shadowOffX: 20,
      shadowOffY: -8,
      shadowStrength: 0.86,
      colRx: 38,
      colRy: 18,
      colOffY: -14,
    },
    {
      id: 'path_flank_tree_right',
      assetPath: 'assets/world/living_forest/sprites/full_tree_rock.png',
      x: 836,
      y: 452,
      offsetY: -117,
      layer: 'ysort',
      shadowRx: 132,
      shadowRy: 76,
      shadowOffX: 18,
      shadowOffY: -8,
      shadowStrength: 0.82,
      colRx: 38,
      colRy: 18,
      colOffY: -14,
    },
    {
      id: 'path_bush_left',
      assetPath: 'assets/world/living_forest/sprites/bush_mid_dark.png',
      x: 458,
      y: 416,
      offsetY: -48,
      layer: 'ysort',
      swayKind: 1,
      shadowRx: 56,
      shadowRy: 30,
      shadowOffX: 10,
      shadowOffY: 4,
      shadowStrength: 0.50,
    },
    {
      id: 'path_fern_1',
      assetPath: 'assets/world/living_forest/sprites/fern_cluster_small.png',
      x: 626,
      y: 362,
      offsetY: -24,
      layer: 'ysort',
      swayKind: 1,
    },
    {
      id: 'path_boulder_edge',
      assetPath: 'assets/world/living_forest/sprites/mossy_boulder_small_flip.png',
      x: 690,
      y: 428,
      offsetY: -37,
      layer: 'ysort',
      shadowRx: 46,
      shadowRy: 24,
      shadowOffX: 8,
      shadowOffY: 4,
      shadowStrength: 0.40,
      colRx: 28,
      colRy: 14,
      colOffY: -8,
    },

    // === ZONE 4: BALANCED COASTAL TRANSITION & PRISTINE ARTISANAL SAND COVE (SOUTH) ===
    {
      id: 'coast_ecotone_boulder_w',
      assetPath: 'assets/world/broken_shore/sprites/ecotone_moss_boulder.png',
      x: 472,
      y: 486,
      offsetY: -31,
      layer: 'ysort',
      shadowRx: 46,
      shadowRy: 22,
      shadowOffX: 10,
      shadowOffY: 4,
      shadowStrength: 0.42,
      colRx: 32,
      colRy: 14,
      colOffY: -8,
    },
    {
      id: 'coast_ecotone_fern_1',
      assetPath: 'assets/world/broken_shore/sprites/coastal_canopy_fern_clump.png',
      x: 528,
      y: 468,
      offsetY: -25,
      layer: 'ysort',
      swayKind: 1,
    },
    {
      id: 'coast_ecotone_fern_2',
      assetPath: 'assets/world/broken_shore/sprites/coastal_canopy_fern_clump.png',
      x: 716,
      y: 474,
      offsetY: -25,
      layer: 'ysort',
      swayKind: 1,
    },
    {
      id: 'coast_waymarker',
      assetPath: 'assets/world/broken_shore/sprites/ancient_waymarker_stone.png',
      x: 670,
      y: 498,
      offsetY: -46,
      layer: 'ysort',
      shadowRx: 40,
      shadowRy: 20,
      shadowOffX: 14,
      shadowOffY: 4,
      shadowStrength: 0.36,
      colRx: 22,
      colRy: 12,
      colOffY: -8,
    },
    {
      id: 'coast_driftwood',
      assetPath: 'assets/world/broken_shore/sprites/coastal_driftwood_log.png',
      x: 374,
      y: 590,
      offsetY: -34,
      layer: 'ysort',
      shadowRx: 64,
      shadowRy: 24,
      shadowOffX: 12,
      shadowOffY: 6,
      shadowStrength: 0.36,
      colRx: 48,
      colRy: 14,
      colOffY: -8,
    },
    {
      id: 'coast_salt_shrub_1',
      assetPath: 'assets/world/broken_shore/sprites/coastal_salt_shrub.png',
      x: 348,
      y: 528,
      offsetY: -35,
      layer: 'ysort',
      swayKind: 1,
      shadowRx: 46,
      shadowRy: 22,
      shadowOffX: 12,
      shadowOffY: 4,
      shadowStrength: 0.38,
    },
    {
      id: 'coast_salt_shrub_2',
      assetPath: 'assets/world/broken_shore/sprites/coastal_salt_shrub_sm.png',
      x: 806,
      y: 522,
      offsetY: -24,
      layer: 'ysort',
      swayKind: 1,
    },
    {
      id: 'coast_succulent_1',
      assetPath: 'assets/world/broken_shore/sprites/coastal_succulent.png',
      x: 526,
      y: 526,
      offsetY: -28,
      layer: 'ysort',
      swayKind: 1,
    },
    {
      id: 'coast_boulder_east',
      assetPath: 'assets/world/broken_shore/sprites/coastal_boulder_cluster.png',
      x: 822,
      y: 582,
      offsetY: -35,
      layer: 'ysort',
      shadowRx: 56,
      shadowRy: 26,
      shadowOffX: 14,
      shadowOffY: 5,
      shadowStrength: 0.38,
      colRx: 40,
      colRy: 16,
      colOffY: -10,
    },
    {
      id: 'coast_sea_stack_w',
      assetPath: 'assets/world/broken_shore/sprites/basalt_sea_stack_med.png',
      x: 274,
      y: 618,
      offsetY: -53,
      layer: 'ysort',
      shadowRx: 54,
      shadowRy: 26,
      shadowOffX: 16,
      shadowOffY: 5,
      shadowStrength: 0.44,
      colRx: 34,
      colRy: 16,
      colOffY: -10,
    },
    {
      id: 'coast_sea_stack_e',
      assetPath: 'assets/world/broken_shore/sprites/basalt_sea_stack.png',
      x: 944,
      y: 598,
      offsetY: -75,
      layer: 'ysort',
      shadowRx: 66,
      shadowRy: 30,
      shadowOffX: 18,
      shadowOffY: 5,
      shadowStrength: 0.46,
      colRx: 42,
      colRy: 18,
      colOffY: -12,
    },

    // === OVERHEAD CANOPY LAYER (frames the perimeter & casts rich shade — NEVER blocking Mara!) ===
    {
      id: 'canopy_nw_dome_1',
      assetPath: 'assets/world/living_forest/sprites/crown_dome_a.png',
      x: 150,
      y: 74,
      offsetY: 0,
      layer: 'canopy',
      swayKind: 2,
      shadowRx: 178,
      shadowRy: 114,
      shadowOffX: 34,
      shadowOffY: 96,
      shadowStrength: 0.90,
    },
    {
      id: 'canopy_nw_wide_2',
      assetPath: 'assets/world/living_forest/sprites/crown_wide_b.png',
      x: 340,
      y: 62,
      offsetY: 0,
      layer: 'canopy',
      swayKind: 2,
      shadowRx: 182,
      shadowRy: 108,
      shadowOffX: 36,
      shadowOffY: 98,
      shadowStrength: 0.86,
    },
    {
      id: 'canopy_mid_edge',
      assetPath: 'assets/world/living_forest/sprites/crown_wide_b_flip.png',
      x: 562,
      y: 34,
      offsetY: 0,
      layer: 'canopy',
      swayKind: 2,
      shadowRx: 168,
      shadowRy: 98,
      shadowOffX: 28,
      shadowOffY: 96,
      shadowStrength: 0.80,
    },
    {
      id: 'canopy_ne_frame',
      assetPath: 'assets/world/living_forest/sprites/crown_dome_a.png',
      x: 1026,
      y: 64,
      offsetY: 0,
      layer: 'canopy',
      swayKind: 2,
      shadowRx: 172,
      shadowRy: 102,
      shadowOffX: 16,
      shadowOffY: 98,
      shadowStrength: 0.80,
    },
    {
      id: 'canopy_west_lower',
      assetPath: 'assets/world/living_forest/sprites/crown_wide_b.png',
      x: 122,
      y: 258,
      offsetY: 0,
      layer: 'canopy',
      swayKind: 2,
      shadowRx: 164,
      shadowRy: 96,
      shadowOffX: 32,
      shadowOffY: 90,
      shadowStrength: 0.84,
    },
    {
      id: 'canopy_east_lower',
      assetPath: 'assets/world/living_forest/sprites/crown_wide_b_flip.png',
      x: 1040,
      y: 404,
      offsetY: 0,
      layer: 'canopy',
      swayKind: 2,
      shadowRx: 152,
      shadowRy: 86,
      shadowOffX: 14,
      shadowOffY: 82,
      shadowStrength: 0.72,
    },
  ];

  // Organic living grass & coastal tuft placements (avoiding prop colliders & ocean surf)
  const tufts: ShowcaseTuftPlacement[] = [];
  for (let i = 0; i < 152; i++) {
    const tx = 84 + hash2d(i, 1, 9103) * (SHOWCASE_W - 168);
    const ty = 148 + hash2d(i, 2, 9109) * 442;
    const isCoastal = ty > 466 + Math.sin(tx * 0.008) * 18;
    let blocked = false;
    for (const p of props) {
      if (p.colRx && p.colRy) {
        const dx = (tx - p.x) / (p.colRx + 14);
        const dy = (ty - (p.y + (p.colOffY ?? 0))) / (p.colRy + 12);
        if (dx * dx + dy * dy < 1.0) {
          blocked = true;
          break;
        }
      }
    }
    if (blocked) continue;
    tufts.push({
      x: Math.round(tx),
      y: Math.round(ty),
      biome: isCoastal ? 'coastal' : 'forest',
      row: isCoastal
        ? Math.floor(hash2d(i, 3, 9127) * 5)
        : Math.floor(hash2d(i, 4, 9133) * 8),
      col: Math.floor(hash2d(i, 5, 9137) * 4),
    });
  }

  return {
    version: 'v13.0-magical-lighting-showcase-r3',
    worldSize: [SHOWCASE_W, SHOWCASE_H],
    lightmapSize: [LIGHTMAP_W, LIGHTMAP_H],
    nativeViewport: [640, 360],
    presets,
    sunOpenings,
    sunShafts,
    props,
    tufts,
  };
}

/**
 * Composes the 1152x720 showcase terrain floor DIRECTLY from the approved production
 * V8.0 Living Forest floor (north) and V12.0 Broken Shore Artisanal Sand floor (south —
 * pristine sunlit beach + wind ripples + turquoise surf, ZERO wreck gouge trench!).
 */
export function buildShowcaseTerrainFloor(repoRoot: string): SpriteBitmap {
  const forestFloor = loadPngRgba(
    path.join(repoRoot, 'game/assets/world/living_forest/sprites/v80_living_floor_2304x1536.png')
  );
  const shoreFloor = loadPngRgba(
    path.join(repoRoot, 'game/assets/world/broken_shore/v90_broken_shore_floor_2304x1536.png')
  );

  const rgba = new Uint8Array(SHOWCASE_W * SHOWCASE_H * 4);

  // Clean lush forest floor (NW deep moss, NE open glade, center dirt trail — no awkward cropped puddle!)
  const forestOx = 680;
  const forestOy = 440;
  // Pristine western/central V12.0 Broken Shore artisanal sand & turquoise surf (x=140..1292 -> calm beach + ripples + tidepool!)
  const shoreOx = 110;
  const shoreOy = 520;

  for (let y = 0; y < SHOWCASE_H; y++) {
    for (let x = 0; x < SHOWCASE_W; x++) {
      const fx = Math.min(forestFloor.w - 1, Math.max(0, forestOx + x));
      const fy = Math.min(forestFloor.h - 1, Math.max(0, forestOy + y));
      const fo = (fy * forestFloor.w + fx) * 4;

      const sx = Math.min(shoreFloor.w - 1, Math.max(0, shoreOx + x));
      const sy = Math.min(shoreFloor.h - 1, Math.max(0, shoreOy + Math.round((y - 116) * 1.04)));
      const so = (sy * shoreFloor.w + sx) * 4;

      const ecoCurve =
        456 +
        Math.sin(x * 0.0068 + 0.5) * 24 +
        Math.cos(x * 0.015) * 11 +
        (vnoise(x, y, 26, 6203) - 0.5) * 32 +
        (vnoise(x, y, 10, 6211) - 0.5) * 12;

      const dist = y - ecoCurve;
      let tShore = smoothstep(-28, 30, dist);
      const pathMouth = Math.exp(-(((x - 588) / 76) ** 2)) * smoothstep(374, 458, y);
      tShore = Math.max(tShore, pathMouth * 0.84);

      const d = bayerDither(x, y) * 0.14;
      const q = Math.max(0, Math.min(1, tShore + d));

      const o = (y * SHOWCASE_W + x) * 4;
      rgba[o] = clampByte(forestFloor.rgba[fo] * (1 - q) + shoreFloor.rgba[so] * q);
      rgba[o + 1] = clampByte(forestFloor.rgba[fo + 1] * (1 - q) + shoreFloor.rgba[so + 1] * q);
      rgba[o + 2] = clampByte(forestFloor.rgba[fo + 2] * (1 - q) + shoreFloor.rgba[so + 2] * q);
      rgba[o + 3] = 255;
    }
  }
  return { w: SHOWCASE_W, h: SHOWCASE_H, rgba };
}

/**
 * Bakes the 288x180 World Sunlight Lightmap directly from placed canopies, trees & sun openings!
 *   R = direct sunlight factor (0.0 = deep canopy shade .. 1.0 = full golden sun)
 *   G = warm bounce / sunlit highlight mask (extra glow in glade & shaft pools, gentler on beach)
 *   B = coastal biome openness mask (0.0 = forest woodland .. 1.0 = open coastal sand/ocean)
 */
export function buildShowcaseWorldLightmap(manifest: V130ShowcaseManifest): SpriteBitmap {
  const w = LIGHTMAP_W;
  const h = LIGHTMAP_H;
  const rgba = new Uint8Array(w * h * 4);

  for (let ly = 0; ly < h; ly++) {
    const wy = ((ly + 0.5) / h) * SHOWCASE_H;
    for (let lx = 0; lx < w; lx++) {
      const wx = ((lx + 0.5) / w) * SHOWCASE_W;

      const coastalFactor = smoothstep(436, 548, wy + Math.sin(wx * 0.007) * 20);
      const nwCanopyBias = 1.0 - smoothstep(0.12, 0.86, (wx / SHOWCASE_W) * 0.88 + (wy / SHOWCASE_H) * 0.34);
      let sun = 0.42 - nwCanopyBias * 0.28 + coastalFactor * 0.50;

      // Subtract organic canopy shadows cast by actual placed trees & overhead crowns
      for (const p of manifest.props) {
        if (!p.shadowRx || !p.shadowRy || !p.shadowStrength) continue;
        const sx = p.x + (p.shadowOffX ?? 0);
        const sy = p.y + (p.shadowOffY ?? 0);
        const warp = (vnoise(wx, wy, 48, 8801) - 0.5) * 0.24;
        const dist = Math.hypot((wx - sx) / p.shadowRx, (wy - sy) / p.shadowRy) + warp;
        if (dist < 1.16) {
          const shade = Math.pow(Math.max(0, 1 - smoothstep(0.10, 1.08, dist)), 1.40) * p.shadowStrength;
          sun *= 1.0 - shade * 0.78;
        }
      }

      // Add curated sunlit clearings, shaft landing pools & golden openings
      let warmth = coastalFactor * 0.26;
      for (const op of manifest.sunOpenings) {
        const warp = (vnoise(wx, wy, 42, 8837) - 0.5) * 0.22;
        const dist = Math.hypot((wx - op.x) / op.rx, (wy - op.y) / op.ry) + warp;
        if (dist < 1.14) {
          const openAmt = Math.pow(Math.max(0, 1 - smoothstep(0.06, 1.05, dist)), 1.28);
          sun = Math.max(sun, openAmt * op.strength);
          warmth = Math.max(warmth, openAmt * op.warmth);
        }
      }

      const organicVar = (vnoise(wx, wy, 68, 8861) - 0.5) * 0.08;
      sun = Math.max(0.03, Math.min(1.0, sun + organicVar));
      warmth = Math.max(0.0, Math.min(1.0, warmth * (0.42 + 0.58 * sun)));

      const d = bayerDither(lx, ly) * 1.8;
      const o = (ly * w + lx) * 4;
      rgba[o] = clampByte(sun * 255 + d);
      rgba[o + 1] = clampByte(warmth * 255 + d);
      rgba[o + 2] = clampByte(coastalFactor * 255 + d);
      rgba[o + 3] = 255;
    }
  }
  return { w, h, rgba };
}

export interface V130GeneratedBundle {
  manifest: V130ShowcaseManifest;
  dappleTile: SpriteBitmap;
  shaftWide: SpriteBitmap;
  shaftMid: SpriteBitmap;
  shaftSlender: SpriteBitmap;
  groundPool: SpriteBitmap;
  shadeBlob: SpriteBitmap;
  moteSprites: SpriteBitmap;
  showcaseFloor: SpriteBitmap;
  showcaseLightmap: SpriteBitmap;
}

export function generateAndSaveV130LightingAssets(repoRoot: string): V130GeneratedBundle {
  const manifest = buildV130ShowcaseManifest();
  const dappleTile = buildCanopyDappleTile();
  const shaftWide = buildSunShaftTexture(192, 288, 7401, 5);
  const shaftMid = buildSunShaftTexture(144, 256, 7433, 4);
  const shaftSlender = buildSunShaftTexture(112, 224, 7459, 3);
  const groundPool = buildSunGroundPoolTexture();
  const shadeBlob = buildCanopyShadeBlobTexture();
  const moteSprites = buildSunMoteSprites();
  const showcaseFloor = buildShowcaseTerrainFloor(repoRoot);
  const showcaseLightmap = buildShowcaseWorldLightmap(manifest);

  const outDir = path.join(repoRoot, 'game/assets/world/lighting');
  const vpfDir = path.join(repoRoot, 'game/assets/_vpf_sources/v130_lighting');
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(vpfDir, { recursive: true });

  const saveBoth = (name: string, bmp: SpriteBitmap, meta: Record<string, unknown>) => {
    savePngRgba(path.join(outDir, `${name}.png`), bmp);
    saveEditableVpfSource(path.join(vpfDir, `${name}.vpf.json`), name, bmp, {
      category: 'v130_magical_lighting',
      ...meta,
    });
  };

  saveBoth('canopy_dapple_tile_256x256', dappleTile, { role: 'tileable_leaf_dapple' });
  saveBoth('sun_shaft_wide_192x288', shaftWide, { role: 'organic_sun_shaft_wide' });
  saveBoth('sun_shaft_mid_144x256', shaftMid, { role: 'organic_sun_shaft_mid' });
  saveBoth('sun_shaft_slender_112x224', shaftSlender, { role: 'organic_sun_shaft_slender' });
  saveBoth('sun_ground_pool_192x112', groundPool, { role: 'dappled_ground_bounce_pool' });
  saveBoth('canopy_shade_blob_192x128', shadeBlob, { role: 'canopy_contact_shadow' });
  saveBoth('sun_mote_sprites_16x8', moteSprites, { role: 'pixel_art_sun_motes' });
  saveBoth('v130_showcase_floor_1152x720', showcaseFloor, { role: 'showcase_composed_terrain' });
  saveBoth('v130_showcase_lightmap_288x180', showcaseLightmap, { role: 'showcase_world_lightmap' });

  fs.writeFileSync(
    path.join(outDir, 'v130_lighting_showcase_data.json'),
    JSON.stringify(manifest, null, 2) + '\n',
    'utf8'
  );

  return {
    manifest,
    dappleTile,
    shaftWide,
    shaftMid,
    shaftSlender,
    groundPool,
    shadeBlob,
    moteSprites,
    showcaseFloor,
    showcaseLightmap,
  };
}
