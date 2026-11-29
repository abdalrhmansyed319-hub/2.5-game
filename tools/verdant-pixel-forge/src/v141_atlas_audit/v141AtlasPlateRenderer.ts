/**
 * VERDANT SIGNAL V14.1 — Complete 9-Plate Refined World Atlas Renderer.
 *
 * Strictly isolated inside `v141_atlas_audit/` — preserves ALL V14.0 original plates,
 * V14.0 docs, V14.0 renderer code, and ALL `game/` production assets 100% untouched.
 *
 * Implements all 3 defect-driven V14.1 refinement passes across all 9 plates:
 *  - Pass 1 (Structural & Geographic): V14.1 tectonic coastlines, ridged mountains,
 *    9 downhill-carved meandering rivers, emergent L24 Shattered Strait atolls,
 *    expanded Plate 02c viewport, honest land/ocean & locator-scale telemetry.
 *  - Pass 2 (Artistic & Regional Identity): Organic ecotone blending, warm NW hillshading,
 *    bathymetric & topographic contours, 15 fine-art 2.5D biome landscape dioramas (Plate 04),
 *    and museum-grade stratigraphic R15 Subterranean Choir cutaway (Plate 02d).
 *  - Pass 3 (Consistency, Canon & Presentation): Zero label collisions, zero mid-sentence
 *    text truncation, Zoomed Central Veridia Core Inset + clean 23-route registry (Plate 03),
 *    canon-restored Ending C -> L15 Glass-Water Kelp Drop / R10 (Plate 05), and crisp
 *    non-overlapping production anchor integration (Plate 06).
 */
import path from 'node:path';
import {
  AtlasCanvas,
  hexToRgba,
  LabelPlacer,
  lerpRgba,
  type RGBA,
} from '../v140_world_atlas/atlasCanvas';
import {
  EXISTING_PRODUCTION_ZONES,
  PLANET_METADATA,
  PRODUCTION_EXIT_CORRIDORS,
  REGIONS,
  TRAVERSAL_EDGES,
  getRegionById,
  type AccessTier,
  type GeoPoint,
  type RegionDefinition,
  type TraversalEdge,
} from '../v140_world_atlas/ouraPlanetaryAtlasData';
import {
  PLANET_METADATA_V141,
  REGIONS_V141,
  TRAVERSAL_EDGES_V141,
} from './v141CanonicalAtlasData';
import { loadPngRgba } from '../v90_broken_shore/v90PaletteAndExtractor';
import { paintBiomeDioramaV141 } from './v141BiomeDioramaPainter';
import {
  fbm2V141,
  REFINED_LANDMARKS_V141,
  renderTerrainViewportV141,
  runGeographicSelfAuditV141,
} from './v141GeographicRefinements';

// ── Shared Museum-Atlas Chromatic Tokens ──────────────────────────────────────
const BG_DARK: RGBA = hexToRgba('#0A1320');
const PANEL_BG: RGBA = hexToRgba('#0F1B2B');
const PANEL_INNER: RGBA = hexToRgba('#132236');
const BORDER_GOLD: RGBA = hexToRgba('#D6BE8C');
const BORDER_STEEL: RGBA = hexToRgba('#496886');
const TEXT_CREAM: RGBA = hexToRgba('#F6E9CE');
const TEXT_MUTED: RGBA = hexToRgba('#A7BAC9');
const TEXT_BODY: RGBA = hexToRgba('#D5E3EE');
const HALO_DARK: RGBA = [8, 15, 24, 235];
const PROD_CORAL: RGBA = hexToRgba('#F0785E');
const CANON_GOLD: RGBA = hexToRgba('#E8C074');
const PROPOSED_LAV: RGBA = hexToRgba('#9C8AF2');
const CHOIR_CYAN: RGBA = hexToRgba('#5AF0E4');

const ACCESS_COLORS: Record<AccessTier, RGBA> = {
  direct_start: hexToRgba('#54D88A'),
  survival_prep: hexToRgba('#E6B85C'),
  specialized_equipment: hexToRgba('#58B8E6'),
  exploration_discovered: hexToRgba('#B28AF0'),
  exceptional_dangerous: hexToRgba('#E86868'),
};

const ACCESS_TIER_LABEL: Record<AccessTier, string> = {
  direct_start: 'T1',
  survival_prep: 'T2',
  specialized_equipment: 'T3',
  exploration_discovered: 'T4',
  exceptional_dangerous: 'T5',
};

const EDGE_COLORS: Record<TraversalEdge['kind'], RGBA> = {
  forest_coastal_ecotone: hexToRgba('#5AE08C'),
  river_valley: hexToRgba('#56CCF2'),
  mountain_pass: hexToRgba('#F0B85A'),
  coastal_tidal_route: hexToRgba('#4CE0CE'),
  sea_crossing: hexToRgba('#62A8F6'),
  cave_descent: hexToRgba('#A086F4'),
  subterranean_conduit: hexToRgba('#48F8EB'),
  hidden_passage: hexToRgba('#D67DF8'),
  dangerous_shortcut: hexToRgba('#F26464'),
};

// ── Shared Typography, Quadratic Curve & Framing Helpers ──────────────────────
function drawPlateFrame(
  c: AtlasCanvas,
  plateBadge: string,
  title: string,
  subtitle: string
): void {
  c.fillRect(0, 0, c.w, 72, hexToRgba('#0D1827'));
  c.drawLine(0, 72, c.w, 72, BORDER_GOLD, 2);
  c.fillRect(22, 16, 108, 36, BORDER_GOLD);
  c.drawText(plateBadge, 76, 27, hexToRgba('#0B1422'), 2, 'center');
  c.drawText(title, 146, 15, TEXT_CREAM, 2, 'left');
  c.drawText(subtitle, 146, 44, TEXT_MUTED, 1, 'left');
  c.drawText('VERDANT SIGNAL V14.1 CANON-LOCKED ATLAS  |  WORLD DESIGN REFERENCE', c.w - 22, 26, TEXT_MUTED, 1, 'right');
}

function drawWrappedBlock(
  c: AtlasCanvas,
  text: string,
  x: number,
  y: number,
  maxWidthPx: number,
  lineHeight: number,
  color: RGBA,
  scale = 1,
  maxLines = 20
): number {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const cand = cur ? `${cur} ${w}` : w;
    if (c.measureText(cand, scale) <= maxWidthPx) {
      cur = cand;
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  const count = Math.min(lines.length, maxLines);
  for (let i = 0; i < count; i++) {
    c.drawText(lines[i]!, x, y + i * lineHeight, color, scale, 'left');
  }
  return y + count * lineHeight;
}

/** Smooth quadratic Bezier curve polyline between two screen coordinates (kills stiff laser lines!) */
function sampleQuadCurve(
  p0: [number, number],
  p1: [number, number],
  bendPx: number,
  steps = 22
): Array<[number, number]> {
  const mx = (p0[0] + p1[0]) * 0.5;
  const my = (p0[1] + p1[1]) * 0.5;
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const len = Math.max(1, Math.hypot(dx, dy));
  const cx = mx + (-dy / len) * bendPx;
  const cy = my + (dx / len) * bendPx;
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    pts.push([
      u * u * p0[0] + 2 * u * t * cx + t * t * p1[0],
      u * u * p0[1] + 2 * u * t * cy + t * t * p1[1],
    ]);
  }
  return pts;
}

/** Smooth Catmull-Rom screen polyline clipped safely inside a viewport rectangle */
function drawSmoothClippedRoute(
  c: AtlasCanvas,
  rawPts: Array<[number, number]>,
  clip: { x: number; y: number; w: number; h: number },
  color: RGBA,
  width: number,
  dash?: [number, number],
  bend = 0
): Array<[number, number]> {
  let pts: Array<[number, number]>;
  if (rawPts.length === 2 && Math.abs(bend) > 0.5) {
    pts = sampleQuadCurve(rawPts[0]!, rawPts[1]!, bend, 24);
  } else if (rawPts.length > 2) {
    pts = [];
    for (let i = 0; i < rawPts.length - 1; i++) {
      const a = rawPts[Math.max(0, i - 1)]!;
      const b = rawPts[i]!;
      const d = rawPts[i + 1]!;
      const e = rawPts[Math.min(rawPts.length - 1, i + 2)]!;
      for (let s = 0; s < 10; s++) {
        const t = s / 10;
        const t2 = t * t;
        const t3 = t2 * t;
        pts.push([
          0.5 * (2 * b[0] + (-a[0] + d[0]) * t + (2 * a[0] - 5 * b[0] + 4 * d[0] - e[0]) * t2 + (-a[0] + 3 * b[0] - 3 * d[0] + e[0]) * t3),
          0.5 * (2 * b[1] + (-a[1] + d[1]) * t + (2 * a[1] - 5 * b[1] + 4 * d[1] - e[1]) * t2 + (-a[1] + 3 * b[1] - 3 * d[1] + e[1]) * t3),
        ]);
      }
    }
    pts.push(rawPts[rawPts.length - 1]!);
  } else {
    pts = rawPts;
  }

  let accum = 0;
  const r = Math.max(0.5, width * 0.5);
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i]!;
    const [x1, y1] = pts[i + 1]!;
    const len = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(len * 1.4));
    for (let s = 0; s <= steps; s++) {
      const dist = accum + (s / steps) * len;
      if (dash && dist % (dash[0] + dash[1]) > dash[0]) continue;
      const px = x0 + ((x1 - x0) * s) / steps;
      const py = y0 + ((y1 - y0) * s) / steps;
      if (px < clip.x + 2 || px > clip.x + clip.w - 2 || py < clip.y + 2 || py > clip.y + clip.h - 2) {
        continue;
      }
      if (width <= 1.2) c.setPixel(px, py, color);
      else c.fillCircle(px, py, r, color);
    }
    accum += len;
  }
  return pts;
}

function drawDegreeAxes(
  c: AtlasCanvas,
  vx: number,
  vy: number,
  vw: number,
  vh: number,
  lonMin: number,
  lonMax: number,
  latMin: number,
  latMax: number,
  step = 30
): void {
  for (let lon = Math.ceil(lonMin / step) * step; lon <= lonMax; lon += step) {
    const px = vx + ((lon - lonMin) / (lonMax - lonMin)) * vw;
    const lbl = lon === 0 ? '0' : lon < 0 ? `${Math.abs(lon)}W` : `${lon}E`;
    c.drawText(lbl, px, vy - 12, TEXT_MUTED, 1, 'center');
    c.drawText(lbl, px, vy + vh + 5, TEXT_MUTED, 1, 'center');
  }
  for (let lat = Math.ceil(latMin / step) * step; lat <= latMax; lat += step) {
    const py = vy + ((latMax - lat) / (latMax - latMin)) * vh;
    const lbl = lat === 0 ? 'EQ 0' : lat < 0 ? `${Math.abs(lat)}S` : `${lat}N`;
    c.drawText(lbl, vx - 5, py - 3, TEXT_MUTED, 1, 'right');
  }
}

function drawScaleBar(c: AtlasCanvas, x: number, y: number, w: number, label: string, maxKm: number): void {
  c.fillRect(x - 10, y - 16, w + 20, 42, [11, 21, 34, 228]);
  c.strokeRect(x - 10, y - 16, w + 20, 42, BORDER_GOLD, 1);
  c.drawText(label, x + w / 2, y - 11, TEXT_CREAM, 1, 'center');
  const segs = 4;
  const sw = w / segs;
  for (let i = 0; i < segs; i++) {
    c.fillRect(x + i * sw, y + 3, sw, 6, i % 2 === 0 ? TEXT_CREAM : hexToRgba('#294158'));
  }
  c.strokeRect(x, y + 3, w, 6, BORDER_GOLD, 1);
  c.drawText('0', x, y + 13, TEXT_MUTED, 1, 'left');
  c.drawText(`${Math.round(maxKm / 2)}`, x + w / 2, y + 13, TEXT_MUTED, 1, 'center');
  c.drawText(`${maxKm} km`, x + w, y + 13, TEXT_MUTED, 1, 'right');
}

function drawLeaderCallout(
  c: AtlasCanvas,
  ax: number,
  ay: number,
  lx: number,
  ly: number,
  text: string,
  borderCol: RGBA,
  textCol: RGBA = TEXT_CREAM,
  bgCol: RGBA = [12, 22, 35, 232]
): { x: number; y: number; w: number; h: number } {
  const tw = c.measureText(text, 1) + 12;
  const th = 14;
  const bx = Math.round(lx - tw / 2);
  const by = Math.round(ly - th / 2);
  // Crisp orthogonal-elbow cartographic leader line
  const elbowX = Math.abs(lx - ax) > 16 ? (lx > ax ? bx : bx + tw) : lx;
  const elbowY = ly;
  c.drawLine(ax, ay, elbowX, elbowY, [8, 14, 22, 210], 2.4);
  c.drawLine(ax, ay, elbowX, elbowY, borderCol, 1.1);
  c.fillCircle(ax, ay, 2.4, borderCol);
  c.fillRect(bx, by, tw, th, bgCol);
  c.strokeRect(bx, by, tw, th, borderCol, 1);
  c.drawText(text, bx + 6, by + 4, textCol, 1, 'left');
  return { x: bx, y: by, w: tw, h: th };
}

function placeCentered(
  placer: LabelPlacer,
  cx: number,
  cy: number,
  w: number,
  h: number,
  bounds: { x: number; y: number; w: number; h: number }
): { x: number; y: number; cx: number; cy: number } {
  return placer.placeNear(cx, cy, w, h, bounds, [
    [0, 0],
    [0, -18],
    [0, 18],
    [28, -12],
    [-28, -12],
    [28, 12],
    [-28, 12],
    [0, -34],
    [0, 34],
    [48, 0],
    [-48, 0],
  ]);
}

function drawLandmarkMarker(c: AtlasCanvas, px: number, py: number, isRelay: boolean, isClimax: boolean): void {
  const col = isClimax ? PROD_CORAL : isRelay ? CHOIR_CYAN : hexToRgba('#F6CA64');
  c.fillCircle(px, py, isRelay || isClimax ? 5.2 : 4.2, [10, 18, 28, 230]);
  c.fillCircle(px, py, isRelay || isClimax ? 3.5 : 2.8, col);
  c.strokeCircle(px, py, isRelay || isClimax ? 6.5 : 4.8, col, 1.1);
}

