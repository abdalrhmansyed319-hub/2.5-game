import {
  type RGB,
  type SpriteBitmap,
  blitAlpha,
  createBitmap,
  hexToRgb,
  loadPngRgba,
} from './r05PaletteAndBaker';
import {
  R05_HORIZON_BAND_H,
  R05_WORLD_H,
  R05_WORLD_W,
  getNorthCliffEdgeY,
  getRavineCenterY,
  getRavineHalfWidth,
  getTerrace1BoundaryY,
  getTerrace2BoundaryY,
  getTerrace3BoundaryY,
  getTerraceTier,
  isInRavineChasm,
  isOnRavineBridge,
  isOnTerraceRamp,
} from './r05WorldDef';

function hash2(x: number, y: number, s = 0): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function vnoise(x: number, y: number, scale: number, seed: number): number {
  const fx = x / scale;
  const fy = y / scale;
  const ix = Math.floor(fx);
  const iy = Math.floor(fy);
  const ux = fx - ix;
  const uy = fy - iy;
  const sx = ux * ux * (3 - 2 * ux);
  const sy = uy * uy * (3 - 2 * uy);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return (a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy;
}

function fbm(x: number, y: number, scale: number, seed: number): number {
  return (
    vnoise(x, y, scale, seed) * 0.56 +
    vnoise(x, y, scale * 0.5, seed + 19) * 0.30 +
    vnoise(x, y, scale * 0.25, seed + 47) * 0.14
  );
}

function setRgb(rgba: Uint8Array, w: number, h: number, x: number, y: number, c: RGB): void {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || ix >= w || iy < 0 || iy >= h) return;
  const o = (iy * w + ix) * 4;
  rgba[o] = c.r;
  rgba[o + 1] = c.g;
  rgba[o + 2] = c.b;
  rgba[o + 3] = 255;
}

function blendRgb(rgba: Uint8Array, w: number, h: number, x: number, y: number, c: RGB, a: number): void {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || ix >= w || iy < 0 || iy >= h) return;
  const o = (iy * w + ix) * 4;
  const ia = 1 - a;
  rgba[o] = Math.round(rgba[o] * ia + c.r * a);
  rgba[o + 1] = Math.round(rgba[o + 1] * ia + c.g * a);
  rgba[o + 2] = Math.round(rgba[o + 2] * ia + c.b * a);
  rgba[o + 3] = 255;
}

const PAL = {
  ink: hexToRgb('#1e0c1c'),
  basDeep: hexToRgb('#24182a'),
  basPlum: hexToRgb('#2e2236'),
  basDark: hexToRgb('#3b3246'),
  basMid: hexToRgb('#505164'),
  basLit: hexToRgb('#6c7184'),
  basHi: hexToRgb('#8a91a2'),
  goldDark: hexToRgb('#996e48'),
  goldLip: hexToRgb('#c89858'),
  goldRim: hexToRgb('#e2b874'),
  goldHi: hexToRgb('#f4dc9e'),

  // Rich handcrafted silver-ochre & golden steppe plains weave
  turfRoot: hexToRgb('#584b38'),
  turfShadow: hexToRgb('#6f5f47'),
  turfOchre: hexToRgb('#897759'),
  turfMid: hexToRgb('#a1906f'),
  turfGold: hexToRgb('#b8a682'),
  turfLit: hexToRgb('#cebe98'),
  turfBright: hexToRgb('#e2d5b2'),
  turfCream: hexToRgb('#efe4c6'),

  // Cool silver-sage wind-wave sheen
  silvRoot: hexToRgb('#5e6358'),
  silvDark: hexToRgb('#798074'),
  silvMid: hexToRgb('#979f91'),
  silvLit: hexToRgb('#b4bcb0'),
  silvHi: hexToRgb('#cfd5c6'),

  // Warm iron-ochre highland earth & footpaths
  pathDeep: hexToRgb('#6d5841'),
  pathMid: hexToRgb('#947c5d'),
  pathLit: hexToRgb('#b9a07c'),
  pathHi: hexToRgb('#d4be98'),
  ironDust: hexToRgb('#8e5c42'),

  // Ecotone moss weave matching V8.0 Living Forest eastern margin
  ecoDeep: hexToRgb('#1c3629'),
  ecoDark: hexToRgb('#2b4f38'),
  ecoMid: hexToRgb('#406c45'),
  ecoLit: hexToRgb('#608e52'),
  ecoWarm: hexToRgb('#8ba35e'),
};

