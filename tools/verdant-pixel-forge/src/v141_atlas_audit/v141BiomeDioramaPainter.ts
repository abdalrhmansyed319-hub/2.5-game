/**
 * VERDANT SIGNAL V14.1 — Bespoke Procedural 2.5D Fine-Art Biome Landscape Diorama Painter
 * for Plate 04 (`04_biome_identity_sheets_v14_1_1920x1500.png`).
 *
 * Replaces V14.0's simplistic geometric primitives (flat stripes, lollipop rectangles, bare circles)
 * with 15 distinct, silhouette-first atmospheric landscape paintings showcasing each region's:
 *  - unique atmospheric sky & Aurelia-K / Twin-Moon / Aurora / Subterranean lighting mood
 *  - unmistakable foreground/midground/background silhouette grammar (anti-recolor proof)
 *  - bespoke flora, geology, water treatment, and V13 magical lighting accent
 */
import { AtlasCanvas, hexToRgba, lerpRgba, mulRgba, type RGBA } from '../v140_world_atlas/atlasCanvas';
import { type RegionDefinition } from '../v140_world_atlas/ouraPlanetaryAtlasData';
import { fbm2V141, ridgedFbm2 } from './v141GeographicRefinements';

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function drawSkyGradient(
  c: AtlasCanvas,
  x: number,
  y: number,
  w: number,
  h: number,
  top: RGBA,
  mid: RGBA,
  horizon: RGBA,
  midFrac = 0.55
): void {
  for (let py = 0; py < h; py++) {
    const t = py / Math.max(1, h - 1);
    const col =
      t < midFrac
        ? lerpRgba(top, mid, t / midFrac)
        : lerpRgba(mid, horizon, (t - midFrac) / Math.max(0.01, 1 - midFrac));
    for (let px = 0; px < w; px++) {
      c.setPixel(x + px, y + py, col);
    }
  }
}

function drawGlow(
  c: AtlasCanvas,
  cx: number,
  cy: number,
  r: number,
  col: RGBA,
  strength: number,
  clip: { x: number; y: number; w: number; h: number }
): void {
  const x0 = Math.max(clip.x, Math.floor(cx - r));
  const x1 = Math.min(clip.x + clip.w - 1, Math.ceil(cx + r));
  const y0 = Math.max(clip.y, Math.floor(cy - r));
  const y1 = Math.min(clip.y + clip.h - 1, Math.ceil(cy + r));
  for (let py = y0; py <= y1; py++) {
    for (let px = x0; px <= x1; px++) {
      const d = Math.hypot(px - cx, py - cy) / r;
      if (d < 1) {
        const a = Math.pow(1 - d, 2.0) * strength;
        c.setPixel(px, py, [col[0], col[1], col[2], Math.round(clamp(a, 0, 1) * 255)]);
      }
    }
  }
}

function drawClippedCircle(
  c: AtlasCanvas,
  cx: number,
  cy: number,
  r: number,
  col: RGBA,
  clip: { x: number; y: number; w: number; h: number }
): void {
  const r2 = r * r;
  const x0 = Math.max(clip.x, Math.floor(cx - r - 1));
  const x1 = Math.min(clip.x + clip.w - 1, Math.ceil(cx + r + 1));
  const y0 = Math.max(clip.y, Math.floor(cy - r - 1));
  const y1 = Math.min(clip.y + clip.h - 1, Math.ceil(cy + r + 1));
  for (let py = y0; py <= y1; py++) {
    const dy = py - cy;
    for (let px = x0; px <= x1; px++) {
      const dx = px - cx;
      if (dx * dx + dy * dy <= r2) {
        c.setPixel(px, py, col);
      }
    }
  }
}

function drawTwinMoons(
  c: AtlasCanvas,
  clip: { x: number; y: number; w: number; h: number },
  selaX: number,
  selaY: number,
  selaR: number,
  veshX: number,
  veshY: number,
  veshR: number
): void {
  // Sela: large pale pearl close moon
  drawGlow(c, selaX, selaY, selaR * 2.6, [238, 242, 248, 255], 0.25, clip);
  c.fillCircle(selaX, selaY, selaR, [236, 240, 246, 235]);
  c.fillCircle(selaX - selaR * 0.24, selaY - selaR * 0.18, selaR * 0.52, [252, 253, 255, 160]);
  // Vesh: small rust-iron outer moon
  drawGlow(c, veshX, veshY, veshR * 2.5, [218, 128, 92, 255], 0.22, clip);
  c.fillCircle(veshX, veshY, veshR, [196, 114, 84, 225]);
}

function fillProfileLayer(
  c: AtlasCanvas,
  clip: { x: number; y: number; w: number; h: number },
  profileFn: (u: number) => number,
  colorFn: (u: number, depthFrac: number, px: number, py: number) => RGBA
): void {
  for (let px = 0; px < clip.w; px++) {
    const u = px / Math.max(1, clip.w - 1);
    const topY = Math.round(clamp(profileFn(u), 0, clip.h));
    const span = Math.max(1, clip.h - topY);
    for (let py = topY; py < clip.h; py++) {
      const df = (py - topY) / span;
      c.setPixel(clip.x + px, clip.y + py, colorFn(u, df, px, py));
    }
  }
}

function drawWaterSurface(
  c: AtlasCanvas,
  clip: { x: number; y: number; w: number; h: number },
  waterTopY: number,
  nearCol: RGBA,
  farCol: RGBA,
  shimmerCol: RGBA,
  seed: number,
  shimmerXFrac = 0.5
): void {
  const span = Math.max(1, clip.h - waterTopY);
  for (let py = waterTopY; py < clip.h; py++) {
    const t = (py - waterTopY) / span;
    const base = lerpRgba(farCol, nearCol, t);
    for (let px = 0; px < clip.w; px++) {
      const u = px / clip.w;
      const rip = Math.sin(py * 0.85 + fbm2V141(px * 0.08 + seed, py * 0.22, 2) * 5.2);
      const sunBand = Math.exp(-Math.pow((u - shimmerXFrac) / (0.14 + t * 0.22), 2));
      let col = base;
      if (rip > 0.35) {
        col = lerpRgba(col, shimmerCol, (0.12 + sunBand * 0.42) * (0.45 + t * 0.55));
      } else if (rip < -0.55) {
        col = mulRgba(col, 0.88);
      }
      c.setPixel(clip.x + px, clip.y + py, col);
    }
  }
}

function drawCloudWisps(
  c: AtlasCanvas,
  clip: { x: number; y: number; w: number; h: number },
  yMin: number,
  yMax: number,
  col: RGBA,
  seed: number,
  density = 0.38
): void {
  for (let py = yMin; py < yMax; py++) {
    const vEnv = Math.sin(((py - yMin) / Math.max(1, yMax - yMin)) * Math.PI);
    for (let px = 0; px < clip.w; px++) {
      const n = fbm2V141(px * 0.025 + seed, py * 0.09 - seed * 0.5, 3);
      if (n > 0.14) {
        const a = clamp((n - 0.14) * 1.45 * vEnv * density, 0, 0.72);
        c.setPixel(clip.x + px, clip.y + py, [col[0], col[1], col[2], Math.round(a * 255)]);
      }
    }
  }
}

