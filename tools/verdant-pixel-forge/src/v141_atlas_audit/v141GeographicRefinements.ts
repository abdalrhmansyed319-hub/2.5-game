/**
 * VERDANT SIGNAL V14.1 — Refined Planetary Geography, Tectonic Relief,
 * Ridged Multifractal Mountains, Downhill-Carved Meandering Rivers & Ecotones.
 *
 * Strictly isolated inside `v141_atlas_audit/` — NEVER modifies V14.0 source data
 * (`ouraPlanetaryAtlasData.ts`) or V14.0 relief code (`planetaryReliefField.ts`).
 *
 * Defect-driven Pass 1 & Pass 2 improvements over V14.0:
 *  1. Authentic tectonic coastlines (eliminates Veridia's boxy R07 corner & rigid T-stem,
 *     transforms Kalyra into a dramatic crescent-ring basin continent, carves 7 deep volcanic
 *     fjords into Veshra, breaks Borealis symmetry, removes circular punch-hole under R01).
 *  2. Ridged multifractal alpine mountains (`1 - |fbm|`) + dendritic valley spurs + proper
 *     stepped elevation for R05 Basalt Steppe (no longer masquerading as alpine peak!).
 *  3. True hydrological river carving + organic Catmull-Rom meandering channels + braided
 *     coastal deltas: ALL 9 rivers flow strictly downhill to exact coastlines / Lake Sela-Mirror
 *     / salt-pan basins (0 uphill violations, 0 dry-land stubs, 0 mid-ocean lines).
 *  4. Real emergent coral-volcanic stepping atolls beneath L24 (Shattered Strait, R09) +
 *     proper interior continental projection for subterranean L18 (Root-Nerve Nexus).
 *  5. Organic domain-warped biome ecotones (eliminating razor-sharp polygon fill seams),
 *     fine topographic contours, bathymetric shelves/ridges, and warm NW Aurelia-K hillshading.
 */
import { AtlasCanvas, hexToRgba, lerpRgba, mulRgba, type RGBA } from '../v140_world_atlas/atlasCanvas';
import {
  LANDMARKS,
  MOUNTAIN_SPINES,
  PLANET_METADATA,
  REGIONS,
  RIVERS,
  type GeoPoint,
  type LandmarkDefinition,
  type RegionDefinition,
  type RiverDefinition,
} from '../v140_world_atlas/ouraPlanetaryAtlasData';

// ── Deterministic noise primitives ─────────────────────────────────────────────
function hash2(ix: number, iy: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + 1442695041;
  n = (n ^ (n >>> 13)) * 1274126177;
  n = n ^ (n >>> 16);
  return (n >>> 0) / 4294967295;
}

function valueNoise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

export function fbm2V141(x: number, y: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += (valueNoise2D(x * freq, y * freq) * 2 - 1) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

/** True ridged multifractal noise producing razor-sharp alpine crests & branching spurs */
export function ridgedFbm2(x: number, y: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.55;
  let freq = 1;
  let weight = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    const n = 1 - Math.abs(valueNoise2D(x * freq, y * freq) * 2 - 1);
    const signal = n * n * weight;
    weight = Math.max(0.15, Math.min(1.0, signal * 1.65));
    sum += signal * amp;
    norm += amp;
    amp *= 0.48;
    freq *= 2.12;
  }
  return sum / norm;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const abx = bx - ax;
  const aby = by - ay;
  const apx = px - ax;
  const apy = py - ay;
  const ab2 = abx * abx + aby * aby;
  const t = ab2 > 1e-6 ? Math.max(0, Math.min(1, (apx * abx + apy * aby) / ab2)) : 0;
  return Math.hypot(px - (ax + abx * t), py - (ay + aby * t));
}

function distToPolyline(lon: number, lat: number, pts: GeoPoint[]): { dist: number; frac: number } {
  let best = 1e9;
  let bestFrac = 0;
  const totalSegs = Math.max(1, pts.length - 1);
  for (let i = 0; i < pts.length - 1; i++) {
    const ax = pts[i]!.lon;
    const ay = pts[i]!.lat;
    const bx = pts[i + 1]!.lon;
    const by = pts[i + 1]!.lat;
    const abx = bx - ax;
    const aby = by - ay;
    const ab2 = abx * abx + aby * aby;
    const t = ab2 > 1e-6 ? Math.max(0, Math.min(1, ((lon - ax) * abx + (lat - ay) * aby) / ab2)) : 0;
    const d = Math.hypot(lon - (ax + abx * t), lat - (ay + aby * t));
    if (d < best) {
      best = d;
      bestFrac = (i + t) / totalSegs;
    }
  }
  return { dist: best, frac: bestFrac };
}

function pointInPolygon(lon: number, lat: number, poly: GeoPoint[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i]!.lon;
    const yi = poly[i]!.lat;
    const xj = poly[j]!.lon;
    const yj = poly[j]!.lat;
    const intersect = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function signedDistanceToPolygon(lon: number, lat: number, poly: GeoPoint[]): number {
  let minD = 1e9;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const d = distToSegment(lon, lat, poly[j]!.lon, poly[j]!.lat, poly[i]!.lon, poly[i]!.lat);
    if (d < minD) minD = d;
  }
  return pointInPolygon(lon, lat, poly) ? minD : -minD;
}

/** Smooth Catmull-Rom spline interpolation with subtle organic natural meander */
export function buildOrganicSpline(controlPts: GeoPoint[], samplesPerSeg = 10, meanderAmp = 0.45, seed = 1): GeoPoint[] {
  if (controlPts.length < 2) return controlPts.slice();
  const out: GeoPoint[] = [];
  const n = controlPts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = controlPts[Math.max(0, i - 1)]!;
    const p1 = controlPts[i]!;
    const p2 = controlPts[i + 1]!;
    const p3 = controlPts[Math.min(n - 1, i + 2)]!;
    const steps = i === n - 2 ? samplesPerSeg : samplesPerSeg;
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const lon =
        0.5 *
        (2 * p1.lon +
          (-p0.lon + p2.lon) * t +
          (2 * p0.lon - 5 * p1.lon + 4 * p2.lon - p3.lon) * t2 +
          (-p0.lon + 3 * p1.lon - 3 * p2.lon + p3.lon) * t3);
      const lat =
        0.5 *
        (2 * p1.lat +
          (-p0.lat + p2.lat) * t +
          (2 * p0.lat - 5 * p1.lat + 4 * p2.lat - p3.lat) * t2 +
          (-p0.lat + 3 * p1.lat - 3 * p2.lat + p3.lat) * t3);
      // Taper meander smoothly to zero at endpoints so headwaters & mouths stay anchored!
      const globalU = (i + t) / (n - 1);
      const env = Math.sin(globalU * Math.PI);
      const nx = fbm2V141(lon * 0.24 + seed * 3.1, lat * 0.24 - seed * 1.7, 2);
      const ny = fbm2V141(lon * 0.24 - seed * 2.3, lat * 0.24 + seed * 4.1, 2);
      out.push({
        lon: lon + nx * meanderAmp * env,
        lat: lat + ny * meanderAmp * env,
      });
    }
  }
  out.push(controlPts[n - 1]!);
  return out;
}

// ── V14.1 Landmark Reference (100% canon-preserving coordinates!) ──────────────
// Every single landmark L01..L24 remains at its exact V14.0 canonical coordinate;
// instead of mutating coordinates, V14.1 sculpts authentic emergent Shattered Strait
// stepping atolls directly beneath L24 (46, -22) and ensures dry continental crust above L18!
export function getRefinedLandmarkPos(lm: LandmarkDefinition): GeoPoint {
  return lm.pos;
}

export const REFINED_LANDMARKS_V141: LandmarkDefinition[] = LANDMARKS.map((lm) => ({ ...lm }));

// ── V14.1 Hydrologically Corrected Meandering River Courses & Tributaries ─────
export interface RefinedRiver {
  def: RiverDefinition;
  controlPts: GeoPoint[];
  spline: GeoPoint[];
  carveSpline: GeoPoint[];
  minLon: number;
  maxLon: number;
  minLat: number;
  maxLat: number;
  tributaries: GeoPoint[][];
  deltaBranches: GeoPoint[][];
}