/**
 * Handcrafted woven wind-swept steppe grass tuft cluster (matches V8.0 Living Forest's
 * rich multi-blade woven pixel carpet density, sculpted specifically for R05's wind-swept silver-ochre!).
 */
function stampWovenSteppeTuft(
  rgba: Uint8Array,
  w: number,
  h: number,
  cx: number,
  cy: number,
  variant: number,
  silvery: boolean,
  sunlit: boolean
): void {
  const cRoot = silvery ? PAL.silvRoot : PAL.turfRoot;
  const cShd = silvery ? PAL.silvDark : PAL.turfShadow;
  const cMid = silvery ? PAL.silvMid : PAL.turfMid;
  const cLit = silvery ? PAL.silvLit : sunlit ? PAL.turfBright : PAL.turfLit;
  const cTip = silvery ? PAL.silvHi : sunlit ? PAL.turfCream : PAL.turfBright;

  if (variant === 0) {
    // Broad sweeping wind-combed prairie ribbon leaning east (+X)
    for (let dx = -4; dx <= 4; dx++) setRgb(rgba, w, h, cx + dx, cy + 2, cRoot);
    for (let dx = -4; dx <= 5; dx++) setRgb(rgba, w, h, cx + dx, cy + 1, dx < -2 || dx > 3 ? cShd : cMid);
    for (let dx = -2; dx <= 6; dx++) setRgb(rgba, w, h, cx + dx, cy, dx % 3 === 0 ? cMid : cLit);
    setRgb(rgba, w, h, cx - 1, cy - 1, cLit);
    setRgb(rgba, w, h, cx + 1, cy - 1, cTip);
    setRgb(rgba, w, h, cx + 3, cy - 1, cTip);
    setRgb(rgba, w, h, cx + 5, cy - 1, cLit);
    setRgb(rgba, w, h, cx + 7, cy - 1, cMid);
    setRgb(rgba, w, h, cx + 2, cy - 2, cTip);
    setRgb(rgba, w, h, cx + 5, cy - 2, cTip);
  } else if (variant === 1) {
    // Overlapping layered steppe turf pillow (creates lush directional prairie texture!)
    for (let dx = -5; dx <= 4; dx++) setRgb(rgba, w, h, cx + dx, cy + 1, cShd);
    for (let dx = -4; dx <= 5; dx++) setRgb(rgba, w, h, cx + dx, cy, Math.abs(dx) >= 4 ? cShd : cMid);
    for (let dx = -2; dx <= 4; dx++) setRgb(rgba, w, h, cx + dx, cy - 1, dx % 2 === 0 ? cLit : cTip);
    setRgb(rgba, w, h, cx + 1, cy - 2, cTip);
    setRgb(rgba, w, h, cx + 3, cy - 2, cLit);
  } else if (variant === 2) {
    // Crisp wind-bent arching 3-blade silver-gold plume
    setRgb(rgba, w, h, cx - 2, cy + 1, cRoot);
    setRgb(rgba, w, h, cx - 1, cy + 1, cRoot);
    setRgb(rgba, w, h, cx, cy + 1, cShd);
    setRgb(rgba, w, h, cx + 1, cy + 1, cShd);
    setRgb(rgba, w, h, cx - 1, cy, cMid);
    setRgb(rgba, w, h, cx + 1, cy, cLit);
    setRgb(rgba, w, h, cx + 2, cy, cMid);
    setRgb(rgba, w, h, cx, cy - 1, cLit);
    setRgb(rgba, w, h, cx + 2, cy - 1, cTip);
    setRgb(rgba, w, h, cx + 4, cy - 1, cLit);
    setRgb(rgba, w, h, cx + 3, cy - 2, cTip);
    setRgb(rgba, w, h, cx + 5, cy - 2, cTip);
  } else {
    // Ground-hugging ochre weave cushion filling negative space softly
    for (let dx = -3; dx <= 3; dx++) setRgb(rgba, w, h, cx + dx, cy + 1, cShd);
    for (let dx = -2; dx <= 4; dx++) setRgb(rgba, w, h, cx + dx, cy, dx === 0 || dx === 2 ? cLit : cMid);
    setRgb(rgba, w, h, cx + 1, cy - 1, cLit);
    setRgb(rgba, w, h, cx + 3, cy - 1, cTip);
  }
}