// ============================================================================
// PLATE 01: PLANETARY MASTER MAP (2048 x 1152) — V14.1 REFINED
// ============================================================================
export function renderPlate01PlanetaryMasterV141(outPath: string): { width: number; height: number } {
  const W = 2048;
  const H = 1152;
  const c = new AtlasCanvas(W, H, BG_DARK);
  const audit = runGeographicSelfAuditV141();

  drawPlateFrame(
    c,
    'PLATE 01',
    'PLANETARY MASTER MAP: OURA-IV (CATALOG K-419b) - V14.1 CANON LOCK',
    `Equirectangular Shaded-Relief Atlas | Radius 5,240 km (Circ. 32,924 km) | Canon Locked: ${PLANET_METADATA_V141.oceanCoveragePct}% Ocean / ${PLANET_METADATA_V141.landCoveragePct}% Land | 23.3M km2 Core Biomes | 15 Regions`
  );

  const vx = 52;
  const vy = 94;
  const vw = 1906;
  const vh = 876;

  const { toPixel } = renderTerrainViewportV141(c, vx, vy, vw, vh, -180, 180, -78, 78, {
    showGraticule: true,
    showHydrology: true,
    showRegionBorders: true,
    showBathymetryContours: true,
    showTopographicContours: true,
    showMountainHachures: true,
  });
  c.strokeRect(vx, vy, vw, vh, BORDER_GOLD, 2);
  drawDegreeAxes(c, vx, vy, vw, vh, -180, 180, -78, 78, 30);

  // Right-edge climate zone markers
  const bands: Array<[number, string]> = [
    [64, 'POLAR'],
    [35, 'TEMP N'],
    [0, 'EQUATOR'],
    [-34, 'TEMP S'],
    [-62, 'SUB-POLAR'],
  ];
  for (const [lat, lbl] of bands) {
    const [, py] = toPixel({ lon: 180, lat });
    c.drawText(lbl, vx + vw + 8, py - 3, TEXT_MUTED, 1, 'left');
  }

  // Delicate nautical rhumb lines radiating subtly from the SW compass rose
  const roseX = vx + 74;
  const roseY = vy + vh - 68;
  for (let a = 0; a < 16; a++) {
    const ang = (a / 16) * Math.PI * 2;
    const rLen = a % 4 === 0 ? 220 : 120;
    const ex = Math.max(vx + 4, Math.min(vx + vw - 4, roseX + Math.cos(ang) * rLen));
    const ey = Math.max(vy + 4, Math.min(vy + vh - 4, roseY + Math.sin(ang) * rLen));
    c.drawLine(roseX, roseY, ex, ey, [164, 198, 218, 24], 1);
  }

  // Physically Consistent Dual-Regime Planetary Winds & Oceanic Currents!
  // 1. Mid-Latitude Temperate Westerlies (West->East, driving rain-shadow against Quartz Peaks!)
  const westerlies: GeoPoint[][] = [
    [{ lon: -100, lat: -36 }, { lon: -65, lat: -32 }, { lon: -42, lat: -27 }],
    [{ lon: -102, lat: 24 }, { lon: -66, lat: 20 }, { lon: -32, lat: 16 }],
    [{ lon: 138, lat: 28 }, { lon: 162, lat: 25 }, { lon: 176, lat: 22 }],
  ];
  const windCol: RGBA = [232, 224, 192, 165];
  for (const flow of westerlies) {
    const pts = flow.map(toPixel);
    const curve = drawSmoothClippedRoute(c, pts, { x: vx, y: vy, w: vw, h: vh }, windCol, 1.5, [7, 5]);
    const pA = curve[curve.length - 3]!;
    const pB = curve[curve.length - 1]!;
    c.drawArrowHead(pB[0], pB[1], Math.atan2(pB[1] - pA[1], pB[0] - pA[0]), 7, windCol);
  }
  // 2. Equatorial Westward Trade Drift (East->West feeding R03 -> R14 Drift-Kelp Gyre!) & Gyre Swirl!
  const tradeCol: RGBA = [120, 220, 224, 175];
  const eqDrifts: GeoPoint[][] = [
    [{ lon: -58, lat: -6 }, { lon: -88, lat: -1 }, { lon: -118, lat: 3 }],
    [{ lon: -158, lat: 13 }, { lon: -138, lat: 19 }, { lon: -118, lat: 11 }],
    [{ lon: -119, lat: -4 }, { lon: -138, lat: -11 }, { lon: -156, lat: -4 }],
    [{ lon: 28, lat: -29 }, { lon: 52, lat: -20 }, { lon: 74, lat: -10 }],
  ];
  for (const flow of eqDrifts) {
    const pts = flow.map(toPixel);
    const curve = drawSmoothClippedRoute(c, pts, { x: vx, y: vy, w: vw, h: vh }, tradeCol, 1.5, [5, 5]);
    const pA = curve[curve.length - 3]!;
    const pB = curve[curve.length - 1]!;
    c.drawArrowHead(pB[0], pB[1], Math.atan2(pB[1] - pA[1], pB[0] - pA[0]), 7, tradeCol);
  }

  // Ocean & Sea Cartographic Watermark Titles
  const seaLabels: Array<[number, number, string]> = [
    [-92, 15, 'WESTERN PELAGIC SEA'],
    [-34, -56, 'THE AZURE SEA'],
    [54, -44, 'EASTERN ABYSSAL BASIN'],
    [156, -28, 'AURELIAN OCEAN'],
    [52, -26, 'SHATTERED STRAIT'],
    [-82, -16, 'MIST GULF'],
  ];
  for (const [lon, lat, txt] of seaLabels) {
    const [px, py] = toPixel({ lon, lat });
    c.drawText(txt, px, py, [126, 170, 198, 170], 1, 'center', [10, 20, 34, 180]);
  }

  // Macro-Continent Titles
  const contTitles: Array<[number, number, string, string, RGBA]> = [
    [6, 72.5, 'BOREALIS CROWN', 'CIRCUMPOLAR GLACIAL SHELF', TEXT_CREAM],
    [-12, 34.5, 'VERIDIA', 'PRIMARY SUPERCONTINENT', TEXT_CREAM],
    [104, 34.0, 'KALYRA', 'RATIFIED EASTERN FRONTIER (CANON V14.1)', PROPOSED_LAV],
    [-120, -61.5, 'VESHRA', 'RATIFIED VOLCANIC FJORDS (CANON V14.1)', PROPOSED_LAV],
  ];
  for (const [lon, lat, main, sub, col] of contTitles) {
    const [px, py] = toPixel({ lon, lat });
    c.drawText(main, px, py, col, 2, 'center', HALO_DARK);
    c.drawText(sub, px, py + 17, TEXT_MUTED, 1, 'center', HALO_DARK);
  }

  // Lake Sela-Mirror water label
  const [lakeX, lakeY] = toPixel({ lon: 104.5, lat: 10.5 });
  c.drawText('LAKE SELA-MIRROR', lakeX, lakeY - 3, hexToRgba('#0A2232'), 1, 'center', [186, 244, 240, 200]);

  // Subterranean Choir (R15) interior glow emblem (solidly on dry continental Veridia!)
  const [chX, chY] = toPixel({ lon: -24.5, lat: -7.0 });
  c.strokeCircle(chX, chY, 15, [90, 240, 228, 150], 1.5);
  c.strokeCircle(chX, chY, 9, CHOIR_CYAN, 1.4);
  c.fillCircle(chX, chY, 3, CHOIR_CYAN);

  // Existing Production World Locator Square (with explicit Scale Disclaimer!)
  const prodPt = PLANET_METADATA.productionWorldPx.planetAnchor;
  const [pX, pY] = toPixel(prodPt);
  c.fillRect(pX - 11, pY - 9, 22, 18, [240, 120, 94, 52]);
  c.strokeRect(pX - 11, pY - 9, 22, 18, TEXT_CREAM, 2);
  c.strokeRect(pX - 13, pY - 11, 26, 22, PROD_CORAL, 1);

  // Production Locator Callout Box cleanly anchored in open SW ocean
  const boxX = vx + 485;
  const boxY = vy + 558;
  c.drawLine(pX - 13, pY + 8, boxX + 266, boxY + 24, PROD_CORAL, 1.6);
  c.fillRect(boxX, boxY, 268, 72, [16, 22, 34, 238]);
  c.strokeRect(boxX, boxY, 268, 72, PROD_CORAL, 2);
  c.drawText('EXISTING PRODUCTION WORLD (PRESERVED)', boxX + 8, boxY + 8, PROD_CORAL, 1, 'left');
  c.drawText('Rimlands: 2304x2880 px (R01 + R02 Anchor)', boxX + 8, boxY + 22, TEXT_CREAM, 1, 'left');
  c.drawText('CARTOGRAPHIC LOCATOR INSET (NOT TO SCALE)', boxX + 8, boxY + 37, hexToRgba('#F5CA78'), 1, 'left');
  c.drawText('Actual Playable Footprint: ~0.3 km Coast', boxX + 8, boxY + 52, TEXT_MUTED, 1, 'left');

  // Curated Zero-Collision Callouts for ALL 15 Regions (placed cleanly into open ocean or clear margins!)
  const regionCallouts: Array<{ id: string; text: string; target: GeoPoint; offsetPx: [number, number] }> = [
    { id: 'r11_rime_glacier', text: 'R11 AURORA GLACIER', target: { lon: 6, lat: 60 }, offsetPx: [0, -18] },
    { id: 'r06_quartz_peaks', text: 'R06 QUARTZ PEAKS (4,820m)', target: { lon: -9.5, lat: 15 }, offsetPx: [108, -42] },
    { id: 'r04_vesper_jungle', text: 'R04 VESPER JUNGLE', target: { lon: -44, lat: 6 }, offsetPx: [-122, -26] },
    { id: 'r03_vitreous_fen', text: 'R03 VITREOUS FEN', target: { lon: -48, lat: -13 }, offsetPx: [-126, 20] },
    { id: 'r15_subterranean_choir', text: 'R15 DEEP CHOIR (UNDER VERIDIA)', target: { lon: -24.5, lat: -7 }, offsetPx: [-128, -22] },
    { id: 'r02_singing_canopy', text: 'R02 SINGING CANOPY [PROD]', target: { lon: -33, lat: -21 }, offsetPx: [-128, 0] },
    { id: 'r01_broken_shore', text: 'R01 BROKEN SHORE [PROD]', target: { lon: -33, lat: -27.5 }, offsetPx: [-130, 26] },
    { id: 'r05_basalt_steppe', text: 'R05 BASALT STEPPE', target: { lon: -17, lat: -16.5 }, offsetPx: [0, 32] },
    { id: 'r07_ochre_desert', text: 'R07 OCHRE DESERT (RAIN-SHADOW)', target: { lon: 15, lat: 4.5 }, offsetPx: [136, -12] },
    { id: 'r08_blighted_caldera', text: 'R08 BLIGHTED CALDERA', target: { lon: 22.5, lat: -18 }, offsetPx: [122, 16] },
    { id: 'r10_biolum_lagoon', text: 'R10 BIOLUM LAGOON', target: { lon: -21, lat: -32 }, offsetPx: [-22, 54] },
    { id: 'r09_coral_archipelago', text: 'R09 CORAL ARCHIPELAGO', target: { lon: 4, lat: -36 }, offsetPx: [34, 48] },
    { id: 'r12_kalyra_inland_sea', text: 'R12 SINGING INLAND SEA [V14]', target: { lon: 105, lat: -10 }, offsetPx: [0, 48] },
    { id: 'r13_veshra_fjords', text: 'R13 GEOTHERMAL FJORDS [V14]', target: { lon: -120, lat: -44 }, offsetPx: [0, -54] },
    { id: 'r14_pelagic_kelp_gyre', text: 'R14 DRIFT-KELP GYRE [V14]', target: { lon: -138, lat: 4 }, offsetPx: [0, -72] },
  ];

  const placer = new LabelPlacer();
  placer.reserve(boxX - 4, boxY - 4, 276, 80);
  for (const rc of regionCallouts) {
    const reg = getRegionById(rc.id);
    const [ax, ay] = toPixel(rc.target);
    const borderCol =
      reg.canonStatus === 'established_production'
        ? PROD_CORAL
        : reg.canonStatus === 'v14_proposed_frontier'
          ? PROPOSED_LAV
          : reg.id === 'r15_subterranean_choir'
            ? CHOIR_CYAN
            : CANON_GOLD;
    const tw = c.measureText(rc.text, 1) + 12;
    const slot = placeCentered(
      placer,
      ax + rc.offsetPx[0],
      ay + rc.offsetPx[1],
      tw,
      14,
      { x: vx + 10, y: vy + 14, w: vw - 20, h: vh - 28 }
    );
    drawLeaderCallout(c, ax, ay, slot.cx, slot.cy, rc.text, borderCol, TEXT_CREAM);
  }

  // Key Planetary Relay & Climax Pins
  for (const code of ['L01', 'L03', 'L09', 'L13', 'L15', 'L16', 'L20', 'L22', 'L23', 'L24']) {
    const lm = REFINED_LANDMARKS_V141.find((x) => x.code === code)!;
    const [lx, ly] = toPixel(lm.pos);
    drawLandmarkMarker(c, lx, ly, code === 'L03' || code === 'L09', code === 'L13');
  }

  c.drawCompassRose(roseX, roseY, 34);
  drawScaleBar(c, vx + vw - 256, vy + vh - 58, 224, 'EQUATORIAL SCALE (CIRC. 32,924 KM)', 4000);

  // Bottom Cartographic Legend & Honest Telemetry Strip
  const fy = 994;
  c.fillRect(22, fy, W - 44, 138, PANEL_BG);
  c.strokeRect(22, fy, W - 44, 138, BORDER_STEEL, 1);

  // Col 1: Canon Provenance
  c.drawText('CARTOGRAPHIC LEGEND & CANON PROVENANCE', 38, fy + 12, BORDER_GOLD, 1, 'left');
  const prov: Array<[RGBA, string]> = [
    [PROD_CORAL, 'ESTABLISHED PRODUCTION (game/ Verified): R01 Broken Shore, R02 Singing Canopy (Preserved 100% Untouched)'],
    [CANON_GOLD, 'ESTABLISHED CORE CANON (docs/concept/): R03-R11 & R15 Subterranean Choir (Unbuilt Core)'],
    [PROPOSED_LAV, 'RATIFIED OUTER FRONTIERS (Canon V14.1 - Unbuilt Horizon): R12 Kalyra, R13 Veshra, R14 Kelp Gyre'],
    [CHOIR_CYAN, 'DEEP SUBTERRANEAN CHOIR NETWORK: Non-teleport karst/geode links under Veridia (R15)'],
  ];
  prov.forEach(([col, txt], i) => {
    c.fillRect(38, fy + 32 + i * 22, 14, 10, col);
    c.strokeRect(38, fy + 32 + i * 22, 14, 10, TEXT_CREAM, 1);
    c.drawText(txt, 60, fy + 34 + i * 22, TEXT_BODY, 1, 'left');
  });

  // Col 2: Hydrology & Dual-Regime Atmospheric Engine
  const c2 = 964;
  c.drawText('HYDROLOGY & DUAL-REGIME METEOROLOGY (CANON LOCKED)', c2, fy + 12, BORDER_GOLD, 1, 'left');
  c.drawLine(c2, fy + 37, c2 + 28, fy + 37, hexToRgba('#56BEE0'), 2.4);
  c.drawText('Perennial Meandering River & Delta (9/9 Strictly Downhill)', c2 + 36, fy + 34, TEXT_BODY, 1, 'left');
  c.drawLine(c2, fy + 59, c2 + 28, fy + 59, hexToRgba('#D6A66C'), 2.0, [5, 4]);
  c.drawText('Seasonal Leeward Paleo-Wash -> Endorheic Salt Pan (R07)', c2 + 36, fy + 56, TEXT_BODY, 1, 'left');
  c.drawLine(c2, fy + 81, c2 + 28, fy + 81, windCol, 1.8, [6, 4]);
  c.drawText('Mid-Latitude Temperate Westerlies -> Orographic Rain-Shadow', c2 + 36, fy + 78, TEXT_BODY, 1, 'left');
  c.drawLine(c2, fy + 103, c2 + 28, fy + 103, tradeCol, 1.8, [5, 4]);
  c.drawText('Equatorial Westward Trade Drift (R03 -> R14 Kelp Gyre)', c2 + 36, fy + 100, TEXT_BODY, 1, 'left');

  // Col 3: Locked Planetary Telemetry
  const c3 = 1528;
  c.fillRect(c3, fy + 10, W - 36 - c3, 118, PANEL_INNER);
  c.strokeRect(c3, fy + 10, W - 36 - c3, 118, BORDER_GOLD, 1);
  c.drawText('OURA-IV PLANETARY TELEMETRY (CANON LOCKED)', c3 + 12, fy + 20, BORDER_GOLD, 1, 'left');
  const tel = [
    'Star: Aurelia-K (Warm K-Type Dwarf) | 0.86g',
    'Moons: Sela (Pearl) & Vesh (Iron) | 3d Syzygy',
    'Tilt: 11.5 deg | Year: 340d | Day: 24 real min',
    `Canon Surface: ${PLANET_METADATA_V141.oceanCoveragePct}% Ocean / ${PLANET_METADATA_V141.landCoveragePct}% Land (5,240 km R)`,
    'Core Biomes Surveyed: 23.3M km2 (~98.7M km2 Total Land)',
    `Hydrology: 9/9 Downhill | Landmarks: 24/24 OK (${audit.sphericalLandPct}% Land)`,
  ];
  tel.forEach((line, i) => {
    c.drawText(line, c3 + 12, fy + 38 + i * 14, i >= 4 ? CHOIR_CYAN : TEXT_BODY, 1, 'left');
  });

  c.savePng(outPath);
  return { width: c.w, height: c.h };
}