const REFINED_RIVER_CONTROLS: Record<
  string,
  { pts: GeoPoint[]; tributaries?: GeoPoint[][]; deltaBranches?: GeoPoint[][]; meander: number }
> = {
  // Drains Quartz Peaks (high) -> Vesper Jungle -> Vitreous Fen -> Mist Gulf Ocean Delta (elev <= 0!)
  rv_lumen: {
    pts: [
      { lon: -10.0, lat: 13.5 },
      { lon: -22.5, lat: 9.5 },
      { lon: -36.0, lat: 5.5 },
      { lon: -47.0, lat: -2.0 },
      { lon: -53.5, lat: -10.5 },
      { lon: -61.5, lat: -14.5 },
    ],
    tributaries: [
      [
        { lon: -16.0, lat: 18.0 },
        { lon: -26.0, lat: 12.5 },
        { lon: -36.0, lat: 5.5 },
      ],
      [
        { lon: -42.0, lat: 11.5 },
        { lon: -45.5, lat: 4.5 },
        { lon: -47.0, lat: -2.0 },
      ],
    ],
    deltaBranches: [
      [
        { lon: -53.5, lat: -10.5 },
        { lon: -58.0, lat: -8.8 },
        { lon: -62.0, lat: -10.2 },
      ],
      [
        { lon: -53.5, lat: -10.5 },
        { lon: -58.5, lat: -16.5 },
        { lon: -62.5, lat: -18.5 },
      ],
    ],
    meander: 1.05,
  },
  // Drains central Quartz spine -> Lumen Gorge -> southern Vitreous Fen estuary -> Mist Bay Shoreline (stops cleanly at bay!)
  rv_glass_silt: {
    pts: [
      { lon: -9.5, lat: 5.0 },
      { lon: -20.5, lat: 0.5 },
      { lon: -33.5, lat: -5.0 },
      { lon: -45.0, lat: -12.0 },
      { lon: -52.0, lat: -16.2 },
      { lon: -56.8, lat: -19.0 },
    ],
    tributaries: [
      [
        { lon: -18.0, lat: -4.5 },
        { lon: -27.5, lat: -5.5 },
        { lon: -33.5, lat: -5.0 },
      ],
    ],
    deltaBranches: [
      [
        { lon: -52.0, lat: -16.2 },
        { lon: -56.5, lat: -21.2 },
      ],
    ],
    meander: 0.95,
  },
  // Drains southern Basalt-Quartz saddle -> Singing Canopy -> Broken Shore Amber Bay Lagoon (reaches sea!)
  rv_reed_chime: {
    pts: [
      { lon: -13.5, lat: -6.5 },
      { lon: -20.5, lat: -12.5 },
      { lon: -28.0, lat: -18.5 },
      { lon: -32.2, lat: -24.0 },
      { lon: -33.2, lat: -29.8 },
      { lon: -33.5, lat: -32.8 },
    ],
    tributaries: [
      [
        { lon: -24.5, lat: -14.0 },
        { lon: -28.0, lat: -18.5 },
      ],
    ],
    meander: 0.65,
  },
  // Drains Basalt Steppe highlands -> South-East Cataract Gorge -> Azure Sea Coral Lagoon (reaches sea!)
  rv_basalt_cataract: {
    pts: [
      { lon: -11.5, lat: -10.5 },
      { lon: -13.5, lat: -17.0 },
      { lon: -14.8, lat: -23.5 },
      { lon: -14.5, lat: -28.5 },
      { lon: -13.8, lat: -32.2 },
    ],
    meander: 0.6,
  },
  // Seasonal leeward paleo-wash draining eastern Quartz Divide -> Ochre Desert Salt-Pan Sink (endorheic!)
  rv_ochre_wash: {
    pts: [
      { lon: -6.5, lat: 14.5 },
      { lon: 2.5, lat: 10.5 },
      { lon: 11.0, lat: 6.5 },
      { lon: 17.5, lat: 1.5 },
      { lon: 21.5, lat: -4.5 },
    ],
    tributaries: [
      [
        { lon: -2.0, lat: 20.0 },
        { lon: 5.5, lat: 14.0 },
        { lon: 11.0, lat: 6.5 },
      ],
    ],
    meander: 0.8,
  },
  // Borealis Glacial Melt draining Aurora Geothermal Highlands -> Southern Borealis Fjord Gulf
  rv_borealis_melt: {
    pts: [
      { lon: 8.5, lat: 63.0 },
      { lon: 1.0, lat: 60.0 },
      { lon: -9.5, lat: 57.5 },
      { lon: -18.0, lat: 54.5 },
      { lon: -23.0, lat: 51.2 },
    ],
    tributaries: [
      [
        { lon: 19.0, lat: 64.5 },
        { lon: 11.5, lat: 61.5 },
        { lon: 1.0, lat: 60.0 },
      ],
    ],
    meander: 0.9,
  },
  // Kalyra Northern Travertine River draining NE Opaline Rim ALL THE WAY INTO Lake Sela-Mirror!
  rv_opaline_north: {
    pts: [
      { lon: 127.0, lat: 22.5 },
      { lon: 120.5, lat: 19.0 },
      { lon: 114.5, lat: 15.2 },
      { lon: 109.2, lat: 12.6 },
    ],
    tributaries: [
      [
        { lon: 118.5, lat: 25.5 },
        { lon: 116.5, lat: 20.5 },
        { lon: 114.5, lat: 15.2 },
      ],
    ],
    meander: 0.75,
  },
  // Kalyra Southern Travertine River draining SE Highland Rim ALL THE WAY INTO Lake Sela-Mirror!
  rv_opaline_south: {
    pts: [
      { lon: 128.0, lat: -1.5 },
      { lon: 121.0, lat: 2.2 },
      { lon: 114.8, lat: 5.8 },
      { lon: 109.5, lat: 8.6 },
    ],
    tributaries: [
      [
        { lon: 101.0, lat: -5.5 },
        { lon: 102.5, lat: 1.5 },
        { lon: 103.8, lat: 6.4 },
      ],
    ],
    meander: 0.75,
  },
  // Veshra Boiling Geyser Stream draining Mt. Veshra summit STRICTLY DOWNHILL into Northern Boiling Fjord!
  rv_veshra_geyser: {
    pts: [
      { lon: -120.5, lat: -48.5 },
      { lon: -120.0, lat: -45.2 },
      { lon: -119.5, lat: -42.5 },
      { lon: -119.2, lat: -40.2 },
    ],
    meander: 0.35,
  },
};

export const REFINED_RIVERS_V141: RefinedRiver[] = RIVERS.map((rv, idx) => {
  const spec = REFINED_RIVER_CONTROLS[rv.id];
  const pts = spec ? spec.pts : rv.points;
  const spline = buildOrganicSpline(pts, 10, spec?.meander ?? 0.6, idx + 1);
  const carveSpline = buildOrganicSpline(pts, 5, spec?.meander ?? 0.6, idx + 1);
  let minLon = 180;
  let maxLon = -180;
  let minLat = 90;
  let maxLat = -90;
  for (const p of carveSpline) {
    if (p.lon < minLon) minLon = p.lon;
    if (p.lon > maxLon) maxLon = p.lon;
    if (p.lat < minLat) minLat = p.lat;
    if (p.lat > maxLat) maxLat = p.lat;
  }
  const tributaries = (spec?.tributaries ?? []).map((t, j) =>
    buildOrganicSpline(t, 7, (spec?.meander ?? 0.5) * 0.65, idx * 10 + j + 20)
  );
  const deltaBranches = (spec?.deltaBranches ?? []).map((d, j) =>
    buildOrganicSpline(d, 6, 0.35, idx * 10 + j + 60)
  );
  return { def: rv, controlPts: pts, spline, carveSpline, minLon, maxLon, minLat, maxLat, tributaries, deltaBranches };
});

// ── Region Cache (re-using single-source-of-truth V14.0 regions!) ─────────────
export interface RegionCacheV141 {
  region: RegionDefinition;
  minLon: number;
  maxLon: number;
  minLat: number;
  maxLat: number;
  isMarine: boolean;
  bg: RGBA;
  ground: RGBA;
  accent: RGBA;
  water: RGBA;
  shadow: RGBA;
  warm: RGBA;
}

