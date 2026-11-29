import {
  type RGB,
  type SpriteBitmap,
  blitAlpha,
  createBitmap,
  hexToRgb,
} from './r05PaletteAndBaker';

function setPx(bmp: SpriteBitmap, x: number, y: number, c: RGB, a = 255): void {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || ix >= bmp.w || iy < 0 || iy >= bmp.h) return;
  const o = (iy * bmp.w + ix) * 4;
  bmp.rgba[o] = c.r;
  bmp.rgba[o + 1] = c.g;
  bmp.rgba[o + 2] = c.b;
  bmp.rgba[o + 3] = a;
}

function getA(bmp: SpriteBitmap, x: number, y: number): number {
  if (x < 0 || x >= bmp.w || y < 0 || y >= bmp.h) return 0;
  return bmp.rgba[(y * bmp.w + x) * 4 + 3];
}

function fillEllipse(bmp: SpriteBitmap, cx: number, cy: number, rx: number, ry: number, c: RGB): void {
  const x0 = Math.floor(cx - rx - 1);
  const x1 = Math.ceil(cx + rx + 1);
  const y0 = Math.floor(cy - ry - 1);
  const y1 = Math.ceil(cy + ry + 1);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1.0) setPx(bmp, x, y, c);
    }
  }
}

function fillPoly(bmp: SpriteBitmap, pts: Array<[number, number]>, c: RGB): void {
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
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
        setPx(bmp, x, y, c);
      }
    }
  }
}

function drawLine(bmp: SpriteBitmap, x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    setPx(bmp, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
  }
}

function addOutline(bmp: SpriteBitmap, outlineColor: RGB): void {
  const toOutline: Array<[number, number]> = [];
  for (let y = 1; y < bmp.h - 1; y++) {
    for (let x = 1; x < bmp.w - 1; x++) {
      if (getA(bmp, x, y) > 0) continue;
      if (
        getA(bmp, x - 1, y) > 0 ||
        getA(bmp, x + 1, y) > 0 ||
        getA(bmp, x, y - 1) > 0 ||
        getA(bmp, x, y + 1) > 0
      ) {
        toOutline.push([x, y]);
      }
    }
  }
  for (const [x, y] of toOutline) setPx(bmp, x, y, outlineColor);
}

const C = {
  ink: hexToRgb('#1e0c1c'),
  basDeep: hexToRgb('#24182a'),
  basDark: hexToRgb('#3a3044'),
  basMid: hexToRgb('#56576b'),
  basLit: hexToRgb('#7b8192'),
  basHi: hexToRgb('#9299a8'),
  goldDark: hexToRgb('#996e48'),
  goldMid: hexToRgb('#d4a668'),
  goldLit: hexToRgb('#e6bf7a'),
  goldHi: hexToRgb('#f4dc9e'),
  ochDeep: hexToRgb('#4f4435'),
  ochDark: hexToRgb('#78694f'),
  ochMid: hexToRgb('#a29476'),
  ochLit: hexToRgb('#cbbd98'),
  ochHi: hexToRgb('#ece1c2'),
  silvMid: hexToRgb('#adb5a6'),
  silvHi: hexToRgb('#cdd3c4'),
  crimDark: hexToRgb('#8e2822'),
  crimLit: hexToRgb('#e64a2e'),
  qtzDark: hexToRgb('#2f5368'),
  qtzMid: hexToRgb('#4a7a8c'),
  qtzLit: hexToRgb('#83bcc4'),
  qtzHi: hexToRgb('#aee2e6'),
  barkDark: hexToRgb('#4f4435'),
  barkMid: hexToRgb('#78553b'),
  barkLit: hexToRgb('#996e48'),
  ecoDeep: hexToRgb('#1a3026'),
  ecoDark: hexToRgb('#284a36'),
  ecoMid: hexToRgb('#3b6844'),
  ecoLit: hexToRgb('#568950'),
  ecoHi: hexToRgb('#79ab5b'),
  ecoGold: hexToRgb('#a2c66d'),
};

/**
 * 1. Ancient Fractured Basalt Waystone Cairn Marker (48x68 px) — PASS 2 RUGGED STONE CRAFT
 * Matches V8.0's sculptural pixel-art basalt/waystone density with stepped chipped faces,
 * golden upper-left bevels, cool plum-slate recesses, ochre lichen, and luminous turquoise spiral.
 */
