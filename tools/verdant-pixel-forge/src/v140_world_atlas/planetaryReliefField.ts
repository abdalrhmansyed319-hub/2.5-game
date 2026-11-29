/**
 * Deterministic planetary relief, coastline, bathymetry, and biome-blending field
 * for Oura-IV (Catalog K-419b), driven DIRECTLY by the single-source-of-truth
 * region polygons, mountain spines, and rivers in `ouraPlanetaryAtlasData.ts`.
 *
 * Every V14.0 Atlas plate shares this exact field so coastlines, mountain crests,
 * inland seas, archipelagos, and ecotones align 1-to-1 globally and regionally.
 */
import { hexToRgba, lerpRgba, mulRgba, type RGBA } from './atlasCanvas';
import {
  MOUNTAIN_SPINES,
  PLANET_METADATA,
  REGIONS,
  RIVERS,
  type GeoPoint,
  type RegionDefinition,
} from './ouraPlanetaryAtlasData';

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

export function fbm2(x: number, y: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += (valueNoise2D(x * freq, y * freq) * 2 - 1) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.04;
  }
  return sum / norm;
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

function distToPolyline(lon: number, lat: number, pts: GeoPoint[]): number {
  let best = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = distToSegment(lon, lat, pts[i]!.lon, pts[i]!.lat, pts[i + 1]!.lon, pts[i + 1]!.lat);
    if (d < best) best = d;
  }
  return best;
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