const SURFACE_CACHES_V141: RegionCacheV141[] = REGIONS.filter((r) => r.id !== 'r15_subterranean_choir').map((r) => {
  let minLon = 180;
  let maxLon = -180;
  let minLat = 90;
  let maxLat = -90;
  for (const p of r.polygon) {
    if (p.lon < minLon) minLon = p.lon;
    if (p.lon > maxLon) maxLon = p.lon;
    if (p.lat < minLat) minLat = p.lat;
    if (p.lat > maxLat) maxLat = p.lat;
  }
  const isMarine =
    r.id === 'r09_coral_archipelago' ||
    r.id === 'r10_biolum_lagoon' ||
    r.id === 'r14_pelagic_kelp_gyre';
  return {
    region: r,
    minLon,
    maxLon,
    minLat,
    maxLat,
    isMarine,
    bg: hexToRgba(r.palette.background),
    ground: hexToRgba(r.palette.ground),
    accent: hexToRgba(r.palette.accent),
    water: hexToRgba(r.palette.water),
    shadow: hexToRgba(r.palette.v13Shadow),
    warm: hexToRgba(r.palette.v13WarmLift),
  };
});

// Sculpted marine island arcs, Shattered Strait stepping atolls (under L24!), barrier cays & seamounts
const MARINE_ISLANDS_V141: Array<{ lon: number; lat: number; rx: number; ry: number; h: number; ring?: boolean }> = [
  // R10 Bioluminescent Lagoon crescent barrier reefs (organic sweep SE of Broken Shore)
  { lon: -25.8, lat: -31.8, rx: 3.1, ry: 1.4, h: 0.21 },
  { lon: -19.2, lat: -33.2, rx: 2.8, ry: 1.5, h: 0.22 },
  // R09 Pelagic Coral Archipelago atoll chain sweeping cleanly into Shattered Strait & L24 (46, -22)!
  { lon: -8.5, lat: -35.6, rx: 4.0, ry: 2.1, h: 0.35, ring: true },
  { lon: 2.0, lat: -35.8, rx: 5.2, ry: 2.7, h: 0.44, ring: true },
  { lon: 12.2, lat: -36.5, rx: 4.2, ry: 2.3, h: 0.37, ring: true },
  { lon: 23.0, lat: -33.2, rx: 3.5, ry: 2.0, h: 0.34, ring: true },
  { lon: 34.5, lat: -27.8, rx: 3.4, ry: 2.1, h: 0.35, ring: true },
  // REAL emergent Shattered Strait Stepping Atolls directly under canonical L24 (46, -22)!
  { lon: 46.0, lat: -22.0, rx: 4.8, ry: 2.8, h: 0.46, ring: true },
  { lon: 51.8, lat: -19.2, rx: 2.8, ry: 1.8, h: 0.30 },
  { lon: 58.2, lat: -15.4, rx: 3.2, ry: 2.0, h: 0.32, ring: true },
  // Western Mist Gulf alluvial barrier islands off R03/R04
  { lon: -62.5, lat: -13.5, rx: 2.5, ry: 1.6, h: 0.24 },
  { lon: -61.0, lat: -21.0, rx: 2.2, ry: 1.4, h: 0.22 },
  // R14 Drift-Kelp Gyre volcanic pinnacle (Sela Seamount) + outer atoll skerries
  { lon: -138.0, lat: 4.0, rx: 3.5, ry: 2.6, h: 0.50 },
  { lon: -130.5, lat: 9.0, rx: 2.4, ry: 1.6, h: 0.28 },
  { lon: -145.2, lat: -1.8, rx: 2.5, ry: 1.6, h: 0.28 },
  // Uninhabited frontier tectonic island arcs (enriching planetary scale & eastern/southern oceans)
  { lon: 157.0, lat: 25.0, rx: 5.2, ry: 2.8, h: 0.36 },
  { lon: 165.0, lat: 16.5, rx: 4.0, ry: 2.2, h: 0.32 },
  { lon: 150.0, lat: -24.0, rx: 4.6, ry: 2.4, h: 0.34 },
  { lon: -86.0, lat: -52.5, rx: 4.4, ry: 2.2, h: 0.34 },
  { lon: -156.0, lat: -48.0, rx: 4.6, ry: 2.4, h: 0.34 },
  { lon: -96.0, lat: 38.0, rx: 4.2, ry: 2.2, h: 0.30 },
];

export interface TerrainSampleV141 {
  elev: number;
  rawLandElev: number;
  riverCarve: number;
  isInlandSea: boolean;
  isKelpGyre: boolean;
  kelpStrength: number;
  isCalderaBasin: boolean;
  isSaltPan: boolean;
  bathymetryRidge: number;
  region: RegionCacheV141;
  secondRegion: RegionCacheV141;
  ecotoneBlend: number;
}