export function buildWaystoneCairnSprite(): SpriteBitmap {
  const bmp = createBitmap(48, 68);

  // Jagged fractured hexagonal basalt base plinth (irregular chipped silhouette!)
  fillPoly(bmp, [[7, 56], [16, 49], [31, 49], [41, 55], [39, 63], [26, 66], [10, 63]], C.basDark);
  fillPoly(bmp, [[9, 55], [17, 50], [31, 50], [38, 54], [27, 58], [14, 58]], C.basLit);
  fillPoly(bmp, [[9, 55], [22, 58], [22, 65], [10, 63]], C.basMid);
  fillPoly(bmp, [[22, 58], [38, 54], [39, 63], [26, 66]], C.basDeep);
  drawLine(bmp, 9, 54, 18, 50, C.goldLit);
  drawLine(bmp, 18, 50, 29, 50, C.goldMid);
  // Base vertical basalt fracture lines
  drawLine(bmp, 16, 56, 16, 63, C.ink);
  drawLine(bmp, 28, 57, 29, 64, C.ink);

  // Main rough-hewn hexagonal basalt obelisk shaft (tapered organic rock edges!)
  fillPoly(bmp, [[12, 24], [19, 19], [29, 20], [36, 26], [35, 53], [24, 57], [13, 53]], C.basDark);
  // Sunlit left bevel facet
  fillPoly(bmp, [[12, 24], [19, 27], [19, 55], [13, 53]], C.basLit);
  fillPoly(bmp, [[12, 24], [15, 25], [15, 48], [13, 47]], C.goldMid);
  drawLine(bmp, 13, 25, 13, 44, C.goldLit);
  // Front weathered dark-slate stone tablet face
  fillPoly(bmp, [[19, 27], [30, 26], [30, 55], [19, 56]], C.basDark);
  // Cool plum-shadowed right basalt face
  fillPoly(bmp, [[30, 26], [36, 26], [35, 53], [30, 55]], C.basDeep);
  // Chipped horizontal strata ledges & crevices
  drawLine(bmp, 14, 34, 34, 33, C.basDeep);
  drawLine(bmp, 14, 49, 34, 48, C.ink);
  drawLine(bmp, 19, 27, 19, 55, C.basDeep);
  drawLine(bmp, 30, 26, 30, 54, C.ink);
  // Golden sunlit upper crown shoulder
  fillPoly(bmp, [[12, 24], [19, 19], [29, 20], [35, 25], [29, 27], [19, 27]], C.goldLit);
  fillPoly(bmp, [[24, 20], [29, 20], [35, 25], [29, 27]], C.basLit);

  // Stacked rough balancing cairn capstones (asymmetric weathered volcanic slabs)
  fillPoly(bmp, [[15, 13], [23, 8], [32, 12], [31, 20], [23, 22], [16, 19]], C.basMid);
  fillPoly(bmp, [[15, 13], [23, 8], [30, 11], [23, 15]], C.goldHi);
  fillPoly(bmp, [[23, 15], [32, 12], [31, 20], [23, 22]], C.basDeep);
  drawLine(bmp, 16, 19, 31, 19, C.ink);
  // Small leaning apex stone
  fillPoly(bmp, [[19, 7], [24, 4], [28, 7], [27, 11], [20, 11]], C.goldLit);
  setPx(bmp, 26, 8, C.basDark);
  setPx(bmp, 27, 9, C.basDeep);

  // Recessed dark spiral carving glowing softly with Waystone turquoise piezo-quartz!
  const spiralPts: Array<[number, number]> = [
    [22, 36], [24, 35], [26, 35], [28, 37], [28, 40], [27, 42],
    [25, 43], [22, 43], [21, 41], [21, 39], [23, 37], [25, 37],
    [26, 39], [25, 41], [23, 40], [24, 39],
  ];
  for (const [sx, sy] of spiralPts) {
    setPx(bmp, sx - 1, sy, C.qtzDark);
    setPx(bmp, sx, sy, C.qtzLit);
  }
  setPx(bmp, 24, 39, C.qtzHi);
  setPx(bmp, 25, 38, C.qtzHi);
  setPx(bmp, 26, 35, C.qtzHi);
  drawLine(bmp, 24, 44, 24, 54, C.qtzMid);
  setPx(bmp, 24, 47, C.qtzLit);
  setPx(bmp, 24, 51, C.qtzHi);

  // Highland golden-olive steppe moss/lichen clinging to upper-left windward shelves
  for (const [lx, ly, col] of [
    [14, 23, C.ecoLit], [15, 22, C.ecoGold], [16, 23, C.goldHi], [17, 23, C.ecoMid],
    [13, 52, C.ecoMid], [14, 51, C.ecoGold], [15, 52, C.ochLit],
    [32, 52, C.ochMid], [33, 51, C.ochLit],
  ] as Array<[number, number, RGB]>) {
    setPx(bmp, lx, ly, col);
  }

  addOutline(bmp, C.ink);
  return bmp;
}

/**
 * 2. Rift-Hound Pack Scout (fa_12) — 4-Frame Animated Prowling/Alert Strip (224x38, 4 frames of 56x38)
 * Sleek volcanic-slate spine armor, dusty silver-ochre flanks, acoustic fin ears, low crouch gait.
 */