/** Stamps a natural weathered basalt surface pebble or flat fractured stone plate into soil */
function stampFracturedBasaltPlate(
  rgba: Uint8Array,
  w: number,
  h: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  warmRim: boolean
): void {
  for (let dy = -ry - 1; dy <= ry + 2; dy++) {
    for (let dx = -rx - 1; dx <= rx + 1; dx++) {
      const n = (hash2(cx + dx, cy + dy, 91) - 0.5) * 0.24;
      const d = Math.hypot(dx / rx, dy / ry) + n;
      if (d > 1.05) continue;
      const px = cx + dx;
      const py = cy + dy;
      if (d > 0.88) {
        setRgb(rgba, w, h, px, py, PAL.basDeep);
      } else if (dy > ry * 0.45) {
        setRgb(rgba, w, h, px, py, PAL.basDark);
      } else if (dy < -ry * 0.25 && dx < rx * 0.35) {
        setRgb(rgba, w, h, px, py, warmRim ? PAL.goldRim : PAL.basHi);
      } else {
        setRgb(rgba, w, h, px, py, dx < 0 ? PAL.basLit : PAL.basMid);
      }
    }
  }
}

/**
 * PASS 2 ORGANIC FLOOD-BASALT TERRACE ESCARPMENT PAINTER
 * Replaces uniform vertical picket stripes with genuine irregular stepped volcanic basalt ledges:
 *   - Varied protruding rock clusters (10..26 px irregular shelves)
 *   - Horizontal fracture strata cracks & weathered golden-ochre upper soil lips
 *   - Scattered rubble talus stones & feathered plum-brown cast shadows at the cliff toe
 *   - Natural carved dusty ochre-and-slate stepped ramps (ZERO floating hexagon grids!)
 */