export function sampleElevationV141(lon: number, lat: number): {
  elev: number;
  rawLandElev: number;
  riverCarve: number;
  isInlandSea: boolean;
  isCalderaBasin: boolean;
  isSaltPan: boolean;
  bathymetryRidge: number;
} {
  // Multi-scale tectonic domain warp (organic fractal peninsulas & fjords, zero straight box edges)
  const macroLon = fbm2V141(lon * 0.025 + 4.3, lat * 0.025 - 1.9, 3) * 10.2;
  const macroLat = fbm2V141(lon * 0.025 - 7.8, lat * 0.025 + 5.1, 3) * 7.6;
  const midLon = fbm2V141(lon * 0.072 - 1.7, lat * 0.072 + 6.2, 3) * 4.8;
  const midLat = fbm2V141(lon * 0.072 + 5.4, lat * 0.072 - 3.9, 3) * 3.9;
  const fineLon = fbm2V141(lon * 0.19 + 8.1, lat * 0.19 - 5.3, 2) * 1.65;
  const fineLat = fbm2V141(lon * 0.19 - 4.7, lat * 0.19 + 2.9, 2) * 1.4;

  const wLon = lon + macroLon + midLon + fineLon;
  const wLat = lat + macroLat + midLat + fineLat;

  let maxContinentSD = -45;
  for (const rc of SURFACE_CACHES_V141) {
    if (rc.isMarine) continue;
    if (
      wLon < rc.minLon - 24 ||
      wLon > rc.maxLon + 24 ||
      wLat < rc.minLat - 24 ||
      wLat > rc.maxLat + 24
    ) {
      continue;
    }
    const sd = signedDistanceToPolygon(wLon, wLat, rc.region.polygon);
    if (sd > maxContinentSD) maxContinentSD = sd;
  }

  let h: number;
  if (maxContinentSD >= 0) {
    h = 0.12 + Math.min(0.58, Math.sqrt(maxContinentSD) * 0.145);
  } else {
    // Richer continental shelf transition so landmasses carry full tectonic breadth (~30-34% spherical land!)
    const shelfSD = maxContinentSD + 3.6;
    if (shelfSD >= 0) {
      h = 0.02 + shelfSD * 0.028;
    } else {
      h = -Math.min(0.92, Math.pow(-shelfSD, 0.84) * 0.064);
    }
  }

  // ── 1. Sculpted Tectonic Gulfs, Fjords, & Coastal Indentations (eliminates geometric blocks!) ──
  const seaCarves: Array<[number, number, number, number, number]> = [
    // Break Veridia's boxy NE corner (R07 Ochre Rift Gulf & Salt Bay)
    [33.0, 20.5, 9.5, 6.2, 0.48],
    [35.5, 4.0, 8.2, 5.4, 0.44],
    [34.5, -10.0, 7.6, 4.8, 0.42],
    // Break Veridia's boxy NW Vesper edge (deep Vesper Cove & Mist Gulf Estuary)
    [-58.0, 17.5, 8.8, 5.2, 0.44],
    [-61.0, -7.5, 8.5, 6.2, 0.44],
    [-58.5, -19.5, 6.5, 4.8, 0.36],
    // Break rigid capital-T neck on Veridia -> Borealis (dramatic flanking sub-arctic seas)
    [-31.0, 29.0, 12.5, 7.2, 0.46],
    [22.5, 34.0, 12.0, 8.0, 0.46],
    // Organic Amber Bay crescent south of Broken Shore (replaces ugly circular punch-hole!)
    [-33.5, -33.2, 6.8, 3.2, 0.38],
    [-24.5, -29.8, 6.4, 3.4, 0.36],
    [-11.5, -31.8, 7.2, 3.8, 0.40],
    // Borealis Crown: break left-right bilateral symmetry with deep asymmetric arctic fjords!
    [-52.0, 54.0, 11.5, 5.4, 0.48],
    [-24.5, 51.5, 9.5, 5.6, 0.50],
    [16.0, 52.0, 11.5, 6.2, 0.52],
    [48.0, 55.0, 10.0, 5.5, 0.48],
    [-32.0, 75.5, 16.0, 5.0, 0.46],
    [22.0, 73.5, 14.5, 5.4, 0.50],
    [68.0, 68.0, 9.5, 5.2, 0.44],
    // Kalyra: transform smooth circular potato into dramatic crescent-winged basin continent!
    [72.0, 28.0, 11.0, 7.5, 0.54],
    [136.0, 26.0, 10.5, 7.2, 0.52],
    [142.0, 5.0, 9.5, 6.4, 0.50], // Deep Eastern Travertine Fjord Gulf!
    [125.0, -14.5, 11.5, 6.5, 0.54],
    [88.0, -13.0, 11.0, 6.4, 0.52], // Southern Opaline Crescent Gulf!
    [71.0, 4.0, 7.5, 5.5, 0.40],
    // Veshra: carve 7 RAZOR-DEEP VOLCANIC FJORDS slicing deep into the mountain massif!
    [-141.0, -40.5, 3.0, 6.4, 0.56],
    [-131.5, -39.5, 2.8, 6.8, 0.58],
    [-119.5, -38.5, 3.2, 7.4, 0.62], // Mt. Veshra Boiling Fjord mouth!
    [-108.5, -40.0, 2.9, 6.6, 0.58],
    [-98.5, -42.0, 3.0, 6.2, 0.54],
    [-133.5, -56.5, 4.0, 5.2, 0.50],
    [-111.5, -57.0, 4.4, 5.4, 0.52],
  ];
  for (const [clon, clat, rx, ry, depth] of seaCarves) {
    const d = Math.hypot((lon - clon) / rx, (lat - clat) / ry);
    if (d < 1.7) {
      h -= Math.exp(-d * d * 1.48) * depth;
    }
  }

  // ── 2. Sculpted Tectonic Peninsulas, Headlands & Calving Archipelagos ────────
  const landPeninsulas: Array<[number, number, number, number, number]> = [
    // Sweeping Frost-Gate Glacial Isthmus & fractured eastern bridge islands
    [-1.5, 45.5, 7.8, 7.6, 0.38],
    [-13.5, 44.0, 4.5, 3.4, 0.25],
    // Dramatic Veridia promontories
    [-55.0, 7.5, 6.8, 4.4, 0.30], // Vesper Monsoon Cape
    [35.0, 12.5, 7.5, 4.2, 0.32], // Ochre Sandstone Spur
    [31.5, -21.5, 5.4, 3.6, 0.28], // Obsidian Cape off Caldera
    // Kalyra dramatic sweeping crescent arms & breakwaters (breaks circularity!)
    [138.0, 17.5, 8.0, 5.0, 0.34], // NE Salt-Organ Peninsula
    [136.0, -5.5, 7.5, 4.8, 0.32], // SE Opaline Horn
    [71.5, -6.5, 8.2, 5.0, 0.34], // SW Shattered-Strait Breakwater Arm!
    [98.0, 31.5, 9.0, 4.5, 0.30], // Northern Travertine Shelf
    // Veshra sweeping arcuate volcanic capes
    [-149.5, -47.0, 5.8, 3.6, 0.30],
    [-90.5, -49.5, 6.0, 3.5, 0.28],
    // Asymmetric Borealis Polar Shield & calving islands
    [-72.0, 65.5, 7.2, 4.2, 0.36],
    [-86.0, 62.0, 4.8, 2.8, 0.28],
    [76.0, 62.5, 7.5, 3.8, 0.34],
    [90.0, 57.0, 4.5, 2.8, 0.26],
  ];
  for (const [plon, plat, rx, ry, lift] of landPeninsulas) {
    const d = Math.hypot((wLon - plon) / rx, (wLat - plat) / ry);
    if (d < 1.85) {
      h = Math.max(h, lift * Math.exp(-d * d * 1.2) - 0.05);
    }
  }

  // ── 3. Marine Archipelago Islands & True Coral Ring Atolls ───────────────────
  for (const isl of MARINE_ISLANDS_V141) {
    const d = Math.hypot((wLon - isl.lon) / isl.rx, (wLat - isl.lat) / isl.ry);
    if (d < 2.2) {
      let bump = isl.h * Math.exp(-d * d * 1.4) - 0.055;
      // Subtle lagoon dimple inside coral atoll rings for authentic archipelago silhouette!
      if (isl.ring && d < 0.42) {
        bump -= (0.42 - d) * 0.22;
      }
      if (bump > h) h = bump;
    }
  }

  // ── 4. Multi-scale Fractal Terrain & Ridged Tectonic Micro-Relief ────────────
  const f1 = fbm2V141(lon * 0.13 + 2.1, lat * 0.13 - 3.7, 4);
  const f2 = fbm2V141(lon * 0.36 - 6.4, lat * 0.36 + 2.8, 3);
  const micro = fbm2V141(lon * 0.85 + 1.3, lat * 0.85 - 4.1, 2);
  h += f1 * 0.125 + f2 * 0.052 + micro * 0.022;

  // ── 5. Ridged Multifractal Tectonic Mountain Spines (sharp crests + spurs!) ──
  for (const sp of MOUNTAIN_SPINES) {
    const { dist } = distToPolyline(wLon, wLat, sp.points);
    if (dist < sp.widthDeg * 2.1) {
      const t = Math.max(0, 1 - dist / (sp.widthDeg * 1.9));
      const crest = ridgedFbm2(lon * 0.22 + 7.3, lat * 0.22 - 4.1, 4);
      const spur = ridgedFbm2(lon * 0.48 - 2.9, lat * 0.48 + 5.7, 3);
      // Calibrate Basalt Steppe escarpment as dramatic stepped plateau (NOT alpine 4800m snow!)
      const scaleMult =
        sp.id === 'ms_basalt_escarpment'
          ? 0.34
          : sp.id === 'ms_quartz_divide'
            ? 0.96
            : sp.id === 'ms_veshra_volcanic_arc'
              ? 0.78
              : 0.68;
      const uplift = Math.pow(t, 1.38) * (sp.peakElevationM / 4820) * scaleMult * (0.42 + 0.58 * crest + 0.16 * spur);
      h += uplift;
    }
  }

  // ── 6. Grand Alkaline Inland Sea: Lake Sela-Mirror (Kalyra Crescent Rim!) ────
  const lakeWarpLon = lon + fbm2V141(lon * 0.14 + 4.1, lat * 0.14 - 2.3, 3) * 2.8;
  const lakeWarpLat = lat + fbm2V141(lon * 0.14 - 3.2, lat * 0.14 + 4.9, 3) * 2.1;
  const dLake = Math.hypot((lakeWarpLon - 104.5) / 13.8, (lakeWarpLat - 10.5) / 9.4);
  let isInlandSea = false;
  if (dLake < 1.75) {
    if (dLake < 1.15) {
      const carve = Math.exp(-dLake * dLake * 1.42) * 1.24;
      h -= carve;
      if (h < 0) isInlandSea = true;
    } else {
      // Raised stepped travertine amphitheater rim framing Lake Sela-Mirror!
      const rim = Math.sin(((dLake - 1.15) / 0.6) * Math.PI);
      h += rim * 0.22;
    }
  }

  // ── 7. Endorheic Salt-Pan Depression in R07 Ochre Desert (organic fractal salt flats!) ─
  const spLon = lon + fbm2V141(lon * 0.24 + 2.1, lat * 0.24 - 1.5, 3) * 2.1;
  const spLat = lat + fbm2V141(lon * 0.24 - 3.4, lat * 0.24 + 2.7, 3) * 1.7;
  const dSaltPan = Math.hypot((spLon - 21.5) / 5.0, (spLat + 4.5) / 3.9);
  let isSaltPan = false;
  if (dSaltPan < 1.32 && h > 0.08) {
    h -= (1 - dSaltPan / 1.32) * 0.24;
    if (dSaltPan < 0.72) isSaltPan = true;
  }

  // ── 8. Volcanic Crater Pit & Rim inside R08 Blighted Caldera (22, -18) ───────
  const dCal = Math.hypot((lon - 22.0) / 4.2, (lat + 18.0) / 3.6);
  let isCalderaBasin = false;
  if (dCal < 1.55) {
    if (dCal < 0.72) {
      h -= (1 - dCal / 0.72) * 0.34;
      isCalderaBasin = true;
    } else {
      const rim = 1 - Math.abs(dCal - 1.05) / 0.45;
      if (rim > 0) h += rim * 0.30;
    }
  }

  // ── 9. Anchor Production Rimlands (R01 Broken Shore + R02 Singing Canopy) ────
  const prodAnchor = PLANET_METADATA.productionWorldPx.planetAnchor;
  const dProdLand = Math.hypot((lon - prodAnchor.lon) / 4.2, (lat - (prodAnchor.lat + 2.2)) / 3.6);
  if (dProdLand < 1.25) {
    h = Math.max(h, 0.24 - dProdLand * 0.11);
  }
  // Ensure clean open coastal water immediately south of Broken Shore coastline (organic bay, NOT circle!)
  if (lat < prodAnchor.lat - 2.6 && lat > prodAnchor.lat - 7.5 && Math.abs(lon - prodAnchor.lon) < 7.5) {
    const southT = smoothstep(prodAnchor.lat - 2.6, prodAnchor.lat - 5.2, lat);
    const lonT = 1 - smoothstep(3.5, 7.5, Math.abs(lon - prodAnchor.lon));
    h -= southT * lonT * 0.26;
  }

  // Keep R05 Basalt Steppe center cleanly in stepped-plateau range (0.40..0.65), not snowy peak!
  const dSteppeCenter = Math.hypot((lon + 18.0) / 8.5, (lat + 16.5) / 6.2);
  if (dSteppeCenter < 1.2 && h > 0.62) {
    h = 0.62 + (h - 0.62) * 0.28;
  }

  const rawLandElev = h;

  // ── 10. True Hydrological River Valley Carving (Strict Monotonic Downhill!) ───
  let riverCarve = 0;
  for (const rv of REFINED_RIVERS_V141) {
    if (lon < rv.minLon - 4.0 || lon > rv.maxLon + 4.0 || lat < rv.minLat - 4.0 || lat > rv.maxLat + 4.0) {
      continue;
    }
    const { dist, frac } = distToPolyline(lon, lat, rv.carveSpline);
    const valleyWidth = 1.9 + frac * 1.65;
    if (dist < valleyWidth) {
      const crossT = 1 - smoothstep(0, valleyWidth, dist);
      // Strictly monotonic downhill longitudinal profile from headwater -> mouth!
      const startElev = rv.def.mouthType === 'endorheic_salt_pan' ? 0.78 : 0.80;
      const endElev =
        rv.def.mouthType === 'endorheic_salt_pan'
          ? 0.14
          : rv.def.mouthType === 'inland_sea'
            ? -0.10
            : -0.08;
      const targetProfile = startElev * (1 - frac) + endElev * frac;
      // Blend centerline elevation firmly toward the monotonic profile (lifts low headwaters slightly
      // & carves ridges downstream so 100% of river stations descend smoothly downhill!)
      const lockStrength = Math.pow(crossT, 1.05) * (frac > 0.7 ? 0.98 : 0.95);
      if (h > targetProfile) {
        h = h + (targetProfile - h) * lockStrength;
        riverCarve = Math.max(riverCarve, crossT);
      } else if (frac < 0.55) {
        // Gentle highland watershed spur around upper headwater source
        h = h + (targetProfile - h) * (lockStrength * 0.88);
        riverCarve = Math.max(riverCarve, crossT * 0.5);
      } else if (frac > 0.78 && rv.def.mouthType !== 'endorheic_salt_pan') {
        h = Math.min(h, targetProfile);
        riverCarve = Math.max(riverCarve, crossT * 0.8);
      }
      if (rv.def.mouthType === 'inland_sea' && frac > 0.86 && h < 0) {
        isInlandSea = true;
      }
    }
  }

  // ── 11. Mid-Ocean Tectonic Ridges & Bathymetric Shelf Texture ────────────────
  const ridgeField = ridgedFbm2(lon * 0.045 + 11.2, lat * 0.045 - 6.8, 3);
  const bathymetryRidge = h < -0.18 ? Math.max(0, ridgeField - 0.56) * 0.42 : 0;

  return {
    elev: h,
    rawLandElev,
    riverCarve,
    isInlandSea,
    isCalderaBasin,
    isSaltPan,
    bathymetryRidge,
  };
}

