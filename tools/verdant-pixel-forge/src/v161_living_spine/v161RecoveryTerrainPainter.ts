import {
  type RGB,
  type SpriteBitmap,
  createBitmap,
  hexToRgb,
} from '../v150_r05_basalt_steppe/r05PaletteAndBaker';
import {
  type ChunkCoord,
  type V161PropPlacement,
  V161_ACTIVE_CHUNKS,
  V161_CANVAS_H,
  V161_CANVAS_W,
  V161_CHUNK_PX,
  V161_ORGANIC_PATHS,
  V161_ORIGIN_X,
  V161_ORIGIN_Y,
  sampleReedChimeRiver,
} from './v161RecoveryWorldDef';

/**
 * VERDANT SIGNAL V16.1 — PASS 2 Artisanal Woven Pixel-Art Terrain & River Field
 * =============================================================================
 * Matches the EXACT Sea-of-Stars / Chrono Trigger tactile pixel-art turf language of
 * `v80_living_floor_2304x1536.png` (ZERO smooth camo-blobs, ZERO flat green plains!):
 *   1. Continuous organic biome lightmap blending S01 Emerald Sanctuary <-> S02 Golden
 *      Sun-Dappled Meadows <-> S04 Cool Spray-Moss River Gorge
 *   2. ~46,000 hand-sculpted overlapping 7x5 / 9x6 multi-blade pixel-art turf cushions,
 *      clover pillows & golden meadow tufts woven cleanly across the ground
 *   3. Smooth C2 Gaussian turquoise Reed-Chime River & Chime Falls plunge basin (ZERO sharp steps!)
 *   4. Feathered curving woodland dirt/stone paths with mossy cobbles, wildflower bouquets,
 *      woodland mushroom clusters, fallen autumn leaves & radiating surface feeder roots
 *   5. Full-width feathered S01 southern gateway apron (cx = 0..3, cy = 0, y = 175..320)
 *      dissolving S01's straight perimeter invisibly into S02 & Lower S04!
 */

const T = {
  // Exact S01 / V80 deep-emerald-to-chartreuse cluster palette
  gDeep0: hexToRgb('#071d18'),
  gDeep1: hexToRgb('#0c3024'),
  gShade0: hexToRgb('#12442c'),
  gShade1: hexToRgb('#1b5e35'),
  gMid0: hexToRgb('#25783b'),
  gMid1: hexToRgb('#3b9843'),
  gLit0: hexToRgb('#5eba4a'),
  gLit1: hexToRgb('#8ed852'),
  gSun0: hexToRgb('#c2ec62'),
  gSun1: hexToRgb('#e9f887'),
  // S02 sunlit golden-olive meadow straw clusters
  dry0: hexToRgb('#5e7330'),
  dry1: hexToRgb('#94a242'),
  dry2: hexToRgb('#cfd066'),
  dry3: hexToRgb('#f0ec98'),
  // S04 cool damp spray-moss & river-sedge teal clusters
  sedge0: hexToRgb('#0c2f33'),
  sedge1: hexToRgb('#164f4b'),
  sedge2: hexToRgb('#277564'),
  sedge3: hexToRgb('#4da380'),
  // Rich forest soil, damp humus & curving woodland earth paths
  peat0: hexToRgb('#14100f'),
  peat1: hexToRgb('#241a15'),
  soil0: hexToRgb('#39271b'),
  soil1: hexToRgb('#523824'),
  soil2: hexToRgb('#704d31'),
  soilWarm: hexToRgb('#946b45'),
  soilSand: hexToRgb('#b48d60'),
  // Radiating surface feeder roots
  rootDark: hexToRgb('#2e1612'),
  rootMid: hexToRgb('#5e2e1d'),
  rootLit: hexToRgb('#96522c'),
  rootMoss: hexToRgb('#4e9941'),
  // Weathered river cobbles, limestone flagstones & basalt steps
  stoneDeep: hexToRgb('#21303b'),
  stoneDark: hexToRgb('#354a56'),
  stoneMid: hexToRgb('#57727d'),
  stoneLit: hexToRgb('#86a2ab'),
  stoneHi: hexToRgb('#b6ced1'),
  // Crystal turquoise Reed-Chime River water ramp
  wetBank: hexToRgb('#18332f'),
  watShallow: hexToRgb('#4ebcc0'),
  watEdge: hexToRgb('#3398a8'),
  watMid: hexToRgb('#20728c'),
  watDeep: hexToRgb('#144d68'),
  watAbyss: hexToRgb('#0c344a'),
  foamMid: hexToRgb('#a6ecf2'),
  foamHi: hexToRgb('#e4fcff'),
  // Wildflowers, leaves & mushrooms
  flGold0: hexToRgb('#d49326'),
  flGold1: hexToRgb('#ffe268'),
  flGold2: hexToRgb('#fff9cc'),
  flLav0: hexToRgb('#7c5da6'),
  flLav1: hexToRgb('#bea4eb'),
  flWhite0: hexToRgb('#b3cdc6'),
  flWhite1: hexToRgb('#f4fcf8'),
  leafPlum: hexToRgb('#6b312b'),
  leafRust: hexToRgb('#a34e29'),
  leafAmber: hexToRgb('#d17b36'),
  leafGold: hexToRgb('#e8ae52'),
  mushStem: hexToRgb('#ddd0b4'),
  mushCap0: hexToRgb('#9e442c'),
  mushCap1: hexToRgb('#de7f47'),
  bioCyan: hexToRgb('#6af2e8'),
};