function drawPolygonFilled(
  c: AtlasCanvas,
  pts: Array<[number, number]>,
  col: RGBA,
  clip: { x: number; y: number; w: number; h: number }
): void {
  if (pts.length < 3) return;
  let minY = clip.y + clip.h;
  let maxY = clip.y;
  for (const [, py] of pts) {
    if (py < minY) minY = Math.floor(py);
    if (py > maxY) maxY = Math.ceil(py);
  }
  minY = Math.max(clip.y, minY);
  maxY = Math.min(clip.y + clip.h - 1, maxY);
  for (let y = minY; y <= maxY; y++) {
    const xs: number[] = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [x1, y1] = pts[j]!;
      const [x2, y2] = pts[i]!;
      if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
        xs.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
      }
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const xStart = Math.max(clip.x, Math.floor(xs[k]!));
      const xEnd = Math.min(clip.x + clip.w - 1, Math.ceil(xs[k + 1]!));
      for (let x = xStart; x <= xEnd; x++) {
        c.setPixel(x, y, col);
      }
    }
  }
}

export function paintBiomeDioramaV141(
  c: AtlasCanvas,
  region: RegionDefinition,
  vx: number,
  vy: number,
  vw: number,
  vh: number
): void {
  const clip = { x: vx, y: vy, w: vw, h: vh };
  const sky = hexToRgba(region.palette.sky);
  const bg = hexToRgba(region.palette.background);
  const grd = hexToRgba(region.palette.ground);
  const acc = hexToRgba(region.palette.accent);
  const wtr = hexToRgba(region.palette.water);
  const shd = hexToRgba(region.palette.v13Shadow);
  const wrm = hexToRgba(region.palette.v13WarmLift);

  switch (region.id) {
    case 'r01_broken_shore': {
      // Warm coastal golden Aurelia-K sky + twin moons + turquoise-Prussian surf + basalt sea stacks + Meridian bow!
      drawSkyGradient(c, vx, vy, vw, vh, hexToRgba('#4E86A8'), hexToRgba('#A6C4CC'), hexToRgba('#F2CF98'), 0.52);
      drawGlow(c, vx + vw * 0.74, vy + vh * 0.28, 56, hexToRgba('#FFE4A8'), 0.62, clip);
      c.fillCircle(vx + vw * 0.74, vy + vh * 0.28, 12, hexToRgba('#FFF4D2'));
      drawTwinMoons(c, clip, vx + vw * 0.22, vy + vh * 0.22, 9, vx + vw * 0.30, vy + vh * 0.17, 4);
      drawCloudWisps(c, clip, 6, 62, hexToRgba('#FFEAD0'), 1.2, 0.38);

      // Distant misty coastal headland silhouette
      fillProfileLayer(
        c,
        clip,
        (u) => vh * (0.48 - Math.exp(-Math.pow((u - 0.18) / 0.22, 2)) * 0.16 + fbm2V141(u * 6, 1.2, 3) * 0.04),
        (_u, df) => lerpRgba(hexToRgba('#547388'), hexToRgba('#2D4B61'), df)
      );

      // Multi-depth Prussian-teal surf with shimmering Aurelia-K sun track
      drawWaterSurface(c, clip, Math.round(vh * 0.52), hexToRgba('#1E6378'), hexToRgba('#2F7C8D'), hexToRgba('#FCE3AF'), 2.1, 0.72);

      // Layered basalt sea stacks rising out of surf
      const stacks = [
        [0.14, 0.42, 22],
        [0.24, 0.48, 14],
        [0.86, 0.44, 24],
      ];
      for (const [su, sy, sw] of stacks) {
        const sx = vx + vw * su!;
        const top = vy + vh * sy!;
        drawPolygonFilled(
          c,
          [
            [sx - sw! * 0.55, vy + vh * 0.72],
            [sx - sw! * 0.38, top + 6],
            [sx, top],
            [sx + sw! * 0.36, top + 8],
            [sx + sw! * 0.58, vy + vh * 0.72],
          ],
          hexToRgba('#384654'),
          clip
        );
        // Sunlit right basalt column face
        drawPolygonFilled(
          c,
          [
            [sx, top],
            [sx + sw! * 0.36, top + 8],
            [sx + sw! * 0.52, vy + vh * 0.72],
            [sx + 2, vy + vh * 0.72],
          ],
          hexToRgba('#6C767A'),
          clip
        );
      }

      // Sweeping artisanal warm silica-amber terraced shore foreground + foam wave lines!
      fillProfileLayer(
        c,
        clip,
        (u) => vh * (0.70 + Math.sin(u * 4.5 + 0.6) * 0.045 - u * 0.06 + fbm2V141(u * 10, 4.1, 2) * 0.02),
        (u, df, px, py) => {
          if (df < 0.08) return hexToRgba('#EBF5F2'); // Crisp breaking surf foam!
          const sandGrain = fbm2V141(px * 0.16, py * 0.18, 2);
          return lerpRgba(
            lerpRgba(hexToRgba('#C89E68'), hexToRgba('#9B754A'), u * 0.4 + df * 0.45),
            hexToRgba('#DFC08A'),
            Math.max(0, sandGrain) * 0.35
          );
        }
      );

      // Subtle ICV Meridian orange-white wreckage bow on right beach + waving amber tide-kelp fronds!
      drawPolygonFilled(
        c,
        [
          [vx + vw * 0.58, vy + vh * 0.78],
          [vx + vw * 0.68, vy + vh * 0.64],
          [vx + vw * 0.78, vy + vh * 0.74],
          [vx + vw * 0.73, vy + vh * 0.80],
        ],
        hexToRgba('#D9D4CA'),
        clip
      );
      c.drawLine(vx + vw * 0.62, vy + vh * 0.75, vx + vw * 0.72, vy + vh * 0.69, hexToRgba('#E66C36'), 3);
      for (let i = 0; i < 6; i++) {
        const kx = vx + 18 + i * 24;
        const ky = vy + vh - 6;
        c.drawLine(kx, ky, kx + 6, ky - 22 - (i % 3) * 6, hexToRgba('#E89A3C'), 2.2);
        c.drawLine(kx + 6, ky - 22 - (i % 3) * 6, kx + 14, ky - 28 - (i % 3) * 5, hexToRgba('#F6BE5C'), 1.6);
      }
      break;
    }

    case 'r02_singing_canopy': {
      // Cathedral Singing Reedwood Canopy with V13 golden sunbeam shafts, fluted buttress trunks & rainwater mirror!
      drawSkyGradient(c, vx, vy, vw, vh, hexToRgba('#1A3C44'), hexToRgba('#2D635B'), hexToRgba('#90B88D'), 0.55);
      // Warm dappled sunlight shafts slanting down from upper-right canopy gaps!
      for (let s = 0; s < 4; s++) {
        const bx = vx + vw * (0.28 + s * 0.19);
        drawPolygonFilled(
          c,
          [
            [bx, vy],
            [bx + 26, vy],
            [bx - 42, vy + vh],
            [bx - 74, vy + vh],
          ],
          [252, 224, 146, 36],
          clip
        );
      }
      // Misty mid-forest silhouettes
      for (let i = 0; i < 9; i++) {
        const tx = vx + i * (vw / 8.5) + 8;
        c.fillRect(tx, vy + 18, 9, vh - 30, hexToRgba('#234A46', 180));
        drawClippedCircle(c, tx + 4, vy + 24 + (i % 3) * 8, 22, hexToRgba('#2B5D51', 165), clip);
      }
      // Mossy rolling floor + central mirror rainwater reflection pool
      fillProfileLayer(
        c,
        clip,
        (u) => vh * (0.72 + Math.sin(u * 5.2) * 0.03 + fbm2V141(u * 9, 2.3, 2) * 0.025),
        (_u, df, px, py) => {
          const m = fbm2V141(px * 0.14, py * 0.16, 2);
          return lerpRgba(hexToRgba('#3E7E5A'), hexToRgba('#1F463C'), df * 0.7 - m * 0.25);
        }
      );
      // Sun-dappled reflective rain basin
      for (let py = Math.round(vh * 0.81); py < Math.round(vh * 0.94); py++) {
        const rf = (py - vh * 0.81) / (vh * 0.13);
        const halfW = vw * 0.24 * Math.sin(rf * Math.PI);
        const cx = vx + vw * 0.52;
        for (let px = Math.round(cx - halfW); px <= Math.round(cx + halfW); px++) {
          const gl = Math.sin(px * 0.25 + py * 0.9) > 0.35;
          c.setPixel(px, vy + py, gl ? hexToRgba('#F6DE9B', 220) : hexToRgba('#3D8A82', 225));
        }
      }
      // Hero cathedral Singing Reedwood trunks (fluted hollow ribs + flared buttress roots + warm golden crown glow!)
      const trunks = [
        { x: 0.14, w: 20 },
        { x: 0.38, w: 15 },
        { x: 0.68, w: 22 },
        { x: 0.89, w: 18 },
      ];
      for (const tr of trunks) {
        const tx = vx + vw * tr.x;
        drawPolygonFilled(
          c,
          [
            [tx - tr.w * 0.9, vy + vh * 0.86],
            [tx - tr.w * 0.45, vy + vh * 0.55],
            [tx - tr.w * 0.42, vy + 10],
            [tx + tr.w * 0.42, vy + 10],
            [tx + tr.w * 0.45, vy + vh * 0.55],
            [tx + tr.w * 0.95, vy + vh * 0.86],
          ],
          hexToRgba('#293E3D'),
          clip
        );
        // Warm sunlit rim & fluted hollow reed grooves
        c.drawLine(tx + tr.w * 0.34, vy + 12, tx + tr.w * 0.42, vy + vh * 0.78, hexToRgba('#D9BA74'), 2.0);
        c.drawLine(tx - 2, vy + 18, tx - 2, vy + vh * 0.75, hexToRgba('#1A2B2E'), 1.5);
        // Layered foliage canopy dome (strictly clipped inside diorama frame!)
        drawClippedCircle(c, tx, vy + 22, tr.w * 1.85, hexToRgba('#2C6E52', 225), clip);
        drawClippedCircle(c, tx + 10, vy + 16, tr.w * 1.3, hexToRgba('#62A86C', 210), clip);
        drawClippedCircle(c, tx + 14, vy + 11, tr.w * 0.8, hexToRgba('#B2D284', 180), clip);
        // Luminous hanging Sun-Drop golden bulbs
        drawGlow(c, tx - tr.w * 0.6, vy + 46, 12, hexToRgba('#FFD466'), 0.65, clip);
        c.fillCircle(tx - tr.w * 0.6, vy + 46, 3.2, hexToRgba('#FFF0A8'));
      }
      break;
    }

    case 'r03_vitreous_fen': {
      // Steaming jade-verdigris mirror marsh, arching tangled root causeways, acid-mist ribbons & glowing lantern reeds!
      drawSkyGradient(c, vx, vy, vw, vh, hexToRgba('#1A3236'), hexToRgba('#386B68'), hexToRgba('#94CFC2'), 0.55);
      drawCloudWisps(c, clip, 18, 86, hexToRgba('#A8EAD8'), 3.7, 0.48);

      // Distant drowned cypress/reedwood hummocks
      fillProfileLayer(
        c,
        clip,
        (u) => vh * (0.48 + fbm2V141(u * 12 + 2, 1.4, 3) * 0.08),
        (_u, df) => lerpRgba(hexToRgba('#284E4B'), hexToRgba('#1C3838'), df)
      );

      // Glassy steaming jade-verdigris fen mirror water
      drawWaterSurface(c, clip, Math.round(vh * 0.56), hexToRgba('#1B4B4D'), hexToRgba('#3F8D86'), hexToRgba('#9DF7DC'), 3.3, 0.48);

      // Tangled arching root-causeway spanning right across the marsh!
      for (let i = 0; i < 3; i++) {
        const ax0 = vx + vw * (0.04 + i * 0.30);
        const ax1 = ax0 + vw * 0.34;
        const archPts: Array<[number, number]> = [];
        for (let s = 0; s <= 18; s++) {
          const t = s / 18;
          archPts.push([
            ax0 + (ax1 - ax0) * t,
            vy + vh * (0.76 - Math.sin(t * Math.PI) * (0.26 + (i % 2) * 0.07)),
          ]);
        }
        c.drawPolyline(archPts, hexToRgba('#243B3A'), 7.5);
        c.drawPolyline(archPts, hexToRgba('#496E64'), 3.2);
      }

      // Emergent peat tussocks + glowing emerald-cyan Bog Lantern Reeds!
      for (const tu of [0.16, 0.52, 0.84]) {
        const tx = vx + vw * tu;
        drawClippedCircle(c, tx, vy + vh * 0.88, 24, hexToRgba('#2B4E44'), clip);
        drawClippedCircle(c, tx, vy + vh * 0.84, 15, hexToRgba('#4B7E68'), clip);
        for (let r = -2; r <= 2; r++) {
          const rx = tx + r * 7;
          const ry = vy + vh * 0.52 + Math.abs(r) * 7;
          c.drawLine(tx + r * 4, vy + vh * 0.82, rx, ry, hexToRgba('#4F9E84'), 1.8);
          drawGlow(c, rx, ry, 10, hexToRgba('#6EFCE0'), 0.65, clip);
          c.fillCircle(rx, ry, 2.5, hexToRgba('#D6FFF4'));
        }
      }
      // Drifting low-lying acid-mist ribbons across the water
      drawCloudWisps(c, clip, Math.round(vh * 0.54), Math.round(vh * 0.78), hexToRgba('#C8F8E8'), 8.4, 0.42);
      break;
    }

    case 'r04_vesper_jungle': {
      // Perpetual plum-indigo twilight cathedral of colossal multi-tiered Vesper Umbrella-Fungi dripping cyan-gold spores!
      drawSkyGradient(c, vx, vy, vw, vh, hexToRgba('#1A162D'), hexToRgba('#382854'), hexToRgba('#5E4474'), 0.58);
      // Gorge canyon silhouettes & plunging misty waterfall center-right
      fillProfileLayer(
        c,
        clip,
        (u) => vh * (0.58 - Math.pow(u - 0.54, 2) * 0.85 + fbm2V141(u * 9, 4.4, 3) * 0.05),
        (_u, df) => lerpRgba(hexToRgba('#312548'), hexToRgba('#1C162C'), df)
      );
      // Shimmering misty gorge waterfall
      for (let py = Math.round(vh * 0.52); py < vh; py++) {
        const wf = (py - vh * 0.52) / (vh * 0.48);
        const wx = vx + vw * 0.55;
        for (let dx = -7; dx <= 7; dx++) {
          const streak = Math.sin(dx * 1.4 + py * 0.45) * 0.5 + 0.5;
          c.setPixel(wx + dx, vy + py, lerpRgba(hexToRgba('#3F6D84'), hexToRgba('#8CEAE8'), streak * (0.45 + wf * 0.4)));
        }
      }
      drawGlow(c, vx + vw * 0.55, vy + vh * 0.88, 34, hexToRgba('#6EEAE4'), 0.35, clip);

      // Towering multi-tiered Vesper Umbrella-Fungi with glowing underside bioluminescent gills & spore curtains!
      const fungi = [
        { x: 0.16, y: 0.34, rx: 46, ry: 18, stemW: 11 },
        { x: 0.38, y: 0.24, rx: 56, ry: 22, stemW: 13 },
        { x: 0.78, y: 0.28, rx: 52, ry: 20, stemW: 12 },
        { x: 0.62, y: 0.48, rx: 32, ry: 13, stemW: 8 },
      ];
      for (const f of fungi) {
        const fx = vx + vw * f.x;
        const fy = vy + vh * f.y;
        // Curved organic fungal stipe
        c.drawLine(fx, fy + 6, fx - 5, vy + vh, hexToRgba('#291F3E'), f.stemW);
        c.drawLine(fx + 2, fy + 8, fx - 2, vy + vh, hexToRgba('#544376'), f.stemW * 0.35);
        // Radiant cyan-gold underside bioluminescent gill glow!
        drawGlow(c, fx, fy + 10, f.rx * 0.92, hexToRgba('#58E8E4'), 0.55, clip);
        // Sculpted domed cap
        for (let dy = -f.ry; dy <= 5; dy++) {
          const ny = dy / f.ry;
          const hw = Math.round(f.rx * Math.sqrt(Math.max(0, 1 - ny * ny * 0.85)));
          for (let dx = -hw; dx <= hw; dx++) {
            const topShade = (dy + f.ry) / (f.ry + 5);
            const capCol =
              dy > 0
                ? hexToRgba('#6AF4EA') // Luminous underside gills!
                : lerpRgba(hexToRgba('#805AA4'), hexToRgba('#392454'), topShade * 0.8 + Math.abs(dx / f.rx) * 0.25);
            const px = Math.round(fx + dx);
            const py = Math.round(fy + dy);
            if (px >= vx && px < vx + vw && py >= vy && py < vy + vh) c.setPixel(px, py, capCol);
          }
        }
        // Drifting glowing cyan-gold spore curtain droplets
        for (let sp = 0; sp < 8; sp++) {
          const sx = fx - f.rx * 0.65 + (sp / 7) * f.rx * 1.3;
          const sy = fy + 14 + ((sp * 19 + Math.round(fx)) % 42);
          if (sy < vy + vh - 6) {
            c.fillCircle(sx, sy, 1.5, sp % 2 === 0 ? hexToRgba('#7EF8F0') : hexToRgba('#F6D884'));
          }
        }
      }
      break;
    }

    case 'r05_basalt_steppe': {
      // Sweeping golden-ochre wind-carved basalt steppe, hexagonal organ-pipe monolith cliffs, wide horizon cloud shadows!
      drawSkyGradient(c, vx, vy, vw, vh, hexToRgba('#527E9E'), hexToRgba('#A6C0CA'), hexToRgba('#F0D9B0'), 0.56);
      drawCloudWisps(c, clip, 6, 54, hexToRgba('#FFF4E0'), 5.2, 0.44);

      // Distant stepped flood-basalt mesa silhouettes
      fillProfileLayer(
        c,
        clip,
        (u) => {
          const mesa = u > 0.48 && u < 0.84 ? 0.38 : u > 0.12 && u < 0.34 ? 0.44 : 0.54;
          return vh * (mesa + fbm2V141(u * 14, 1.1, 2) * 0.025);
        },
        (_u, df) => lerpRgba(hexToRgba('#6E7886'), hexToRgba('#4A5260'), df)
      );

      // Hero jagged hexagonal basalt organ-pipe monoliths on left & right!
      const organGroups = [
        [0.08, 0.34, 12], [0.12, 0.26, 14], [0.16, 0.30, 13], [0.20, 0.39, 11],
        [0.76, 0.36, 12], [0.80, 0.24, 15], [0.85, 0.29, 14], [0.90, 0.38, 12],
      ];
      for (const [ou, oy, ow] of organGroups) {
        const ox = vx + vw * ou!;
        const top = vy + vh * oy!;
        c.fillRect(ox - ow! / 2, top, ow! / 2, vh * 0.65, hexToRgba('#383E4A'));
        c.fillRect(ox, top + 2, ow! / 2, vh * 0.65, hexToRgba('#5A606E'));
        c.drawLine(ox + ow! / 2 - 1, top + 2, ox + ow! / 2 - 1, vy + vh * 0.78, hexToRgba('#B8A888'), 1.2);
      }

      // Sweeping golden wind-rippled steppe grass-sea with drifting cloud shadows!
      fillProfileLayer(
        c,
        clip,
        (u) => vh * (0.60 + Math.sin(u * 3.6 - 0.5) * 0.055 + fbm2V141(u * 8, 5.1, 2) * 0.025),
        (u, df, px, py) => {
          const windWave = Math.sin(px * 0.14 + py * 0.28 + fbm2V141(px * 0.06, py * 0.08, 2) * 3.2);
          const cloudShadow = fbm2V141(u * 4.5 + 1.2, df * 2.5, 2) > 0.15 ? 0.72 : 1.0;
          let g = lerpRgba(hexToRgba('#D6A65C'), hexToRgba('#98723E'), df * 0.65);
          if (windWave > 0.35) g = lerpRgba(g, hexToRgba('#F6DE98'), 0.42);
          return mulRgba(g, cloudShadow);
        }
      );
      // Distant silhouette of 3 towering Resonant Horn-Beasts striding across the golden ridge!
      for (const hu of [0.44, 0.50, 0.55]) {
        const hx = vx + vw * hu;
        const hy = vy + vh * 0.62;
        c.fillCircle(hx, hy - 5, 4.2, hexToRgba('#2D2A32'));
        c.drawLine(hx - 2, hy - 2, hx - 3, hy + 5, hexToRgba('#2D2A32'), 1.4);
        c.drawLine(hx + 2, hy - 2, hx + 3, hy + 5, hexToRgba('#2D2A32'), 1.4);
        c.drawLine(hx + 3, hy - 6, hx + 7, hy - 11, hexToRgba('#2D2A32'), 1.5);
      }
      break;
    }

    case 'r06_quartz_peaks': {
      // Razor alpine slate-indigo tectonic crests pierced by glowing faceted piezoelectric quartz spires & lightning arcs!
      drawSkyGradient(c, vx, vy, vw, vh, hexToRgba('#1E3452'), hexToRgba('#4A7096'), hexToRgba('#D4E2F0'), 0.58);
      drawCloudWisps(c, clip, 8, 56, hexToRgba('#DCEBF8'), 6.1, 0.34);

      // Back serrated alpine range
      fillProfileLayer(
        c,
        clip,
        (u) => vh * (0.58 - ridgedFbm2(u * 5.5 + 1.2, 0.8, 4) * 0.36),
        (_u, df) => lerpRgba(hexToRgba('#627E9C'), hexToRgba('#344A64'), df)
      );

      // Foreground jagged slate-indigo peaks with snow/quartz lit NW faces!
      fillProfileLayer(
        c,
        clip,
        (u) => vh * (0.72 - ridgedFbm2(u * 4.4 + 4.3, 2.2, 4) * 0.40),
        (u, df, px, py) => {
          const slope = ridgedFbm2((u + 0.01) * 4.4 + 4.3, 2.2, 3) - ridgedFbm2(u * 4.4 + 4.3, 2.2, 3);
          let col = slope > 0 ? hexToRgba('#8EA2B8') : hexToRgba('#2A394E');
          if (df < 0.16 && slope > -0.02) col = lerpRgba(col, hexToRgba('#EEF4FA'), 0.72);
          const n = fbm2V141(px * 0.15, py * 0.15, 2);
          return mulRgba(col, 0.92 + n * 0.15);
        }
      );

      // Colossal gleaming translucent Piezoelectric Quartz Crystal Spires thrusting out of the summit!
      const spires = [
        [0.44, 0.14, 14, 72],
        [0.52, 0.08, 18, 86],
        [0.60, 0.18, 13, 66],
        [0.26, 0.34, 11, 48],
      ];
      for (const [su, sy, sw, sh] of spires) {
        const sx = vx + vw * su!;
        const top = vy + vh * sy!;
        drawGlow(c, sx, top + sh! * 0.3, sw! * 2.2, hexToRgba('#80E4FF'), 0.38, clip);
        // Left bright crystalline facet
        drawPolygonFilled(
          c,
          [
            [sx, top],
            [sx - sw! * 0.55, top + sh! * 0.28],
            [sx - sw! * 0.45, top + sh!],
            [sx, top + sh!],
          ],
          hexToRgba('#E6F4FF'),
          clip
        );
        // Right warm amber-quartz internal refraction facet
        drawPolygonFilled(
          c,
          [
            [sx, top],
            [sx + sw! * 0.55, top + sh! * 0.32],
            [sx + sw! * 0.45, top + sh!],
            [sx, top + sh!],
          ],
          hexToRgba('#FFE08E'),
          clip
        );
      }
      // Crackling golden-cyan piezoelectric ion lightning arc between central crystal spires!
      const bolt: Array<[number, number]> = [
        [vx + vw * 0.44, vy + vh * 0.20],
        [vx + vw * 0.48, vy + vh * 0.15],
        [vx + vw * 0.50, vy + vh * 0.19],
        [vx + vw * 0.53, vy + vh * 0.11],
        [vx + vw * 0.57, vy + vh * 0.19],
        [vx + vw * 0.60, vy + vh * 0.22],
      ];
      c.drawPolyline(bolt, hexToRgba('#7EE8FF', 140), 3.6);
      c.drawPolyline(bolt, hexToRgba('#FFF5C2'), 1.5);
      break;
    }

    case 'r07_ochre_desert': {
      // Blazing amber-crimson slot canyons, sculpted wind-carved sandstone arch, salt crust flats & turquoise fulgerite needles!
      drawSkyGradient(c, vx, vy, vw, vh, hexToRgba('#9E5238'), hexToRgba('#E2925A'), hexToRgba('#FAD29C'), 0.54);
      drawGlow(c, vx + vw * 0.52, vy + vh * 0.28, 60, hexToRgba('#FFF0BE'), 0.65, clip);
      c.fillCircle(vx + vw * 0.52, vy + vh * 0.28, 13, hexToRgba('#FFFCE0'));

      // Stratified crimson-terracotta mesas on horizon
      fillProfileLayer(
        c,
        clip,
        (u) => {
          const step = Math.round(fbm2V141(u * 5.2, 2.2, 3) * 4) / 4;
          return vh * (0.50 - Math.max(-0.08, step * 0.18));
        },
        (_u, df, _px, py) => {
          const band = Math.sin(py * 0.55) > 0.2 ? 1.08 : 0.90;
          return mulRgba(lerpRgba(hexToRgba('#C26A42'), hexToRgba('#7C3B28'), df), band);
        }
      );

      // Monumental wind-carved sandstone archway spanning left-center!
      const archX = vx + vw * 0.30;
      const archY = vy + vh * 0.56;
      drawPolygonFilled(
        c,
        [
          [archX - 58, vy + vh * 0.86],
          [archX - 46, archY - 22],
          [archX, archY - 34],
          [archX + 48, archY - 20],
          [archX + 58, vy + vh * 0.86],
          [archX + 26, vy + vh * 0.86],
          [archX + 20, archY - 6],
          [archX, archY - 14],
          [archX - 22, archY - 4],
          [archX - 26, vy + vh * 0.86],
        ],
        hexToRgba('#A64B2C'),
        clip
      );
      // Warm sunlit top ridge of sandstone arch
      c.drawLine(archX - 44, archY - 22, archX, archY - 34, hexToRgba('#F4AE72'), 2.6);
      c.drawLine(archX, archY - 34, archX + 46, archY - 20, hexToRgba('#E68A50'), 2.2);

      // Foreground rippled ochre dunes + blinding white-turquoise salt-pan basin!
      fillProfileLayer(
        c,
        clip,
        (u) => vh * (0.74 + Math.sin(u * 5.8 + 1.2) * 0.045),
        (u, df, px, py) => {
          if (u > 0.52 && u < 0.86 && df < 0.55) {
            return lerpRgba(hexToRgba('#E6DEC8'), hexToRgba('#94CFC8'), Math.sin(px * 0.2 + py * 0.3) * 0.3 + 0.3);
          }
          const rip = Math.sin(px * 0.1 + py * 0.45) * 0.06;
          return mulRgba(lerpRgba(hexToRgba('#D67B48'), hexToRgba('#8A3E24'), df * 0.7), 1 + rip);
        }
      );

      // Gleaming translucent turquoise lightning-fused Fulgerite Glass Spires!
      for (const [fu, fh] of [
        [0.64, 42],
        [0.69, 56],
        [0.74, 38],
        [0.82, 46],
      ]) {
        const fx = vx + vw * fu!;
        const by = vy + vh * 0.80;
        drawGlow(c, fx, by - fh! * 0.55, 16, hexToRgba('#42EAE0'), 0.42, clip);
        drawPolygonFilled(
          c,
          [
            [fx - 4, by],
            [fx, by - fh!],
            [fx + 4, by],
          ],
          hexToRgba('#2CE0D2'),
          clip
        );
        c.drawLine(fx, by - fh!, fx - 1, by, hexToRgba('#C8FFF8'), 1.2);
      }
      break;
    }

    case 'r08_blighted_caldera': {
      // Smoky plum-charcoal volcanic caldera, jagged obsidian terraces, glowing magma fissures, ash plume & Surveyor-01 wreck!
      drawSkyGradient(c, vx, vy, vw, vh, hexToRgba('#18121B'), hexToRgba('#38232C'), hexToRgba('#6A3A32'), 0.56);
      // Glowing volcanic ash & sulfur heat haze
      drawGlow(c, vx + vw * 0.54, vy + vh * 0.52, 74, hexToRgba('#FF7228'), 0.36, clip);
      drawCloudWisps(c, clip, 6, 72, hexToRgba('#4A3A44'), 8.8, 0.56);

      // Collapsed volcanic crater walls flanking both sides
      fillProfileLayer(
        c,
        clip,
        (u) => vh * (0.48 + Math.exp(-Math.pow((u - 0.52) / 0.28, 2)) * 0.20 - ridgedFbm2(u * 6, 3.1, 3) * 0.16),
        (_u, df) => lerpRgba(hexToRgba('#3C323B'), hexToRgba('#1E181F'), df)
      );

      // Broken tilted metal tower of Surveyor-01 Wreck Core rising in center-right crater!
      const wx = vx + vw * 0.62;
      drawPolygonFilled(
        c,
        [
          [wx - 10, vy + vh * 0.72],
          [wx + 8, vy + vh * 0.34],
          [wx + 18, vy + vh * 0.37],
          [wx + 4, vy + vh * 0.72],
        ],
        hexToRgba('#6C6B72'),
        clip
      );
      drawGlow(c, wx + 6, vy + vh * 0.58, 24, hexToRgba('#B2B8B0'), 0.34, clip); // Eerie grey catalyst haze

      // Foreground jagged obsidian crust split by glowing molten orange-amber fissures!
      fillProfileLayer(
        c,
        clip,
        (u) => vh * (0.68 + ridgedFbm2(u * 9, 5.2, 3) * 0.08),
        (_u, df, px, py) => {
          const crack = Math.abs(fbm2V141(px * 0.08, py * 0.14, 3));
          if (crack < 0.045) return hexToRgba('#FF922E');
          if (crack < 0.08) return hexToRgba('#B83C1C');
          return lerpRgba(hexToRgba('#2D272E'), hexToRgba('#161318'), df);
        }
      );
      // Rising luminous sulfur steam plumes & embers
      for (let i = 0; i < 16; i++) {
        const ex = vx + 22 + ((i * 53) % (vw - 44));
        const ey = vy + 24 + ((i * 37) % (vh - 48));
        c.fillCircle(ex, ey, 1.5, hexToRgba('#FFA844'));
      }
      break;
    }

    case 'r09_coral_archipelago': {
      // Sparkling turquoise atoll lagoons, ivory-rose coral rings & sea arches, sunlit caustics & floating kelp bridges!
      drawSkyGradient(c, vx, vy, vw, vh, hexToRgba('#3E8DB2'), hexToRgba('#8CD2DC'), hexToRgba('#FBE2C0'), 0.56);
      drawGlow(c, vx + vw * 0.34, vy + vh * 0.24, 52, hexToRgba('#FFF4D4'), 0.55, clip);
      drawTwinMoons(c, clip, vx + vw * 0.76, vy + vh * 0.22, 8, vx + vw * 0.84, vy + vh * 0.17, 3.5);
      drawCloudWisps(c, clip, 6, 48, hexToRgba('#FFF2E4'), 9.2, 0.32);

      // Luminous turquoise pelagic sea & sparkling sun caustics!
      drawWaterSurface(c, clip, Math.round(vh * 0.48), hexToRgba('#188D9C'), hexToRgba('#44C8C6'), hexToRgba('#FFF4D4'), 9.5, 0.34);

      // Sweeping curved ivory-rose calcified coral atoll sandbars!
      for (const [cxF, cyF, rx, ry] of [
        [0.24, 0.64, 72, 16],
        [0.74, 0.58, 66, 13],
        [0.52, 0.78, 96, 18],
      ]) {
        const cx = vx + vw * cxF!;
        const cy = vy + vh * cyF!;
        for (let dy = -ry!; dy <= ry!; dy++) {
          const hw = Math.round(rx! * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry! * ry!))));
          for (let dx = -hw; dx <= hw; dx++) {
            const dist = Math.hypot(dx / rx!, dy / ry!);
            const col = dist > 0.78 ? hexToRgba('#EAF8F4') : lerpRgba(hexToRgba('#F4D9C2'), hexToRgba('#DE988C'), dist);
            const px = Math.round(cx + dx);
            const py = Math.round(cy + dy);
            if (px >= vx && px < vx + vw && py >= vy && py < vy + vh) c.setPixel(px, py, col);
          }
        }
      }
      // Sculpted calcified coral sea-arch on right atoll!
      const ax = vx + vw * 0.72;
      const ay = vy + vh * 0.56;
      drawPolygonFilled(
        c,
        [
          [ax - 32, ay + 6],
          [ax - 24, ay - 26],
          [ax, ay - 34],
          [ax + 24, ay - 24],
          [ax + 32, ay + 6],
          [ax + 15, ay + 6],
          [ax + 10, ay - 12],
          [ax - 10, ay - 12],
          [ax - 15, ay + 6],
        ],
        hexToRgba('#E6B2A6'),
        clip
      );
      c.drawLine(ax - 22, ay - 25, ax, ay - 34, hexToRgba('#FFF0E2'), 2.0);
      break;
    }

    case 'r10_biolum_lagoon': {
      // Half-above / half-below-surface cross-view of the Glass-Water Kelp Drop: sunlit surface shafts + glowing Star-Glass corals in deep abyss!
      drawSkyGradient(c, vx, vy, vw, Math.round(vh * 0.34), hexToRgba('#0F2844'), hexToRgba('#224F74'), hexToRgba('#62A8B8'), 0.58);
      drawTwinMoons(c, clip, vx + vw * 0.80, vy + vh * 0.14, 7, vx + vw * 0.88, vy + vh * 0.10, 3);

      // Deep Prussian-cobalt underwater cross-section plunging into abyssal trench!
      const waterY = Math.round(vh * 0.32);
      drawSkyGradient(
        c,
        vx,
        vy + waterY,
        vw,
        vh - waterY,
        hexToRgba('#1E6B80'),
        hexToRgba('#0F3D5C'),
        hexToRgba('#07182B'),
        0.42
      );
      // Shimmering water surface line
      c.drawLine(vx, vy + waterY, vx + vw, vy + waterY, hexToRgba('#A6F2EC'), 2.2);

      // Sunlit refraction shafts piercing downward into deep turquoise cobalt!
      for (let i = 0; i < 4; i++) {
        const sx = vx + vw * (0.20 + i * 0.21);
        drawPolygonFilled(
          c,
          [
            [sx, vy + waterY],
            [sx + 18, vy + waterY],
            [sx - 24, vy + vh],
            [sx - 48, vy + vh],
          ],
          [116, 232, 234, 34],
          clip
        );
      }

      // Stepped underwater coral shelf dropping abruptly into the Kelp Drop abyss!
      fillProfileLayer(
        c,
        clip,
        (u) => vh * (u < 0.42 ? 0.56 + u * 0.18 : u < 0.56 ? 0.64 + (u - 0.42) * 2.1 : 0.94),
        (_u, df) => lerpRgba(hexToRgba('#1D4B5E'), hexToRgba('#091B2C'), df)
      );

      // Glowing bioluminescent Star-Glass corals & graceful Tide-Singing Ray silhouette!
      for (const [cu, cy] of [
        [0.14, 0.58],
        [0.24, 0.62],
        [0.36, 0.65],
        [0.78, 0.90],
      ]) {
        const cx = vx + vw * cu!;
        const cpy = vy + vh * cy!;
        drawGlow(c, cx, cpy, 22, cu! > 0.5 ? hexToRgba('#FF9E44') : hexToRgba('#54F6E6'), 0.62, clip);
        for (let b = -2; b <= 2; b++) {
          c.drawLine(cx, cpy + 6, cx + b * 6, cpy - 10 + Math.abs(b) * 2, hexToRgba('#8CFFF4'), 2.0);
        }
      }
      // Graceful glowing Tide-Singing Ray gliding over the abyssal drop!
      const rx = vx + vw * 0.66;
      const ry = vy + vh * 0.58;
      drawGlow(c, rx, ry, 28, hexToRgba('#62E8F8'), 0.36, clip);
      drawPolygonFilled(
        c,
        [
          [rx - 28, ry + 2],
          [rx, ry - 9],
          [rx + 26, ry - 2],
          [rx + 4, ry + 7],
        ],
        hexToRgba('#2D7A96'),
        clip
      );
      c.drawLine(rx - 26, ry + 2, rx, ry - 9, hexToRgba('#9CF6FF'), 1.5);
      c.drawLine(rx + 24, ry - 2, rx + 46, ry + 8, hexToRgba('#7AE6F4'), 1.2); // Long trailing tail
      break;
    }

    case 'r11_aurora_glacier': {
      // Polar midnight-cerulean sky draped in sweeping multi-band emerald-violet magnetic aurora curtains over fractured glacier cliffs & golden geothermal oasis!
      drawSkyGradient(c, vx, vy, vw, vh, hexToRgba('#0B182E'), hexToRgba('#1A3454'), hexToRgba('#4E7A9E'), 0.62);

      // Sweeping ribbed emerald-cyan-violet magnetic aurora curtains!
      for (let px = 0; px < vw; px++) {
        const u = px / vw;
        const wave1 = vh * (0.20 + Math.sin(u * 5.8 + 0.6) * 0.08 + Math.cos(u * 11.0) * 0.03);
        const wave2 = vh * (0.30 + Math.sin(u * 4.4 + 2.0) * 0.07);
        const vertBeam = 0.55 + 0.45 * Math.sin(px * 0.28 + fbm2V141(px * 0.04, 1.2, 2) * 3.0);
        for (let py = 2; py < Math.round(vh * 0.56); py++) {
          const d1 = Math.abs(py - wave1) / 22;
          const d2 = Math.abs(py - wave2) / 18;
          if (d1 < 1) {
            const a = (1 - d1) * vertBeam * 0.62;
            const col = lerpRgba(hexToRgba('#54F6B4'), hexToRgba('#8A6CF4'), py / (vh * 0.52));
            c.setPixel(vx + px, vy + py, [col[0], col[1], col[2], Math.round(a * 255)]);
          }
          if (d2 < 1) {
            const a = (1 - d2) * vertBeam * 0.48;
            const col = lerpRgba(hexToRgba('#62E2FF'), hexToRgba('#B268F8'), d2);
            c.setPixel(vx + px, vy + py, [col[0], col[1], col[2], Math.round(a * 255)]);
          }
        }
      }

      // Jagged crystalline blue-white glacier cliffs & crevasses
      fillProfileLayer(
        c,
        clip,
        (u) => vh * (0.58 - ridgedFbm2(u * 5.2 + 2.4, 1.8, 3) * 0.22 + Math.exp(-Math.pow((u - 0.52) / 0.18, 2)) * 0.14),
        (u, df) => {
          const facet = Math.sin(u * 42) > 0 ? 1.07 : 0.88;
          return mulRgba(lerpRgba(hexToRgba('#D6EEFA'), hexToRgba('#4E7A9E'), df * 0.85), facet);
        }
      );

      // Glowing golden-steaming Aurora Geothermal Oasis pool nestled in center glacier basin!
      const ox = vx + vw * 0.52;
      const oy = vy + vh * 0.80;
      drawGlow(c, ox, oy - 6, 46, hexToRgba('#FFC86A'), 0.52, clip);
      for (let dy = -12; dy <= 14; dy++) {
        const hw = Math.round(52 * Math.sqrt(Math.max(0, 1 - (dy * dy) / 200)));
        for (let dx = -hw; dx <= hw; dx++) {
          const col = lerpRgba(hexToRgba('#FFE494'), hexToRgba('#54C8CC'), Math.abs(dx) / 52);
          c.setPixel(Math.round(ox + dx), Math.round(oy + dy), col);
        }
      }
      // Rising warm geothermal steam mist
      drawCloudWisps(c, clip, Math.round(vh * 0.52), Math.round(vh * 0.78), hexToRgba('#FFECC8'), 11.3, 0.36);
      break;
    }

    case 'r12_kalyra_inland_sea': {
      // Luminous stepped pearl-turquoise mineral travertine amphitheater descending into mirror-still Lake Sela-Mirror & tall crimson salt-organ pipes!
      drawSkyGradient(c, vx, vy, vw, vh, hexToRgba('#6C9CB2'), hexToRgba('#C8D8D2'), hexToRgba('#FBE8BE'), 0.54);
      drawGlow(c, vx + vw * 0.50, vy + vh * 0.26, 54, hexToRgba('#FFF4CC'), 0.62, clip);
      c.fillCircle(vx + vw * 0.50, vy + vh * 0.26, 11, hexToRgba('#FFFBE0'));
      drawTwinMoons(c, clip, vx + vw * 0.26, vy + vh * 0.20, 7, vx + vw * 0.33, vy + vh * 0.16, 3);

      // Distant amphitheater rim mountains framing Lake Sela-Mirror
      fillProfileLayer(
        c,
        clip,
        (u) => vh * (0.48 - Math.abs(u - 0.5) * 0.18 + fbm2V141(u * 7, 2.2, 3) * 0.04),
        (_u, df) => lerpRgba(hexToRgba('#B6AE9C'), hexToRgba('#7D766B'), df)
      );

      // Mirror-still alkaline Lake Sela-Mirror reflecting Aurelia-K!
      drawWaterSurface(c, clip, Math.round(vh * 0.50), hexToRgba('#44B6C2'), hexToRgba('#7EE2DC'), hexToRgba('#FFF5CC'), 12.1, 0.50);

      // Stepped curved pearl-ivory travertine mineral pools cascading in foreground!
      for (let tier = 0; tier < 4; tier++) {
        const ty = vy + Math.round(vh * (0.64 + tier * 0.09));
        for (let px = 0; px < vw; px++) {
          const u = px / vw;
          const rimY = ty + Math.round(Math.sin(u * 9.0 + tier * 1.4) * 4);
          for (let py = rimY; py < Math.min(vy + vh, rimY + 18); py++) {
            const isRim = py - rimY < 3;
            const col = isRim
              ? hexToRgba('#F4EAD6')
              : lerpRgba(hexToRgba('#64D6D4'), hexToRgba('#D6C29C'), (py - rimY) / 18);
            c.setPixel(vx + px, py, col);
          }
        }
      }

      // Tall fluted crimson-ochre Petrified Salt-Organ pipes framing left & right shores!
      for (const [pu, ph] of [
        [0.08, 62], [0.12, 74], [0.16, 52],
        [0.84, 54], [0.88, 72], [0.92, 60],
      ]) {
        const px = vx + vw * pu!;
        const by = vy + vh * 0.86;
        c.fillRect(px - 4, by - ph!, 4, ph!, hexToRgba('#9E4638'));
        c.fillRect(px, by - ph! + 2, 4, ph! - 2, hexToRgba('#DA7A54'));
      }
      break;
    }

    case 'r13_veshra_fjords': {
      // Sheer black-basalt knife-edged volcanic fjords plunging into midnight-cobalt water under low sub-polar golden light + rising silver steam plumes!
      drawSkyGradient(c, vx, vy, vw, vh, hexToRgba('#1A2A3E'), hexToRgba('#4A5C70'), hexToRgba('#E6AF76'), 0.58);
      drawGlow(c, vx + vw * 0.50, vy + vh * 0.44, 52, hexToRgba('#FFD08E'), 0.56, clip);

      // Glassy dark sub-polar cobalt fjord inlet receding into center!
      drawWaterSurface(c, clip, Math.round(vh * 0.56), hexToRgba('#122A44'), hexToRgba('#284D6E'), hexToRgba('#F6CA90'), 13.4, 0.50);

      // Towering steep charcoal-basalt fjord cliffs slicing inward from left & right!
      fillProfileLayer(
        c,
        clip,
        (u) => {
          const leftCliff = u < 0.44 ? 0.22 + Math.pow(u / 0.44, 2.2) * 0.58 : 1.0;
          const rightCliff = u > 0.56 ? 0.20 + Math.pow((1 - u) / 0.44, 2.2) * 0.60 : 1.0;
          const cliff = Math.min(leftCliff, rightCliff);
          return vh * (cliff - ridgedFbm2(u * 8, 3.3, 3) * 0.08);
        },
        (u, df) => {
          const rimLit = (u > 0.36 && u < 0.46) || (u > 0.54 && u < 0.64);
          return rimLit && df < 0.25
            ? hexToRgba('#D6A26E')
            : lerpRgba(hexToRgba('#343D48'), hexToRgba('#171D26'), df);
        }
      );

      // Dramatic silver-gold geothermal steam plumes rising from boiling fjord vents!
      for (const [su, sy] of [
        [0.38, 0.68],
        [0.54, 0.64],
        [0.64, 0.72],
      ]) {
        const sx = vx + vw * su!;
        const sby = vy + vh * sy!;
        for (let k = 0; k < 5; k++) {
          drawGlow(c, sx + k * 4 - 4, sby - k * 14, 18 + k * 4, hexToRgba('#F6ECE0'), 0.38 - k * 0.05, clip);
        }
        drawGlow(c, sx, sby + 4, 14, hexToRgba('#FF9844'), 0.42, clip); // Geothermal orange mineral terrace glow
      }
      break;
    }

    case 'r14_pelagic_kelp_gyre': {
      // Wide sunlit open pelagic ocean with braided golden-emerald spiral mega-kelp rings encircling dark volcanic Sela Seamount!
      drawSkyGradient(c, vx, vy, vw, vh, hexToRgba('#24628A'), hexToRgba('#6EB4CE'), hexToRgba('#DDF0EA'), 0.56);
      drawCloudWisps(c, clip, 6, 48, hexToRgba('#F6FCFA'), 14.2, 0.38);

      // Deep luminous indigo-sapphire pelagic sea!
      drawWaterSurface(c, clip, Math.round(vh * 0.46), hexToRgba('#0E3B5C'), hexToRgba('#1D6484'), hexToRgba('#A8F0EA'), 14.5, 0.50);

      // Sweeping perspective spiral braided golden-emerald mega-kelp mats swirling on ocean surface!
      const cx = vx + vw * 0.50;
      const cy = vy + vh * 0.74;
      for (let py = Math.round(vh * 0.48); py < vh; py++) {
        for (let px = 0; px < vw; px++) {
          const dx = (vx + px - cx) / (vw * 0.48);
          const dy = (vy + py - cy) / (vh * 0.24);
          const r = Math.hypot(dx, dy);
          const ang = Math.atan2(dy, dx);
          const spiral = Math.sin(r * 13.0 - ang * 2.0 + fbm2V141(px * 0.04, py * 0.07, 2) * 1.8);
          if (r > 0.14 && r < 1.15 && spiral > 0.24) {
            const kCol = spiral > 0.65 ? hexToRgba('#D8B256') : hexToRgba('#2D8E70');
            c.setPixel(vx + px, vy + py, lerpRgba(kCol, hexToRgba('#56C49C'), (spiral - 0.24) * 0.8));
          }
        }
      }

      // Volcanic Sela Seamount pinnacle rising cleanly at eye of the gyre!
      drawPolygonFilled(
        c,
        [
          [cx - 34, cy - 6],
          [cx - 14, vy + vh * 0.34],
          [cx, vy + vh * 0.28],
          [cx + 16, vy + vh * 0.38],
          [cx + 36, cy - 6],
        ],
        hexToRgba('#38444E'),
        clip
      );
      drawPolygonFilled(
        c,
        [
          [cx, vy + vh * 0.28],
          [cx + 16, vy + vh * 0.38],
          [cx + 32, cy - 6],
          [cx + 4, cy - 6],
        ],
        hexToRgba('#6E7C74'),
        clip
      );
      // Glowing amber pelagic float-bladders dotting the foreground kelp rings
      for (let i = 0; i < 10; i++) {
        const bx = vx + 26 + ((i * 37) % (vw - 52));
        const by = vy + vh * 0.66 + ((i * 29) % Math.round(vh * 0.28));
        c.fillCircle(bx, by, 2.2, hexToRgba('#F6CA62'));
      }
      break;
    }

    case 'r15_subterranean_choir':
    default: {
      // Vaulted cathedral-scale subterranean indigo cavern arched by pulsing turquoise Choir Root-Nerves & glowing quartz geode pillars!
      drawSkyGradient(c, vx, vy, vw, vh, hexToRgba('#0A0E1B'), hexToRgba('#142038'), hexToRgba('#1B304A'), 0.55);

      // Vaulted stalactite cavern ceiling & rocky floor framing central cathedral chamber
      for (let px = 0; px < vw; px++) {
        const u = px / vw;
        const ceilH = vh * (0.28 - Math.sin(u * Math.PI) * 0.18 + ridgedFbm2(u * 9, 1.5, 3) * 0.08);
        for (let py = 0; py < ceilH; py++) {
          c.setPixel(vx + px, vy + py, hexToRgba('#131928'));
        }
      }
      fillProfileLayer(
        c,
        clip,
        (u) => vh * (0.80 + Math.sin(u * 5.0) * 0.04 + fbm2V141(u * 10, 6.2, 2) * 0.03),
        (_u, df) => lerpRgba(hexToRgba('#23344E'), hexToRgba('#0D1422'), df)
      );

      // Monumental arched pulsing turquoise Choir Root-Nerves weaving across the cavern dome!
      const arch1: Array<[number, number]> = [];
      const arch2: Array<[number, number]> = [];
      for (let s = 0; s <= 24; s++) {
        const t = s / 24;
        arch1.push([vx + vw * t, vy + vh * (0.84 - Math.sin(t * Math.PI) * 0.56)]);
        arch2.push([vx + vw * t, vy + vh * (0.20 + Math.sin(t * Math.PI) * 0.44)]);
      }
      c.drawPolyline(arch1, hexToRgba('#1F586E'), 9.0);
      c.drawPolyline(arch1, hexToRgba('#4CF2E4'), 3.4);
      c.drawPolyline(arch1, hexToRgba('#D6FFFA'), 1.2);
      c.drawPolyline(arch2, hexToRgba('#1A4A64'), 6.0);
      c.drawPolyline(arch2, hexToRgba('#44D8DE'), 2.2);

      // Towering Piezoelectric Geode Crystal Clusters radiating aqua-cyan harmonic pulse rings!
      const cx = vx + vw * 0.50;
      const cy = vy + vh * 0.62;
      drawGlow(c, cx, cy, 56, hexToRgba('#48F8EA'), 0.48, clip);
      c.strokeCircle(cx, cy, 34, hexToRgba('#62FCEB', 145), 1.4);
      c.strokeCircle(cx, cy, 50, hexToRgba('#48C8E0', 95), 1.0);
      for (const [dx, topY, w] of [
        [-22, 0.44, 10],
        [-8, 0.32, 13],
        [8, 0.36, 12],
        [22, 0.48, 10],
      ]) {
        drawPolygonFilled(
          c,
          [
            [cx + dx! - w! / 2, vy + vh * 0.84],
            [cx + dx!, vy + vh * topY!],
            [cx + dx! + w! / 2, vy + vh * 0.84],
          ],
          hexToRgba('#54E6E2'),
          clip
        );
        c.drawLine(cx + dx!, vy + vh * topY!, cx + dx! - 1, vy + vh * 0.84, hexToRgba('#E6FFFD'), 1.4);
      }
      // Drifting bioluminescent mycelial dust motes
      for (let i = 0; i < 20; i++) {
        const mx = vx + 16 + ((i * 47) % (vw - 32));
        const my = vy + 18 + ((i * 29) % (vh - 36));
        c.fillCircle(mx, my, i % 3 === 0 ? 1.8 : 1.1, hexToRgba('#9CFDF4'));
      }
      break;
    }
  }

  // Subtle cohesive dark vignette frame so every diorama reads like a mounted museum plate!
  void sky;
  void bg;
  void grd;
  void acc;
  void wtr;
  void shd;
  void wrm;
  c.strokeRect(vx, vy, vw, vh, hexToRgba('#4C6E8A'), 1);
}