function paintOrganicBasaltTerrace(
  rgba: Uint8Array,
  w: number,
  h: number,
  xStart: number,
  xEnd: number,
  yFn: (x: number) => number,
  baseHeightPx: number,
  seed: number
): void {
  // Pre-build irregular rock column cluster widths across xStart..xEnd
  const blockId = new Int32Array(w);
  const blockStart = new Int32Array(w);
  const blockWidth = new Int32Array(w);
  const blockLipOffset = new Int32Array(w);
  const blockHeight = new Int32Array(w);
  let curX = 0;
  let bId = 0;
  while (curX < w) {
    const bw = 11 + Math.floor(hash2(bId, seed, 11) * 14); // varied 11..24 px wide rock buttresses!
    const lipOff = Math.round((hash2(bId, seed, 13) - 0.5) * 9); // jagged organic step protrusion!
    const hVar = Math.round((hash2(bId, seed, 17) - 0.5) * 10);
    for (let i = 0; i < bw && curX + i < w; i++) {
      blockId[curX + i] = bId;
      blockStart[curX + i] = curX;
      blockWidth[curX + i] = bw;
      blockLipOffset[curX + i] = lipOff;
      blockHeight[curX + i] = Math.max(18, baseHeightPx + hVar);
    }
    curX += bw;
    bId++;
  }

  for (let x = xStart; x <= xEnd; x++) {
    const baseLip = Math.round(yFn(x));
    if (isOnTerraceRamp(x, baseLip)) continue;

    // Taper smoothly into carved earthen ramp passes
    let rampFade = 1.0;
    for (let d = 1; d <= 22; d++) {
      if (isOnTerraceRamp(x - d, baseLip) || isOnTerraceRamp(x + d, baseLip)) {
        rampFade = Math.min(rampFade, d / 22);
      }
    }

    const bid = blockId[x];
    const bLocal = x - blockStart[x];
    const bw = blockWidth[x];
    const lipY = baseLip + Math.round(blockLipOffset[x] * rampFade);
    const ch = Math.max(10, Math.round(blockHeight[x] * (0.35 + 0.65 * rampFade)));
    const isCrack = bLocal === 0;
    const isSunBevel = bLocal >= 1 && bLocal <= Math.max(2, Math.floor(bw * 0.28));
    const isRightShadow = bLocal >= Math.floor(bw * 0.72);
    const shelfCrackY = Math.round(ch * (0.34 + hash2(bid, seed, 23) * 0.36));

    // 1. Overhanging warm sunlit upper terrace lip (golden-ochre rim blending into grass above)
    for (let dy = -5; dy <= 0; dy++) {
      const py = lipY + dy;
      if (dy <= -4) {
        blendRgb(rgba, w, h, x, py, PAL.turfBright, 0.55);
      } else if (dy === -3) {
        setRgb(rgba, w, h, x, py, isSunBevel ? PAL.goldHi : PAL.goldRim);
      } else if (dy === -2) {
        setRgb(rgba, w, h, x, py, isRightShadow ? PAL.goldDark : PAL.goldLip);
      } else if (dy === -1) {
        setRgb(rgba, w, h, x, py, isCrack ? PAL.ink : isSunBevel ? PAL.goldRim : PAL.basLit);
      } else {
        setRgb(rgba, w, h, x, py, PAL.ink);
      }
    }

    // 2. Sculpted multi-strata vertical volcanic basalt cliff face
    for (let dy = 1; dy <= ch; dy++) {
      const py = lipY + dy;
      const frac = dy / ch;
      const micro = hash2(x, py, seed + 31);
      let col: RGB;
      if (isCrack) {
        col = dy % 7 === 0 ? PAL.basDeep : PAL.ink;
      } else if (Math.abs(dy - shelfCrackY) <= 1) {
        // Horizontal stepped lava cooling ledge with subtle golden dust catch on lower lip!
        col = dy === shelfCrackY ? PAL.ink : dy < shelfCrackY ? PAL.basDeep : PAL.goldDark;
      } else if (isSunBevel) {
        col = frac < 0.22 ? PAL.goldLip : frac < 0.58 ? (micro > 0.7 ? PAL.basHi : PAL.basLit) : PAL.basMid;
      } else if (isRightShadow) {
        col = frac < 0.35 ? PAL.basDark : PAL.basPlum;
      } else {
        col = frac < 0.25 ? PAL.basLit : frac < 0.65 ? (micro > 0.75 ? PAL.basLit : PAL.basMid) : PAL.basDark;
      }
      setRgb(rgba, w, h, x, py, col);
    }

    // 3. Soft plum-brown cliff cast shadow & base ink contact line
    setRgb(rgba, w, h, x, lipY + ch + 1, PAL.ink);
    const shdLen = Math.round(ch * 0.55);
    for (let dy = 1; dy <= shdLen; dy++) {
      const a = (1 - dy / (shdLen + 1)) * 0.44;
      blendRgb(rgba, w, h, x + Math.round(dy * 0.35), lipY + ch + 1 + dy, PAL.basPlum, a);
    }

    // 4. Scattered small talus stones resting organically along the cliff toe
    if (bLocal === Math.floor(bw * 0.5) && hash2(bid, seed, 41) > 0.52 && rampFade > 0.6) {
      stampFracturedBasaltPlate(rgba, w, h, x, lipY + ch + 4, 5 + (bid % 4), 3, true);
    }
  }

  // 5. Natural carved golden-ochre & weathered basalt stepped ramp passes!
  // Find contiguous ramp spans and paint organic dusty earth slopes + 3 worn stone step ledges
  let inRamp = false;
  let rStart = 0;
  for (let x = xStart; x <= xEnd + 1; x++) {
    const lipY = Math.round(yFn(Math.min(x, w - 1)));
    const onR = x <= xEnd && isOnTerraceRamp(x, lipY);
    if (onR && !inRamp) {
      inRamp = true;
      rStart = x;
    } else if (!onR && inRamp) {
      inRamp = false;
      const rEnd = x - 1;
      const rMid = Math.round((rStart + rEnd) * 0.5);
      const rHalf = Math.max(24, (rEnd - rStart) * 0.5);
      const midY = Math.round(yFn(rMid));

      // Smooth painterly compacted dusty steppe earth ramp slope (coherent clusters, zero salt-and-pepper noise!)
      for (let rx = rStart - 10; rx <= rEnd + 10; rx++) {
        const edgeDist = Math.abs(rx - rMid) / (rHalf + 10);
        const ly = Math.round(yFn(Math.max(0, Math.min(w - 1, rx))));
        for (let dy = -14; dy <= baseHeightPx + 14; dy++) {
          const py = ly + dy;
          const vDist = Math.abs(dy - baseHeightPx * 0.45) / (baseHeightPx * 0.85 + 14);
          const mask = Math.max(0, 1 - Math.max(edgeDist * edgeDist, vDist * vDist * 0.85));
          if (mask <= 0.05) continue;
          const n = fbm(rx, py, 24, seed + 55);
          const col = n > 0.62 ? PAL.pathHi : n > 0.42 ? PAL.pathLit : PAL.pathMid;
          blendRgb(rgba, w, h, rx, py, col, Math.min(0.86, mask * 1.15));
        }
      }

      // 3 chunky hand-laid weathered basalt stair-slab benches embedded cleanly across the ramp!
      for (let st = 0; st < 3; st++) {
        const sy = midY + 4 + st * Math.round(baseHeightPx * 0.34);
        const span = Math.round(rHalf * (0.78 - st * 0.05));
        let sx = rMid - span;
        let slabIdx = 0;
        while (sx < rMid + span) {
          const sw = 12 + Math.floor(hash2(slabIdx + st * 17, seed, 61) * 10);
          const xEndSlab = Math.min(rMid + span, sx + sw);
          const yOff = (slabIdx % 2 === 0 ? 0 : 1);
          for (let rx = sx; rx <= xEndSlab; rx++) {
            const isEdge = rx === sx || rx === xEndSlab;
            setRgb(rgba, w, h, rx, sy + yOff - 1, isEdge ? PAL.basDeep : PAL.goldRim);
            setRgb(rgba, w, h, rx, sy + yOff, isEdge ? PAL.basDeep : PAL.basLit);
            setRgb(rgba, w, h, rx, sy + yOff + 1, isEdge ? PAL.basDeep : PAL.basMid);
            setRgb(rgba, w, h, rx, sy + yOff + 2, PAL.basDark);
            blendRgb(rgba, w, h, rx, sy + yOff + 3, PAL.basPlum, 0.48);
          }
          sx = xEndSlab + 3;
          slabIdx++;
        }
      }

      // Flanking natural basalt cheek-boulders anchoring the left and right ramp edges!
      stampFracturedBasaltPlate(rgba, w, h, rStart - 5, Math.round(yFn(rStart)) + 16, 10, 6, true);
      stampFracturedBasaltPlate(rgba, w, h, rEnd + 5, Math.round(yFn(rEnd)) + 16, 10, 6, false);
    }
  }
}