function hash2(x: number, y: number, seed = 101): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 0xffffffff;
}

function smoothNoise(x: number, y: number, scale: number, seed = 101): number {
  const sx = x / scale;
  const sy = y / scale;
  const ix = Math.floor(sx);
  const iy = Math.floor(sy);
  const fx = sx - ix;
  const fy = sy - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, baseScale: number, seed = 101): number {
  return (
    smoothNoise(x, y, baseScale, seed) * 0.54 +
    smoothNoise(x + 193, y - 127, baseScale * 0.46, seed + 17) * 0.30 +
    smoothNoise(x - 89, y + 251, baseScale * 0.21, seed + 37) * 0.16
  );
}

function lerpRgb(a: RGB, b: RGB, t: number): RGB {
  const ct = Math.max(0, Math.min(1, t));
  return {
    r: Math.round(a.r + (b.r - a.r) * ct),
    g: Math.round(a.g + (b.g - a.g) * ct),
    b: Math.round(a.b + (b.b - a.b) * ct),
  };
}

/** Plots pixel preserving existing alpha mask (crucial for seamless feathered gateway apron!). */
function pxPlotKeepAlpha(bmp: SpriteBitmap, x: number, y: number, c: RGB, alpha = 255): void {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || ix >= bmp.w || iy < 0 || iy >= bmp.h) return;
  const o = (iy * bmp.w + ix) * 4;
  if (bmp.rgba[o + 3] < 24) return;
  if (alpha >= 250) {
    bmp.rgba[o] = c.r;
    bmp.rgba[o + 1] = c.g;
    bmp.rgba[o + 2] = c.b;
  } else {
    const t = alpha / 255;
    const inv = 1 - t;
    bmp.rgba[o] = Math.round(c.r * t + bmp.rgba[o] * inv);
    bmp.rgba[o + 1] = Math.round(c.g * t + bmp.rgba[o + 1] * inv);
    bmp.rgba[o + 2] = Math.round(c.b * t + bmp.rgba[o + 2] * inv);
  }
}

function drawSculptedBlade(
  bmp: SpriteBitmap,
  baseX: number,
  baseY: number,
  height: number,
  archX: number,
  cRoot: RGB,
  cMid: RGB,
  cTip: RGB,
  broad = true,
): void {
  const steps = Math.max(2, Math.round(height));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(baseX + archX * Math.pow(t, 1.55));
    const y = Math.round(baseY - height * t + Math.abs(archX) * 0.22 * t * t);
    const col = t < 0.30 ? cRoot : t < 0.72 ? cMid : cTip;
    pxPlotKeepAlpha(bmp, x, y, col);
    if (broad && t < 0.48) {
      pxPlotKeepAlpha(bmp, x + (archX >= 0 ? -1 : 1), y, t < 0.22 ? cRoot : cMid);
    }
  }
}