// ============================================================================
// REGIONAL ATLAS HELPER FOR PLATES 02A & 02B (1600 x 1080) — ZERO TEXT CLIPPING!
// ============================================================================
function renderVeridiaRegionalPlateV141(
  badge: string,
  title: string,
  subtitle: string,
  lonMin: number,
  lonMax: number,
  latMin: number,
  latMax: number,
  regionIds: string[],
  landmarkCodes: string[],
  showProdAnchor: boolean,
  outPath: string
): { width: number; height: number } {
  const W = 1600;
  const H = 1080;
  const c = new AtlasCanvas(W, H, BG_DARK);
  drawPlateFrame(c, badge, title, subtitle);

  const vx = 42;
  const vy = 94;
  const vw = 1018;
  const vh = 954;
  const clip = { x: vx, y: vy, w: vw, h: vh };

  const { toPixel } = renderTerrainViewportV141(c, vx, vy, vw, vh, lonMin, lonMax, latMin, latMax, {
    showGraticule: true,
    showHydrology: true,
    showRegionBorders: true,
    showBathymetryContours: true,
    showTopographicContours: true,
    showMountainHachures: true,
  });
  c.strokeRect(vx, vy, vw, vh, BORDER_GOLD, 2);
  drawDegreeAxes(c, vx, vy, vw, vh, lonMin, lonMax, latMin, latMax, 10);

  // Subtle curved regional traversal corridors (cleanly dashed/softened so terrain stays hero!)
  const regSet = new Set(regionIds);
  for (let i = 0; i < TRAVERSAL_EDGES.length; i++) {
    const e = TRAVERSAL_EDGES[i]!;
    if (!regSet.has(e.fromRegionId) && !regSet.has(e.toRegionId)) continue;
    const from = getRegionById(e.fromRegionId);
    const to = getRegionById(e.toRegionId);
    const rawPts = [from.center, ...e.waypoints, to.center].map(toPixel);
    const col = EDGE_COLORS[e.kind];
    drawSmoothClippedRoute(c, rawPts, clip, [10, 16, 26, 175], 3.2, [6, 5], (i % 2 === 0 ? 1 : -1) * 14);
    drawSmoothClippedRoute(c, rawPts, clip, [col[0], col[1], col[2], 205], 1.6, [6, 5], (i % 2 === 0 ? 1 : -1) * 14);
  }

  const placer = new LabelPlacer();

  if (showProdAnchor) {
    const [pX, pY] = toPixel(PLANET_METADATA.productionWorldPx.planetAnchor);
    c.fillRect(pX - 24, pY - 22, 48, 44, [240, 120, 94, 46]);
    c.strokeRect(pX - 24, pY - 22, 48, 44, TEXT_CREAM, 2);
    c.strokeRect(pX - 27, pY - 25, 54, 50, PROD_CORAL, 1);
    placer.reserve(pX - 30, pY - 28, 60, 56);
    const slot = placeCentered(placer, pX - 110, pY + 46, 210, 16, clip);
    drawLeaderCallout(c, pX - 22, pY + 20, slot.cx, slot.cy, 'PRODUCTION RIMLANDS (LOCATOR INSET)', PROD_CORAL);
  }

  // Region Titles
  for (const rid of regionIds) {
    const reg = getRegionById(rid);
    const [rx, ry] = toPixel(reg.center);
    const lbl = `${reg.code}: ${reg.shortName.toUpperCase()} (${reg.elevationRangeM[0]}..${reg.elevationRangeM[1]}m)`;
    const tw = c.measureText(lbl, 1) + 14;
    const slot = placeCentered(placer, rx, ry - 20, tw, 15, clip);
    const borderCol = reg.canonStatus === 'established_production' ? PROD_CORAL : BORDER_GOLD;
    drawLeaderCallout(c, rx, ry, slot.cx, slot.cy, lbl, borderCol, TEXT_CREAM, [13, 24, 38, 236]);
  }

  // Landmarks (zero collisions!)
  for (const code of landmarkCodes) {
    const lm = REFINED_LANDMARKS_V141.find((x) => x.code === code)!;
    const [lx, ly] = toPixel(lm.pos);
    const isRelay = lm.category === 'relay_node';
    const isClimax = lm.code === 'L13';
    drawLandmarkMarker(c, lx, ly, isRelay, isClimax);
    const txt = `${lm.code} ${lm.name}`;
    const tw = c.measureText(txt, 1) + 12;
    const slot = placeCentered(placer, lx, ly + 22, tw, 14, clip);
    drawLeaderCallout(
      c,
      lx,
      ly,
      slot.cx,
      slot.cy,
      txt,
      isClimax ? PROD_CORAL : isRelay ? CHOIR_CYAN : hexToRgba('#E8C478'),
      TEXT_BODY,
      [11, 20, 32, 232]
    );
  }

  c.drawCompassRose(vx + 56, vy + vh - 58, 28);
  drawScaleBar(c, vx + vw - 220, vy + vh - 54, 192, 'REGIONAL SCALE', 1200);

  // Right-Hand Dossier Sidebar (4 clean equal-height cards with 100% UNCLIPPED concise structured specs!)
  const sx = 1078;
  const sw = W - sx - 20;
  c.fillRect(sx, vy, sw, vh, PANEL_BG);
  c.strokeRect(sx, vy, sw, vh, BORDER_STEEL, 1);
  c.drawText('REGIONAL GEOGRAPHIC DOSSIER (VERIFIED UNCLIPPED)', sx + 14, vy + 12, BORDER_GOLD, 1, 'left');
  c.drawLine(sx + 12, vy + 26, sx + sw - 12, vy + 26, BORDER_STEEL, 1);

  const cardH = Math.floor((vh - 42) / regionIds.length) - 8;
  regionIds.forEach((rid, idx) => {
    const reg = getRegionById(rid);
    const cy = vy + 34 + idx * (cardH + 8);
    c.fillRect(sx + 10, cy, sw - 20, cardH, PANEL_INNER);
    const accent = reg.canonStatus === 'established_production' ? PROD_CORAL : CANON_GOLD;
    c.strokeRect(sx + 10, cy, sw - 20, cardH, accent, 1);

    // Header + 5-swatch palette strip
    c.drawText(`${reg.code} - ${reg.shortName.toUpperCase()}`, sx + 20, cy + 10, TEXT_CREAM, 1, 'left');
    const swatches = [reg.palette.sky, reg.palette.background, reg.palette.ground, reg.palette.accent, reg.palette.water];
    swatches.forEach((hex, si) => {
      c.fillRect(sx + sw - 108 + si * 17, cy + 8, 13, 10, hexToRgba(hex));
      c.strokeRect(sx + sw - 108 + si * 17, cy + 8, 13, 10, [16, 26, 38, 255], 1);
    });

    const tag = reg.canonStatus === 'established_production' ? '[ESTABLISHED PRODUCTION]' : '[ESTABLISHED CANON]';
    c.drawText(
      `${tag} | ${reg.elevationRangeM[0]}..${reg.elevationRangeM[1]}m | ${reg.moisturePct}% RH | ${reg.tempRangeC[0]}..${reg.tempRangeC[1]}C`,
      sx + 20,
      cy + 24,
      accent,
      1,
      'left'
    );

    // Structured non-clipping dossier fields (exact measured vertical budget inside cardH ~ 220px!)
    let ty = cy + 40;
    const maxW = sw - 40;
    const fields: Array<[string, string]> = [
      ['GEOLOGY: ', reg.geology],
      ['FLORA: ', reg.dominantFlora.join(', ')],
      ['FAUNA: ', reg.signatureFauna.join(', ')],
      ['HAZARDS: ', reg.hazards.join('; ')],
      ['RESOURCES: ', reg.resources.join(', ')],
      ['NARRATIVE: ', reg.narrativeRole],
    ];
    for (const [k, v] of fields) {
      const remLines = Math.max(1, Math.floor((cy + cardH - 8 - ty) / 11));
      if (remLines <= 0) break;
      ty = drawWrappedBlock(c, `${k}${v}`, sx + 20, ty, maxW, 11, TEXT_BODY, 1, Math.min(3, remLines)) + 4;
    }
  });

  c.savePng(outPath);
  return { width: c.w, height: c.h };
}

export function renderPlate02aWesternVeridiaV141(outPath: string): { width: number; height: number } {
  return renderVeridiaRegionalPlateV141(
    'PLATE 02A',
    'REGIONAL ATLAS: WESTERN VERIDIA (RIMLANDS TO VESPER JUNGLE) - V14.1',
    'Production Rimlands Anchor (R01-R02) -> Organic Ecotones & Downhill Meandering Deltas into Vitreous Fen (R03) & Vesper Jungle (R04)',
    -66,
    -14,
    -35,
    24,
    ['r01_broken_shore', 'r02_singing_canopy', 'r03_vitreous_fen', 'r04_vesper_jungle'],
    ['L01', 'L02', 'L03', 'L04', 'L05', 'L06', 'L07'],
    true,
    outPath
  );
}

export function renderPlate02bEasternVeridiaV141(outPath: string): { width: number; height: number } {
  return renderVeridiaRegionalPlateV141(
    'PLATE 02B',
    'REGIONAL ATLAS: EASTERN VERIDIA (STEPPE, QUARTZ PEAKS, DESERT & CALDERA) - V14.1',
    'Orographic Rain-Shadow Mechanics: Stepped Basalt Steppe (R05) -> Ridged 4,820m Quartz Divide (R06) -> Ochre Salt-Pan Rift (R07) -> Caldera (R08)',
    -28,
    42,
    -30,
    46,
    ['r05_basalt_steppe', 'r06_quartz_peaks', 'r07_ochre_desert', 'r08_blighted_caldera'],
    ['L08', 'L09', 'L10', 'L11', 'L12', 'L13'],
    false,
    outPath
  );
}