/**
 * PASS 2 HANDCRAFTED 2048x1280 R05 BASALT STEPPE TERRAIN
 * Lush woven silver-ochre & golden steppe plains + seamless feathered R02 NE ecotone +
 * organic stepped flood-basalt escarpments + sculpted Wind-Flute Ravine natural stone arch bridge!
 */
export function buildR05SteppeTerrain(
  horizonPanorama: SpriteBitmap,
  v80FloorPath?: string
): SpriteBitmap {
  const w = R05_WORLD_W;
  const h = R05_WORLD_H;
  const bmp = createBitmap(w, h);
  const rgba = bmp.rgba;

  let v80Floor: SpriteBitmap | null = null;
  if (v80FloorPath) {
    try {
      v80Floor = loadPngRgba(v80FloorPath);
    } catch {
      v80Floor = null;
    }
  }

  // 1. Rich cohesive base steppe earth + feathered R02 Living Forest eastern ecotone (ZERO vertical cut line!)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tier = getTerraceTier(x, y);
      // Sweeping NE->SW directional wind-prairie macro undulations
      const macro = fbm(x * 0.72 + y * 0.42, y * 1.15 - x * 0.28, 160, 1501);
      const midWave = fbm(x * 0.9 + y * 0.5, y * 1.0 - x * 0.3, 64, 1511);
      const windSheen = Math.sin(x * 0.011 + y * 0.015 + macro * 2.8) * 0.5 + 0.5;
      const elevLift = tier === 4 ? 0.06 : tier === 3 ? 0.03 : tier === 2 ? 0.0 : -0.03;
      const v = macro * 0.58 + midWave * 0.28 + windSheen * 0.14 + elevLift;

      // Smooth warm ochre-to-silver-gold prairie base (NO harsh blobby brown patches!)
      let col: RGB;
      // Exposed flat flood-basalt bedrock around L08 Whispering Monoliths amphitheater & upper ridge
      const distL08 = Math.hypot((x - 1425) * 0.9, (y - 548) * 1.15);
      const basaltMask =
        (distL08 < 185 && fbm(x, y, 52, 1589) > 0.36 + (distL08 / 185) * 0.28) ||
        (tier === 4 && fbm(x, y, 68, 1581) > 0.62);

      if (basaltMask) {
        col = v > 0.60 ? PAL.basLit : v > 0.42 ? PAL.basMid : PAL.basDark;
      } else if (v > 0.69) {
        col = windSheen > 0.58 ? PAL.silvLit : PAL.turfBright;
      } else if (v > 0.56) {
        col = windSheen > 0.64 ? PAL.silvMid : PAL.turfLit;
      } else if (v > 0.44) {
        col = PAL.turfGold;
      } else if (v > 0.32) {
        col = PAL.turfMid;
      } else {
        col = PAL.turfOchre;
      }

      // Subtle iron-oxide dusty undertones near ravine & basalt bases (soft blend, never abrupt puddles!)
      const ironNoise = fbm(x, y, 140, 1543);
      if (!basaltMask && ironNoise > 0.66 && y > 620) {
        const ia = Math.min(0.32, (ironNoise - 0.66) * 1.6);
        col = {
          r: Math.round(col.r * (1 - ia) + PAL.ironDust.r * ia),
          g: Math.round(col.g * (1 - ia) + PAL.ironDust.g * ia),
          b: Math.round(col.b * (1 - ia) + PAL.ironDust.b * ia),
        };
      }

      // SEAMLESS FEATHERED R02 SINGING CANOPY ECOTONE (Zone 1 west edge, x = 0..310, y > 620)
      // Uses organic multi-frequency scalloped transition + continuous v80Floor wrap -> ZERO straight vertical seam!
      const ecoNoise = fbm(x, y, 58, 1599);
      const ecoEdgeX = 215 + (ecoNoise - 0.5) * 115 + (y > 900 ? 48 : -35);
      if (x < ecoEdgeX + 75 && y > 580) {
        const vertFade = Math.min(1, Math.max(0, (y - 580) / 140));
        const rawT = (ecoEdgeX - x + 35) / 150;
        const tEco = Math.max(0, Math.min(1, rawT)) * vertFade;
        const smoothEco = tEco * tEco * (3 - 2 * tEco);
        if (smoothEco > 0.01) {
          let forestCol: RGB;
          if (v80Floor) {
            // Sample seamlessly from real production Living Forest eastern margin without ever running out of bounds!
            const sx = ((v80Floor.w - 340 + x) % v80Floor.w + v80Floor.w) % v80Floor.w;
            const sy = Math.max(0, Math.min(v80Floor.h - 1, Math.round(280 + (y - 680) * 0.85)));
            const vo = (sy * v80Floor.w + sx) * 4;
            forestCol = { r: v80Floor.rgba[vo], g: v80Floor.rgba[vo + 1], b: v80Floor.rgba[vo + 2] };
          } else {
            forestCol = v > 0.54 ? PAL.ecoLit : PAL.ecoMid;
          }
          // Mid-zone olive-gold dry moss transition between lush emerald R02 and dry silver-ochre R05!
          const oliveMix = Math.sin(smoothEco * Math.PI) * 0.35;
          const blendedR = Math.round(col.r * (1 - smoothEco) + forestCol.r * smoothEco);
          const blendedG = Math.round(col.g * (1 - smoothEco) + forestCol.g * smoothEco);
          const blendedB = Math.round(col.b * (1 - smoothEco) + forestCol.b * smoothEco);
          col = {
            r: Math.round(blendedR * (1 - oliveMix) + PAL.ecoWarm.r * oliveMix),
            g: Math.round(blendedG * (1 - oliveMix) + PAL.ecoWarm.g * oliveMix),
            b: Math.round(blendedB * (1 - oliveMix) + PAL.ecoWarm.b * oliveMix),
          };
        }
      }

      setRgb(rgba, w, h, x, y, col);
    }
  }

  // 2. DENSE HANDCRAFTED WOVEN STEPPE GRASS CARPET (matches V8.0's painterly pixel density in R05 silver-ochre!)
  for (let y = R05_HORIZON_BAND_H + 28; y < h - 8; y += 7) {
    for (let x = 148; x < w - 10; x += 10) {
      const jx = x + Math.round((hash2(x, y, 71) - 0.5) * 8);
      const jy = y + Math.round((hash2(x, y, 73) - 0.5) * 5);
      if (jy < getNorthCliffEdgeY(jx) + 12) continue;
      if (isInRavineChasm(jx, jy)) continue;

      // Skip deep forest interior left of ecotone feather so v80Floor emerald turf shines cleanly
      const ecoNoise = fbm(jx, jy, 58, 1599);
      const ecoEdgeX = 205 + (ecoNoise - 0.5) * 105 + (jy > 900 ? 40 : -35);
      if (jx < ecoEdgeX - 45 && jy > 660) continue;

      // Keep exposed dark basalt amphitheater stone shelves partly bare for rich figure-ground contrast!
      const distL08 = Math.hypot((jx - 1425) * 0.9, (jy - 548) * 1.15);
      if (distL08 < 165 && hash2(jx, jy, 77) < 0.78) continue;

      const windBand = Math.sin(jx * 0.012 + jy * 0.016 + fbm(jx, jy, 120, 1521) * 2.5) * 0.5 + 0.5;
      if (hash2(jx, jy, 79) > 0.52 + windBand * 0.34) continue;

      const variant =
        hash2(jx, jy, 83) > 0.72 ? 0 :
        hash2(jx, jy, 89) > 0.45 ? 1 :
        hash2(jx, jy, 97) > 0.5 ? 2 : 3;
      const silvery = windBand > 0.58;
      const sunlit = windBand > 0.38;
      stampWovenSteppeTuft(rgba, w, h, jx, jy, variant, silvery, sunlit);
    }
  }

  // 3. Hand-carved natural dusty earth & worn basalt-slab footpaths guiding the player organically!
  const trailChains: Array<Array<[number, number]>> = [
    [
      [40, 944], [215, 932], [362, 868], [492, 748], [546, 608],
      [786, 444], [1165, 578], [1398, 578], [1535, 388], [1525, 266],
    ],
    [
      [492, 748], [735, 916], [935, 864], [1148, 956], [1148, 1110],
    ],
    [
      [1148, 932], [1375, 845], [1630, 738], [1710, 646],
    ],
  ];

  for (const chain of trailChains) {
    for (let i = 0; i < chain.length - 1; i++) {
      const [x0, y0] = chain[i];
      const [x1, y1] = chain[i + 1];
      const dist = Math.hypot(x1 - x0, y1 - y0);
      const steps = Math.ceil(dist / 3);
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const px = x0 + (x1 - x0) * t + Math.sin(t * Math.PI * 2 + i) * 7;
        const py = y0 + (y1 - y0) * t + Math.cos(t * Math.PI * 2 + i) * 4;
        if (isInRavineChasm(px, py)) continue;

        for (let dy = -15; dy <= 15; dy++) {
          for (let dx = -15; dx <= 15; dx++) {
            const d = Math.hypot(dx, dy);
            if (d > 15) continue;
            const n = hash2(Math.round(px + dx), Math.round(py + dy), 161);
            const a = (1 - d / 15) * (0.58 + n * 0.22);
            const col = d < 7 ? (n > 0.5 ? PAL.pathHi : PAL.pathLit) : PAL.pathMid;
            blendRgb(rgba, w, h, px + dx, py + dy, col, a);
          }
        }
        // Subtle worn stepping-stone plates along the ancient Waystone Ridge path
        if (s % 16 === 6 && !isOnRavineBridge(px, py)) {
          stampFracturedBasaltPlate(rgba, w, h, Math.round(px), Math.round(py), 7, 4, true);
        }
      }
    }
  }

  // Scattered natural fractured surface basalt plates & tiny steppe pebbles for authentic geological grit
  for (let i = 0; i < 145; i++) {
    const rx = 250 + Math.floor(hash2(i, 1, 211) * (w - 290));
    const ry = R05_HORIZON_BAND_H + 55 + Math.floor(hash2(i, 2, 211) * (h - R05_HORIZON_BAND_H - 95));
    if (isInRavineChasm(rx, ry)) continue;
    if (hash2(i, 3, 211) > 0.45) {
      stampFracturedBasaltPlate(rgba, w, h, rx, ry, 4 + (i % 5), 2 + (i % 3), i % 2 === 0);
    }
  }

  // 4. Paint the 3 Organic Stepped Flood-Basalt Terrace Cliff Risers & Carved Ramps!
  paintOrganicBasaltTerrace(rgba, w, h, 225, 935, getTerrace1BoundaryY, 28, 101);
  paintOrganicBasaltTerrace(rgba, w, h, 0, w - 1, getTerrace2BoundaryY, 34, 202);
  paintOrganicBasaltTerrace(rgba, w, h, 0, w - 1, getTerrace3BoundaryY, 36, 303);

  // 5. Paint the Rugged Wind-Flute Ravine Chasm & Natural Sculpted Volcanic Basalt Arch Bridge!
  for (let x = 900; x <= 1620; x++) {
    const hw = getRavineHalfWidth(x);
    if (hw <= 2) continue;
    const cy = getRavineCenterY(x);
    const jagN = Math.round((vnoise(x, 10, 18, 401) - 0.5) * 9);
    const jagS = Math.round((vnoise(x, 20, 18, 409) - 0.5) * 9);
    const northLip = Math.round(cy - hw) + jagN;
    const southLip = Math.round(cy + hw) + jagS;
    const colPhase = Math.floor((x + Math.sin(x * 0.05) * 4) / 15);
    const isCrack = (x + Math.round(Math.sin(x * 0.05) * 4)) % 15 === 0;

    for (let y = northLip - 4; y <= southLip + 6; y++) {
      if (y < northLip) {
        setRgb(rgba, w, h, x, y, y === northLip - 1 ? PAL.ink : y === northLip - 2 ? PAL.goldRim : PAL.goldLip);
      } else if (y <= northLip + 28 && y < southLip - 3) {
        const f = (y - northLip) / 28;
        const ledge = y === northLip + 12 + (colPhase % 4);
        const col = isCrack
          ? PAL.ink
          : ledge
            ? PAL.basDeep
            : f < 0.25
              ? (colPhase % 2 === 0 ? PAL.basLit : PAL.basMid)
              : f < 0.65
                ? PAL.basDark
                : PAL.basPlum;
        setRgb(rgba, w, h, x, y, col);
      } else if (y < southLip - 2) {
        // Cool plum-indigo canyon wind shadow abyss
        const d = Math.min(1, (y - (northLip + 28)) / Math.max(8, southLip - northLip - 28));
        setRgb(rgba, w, h, x, y, d < 0.45 ? PAL.basDeep : PAL.ink);
      } else if (y <= southLip + 2) {
        setRgb(rgba, w, h, x, y, y === southLip - 2 ? PAL.ink : y <= southLip ? PAL.goldRim : PAL.goldLip);
      } else {
        blendRgb(rgba, w, h, x, y, PAL.basPlum, 0.30);
      }
    }
  }

  // Organic Natural Fractured Basalt Arch Bridge spanning Wind-Flute Ravine (x = 1094..1208)
  for (let y = 935; y <= 1092; y++) {
    const cy = getRavineCenterY(1150);
    const hw = getRavineHalfWidth(1150);
    if (y < cy - hw - 10 || y > cy + hw + 10) continue;
    const ny = (y - cy) / (hw + 10);
    const waist = 1 - Math.cos(ny * Math.PI * 0.5) * 0.12;
    const jagL = Math.round((vnoise(10, y, 16, 421) - 0.5) * 9);
    const jagR = Math.round((vnoise(20, y, 16, 433) - 0.5) * 9);
    const x0 = Math.round(1150 - 54 * waist + jagL);
    const x1 = Math.round(1150 + 54 * waist + jagR);

    for (let x = x0 - 2; x <= x1 + 4; x++) {
      if (x < x0) {
        setRgb(rgba, w, h, x, y, x === x0 - 2 ? PAL.ink : PAL.goldRim);
      } else if (x > x1) {
        setRgb(rgba, w, h, x, y, x === x1 + 4 ? PAL.ink : PAL.basPlum);
      } else {
        const u = (x - x0) / Math.max(1, x1 - x0);
        // Organic irregular basalt slab masonry joints (varying staggered courses + wind-silt pockets!)
        const courseY = Math.floor((y + Math.sin(x * 0.08) * 3) / 17);
        const inHorizJoint = Math.abs(((y + Math.round(Math.sin(x * 0.08) * 3)) % 17)) === 0;
        const vJointX = 1118 + ((courseY * 29) % 52);
        const inVertJoint = Math.abs(x - vJointX) === 0;
        const dust = fbm(x, y, 22, 449);
        const endDust = Math.abs(ny) > 0.72 && dust > 0.36;
        let col: RGB;
        if ((inHorizJoint || inVertJoint) && !endDust) col = PAL.basDeep;
        else if (endDust || dust > 0.62) col = dust > 0.72 ? PAL.pathHi : PAL.pathLit;
        else if (u < 0.14) col = PAL.goldLip;
        else if (u < 0.52) col = courseY % 2 === 0 ? PAL.basLit : PAL.basMid;
        else col = courseY % 2 === 0 ? PAL.basMid : PAL.basDark;
        setRgb(rgba, w, h, x, y, col);
      }
    }
  }

  // 6. Composite the upgraded R06 Resonant Quartz Peaks Alpine Horizon Panorama along the northern boundary!
  blitAlpha(bmp, horizonPanorama, 0, 0);

  // Rugged weathered basalt escarpment rim overlooking the northern R06 alpine abyss
  for (let x = 0; x < w; x++) {
    const jag = Math.round((vnoise(x, 5, 22, 501) - 0.5) * 7);
    const edgeY = Math.round(getNorthCliffEdgeY(x)) + jag;
    const isCrack = (x + Math.round(Math.sin(x * 0.04) * 5)) % 17 === 0;
    for (let dy = -7; dy <= 11; dy++) {
      const py = edgeY + dy;
      if (dy < -3) {
        blendRgb(rgba, w, h, x, py, PAL.basMid, (dy + 8) * 0.15);
      } else if (dy <= 0) {
        setRgb(rgba, w, h, x, py, isCrack ? PAL.ink : dy === -3 ? PAL.basLit : PAL.basDark);
      } else if (dy <= 4) {
        setRgb(rgba, w, h, x, py, dy === 1 ? PAL.ink : dy <= 3 ? PAL.goldRim : PAL.goldLip);
      } else {
        blendRgb(rgba, w, h, x, py, PAL.turfBright, (12 - dy) * 0.11);
      }
    }
  }

  return bmp;
}