/** Exact Sea-of-Stars / V8.0 sculpted overlapping multi-blade turf cushion! */
function stampPainterlyTurfCluster(
  bmp: SpriteBitmap,
  x: number,
  y: number,
  light: number,
  seed: number,
  isDry: boolean,
  isSedge: boolean,
): void {
  let cSh: RGB, cMid: RGB, cLit: RGB, cTip: RGB;
  if (isDry) {
    cSh = T.gShade1; cMid = T.dry0; cLit = T.dry1; cTip = light > 0.66 ? T.dry3 : T.dry2;
  } else if (isSedge) {
    cSh = T.gDeep0; cMid = T.sedge0; cLit = T.sedge1; cTip = light > 0.55 ? T.sedge3 : T.sedge2;
  } else if (light < 0.27) {
    cSh = T.gDeep0; cMid = T.gDeep1; cLit = T.gShade0; cTip = T.gShade1;
  } else if (light < 0.46) {
    cSh = T.gDeep1; cMid = T.gShade0; cLit = T.gShade1; cTip = T.gMid1;
  } else if (light < 0.64) {
    cSh = T.gShade0; cMid = T.gMid0; cLit = T.gMid1; cTip = T.gLit1;
  } else if (light < 0.80) {
    cSh = T.gShade1; cMid = T.gMid1; cLit = T.gLit0; cTip = T.gSun0;
  } else {
    cSh = T.gMid0; cMid = T.gLit0; cLit = T.gLit1; cTip = T.gSun1;
  }

  const style = Math.floor(seed * 3);
  if (style === 0) {
    for (let dx = -3; dx <= 3; dx++) pxPlotKeepAlpha(bmp, x + dx, y + 1, cSh);
    for (let dx = -3; dx <= 3; dx++) pxPlotKeepAlpha(bmp, x + dx, y, cMid);
    pxPlotKeepAlpha(bmp, x - 3, y - 1, cLit);
    pxPlotKeepAlpha(bmp, x - 2, y - 1, cLit);
    pxPlotKeepAlpha(bmp, x, y - 1, cLit);
    pxPlotKeepAlpha(bmp, x + 2, y - 1, cLit);
    pxPlotKeepAlpha(bmp, x + 3, y - 1, cMid);
    pxPlotKeepAlpha(bmp, x - 4, y - 2, cTip);
    pxPlotKeepAlpha(bmp, x - 1, y - 2, cTip);
    pxPlotKeepAlpha(bmp, x, y - 3, cTip);
    pxPlotKeepAlpha(bmp, x + 2, y - 2, cTip);
    pxPlotKeepAlpha(bmp, x + 3, y - 3, cTip);
  } else if (style === 1) {
    for (let dx = -3; dx <= 3; dx++) pxPlotKeepAlpha(bmp, x + dx, y + 1, cSh);
    drawSculptedBlade(bmp, x - 3, y, 4, -2.6, cMid, cLit, cTip, true);
    drawSculptedBlade(bmp, x - 1, y, 5, -0.8, cMid, cLit, cTip, true);
    drawSculptedBlade(bmp, x + 1, y, 5, 1.5, cMid, cLit, cTip, true);
    drawSculptedBlade(bmp, x + 3, y, 4, 2.8, cMid, cLit, cTip, false);
  } else {
    for (let dx = -2; dx <= 3; dx++) pxPlotKeepAlpha(bmp, x + dx, y + 1, cSh);
    for (let dx = -3; dx <= 3; dx++) pxPlotKeepAlpha(bmp, x + dx, y, cMid);
    pxPlotKeepAlpha(bmp, x - 2, y - 1, cLit);
    pxPlotKeepAlpha(bmp, x - 1, y - 1, cTip);
    pxPlotKeepAlpha(bmp, x + 1, y - 1, cLit);
    pxPlotKeepAlpha(bmp, x + 2, y - 1, cTip);
    pxPlotKeepAlpha(bmp, x, y - 2, cLit);
  }
}

function stampWildflowerBouquet(bmp: SpriteBitmap, x: number, y: number, variant: number): void {
  const f0 = variant === 0 ? T.flGold0 : variant === 1 ? T.flLav0 : T.flWhite0;
  const f1 = variant === 0 ? T.flGold1 : variant === 1 ? T.flLav1 : T.flWhite1;
  const f2 = variant === 0 ? T.flGold2 : T.flGold1;
  const blooms = [[-4, 1], [0, -2], [4, 0], [-1, 2]];
  for (const [ox, oy] of blooms) {
    const bx = x + ox;
    const by = y + oy;
    pxPlotKeepAlpha(bmp, bx, by + 2, T.gShade0);
    pxPlotKeepAlpha(bmp, bx - 1, by + 1, T.gMid0);
    pxPlotKeepAlpha(bmp, bx + 1, by + 1, T.gMid1);
    pxPlotKeepAlpha(bmp, bx, by + 1, f0);
    pxPlotKeepAlpha(bmp, bx - 1, by, f1);
    pxPlotKeepAlpha(bmp, bx + 1, by, f1);
    pxPlotKeepAlpha(bmp, bx, by - 1, f1);
    pxPlotKeepAlpha(bmp, bx, by, f2);
  }
}

function stampSteppingCobble(bmp: SpriteBitmap, x: number, y: number, big: boolean): void {
  const rx = big ? 4 : 2;
  const ry = big ? 2 : 1;
  for (let dy = -ry; dy <= ry; dy++) {
    for (let dx = -rx; dx <= rx; dx++) {
      if ((dx * dx) / (rx * rx + 0.5) + (dy * dy) / (ry * ry + 0.5) > 1.0) continue;
      const col = dy === ry ? T.peat1 : dy < 0 ? (dx < 0 ? T.stoneHi : T.stoneLit) : T.stoneMid;
      pxPlotKeepAlpha(bmp, x + dx, y + dy, col);
    }
  }
  if (big) {
    pxPlotKeepAlpha(bmp, x + rx - 1, y - 1, T.gMid1);
    pxPlotKeepAlpha(bmp, x + rx, y, T.gShade1);
  }
}