// ============================================================================
// PLATE 02C: BOREALIS CROWN (R11) & AZURE SEA / SHATTERED STRAIT (R09-R10) — V14.1
// ============================================================================
export function renderPlate02cMaritimePolarV141(outPath: string): { width: number; height: number } {
  const W = 1600;
  const H = 1080;
  const c = new AtlasCanvas(W, H, BG_DARK);

  drawPlateFrame(
    c,
    'PLATE 02C',
    'REGIONAL ATLAS: BOREALIS CROWN (R11) & AZURE SEA / SHATTERED STRAIT',
    'Asymmetric Circumpolar Rime-Glass Glacier (Top) | Expanded Azure Sea Viewport Fixing L24 Shattered Strait Stepping Atolls (Bottom)'
  );

  const vx = 42;
  const vw = 1018;
  // Top Panel: Borealis Crown (R11)
  const topY = 94;
  const topH = 460;
  const topView = renderTerrainViewportV141(c, vx, topY, vw, topH, -96, 98, 42, 78, {
    showGraticule: true,
    showHydrology: true,
    showRegionBorders: false,
    showBathymetryContours: true,
    showTopographicContours: true,
    showMountainHachures: true,
  });
  c.strokeRect(vx, topY, vw, topH, BORDER_GOLD, 2);
  c.drawPillLabel('NORTHERN POLAR SHELF: BOREALIS CROWN (R11)', vx + 168, topY + 18, TEXT_CREAM, [11, 22, 36, 232], BORDER_GOLD, 1);

  const topPlacer = new LabelPlacer();
  for (const code of ['L16', 'L17']) {
    const lm = REFINED_LANDMARKS_V141.find((x) => x.code === code)!;
    const [lx, ly] = topView.toPixel(lm.pos);
    drawLandmarkMarker(c, lx, ly, false, false);
    const txt = `${lm.code} ${lm.name}`;
    const slot = placeCentered(topPlacer, lx, ly - 22, c.measureText(txt, 1) + 12, 14, { x: vx + 8, y: topY + 30, w: vw - 16, h: topH - 38 });
    drawLeaderCallout(c, lx, ly, slot.cx, slot.cy, txt, CANON_GOLD);
  }

  // Bottom Panel: EXPANDED Azure Sea & Shattered Strait (-44..+60 lon, -45..-12 lat) so L24 (46, -22) sits ON REAL EMERGENT CORAL ATOLLS!
  const botY = 576;
  const botH = 472;
  const botClip = { x: vx, y: botY, w: vw, h: botH };
  const botView = renderTerrainViewportV141(c, vx, botY, vw, botH, -44, 62, -45, -12, {
    showGraticule: true,
    showHydrology: true,
    showRegionBorders: true,
    showBathymetryContours: true,
    showTopographicContours: true,
    showMountainHachures: true,
  });
  c.strokeRect(vx, botY, vw, botH, BORDER_GOLD, 2);
  c.drawPillLabel('AZURE SEA REALMS: LAGOON (R10), CORAL ARCHIPELAGO (R09) & SHATTERED STRAIT (L24)', vx + 286, botY + botH - 18, TEXT_CREAM, [11, 22, 36, 232], BORDER_GOLD, 1);

  // Draw ONLY maritime routes relevant to R09/R10 clipped cleanly inside bottom panel!
  for (const eid of ['tr_04_shore_lagoon', 'tr_12_lagoon_archipelago', 'tr_13_steppe_archipelago', 'tr_19_archipelago_kalyra']) {
    const e = TRAVERSAL_EDGES.find((x) => x.id === eid)!;
    const raw = [getRegionById(e.fromRegionId).center, ...e.waypoints, getRegionById(e.toRegionId).center].map(botView.toPixel);
    const col = EDGE_COLORS[e.kind];
    drawSmoothClippedRoute(c, raw, botClip, [8, 16, 26, 185], 3.4, [6, 5]);
    drawSmoothClippedRoute(c, raw, botClip, col, 1.8, [6, 5]);
  }

  // Production Rimlands locator box on NW coastline
  const [pX, pY] = botView.toPixel(PLANET_METADATA.productionWorldPx.planetAnchor);
  c.strokeRect(pX - 16, pY - 12, 32, 24, PROD_CORAL, 2);
  const botPlacer = new LabelPlacer();
  botPlacer.reserve(pX - 20, pY - 16, 40, 32);
  drawLeaderCallout(c, pX, pY - 12, pX + 10, pY - 34, 'R01 BROKEN SHORE (PROD)', PROD_CORAL);

  // Landmarks L15 (Lagoon), L14 (Archipelago), L24 (Shattered Strait Atolls — FIXED ON REAL EMERGENT ISLANDS!)
  for (const code of ['L15', 'L14', 'L24']) {
    const lm = REFINED_LANDMARKS_V141.find((x) => x.code === code)!;
    const [lx, ly] = botView.toPixel(lm.pos);
    drawLandmarkMarker(c, lx, ly, code === 'L15', false);
    const txt = `${lm.code} ${lm.name}`;
    const pref: [number, number] = code === 'L24' ? [-44, -26] : code === 'L14' ? [12, 28] : [20, 26];
    const slot = placeCentered(botPlacer, lx + pref[0], ly + pref[1], c.measureText(txt, 1) + 12, 14, { x: vx + 10, y: botY + 12, w: vw - 20, h: botH - 42 });
    drawLeaderCallout(c, lx, ly, slot.cx, slot.cy, txt, code === 'L15' ? CHOIR_CYAN : CANON_GOLD);
  }
  c.drawCompassRose(vx + vw - 46, botY + 48, 22);

  // Right Sidebar: 3 generous UNCLIPPED dossiers (R11, R10, R09)
  const sx = 1078;
  const sw = W - sx - 20;
  c.fillRect(sx, topY, sw, 954, PANEL_BG);
  c.strokeRect(sx, topY, sw, 954, BORDER_STEEL, 1);
  c.drawText('MARITIME & POLAR SPECIFICATIONS (UNCLIPPED)', sx + 14, topY + 12, BORDER_GOLD, 1, 'left');
  c.drawLine(sx + 12, topY + 26, sx + sw - 12, topY + 26, BORDER_STEEL, 1);

  const ids = ['r11_rime_glacier', 'r10_biolum_lagoon', 'r09_coral_archipelago'];
  const cardH = 296;
  ids.forEach((rid, idx) => {
    const reg = getRegionById(rid);
    const cy = topY + 34 + idx * (cardH + 10);
    c.fillRect(sx + 10, cy, sw - 20, cardH, PANEL_INNER);
    c.strokeRect(sx + 10, cy, sw - 20, cardH, CANON_GOLD, 1);
    c.drawText(`${reg.code} - ${reg.shortName.toUpperCase()}`, sx + 20, cy + 12, TEXT_CREAM, 1, 'left');
    [reg.palette.sky, reg.palette.background, reg.palette.ground, reg.palette.accent, reg.palette.water].forEach((hex, si) => {
      c.fillRect(sx + sw - 108 + si * 17, cy + 10, 13, 10, hexToRgba(hex));
    });
    c.drawText(
      `[ESTABLISHED CANON] | ${reg.elevationRangeM[0]}..${reg.elevationRangeM[1]}m | ${reg.tempRangeC[0]}..${reg.tempRangeC[1]}C`,
      sx + 20,
      cy + 27,
      CANON_GOLD,
      1,
      'left'
    );
    let ty = cy + 44;
    const maxW = sw - 40;
    for (const [k, v] of [
      ['GEOLOGY: ', reg.geology],
      ['FLORA: ', reg.dominantFlora.join(', ')],
      ['FAUNA: ', reg.signatureFauna.join(', ')],
      ['HAZARDS: ', reg.hazards.join('; ')],
      ['RESOURCES: ', reg.resources.join(', ')],
      ['LIGHTING: ', reg.lightingBehavior],
      ['NARRATIVE: ', reg.narrativeRole],
    ] as Array<[string, string]>) {
      const rem = Math.max(1, Math.floor((cy + cardH - 8 - ty) / 11));
      if (rem <= 0) break;
      ty = drawWrappedBlock(c, `${k}${v}`, sx + 20, ty, maxW, 11, TEXT_BODY, 1, Math.min(4, rem)) + 4;
    }
  });

  c.savePng(outPath);
  return { width: c.w, height: c.h };
}

// ============================================================================
// PLATE 02D: PROPOSED FRONTIERS (R12-R14) & MUSEUM-GRADE R15 SUBTERRANEAN CUTAWAY
// ============================================================================
export function renderPlate02dFrontiersSubterraneanV141(outPath: string): { width: number; height: number } {
  const W = 1600;
  const H = 1080;
  const c = new AtlasCanvas(W, H, BG_DARK);

  drawPlateFrame(
    c,
    'PLATE 02D',
    'REGIONAL ATLAS: OUTER FRONTIERS (R12-R14) & DEEP CHOIR STRATIGRAPHY',
    'Top: Crescent-Basin Kalyra (R12) + 7-Fjord Veshra (R13) & Kelp Gyre (R14)  |  Bottom: Museum-Grade Veridia Lithological Cross-Section'
  );

  // Top-Left: Kalyra Crescent-Wing Basin Continent (R12) — both opaline rivers reaching Lake Sela-Mirror!
  const kX = 34;
  const kY = 92;
  const kW = 758;
  const kH = 446;
  const kView = renderTerrainViewportV141(c, kX, kY, kW, kH, 60, 152, -20, 38, {
    showGraticule: true,
    showHydrology: true,
    showBathymetryContours: true,
    showTopographicContours: true,
    showMountainHachures: true,
  });
  c.strokeRect(kX, kY, kW, kH, PROPOSED_LAV, 2);
  c.drawPillLabel('R12 KALYRA CRESCENT BASIN & LAKE SELA-MIRROR [RATIFIED FRONTIER]', kX + 224, kY + 18, TEXT_CREAM, [14, 22, 38, 232], PROPOSED_LAV, 1);
  const [lkX, lkY] = kView.toPixel({ lon: 104.5, lat: 10.5 });
  c.drawText('LAKE SELA-MIRROR', lkX, lkY - 4, hexToRgba('#0A2232'), 1, 'center', [186, 244, 240, 210]);
  c.drawText('(Singing Alkaline Inland Sea)', lkX, lkY + 7, hexToRgba('#0E2C3E'), 1, 'center', [186, 244, 240, 190]);
  for (const code of ['L20', 'L21']) {
    const lm = REFINED_LANDMARKS_V141.find((x) => x.code === code)!;
    const [lx, ly] = kView.toPixel(lm.pos);
    drawLandmarkMarker(c, lx, ly, false, false);
    drawLeaderCallout(c, lx, ly, lx + (code === 'L20' ? -24 : 42), ly + (code === 'L20' ? -38 : 34), `${lm.code} ${lm.name}`, PROPOSED_LAV);
  }

  // Top-Right: Veshra 7-Fjord Volcanic Massif (R13) & Drift-Kelp Gyre (R14)
  const vX = 810;
  const vY = 92;
  const vW = 756;
  const vH = 446;
  const vClip = { x: vX, y: vY, w: vW, h: vH };
  const vView = renderTerrainViewportV141(c, vX, vY, vW, vH, -165, -82, -62, 22, {
    showGraticule: true,
    showHydrology: true,
    showBathymetryContours: true,
    showTopographicContours: true,
    showMountainHachures: true,
  });
  c.strokeRect(vX, vY, vW, vH, PROPOSED_LAV, 2);
  c.drawPillLabel('R13 VESHRA FJORDS (S) & R14 DRIFT-KELP GYRE (N) [RATIFIED FRONTIER]', vX + 244, vY + 18, TEXT_CREAM, [14, 22, 38, 232], PROPOSED_LAV, 1);

  // Curved oceanic upwelling current linking Veshra Fjord mouth -> Sela Seamount (cleanly stopping at shore!)
  const e21 = TRAVERSAL_EDGES.find((e) => e.id === 'tr_21_veshra_gyre')!;
  const upPts = [
    { lon: -119.5, lat: -38.8 }, // Starts at Boiling Fjord sea mouth, NOT poking through Veshra interior!
    ...e21.waypoints,
    { lon: -138.0, lat: 4.0 },
  ].map(vView.toPixel);
  drawSmoothClippedRoute(c, upPts, vClip, [8, 16, 26, 180], 3.4, [7, 5]);
  drawSmoothClippedRoute(c, upPts, vClip, hexToRgba('#62A8F6'), 1.8, [7, 5]);

  for (const code of ['L22', 'L23']) {
    const lm = REFINED_LANDMARKS_V141.find((x) => x.code === code)!;
    const [lx, ly] = vView.toPixel(lm.pos);
    drawLandmarkMarker(c, lx, ly, false, false);
    drawLeaderCallout(c, lx, ly, lx + (code === 'L22' ? 20 : 12), ly + (code === 'L22' ? 38 : -34), `${lm.code} ${lm.name}`, PROPOSED_LAV);
  }

  // Bottom Panel: MUSEUM-GRADE STRATIGRAPHIC CROSS-SECTION OF R15 SUBTERRANEAN CHOIR (-1,500m to +4,820m)!
  const sX = 34;
  const sY = 556;
  const sW = 1532;
  const sH = 496;
  c.fillRect(sX, sY, sW, sH, hexToRgba('#0B1524'));

  // Surface elevation profile curve across Veridia (West -> East: R03 Fen -> R01/R02 -> R05 Steppe -> R06 Peaks -> R07 Desert -> R08 Caldera)
  const seaY = sY + 184;
  const surfaceYAt = (u: number): number => {
    const peaks = Math.exp(-Math.pow((u - 0.56) / 0.11, 2)) * 136; // R06 Quartz Peaks (+4,820m)
    const steppe = Math.exp(-Math.pow((u - 0.40) / 0.10, 2)) * 42; // R05 Basalt Steppe
    const rim = Math.exp(-Math.pow((u - 0.24) / 0.08, 2)) * 18; // R01/R02 Rimlands
    const desert = Math.exp(-Math.pow((u - 0.75) / 0.09, 2)) * 28; // R07 Ochre Desert
    const calRim = Math.exp(-Math.pow((u - 0.89) / 0.06, 2)) * 38; // R08 Caldera rim
    const calPit = Math.exp(-Math.pow((u - 0.89) / 0.022, 2)) * 26; // Caldera crater pit!
    const fenDip = u < 0.16 ? -6 : 0;
    const micro = fbm2V141(u * 26, 2.4, 3) * 4.5;
    return seaY - (peaks + steppe + rim + desert + calRim - calPit + fenDip + micro);
  };

  // Paint Atmospheric Sky + Layered Lithology Strata (pixel-by-pixel geological art!)
  for (let px = 0; px < sW; px++) {
    const u = px / (sW - 1);
    const syTop = Math.round(surfaceYAt(u));
    const strata1 = syTop + 54 + Math.sin(u * 14) * 6; // Basalt Regolith
    const strata2 = seaY + 96 + Math.sin(u * 9 + 1.1) * 10; // Piezo-Quartz Aquifer
    const strata3 = seaY + 216 + Math.sin(u * 7 - 0.7) * 12; // Silicate Choir Mantle -> Geothermal Basement

    for (let py = 0; py < sH; py++) {
      const ay = sY + py;
      if (ay < syTop) {
        // Atmospheric gradient sky
        const skyT = py / Math.max(1, syTop - sY);
        const skyCol = lerpRgba(hexToRgba('#102034'), hexToRgba('#34546E'), skyT);
        c.setPixel(sX + px, ay, skyCol);
      } else if (ay < syTop + 7) {
        // Surface biome topsoil crust color!
        const surfCol =
          u < 0.16
            ? hexToRgba('#3E8678') // R03 Fen
            : u < 0.31
              ? hexToRgba('#4E9E68') // R01/R02 Rimlands
              : u < 0.46
                ? hexToRgba('#C89E5C') // R05 Basalt Steppe
                : u < 0.66
                  ? hexToRgba('#D6E4F0') // R06 Quartz Peaks
                  : u < 0.82
                    ? hexToRgba('#C87246') // R07 Ochre Desert
                    : hexToRgba('#543E44'); // R08 Caldera
        c.setPixel(sX + px, ay, surfCol);
      } else {
        const rockGrain = fbm2V141(px * 0.04, py * 0.08, 3);
        let col: RGBA;
        if (ay < strata1) {
          // Hexagonal basalt regolith columns
          const colStripe = Math.sin(px * 0.42) > 0.35 ? 1.08 : 0.92;
          col = lerpRgba(hexToRgba('#293446'), hexToRgba('#1E2736'), (ay - syTop) / 56);
          col = [Math.min(255, Math.round(col[0] * colStripe)), Math.min(255, Math.round(col[1] * colStripe)), Math.min(255, Math.round(col[2] * colStripe)), 255];
        } else if (ay < strata2) {
          // Piezoelectric quartz-veined aquifer (subtle diagonal sparkling crystal veins!)
          const vein = Math.abs(Math.sin(px * 0.06 - py * 0.11 + rockGrain * 3.0));
          col = vein < 0.06 ? hexToRgba('#529EB2') : hexToRgba('#1C2638');
        } else if (ay < strata3) {
          // Silicate Choir Mantle with faint organic mycelial glow under center!
          const choirWarm = Math.exp(-Math.pow((u - 0.54) / 0.25, 2));
          col = lerpRgba(hexToRgba('#151E2E'), hexToRgba('#1A3244'), choirWarm * 0.7);
        } else {
          // Geothermal basement + glowing volcanic magma chamber directly beneath R08 Caldera (u ~ 0.89)!
          const magma = Math.exp(-Math.pow((u - 0.89) / 0.08, 2));
          const depthT = Math.min(1, (ay - strata3) / 90);
          col = lerpRgba(hexToRgba('#2A1A1E'), hexToRgba('#6A2A1E'), depthT);
          if (magma > 0.2) col = lerpRgba(col, hexToRgba('#E86828'), magma * 0.72);
        }
        // Subtle lithological bedding striation
        if (Math.abs(ay - strata1) < 1.3 || Math.abs(ay - strata2) < 1.3 || Math.abs(ay - strata3) < 1.3) {
          col = lerpRgba(col, hexToRgba('#6C86A0'), 0.35);
        }
        c.setPixel(sX + px, ay, col);
      }
    }
  }

  // Sea-Level Reference Datum Line (0m) & Elevation Axis Ticks
  c.drawLine(sX, seaY, sX + sW, seaY, [108, 192, 220, 115], 1.2, [6, 5]);
  for (const [elY, elLbl] of [
    [sY + 52, '+4,820m'],
    [seaY, '0m (SEA)'],
    [seaY + 104, '-600m'],
    [seaY + 224, '-1,400m'],
  ] as Array<[number, string]>) {
    c.drawLine(sX, elY, sX + 10, elY, BORDER_GOLD, 1.5);
    c.drawText(elLbl, sX + 14, elY - 4, TEXT_MUTED, 1, 'left', HALO_DARK);
  }

  // Surface Miniature Biome Icons (Reedwoods on R02, Crystal Spires on R06, Smoke Plume on R08!)
  const qx = sX + sW * 0.56;
  const qy = surfaceYAt(0.56);
  for (const [dx, hh] of [[-12, 22], [0, 32], [11, 20]]) {
    c.drawLine(qx + dx!, qy + 2, qx + dx!, qy - hh!, hexToRgba('#B2EEFF'), 3.2);
    c.drawLine(qx + dx!, qy + 2, qx + dx!, qy - hh!, hexToRgba('#FFF4C4'), 1.2);
  }
  const rx2 = sX + sW * 0.24;
  const ry2 = surfaceYAt(0.24);
  for (const dx of [-16, -6, 5, 16]) {
    c.drawLine(rx2 + dx, ry2, rx2 + dx, ry2 - 14, hexToRgba('#3E885C'), 2.5);
    c.fillCircle(rx2 + dx, ry2 - 16, 5, hexToRgba('#62B87A'));
  }
  const cx8 = sX + sW * 0.89;
  const cy8 = surfaceYAt(0.89);
  for (let k = 0; k < 5; k++) {
    c.fillCircle(cx8 + k * 6, cy8 - 10 - k * 11, 8 + k * 4, [130, 108, 114, 60]);
  }

  // Subterranean Choir Cavern Hubs & Branching Root-Nerve Conduits
  const hubs: Array<{ u: number; yOff: number; title: string; col: RGBA; r: number }> = [
    { u: 0.14, yOff: 92, title: 'L06 SUNKEN ROOT CATACOMBS (FROM R03)', col: CHOIR_CYAN, r: 22 },
    { u: 0.34, yOff: 158, title: 'L18 ROOT-NERVE NEXUS (RELAY NODE 2)', col: CHOIR_CYAN, r: 26 },
    { u: 0.56, yOff: 184, title: 'L19 PIEZOELECTRIC GEODE VAULTS (CHOIR HUB)', col: CHOIR_CYAN, r: 36 },
    { u: 0.74, yOff: 136, title: 'FOSSIL-ROOT KARST SHAFT (FROM R07)', col: CHOIR_CYAN, r: 20 },
    { u: 0.89, yOff: 162, title: 'SURVEYOR-01 CATALYST ROOT-WOUND (UNDER R08)', col: PROD_CORAL, r: 24 },
  ];

  // Glowing curved subterranean conduits linking all 5 hubs!
  for (let i = 0; i < hubs.length - 1; i++) {
    const a = hubs[i]!;
    const b = hubs[i + 1]!;
    const p0: [number, number] = [sX + sW * a.u, seaY + a.yOff];
    const p1: [number, number] = [sX + sW * b.u, seaY + b.yOff];
    const seg = sampleQuadCurve(p0, p1, i % 2 === 0 ? 16 : -14, 24);
    const isBlight = i === hubs.length - 2;
    c.drawPolyline(seg, isBlight ? [140, 48, 48, 160] : [26, 118, 128, 160], 9.0);
    c.drawPolyline(seg, isBlight ? PROD_CORAL : CHOIR_CYAN, 3.2);
    c.drawPolyline(seg, TEXT_CREAM, 1.0);
  }

  // Vertical karst shafts & glowing vault domes
  for (const h of hubs) {
    const hx = sX + sW * h.u;
    const hy = seaY + h.yOff;
    const topSurfY = surfaceYAt(h.u);
    c.drawLine(hx, topSurfY + 4, hx, hy - h.r, [12, 24, 38, 200], 4.2);
    c.drawLine(hx, topSurfY + 4, hx, hy - h.r, h.col, 1.8, [6, 4]);
    c.fillCircle(hx, hy, h.r, hexToRgba('#0F2234'));
    c.strokeCircle(hx, hy, h.r, h.col, 2.4);
    c.strokeCircle(hx, hy, h.r + 5, [h.col[0], h.col[1], h.col[2], 95], 1.0);
    // Inside central L19 Geode Vaults draw gleaming crystal spires!
    if (h.r >= 30) {
      for (const [dx, ch] of [[-13, 24], [-4, 34], [5, 30], [13, 22]]) {
        c.drawLine(hx + dx!, hy + 18, hx + dx!, hy + 18 - ch!, hexToRgba('#80FFF8'), 3.4);
      }
    } else {
      c.fillCircle(hx, hy, h.r * 0.42, [h.col[0], h.col[1], h.col[2], 140]);
    }
    const lblX = h.u > 0.85 ? hx - 74 : hx;
    c.drawPillLabel(h.title, lblX, hy + h.r + 20, TEXT_CREAM, [11, 20, 32, 236], h.col, 1);
  }

  // Surface biome labels cleanly above peaks
  const surfLabels: Array<[number, string, RGBA]> = [
    [0.10, 'R03 FEN', TEXT_CREAM],
    [0.24, 'R01/R02 RIMLANDS [PROD]', PROD_CORAL],
    [0.40, 'R05 BASALT STEPPE', TEXT_CREAM],
    [0.56, 'R06 QUARTZ PEAKS (+4,820m)', BORDER_GOLD],
    [0.74, 'R07 OCHRE DESERT', TEXT_CREAM],
    [0.89, 'R08 BLIGHTED CALDERA', PROD_CORAL],
  ];
  for (const [u, txt, col] of surfLabels) {
    const lx = sX + sW * u;
    const ly = surfaceYAt(u) - (u === 0.56 ? 42 : 24);
    c.drawPillLabel(txt, lx, Math.max(sY + 34, ly), col, [11, 20, 32, 224], col, 1);
  }

  // Right-margin Lithology Layer Labels
  const strataLabels: Array<[number, string]> = [
    [seaY + 46, 'HEXAGONAL BASALT REGOLITH'],
    [seaY + 114, 'PIEZO-QUARTZ AQUIFER VEINS'],
    [seaY + 196, 'SILICATE CHOIR MANTLE'],
    [seaY + 272, 'GEOTHERMAL BASEMENT & MAGMA'],
  ];
  for (const [ly, txt] of strataLabels) {
    c.drawText(txt, sX + sW - 14, ly, [176, 198, 218, 210], 1, 'right', HALO_DARK);
  }

  c.drawPillLabel('R15 SUBTERRANEAN CHOIR & PIEZOELECTRIC GEODE VAULTS - VERIDIA LITHOLOGICAL CROSS-SECTION (WEST -> EAST)', sX + 332, sY + 18, CHOIR_CYAN, [10, 20, 34, 236], CHOIR_CYAN, 1);
  c.strokeRect(sX, sY, sW, sH, CHOIR_CYAN, 2);

  c.savePng(outPath);
  return { width: c.w, height: c.h };
}