// Precompute bounding boxes & parsed RGBA palettes for fast pixel evaluation
interface RegionCache {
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

const SURFACE_CACHES: RegionCache[] = REGIONS.filter((r) => r.id !== 'r15_subterranean_choir').map((r) => {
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

// Hand-placed volcanic/coral island clusters inside the 3 marine regions (R09, R10, R14)
const MARINE_ISLANDS: Array<{ lon: number; lat: number; rx: number; ry: number; h: number }> = [
  // R10 Bioluminescent Lagoon reef cays (immediately SE of Broken Shore)
  { lon: -24.5, lat: -30.5, rx: 3.4, ry: 1.8, h: 0.24 },
  { lon: -17.0, lat: -32.2, rx: 3.0, ry: 1.6, h: 0.22 },
  // R09 Pelagic Coral Archipelago stepping atolls (extending east toward Shattered Strait & Caldera)
  { lon: -6.5, lat: -35.8, rx: 3.6, ry: 2.2, h: 0.34 },
  { lon: 2.5, lat: -35.2, rx: 4.5, ry: 2.7, h: 0.42 },
  { lon: 11.2, lat: -37.2, rx: 3.6, ry: 2.2, h: 0.36 },
  { lon: 18.8, lat: -33.6, rx: 3.2, ry: 2.0, h: 0.32 },
  // R14 Eye of the Drift-Kelp Gyre (Sela Seamount volcanic pinnacle)
  { lon: -138.0, lat: 4.0, rx: 3.2, ry: 2.4, h: 0.44 },
  { lon: -131.5, lat: 8.5, rx: 2.1, ry: 1.5, h: 0.24 },
  { lon: -144.2, lat: -1.5, rx: 2.2, ry: 1.6, h: 0.24 },
];

export interface TerrainSample {
  elev: number;
  isInlandSea: boolean;
  isKelpGyre: boolean;
  isCalderaBasin: boolean;
  region: RegionCache;
  secondRegion: RegionCache;
  ecotoneBlend: number;
}

export function sampleElevationOnly(lon: number, lat: number): {
  elev: number;
  isInlandSea: boolean;
  isCalderaBasin: boolean;
} {
  // Multi-scale organic domain warp eliminating any polygonal straight edges:
  // Macro lobe warp (±9.5°) + mid-scale peninsula/bay warp (±4.6°) + coastal headland warp (±1.9°)
  const macroLon = fbm2(lon * 0.026 + 3.7, lat * 0.026 - 2.1, 3) * 9.5;
  const macroLat = fbm2(lon * 0.026 - 8.4, lat * 0.026 + 4.9, 3) * 7.2;
  const midLon = fbm2(lon * 0.075 - 1.3, lat * 0.075 + 6.4, 3) * 4.6;
  const midLat = fbm2(lon * 0.075 + 5.1, lat * 0.075 - 4.2, 3) * 3.8;
  const wLon = lon + macroLon + midLon;
  const wLat = lat + macroLat + midLat;

  // Compute max signed distance inside any continental landmass polygon
  let maxContinentSD = -40;
  for (const rc of SURFACE_CACHES) {
    if (rc.isMarine) continue;
    if (
      wLon < rc.minLon - 22 ||
      wLon > rc.maxLon + 22 ||
      wLat < rc.minLat - 22 ||
      wLat > rc.maxLat + 22
    ) {
      continue;
    }
    const sd = signedDistanceToPolygon(wLon, wLat, rc.region.polygon);
    if (sd > maxContinentSD) maxContinentSD = sd;
  }

  // Smooth continental shelf elevation curve from signed distance (degrees)
  let h: number;
  if (maxContinentSD >= 0) {
    h = 0.06 + Math.min(0.62, Math.sqrt(maxContinentSD) * 0.145);
  } else {
    h = -Math.min(0.88, Math.pow(-maxContinentSD, 0.85) * 0.066);
  }

  // Sculpted natural bays, gulfs, and glacial fjords to create dramatic coastlines!
  const seaCarves: Array<[number, number, number, number, number]> = [
    // Borealis Crown dramatic arctic gulfs & glacier fjords (eliminates flat polar edges)
    [-54, 56, 11.0, 5.2, 0.42],
    [-22, 54, 10.5, 5.5, 0.44],
    [28, 53, 12.0, 5.6, 0.46],
    [60, 58, 10.0, 5.0, 0.40],
    [-16, 75, 14.0, 4.6, 0.38],
    [32, 74, 15.0, 4.8, 0.40],
    // Veridia western Mist Gulf & northern Vesper Bay
    [-59, -4, 7.2, 6.0, 0.34],
    [-34, 24, 9.5, 5.5, 0.38],
    // Veridia eastern Ochre Bay & Gulf of Sulfur
    [34, 18, 8.2, 6.2, 0.36],
    [34, -8, 7.4, 5.0, 0.34],
    // Kalyra coastal coves & southern Opaline Gulf
    [82, 26, 8.5, 5.8, 0.36],
    [134, -14, 8.5, 5.8, 0.38],
    [98, -12, 7.6, 5.0, 0.34],
    // Veshra deep sub-polar volcanic fjords slicing cleanly into the coast!
    [-136, -37, 4.0, 5.8, 0.46],
    [-120, -36, 4.2, 6.4, 0.50],
    [-104, -39, 4.0, 5.8, 0.46],
    [-144, -56, 7.0, 4.2, 0.38],
    [-108, -58, 7.5, 4.4, 0.40],
  ];
  for (const [clon, clat, rx, ry, depth] of seaCarves) {
    const d = Math.hypot((lon - clon) / rx, (lat - clat) / ry);
    if (d < 1.65) {
      h -= Math.exp(-d * d * 1.45) * depth;
    }
  }

  // Sculpted natural headlands, peninsulas, & offshore skerries
  const landPeninsulas: Array<[number, number, number, number, number]> = [
    // Frost-Gate Glacial Saddle bridging R06 Quartz Peaks -> R11 Borealis Crown
    [0.5, 47.0, 7.2, 7.4, 0.36],
    // Vesper NW tropical cape
    [-54, 12, 6.2, 4.6, 0.28],
    // Kalyra sweeping eastern & southwestern headlands
    [138, 12, 6.5, 5.8, 0.28],
    [76, -2, 6.2, 5.4, 0.26],
    // Veshra flanking volcanic headlands
    [-148, -46, 5.2, 4.0, 0.26],
    [-92, -48, 5.4, 3.8, 0.24],
    // Borealis offshore arctic islands
    [-68, 66, 4.8, 2.8, 0.30],
    [72, 66, 5.0, 3.0, 0.30],
  ];
  for (const [plon, plat, rx, ry, lift] of landPeninsulas) {
    const d = Math.hypot((wLon - plon) / rx, (wLat - plat) / ry);
    if (d < 1.8) {
      h = Math.max(h, lift * Math.exp(-d * d * 1.25) - 0.06);
    }
  }

  // Add Marine Archipelago Islands (R09, R10, R14)
  for (const isl of MARINE_ISLANDS) {
    const d = Math.hypot((wLon - isl.lon) / isl.rx, (wLat - isl.lat) / isl.ry);
    if (d < 2.2) {
      const bump = isl.h * Math.exp(-d * d * 1.45) - 0.06;
      if (bump > h) h = bump;
    }
  }

  // Fractal relief micro-detail (gives crisp rugged shorelines and textured highlands)
  const f1 = fbm2(lon * 0.14 + 1.9, lat * 0.14 - 3.3, 4);
  const f2 = fbm2(lon * 0.38 - 6.2, lat * 0.38 + 2.5, 3);
  h += f1 * 0.14 + f2 * 0.055;

  // Uplift along all 6 authored MOUNTAIN_SPINES
  for (const sp of MOUNTAIN_SPINES) {
    const d = distToPolyline(wLon, wLat, sp.points);
    if (d < sp.widthDeg * 2.0) {
      const t = Math.max(0, 1 - d / (sp.widthDeg * 1.85));
      const ridge = 0.65 + 0.35 * Math.abs(fbm2(lon * 0.24 + 9, lat * 0.24 - 4, 3));
      h += Math.pow(t, 1.45) * (sp.peakElevationM / 4820) * 0.88 * ridge;
    }
  }

  // Hollow out GRAND Lake Sela-Mirror (Kalyra's singing inland sea at lon ~105, lat ~11!)
  const lakeWarpLon = lon + fbm2(lon * 0.12 + 4, lat * 0.12 - 2, 2) * 2.4;
  const lakeWarpLat = lat + fbm2(lon * 0.12 - 3, lat * 0.12 + 5, 2) * 1.8;
  const dLake = Math.hypot((lakeWarpLon - 104.5) / 12.2, (lakeWarpLat - 11.0) / 8.4);
  let isInlandSea = false;
  if (dLake < 1.42) {
    const carve = Math.exp(-dLake * dLake * 1.55) * 1.15;
    h -= carve;
    if (h < 0) isInlandSea = true;
  }

  // Carve volcanic crater pit inside Blighted Caldera (R08 centered at lon 22, lat -18)
  const dCal = Math.hypot((lon - 22.0) / 3.8, (lat + 18.0) / 3.4);
  let isCalderaBasin = false;
  if (dCal < 1.45) {
    if (dCal < 0.72) {
      h -= (1 - dCal / 0.72) * 0.36;
      isCalderaBasin = true;
    } else {
      const rim = 1 - Math.abs(dCal - 1.05) / 0.42;
      if (rim > 0) h += rim * 0.28;
    }
  }

  // Anchor Production Rimlands (Broken Shore R01 + Singing Canopy R02) solidly on Southern Veridia coastline
  const prodAnchor = PLANET_METADATA.productionWorldPx.planetAnchor;
  const dProdLand = Math.hypot((lon - prodAnchor.lon) / 3.8, (lat - (prodAnchor.lat + 2.0)) / 3.2);
  if (dProdLand < 1.2) {
    h = Math.max(h, 0.22 - dProdLand * 0.12);
  }
  const dProdSea = Math.hypot((lon - prodAnchor.lon) / 3.6, (lat - (prodAnchor.lat - 3.6)) / 2.2);
  if (dProdSea < 1.0) {
    h = Math.min(h, -0.14);
  }

  return { elev: h, isInlandSea, isCalderaBasin };
}

export function samplePlanetaryTerrain(lon: number, lat: number): TerrainSample {
  const base = sampleElevationOnly(lon, lat);
  const wLon = lon + fbm2(lon * 0.08 + 2.2, lat * 0.08 - 1.4, 2) * 2.4;
  const wLat = lat + fbm2(lon * 0.08 - 3.6, lat * 0.08 + 2.8, 2) * 2.0;

  let best = SURFACE_CACHES[0]!;
  let second = SURFACE_CACHES[1]!;
  let bestScore = -1e9;
  let secondScore = -1e9;

  for (const rc of SURFACE_CACHES) {
    // Signed distance inside polygon (positive = inside, negative = outside distance)
    let score: number;
    if (
      wLon >= rc.minLon - 18 &&
      wLon <= rc.maxLon + 18 &&
      wLat >= rc.minLat - 18 &&
      wLat <= rc.maxLat + 18
    ) {
      score = signedDistanceToPolygon(wLon, wLat, rc.region.polygon);
    } else {
      score = -Math.hypot(wLon - rc.region.center.lon, wLat - rc.region.center.lat);
    }
    if (base.elev >= 0 && rc.isMarine && score < 0) {
      score -= 8.0; // Continental land favors continental regions unless inside marine polygon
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

  const gap = bestScore - secondScore;
  const ecotoneBlend = gap < 3.2 ? Math.max(0, Math.min(0.46, (3.2 - gap) / 7.0)) : 0;

  // Drift-Kelp Gyre counter-clockwise floating kelp-mat swirl around R14 (-138, 4)
  const dGyre = Math.hypot((lon + 138.0) / 18.0, (lat - 4.0) / 13.0);
  const gyreAng = Math.atan2(lat - 4.0, lon + 138.0);
  const spiral = Math.sin(dGyre * 9.5 - gyreAng * 2.0 + fbm2(lon * 0.12, lat * 0.12, 2) * 2.3);
  const isKelpGyre = base.elev < 0 && dGyre < 1.15 && spiral > 0.26;

  return {
    elev: base.elev,
    isInlandSea: base.isInlandSea,
    isKelpGyre,
    isCalderaBasin: base.isCalderaBasin,
    region: best,
    secondRegion: second,
    ecotoneBlend,
  };
}

export interface ReliefRenderOptions {
  muted?: boolean;
  regionTintOverride?: (region: RegionDefinition) => RGBA | null;
  showRegionBorders?: boolean;
  showGraticule?: boolean;
  showHydrology?: boolean;
  hillshadeStepDeg?: number;
}

export function renderTerrainViewport(
  canvas: import('./atlasCanvas').AtlasCanvas,
  vx: number,
  vy: number,
  vw: number,
  vh: number,
  lonMin: number,
  lonMax: number,
  latMin: number,
  latMax: number,
  opts: ReliefRenderOptions = {}
): {
  toPixel: (pt: GeoPoint) => [number, number];
} {
  const toPixel = (pt: GeoPoint): [number, number] => {
    const px = vx + ((pt.lon - lonMin) / (lonMax - lonMin)) * vw;
    const py = vy + ((latMax - pt.lat) / (latMax - latMin)) * vh;
    return [px, py];
  };

  const stepDeg = opts.hillshadeStepDeg ?? Math.max(0.16, (lonMax - lonMin) / (vw * 0.85));
  const muted = opts.muted ?? false;

  const deepAbyss: RGBA = [12, 30, 50, 255];
  const midOcean: RGBA = [20, 54, 84, 255];
  const shelfOcean: RGBA = [36, 94, 126, 255];
  const littoralShoal: RGBA = [76, 156, 170, 255];
  const lagoonAqua: RGBA = [88, 214, 204, 255];
  const inlandSeaCol: RGBA = [104, 198, 208, 255];
  const kelpSwirl: RGBA = [44, 130, 114, 255];
  const coastInk: RGBA = [22, 38, 52, 255];
  const snowPeak: RGBA = [234, 242, 250, 255];
  const warmSun: RGBA = [255, 232, 182, 255];
  const coolShade: RGBA = [24, 44, 68, 255];

  const elevBuf = new Float32Array(vw * vh);
  const regBuf = new Int8Array(vw * vh);
  const regIndexMap = new Map<string, number>();
  SURFACE_CACHES.forEach((rc, idx) => regIndexMap.set(rc.region.id, idx));

  for (let py = 0; py < vh; py++) {
    const lat = latMax - (py / (vh - 1)) * (latMax - latMin);
    for (let px = 0; px < vw; px++) {
      const lon = lonMin + (px / (vw - 1)) * (lonMax - lonMin);
      const s = samplePlanetaryTerrain(lon, lat);
      const idx = py * vw + px;
      elevBuf[idx] = s.elev;
      regBuf[idx] = regIndexMap.get(s.region.region.id) ?? 0;

      let col: RGBA;
      if (s.elev < 0) {
        if (s.isInlandSea) {
          const d = Math.min(1, -s.elev / 0.56);
          col = lerpRgba(lagoonAqua, [48, 136, 162, 255], d);
        } else {
          const depth = -s.elev;
          if (depth < 0.08) col = lerpRgba(littoralShoal, shelfOcean, depth / 0.08);
          else if (depth < 0.24) col = lerpRgba(shelfOcean, midOcean, (depth - 0.08) / 0.16);
          else col = lerpRgba(midOcean, deepAbyss, Math.min(1, (depth - 0.24) / 0.52));

          if (s.region.region.id === 'r10_biolum_lagoon' && depth < 0.25) {
            col = lerpRgba(col, lagoonAqua, (1 - depth / 0.25) * 0.56);
          } else if (s.region.region.id === 'r09_coral_archipelago' && depth < 0.22) {
            col = lerpRgba(col, [78, 188, 190, 255], (1 - depth / 0.22) * 0.44);
          }
          if (s.isKelpGyre) {
            col = lerpRgba(col, kelpSwirl, 0.58);
          }
          if (lat > 54 && depth < 0.28) {
            const iceT = Math.min(1, (lat - 54) / 14) * (1 - depth / 0.28);
            col = lerpRgba(col, [182, 218, 236, 255], iceT * 0.44);
          }
          const bathBand = Math.abs((depth * 11) % 1 - 0.5);
          if (bathBand < 0.03 && depth < 0.45) {
            col = lerpRgba(col, [120, 188, 208, 255], 0.20);
          }
        }
      } else {
        const p1 = s.region;
        const p2 = s.secondRegion;
        let baseCol = lerpRgba(p1.ground, p1.bg, Math.min(0.68, s.elev * 0.42));
        const secCol = lerpRgba(p2.ground, p2.bg, Math.min(0.68, s.elev * 0.42));
        baseCol = lerpRgba(baseCol, secCol, s.ecotoneBlend);

        if (opts.regionTintOverride) {
          const ov = opts.regionTintOverride(s.region.region);
          if (ov) baseCol = lerpRgba(baseCol, ov, 0.58);
        }

        if (s.isCalderaBasin) {
          baseCol = lerpRgba(baseCol, [84, 42, 48, 255], 0.68);
        }

        if (s.elev > 0.78) {
          const peakT = Math.min(1, (s.elev - 0.78) / 0.58);
          const capTarget: RGBA =
            s.region.region.id === 'r06_quartz_peaks' ? [226, 214, 244, 255] : snowPeak;
          baseCol = lerpRgba(baseCol, capTarget, peakT * 0.78);
        }

        const grain = fbm2(lon * 0.9 + 4, lat * 0.9 - 3, 2);
        baseCol = mulRgba(baseCol, 0.95 + grain * 0.09);

        const eW = sampleElevationOnly(lon - stepDeg, lat).elev;
        const eN = sampleElevationOnly(lon, lat + stepDeg).elev;
        const dx = (s.elev - eW) / stepDeg;
        const dy = (s.elev - eN) / stepDeg;
        const shade = Math.max(-1, Math.min(1, (-dx * 0.72 + dy * 0.72) * 3.8));
        if (shade > 0) col = lerpRgba(baseCol, warmSun, shade * 0.34);
        else col = lerpRgba(baseCol, coolShade, -shade * 0.42);

        if (s.elev > 0.14) {
          const cont = (s.elev * 5.2) % 1;
          if (cont < 0.048) col = lerpRgba(col, [28, 38, 48, 255], 0.22);
        }
      }

      if (muted) {
        const lum = col[0] * 0.299 + col[1] * 0.587 + col[2] * 0.114;
        col = lerpRgba(col, [lum * 0.56, lum * 0.64, lum * 0.76, 255], 0.54);
      }

      canvas.setPixel(vx + px, vy + py, col);
    }
  }

  // Crisp Coastline Ink & Optional Region Boundary Dashes
  for (let py = 1; py < vh - 1; py++) {
    for (let px = 1; px < vw - 1; px++) {
      const idx = py * vw + px;
      const e = elevBuf[idx]!;
      if (e >= 0) {
        const adjSea =
          elevBuf[idx - 1]! < 0 ||
          elevBuf[idx + 1]! < 0 ||
          elevBuf[idx - vw]! < 0 ||
          elevBuf[idx + vw]! < 0;
        if (adjSea) {
          canvas.setPixel(vx + px, vy + py, coastInk);
          if (elevBuf[idx - vw]! >= 0 && elevBuf[idx + 1]! >= 0) {
            canvas.setPixel(vx + px, vy + py - 1, [232, 220, 186, 115]);
          }
        } else if (opts.showRegionBorders) {
          const r0 = regBuf[idx]!;
          const diffReg = regBuf[idx + 1]! !== r0 || regBuf[idx + vw]! !== r0;
          if (diffReg && ((px + py) & 3) < 2) {
            canvas.setPixel(vx + px, vy + py, [242, 232, 200, 125]);
          }
        }
      }
    }
  }

  // Subtle Cartographic Graticule
  if (opts.showGraticule) {
    const span = lonMax - lonMin;
    const step = span > 120 ? 30 : span > 45 ? 10 : 5;
    const gratCol: RGBA = [180, 212, 228, 40];
    const eqCol: RGBA = [232, 198, 128, 74];
    for (let lon = Math.ceil(lonMin / step) * step; lon <= lonMax; lon += step) {
      const [px] = toPixel({ lon, lat: latMin });
      canvas.drawLine(px, vy, px, vy + vh - 1, lon === 0 ? eqCol : gratCol, 1);
    }
    for (let lat = Math.ceil(latMin / step) * step; lat <= latMax; lat += step) {
      const [, py] = toPixel({ lon: lonMin, lat });
      canvas.drawLine(vx, py, vx + vw - 1, py, lat === 0 ? eqCol : gratCol, 1);
    }
  }

  // Rivers & Mountain Spine Peak Chevrons
  if (opts.showHydrology !== false) {
    for (const rv of RIVERS) {
      const pts = rv.points.map(toPixel);
      const anyInside = rv.points.some(
        (p) => p.lon >= lonMin - 8 && p.lon <= lonMax + 8 && p.lat >= latMin - 8 && p.lat <= latMax + 8
      );
      if (!anyInside) continue;
      const smoothPts: Array<[number, number]> = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i]!;
        const b = pts[i + 1]!;
        const n = 6;
        for (let k = 0; k < n; k++) {
          const t = k / n;
          smoothPts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        }
      }
      smoothPts.push(pts[pts.length - 1]!);

      for (let i = 0; i < smoothPts.length - 1; i++) {
        const [x0, y0] = smoothPts[i]!;
        const [x1, y1] = smoothPts[i + 1]!;
        if (x0 < vx || x0 >= vx + vw || y0 < vy || y0 >= vy + vh) continue;
        const progress = i / Math.max(1, smoothPts.length - 1);
        const w = (1.1 + progress * 1.9) * rv.widthScale;
        const col: RGBA = rv.seasonalDry
          ? [206, 178, 118, 225]
          : lerpRgba([112, 214, 228, 240], inlandSeaCol, progress);
        if (rv.seasonalDry && i % 2 === 1) continue;
        canvas.drawLine(x0, y0, x1, y1, [18, 44, 62, 160], w + 1.4);
        canvas.drawLine(x0, y0, x1, y1, col, w);
      }
    }

    for (const sp of MOUNTAIN_SPINES) {
      for (const pt of sp.points) {
        if (pt.lon < lonMin + 1 || pt.lon > lonMax - 1 || pt.lat < latMin + 1 || pt.lat > latMax - 1) continue;
        const [px, py] = toPixel(pt);
        const sz = sp.peakElevationM > 4000 ? 7.0 : sp.peakElevationM > 2800 ? 5.6 : 4.4;
        const lit: RGBA = sp.isVolcanic ? [238, 134, 104, 235] : sp.isQuartz ? [234, 220, 248, 235] : [238, 234, 226, 225];
        const dark: RGBA = [34, 38, 50, 225];
        canvas.drawLine(px - sz, py + sz * 0.65, px, py - sz * 0.72, lit, 1.9);
        canvas.drawLine(px, py - sz * 0.72, px + sz, py + sz * 0.65, dark, 2.0);
      }
    }
  }

  return { toPixel };
}

export function drawOceanCurrentArrows(
  canvas: import('./atlasCanvas').AtlasCanvas,
  toPixel: (pt: GeoPoint) => [number, number]
): void {
  const col: RGBA = [138, 214, 226, 120];
  const paths: GeoPoint[][] = [
    // West-to-East prevailing ocean winds & currents
    [{ lon: -102, lat: 24 }, { lon: -82, lat: 22 }, { lon: -64, lat: 18 }],
    [{ lon: -96, lat: -18 }, { lon: -78, lat: -22 }, { lon: -58, lat: -26 }],
    [{ lon: 40, lat: -22 }, { lon: 58, lat: -16 }, { lon: 74, lat: -10 }],
    [{ lon: 146, lat: 18 }, { lon: 162, lat: 16 }, { lon: 174, lat: 18 }],
    // Drift-Kelp Gyre counter-clockwise oceanic gyre around R14 (-138, 4)
    [{ lon: -156, lat: 14 }, { lon: -138, lat: 20 }, { lon: -120, lat: 13 }],
    [{ lon: -120, lat: -6 }, { lon: -138, lat: -12 }, { lon: -156, lat: -5 }],
    // Southern Sub-Polar Current from Azure Sea toward Veshra (-120, -48)
    [{ lon: -32, lat: -44 }, { lon: -66, lat: -50 }, { lon: -96, lat: -52 }],
  ];

  for (const path of paths) {
    const pts = path.map(toPixel);
    canvas.drawPolyline(pts, col, 1.5, [6, 5]);
    const end = pts[pts.length - 1]!;
    const prev = pts[pts.length - 2]!;
    const ang = Math.atan2(end[1] - prev[1], end[0] - prev[0]);
    canvas.drawArrowHead(end[0], end[1], ang, 6, [172, 232, 240, 175]);
  }
}