function drawSurfaceFeederRoot(
  bmp: SpriteBitmap,
  x0: number,
  y0: number,
  angle: number,
  len: number,
  seed: number,
): void {
  const steps = Math.round(len);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const wiggle = Math.sin(t * Math.PI * 2 + seed * 6.28) * 3.2 * t;
    const rx = Math.round(x0 + Math.cos(angle) * i - Math.sin(angle) * wiggle);
    const ry = Math.round(y0 + Math.sin(angle) * i * 0.45 + Math.cos(angle) * wiggle * 0.45);
    const thick = t < 0.38 ? 2 : t < 0.74 ? 1 : 0;
    pxPlotKeepAlpha(bmp, rx, ry + 2, T.peat1, 150);
    pxPlotKeepAlpha(bmp, rx, ry + 1, T.rootDark);
    pxPlotKeepAlpha(bmp, rx, ry, t < 0.62 ? T.rootMid : T.rootDark);
    if (thick >= 1) pxPlotKeepAlpha(bmp, rx, ry - 1, (i + Math.round(seed * 10)) % 4 === 0 ? T.rootMoss : T.rootLit);
    if (thick >= 2) pxPlotKeepAlpha(bmp, rx + 1, ry, T.rootMid);
  }
}

function fillSoftShadow(bmp: SpriteBitmap, cx: number, cy: number, rx: number, ry: number, c: RGB, maxA: number): void {
  const x0 = Math.floor(cx - rx - 1);
  const x1 = Math.ceil(cx + rx + 1);
  const y0 = Math.floor(cy - ry - 1);
  const y1 = Math.ceil(cy + ry + 1);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) / Math.max(0.5, rx);
      const dy = (y - cy) / Math.max(0.5, ry);
      const d2 = dx * dx + dy * dy;
      if (d2 <= 1.0) {
        const a = Math.round(maxA * (1 - d2 * 0.72));
        pxPlotKeepAlpha(bmp, x, y, c, a);
      }
    }
  }
}

function samplePathField(wx: number, wy: number): { dist: number; halfW: number; kind: string } {
  let bestDist = 99999;
  let bestHalfW = 28;
  let bestKind = 'meadow_earth';
  for (const ribbon of V161_ORGANIC_PATHS) {
    const hw = ribbon.width * 0.5;
    const pts = ribbon.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const pad = hw + 32;
      if (
        wx < Math.min(x0, x1) - pad ||
        wx > Math.max(x0, x1) + pad ||
        wy < Math.min(y0, y1) - pad ||
        wy > Math.max(y0, y1) + pad
      ) {
        continue;
      }
      const dx = x1 - x0;
      const dy = y1 - y0;
      const len2 = dx * dx + dy * dy;
      const t = len2 > 0 ? Math.max(0, Math.min(1, ((wx - x0) * dx + (wy - y0) * dy) / len2)) : 0;
      const d = Math.hypot(wx - (x0 + dx * t), wy - (y0 + dy * t));
      if (d < bestDist) {
        bestDist = d;
        bestHalfW = hw;
        bestKind = ribbon.kind;
      }
    }
  }
  return { dist: bestDist, halfW: bestHalfW, kind: bestKind };
}

export function sampleRiverSignedDist(wx: number, wy: number): { signedDist: number; poolFactor: number; centerX: number } {
  if (wy > 18 || wx > 420) return { signedDist: 999, poolFactor: 0, centerX: 0 };
  const r = sampleReedChimeRiver(wy);
  let sd = Math.abs(wx - r.centerX) - r.halfWidth;
  if (r.isBraided && r.secondaryCenterX !== undefined && r.secondaryHalfWidth !== undefined) {
    const sd2 = Math.abs(wx - r.secondaryCenterX) - r.secondaryHalfWidth;
    if (sd2 < sd) sd = sd2;
  }
  return { signedDist: sd, poolFactor: r.poolFactor, centerX: r.centerX };
}

export interface V161TuftPoint {
  x: number;
  y: number;
  species: number;
}

export interface V161TerrainResult {
  fullCanvas: SpriteBitmap;
  chunkPlates: Record<string, SpriteBitmap>;
  chunkTufts: Record<string, V161TuftPoint[]>;
}