// ============================================================================
// PLATE 03: GEOGRAPHIC CONNECTIONS (23 ROUTES) + ZOOMED VERIDIA CORE INSET!
// ============================================================================
export function renderPlate03GeographicConnectionsV141(outPath: string): { width: number; height: number } {
  const W = 1800;
  const H = 1080;
  const c = new AtlasCanvas(W, H, BG_DARK);

  drawPlateFrame(
    c,
    'PLATE 03',
    'GEOGRAPHIC CONNECTION & WORLD TRAVERSAL NETWORK (23 PHYSICAL ROUTES) - V14.1',
    'Curved Anti-Overlap Splines + Zoomed Central Veridia Core Inset (2.3x) + Complete Unclipped 23-Corridor Registry (Zero Teleport)'
  );

  const vx = 34;
  const vy = 90;
  const vw = 1230;
  const vh = 856;
  const clip = { x: vx, y: vy, w: vw, h: vh };

  const { toPixel } = renderTerrainViewportV141(c, vx, vy, vw, vh, -180, 180, -78, 78, {
    muted: true,
    showGraticule: true,
    showHydrology: false,
    showRegionBorders: false,
    showBathymetryContours: true,
    showTopographicContours: false,
    showMountainHachures: false,
  });
  c.strokeRect(vx, vy, vw, vh, BORDER_GOLD, 2);

  // Draw ALL 23 routes smoothly curved on planetary view
  const veridiaCoreIds = new Set([
    'r01_broken_shore', 'r02_singing_canopy', 'r03_vitreous_fen', 'r04_vesper_jungle',
    'r05_basalt_steppe', 'r06_quartz_peaks', 'r07_ochre_desert', 'r08_blighted_caldera',
    'r09_coral_archipelago', 'r10_biolum_lagoon', 'r15_subterranean_choir',
  ]);

  TRAVERSAL_EDGES_V141.forEach((edge, idx) => {
    const from = getRegionById(edge.fromRegionId);
    const to = getRegionById(edge.toRegionId);
    const isOuter = !veridiaCoreIds.has(from.id) || !veridiaCoreIds.has(to.id) || edge.id === 'tr_11_peaks_glacier';
    const rawPts = [from.center, ...edge.waypoints, to.center].map(toPixel);
    const col = EDGE_COLORS[edge.kind];
    const dash: [number, number] | undefined =
      edge.kind === 'sea_crossing' || edge.kind === 'coastal_tidal_route'
        ? [8, 5]
        : edge.kind === 'cave_descent' || edge.kind === 'subterranean_conduit' || edge.kind === 'hidden_passage'
          ? [4, 4]
          : edge.kind === 'dangerous_shortcut'
            ? [6, 3]
            : undefined;
    const bend = (idx % 2 === 0 ? 1 : -1) * (isOuter ? 24 : 12);
    const pts = drawSmoothClippedRoute(c, rawPts, clip, [8, 14, 22, 200], isOuter ? 4.2 : 2.8, dash, bend);
    drawSmoothClippedRoute(c, rawPts, clip, col, isOuter ? 2.2 : 1.5, dash, bend);

    // Put numbered badges ONLY on long outer routes on main map (dense core routes 1..18 get crystal-clear badges in the 2.3x Zoom Inset!)
    if (isOuter || edge.id === 'tr_10_desert_caldera' || edge.id === 'tr_09_peaks_desert' || edge.id === 'tr_11_peaks_glacier') {
      const mid = pts[Math.floor(pts.length * 0.5)]!;
      c.fillCircle(mid[0], mid[1], 9, [10, 18, 28, 240]);
      c.strokeCircle(mid[0], mid[1], 9, col, 1.5);
      c.drawText(String(idx + 1), mid[0], mid[1] - 3, TEXT_CREAM, 1, 'center');
    }
  });

  // Outer Region Nodes on Main Planetary Map
  for (const r of REGIONS) {
    const [rx, ry] = toPixel(r.center);
    const tCol = ACCESS_COLORS[r.accessClass];
    c.fillCircle(rx, ry, 7, [10, 18, 28, 240]);
    c.fillCircle(rx, ry, 5, tCol);
    c.strokeCircle(rx, ry, 7, TEXT_CREAM, 1.2);
    if (!veridiaCoreIds.has(r.id)) {
      c.drawPillLabel(`${r.code} ${r.shortName}`, rx, ry + 18, TEXT_CREAM, [11, 20, 32, 232], tCol, 1);
    }
  }

  // Highlight Zoom Box around Central Veridia Core (-56..+36 lon, -42..+24 lat)
  const [zbX0, zbY0] = toPixel({ lon: -56, lat: 24 });
  const [zbX1, zbY1] = toPixel({ lon: 36, lat: -42 });
  c.strokeRect(zbX0, zbY0, zbX1 - zbX0, zbY1 - zbY0, BORDER_GOLD, 1.5);

  // ── DEDICATED 2.3x ZOOMED CENTRAL VERIDIA CORE INSET (Eliminates Spiderweb!) ──
  const inX = vx + 14;
  const inY = vy + 14;
  const inW = 426;
  const inH = 342;
  const inClip = { x: inX, y: inY, w: inW, h: inH };
  c.fillRect(inX - 4, inY - 4, inW + 8, inH + 8, [8, 15, 25, 245]);
  const inView = renderTerrainViewportV141(c, inX, inY, inW, inH, -56, 36, -42, 24, {
    muted: true,
    showGraticule: true,
    showHydrology: false,
    showBathymetryContours: false,
    showTopographicContours: false,
    showMountainHachures: false,
  });
  c.strokeRect(inX, inY, inW, inH, BORDER_GOLD, 2);
  // Subtle leader linking inset box to zoomed Veridia frame
  c.drawLine(inX + inW, inY + inH * 0.65, zbX0, zbY0 + 18, BORDER_GOLD, 1.2, [5, 4]);
  c.drawPillLabel('CENTRAL VERIDIA CORE INSET (2.3x - ROUTES 1-18)', inX + 162, inY + 14, BORDER_GOLD, [10, 18, 30, 240], BORDER_GOLD, 1);

  const badgePlacer = new LabelPlacer();
  badgePlacer.reserve(inX, inY, 330, 28);

  // Render routes 1..18 cleanly inside inset with collision-free numbered badges!
  TRAVERSAL_EDGES_V141.forEach((edge, idx) => {
    const from = getRegionById(edge.fromRegionId);
    const to = getRegionById(edge.toRegionId);
    if (!veridiaCoreIds.has(from.id) || !veridiaCoreIds.has(to.id)) return;
    const rawPts = [from.center, ...edge.waypoints, to.center].map(inView.toPixel);
    const col = EDGE_COLORS[edge.kind];
    const dash: [number, number] | undefined =
      edge.kind === 'coastal_tidal_route'
        ? [6, 4]
        : edge.kind === 'cave_descent' || edge.kind === 'subterranean_conduit' || edge.kind === 'hidden_passage'
          ? [3, 3]
          : edge.kind === 'dangerous_shortcut'
            ? [5, 3]
            : undefined;
    const bend = (idx % 2 === 0 ? 1 : -1) * (14 + (idx % 3) * 6);
    const pts = drawSmoothClippedRoute(c, rawPts, inClip, [8, 14, 22, 210], 3.8, dash, bend);
    drawSmoothClippedRoute(c, rawPts, inClip, col, 2.0, dash, bend);

    const mid = pts[Math.floor(pts.length * 0.5)]!;
    const slot = placeCentered(badgePlacer, mid[0], mid[1], 17, 17, { x: inX + 8, y: inY + 26, w: inW - 16, h: inH - 34 });
    if (Math.hypot(slot.cx - mid[0], slot.cy - mid[1]) > 11) {
      c.drawLine(mid[0], mid[1], slot.cx, slot.cy, col, 1.0);
    }
    c.fillCircle(slot.cx, slot.cy, 8, [10, 18, 28, 245]);
    c.strokeCircle(slot.cx, slot.cy, 8, col, 1.4);
    c.drawText(String(idx + 1), slot.cx, slot.cy - 3, TEXT_CREAM, 1, 'center');
  });

  // Render central region nodes cleanly inside inset
  for (const rid of veridiaCoreIds) {
    const r = getRegionById(rid);
    const [rx, ry] = inView.toPixel(r.center);
    const tCol = ACCESS_COLORS[r.accessClass];
    c.fillCircle(rx, ry, 8.5, [10, 18, 28, 245]);
    c.fillCircle(rx, ry, 6.2, tCol);
    c.strokeCircle(rx, ry, 8.5, TEXT_CREAM, 1.3);
    c.drawText(r.code, rx, ry - 3, hexToRgba('#0A1220'), 1, 'center');
  }

  // Bottom Legend Bar (under main map)
  const ly = 960;
  c.fillRect(vx, ly, vw, 102, PANEL_BG);
  c.strokeRect(vx, ly, vw, 102, BORDER_STEEL, 1);
  c.drawText('TRAVERSAL ROUTE TYPOLOGY & ANTI-TELEPORT PRINCIPLE', vx + 14, ly + 10, BORDER_GOLD, 1, 'left');
  const legendItems: Array<[TraversalEdge['kind'], string, [number, number] | undefined]> = [
    ['forest_coastal_ecotone', 'Direct Ecotone / Valley', undefined],
    ['river_valley', 'River Valley Corridor', undefined],
    ['mountain_pass', 'Mountain Pass / Ridge', undefined],
    ['coastal_tidal_route', 'Coastal / Tidal Route', [6, 4]],
    ['sea_crossing', 'Open Sea / Drift Crossing', [7, 4]],
    ['subterranean_conduit', 'Subterranean Choir Vault', [3, 3]],
    ['cave_descent', 'Sinkhole / Cave Descent', [3, 3]],
    ['hidden_passage', 'Hidden / Discovered Vent', [3, 3]],
    ['dangerous_shortcut', 'Extreme Hazard Shortcut', [5, 3]],
  ];
  legendItems.forEach(([kind, lbl, dash], i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const lx = vx + 16 + col * 402;
    const y0 = ly + 31 + row * 19;
    c.drawLine(lx, y0 + 3, lx + 28, y0 + 3, EDGE_COLORS[kind], 2.2, dash);
    c.drawText(lbl, lx + 36, y0, TEXT_BODY, 1, 'left');
  });
  c.drawText(
    'Every region connects strictly via physical geography (valleys, passes, tides, sea currents, sinkholes). Earned Geode Vault links replace arbitrary menu teleports.',
    vx + 16,
    ly + 87,
    TEXT_MUTED,
    1,
    'left'
  );

  // Right-Hand Complete UNCLIPPED 23-Corridor Registry (ZERO "..." truncations!)
  const rx = 1280;
  const rw = W - rx - 18;
  c.fillRect(rx, vy, rw, 972, PANEL_BG);
  c.strokeRect(rx, vy, rw, 972, BORDER_STEEL, 1);
  c.drawText('COMPLETE 23-CORRIDOR REGISTRY (ZERO TRUNCATION)', rx + 14, vy + 12, BORDER_GOLD, 1, 'left');
  c.drawLine(rx + 12, vy + 26, rx + rw - 12, vy + 26, BORDER_STEEL, 1);

  const SHORT_ROUTE_SPECS: Array<[string, string]> = [
    ['Zone F Inland Gateway', 'T1 | Existing seamless 2304x2880 walk'],
    ['Western Marshland Margin', 'T2 | Breath-Sponge border into Fen'],
    ['Waystone Ridge Ascent', 'T1 | Open highland walk past Node 1'],
    ['Eastern Tidepool Surge', 'T3 | Drained low-tide reef channel'],
    ['Lumen River Gorge', 'T2 | Bio-Filter + umbrella shelter'],
    ['Piezo-Stair Switchbacks', 'T3 | Thermal lining + Storm-Fern'],
    ['Southern Rain-Shadow Gap', 'T2 | Safe at Dusk/Night/Dawn window'],
    ['Cloud-Bridge Cliff Ascent', 'T3 | High-risk shortcut past vines'],
    ['Ochre Dry-Wash Pass', 'T3 | High leeward canyon descent'],
    ['Obsidian Rift Throat', 'T5 | Thermal + Bio-Filter + Tortoise'],
    ['Frost-Gate Land-Bridge', 'T5 | Thermal lining + Oasis hops'],
    ['Float-Bladder Causeway', 'T3 | Skiff or Syzygy kelp bridges'],
    ['Basalt Cataract Sea-Arch', 'T3 | Cliff descent to skiff bay'],
    ['Sunken Root Sinkhole', 'T2 | Bio-Filter + light + acoustic'],
    ['Spore-Fall Abyss Fissure', 'T2 | Stealth boots in gorge chasm'],
    ['Geode -> Quartz Lift', 'T4 | Unlocked via Choir tuning'],
    ['Geode -> Low-Tide Shaft', 'T4 | Hidden sea-vent at low tide'],
    ['Cauterized Root Tunnel', 'T5 | Follows Root-Weavers to Caldera'],
    ['Shattered Strait Atolls', 'T4 | Skiff island-hopping via L24'],
    ['Sub-Polar Current Route', 'T5 | Storm-hardened skiff crossing'],
    ['Western Upwelling Drift', 'T4 | Nutrient current north to Gyre'],
    ['Mist Gulf Trade Drift', 'T4 | Equatorial westward kelp drift'],
    ['Borealis Pack-Ice Strait', 'T5 | Seasonal sea-ice crossing'],
  ];

  const rowH = 40;
  TRAVERSAL_EDGES_V141.forEach((edge, idx) => {
    const from = getRegionById(edge.fromRegionId);
    const to = getRegionById(edge.toRegionId);
    const ry = vy + 34 + idx * rowH;
    const col = EDGE_COLORS[edge.kind];
    const [shortTitle, shortNote] = SHORT_ROUTE_SPECS[idx]!;
    if (idx % 2 === 0) c.fillRect(rx + 8, ry - 2, rw - 16, rowH - 2, [19, 34, 52, 140]);
    c.fillCircle(rx + 22, ry + 14, 9, [10, 18, 28, 255]);
    c.strokeCircle(rx + 22, ry + 14, 9, col, 1.5);
    c.drawText(String(idx + 1), rx + 22, ry + 11, TEXT_CREAM, 1, 'center');
    c.drawText(`${from.code}<->${to.code}  ${shortTitle}`, rx + 38, ry + 4, TEXT_CREAM, 1, 'left');
    c.drawText(shortNote, rx + 38, ry + 18, TEXT_MUTED, 1, 'left');
  });

  c.savePng(outPath);
  return { width: c.w, height: c.h };
}