export function buildRiftHoundAnimSheet(): SpriteBitmap {
  const fw = 56;
  const fh = 38;
  const sheet = createBitmap(fw * 4, fh);

  for (let f = 0; f < 4; f++) {
    const fr = createBitmap(fw, fh);
    const breathY = f === 1 || f === 2 ? 1 : 0;
    const headShiftX = f === 2 ? -1 : 0;
    const earLift = f === 1 ? -1 : f === 3 ? 1 : 0;
    const tailWag = f === 0 ? 0 : f === 1 ? -2 : f === 2 ? -1 : 1;
    const stepA = f === 1 ? -2 : f === 3 ? 2 : 0;
    const stepB = -stepA;

    // Far legs (darker cool plum-slate)
    fillPoly(fr, [[18 + stepB, 25], [21 + stepB, 25], [20 + stepB, 34], [17 + stepB, 34]], C.basDeep);
    fillPoly(fr, [[37 + stepA, 25], [40 + stepA, 25], [41 + stepA, 34], [38 + stepA, 34]], C.basDeep);

    // Swept angular whip-tail with basalt ridge tips
    drawLine(fr, 41, 18 + breathY, 47, 15 + tailWag, C.basDark);
    drawLine(fr, 41, 19 + breathY, 48, 16 + tailWag, C.ochDark);
    drawLine(fr, 47, 15 + tailWag, 52, 13 + tailWag, C.basMid);
    setPx(fr, 51, 12 + tailWag, C.goldLit);

    // Lean muscular torso (dusty ochre flank + warm underside)
    fillEllipse(fr, 29, 20 + breathY, 13, 6.2, C.ochMid);
    fillEllipse(fr, 29, 23 + breathY, 11, 3.2, C.ochDark);
    // Sunlit shoulder & flank highlight
    fillEllipse(fr, 24, 18 + breathY, 6, 3, C.ochLit);

    // Overlapping volcanic obsidian-slate dorsal armor plates along spine
    const plates: Array<[number, number, number]> = [
      [20, 14 + breathY, 5],
      [26, 13 + breathY, 6],
      [32, 14 + breathY, 6],
      [38, 16 + breathY, 5],
    ];
    for (const [px, py, pw] of plates) {
      fillPoly(fr, [[px - pw, py + 3], [px, py], [px + pw, py + 2], [px + pw - 1, py + 5], [px - pw + 1, py + 5]], C.basDark);
      drawLine(fr, px - pw + 1, py + 2, px + 1, py, C.basLit);
      setPx(fr, px, py, C.goldLit);
    }

    // Near legs (muscular ochre upper, slate-armored lower shin & claw paw)
    // Front near leg
    fillPoly(fr, [[15 + stepA, 22 + breathY], [20 + stepA, 22 + breathY], [18 + stepA, 29], [15 + stepA, 29]], C.ochMid);
    fillPoly(fr, [[15 + stepA, 28], [18 + stepA, 28], [17 + stepA, 35], [13 + stepA, 35]], C.basMid);
    setPx(fr, 16 + stepA, 24 + breathY, C.ochLit);
    // Hind near leg (angular predatory hock)
    fillPoly(fr, [[35 + stepB, 21 + breathY], [41 + stepB, 22 + breathY], [43 + stepB, 29], [39 + stepB, 29]], C.ochMid);
    fillPoly(fr, [[39 + stepB, 28], [43 + stepB, 28], [41 + stepB, 35], [37 + stepB, 35]], C.basMid);
    setPx(fr, 37 + stepB, 23 + breathY, C.ochLit);

    // Predatory wedge head & snout (facing LEFT)
    const hx = 13 + headShiftX;
    const hy = 15 + breathY;
    fillPoly(fr, [[hx - 8, hy + 2], [hx - 2, hy - 3], [hx + 5, hy - 2], [hx + 6, hy + 4], [hx - 6, hy + 5]], C.basMid);
    // Ochre jaw & cheek stripe
    fillPoly(fr, [[hx - 7, hy + 3], [hx + 3, hy + 2], [hx + 4, hy + 5], [hx - 6, hy + 5]], C.ochLit);
    // Sunlit brow crest
    drawLine(fr, hx - 5, hy, hx + 3, hy - 2, C.goldLit);
    // Alert crimson-amber predator eye glint
    setPx(fr, hx - 2, hy + 1, C.crimLit);
    setPx(fr, hx - 1, hy + 1, C.goldHi);

    // Swept acoustic fin-ears listening into katabatic wind
    fillPoly(fr, [[hx + 2, hy - 2], [hx + 8, hy - 8 + earLift], [hx + 10, hy - 5 + earLift], [hx + 4, hy]], C.basDark);
    drawLine(fr, hx + 2, hy - 2, hx + 8, hy - 8 + earLift, C.basHi);
    setPx(fr, hx + 6, hy - 5 + earLift, C.crimDark);
    // Secondary back fin-ear
    fillPoly(fr, [[hx, hy - 3], [hx + 4, hy - 7 + earLift], [hx + 5, hy - 4 + earLift]], C.basMid);

    addOutline(fr, C.ink);
    blitAlpha(sheet, fr, f * fw, 0);
  }
  return sheet;
}

/**
 * 3. Wildlife Ecological Sign — Shed Fluted Horn-Beast Segment & Rift-Hound Claw Scrapes (64x40 px)
 */
export function buildWildlifeTracksSprite(): SpriteBitmap {
  const bmp = createBitmap(64, 40);

  // Flat cracked volcanic basalt ground slab
  fillPoly(bmp, [[6, 22], [18, 12], [44, 11], [58, 20], [54, 32], [26, 35], [10, 31]], C.basDark);
  fillPoly(bmp, [[8, 22], [19, 13], [43, 12], [55, 20], [44, 28], [18, 29]], C.basMid);
  drawLine(bmp, 12, 18, 22, 13, C.goldMid);
  drawLine(bmp, 22, 13, 40, 12, C.basLit);

  // Three parallel pale dusty Rift-Hound claw scrape tracks across the right basalt surface
  drawLine(bmp, 36, 16, 48, 23, C.ochHi);
  drawLine(bmp, 34, 19, 46, 26, C.ochLit);
  drawLine(bmp, 32, 22, 43, 28, C.ochHi);
  drawLine(bmp, 37, 17, 47, 23, C.basDeep);

  // Curved weathered hollow fluted Horn-Beast shed horn fragment on the left half
  fillPoly(bmp, [[14, 25], [18, 16], [26, 11], [32, 12], [29, 17], [24, 21], [20, 27]], C.ochMid);
  drawLine(bmp, 15, 23, 20, 15, C.ochHi);
  drawLine(bmp, 20, 15, 28, 11, C.goldHi);
  // Fluted transverse horn ridges
  drawLine(bmp, 17, 22, 21, 24, C.ochDeep);
  drawLine(bmp, 19, 19, 23, 21, C.ochDeep);
  drawLine(bmp, 22, 16, 26, 18, C.ochDeep);
  drawLine(bmp, 25, 13, 29, 15, C.ochDeep);
  // Hollow shadowed horn socket opening
  fillEllipse(bmp, 17, 25, 3, 2, C.basDeep);

  // Scattered dry wind-grain straws & tiny pebbles
  drawLine(bmp, 45, 14, 51, 13, C.ochLit);
  drawLine(bmp, 26, 29, 34, 30, C.ochMid);
  setPx(bmp, 50, 28, C.basLit);
  setPx(bmp, 51, 28, C.goldMid);

  addOutline(bmp, C.ink);
  return bmp;
}