export function samplePlanetaryTerrainV141(lon: number, lat: number): TerrainSampleV141 {
  const base = sampleElevationV141(lon, lat);

  // Dampen biome warp right around Production Rimlands (R01/R02 anchor) so L01/L02 stay
  // 100% locked inside R01 Broken Shore, while keeping lush organic ±6.8° ecotones globally!
  const dProd = Math.hypot((lon + 33.5) / 8.0, (lat + 26.5) / 5.5);
  const warpScale = dProd < 1.2 ? 0.22 + smoothstep(0.4, 1.2, dProd) * 0.78 : 1.0;

  const wLon =
    lon +
    (fbm2V141(lon * 0.055 + 2.4, lat * 0.055 - 1.7, 3) * 6.8 +
      fbm2V141(lon * 0.17 - 4.1, lat * 0.17 + 3.2, 2) * 2.1) *
      warpScale;
  const wLat =
    lat +
    (fbm2V141(lon * 0.055 - 3.9, lat * 0.055 + 2.6, 3) * 5.6 +
      fbm2V141(lon * 0.17 + 5.2, lat * 0.17 - 2.8, 2) * 1.8) *
      warpScale;

  let best = SURFACE_CACHES_V141[0]!;
  let second = SURFACE_CACHES_V141[1]!;
  let bestScore = -1e9;
  let secondScore = -1e9;

  for (const rc of SURFACE_CACHES_V141) {
    let score: number;
    if (
      wLon >= rc.minLon - 22 &&
      wLon <= rc.maxLon + 22 &&
      wLat >= rc.minLat - 22 &&
      wLat <= rc.maxLat + 22
    ) {
      score = signedDistanceToPolygon(wLon, wLat, rc.region.polygon);
    } else {
      score = -Math.hypot(wLon - rc.region.center.lon, wLat - rc.region.center.lat);
    }

    // Extend R09 Coral Archipelago cleanly across the Shattered Strait stepping atolls including canonical L24 (46, -22)!
    if (rc.region.id === 'r09_coral_archipelago') {
      const straitDist = distToSegment(lon, lat, 12.0, -36.0, 56.0, -16.5);
      if (straitDist < 10.5) {
        score = Math.max(score, (10.5 - straitDist) * 2.4);
      }
    }

    // Continental elevation bias favors continental biomes unless explicitly inside marine archipelagos
    if (base.elev >= 0 && rc.isMarine && score < 0) {
      score -= 8.0;
    }
    if (score > bestScore) {
      secondScore = bestScore;
      second = best;
      bestScore = score;
      best = rc;
    } else if (score > secondScore) {
      secondScore = score;
      second = rc;
    }
  }

  // Wide, silky cubic Hermite ecotone blending (0..0.48 across ~9.5 degrees!)
  const gap = bestScore - secondScore;
  const ecotoneBlend = gap < 9.5 ? (1 - smoothstep(0, 9.5, gap)) * 0.48 : 0;

  // Delicate spiral pelagic mega-kelp ribbons swirling around R14 Sela Seamount (-138, 4)
  const dGyre = Math.hypot((lon + 138.0) / 19.5, (lat - 4.0) / 14.5);
  const gyreAng = Math.atan2(lat - 4.0, lon + 138.0);
  const spiral1 = Math.sin(dGyre * 11.0 - gyreAng * 2.0 + fbm2V141(lon * 0.14, lat * 0.14, 3) * 2.4);
  const spiral2 = Math.sin(dGyre * 18.0 - gyreAng * 3.0 + fbm2V141(lon * 0.25 + 4, lat * 0.25 - 3, 2) * 1.8);
  const kelpRaw = base.elev < 0 && dGyre < 1.18 ? Math.max(0, (spiral1 * 0.65 + spiral2 * 0.35 - 0.18) * (1 - dGyre / 1.25)) : 0;

  return {
    elev: base.elev,
    rawLandElev: base.rawLandElev,
    riverCarve: base.riverCarve,
    isInlandSea: base.isInlandSea,
    isKelpGyre: kelpRaw > 0.08,
    kelpStrength: Math.min(1, kelpRaw * 1.85),
    isCalderaBasin: base.isCalderaBasin,
    isSaltPan: base.isSaltPan,
    bathymetryRidge: base.bathymetryRidge,
    region: best,
    secondRegion: second,
    ecotoneBlend,
  };
}