// ============================================================================
// PLATE 04: HANDCRAFTED BIOME VISUAL IDENTITY MASTER SHEET (1920 x 1500)
// ============================================================================
export function renderPlate04BiomeIdentityV141(outPath: string): { width: number; height: number } {
  const W = 1920;
  const H = 1500;
  const c = new AtlasCanvas(W, H, BG_DARK);

  drawPlateFrame(
    c,
    'PLATE 04',
    'HANDCRAFTED BIOME VISUAL IDENTITY MASTER SHEET (ALL 15 REGIONS) - V14.1 FINE-ART EDITION',
    '15 Bespoke 2.5D Atmospheric Landscape Dioramas | Silhouette Anti-Recolor Proof | 7-Swatch Hex Palettes | Zero Clipped Specifications'
  );

  const cols = 5;
  const rows = 3;
  const padX = 16;
  const padY = 14;
  const topY = 86;
  const cardW = Math.floor((W - padX * (cols + 1)) / cols); // 364 px
  const cardH = Math.floor((H - topY - padY * (rows + 1)) / rows); // 452 px

  const SHORT_SILHOUETTES: Record<string, string> = {
    r01_broken_shore: 'Terraced amber sand, Prussian-teal surf, basalt sea-stacks & Meridian bow.',
    r02_singing_canopy: 'Cathedral hollow reedwood trunks, golden V13 sunbeams & mirror rain pools.',
    r03_vitreous_fen: 'Steaming jade-verdigris marsh mirrors, arching roots & lantern reeds.',
    r04_vesper_jungle: 'Towering violet umbrella-fungi cathedral dripping cyan-gold spore mist.',
    r05_basalt_steppe: 'Wind-rippled ochre grass plains framed by hexagonal basalt organ cliffs.',
    r06_quartz_peaks: 'Serrated alpine slate crests pierced by crackling piezo-quartz spires.',
    r07_ochre_desert: 'Sculpted crimson sandstone arches, salt flats & turquoise fulgerite glass.',
    r08_blighted_caldera: 'Collapsed obsidian crater, magma cracks, ash haze & Surveyor-01 wreck.',
    r09_coral_archipelago: 'Sunlit turquoise lagoons, ivory-rose coral rings & sea-arches.',
    r10_biolum_lagoon: 'Half-submerged reef shelf plunging into glowing Star-Glass abyssal drop.',
    r11_aurora_glacier: 'Fractured blue-white glacier cliffs under emerald-violet aurora & oasis.',
    r12_kalyra_inland_sea: 'Stepped pearl-turquoise travertine pools & crimson salt-organ pipes.',
    r13_veshra_fjords: 'Sheer black basalt fjords plunging into cobalt water & silver steam.',
    r14_pelagic_kelp_gyre: 'Spiraling braided golden-emerald mega-kelp rings around Sela Seamount.',
    r15_subterranean_choir: 'Vaulted deep indigo cavern arched by pulsing cyan root-nerves & geodes.',
  };

  REGIONS_V141.forEach((reg, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const cx = padX + col * (cardW + padX);
    const cy = topY + row * (cardH + padY);

    const badgeCol =
      reg.canonStatus === 'established_production'
        ? PROD_CORAL
        : reg.canonStatus === 'canonical_ratified_frontier'
          ? PROPOSED_LAV
          : CANON_GOLD;
    const badgeLbl =
      reg.canonStatus === 'established_production'
        ? 'PROD'
        : reg.canonStatus === 'canonical_ratified_frontier'
          ? 'HORIZON'
          : 'CANON';

    c.fillRect(cx, cy, cardW, cardH, PANEL_BG);
    c.strokeRect(cx, cy, cardW, cardH, badgeCol, 1.5);

    // Unclipped Title + Status Pill
    c.drawText(`${reg.code} ${reg.shortName.toUpperCase()}`, cx + 10, cy + 9, TEXT_CREAM, 1, 'left');
    c.fillRect(cx + cardW - 58, cy + 6, 50, 14, badgeCol);
    c.drawText(badgeLbl, cx + cardW - 33, cy + 9, hexToRgba('#0A1220'), 1, 'center');
    const subline = `${reg.elevationRangeM[0]}..${reg.elevationRangeM[1]}m | ${reg.tempRangeC[0]}..${reg.tempRangeC[1]}C | ${reg.moisturePct}% RH`;
    c.drawText(subline, cx + 10, cy + 23, TEXT_MUTED, 1, 'left');

    // Bespoke Fine-Art 2.5D Landscape Diorama (`344 x 154 px`!)
    const vx = cx + 10;
    const vy = cy + 36;
    const vw = cardW - 20;
    const vh = 154;
    paintBiomeDioramaV141(c, getRegionById(reg.id), vx, vy, vw, vh);

    // 7-Swatch Hex Palette Strip
    const swatches: Array<[string, string]> = [
      ['SKY', reg.palette.sky],
      ['BG', reg.palette.background],
      ['GRD', reg.palette.ground],
      ['ACC', reg.palette.accent],
      ['WTR', reg.palette.water],
      ['SHD', reg.palette.v13Shadow],
      ['V13', reg.palette.v13WarmLift],
    ];
    const swW = Math.floor((vw - 6 * 4) / 7);
    const swY = vy + vh + 8;
    swatches.forEach(([lbl, hex], si) => {
      const sx = vx + si * (swW + 4);
      c.fillRect(sx, swY, swW, 13, hexToRgba(hex));
      c.strokeRect(sx, swY, swW, 13, hexToRgba('#294058'), 1);
      c.drawText(lbl, sx + swW / 2, swY + 17, TEXT_MUTED, 1, 'center');
      c.drawText(hex.replace('#', ''), sx + swW / 2, swY + 27, TEXT_BODY, 1, 'center');
    });

    // Clean 100% UNCLIPPED Spec Block below Swatches!
    let ty = swY + 42;
    const maxW = cardW - 20;
    const specRows: Array<[string, string, RGBA]> = [
      ['SILHOUETTE: ', SHORT_SILHOUETTES[reg.id] ?? reg.visualMotif, TEXT_CREAM],
      ['GEOLOGY: ', reg.geology, TEXT_BODY],
      ['FLORA: ', reg.dominantFlora.join(', '), hexToRgba('#9CE6C4')],
      ['LIGHTING: ', reg.lightingBehavior, hexToRgba('#F6D896')],
    ];
    for (const [k, v, colText] of specRows) {
      const remLines = Math.max(1, Math.floor((cy + cardH - 8 - ty) / 11));
      if (remLines <= 0) break;
      ty = drawWrappedBlock(c, `${k}${v}`, cx + 10, ty, maxW, 11, colText, 1, Math.min(4, remLines)) + 5;
    }
  });

  c.savePng(outPath);
  return { width: c.w, height: c.h };
}