/**
 * 4. Wind-Swept Ecotone Singing Reedwood (124x156 px)
 * Distinct leaning silhouette for the R02 -> R05 NE exit margin (NOT a plain recolored copy!).
 */
export function buildEcotoneWindReedwoodSprite(): SpriteBitmap {
  const bmp = createBitmap(124, 156);

  // Grasping exposed gnarled roots gripping steppe basalt & moss
  fillPoly(bmp, [[26, 144], [40, 126], [56, 126], [68, 142], [58, 148], [46, 138], [34, 149]], C.barkDark);
  drawLine(bmp, 29, 143, 42, 128, C.barkLit);
  drawLine(bmp, 45, 132, 54, 144, C.barkMid);
  drawLine(bmp, 54, 129, 65, 141, C.goldDark);

  // Tall leaning fluted trunk bending eastward (+X) from katabatic crosswinds!
  fillPoly(bmp, [[39, 134], [46, 94], [55, 58], [67, 58], [58, 96], [56, 134]], C.barkDark);
  fillPoly(bmp, [[40, 132], [47, 94], [56, 58], [61, 58], [53, 95], [48, 132]], C.barkMid);
  // Warm golden sunlit left bark bevel & hollow reedwood vertical flutes
  drawLine(bmp, 41, 130, 56, 60, C.barkLit);
  drawLine(bmp, 42, 126, 57, 62, C.goldMid);
  drawLine(bmp, 49, 124, 60, 66, C.ink);
  drawLine(bmp, 52, 128, 63, 72, C.basDeep);

  // Reaching wind-swept upper branches streaming northeast-east
  drawLine(bmp, 58, 70, 88, 52, C.barkMid);
  drawLine(bmp, 58, 71, 88, 53, C.barkDark);
  drawLine(bmp, 54, 82, 34, 66, C.barkMid);
  drawLine(bmp, 60, 62, 76, 36, C.barkMid);

  // Layered asymmetric wind-swept canopy foliage pillows (emerald-jade base -> dry olive-gold steppe tips!)
  const clusters: Array<[number, number, number, number, number]> = [
    // [cx, cy, rx, ry, shadeLevel 0=deep, 1=mid, 2=sunlit]
    [40, 64, 22, 14, 0],
    [66, 62, 28, 16, 0],
    [90, 54, 24, 14, 0],
    [54, 46, 26, 16, 0],
    [82, 42, 26, 15, 0],
    [68, 30, 24, 14, 0],
    // Mid-tone leaf billows
    [38, 60, 18, 11, 1],
    [64, 57, 23, 12, 1],
    [90, 49, 20, 11, 1],
    [52, 42, 22, 13, 1],
    [80, 38, 22, 12, 1],
    [66, 26, 20, 11, 1],
    // Sunlit upper-left golden-olive steppe wind-edge crowns
    [35, 56, 12, 7, 2],
    [50, 36, 16, 9, 2],
    [63, 21, 15, 8, 2],
    [78, 33, 14, 7, 2],
    [92, 45, 13, 6, 2],
  ];

  for (const [cx, cy, rx, ry, lvl] of clusters) {
    const col = lvl === 0 ? C.ecoDark : lvl === 1 ? C.ecoLit : C.ecoHi;
    fillEllipse(bmp, cx, cy, rx, ry, col);
    // Scalloped handcrafted pixel-leaf cluster texture (no noisy speckle!)
    for (let a = 0; a < 7; a++) {
      const ang = (a / 7) * Math.PI * 2 + cx * 0.1;
      const lx = cx + Math.cos(ang) * (rx * 0.58);
      const ly = cy + Math.sin(ang) * (ry * 0.52);
      const subCol = lvl === 0 ? C.ecoDeep : lvl === 1 ? C.ecoMid : C.ecoGold;
      fillEllipse(bmp, lx, ly, Math.max(3, rx * 0.25), Math.max(2, ry * 0.28), subCol);
    }
    if (lvl === 2) {
      // Golden sunlight kiss on upper-left crest + ochre steppe wind-tip accent
      fillEllipse(bmp, cx - rx * 0.22, cy - ry * 0.26, rx * 0.42, ry * 0.35, C.goldLit);
    }
  }

  // Hanging pale highland wind-lichen strands streaming east
  for (const [sx, sy, len] of [[32, 72, 10], [60, 74, 12], [86, 65, 11], [102, 58, 9]]) {
    for (let i = 0; i < len; i++) {
      setPx(bmp, sx + Math.floor(i * 0.45), sy + i, i % 3 === 0 ? C.silvHi : C.silvMid);
    }
  }

  addOutline(bmp, C.ink);
  return bmp;
}

/**
 * 5. Wind-Grain Grass Animated Sprite Sheet (192x84 px = 6 katabatic wave frames x 3 tuft classes of 32x28)
 * Hand-pixelled curving silver-ochre & pale golden blades bending rhythmically in crosswinds!
 */