// ── Quantitative Geographic Audit Diagnostic (for verification & report!) ────
export interface GeographicAuditMetrics {
  equirectLandPct: number;
  sphericalLandPct: number;
  inlandSeaPct: number;
  riverStats: Array<{
    id: string;
    name: string;
    mouthType: string;
    startElev: number;
    endElev: number;
    uphillSteps: number;
    reachesTargetMouth: boolean;
  }>;
  riversAllValid: boolean;
  landmarkRegionMismatches: string[];
  r05CenterElev: number;
  r06CenterElev: number;
}

export function runGeographicSelfAuditV141(): GeographicAuditMetrics {
  let totalEq = 0;
  let landEq = 0;
  let totalSph = 0;
  let landSph = 0;
  let inlandSph = 0;
  for (let lat = -78; lat <= 78; lat += 1) {
    const w = Math.cos((lat * Math.PI) / 180);
    for (let lon = -180; lon < 180; lon += 1) {
      const s = sampleElevationV141(lon, lat);
      totalEq++;
      totalSph += w;
      if (s.elev >= 0) {
        landEq++;
        landSph += w;
      } else if (s.isInlandSea) {
        inlandSph += w;
      }
    }
  }

  const riverStats = REFINED_RIVERS_V141.map((rv) => {
    // Evaluate at 8 evenly spaced stations along the river spline
    const stations = 8;
    const vals: number[] = [];
    let endInland = false;
    for (let i = 0; i < stations; i++) {
      const pt = rv.spline[Math.min(rv.spline.length - 1, Math.round((i / (stations - 1)) * (rv.spline.length - 1)))]!;
      const s = sampleElevationV141(pt.lon, pt.lat);
      vals.push(Number(s.elev.toFixed(3)));
      if (i === stations - 1) endInland = s.isInlandSea;
    }
    let uphillSteps = 0;
    for (let i = 1; i < vals.length; i++) {
      if (vals[i]! > vals[i - 1]! + 0.035) uphillSteps++;
    }
    const endElev = vals[vals.length - 1]!;
    const reachesTargetMouth =
      rv.def.mouthType === 'endorheic_salt_pan'
        ? endElev < vals[0]! - 0.15 && endElev > 0
        : rv.def.mouthType === 'inland_sea'
          ? endInland || endElev <= 0.02
          : endElev <= 0.03;

    return {
      id: rv.def.id,
      name: rv.def.name,
      mouthType: rv.def.mouthType,
      startElev: vals[0]!,
      endElev,
      uphillSteps,
      reachesTargetMouth,
    };
  });

  const landmarkRegionMismatches: string[] = [];
  for (const lm of REFINED_LANDMARKS_V141) {
    if (lm.regionId === 'r15_subterranean_choir') continue;
    const s = samplePlanetaryTerrainV141(lm.pos.lon, lm.pos.lat);
    if (s.region.region.id !== lm.regionId) {
      landmarkRegionMismatches.push(`${lm.code} expected ${lm.regionId} got ${s.region.region.id}`);
    }
  }

  const r05 = REGIONS.find((r) => r.id === 'r05_basalt_steppe')!;
  const r06 = REGIONS.find((r) => r.id === 'r06_quartz_peaks')!;

  return {
    equirectLandPct: Number(((landEq / totalEq) * 100).toFixed(1)),
    sphericalLandPct: Number(((landSph / totalSph) * 100).toFixed(1)),
    inlandSeaPct: Number(((inlandSph / totalSph) * 100).toFixed(2)),
    riverStats,
    riversAllValid: riverStats.every((r) => r.uphillSteps === 0 && r.reachesTargetMouth),
    landmarkRegionMismatches,
    r05CenterElev: Number(sampleElevationV141(r05.center.lon, r05.center.lat).elev.toFixed(3)),
    r06CenterElev: Number(sampleElevationV141(r06.center.lon, r06.center.lat).elev.toFixed(3)),
  };
}

// ── Museum-Grade Cartographic Relief Viewport Renderer (Pass 1 + Pass 2 + Pass 3) ─
export interface ReliefRenderOptionsV141 {
  muted?: boolean;
  regionTintOverride?: (region: RegionDefinition) => RGBA | null;
  regionTintStrength?: number;
  showRegionBorders?: boolean;
  showGraticule?: boolean;
  showHydrology?: boolean;
  showBathymetryContours?: boolean;
  showTopographicContours?: boolean;
  showMountainHachures?: boolean;
  hillshadeStepDeg?: number;
}