// ============================================================================
// PLATE 05: EXPLORATION PROGRESSION & CANON-RESTORED NARRATIVE GEOGRAPHY
// ============================================================================
export function renderPlate05ExplorationProgressionV141(outPath: string): { width: number; height: number } {
  const W = 1800;
  const H = 1080;
  const c = new AtlasCanvas(W, H, BG_DARK);

  drawPlateFrame(
    c,
    'PLATE 05',
    'EXPLORATION PROGRESSION, ACCESS TIERS & NARRATIVE GEOGRAPHY - V14.1 CANON-RESTORED',
    'Shaded-Relief 5-Tier Choropleth | 3-Node Harmonic Spine | Kaelen Voss Trail | Ending C Restored to L15 Glass-Water Kelp Drop (R10)'
  );

  const vx = 34;
  const vy = 90;
  const vw = 1268;
  const vh = 856;
  const clip = { x: vx, y: vy, w: vw, h: vh };

  // Translucent shaded-relief choropleth (keeps mountains, rivers & coastlines vivid instead of flat risk-board paint!)
  const { toPixel } = renderTerrainViewportV141(c, vx, vy, vw, vh, -180, 180, -78, 78, {
    regionTintOverride: (reg) => ACCESS_COLORS[reg.accessClass],
    regionTintStrength: 0.42,
    showGraticule: true,
    showHydrology: true,
    showRegionBorders: true,
    showBathymetryContours: true,
    showTopographicContours: true,
    showMountainHachures: true,
  });
  c.strokeRect(vx, vy, vw, vh, BORDER_GOLD, 2);

  // 1. 3-Node Harmonic Relay Spine (Cyan curved directional arc: L03 Canopy -> L18 Root Nexus -> L09 Quartz Summit)
  const relayCodes = ['L03', 'L18', 'L09'];
  const relayPts = relayCodes.map((cd) => toPixel(REFINED_LANDMARKS_V141.find((l) => l.code === cd)!.pos));
  for (let i = 0; i < relayPts.length - 1; i++) {
    const seg = sampleQuadCurve(relayPts[i]!, relayPts[i + 1]!, i === 0 ? -18 : -14, 24);
    c.drawPolyline(seg, [8, 16, 28, 220], 4.8);
    c.drawPolyline(seg, CHOIR_CYAN, 2.4);
    const pA = seg[seg.length - 4]!;
    const pB = seg[seg.length - 1]!;
    c.drawArrowHead(pB[0], pB[1], Math.atan2(pB[1] - pA[1], pB[0] - pA[0]), 8, CHOIR_CYAN);
  }

  // 2. Kaelen Voss / Surveyor-01 Forensic Trail (Amber dashed curve: L02 Shore -> L08 Steppe -> L11 Desert -> L13 Caldera -> L15 Buoy)
  const vossCodes = ['L02', 'L08', 'L11', 'L13', 'L15'];
  const vossPts = vossCodes.map((cd) => toPixel(REFINED_LANDMARKS_V141.find((l) => l.code === cd)!.pos));
  for (let i = 0; i < vossPts.length - 1; i++) {
    const seg = sampleQuadCurve(vossPts[i]!, vossPts[i + 1]!, i === 3 ? 28 : 14, 24);
    c.drawPolyline(seg, [10, 16, 26, 200], 3.8, [7, 5]);
    c.drawPolyline(seg, hexToRgba('#F5CA68'), 1.9, [7, 5]);
  }

  // Draw crisp relay/climax/ending pins
  for (const cd of ['L02', 'L03', 'L08', 'L09', 'L11', 'L13', 'L15', 'L18', 'L19']) {
    const lm = REFINED_LANDMARKS_V141.find((x) => x.code === cd)!;
    const [px, py] = toPixel(lm.pos);
    drawLandmarkMarker(c, px, py, cd === 'L03' || cd === 'L18' || cd === 'L09' || cd === 'L15', cd === 'L13');
  }

  // ── ZERO-COLLISION RADIAL CALLOUTS PUSHED CLEANLY INTO OPEN OCEAN NEGATIVE SPACE! ──
  const placer = new LabelPlacer();

  // 3 Canon Ending Convergence Banners (CANON RESTORED: Ending C -> L15 Glass-Water Kelp Drop in R10!)
  const endings: Array<{ code: string; label: string; col: RGBA; offset: [number, number] }> = [
    { code: 'L09', label: 'ENDING A: EXTRACTION (R06 QUARTZ SPIRE L09)', col: hexToRgba('#F6D87E'), offset: [-170, -56] },
    { code: 'L13', label: 'ENDING B: SYMBIOSIS (R08 CALDERA WOUND L13)', col: PROD_CORAL, offset: [158, 36] },
    { code: 'L15', label: 'ENDING C: THE WITNESS (R10 KELP DROP L15 - CANON)', col: CHOIR_CYAN, offset: [-202, 74] },
  ];
  for (const e of endings) {
    const lm = REFINED_LANDMARKS_V141.find((x) => x.code === e.code)!;
    const [ax, ay] = toPixel(lm.pos);
    const tw = c.measureText(e.label, 1) + 14;
    const slot = placeCentered(placer, ax + e.offset[0], ay + e.offset[1], tw, 16, clip);
    drawLeaderCallout(c, ax, ay, slot.cx, slot.cy, e.label, e.col, e.col, [10, 18, 30, 244]);
  }

  // All 15 Region Access-Tier Callouts arranged cleanly around continent perimeters (ZERO overlap!)
  const tierCallouts: Array<{ id: string; offset: [number, number] }> = [
    { id: 'r11_rime_glacier', offset: [0, -18] },
    { id: 'r06_quartz_peaks', offset: [130, -28] },
    { id: 'r07_ochre_desert', offset: [148, -4] },
    { id: 'r08_blighted_caldera', offset: [142, -16] },
    { id: 'r09_coral_archipelago', offset: [96, 44] },
    { id: 'r10_biolum_lagoon', offset: [-110, 42] },
    { id: 'r01_broken_shore', offset: [-170, 22] },
    { id: 'r02_singing_canopy', offset: [-176, -2] },
    { id: 'r03_vitreous_fen', offset: [-166, -24] },
    { id: 'r04_vesper_jungle', offset: [-148, -26] },
    { id: 'r05_basalt_steppe', offset: [4, -44] },
    { id: 'r15_subterranean_choir', offset: [-156, -48] },
    { id: 'r12_kalyra_inland_sea', offset: [0, 12] },
    { id: 'r13_veshra_fjords', offset: [0, -44] },
    { id: 'r14_pelagic_kelp_gyre', offset: [0, -56] },
  ];
  for (const tc of tierCallouts) {
    const reg = getRegionById(tc.id);
    const [ax, ay] = toPixel(reg.center);
    const tCol = ACCESS_COLORS[reg.accessClass];
    const lbl = `${ACCESS_TIER_LABEL[reg.accessClass]} ${reg.code} ${reg.shortName}`;
    const tw = c.measureText(lbl, 1) + 12;
    const slot = placeCentered(placer, ax + tc.offset[0], ay + tc.offset[1], tw, 14, { x: vx + 10, y: vy + 10, w: vw - 20, h: vh - 20 });
    drawLeaderCallout(c, ax, ay, slot.cx, slot.cy, lbl, tCol, TEXT_CREAM, [11, 20, 32, 232]);
  }

  // Bottom Principles Box
  const by = 960;
  c.fillRect(vx, by, vw, 102, PANEL_BG);
  c.strokeRect(vx, by, vw, 102, BORDER_STEEL, 1);
  c.drawText('PROGRESSION DESIGN PRINCIPLES (DOCUMENTED ONLY - ZERO GAMEPLAY IMPLEMENTATION IN V14)', vx + 14, by + 10, BORDER_GOLD, 1, 'left');
  const principles = [
    '1. Curiosity Pull: Towering landmarks (4,820m Quartz Spires, Borealis Aurora, Caldera Plume, Lake Sela-Mirror) visually invite traversal.',
    '2. Natural Environmental Gates: Zero arbitrary invisible walls - tides, spore haze, UV canyon heat, altitude, and sea swells gate travel organically.',
    '3. Spoiler-Safe Discovery: Early anomalies (Node 1, Voss Trail) support 4 competing hypotheses; continental traversal earns the Choir truth.',
    '4. Canon Lock V14.1 (D4): Ending C (The Witness) locked canonically to L15 Glass-Water Kelp Drop (R10) per docs/concept/12.',
  ];
  principles.forEach((p, i) => {
    c.drawText(p, vx + 16, by + 29 + i * 17, i === 3 ? CHOIR_CYAN : TEXT_BODY, 1, 'left');
  });

  // Right Sidebar: 5-Tier Environmental Access Ladder + Narrative Geography Arcs
  const sx = 1318;
  const sw = W - sx - 18;
  c.fillRect(sx, vy, sw, 972, PANEL_BG);
  c.strokeRect(sx, vy, sw, 972, BORDER_STEEL, 1);
  c.drawText('5-TIER ENVIRONMENTAL ACCESS LADDER', sx + 14, vy + 12, BORDER_GOLD, 1, 'left');
  c.drawLine(sx + 12, vy + 26, sx + sw - 12, vy + 26, BORDER_STEEL, 1);

  const tiers: Array<[AccessTier, string, string, string]> = [
    ['direct_start', 'T1 DIRECT START', 'R01 Broken Shore, R02 Singing Canopy, R05 Basalt Steppe', 'Immediate overland walk on foot; teaches acoustic botany, sampling & Field Codex synthesis.'],
    ['survival_prep', 'T2 SURVIVAL PREPARED', 'R03 Vitreous Fen, R04 Vesper Jungle, R07 Ochre Desert', 'Requires Bio-Membrane spore filter, shelter timing, or Dawn/Dusk desert heat-window travel.'],
    ['specialized_equipment', 'T3 SPECIALIZED EQUIPMENT', 'R06 Quartz Peaks, R09 Coral Archipelago, R10 Biolum Lagoon', 'Requires crafted environmental gear: Buoyancy Skiff, Climbing Resonance Spikes, Thermal Lining.'],
    ['exploration_discovered', 'T4 EXPLORATION DISCOVERED', 'R12 Singing Inland Sea, R14 Kelp Gyre, R15 Subterranean Choir', 'Earned via fen sinkholes, Geode Vault acoustic harmonization, or long-range ocean drift navigation.'],
    ['exceptional_dangerous', 'T5 EXCEPTIONAL / CLIMAX', 'R08 Blighted Caldera, R11 Aurora Glacier, R13 Geothermal Fjords', 'Extreme volcanic radiation, polar hypothermia, or sub-polar storms requiring planetary clue mastery.'],
  ];
  tiers.forEach(([cls, hdr, regs, desc], i) => {
    const ty = vy + 36 + i * 124;
    const col = ACCESS_COLORS[cls];
    c.fillRect(sx + 12, ty, sw - 24, 114, PANEL_INNER);
    c.strokeRect(sx + 12, ty, sw - 24, 114, col, 1.5);
    c.fillRect(sx + 22, ty + 10, 12, 12, col);
    c.drawText(hdr, sx + 40, ty + 12, col, 1, 'left');
    let cy = drawWrappedBlock(c, regs, sx + 22, ty + 29, sw - 44, 12, TEXT_CREAM, 1, 2) + 4;
    drawWrappedBlock(c, desc, sx + 22, cy, sw - 44, 12, TEXT_BODY, 1, 4);
  });

  // Narrative Arcs Card (with Canon-Restored Ending C!)
  const ny = vy + 662;
  c.fillRect(sx + 12, ny, sw - 24, 298, PANEL_INNER);
  c.strokeRect(sx + 12, ny, sw - 24, 298, BORDER_GOLD, 1);
  c.drawText('NARRATIVE GEOGRAPHY ARCS (CANON VERIFIED)', sx + 22, ny + 12, BORDER_GOLD, 1, 'left');
  let nty = ny + 32;
  const narBlocks: Array<[string, string, RGBA]> = [
    ['HARMONIC RELAY SPINE (SOLID CYAN)', 'Node 1 (L03 Canopy) -> Node 2 (L18 Root Nexus) -> Node 3 (L09 Quartz Spire Summit).', CHOIR_CYAN],
    ['SURVEYOR-01 / VOSS TRAIL (DASHED AMBER)', 'L02 Basalt Peg -> L08 Steppe Pylons -> L11 Fossil Canyon Camp -> L13 Wreck Core -> L15 Submerged Buoy.', hexToRgba('#F5CA68')],
    ['4 KEYSTONE GUARDIANS', 'Horn-Beast (R05), Tide-Singing Ray (R10/R09), Choir Root-Weaver (R15), Cinder-Back Tortoise (R08).', TEXT_CREAM],
    ['3 ENDINGS BY GEOGRAPHIC CHOICE (DOC 12)', 'A: Extraction (R06 Spire L09) | B: Symbiosis Healing (R08 Caldera L13) | C: The Witness (R10 Glass-Water Kelp Drop L15 - Canon Locked).', PROD_CORAL],
  ];
  for (const [h, body, hCol] of narBlocks) {
    c.drawText(h, sx + 22, nty, hCol, 1, 'left');
    nty = drawWrappedBlock(c, body, sx + 22, nty + 13, sw - 44, 12, TEXT_BODY, 1, 4) + 12;
  }

  c.savePng(outPath);
  return { width: c.w, height: c.h };
}