export function buildWindGrainGrassSheet(): SpriteBitmap {
  const fw = 32;
  const fh = 28;
  const sheet = createBitmap(fw * 6, fh * 3);

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 6; col++) {
      const fr = createBitmap(fw, fh);
      const phase = (col / 6) * Math.PI * 2;
      // Steady easterly katabatic lean (+3..+7 px) modulated smoothly by passing wind wave
      const gustLean = 3.5 + Math.sin(phase) * 2.8 + Math.sin(phase * 2) * 0.6;

      const blades: Array<{ bx: number; h: number; stiff: number; tint: number }> =
        row === 0
          ? [
              // Tall silver-ochre Wind-Grain plume (iconic steppe wave crest)
              { bx: 8, h: 16, stiff: 0.9, tint: 0 },
              { bx: 11, h: 21, stiff: 1.05, tint: 1 },
              { bx: 14, h: 23, stiff: 1.15, tint: 2 },
              { bx: 17, h: 20, stiff: 1.0, tint: 1 },
              { bx: 20, h: 17, stiff: 0.92, tint: 0 },
              { bx: 23, h: 13, stiff: 0.8, tint: 2 },
            ]
          : row === 1
            ? [
                // Mid golden-ochre sweeping prairie tuft
                { bx: 9, h: 13, stiff: 0.85, tint: 0 },
                { bx: 12, h: 17, stiff: 1.0, tint: 1 },
                { bx: 16, h: 18, stiff: 1.05, tint: 2 },
                { bx: 19, h: 15, stiff: 0.95, tint: 1 },
                { bx: 22, h: 11, stiff: 0.8, tint: 0 },
              ]
            : [
                // Low hardy steppe silver-ochre clump
                { bx: 9, h: 9, stiff: 0.7, tint: 1 },
                { bx: 13, h: 12, stiff: 0.85, tint: 2 },
                { bx: 16, h: 13, stiff: 0.9, tint: 1 },
                { bx: 20, h: 10, stiff: 0.75, tint: 0 },
              ];

      // Subtle grounded root shadow line
      for (let rx = 9; rx <= 22; rx++) setPx(fr, rx, fh - 2, C.ochDeep);

      for (const b of blades) {
        const steps = b.h;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          // Quadratic wind arc curving gracefully east
          const dx = t * t * gustLean * b.stiff;
          const dy = -t * b.h + t * t * Math.max(0, gustLean - 3) * 0.35;
          const px = b.bx + dx;
          const py = fh - 3 + dy;

          let colRgb: RGB;
          if (t < 0.25) colRgb = C.ochDeep;
          else if (t < 0.55) colRgb = b.tint === 2 ? C.silvMid : C.ochMid;
          else if (t < 0.82) colRgb = b.tint === 2 ? C.silvHi : C.ochLit;
          else colRgb = b.tint === 1 ? C.goldHi : C.ochHi;

          setPx(fr, px, py, colRgb);
          // Thicken lower-mid stem slightly for crisp pixel clusters (not 1-px hair noise)
          if (t > 0.12 && t < 0.55) {
            setPx(fr, px + 1, py, C.ochDark);
          }
          // Feathered silver-gold Wind-Grain seed head at top of tall plumes
          if (row === 0 && t > 0.85) {
            setPx(fr, px + 1, py, C.goldHi);
            setPx(fr, px - 1, py + 1, C.silvHi);
          }
        }
      }

      blitAlpha(sheet, fr, col * fw, row * fh);
    }
  }
  return sheet;
}

/**
 * 6. Derive 4-Frame Breathing + Acoustic Horn-Shimmer Animation from Baked Horn-Beast Matriarch!
 * Preserves 100% of the museum-grade baked pixel craft while bringing the Keystone Matriarch alive!
 */
export function buildHornBeastAnimFromHero(hero: SpriteBitmap): SpriteBitmap {
  const fw = hero.w;
  const fh = hero.h;
  const sheet = createBitmap(fw * 4, fh);

  for (let f = 0; f < 4; f++) {
    const fr = createBitmap(fw, fh);
    const breathShift = f === 1 || f === 2 ? -1 : 0; // gentle 1-px chest/mane breath lift on upper 65%
    const tailShiftY = f === 1 ? -1 : f === 3 ? 1 : 0;

    for (let y = 0; y < fh; y++) {
      for (let x = 0; x < fw; x++) {
        // Keep hooves firmly planted on ground (bottom 26% stationary), lift upper torso/horns gently
        let sy = y;
        if (y < fh * 0.72) {
          sy = y - breathShift;
        }
        // Subtle tail wind lift on far right 16%
        if (x > fw * 0.84 && y > fh * 0.35 && y < fh * 0.85) {
          sy = y - tailShiftY;
        }
        if (sy < 0 || sy >= fh) continue;
        const si = (sy * fw + x) * 4;
        if (hero.rgba[si + 3] === 0) continue;
        const di = (y * fw + x) * 4;
        let r = hero.rgba[si];
        let g = hero.rgba[si + 1];
        let b = hero.rgba[si + 2];

        // Subtle warm golden resonance pulse inside the fluted upper-left horns on frames 1-2
        if ((f === 1 || f === 2) && x < fw * 0.42 && y < fh * 0.42 && r > 150 && g > 110 && b < 120) {
          const boost = f === 2 ? 24 : 12;
          r = Math.min(255, r + boost);
          g = Math.min(255, g + Math.round(boost * 0.85));
          b = Math.min(255, b + Math.round(boost * 0.45));
        }

        fr.rgba[di] = r;
        fr.rgba[di + 1] = g;
        fr.rgba[di + 2] = b;
        fr.rgba[di + 3] = 255;
      }
    }
    blitAlpha(sheet, fr, f * fw, 0);
  }
  return sheet;
}

/**
 * 7. Derive 4-Frame Pennant Flutter + Pulsing Turquoise Piezo Seam for Abandoned SRV-01 Drill!
 */