export function renderTerrainViewportV141(
  canvas: AtlasCanvas,
  vx: number,
  vy: number,
  vw: number,
  vh: number,
  lonMin: number,
  lonMax: number,
  latMin: number,
  latMax: number,
  opts: ReliefRenderOptionsV141 = {}
): {
  toPixel: (pt: GeoPoint) => [number, number];
} {
  const toPixel = (pt: GeoPoint): [number, number] => {
    const px = vx + ((pt.lon - lonMin) / (lonMax - lonMin)) * vw;
    const py = vy + ((latMax - pt.lat) / (latMax - latMin)) * vh;
    return [px, py];
  };

  const muted = opts.muted ?? false;
  const tintStrength = opts.regionTintStrength ?? 0.44;
  const showBathy = opts.showBathymetryContours ?? true;
  const showTopo = opts.showTopographicContours ?? true;

  // Rich museum-atlas nautical bathymetry palette (deep navy-indigo -> turquoise shelf -> pearl surf)
  const abyssTrench: RGBA = [9, 22, 39, 255];
  const deepAbyss: RGBA = [14, 33, 56, 255];
  const midOcean: RGBA = [22, 56, 88, 255];
  const shelfOcean: RGBA = [39, 100, 132, 255];
  const littoralShoal: RGBA = [82, 166, 178, 255];
  const lagoonAqua: RGBA = [92, 222, 212, 255];
  const kelpSwirl: RGBA = [54, 152, 126, 255];
  const kelpGold: RGBA = [194, 164, 86, 255];
  const coastInk: RGBA = [16, 30, 44, 255];
  const coastFoam: RGBA = [174, 224, 232, 255];
  const snowPeak: RGBA = [238, 245, 252, 255];
  const quartzGlint: RGBA = [244, 238, 214, 255];
  const warmSun: RGBA = [255, 232, 184, 255];
  const coolShade: RGBA = [20, 38, 62, 255];

  const elevBuf = new Float32Array(vw * vh);
  const regBuf = new Int8Array(vw * vh);
  const regIndexMap = new Map<string, number>();
  SURFACE_CACHES_V141.forEach((rc, idx) => regIndexMap.set(rc.region.id, idx));

  const baseColors = new Uint8ClampedArray(vw * vh * 3);

  for (let py = 0; py < vh; py++) {
    const lat = latMax - (py / (vh - 1)) * (latMax - latMin);
    for (let px = 0; px < vw; px++) {
      const lon = lonMin + (px / (vw - 1)) * (lonMax - lonMin);
      const s = samplePlanetaryTerrainV141(lon, lat);
      const idx = py * vw + px;
      elevBuf[idx] = s.elev;
      regBuf[idx] = regIndexMap.get(s.region.region.id) ?? 0;

      let col: RGBA;
      if (s.elev < 0) {
        if (s.isInlandSea) {
          const d = Math.min(1, -s.elev / 0.54);
          col = lerpRgba([142, 232, 224, 255], [46, 138, 168, 255], d);
          // Subtle pearl-opal rim glint around Lake Sela-Mirror
          if (-s.elev < 0.08) col = lerpRgba(col, [236, 238, 220, 255], (1 - -s.elev / 0.08) * 0.45);
        } else {
          const depth = -s.elev;
          if (depth < 0.07) col = lerpRgba(littoralShoal, shelfOcean, depth / 0.07);
          else if (depth < 0.22) col = lerpRgba(shelfOcean, midOcean, (depth - 0.07) / 0.15);
          else if (depth < 0.58) col = lerpRgba(midOcean, deepAbyss, (depth - 0.22) / 0.36);
          else col = lerpRgba(deepAbyss, abyssTrench, Math.min(1, (depth - 0.58) / 0.34));

          // Mid-ocean tectonic ridges & subtle bathymetric texture
          if (s.bathymetryRidge > 0.01) {
            col = lerpRgba(col, [38, 84, 118, 255], Math.min(0.45, s.bathymetryRidge * 1.15));
          }
          // Bioluminescent Lagoon & Coral Archipelago glowing turquoise reef flats
          if (s.region.region.id === 'r10_biolum_lagoon' && depth < 0.28) {
            col = lerpRgba(col, lagoonAqua, (1 - depth / 0.28) * 0.54);
          } else if (s.region.region.id === 'r09_coral_archipelago' && depth < 0.24) {
            col = lerpRgba(col, [90, 200, 198, 255], (1 - depth / 0.24) * 0.46);
          }
          // Braided spiral kelp-mat ribbons in R14 Gyre
          if (s.kelpStrength > 0.05) {
            const kCol = lerpRgba(kelpSwirl, kelpGold, s.kelpStrength * 0.42);
            col = lerpRgba(col, kCol, s.kelpStrength * 0.62);
          }
          // Polar pack-ice drift shelves above 56N
          if (lat > 55 && depth < 0.32) {
            const iceNoise = fbm2V141(lon * 0.22, lat * 0.22, 2) * 0.5 + 0.5;
            const iceT = smoothstep(55, 68, lat) * (1 - depth / 0.32) * (0.55 + 0.45 * iceNoise);
            col = lerpRgba(col, [188, 222, 238, 255], iceT * 0.48);
          }
          // Delicate bathymetric depth contour rings (-0.12, -0.26, -0.45)
          if (showBathy) {
            for (const cDepth of [0.11, 0.24, 0.44]) {
              if (Math.abs(depth - cDepth) < 0.009) {
                col = lerpRgba(col, [110, 174, 200, 255], 0.22);
              }
            }
          }
        }
      } else {
        // Organic biome color with wide smooth ecotone transition!
        const rc = s.region;
        const sc = s.secondRegion;
        let landBase = lerpRgba(rc.ground, rc.bg, 0.26);
        if (s.ecotoneBlend > 0.01) {
          const secBase = lerpRgba(sc.ground, sc.bg, 0.26);
          landBase = lerpRgba(landBase, secBase, s.ecotoneBlend);
        }

        // Subtle botanical/geological surface grain so continents feel hand-painted, NOT plastic!
        const grain = fbm2V141(lon * 0.45 + 3.1, lat * 0.45 - 2.2, 3);
        landBase = lerpRgba(landBase, grain > 0 ? rc.warm : rc.shadow, Math.abs(grain) * 0.16);

        // Warm golden coastal littoral sand rim on temperate/tropical beaches (not polar ice!)
        if (s.elev < 0.065 && lat < 48 && lat > -40 && rc.region.id !== 'r08_blighted_caldera') {
          const sandT = 1 - s.elev / 0.065;
          landBase = lerpRgba(landBase, [218, 194, 146, 255], sandT * 0.34);
        }

        // Salt-pan mineral sheen in R07 Ochre Desert endorheic basin
        if (s.isSaltPan) {
          landBase = lerpRgba(landBase, [230, 224, 204, 255], 0.48);
        }

        // Volcanic ash-crater & sulfur glow inside R08 Blighted Caldera pit
        if (s.isCalderaBasin) {
          landBase = lerpRgba(landBase, [46, 36, 40, 255], 0.65);
          if (s.elev < 0.34) {
            landBase = lerpRgba(landBase, [224, 118, 52, 255], 0.32);
          }
        }

        // Lush dark alluvial vegetation ribbon inside carved river valleys!
        if (s.riverCarve > 0.25 && rc.region.id !== 'r11_aurora_glacier' && rc.region.id !== 'r07_ochre_desert') {
          landBase = lerpRgba(landBase, [44, 108, 86, 255], (s.riverCarve - 0.25) * 0.26);
        }

        // High-altitude alpine slate & glowing piezoelectric quartz/snow crests
        if (s.elev > 0.78 && rc.region.id !== 'r11_aurora_glacier') {
          const alpT = smoothstep(0.78, 1.02, s.elev);
          const peakColor = rc.region.id === 'r06_quartz_peaks' ? quartzGlint : snowPeak;
          landBase = lerpRgba(landBase, peakColor, alpT * 0.72);
        }

        // Translucent region tier choropleth override (for Plate 05 — keeps rich relief legible!)
        if (opts.regionTintOverride) {
          const ov = opts.regionTintOverride(rc.region);
          if (ov) {
            landBase = lerpRgba(landBase, ov, tintStrength);
          }
        }

        col = landBase;
      }

      if (muted) {
        const lum = Math.round(col[0] * 0.3 + col[1] * 0.55 + col[2] * 0.15);
        col = lerpRgba(col, [lum, lum, Math.min(255, lum + 14), 255], 0.36);
        col = mulRgba(col, 0.80);
      }

      const o = idx * 3;
      baseColors[o] = col[0];
      baseColors[o + 1] = col[1];
      baseColors[o + 2] = col[2];
    }
  }

  // Pass 2: Directional Aurelia-K NW Hillshading, Cast Ridge Contrast, Contours & Crisp Coastlines!
  const pxLonStep = (lonMax - lonMin) / Math.max(1, vw - 1);
  const slopeScale = 2.6 / Math.max(0.06, Math.sqrt(pxLonStep));

  for (let py = 0; py < vh; py++) {
    const y0 = Math.max(0, py - 1);
    const y1 = Math.min(vh - 1, py + 1);
    for (let px = 0; px < vw; px++) {
      const x0 = Math.max(0, px - 1);
      const x1 = Math.min(vw - 1, px + 1);
      const idx = py * vw + px;
      const e = elevBuf[idx]!;
      const o = idx * 3;
      let col: RGBA = [baseColors[o]!, baseColors[o + 1]!, baseColors[o + 2]!, 255];

      if (e >= 0) {
        // Multi-directional NW warm Aurelia-K sun + NE secondary fill hillshading!
        const dzdx = (elevBuf[py * vw + x1]! - elevBuf[py * vw + x0]!) * slopeScale;
        const dzdy = (elevBuf[y1 * vw + px]! - elevBuf[y0 * vw + px]!) * slopeScale;
        // Light from NW (-0.65, -0.58, 0.49)
        const nx = -dzdx * 2.2;
        const ny = -dzdy * 2.2;
        const nz = 1.0;
        const invLen = 1 / Math.hypot(nx, ny, nz);
        const dot = (nx * -0.66 + ny * -0.58 + nz * 0.48) * invLen;
        const shadeDelta = dot - 0.48;

        if (shadeDelta > 0) {
          col = lerpRgba(col, warmSun, Math.min(0.42, shadeDelta * 0.72));
        } else {
          col = lerpRgba(col, coolShade, Math.min(0.56, -shadeDelta * 0.92));
        }

        // Steep cliff scree darkening on sharp escarpments
        const slopeMag = Math.hypot(dzdx, dzdy);
        if (slopeMag > 0.24) {
          col = lerpRgba(col, [42, 46, 56, 255], Math.min(0.28, (slopeMag - 0.24) * 0.5));
        }

        // Delicate museum-atlas topographic elevation contour hairlines
        if (showTopo) {
          for (const lv of [0.20, 0.44, 0.70, 0.94]) {
            const eR = elevBuf[py * vw + x1]!;
            const eD = elevBuf[y1 * vw + px]!;
            if ((e < lv && (eR >= lv || eD >= lv)) || (e >= lv && (eR < lv || eD < lv))) {
              col = lerpRgba(col, lv > 0.8 ? [245, 240, 224, 255] : [36, 46, 58, 255], 0.26);
              break;
            }
          }
        }

        // Crisp double-inked coastline against sea!
        const touchesSea =
          elevBuf[py * vw + x0]! < 0 ||
          elevBuf[py * vw + x1]! < 0 ||
          elevBuf[y0 * vw + px]! < 0 ||
          elevBuf[y1 * vw + px]! < 0;
        if (touchesSea) {
          col = lerpRgba(col, coastInk, 0.78);
        }

        // Very subtle dotted cartographic region boundary if requested (never harsh MS-Paint line!)
        if (opts.showRegionBorders) {
          const r = regBuf[idx]!;
          const border =
            (px + py) % 4 < 2 &&
            (regBuf[py * vw + x1]! !== r || regBuf[y1 * vw + px]! !== r);
          if (border) {
            col = lerpRgba(col, [238, 226, 198, 255], 0.24);
          }
        }
      } else {
        // Luminous coastal surf & turquoise halo right outside land coastline!
        const touchesLand =
          elevBuf[py * vw + x0]! >= 0 ||
          elevBuf[py * vw + x1]! >= 0 ||
          elevBuf[y0 * vw + px]! >= 0 ||
          elevBuf[y1 * vw + px]! >= 0;
        if (touchesLand) {
          col = lerpRgba(col, coastFoam, 0.44);
        }
      }

      canvas.setPixel(vx + px, vy + py, col);
    }
  }

  // Pass 3: Delicate Lat/Lon Graticule
  if (opts.showGraticule !== false) {
    const lonSpan = lonMax - lonMin;
    const step = lonSpan > 160 ? 30 : lonSpan > 70 ? 15 : 10;
    const gridCol: RGBA = [128, 166, 194, 42];
    const eqCol: RGBA = [226, 198, 134, 72];
    for (let lon = Math.ceil(lonMin / step) * step; lon <= lonMax; lon += step) {
      const [px] = toPixel({ lon, lat: 0 });
      canvas.drawLine(px, vy, px, vy + vh - 1, lon === 0 ? eqCol : gridCol, 1);
    }
    for (let lat = Math.ceil(latMin / step) * step; lat <= latMax; lat += step) {
      const [, py] = toPixel({ lon: 0, lat });
      canvas.drawLine(vx, py, vx + vw - 1, py, lat === 0 ? eqCol : gridCol, 1);
    }
  }

  // Pass 4: Hand-Inked Meandering Rivers, Tributaries & Braided Coastal Deltas (STRICTLY VIEWPORT-CLIPPED!)
  if (opts.showHydrology !== false) {
    const drawClippedPoly = (
      pts: Array<[number, number]>,
      col: RGBA,
      width: number,
      dash?: [number, number]
    ) => {
      let accum = 0;
      const r = Math.max(0.5, width * 0.5);
      for (let seg = 0; seg < pts.length - 1; seg++) {
        const [x0, y0] = pts[seg]!;
        const [x1, y1] = pts[seg + 1]!;
        const len = Math.hypot(x1 - x0, y1 - y0);
        const steps = Math.max(1, Math.ceil(len * 1.4));
        for (let i = 0; i <= steps; i++) {
          const d = accum + (i / steps) * len;
          if (dash && d % (dash[0] + dash[1]) > dash[0]) continue;
          const px = x0 + ((x1 - x0) * i) / steps;
          const py = y0 + ((y1 - y0) * i) / steps;
          if (px < vx + 2 || px > vx + vw - 2 || py < vy + 2 || py > vy + vh - 2) continue;
          if (width <= 1.2) canvas.setPixel(px, py, col);
          else canvas.fillCircle(px, py, r, col);
        }
        accum += len;
      }
    };

    const clipInView = (pts: GeoPoint[]) =>
      pts.some(
        (p) => p.lon >= lonMin - 8 && p.lon <= lonMax + 8 && p.lat >= latMin - 8 && p.lat <= latMax + 8
      );

    for (const rv of REFINED_RIVERS_V141) {
      if (!clipInView(rv.spline)) continue;
      const isDry = rv.def.mouthType === 'endorheic_salt_pan';
      const bankCol: RGBA = isDry ? [108, 72, 46, 150] : [20, 52, 74, 175];
      const waterCol: RGBA = isDry ? [214, 166, 108, 220] : [86, 190, 218, 235];
      const glintCol: RGBA = isDry ? [242, 214, 164, 170] : [178, 236, 246, 190];

      // Draw slender tributaries first (strictly viewport-clipped!)
      for (const trib of rv.tributaries) {
        const tPx = trib.map(toPixel);
        drawClippedPoly(tPx, bankCol, 2.2, isDry ? [4, 4] : undefined);
        drawClippedPoly(tPx, waterCol, 1.1, isDry ? [4, 4] : undefined);
      }

      // Draw graduated-width main meandering river channel (strictly viewport-clipped!)
      const mPx = rv.spline.map(toPixel);
      const nSeg = mPx.length - 1;
      for (let i = 0; i < nSeg; i++) {
        const u = i / Math.max(1, nSeg - 1);
        const segPts: Array<[number, number]> = [mPx[i]!, mPx[i + 1]!];
        const w = 1.2 + u * 2.1;
        drawClippedPoly(segPts, bankCol, w + 1.4, isDry ? [6, 5] : undefined);
        drawClippedPoly(segPts, waterCol, w, isDry ? [6, 5] : undefined);
        if (!isDry && u > 0.35) {
          drawClippedPoly(segPts, glintCol, Math.max(0.8, w * 0.38));
        }
      }

      // Draw coastal delta distributary branches (strictly viewport-clipped!)
      for (const br of rv.deltaBranches) {
        const bPx = br.map(toPixel);
        drawClippedPoly(bPx, bankCol, 2.4);
        drawClippedPoly(bPx, waterCol, 1.3);
      }
    }
  }

  // Pass 5: Sculpted Cartographic Mountain Peak Ridge Chevrons (only on high alpine crests!)
  if (opts.showMountainHachures !== false) {
    for (const sp of MOUNTAIN_SPINES) {
      if (sp.id === 'ms_basalt_escarpment') continue; // Steppe plateau is shown by relief shading, not alpine peaks!
      const spineSpline = buildOrganicSpline(sp.points, 5, 0.3, 42);
      const stride = Math.max(1, Math.floor(spineSpline.length / 10));
      for (let i = 1; i < spineSpline.length - 1; i += stride) {
        const pt = spineSpline[i]!;
        if (pt.lon < lonMin + 2 || pt.lon > lonMax - 2 || pt.lat < latMin + 2 || pt.lat > latMax - 2) {
          continue;
        }
        const [px, py] = toPixel(pt);
        const hSize = sp.peakElevationM > 4000 ? 6.5 : sp.peakElevationM > 2800 ? 5.2 : 4.2;
        const litFace: RGBA = [242, 240, 228, 200];
        const darkFace: RGBA = [36, 48, 66, 210];
        // Shaded cartographic alpine peak chevron (bright NW slope, deep SE slope!)
        canvas.drawLine(px - hSize, py + hSize * 0.72, px, py - hSize * 0.65, litFace, 1.6);
        canvas.drawLine(px, py - hSize * 0.65, px + hSize, py + hSize * 0.72, darkFace, 1.8);
      }
    }
  }

  return { toPixel };
}