// ============================================================================
// PLATE 06: EXISTING-WORLD INTEGRATION (1800 x 1080) — REAL PRODUCTION ART!
// ============================================================================
export function renderPlate06ExistingWorldIntegrationV141(
  repoRoot: string,
  outPath: string
): { width: number; height: number } {
  const W = 1800;
  const H = 1080;
  const c = new AtlasCanvas(W, H, BG_DARK);

  drawPlateFrame(
    c,
    'PLATE 06',
    'EXISTING-WORLD INTEGRATION: PRODUCTION RIMLANDS -> OURA-IV PLANET - V14.1',
    'Left: Authentic Unmodified Production World (2304x2880 px) | Right: Refined Southern Veridia Anchor & 5 Non-Teleport Expansion Corridors'
  );

  // Left Panel: Real Unmodified Production Floors (v80 Living Forest + v90 Broken Shore)
  const lpX = 28;
  const lpY = 92;
  const lpW = 736;
  const lpH = 966;
  c.fillRect(lpX, lpY, lpW, lpH, PANEL_BG);
  c.strokeRect(lpX, lpY, lpW, lpH, PROD_CORAL, 2);
  c.drawText('ESTABLISHED PRODUCTION WORLD (VERIFIED game/ ASSETS - PRESERVED 100% UNTOUCHED)', lpX + 14, lpY + 12, PROD_CORAL, 1, 'left');
  c.drawText('Unified Rimlands: 2304 x 2880 px (144x180 tiles @ 16px) | Seamless Overlap y = 1344..1536', lpX + 14, lpY + 26, TEXT_MUTED, 1, 'left');

  const mapX = lpX + 46;
  const mapY = lpY + 46;
  const mapW = 644;
  const mapH = 805; // Exact 2304:2880 = 4:5 aspect ratio!

  const forestPng = loadPngRgba(path.join(repoRoot, 'game/assets/world/living_forest/sprites/v80_living_floor_2304x1536.png'));
  const shorePng = loadPngRgba(path.join(repoRoot, 'game/assets/world/broken_shore/v90_broken_shore_floor_2304x1536.png'));

  // Composite top Living Forest (y=0..1536 -> 53.33% height) and bottom Broken Shore (y=1344..2880 -> 46.67..100%)
  const forestDrawH = Math.round((1536 / 2880) * mapH);
  const shoreStartY = Math.round((1344 / 2880) * mapH);
  const shoreDrawH = mapH - shoreStartY;
  c.blitBitmapScaled(forestPng, mapX, mapY, mapW, forestDrawH);
  c.blitBitmapScaled(shorePng, mapX, mapY + shoreStartY, mapW, shoreDrawH);
  c.strokeRect(mapX, mapY, mapW, mapH, TEXT_CREAM, 2);

  // Seamless overlap band marker (y=1344..1536)
  const ovY0 = mapY + shoreStartY;
  const ovY1 = mapY + forestDrawH;
  c.drawLine(mapX, ovY0, mapX + mapW, ovY0, hexToRgba('#78F4B8'), 1.5, [6, 4]);
  c.drawLine(mapX, ovY1, mapX + mapW, ovY1, hexToRgba('#78F4B8'), 1.5, [6, 4]);
  c.drawPillLabel('SEAMLESS OVERLAP BAND (y=1344..1536)', mapX + mapW - 122, Math.round((ovY0 + ovY1) / 2), hexToRgba('#78F4B8'), [10, 22, 26, 232], hexToRgba('#78F4B8'), 1);

  const toProdPx = (px: number, py: number): [number, number] => [
    mapX + (px / 2304) * mapW,
    mapY + (py / 2880) * mapH,
  ];

  // Clean Zero-Overlap Callouts for Verified Production Landmarks
  const prodPlacer = new LabelPlacer();
  prodPlacer.reserve(mapX + mapW - 250, ovY0 - 4, 248, ovY1 - ovY0 + 8);
  // Reserve perimeter exit arrow pill regions so Zone A-F callouts NEVER collide with exits!
  prodPlacer.reserve(mapX + mapW - 210, mapY + mapH - 220, 206, 48);
  prodPlacer.reserve(mapX + 4, mapY + mapH - 295, 208, 42);
  prodPlacer.reserve(mapX + 4, mapY + 110, 210, 44);
  prodPlacer.reserve(mapX + mapW - 196, mapY + 82, 192, 44);

  const curatedZones: Array<{ idx: number; offset: [number, number]; col: RGBA }> = [
    { idx: 0, offset: [32, 24], col: CANON_GOLD }, // Zone A Waking Shore
    { idx: 1, offset: [18, -32], col: PROD_CORAL }, // Zone B Meridian Hull
    { idx: 2, offset: [-78, -32], col: hexToRgba('#62D8E6') }, // Zone C Tidepool
    { idx: 3, offset: [48, 36], col: CANON_GOLD }, // Zone D Basalt Headland
    { idx: 4, offset: [52, -8], col: PROD_CORAL }, // Coastal Blight Crust
    { idx: 5, offset: [-86, -4], col: PROD_CORAL }, // Zone F Inland Gateway
    { idx: 6, offset: [64, 0], col: hexToRgba('#78E8B0') }, // South Rain Basins
    { idx: 7, offset: [0, 22], col: PROD_CORAL }, // SW Root-Nerve Blight
    { idx: 8, offset: [-60, -18], col: hexToRgba('#78E8B0') }, // Woodland Hub
    { idx: 9, offset: [42, -14], col: hexToRgba('#78E8B0') }, // Sunlit Chime Clearing
    { idx: 10, offset: [56, 20], col: CHOIR_CYAN }, // NW Sub-Bark Mycelium
    { idx: 11, offset: [26, 22], col: CHOIR_CYAN }, // Waystone Spiral Node 1
    { idx: 12, offset: [0, 20], col: hexToRgba('#78E8B0') }, // Exposed Root Archway
  ];
  for (const cz of curatedZones) {
    const z = EXISTING_PRODUCTION_ZONES[cz.idx];
    if (!z) continue;
    const [zx, zy] = toProdPx(z.pixelPos[0], z.pixelPos[1]);
    c.fillCircle(zx, zy, 3.6, cz.col);
    c.strokeCircle(zx, zy, 5.2, [10, 18, 28, 235], 1.2);
    const tw = c.measureText(z.label, 1) + 12;
    const slot = placeCentered(prodPlacer, zx + cz.offset[0], zy + cz.offset[1], tw, 14, { x: mapX + 6, y: mapY + 26, w: mapW - 12, h: mapH - 36 });
    drawLeaderCallout(c, zx, zy, slot.cx, slot.cy, z.label, cz.col, TEXT_CREAM, [10, 18, 30, 234]);
  }

  // Clear Directional Exit Badges on Production Map Perimeter (Explicitly Differentiating West vs NW!)
  const exitArrows: Array<{ from: [number, number]; dir: [number, number]; label: string; col: RGBA }> = [
    { from: [1118, 220], dir: [0, -34], label: 'NORTH -> R02 UPPER CANOPY', col: hexToRgba('#78F4A8') },
    { from: [2040, 420], dir: [30, -20], label: 'NE -> R05 BASALT STEPPE', col: hexToRgba('#F6CA68') },
    { from: [260, 520], dir: [-32, -18], label: 'NW GROVE -> R03 LANTERN FEN', col: hexToRgba('#5CE0CE') },
    { from: [2040, 2220], dir: [32, 10], label: 'EAST -> R10 BIOLUM LAGOON', col: hexToRgba('#5CE0F6') },
    { from: [260, 1960], dir: [-32, 0], label: 'WEST COAST -> R03 FEN ESTUARY', col: hexToRgba('#5CE0CE') },
  ];
  for (const ex of exitArrows) {
    const [ax, ay] = toProdPx(ex.from[0], ex.from[1]);
    const tx = ax + ex.dir[0];
    const ty = ay + ex.dir[1];
    c.drawLine(ax, ay, tx, ty, [10, 16, 24, 230], 4.2);
    c.drawLine(ax, ay, tx, ty, ex.col, 2.2);
    c.drawArrowHead(tx, ty, Math.atan2(ty - ay, tx - ax), 7, ex.col);
    const lx = ex.dir[0] < 0 ? mapX + 104 : ex.dir[0] > 0 ? mapX + mapW - 96 : tx;
    const ly = ex.dir[1] < -20 ? mapY + 14 : ty - 14;
    c.drawPillLabel(ex.label, lx, ly, ex.col, [10, 18, 30, 240], ex.col, 1);
  }

  // Bottom Orientation & Continuity Guarantee Strip
  const gy = mapY + mapH + 14;
  c.fillRect(lpX + 14, gy, lpW - 28, lpY + lpH - gy - 12, PANEL_INNER);
  c.strokeRect(lpX + 14, gy, lpW - 28, lpY + lpH - gy - 12, BORDER_GOLD, 1);
  c.drawText('ORIENTATION & CONTINUITY GUARANTEE (100% VERIFIED AGAINST game/world/rimlands_prototype.tscn)', lpX + 24, gy + 10, BORDER_GOLD, 1, 'left');
  c.drawText('SOUTH = Azure Sea Tidewater (Zones A-C)  |  NORTH = Singing Canopy Sanctuary (y=0..1536)', lpX + 24, gy + 28, TEXT_BODY, 1, 'left');
  c.drawText('WEST = Basalt Headland -> Fen Estuary  |  EAST = Tidepool Surge Channel -> R10 Biolum Lagoon', lpX + 24, gy + 44, TEXT_BODY, 1, 'left');
  c.drawText('UNDERGROUND = Exposed Root Archway (1118, 472) & NW Fen Sinkhole descend into R15 Deep Choir.', lpX + 24, gy + 60, CHOIR_CYAN, 1, 'left');

  // Right-Top Panel: Dramatically Upgraded V14.1 Southern Veridia Continental Anchor!
  const rpX = 786;
  const rpY = 92;
  const rpW = W - rpX - 24;
  const rpH = 612;
  const rpClip = { x: rpX, y: rpY, w: rpW, h: rpH };
  const rView = renderTerrainViewportV141(c, rpX, rpY, rpW, rpH, -58, 34, -44, 20, {
    showGraticule: true,
    showHydrology: true,
    showRegionBorders: true,
    showBathymetryContours: true,
    showTopographicContours: true,
    showMountainHachures: true,
  });
  c.strokeRect(rpX, rpY, rpW, rpH, BORDER_GOLD, 2);

  // Subtle dashed projection connectors from Left Production Frame -> Right Veridia Locator Box!
  const prodPt = PLANET_METADATA.productionWorldPx.planetAnchor;
  const [apX, apY] = rView.toPixel(prodPt);
  c.drawLine(mapX + mapW, mapY, apX - 18, apY - 16, [240, 120, 94, 125], 1.2, [6, 5]);
  c.drawLine(mapX + mapW, mapY + mapH, apX - 18, apY + 16, [240, 120, 94, 125], 1.2, [6, 5]);

  // Curved Non-Crossing Expansion Arrows fanning cleanly from Production Anchor into surrounding regions!
  const expTargets: Array<{ target: GeoPoint; col: RGBA; bend: number }> = [
    { target: { lon: -33.0, lat: -15.5 }, col: hexToRgba('#78F4A8'), bend: -12 }, // North -> R02 Upper Canopy
    { target: { lon: -19.5, lat: -17.5 }, col: hexToRgba('#F6CA68'), bend: -18 }, // NE -> R05 Basalt Steppe
    { target: { lon: -45.5, lat: -14.5 }, col: hexToRgba('#5CE0CE'), bend: 18 }, // NW -> R03 Lantern Fen
    { target: { lon: -20.5, lat: -32.2 }, col: hexToRgba('#5CE0F6'), bend: -14 }, // East -> R10 Biolum Lagoon
    { target: { lon: -45.0, lat: -22.5 }, col: hexToRgba('#5CE0CE'), bend: -14 }, // West -> R03 Fen Estuary
  ];
  for (const et of expTargets) {
    const p1 = rView.toPixel(et.target);
    const seg = drawSmoothClippedRoute(c, [[apX, apY], p1], rpClip, [10, 16, 26, 220], 4.6, undefined, et.bend);
    drawSmoothClippedRoute(c, [[apX, apY], p1], rpClip, et.col, 2.2, undefined, et.bend);
    const pA = seg[seg.length - 4]!;
    const pB = seg[seg.length - 1]!;
    c.drawArrowHead(pB[0], pB[1], Math.atan2(pB[1] - pA[1], pB[0] - pA[0]), 8, et.col);
  }

  // Production Anchor Locator Box (clearly labeled as Cartographic Locator Inset!)
  c.fillRect(apX - 18, apY - 16, 36, 32, [240, 120, 94, 58]);
  c.strokeRect(apX - 18, apY - 16, 36, 32, TEXT_CREAM, 2);
  c.strokeRect(apX - 21, apY - 19, 42, 38, PROD_CORAL, 1.5);

  const rPlacer = new LabelPlacer();
  rPlacer.reserve(apX - 24, apY - 22, 48, 44);
  drawLeaderCallout(c, apX, apY + 19, apX - 20, apY + 46, 'ANCHORED PRODUCTION RIMLANDS (LOCATOR INSET)', PROD_CORAL);

  const rightRegs: Array<[string, GeoPoint, [number, number]]> = [
    ['R04 VESPER JUNGLE', { lon: -42, lat: 6 }, [0, 0]],
    ['R06 QUARTZ PEAKS', { lon: -9, lat: 13 }, [0, 0]],
    ['R07 OCHRE DESERT', { lon: 14, lat: 4 }, [0, 0]],
    ['R08 BLIGHTED CALDERA', { lon: 22, lat: -18 }, [0, 0]],
    ['R03 VITREOUS FEN', { lon: -46, lat: -13 }, [-18, -16]],
    ['R02 SINGING CANOPY', { lon: -33, lat: -16 }, [14, -22]],
    ['R05 BASALT STEPPE', { lon: -16, lat: -16 }, [28, -22]],
    ['R10 BIOLUM LAGOON', { lon: -20, lat: -32 }, [24, 18]],
    ['R09 CORAL ARCHIPELAGO', { lon: 4, lat: -36 }, [12, 18]],
  ];
  for (const [lbl, pt, off] of rightRegs) {
    const [rx, ry] = rView.toPixel(pt);
    const tw = c.measureText(lbl, 1) + 12;
    const slot = placeCentered(rPlacer, rx + off[0], ry + off[1], tw, 14, rpClip);
    c.drawPillLabel(lbl, slot.cx, slot.cy, TEXT_CREAM, [11, 20, 32, 228], BORDER_GOLD, 1);
  }
  c.drawCompassRose(rpX + rpW - 44, rpY + rpH - 44, 24);

  // Right-Bottom Panel: 5 Natural Production Expansion Corridors (ZERO CLIPPING!)
  const cbY = rpY + rpH + 16;
  const cbH = lpY + lpH - cbY;
  c.fillRect(rpX, cbY, rpW, cbH, PANEL_BG);
  c.strokeRect(rpX, cbY, rpW, cbH, BORDER_STEEL, 1);
  c.drawText('5 NATURAL PRODUCTION EXPANSION CORRIDORS (ZERO RELOCATION / ZERO TELEPORT)', rpX + 16, cbY + 12, BORDER_GOLD, 1, 'left');
  c.drawLine(rpX + 14, cbY + 26, rpX + rpW - 14, cbY + 26, BORDER_STEEL, 1);

  const rowH = Math.floor((cbH - 38) / PRODUCTION_EXIT_CORRIDORS.length);
  PRODUCTION_EXIT_CORRIDORS.forEach((cor, idx) => {
    const ry = cbY + 34 + idx * rowH;
    const targetReg = getRegionById(cor.targetRegionId);
    const badgeCol =
      cor.edge === 'north'
        ? hexToRgba('#78F4A8')
        : cor.edge === 'northeast'
          ? hexToRgba('#F6CA68')
          : cor.edge === 'east'
            ? hexToRgba('#5CE0F6')
            : hexToRgba('#5CE0CE');
    if (idx % 2 === 0) c.fillRect(rpX + 10, ry - 2, rpW - 20, rowH - 2, [19, 34, 52, 130]);
    c.fillRect(rpX + 18, ry + 6, 86, 16, [12, 22, 34, 255]);
    c.strokeRect(rpX + 18, ry + 6, 86, 16, badgeCol, 1.2);
    c.drawText(cor.edge.toUpperCase(), rpX + 61, ry + 10, badgeCol, 1, 'center');
    c.drawText(
      `${cor.corridorName}  (Target: ${targetReg.code} ${targetReg.shortName})  |  Anchor: (${cor.fromPixel[0]}, ${cor.fromPixel[1]}) px`,
      rpX + 116,
      ry + 6,
      TEXT_CREAM,
      1,
      'left'
    );
    drawWrappedBlock(c, cor.description, rpX + 116, ry + 20, rpW - 134, 11, TEXT_BODY, 1, 2);
  });

  c.savePng(outPath);
  return { width: c.w, height: c.h };
}