export function buildSrv01DrillAnimFromHero(hero: SpriteBitmap): SpriteBitmap {
  const fw = hero.w;
  const fh = hero.h;
  const sheet = createBitmap(fw * 4, fh);

  for (let f = 0; f < 4; f++) {
    const fr = createBitmap(fw, fh);
    for (let y = 0; y < fh; y++) {
      for (let x = 0; x < fw; x++) {
        // Top 18% contains the tattered terracotta pennant: apply crisp 1-px wind wave ripple!
        let sy = y;
        if (y < fh * 0.18 && x > fw * 0.5) {
          const dist = (x - fw * 0.5) / (fw * 0.25);
          const wave = Math.round(Math.sin(dist * 2.5 + (f / 4) * Math.PI * 2) * 1.1);
          sy = Math.max(0, Math.min(fh - 1, y + wave));
        }
        const si = (sy * fw + x) * 4;
        if (hero.rgba[si + 3] === 0) continue;
        let r = hero.rgba[si];
        let g = hero.rgba[si + 1];
        let b = hero.rgba[si + 2];

        // Gentle pulsing piezo-turquoise glow at the drill auger fracture (lower center)
        if (y > fh * 0.68 && y < fh * 0.86 && x > fw * 0.38 && x < fw * 0.62 && g > r + 10 && b > r + 10) {
          const pulse = f === 0 ? 0 : f === 1 ? 18 : f === 2 ? 32 : 14;
          r = Math.min(255, r + Math.round(pulse * 0.4));
          g = Math.min(255, g + pulse);
          b = Math.min(255, b + pulse);
        }

        const di = (y * fw + x) * 4;
        fr.rgba[di] = r;
        fr.rgba[di + 1] = g;
        fr.rgba[di + 2] = b;
        fr.rgba[di + 3] = 255;
      }
    }
    blitAlpha(sheet, fr, f * fw, 0);
  }
  return sheet;
}

/**
 * 8. Derive 4-Frame Subtle Katabatic Sway for Hero Snap-Burr Thistle!
 */
export function buildThistleAnimFromHero(hero: SpriteBitmap): SpriteBitmap {
  const fw = hero.w;
  const fh = hero.h;
  const sheet = createBitmap(fw * 4, fh);
  const shifts = [0, 1, 2, 1];

  for (let f = 0; f < 4; f++) {
    const fr = createBitmap(fw, fh);
    for (let y = 0; y < fh; y++) {
      // Only upper 55% (tall crimson burr heads) sways smoothly; basal rosette stays anchored!
      const swayAmt = y < fh * 0.56 ? Math.round(shifts[f] * (1 - y / (fh * 0.56))) : 0;
      for (let x = 0; x < fw; x++) {
        const sx = x - swayAmt;
        if (sx < 0 || sx >= fw) continue;
        const si = (y * fw + sx) * 4;
        if (hero.rgba[si + 3] === 0) continue;
        const di = (y * fw + x) * 4;
        fr.rgba[di] = hero.rgba[si];
        fr.rgba[di + 1] = hero.rgba[si + 1];
        fr.rgba[di + 2] = hero.rgba[si + 2];
        fr.rgba[di + 3] = 255;
      }
    }
    blitAlpha(sheet, fr, f * fw, 0);
  }
  return sheet;
}

/**
 * 9. PASS 2 Distant Unbuilt R06 Resonant Quartz Peaks Alpine Horizon Panorama Strip (2048x180 px)
 * Eliminates all vertical lighting seams: sculpted diagonal alpine ridge facets, layered cumulus/lenticular
 * cloud banks with shaded undersides, atmospheric valley mist ribbons, and gleaming L09 quartz crystal spires!
 */