export function buildRecoveryTerrain(props: readonly V161PropPlacement[]): V161TerrainResult {
  const bmp = createBitmap(V161_CANVAS_W, V161_CANVAS_H);
  const lightMap = new Float32Array(V161_CANVAS_W * V161_CANVAS_H);
  const maskFlags = new Uint8Array(V161_CANVAS_W * V161_CANVAS_H); // bit0=trail, bit1=water, bit2=court, bit3=gorge, bit4=meadow

  // =========================================================================
  // PASS A: RICH CONTINUOUS BASE SUBSTRATE, CURVED PATHS, COURT & SMOOTH RIVER
  // =========================================================================
  for (let ly = 0; ly < V161_CANVAS_H; ly++) {
    const wy = V161_ORIGIN_Y + ly;
    const riverRow = wy <= 24 ? sampleReedChimeRiver(wy) : null;

    for (let lx = 0; lx < V161_CANVAS_W; lx++) {
      const wx = V161_ORIGIN_X + lx;
      const cellIdx = ly * V161_CANVAS_W + lx;

      const wobble = (fbm(wx, wy, 140, 11) - 0.5) * 200;
      const meadowW = Math.max(0, Math.min(1, (wx - 340 + wobble) / 340)) * Math.max(0, Math.min(1, (180 - wy + wobble * 0.4) / 300));
      const gorgeW = Math.max(0, Math.min(1, (470 - wx - wobble) / 340));
      const s01W = Math.max(0, Math.min(1, (wy + 95) / 290)) * (1 - gorgeW * 0.6);

      const nMacro = fbm(wx, wy, 128, 23);
      const nFine = smoothNoise(wx, wy, 12, 41);

      // Natural golden sun-dappled meadow clearings (Resonance Amphitheater, Sun-Drop Glade, Northern Loop)
      const dAmphi = Math.hypot((wx - 1180) / 290, (wy - -640) / 245);
      const dGlade = Math.hypot((wx - 788) / 220, (wy - -784) / 185);
      const dNorth = Math.hypot((wx - 1120) / 250, (wy - -1140) / 160);
      const clearingSun = Math.max(
        dAmphi < 1 ? Math.pow(1 - dAmphi * dAmphi, 1.25) : 0,
        dGlade < 1 ? Math.pow(1 - dGlade * dGlade, 1.3) : 0,
        dNorth < 1 ? Math.pow(1 - dNorth * dNorth, 1.4) * 0.78 : 0,
      );

      const baseLight = Math.max(
        0.16,
        Math.min(
          0.95,
          0.34 + meadowW * 0.24 - gorgeW * 0.14 - s01W * 0.10 + (nMacro - 0.5) * 0.26 + clearingSun * 0.34,
        ),
      );
      lightMap[cellIdx] = baseLight;
      let flags = 0;
      if (gorgeW > 0.52) flags |= 8;
      if (meadowW > 0.45) flags |= 16;

      // Rich deep earthy-emerald under-moss base (matches v80_living_floor dark humus bed under turf clusters!)
      let col = lerpRgb(T.gDeep1, T.gShade1, baseLight);
      if (meadowW > 0.25) col = lerpRgb(col, T.gMid0, meadowW * 0.48 * baseLight);
      if (gorgeW > 0.25) col = lerpRgb(col, T.sedge0, gorgeW * 0.56);
      if (clearingSun > 0.1) col = lerpRgb(col, T.gMid1, clearingSun * 0.38);

      // 1. Carved Mossy-Limestone Acoustic Mosaic Court beneath Resonance Amphitheater (1180, -628)
      const amphiD = Math.hypot((wx - 1180) / 162, (wy - -628) / 124);
      if (amphiD < 1.05) {
        const ringBand = Math.abs(amphiD - 0.74);
        const stNoise = smoothNoise(wx, wy, 11, 88);
        const mossCrack = fbm(wx, wy, 20, 93);
        const isStoneTile = amphiD < 0.46 || ringBand < 0.13;
        if (isStoneTile && mossCrack < 0.62) {
          flags |= 4;
          const stCol = stNoise > 0.66 ? T.stoneHi : stNoise > 0.36 ? T.stoneLit : T.stoneMid;
          col = lerpRgb(col, stCol, 0.86);
          // Delicate carved concentric turquoise acoustic inlay groove
          if (Math.abs(amphiD - 0.74) < 0.022 && stNoise > 0.35) {
            col = lerpRgb(col, T.bioCyan, 0.52);
          }
        }
      }

      // 2. Organic Curving Woodland Trails (tactile layered dirt/pebble/moss shoulder!)
      const pf = samplePathField(wx, wy);
      const edgeWob = (fbm(wx, wy, 24, 61) - 0.5) * 16;
      const pathEdge = pf.halfW + edgeWob;
      if (pf.dist < pathEdge + 10) {
        const pt = Math.max(0, Math.min(1, 1 - pf.dist / Math.max(8, pathEdge)));
        const soilN = fbm(wx, wy, 18, 71);
        const pebN = smoothNoise(wx, wy, 7, 79);
        const centerCol =
          pf.kind === 'mossy_gorge_trail'
            ? pebN > 0.70 ? T.stoneLit : soilN > 0.52 ? T.soil1 : T.soil0
            : soilN > 0.64 ? T.soilWarm : soilN > 0.36 ? T.soil2 : T.soil1;
        if (pt > 0.24) {
          flags |= 1;
          col = lerpRgb(col, centerCol, Math.min(0.92, (pt - 0.14) * 1.35));
        } else if (pt > 0.06) {
          col = lerpRgb(col, T.soil0, pt * 1.4);
        }
      }

      // 3. Natural Mossy Basalt Ridge Step separating S02 Meadow & S04 Gorge
      const cliffCurveX = 456 + Math.sin(wy * 0.0065) * 58 + (fbm(wx, wy, 64, 151) - 0.5) * 40;
      const cliffDelta = wx - cliffCurveX;
      if (wy < -180 && wy > -1360 && cliffDelta > -24 && cliffDelta < 18 && pf.dist > pf.halfW + 10) {
        flags |= 4;
        if (cliffDelta > 6) col = lerpRgb(col, T.stoneHi, 0.72);
        else if (cliffDelta > -6) col = lerpRgb(col, T.stoneMid, 0.85);
        else col = lerpRgb(col, T.stoneDeep, 0.82);
      }

      // 4. Smooth C2 Gaussian Reed-Chime River, Pebble Banks & Turquoise Plunge Basin!
      if (riverRow !== null && wx < 420) {
        const bankWob = (fbm(wx, wy, 28, 131) - 0.5) * 18;
        let sd = Math.abs(wx - riverRow.centerX) - riverRow.halfWidth + bankWob;
        if (riverRow.isBraided && riverRow.secondaryCenterX !== undefined && riverRow.secondaryHalfWidth !== undefined) {
          const sd2 = Math.abs(wx - riverRow.secondaryCenterX) - riverRow.secondaryHalfWidth + bankWob * 0.7;
          if (sd2 < sd) sd = sd2;
        }
        const isFordZone = wy > -312 && wy < -202;

        if (sd < 24) {
          if (sd >= 8) {
            const bt = 1 - (sd - 8) / 16;
            const peb = smoothNoise(wx, wy, 7, 141);
            col = lerpRgb(col, peb > 0.64 ? T.stoneMid : T.wetBank, bt * 0.85);
            if (sd < 14) flags |= 2;
          } else if (sd >= 0) {
            flags |= 2;
            const peb = smoothNoise(wx, wy, 6, 143);
            col = peb > 0.74 ? T.foamMid : lerpRgb(T.stoneDark, T.watShallow, 0.50);
          } else {
            flags |= 2;
            const depth = Math.min(1, -sd / (isFordZone ? 70 : 38));
            const flowRib = Math.sin((wx * 0.14 + wy * 0.082) + fbm(wx, wy, 28, 161) * 4.2);
            const pebbleGlint = nFine;
            const poolT = riverRow.poolFactor;

            // Smoothly blend normal gorge rapids <-> deep turquoise plunge pool (ZERO hard cutoff!)
            const rapidsCol = depth < 0.20 ? T.watShallow : depth < 0.48 ? T.watEdge : depth < 0.78 ? T.watMid : T.watDeep;
            const poolCol = depth < 0.22 ? T.watShallow : depth < 0.50 ? T.watMid : depth < 0.80 ? T.watDeep : T.watAbyss;
            col = lerpRgb(rapidsCol, poolCol, poolT);

            if (isFordZone) {
              col = depth < 0.36 ? T.watShallow : depth < 0.74 ? T.watEdge : T.watMid;
              if (pebbleGlint > 0.68 && depth < 0.56) col = lerpRgb(col, T.stoneLit, 0.36);
              if (flowRib > 0.78) col = lerpRgb(col, T.foamMid, 0.52);
            } else {
              const swirl = Math.sin(Math.hypot(wx + 12, wy + 1110) * 0.16 + flowRib * 1.2);
              if (poolT > 0.35 && swirl > 0.76 && depth > 0.18) {
                col = lerpRgb(col, T.foamHi, 0.54 * poolT);
              } else if (flowRib > 0.76) {
                col = lerpRgb(col, T.foamMid, 0.58 * (1 - poolT * 0.4));
              } else if (flowRib > 0.56) {
                col = lerpRgb(col, T.watShallow, 0.42);
              }
            }
          }
        }
      }

      maskFlags[cellIdx] = flags;

      // Full-width feathered S01 southern transition (y = 160..325, extending gently down to 362 ONLY in the opened central archway corridor x=640..1580 so removed perimeter tree shadows blend cleanly)
      let alpha = 255;
      const inArchwayCorridor = wx > 640 && wx < 1580
        ? Math.min(1, Math.min((wx - 640) / 140, (1580 - wx) / 140))
        : 0;
      const fadeStartY = 165 + inArchwayCorridor * 92;
      const fadeSpanY = 140;
      if (wy > fadeStartY) {
        const edgeWobY = (fbm(wx, wy, 36, 199) - 0.5) * 44;
        const tFade = (wy + edgeWobY - fadeStartY) / fadeSpanY;
        const smooth = 1 - Math.max(0, Math.min(1, tFade));
        alpha = Math.round(smooth * smooth * (3 - 2 * smooth) * 255);
      }
      // Keep row cy=0 cleanly inside S01's floor span (x = 0..2048)
      if (wy >= 0 && wx < 0) {
        const tW = Math.max(0, Math.min(1, 1 - wy / 42));
        alpha = Math.round(tW * tW * 255);
      }

      const o = cellIdx * 4;
      bmp.rgba[o] = col.r;
      bmp.rgba[o + 1] = col.g;
      bmp.rgba[o + 2] = col.b;
      bmp.rgba[o + 3] = alpha;
    }
  }

  // =========================================================================
  // PASS B: WOVEN SEA-OF-STARS / V8.0 SCULPTED TURF CUSHIONS (~46,000 STAMPS!)
  // =========================================================================
  for (let ly = 8; ly < V161_CANVAS_H - 8; ly += 6) {
    for (let lx = 8; lx < V161_CANVAS_W - 8; lx += 8) {
      const ox = Math.round((hash2(lx, ly, 401) - 0.5) * 6);
      const oy = Math.round((hash2(lx, ly, 409) - 0.5) * 5);
      const sx = lx + ox;
      const sy = ly + oy;
      if (sx < 4 || sx >= V161_CANVAS_W - 4 || sy < 4 || sy >= V161_CANVAS_H - 4) continue;
      const idx = sy * V161_CANVAS_W + sx;
      if (bmp.rgba[idx * 4 + 3] < 48) continue;
      const fl = maskFlags[idx];
      if ((fl & (1 | 2 | 4)) !== 0) continue; // Keep trails, river water & stone courts clean!

      const light = lightMap[idx];
      const seed = hash2(sx, sy, 421);
      const isGorge = (fl & 8) !== 0;
      const isMeadow = (fl & 16) !== 0;
      const isDry = isMeadow && light > 0.72 && hash2(sx >> 4, sy >> 4, 433) > 0.52;
      const isSedge = isGorge && light < 0.48;
      stampPainterlyTurfCluster(bmp, sx, sy, light, seed, isDry, isSedge);
    }
  }

  // =========================================================================
  // PASS C: STEPPING COBBLES, WILDFLOWER BOUQUETS, FEEDER ROOTS & HUMUS SHADOWS
  // =========================================================================
  // 1. Stepping cobbles & grassy shoulder tufts framing curving trails
  for (const ribbon of V161_ORGANIC_PATHS) {
    const pts = ribbon.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const segLen = Math.hypot(x1 - x0, y1 - y0);
      const count = Math.max(1, Math.floor(segLen / 38));
      for (let k = 0; k < count; k++) {
        const t = (k + 0.3 + hash2(i, k, 211) * 0.4) / count;
        const wx = x0 + (x1 - x0) * t + (hash2(i, k, 213) - 0.5) * 20;
        const wy = y0 + (y1 - y0) * t + (hash2(i, k, 217) - 0.5) * 14;
        if (sampleRiverSignedDist(wx, wy).signedDist < 14) continue;
        stampSteppingCobble(bmp, wx - V161_ORIGIN_X, wy - V161_ORIGIN_Y, k % 2 === 0);
      }
    }
  }

  // 2. Physical Root-Contour Humus, Radiating Feeder Roots & Fallen Leaves beneath every hero prop!
  for (const prop of props) {
    if (!prop.shadow) continue;
    const lx = prop.x + prop.shadow.ox - V161_ORIGIN_X;
    const ly = prop.y + prop.shadow.oy - V161_ORIGIN_Y;
    if (lx < -120 || lx > V161_CANVAS_W + 120 || ly < -120 || ly > V161_CANVAS_H + 120) continue;

    fillSoftShadow(bmp, lx, ly, prop.shadow.rx, prop.shadow.ry, T.peat0, Math.round(prop.shadow.strength * 205));

    const isTree =
      prop.sprite.includes('reedwood') ||
      prop.sprite.includes('canopy') ||
      prop.sprite.includes('titan') ||
      prop.sprite.includes('full_tree');
    if (isTree) {
      fillSoftShadow(bmp, lx - 3, ly + 2, prop.shadow.rx * 0.56, prop.shadow.ry * 0.50, T.soil0, 130);
      for (let r = 0; r < 5; r++) {
        const ang = (r / 5) * Math.PI * 2 + hash2(Math.round(lx), r, 511) * 0.6;
        drawSurfaceFeederRoot(bmp, lx, ly, ang, 24 + hash2(r, Math.round(ly), 521) * 22, hash2(r, Math.round(lx), 523));
      }
      for (let leaf = 0; leaf < 12; leaf++) {
        const ang = (leaf / 12) * Math.PI * 2 + hash2(Math.round(lx), leaf, 251);
        const d = prop.shadow.rx * (0.45 + hash2(leaf, Math.round(ly), 257) * 0.45);
        const fx = lx + Math.cos(ang) * d;
        const fy = ly + Math.sin(ang) * d * 0.46;
        const lc = leaf % 3 === 0 ? T.leafGold : leaf % 2 === 0 ? T.leafAmber : T.leafRust;
        pxPlotKeepAlpha(bmp, fx, fy + 1, T.peat1, 140);
        pxPlotKeepAlpha(bmp, fx, fy, lc);
        pxPlotKeepAlpha(bmp, fx + 1, fy, lc);
      }
    }
  }

  // 3. Sculpted Wildflower Bouquets across Sunlit S02 Meadows!
  for (let i = 0; i < 360; i++) {
    const wx = 530 + hash2(i, 1, 307) * 1250;
    const wy = -1390 + hash2(i, 2, 307) * 1550;
    const lx = Math.round(wx - V161_ORIGIN_X);
    const ly = Math.round(wy - V161_ORIGIN_Y);
    if (lx < 8 || lx >= V161_CANVAS_W - 8 || ly < 8 || ly >= V161_CANVAS_H - 8) continue;
    const idx = ly * V161_CANVAS_W + lx;
    if ((maskFlags[idx] & (1 | 2 | 4)) !== 0) continue;
    stampWildflowerBouquet(bmp, lx, ly, i % 5 === 0 ? 1 : i % 3 === 0 ? 2 : 0);
  }

  // =========================================================================
  // PASS D: SLICE SEAMLESSLY INTO EXACT 512 x 512 STREAMED CHUNK PLATES + TUFTS
  // =========================================================================
  const chunkPlates: Record<string, SpriteBitmap> = {};
  const chunkTufts: Record<string, V161TuftPoint[]> = {};

  for (const ch of V161_ACTIVE_CHUNKS) {
    const key = chunkKey(ch);
    const plate = createBitmap(V161_CHUNK_PX, V161_CHUNK_PX);
    const srcX0 = ch.cx * V161_CHUNK_PX - V161_ORIGIN_X;
    const srcY0 = ch.cy * V161_CHUNK_PX - V161_ORIGIN_Y;

    for (let py = 0; py < V161_CHUNK_PX; py++) {
      const sy = srcY0 + py;
      if (sy < 0 || sy >= V161_CANVAS_H) continue;
      for (let px = 0; px < V161_CHUNK_PX; px++) {
        const sx = srcX0 + px;
        if (sx < 0 || sx >= V161_CANVAS_W) continue;
        const so = (sy * V161_CANVAS_W + sx) * 4;
        const doff = (py * V161_CHUNK_PX + px) * 4;
        plate.rgba[doff] = bmp.rgba[so];
        plate.rgba[doff + 1] = bmp.rgba[so + 1];
        plate.rgba[doff + 2] = bmp.rgba[so + 2];
        plate.rgba[doff + 3] = bmp.rgba[so + 3];
      }
    }
    chunkPlates[key] = plate;

    const tufts: V161TuftPoint[] = [];
    const targetCount = ch.featheredGateway ? 30 : ch.subregion === 'S02_CHIME_MEADOWS' ? 76 : 56;
    const seedBase = (ch.cx + 10) * 97 + (ch.cy + 10) * 193;
    for (let n = 0; n < targetCount * 2 && tufts.length < targetCount; n++) {
      const wx = ch.cx * V161_CHUNK_PX + 18 + hash2(n, 1, seedBase) * (V161_CHUNK_PX - 36);
      const wy = ch.cy * V161_CHUNK_PX + 18 + hash2(n, 2, seedBase) * (V161_CHUNK_PX - 36);
      if (ch.featheredGateway && wy > 215) continue;
      if (wx > 1795 || wx < -420 || wy < -2490) continue;
      if (sampleRiverSignedDist(wx, wy).signedDist < 16) continue;
      const pf = samplePathField(wx, wy);
      if (pf.dist < pf.halfW - 6) continue;
      if (Math.hypot(wx - 1180, wy + 628) < 96) continue;

      const rPick = hash2(n, 3, seedBase);
      let sp = 0;
      if (ch.subregion === 'S04_REED_CHIME_GORGE') {
        sp = rPick < 0.45 ? 3 : rPick < 0.72 ? 6 : rPick < 0.88 ? 7 : 0;
      } else {
        sp = rPick < 0.30 ? 0 : rPick < 0.54 ? 1 : rPick < 0.72 ? 2 : rPick < 0.86 ? 4 : 5;
      }
      tufts.push({ x: Math.round(wx), y: Math.round(wy), species: sp });
    }
    chunkTufts[key] = tufts;
  }

  return { fullCanvas: bmp, chunkPlates, chunkTufts };
}

export function chunkKey(ch: ChunkCoord): string {
  return `${ch.cx}_${ch.cy}`;
}