export function buildR06HorizonPanorama(): SpriteBitmap {
  const w = 2048;
  const h = 180;
  const bmp = createBitmap(w, h);

  const skyTop = hexToRgb('#c8d8e8');
  const skyMid = hexToRgb('#d8e2e6');
  const skyLow = hexToRgb('#e8dec8');
  const cloudHi = hexToRgb('#f4f4ea');
  const cloudMid = hexToRgb('#dde4ea');
  const cloudShd = hexToRgb('#aebfcf');
  const farPeakHi = hexToRgb('#dce6ee');
  const farPeakLit = hexToRgb('#a6b9ca');
  const farPeakMid = hexToRgb('#8499ad');
  const farPeakShd = hexToRgb('#677b91');
  const midRidgeLit = hexToRgb('#7a8ca0');
  const midRidgeShd = hexToRgb('#56677b');
  const mistVeil = hexToRgb('#c6d1d8');
  const nearRidgeLit = hexToRgb('#595d70');
  const nearRidgeShd = hexToRgb('#352d40');
  const spireGold = hexToRgb('#f4dc9e');
  const spireCyan = hexToRgb('#aee2e6');
  const spireMid = hexToRgb('#639aa8');
  const spireBase = hexToRgb('#3e6a7e');

  // 1. Crisp painterly alpine sky gradient (10 smooth atmospheric steps)
  for (let y = 0; y < h; y++) {
    const t = y / (h - 1);
    const band = Math.floor(t * 10) / 9;
    const c =
      band < 0.5
        ? {
            r: Math.round(skyTop.r + (skyMid.r - skyTop.r) * (band * 2)),
            g: Math.round(skyTop.g + (skyMid.g - skyTop.g) * (band * 2)),
            b: Math.round(skyTop.b + (skyMid.b - skyTop.b) * (band * 2)),
          }
        : {
            r: Math.round(skyMid.r + (skyLow.r - skyMid.r) * ((band - 0.5) * 2)),
            g: Math.round(skyMid.g + (skyLow.g - skyMid.g) * ((band - 0.5) * 2)),
            b: Math.round(skyMid.b + (skyLow.b - skyMid.b) * ((band - 0.5) * 2)),
          };
    for (let x = 0; x < w; x++) setPx(bmp, x, y, c);
  }

  // 2. Sculpted multi-lobe pixel-art katabatic clouds (fluffy sunlit tops + cool slate undersides!)
  const cloudBanks: Array<[number, number, number]> = [
    [190, 34, 1.0], [560, 26, 1.15], [970, 36, 1.05], [1410, 24, 1.35], [1835, 32, 1.1],
  ];
  for (const [cx, cy, s] of cloudBanks) {
    // Soft flat shadowed cloud belly
    fillEllipse(bmp, cx + 10 * s, cy + 7 * s, 96 * s, 10 * s, cloudShd);
    fillEllipse(bmp, cx - 42 * s, cy + 5 * s, 54 * s, 9 * s, cloudShd);
    fillEllipse(bmp, cx + 62 * s, cy + 6 * s, 58 * s, 8 * s, cloudShd);
    // Mid cloud billows
    fillEllipse(bmp, cx - 28 * s, cy + 1 * s, 52 * s, 12 * s, cloudMid);
    fillEllipse(bmp, cx + 18 * s, cy - 1 * s, 60 * s, 13 * s, cloudMid);
    fillEllipse(bmp, cx + 68 * s, cy + 3 * s, 44 * s, 8 * s, cloudMid);
    // Warm sunlit upper crests
    fillEllipse(bmp, cx - 32 * s, cy - 3 * s, 38 * s, 9 * s, cloudHi);
    fillEllipse(bmp, cx + 12 * s, cy - 5 * s, 46 * s, 10 * s, cloudHi);
    fillEllipse(bmp, cx + 52 * s, cy - 1 * s, 30 * s, 7 * s, cloudHi);
  }

  // 3. Hand-faceted Alpine Spine of R06 Resonant Quartz Peaks (diagonal sunlit vs shaded faces!)
  const peaks: Array<{ x: number; peakY: number; lw: number; rw: number; hasSpire: boolean; hero?: boolean }> = [
    { x: 150, peakY: 72, lw: 210, rw: 230, hasSpire: false },
    { x: 485, peakY: 54, lw: 250, rw: 245, hasSpire: true },
    { x: 850, peakY: 48, lw: 245, rw: 270, hasSpire: true },
    { x: 1210, peakY: 64, lw: 230, rw: 225, hasSpire: false },
    { x: 1525, peakY: 26, lw: 280, rw: 300, hasSpire: true, hero: true }, // L09 Piezoelectric Spires Summit!
    { x: 1870, peakY: 50, lw: 240, rw: 250, hasSpire: true },
  ];

  for (const pk of peaks) {
    // Diagonal sunlit left shoulder polygon & cool shaded right face polygon (NO vertical seam!)
    const baseY = 165;
    const ridgeMidX = pk.x + Math.round((pk.rw - pk.lw) * 0.12) + 26;
    const ridgeMidY = Math.round(pk.peakY + (baseY - pk.peakY) * 0.45);
    const ridgeFootX = pk.x + 68;

    // Entire jagged mountain silhouette first in cool alpine shadow
    const leftPts: Array<[number, number]> = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const x = Math.round(pk.x - pk.lw * (1 - t));
      const jag = Math.sin(i * 2.1 + pk.x * 0.01) * 5 * (1 - Math.abs(t - 0.5));
      const y = Math.round(baseY - Math.pow(t, 0.92) * (baseY - pk.peakY) + jag);
      leftPts.push([x, y]);
    }
    const rightPts: Array<[number, number]> = [];
    for (let i = 1; i <= 12; i++) {
      const t = i / 12;
      const x = Math.round(pk.x + pk.rw * t);
      const jag = Math.cos(i * 2.3 + pk.x * 0.01) * 5 * (1 - Math.abs(t - 0.5));
      const y = Math.round(pk.peakY + Math.pow(t, 1.08) * (baseY - pk.peakY) + jag);
      rightPts.push([x, y]);
    }
    const fullPoly: Array<[number, number]> = [...leftPts, ...rightPts, [pk.x + pk.rw, h], [pk.x - pk.lw, h]];
    fillPoly(bmp, fullPoly, farPeakShd);

    // Sunlit left diagonal facet bounded by crooked diagonal ridge spine!
    const litPoly: Array<[number, number]> = [
      ...leftPts,
      [ridgeMidX, ridgeMidY],
      [ridgeFootX - 18, baseY],
      [pk.x - pk.lw, h],
    ];
    fillPoly(bmp, litPoly, farPeakLit);

    // Secondary interior sunlit spur tucked strictly INSIDE the right mountain silhouette!
    const r3 = rightPts[3];
    const r6 = rightPts[6];
    fillPoly(
      bmp,
      [
        [ridgeMidX + 4, ridgeMidY - 8],
        [r3[0] - 8, r3[1] + 10],
        [r6[0] - 12, r6[1] + 10],
        [ridgeFootX + 18, baseY],
        [ridgeFootX - 18, baseY],
      ],
      farPeakMid
    );

    // High-altitude alpine snow & quartz frost shoulders along upper sunlit slopes
    const snowH = pk.hero ? 36 : 24;
    const snowPts: Array<[number, number]> = [];
    for (const [lx, ly] of leftPts) {
      if (ly <= pk.peakY + snowH) snowPts.push([lx, ly]);
    }
    if (snowPts.length >= 2) {
      snowPts.push([pk.x + 12, pk.peakY + Math.round(snowH * 0.65)]);
      snowPts.push([pk.x - 16, pk.peakY + Math.round(snowH * 0.85)]);
      snowPts.push([pk.x - 42, pk.peakY + snowH + 4]);
      fillPoly(bmp, snowPts, farPeakHi);
    }

    // Iconic L09 Translucent Piezoelectric Quartz Crystal Spires piercing the summit!
    if (pk.hasSpire) {
      const spireOffsets = pk.hero ? [-28, -14, 0, 15, 29] : [-12, 8];
      const spireHeights = pk.hero ? [20, 29, 38, 27, 18] : [18, 14];
      for (let s = 0; s < spireOffsets.length; s++) {
        const sx = pk.x + spireOffsets[s];
        const sh = spireHeights[s];
        const by = pk.peakY + 9 + Math.abs(spireOffsets[s]) * 0.25;
        // Faceted translucent crystal needle (left cyan-gold lit, right cool teal shaded)
        fillPoly(bmp, [[sx - 4, by], [sx, by - sh], [sx + 4, by]], spireBase);
        fillPoly(bmp, [[sx - 4, by], [sx, by - sh], [sx, by]], spireMid);
        drawLine(bmp, sx - 2, by - 3, sx, by - sh, spireCyan);
        drawLine(bmp, sx, by - Math.round(sh * 0.65), sx, by - sh, spireGold);
        setPx(bmp, sx, by - sh - 1, cloudHi);
      }
    }
  }

  // 4. Soft misty pale canyon band softening base of the far 4,820 m peaks
  for (let y = 104; y <= 134; y++) {
    const a = Math.sin(((y - 104) / 30) * Math.PI) * 0.42;
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      bmp.rgba[o] = Math.round(bmp.rgba[o] * (1 - a) + mistVeil.r * a);
      bmp.rgba[o + 1] = Math.round(bmp.rgba[o + 1] * (1 - a) + mistVeil.g * a);
      bmp.rgba[o + 2] = Math.round(bmp.rgba[o + 2] * (1 - a) + mistVeil.b * a);
    }
  }

  // 5. Mid-distance continuous highland basalt foothills (smooth diagonal shading, ZERO vertical jumps!)
  const midPts: Array<[number, number]> = [[0, h]];
  for (let x = 0; x <= w; x += 24) {
    const ry = Math.round(122 + Math.sin(x * 0.0055) * 14 + Math.cos(x * 0.015) * 7 + Math.sin(x * 0.037) * 3);
    midPts.push([x, ry]);
  }
  midPts.push([w, h]);
  fillPoly(bmp, midPts, midRidgeShd);
  // Soft warm-silver upper rim along the sunlit ridge crests
  for (let x = 0; x < w; x++) {
    const ry = Math.round(122 + Math.sin(x * 0.0055) * 14 + Math.cos(x * 0.015) * 7 + Math.sin(x * 0.037) * 3);
    for (let dy = 0; dy < 7; dy++) {
      setPx(bmp, x, ry + dy, dy < 3 ? midRidgeLit : midRidgeShd);
    }
  }

  // 6. Near canyon abyss wall fading beneath the 1,150 m R05 northern escarpment
  for (let x = 0; x < w; x++) {
    const nearY = Math.round(150 + Math.sin(x * 0.009 + 1.1) * 9 + Math.cos(x * 0.025) * 4);
    for (let y = nearY; y < h; y++) {
      const t = (y - nearY) / Math.max(1, h - nearY);
      setPx(bmp, x, y, t < 0.35 ? nearRidgeLit : nearRidgeShd);
    }
  }

  return bmp;
}

/**
 * 10. Seamless Tileable High-Altitude Cloud Shadow Band Mask (512x256 px)
 * Drives our ultra-lean Intel HD 3000-safe diagonal cloud shadow multiply shader!
 */
export function buildCloudShadowMask(): SpriteBitmap {
  const w = 512;
  const h = 256;
  const bmp = createBitmap(w, h);

  // Tileable organic cloud banks using wrapped harmonic sums (100% seamless in X & Y!)
  for (let y = 0; y < h; y++) {
    const v = (y / h) * Math.PI * 2;
    for (let x = 0; x < w; x++) {
      const u = (x / w) * Math.PI * 2;
      // Elongated sweeping highland cloud ribbons angled SW->NE
      const s1 = Math.sin(u * 1 + v * 1 + Math.sin(u * 2 - v) * 0.7);
      const s2 = Math.cos(u * 2 + v * 1 + 1.1) * 0.55;
      const s3 = Math.sin(u * 3 - v * 2 + 0.4) * 0.25;
      const raw = (s1 + s2 + s3) / 1.8;
      // Soft well-defined cloud shadow patches covering ~32% of open plains (leaving 68% bright sunlit!)
      const mask = Math.max(0, Math.min(1, (raw - 0.12) / 0.72));
      const smooth = mask * mask * (3 - 2 * mask);
      const val = Math.round(smooth * 255);
      const o = (y * w + x) * 4;
      bmp.rgba[o] = val;
      bmp.rgba[o + 1] = val;
      bmp.rgba[o + 2] = val;
      bmp.rgba[o + 3] = 255;
    }
  }
  return bmp;
}

/**
 * 11. Restrained Katabatic Wind Streaks & Golden Steppe Motes Sheet (64x16 px)
 */
export function buildWindStreaksAndMotes(): SpriteBitmap {
  const bmp = createBitmap(64, 16);
  // Left 48x16: delicate horizontal wind-dust filament
  for (let x = 2; x < 44; x++) {
    const t = (x - 2) / 42;
    const env = Math.sin(t * Math.PI);
    const a = Math.round(env * 175);
    const y = 7 + Math.round(Math.sin(t * Math.PI * 1.5) * 1.1);
    setPx(bmp, x, y, C.ochHi, a);
    if (env > 0.55) setPx(bmp, x, y + 1, C.silvHi, Math.round(a * 0.45));
  }
  // Right 16x16: two tiny crisp golden steppe motes (4x4 and 3x3)
  setPx(bmp, 52, 7, C.goldHi, 235);
  setPx(bmp, 53, 7, C.ochHi, 200);
  setPx(bmp, 52, 8, C.goldLit, 190);
  setPx(bmp, 59, 10, C.ochHi, 210);
  setPx(bmp, 60, 10, C.goldLit, 140);
  return bmp;
}
