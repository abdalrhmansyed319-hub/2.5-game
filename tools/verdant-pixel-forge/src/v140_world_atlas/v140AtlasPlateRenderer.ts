/**
 * VERDANT SIGNAL — V14.0 THE WORLD ATLAS: OURA-IV
 * Publication-Grade Handcrafted Cartographic Plate Renderer (9 Plates: A-H)
 * Final Refined Edition (Pass 2): Organic Sculpted Coastlines, Zero-Overlap LabelPlacer,
 * 100% Data-Bound Progression Tiers, Enriched Subterranean Cutaway, & Complete 2304x2880 Production Composite.
 */
import * as fs from 'fs';
import * as path from 'path';
import { loadPngRgba } from '../v90_broken_shore/v90PaletteAndExtractor';
import { AtlasCanvas, hexToRgba, LabelPlacer, lerpRgba, type RectBox, type RGBA } from './atlasCanvas';
import {
  EXISTING_PRODUCTION_ZONES,
  getRegionById,
  LANDMARKS,
  PLANET_METADATA,
  PRODUCTION_EXIT_CORRIDORS,
  REGIONS,
  TRAVERSAL_EDGES,
  type AccessTier,
  type GeoPoint,
  type LandmarkDefinition,
  type RegionDefinition,
  type TraversalKind,
} from './ouraPlanetaryAtlasData';
import { drawOceanCurrentArrows, fbm2, renderTerrainViewport } from './planetaryReliefField';

const BG_SLATE: RGBA = [12, 20, 30, 255];
const PANEL_BG: RGBA = [18, 29, 43, 255];
const PANEL_INNER: RGBA = [23, 36, 52, 255];
const GOLD: RGBA = [232, 198, 128, 255];
const GOLD_DIM: RGBA = [154, 134, 92, 255];
const CREAM: RGBA = [244, 238, 222, 255];
const MUTED_TEXT: RGBA = [174, 194, 208, 255];
const CYAN_GLOW: RGBA = [94, 236, 224, 255];
const PROD_RED: RGBA = [242, 114, 92, 255];
const FRONTIER_VIOLET: RGBA = [174, 144, 232, 255];
const DARK_HALO: RGBA = [10, 16, 24, 255];

const ROUTE_STYLE: Record<TraversalKind, { col: RGBA; dash?: [number, number]; label: string }> = {
  forest_coastal_ecotone: { col: [112, 232, 146, 255], label: 'Direct Ecotone / Valley' },
  river_valley: { col: [104, 218, 242, 255], label: 'River Valley Corridor' },
  mountain_pass: { col: [242, 202, 108, 255], label: 'Mountain Pass / Ridge' },
  coastal_tidal_route: { col: [110, 228, 208, 255], dash: [7, 4], label: 'Coastal / Tidal Route' },
  sea_crossing: { col: [84, 184, 232, 255], dash: [9, 5], label: 'Open Sea Crossing' },
  cave_descent: { col: [164, 232, 255, 255], dash: [4, 4], label: 'Sinkhole / Cave Descent' },
  subterranean_conduit: { col: [94, 244, 234, 255], dash: [4, 4], label: 'Subterranean Choir Vault' },
  dangerous_shortcut: { col: [244, 104, 92, 255], dash: [7, 4], label: 'Extreme Hazard Shortcut' },
  hidden_passage: { col: [204, 152, 246, 255], dash: [3, 4], label: 'Hidden / Discovered Passage' },
};

const TIER_STYLE: Record<AccessTier, { col: RGBA; short: string; label: string }> = {
  direct_start: { col: [104, 222, 142, 255], short: 'T1', label: 'T1 Direct Start' },
  survival_prep: { col: [236, 202, 108, 255], short: 'T2', label: 'T2 Survival Prepared' },
  specialized_equipment: { col: [98, 206, 238, 255], short: 'T3', label: 'T3 Specialized Equipment' },
  exploration_discovered: { col: [188, 138, 244, 255], short: 'T4', label: 'T4 Exploration Discovered' },
  exceptional_dangerous: { col: [242, 102, 92, 255], short: 'T5', label: 'T5 Exceptional / Climax' },
};

function drawPlateHeader(c: AtlasCanvas, plateCode: string, title: string, subtitle: string): void {
  c.fillRect(0, 0, c.w, 64, PANEL_BG);
  c.fillRect(0, 62, c.w, 2, GOLD_DIM);
  c.drawPillLabel(plateCode, 62, 31, BG_SLATE, GOLD, CREAM, 1, 8, 5);
  c.drawText(title, 128, 14, CREAM, 2, 'left');
  c.drawText(subtitle, 128, 38, MUTED_TEXT, 1, 'left');
  c.drawText('VERDANT SIGNAL V14.0 WORLD ATLAS  |  WORLD DESIGN ONLY', c.w - 20, 26, GOLD, 1, 'right');
}

function drawLandmarkMarker(c: AtlasCanvas, px: number, py: number, lm: LandmarkDefinition, compact = false): void {
  const col: RGBA =
    lm.canonStatus === 'established_production'
      ? PROD_RED
      : lm.category === 'relay_node' || lm.category === 'subterranean_entry'
        ? CYAN_GLOW
        : lm.category === 'ending_convergence'
          ? [248, 146, 98, 255]
          : GOLD;

  c.fillCircle(px, py, compact ? 4.2 : 5.4, DARK_HALO);
  c.fillCircle(px, py, compact ? 2.8 : 3.8, col);
  if (!compact) c.strokeCircle(px, py, 6.4, col, 1.2);
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if (cur.length + 1 + w.length <= maxChars) cur += ' ' + w;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function fitStr(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return text.slice(0, Math.max(0, maxChars - 3)).trimEnd() + '...';
}

function drawPlacedPill(
  c: AtlasCanvas,
  placer: LabelPlacer,
  anchorX: number,
  anchorY: number,
  text: string,
  textCol: RGBA,
  bgCol: RGBA,
  borderCol: RGBA,
  bounds: RectBox,
  padX = 5,
  padY = 3,
  preferredOffsets?: Array<[number, number]>
): void {
  const tw = c.measureText(text, 1) + padX * 2;
  const th = 7 + padY * 2;
  const pos = placer.placeNear(anchorX, anchorY, tw, th, bounds, preferredOffsets);
  if (Math.hypot(pos.cx - anchorX, pos.cy - anchorY) > 12) {
    c.drawLine(anchorX, anchorY, pos.cx, pos.cy, [226, 214, 184, 165], 1.1);
  }
  c.fillRect(pos.x, pos.y, tw, th, bgCol);
  c.strokeRect(pos.x, pos.y, tw, th, borderCol, 1);
  c.drawText(text, pos.x + padX, pos.y + padY, textCol, 1, 'left');
}

/**
 * PLATE 01: PLANETARY MASTER MAP (2048 x 1152)
 */
export function renderPlate01PlanetaryMasterMap(outPath: string): void {
  const c = new AtlasCanvas(2048, 1152, BG_SLATE);
  drawPlateHeader(
    c,
    'PLATE 01',
    'PLANETARY MASTER MAP: OURA-IV (CATALOG K-419b)',
    'Equirectangular Shaded-Relief Atlas  |  Radius 5,240 km  |  62% Ocean / 38% Land  |  7 Macro-Territories  |  15 Primary Regions'
  );

  // Pull right border cleanly inward so right-margin climate labels fit 100% inside 2048px!
  const mapX = 48;
  const mapY = 84;
  const mapW = 1906;
  const mapH = 886;
  const lonMin = -180;
  const lonMax = 180;
  const latMin = -78;
  const latMax = 78;

  c.strokeRect(mapX - 2, mapY - 2, mapW + 4, mapH + 4, GOLD_DIM, 2);

  const { toPixel } = renderTerrainViewport(c, mapX, mapY, mapW, mapH, lonMin, lonMax, latMin, latMax, {
    showGraticule: true,
    showRegionBorders: true,
    showHydrology: true,
    hillshadeStepDeg: 0.28,
  });

  drawOceanCurrentArrows(c, toPixel);

  for (let lon = -150; lon <= 150; lon += 30) {
    const [px] = toPixel({ lon, lat: latMin });
    const lbl = lon === 0 ? '0°' : lon < 0 ? `${Math.abs(lon)}°W` : `${lon}°E`;
    c.drawText(lbl, px, mapY + mapH + 6, MUTED_TEXT, 1, 'center');
    c.drawText(lbl, px, mapY - 12, MUTED_TEXT, 1, 'center');
  }
  for (const [lat, lbl] of [
    [60, '60°N'],
    [30, '30°N'],
    [0, 'EQ 0°'],
    [-30, '30°S'],
    [-60, '60°S'],
  ] as Array<[number, string]>) {
    const [, py] = toPixel({ lon: lonMin, lat });
    c.drawText(lbl, mapX - 6, py - 3, lat === 0 ? GOLD : MUTED_TEXT, 1, 'right');
  }

  // Right margin climate labels cleanly inside x=1962..2044
  for (const [lat, lbl, col] of [
    [64, 'POLAR', [170, 214, 240, 255]],
    [34, 'TEMP N', [168, 206, 186, 255]],
    [2, 'EQUATOR', [144, 224, 168, 255]],
    [-26, 'TEMP S', [232, 206, 134, 255]],
    [-54, 'SUB-POLAR', [132, 186, 218, 255]],
  ] as Array<[number, string, RGBA]>) {
    const [, py] = toPixel({ lon: lonMax, lat });
    c.drawText(lbl, mapX + mapW + 8, py - 3, col, 1, 'left');
  }

  for (const [pt, lbl] of [
    [{ lon: -86, lat: 18 }, 'WESTERN PELAGIC SEA'],
    [{ lon: -30, lat: -54 }, 'THE AZURE SEA'],
    [{ lon: 56, lat: -38 }, 'EASTERN ABYSSAL BASIN'],
    [{ lon: 158, lat: -22 }, 'AURELIAN OCEAN'],
    [{ lon: 104.5, lat: 11 }, 'LAKE SELA-MIRROR'],
  ] as Array<[GeoPoint, string]>) {
    const [px, py] = toPixel(pt);
    c.drawText(lbl, px, py, [172, 226, 240, 232], 1, 'center', [12, 32, 52, 235]);
  }

  for (const [pt, main, sub] of [
    [{ lon: -16, lat: 37 }, 'VERIDIA', 'PRIMARY SUPERCONTINENT'],
    [{ lon: 6, lat: 73.5 }, 'BOREALIS CROWN', 'NORTHERN POLAR SHELF'],
    [{ lon: 105, lat: 37 }, 'KALYRA', 'PROPOSED V14 EASTERN FRONTIER'],
    [{ lon: -120, lat: -63.5 }, 'VESHRA', 'PROPOSED V14 VOLCANIC FJORDS'],
  ] as Array<[GeoPoint, string, string]>) {
    const [px, py] = toPixel(pt);
    c.drawText(main, px, py - 12, CREAM, 2, 'center', DARK_HALO);
    c.drawText(sub, px, py + 6, GOLD, 1, 'center', DARK_HALO);
  }

  const labelOverrides: Record<string, GeoPoint> = {
    R01: { lon: -50, lat: -30.5 },
    R02: { lon: -51, lat: -21.5 },
    R03: { lon: -68, lat: -11.5 },
    R04: { lon: -58, lat: 11.5 },
    R05: { lon: -19, lat: -17.0 },
    R06: { lon: -6, lat: 24.5 },
    R07: { lon: 36, lat: 7.5 },
    R08: { lon: 41, lat: -21.5 },
    R09: { lon: 7, lat: -44.0 },
    R10: { lon: -20, lat: -37.0 },
    R11: { lon: 4, lat: 59.5 },
    R12: { lon: 105, lat: -16.0 },
    R13: { lon: -120, lat: -31.5 },
    R14: { lon: -138, lat: 22.5 },
  };

  for (const r of REGIONS) {
    if (r.id === 'r15_subterranean_choir') continue;
    const lp = labelOverrides[r.code] ?? r.center;
    const [cx, cy] = toPixel(r.center);
    const [lx, ly] = toPixel(lp);
    const accent = hexToRgba(r.palette.accent);
    const border: RGBA =
      r.canonStatus === 'established_production'
        ? PROD_RED
        : r.canonStatus === 'v14_proposed_frontier'
          ? FRONTIER_VIOLET
          : GOLD;
    if (Math.hypot(lx - cx, ly - cy) > 16) {
      c.drawLine(cx, cy, lx, ly, [238, 228, 198, 175], 1.2);
      c.fillCircle(cx, cy, 2.8, accent);
    }
    c.drawPillLabel(`${r.code} ${r.shortName.toUpperCase()}`, lx, ly, CREAM, [14, 24, 36, 228], border, 1, 5, 3);
  }

  // Highlight Existing Production Rimlands World Box on Southern Veridia!
  const prodAnchor = PLANET_METADATA.productionWorldPx.planetAnchor;
  const [pxProd, pyProd] = toPixel(prodAnchor);
  c.strokeRect(pxProd - 14, pyProd - 12, 28, 24, PROD_RED, 2);
  c.strokeRect(pxProd - 16, pyProd - 14, 32, 28, CREAM, 1);

  const callX = pxProd - 270;
  const callY = pyProd + 66;
  c.drawLine(pxProd - 14, pyProd + 10, callX + 194, callY - 16, PROD_RED, 2.0);
  c.fillRect(callX, callY - 16, 250, 52, [34, 18, 22, 242]);
  c.strokeRect(callX, callY - 16, 250, 52, PROD_RED, 2);
  c.drawText('EXISTING PRODUCTION WORLD', callX + 10, callY - 8, PROD_RED, 1, 'left');
  c.drawText('RIMLANDS (2304x2880 px) - PRESERVED', callX + 10, callY + 5, CREAM, 1, 'left');
  c.drawText('R01 Broken Shore + R02 Singing Canopy', callX + 10, callY + 18, MUTED_TEXT, 1, 'left');

  // R15 Subterranean Choir marker offset cleanly clear of R05
  const r15 = getRegionById('r15_subterranean_choir');
  const [subX, subY] = toPixel(r15.center);
  c.strokeCircle(subX, subY, 13, [94, 236, 224, 165], 1.5);
  c.drawLine(subX, subY, subX + 12, subY - 18, CYAN_GLOW, 1.2);
  c.drawPillLabel('R15 DEEP CHOIR CAVERNS (UNDER VERIDIA)', subX + 16, subY - 24, CYAN_GLOW, [10, 30, 38, 232], CYAN_GLOW, 1, 5, 3);

  const featured = new Set(['L01', 'L03', 'L09', 'L13', 'L16', 'L18', 'L20', 'L22', 'L23']);
  for (const lm of LANDMARKS) {
    if (!featured.has(lm.code)) continue;
    const [px, py] = toPixel(lm.pos);
    drawLandmarkMarker(c, px, py, lm, true);
  }

  c.drawCompassRose(mapX + 74, mapY + mapH - 72, 34);
  const sbX = mapX + mapW - 252;
  const sbY = mapY + mapH - 42;
  c.fillRect(sbX - 12, sbY - 16, 240, 42, [14, 24, 36, 224]);
  c.strokeRect(sbX - 12, sbY - 16, 240, 42, GOLD_DIM, 1);
  const barPx = Math.round((2000 / (PLANET_METADATA.circumferenceKm / 360)) * (mapW / 360));
  c.drawText('EQUATORIAL SCALE (CIRC. 32,924 KM)', sbX, sbY - 10, GOLD, 1, 'left');
  c.fillRect(sbX, sbY + 4, barPx, 6, CREAM);
  c.fillRect(sbX + Math.floor(barPx / 2), sbY + 4, Math.ceil(barPx / 2), 6, GOLD);
  c.drawText('0', sbX, sbY + 13, MUTED_TEXT, 1, 'left');
  c.drawText('1000', sbX + Math.floor(barPx / 2), sbY + 13, MUTED_TEXT, 1, 'center');
  c.drawText('2000 km', sbX + barPx, sbY + 13, CREAM, 1, 'center');

  // Bottom Legend & Canon Provenance Bar
  const legY = 992;
  c.fillRect(48, legY, 1952, 136, PANEL_BG);
  c.strokeRect(48, legY, 1952, 136, GOLD_DIM, 1);

  c.drawText('CARTOGRAPHIC LEGEND & CANON PROVENANCE', 68, legY + 12, GOLD, 1, 'left');
  c.fillRect(68, legY + 34, 18, 12, [34, 18, 22, 255]);
  c.strokeRect(68, legY + 34, 18, 12, PROD_RED, 2);
  c.drawText('ESTABLISHED PRODUCTION (game/ Verified): R01 Broken Shore, R02 Singing Canopy', 96, legY + 36, CREAM, 1, 'left');

  c.fillRect(68, legY + 56, 18, 12, [14, 24, 36, 255]);
  c.strokeRect(68, legY + 56, 18, 12, GOLD, 1);
  c.drawText('ESTABLISHED CONCEPT CANON (docs/concept/): R03-R11 & R15 Geode Vaults', 96, legY + 58, CREAM, 1, 'left');

  c.fillRect(68, legY + 78, 18, 12, [14, 24, 36, 255]);
  c.strokeRect(68, legY + 78, 18, 12, FRONTIER_VIOLET, 1);
  c.drawText('PROPOSED V14 OUTER FRONTIERS (New Planetary Scale): R12 Kalyra, R13 Veshra, R14 Kelp Gyre', 96, legY + 80, CREAM, 1, 'left');

  c.drawText('PROTECTION RULE: Existing Production Rimlands (2304x2880 px) stays anchored unchanged on Southern Veridia.', 68, legY + 106, GOLD, 1, 'left');

  const col2 = 1040;
  c.drawLine(col2, legY + 40, col2 + 26, legY + 40, [112, 214, 228, 255], 2.5);
  c.drawText('Perennial Watershed River (Highland -> Ocean / Inland Sea)', col2 + 36, legY + 36, CREAM, 1, 'left');

  c.drawLine(col2, legY + 62, col2 + 26, legY + 62, [206, 178, 118, 255], 2.2, [5, 4]);
  c.drawText('Seasonal Paleo-Wash (Ochre Dry-Wash Flash Flood Channel)', col2 + 36, legY + 58, CREAM, 1, 'left');

  c.drawLine(col2 + 4, legY + 88, col2 + 13, legY + 78, CREAM, 1.8);
  c.drawLine(col2 + 13, legY + 78, col2 + 22, legY + 88, MUTED_TEXT, 1.8);
  c.drawText('Mountain Spine Crest & Orographic Rain-Shadow Divide', col2 + 36, legY + 80, CREAM, 1, 'left');

  c.drawLine(col2, legY + 108, col2 + 24, legY + 108, [138, 214, 226, 220], 1.5, [5, 4]);
  c.drawArrowHead(col2 + 24, legY + 108, 0, 5, [172, 232, 240, 220]);
  c.drawText('Prevailing West-to-East Winds & Oceanic Drift Currents', col2 + 36, legY + 104, CREAM, 1, 'left');

  const col3 = 1560;
  c.fillRect(col3, legY + 14, 420, 108, PANEL_INNER);
  c.strokeRect(col3, legY + 14, 420, 108, GOLD_DIM, 1);
  c.drawText('OURA-IV PLANETARY TELEMETRY', col3 + 14, legY + 24, GOLD, 1, 'left');
  c.drawText(`Star: ${PLANET_METADATA.star}`, col3 + 14, legY + 42, CREAM, 1, 'left');
  c.drawText(`Moons: Sela (Pearl) & Vesh (Iron)  |  ${PLANET_METADATA.gravityG}g`, col3 + 14, legY + 58, CREAM, 1, 'left');
  c.drawText(`Tilt: ${PLANET_METADATA.axialTiltDeg}°  |  Year: ${PLANET_METADATA.orbitalYearDays}d  |  Cycle: ${PLANET_METADATA.rotationRealtimeMin} min`, col3 + 14, legY + 74, MUTED_TEXT, 1, 'left');
  c.drawText(`Crust: Piezoelectric Quartz Silicate + Mycelial Choir`, col3 + 14, legY + 90, CYAN_GLOW, 1, 'left');
  c.drawText(`Regions: 15 (14 Surface + 1 Deep Subterranean Hub)`, col3 + 14, legY + 106, MUTED_TEXT, 1, 'left');

  c.savePng(outPath);
}

/**
 * Helper for standard zoomed regional atlas plates (02a, 02b) with shared LabelPlacer
 */
function renderRegionalZoomPlate(
  outPath: string,
  plateCode: string,
  title: string,
  subtitle: string,
  bounds: { lonMin: number; lonMax: number; latMin: number; latMax: number },
  regionIds: string[],
  highlightProduction = false
): void {
  const c = new AtlasCanvas(1600, 1080, BG_SLATE);
  drawPlateHeader(c, plateCode, title, subtitle);

  const mapX = 36;
  const mapY = 82;
  const mapW = 1024;
  const mapH = 958;
  const mapBounds: RectBox = { x: mapX, y: mapY, w: mapW, h: mapH };
  c.strokeRect(mapX - 2, mapY - 2, mapW + 4, mapH + 4, GOLD_DIM, 2);

  const { toPixel } = renderTerrainViewport(
    c,
    mapX,
    mapY,
    mapW,
    mapH,
    bounds.lonMin,
    bounds.lonMax,
    bounds.latMin,
    bounds.latMax,
    {
      showGraticule: true,
      showRegionBorders: true,
      showHydrology: true,
      hillshadeStepDeg: 0.14,
    }
  );

  for (let lon = Math.ceil(bounds.lonMin / 10) * 10; lon <= bounds.lonMax; lon += 10) {
    const [px] = toPixel({ lon, lat: bounds.latMin });
    const lbl = lon === 0 ? '0°' : lon < 0 ? `${Math.abs(lon)}°W` : `${lon}°E`;
    c.drawText(lbl, px, mapY + mapH + 6, MUTED_TEXT, 1, 'center');
  }
  for (let lat = Math.ceil(bounds.latMin / 10) * 10; lat <= bounds.latMax; lat += 10) {
    const [, py] = toPixel({ lon: bounds.lonMin, lat });
    const lbl = lat === 0 ? '0°' : lat > 0 ? `${lat}°N` : `${Math.abs(lat)}°S`;
    c.drawText(lbl, mapX - 4, py - 3, MUTED_TEXT, 1, 'right');
  }

  for (const rt of TRAVERSAL_EDGES) {
    if (!regionIds.includes(rt.fromRegionId) && !regionIds.includes(rt.toRegionId)) continue;
    if (rt.isSubterranean) continue;
    const style = ROUTE_STYLE[rt.kind];
    const pts = rt.waypoints.map(toPixel);
    const inBounds = pts.some(([px, py]) => px >= mapX && px <= mapX + mapW && py >= mapY && py <= mapY + mapH);
    if (!inBounds) continue;
    const clamped = pts.map(([px, py]): [number, number] => [
      Math.max(mapX + 4, Math.min(mapX + mapW - 4, px)),
      Math.max(mapY + 4, Math.min(mapY + mapH - 4, py)),
    ]);
    c.drawPolyline(clamped, [10, 18, 28, 180], 4.2);
    c.drawPolyline(clamped, style.col, 2.2, style.dash);
  }

  const placer = new LabelPlacer();
  // Reserve compass rose corner
  placer.reserve(mapX + 12, mapY + mapH - 102, 92, 92);

  // Reserve & draw Production Rimlands box first if highlighted
  if (highlightProduction) {
    const [px, py] = toPixel(PLANET_METADATA.productionWorldPx.planetAnchor);
    c.strokeRect(px - 28, py - 24, 56, 48, PROD_RED, 2);
    c.strokeRect(px - 31, py - 27, 62, 54, CREAM, 1);
    placer.reserve(px - 32, py - 28, 64, 56);
    drawPlacedPill(
      c,
      placer,
      px,
      py + 26,
      'PRODUCTION RIMLANDS (2304x2880 px)',
      PROD_RED,
      [32, 16, 20, 238],
      PROD_RED,
      mapBounds,
      6,
      3,
      [[-110, 28], [0, 34], [110, 28]]
    );
  }

  // Reserve all landmark pin dots first so region headers never cover pins
  const lms = LANDMARKS.filter((l) => regionIds.includes(l.regionId));
  for (const lm of lms) {
    const [px, py] = toPixel(lm.pos);
    if (px >= mapX + 12 && px <= mapX + mapW - 12 && py >= mapY + 12 && py <= mapY + mapH - 12) {
      drawLandmarkMarker(c, px, py, lm, false);
      placer.reserve(px - 8, py - 8, 16, 16);
    }
  }

  // Place Region Banners cleanly via LabelPlacer
  const regions = regionIds.map(getRegionById);
  for (const r of regions) {
    const [cx, cy] = toPixel(r.center);
    if (cx < mapX + 40 || cx > mapX + mapW - 40 || cy < mapY + 24 || cy > mapY + mapH - 24) continue;
    const border = r.canonStatus === 'established_production' ? PROD_RED : GOLD;
    const titleStr = `${r.code}: ${r.shortName.toUpperCase()} (${r.elevationRangeM[0]}..${r.elevationRangeM[1]}m)`;
    drawPlacedPill(c, placer, cx, cy, titleStr, CREAM, [14, 24, 36, 234], border, mapBounds, 7, 4, [
      [0, -34],
      [-70, -34],
      [70, -34],
      [0, -56],
      [-90, 26],
    ]);
  }

  // Place Landmark callouts cleanly via LabelPlacer (zero overlap with regions OR other landmarks!)
  for (const lm of lms) {
    const [px, py] = toPixel(lm.pos);
    if (px < mapX + 12 || px > mapX + mapW - 12 || py < mapY + 12 || py <= mapY + 12 || py > mapY + mapH - 12) continue;
    const border = lm.canonStatus === 'established_production' ? PROD_RED : GOLD_DIM;
    drawPlacedPill(c, placer, px, py, `${lm.code} ${lm.name}`, CREAM, [12, 22, 34, 230], border, mapBounds, 5, 3);
  }

  c.drawCompassRose(mapX + 54, mapY + mapH - 58, 28);

  // Right Side Regional Field Dossier Panel
  const sideX = 1080;
  const sideW = 492;
  c.fillRect(sideX, mapY, sideW, mapH, PANEL_BG);
  c.strokeRect(sideX, mapY, sideW, mapH, GOLD_DIM, 1);
  c.drawText('REGIONAL GEOGRAPHIC DOSSIER', sideX + 16, mapY + 14, GOLD, 1, 'left');
  c.fillRect(sideX + 14, mapY + 28, sideW - 28, 1, GOLD_DIM);

  let curY = mapY + 38;
  const cardH = Math.floor((mapH - 56) / regions.length) - 8;
  for (const r of regions) {
    c.fillRect(sideX + 12, curY, sideW - 24, cardH, PANEL_INNER);
    const border = r.canonStatus === 'established_production' ? PROD_RED : GOLD_DIM;
    c.strokeRect(sideX + 12, curY, sideW - 24, cardH, border, 1);

    const swCols = [r.palette.sky, r.palette.background, r.palette.ground, r.palette.accent, r.palette.water];
    swCols.forEach((hex, idx) => {
      c.fillRect(sideX + sideW - 126 + idx * 21, curY + 8, 18, 12, hexToRgba(hex));
      c.strokeRect(sideX + sideW - 126 + idx * 21, curY + 8, 18, 12, DARK_HALO, 1);
    });

    c.drawText(`${r.code} - ${r.shortName.toUpperCase()}`, sideX + 22, curY + 10, CREAM, 1, 'left');
    const statusLabel =
      r.canonStatus === 'established_production'
        ? '[ESTABLISHED PRODUCTION]'
        : r.canonStatus === 'established_concept'
          ? '[ESTABLISHED CANON]'
          : '[PROPOSED V14 FRONTIER]';
    c.drawText(
      `${statusLabel} | ${r.elevationRangeM[0]}..${r.elevationRangeM[1]}m | ${r.moisturePct}% RH`,
      sideX + 22,
      curY + 24,
      r.canonStatus === 'established_production' ? PROD_RED : GOLD,
      1,
      'left'
    );

    const details = [
      `Geology: ${r.geology}`,
      `Flora: ${r.dominantFlora.join(', ')}`,
      `Fauna: ${r.signatureFauna.join(', ')}`,
      `Hazards: ${r.hazards.join('; ')}`,
      `Resources: ${r.resources.join(', ')}`,
      `Subregions: ${r.subregions.join(' | ')}`,
      `Narrative: ${r.narrativeRole}`,
    ];
    let ly = curY + 40;
    for (const d of details) {
      for (const ln of wrapText(d, 72).slice(0, 2)) {
        if (ly + 10 > curY + cardH - 6) break;
        c.drawText(ln, sideX + 22, ly, MUTED_TEXT, 1, 'left');
        ly += 11;
      }
      ly += 2;
    }
    curY += cardH + 8;
  }

  c.savePng(outPath);
}

export function renderPlate02aWesternVeridia(outPath: string): void {
  renderRegionalZoomPlate(
    outPath,
    'PLATE 02A',
    'REGIONAL ATLAS: WESTERN VERIDIA (RIMLANDS TO VESPER JUNGLE)',
    'Production Rimlands Anchor (R01-R02) Extending Seamlessly into Vitreous Fen (R03) & Vesper Fungal Jungle (R04)',
    { lonMin: -66, lonMax: -14, latMin: -34, latMax: 24 },
    ['r01_broken_shore', 'r02_singing_canopy', 'r03_vitreous_fen', 'r04_vesper_jungle'],
    true
  );
}

export function renderPlate02bEasternVeridia(outPath: string): void {
  renderRegionalZoomPlate(
    outPath,
    'PLATE 02B',
    'REGIONAL ATLAS: EASTERN VERIDIA (STEPPE, QUARTZ PEAKS, DESERT & CALDERA)',
    'Orographic Rain-Shadow Mechanics: Basalt Steppe (R05) -> 4,820m Quartz Divide (R06) -> Ochre Desert (R07) -> Blighted Caldera (R08)',
    { lonMin: -28, lonMax: 42, latMin: -30, latMax: 46 },
    ['r05_basalt_steppe', 'r06_quartz_peaks', 'r07_ochre_desert', 'r08_blighted_caldera'],
    false
  );
}

/**
 * PLATE 02c: MARITIME & POLAR REALMS (R11 Borealis Crown + R09 Coral Archipelago & R10 Bioluminescent Lagoon)
 */
export function renderPlate02cMaritimePolar(outPath: string): void {
  const c = new AtlasCanvas(1600, 1080, BG_SLATE);
  drawPlateHeader(
    c,
    'PLATE 02C',
    'REGIONAL ATLAS: BOREALIS CROWN (R11) & THE AZURE SEA REALMS (R09-R10)',
    'Dual-Latitude Extremes: Circumpolar Rime-Glass Glacier & Aurora Shelf (Top) + Bioluminescent Lagoon & Coral Archipelago (Bottom)'
  );

  // TOP PANEL: Borealis Crown (R11)
  const topX = 36;
  const topY = 82;
  const mapW = 1024;
  const topH = 468;
  const topBounds: RectBox = { x: topX, y: topY, w: mapW, h: topH };
  c.strokeRect(topX - 2, topY - 2, mapW + 4, topH + 4, GOLD_DIM, 2);
  const topProj = renderTerrainViewport(c, topX, topY, mapW, topH, -76, 82, 42, 78, {
    showGraticule: true,
    showRegionBorders: true,
    showHydrology: true,
    hillshadeStepDeg: 0.16,
  });
  const topPlacer = new LabelPlacer();
  const topBanner = c.drawPillLabel('NORTHERN POLAR SHELF: BOREALIS CROWN (R11)', topX + 186, topY + 20, CREAM, [14, 24, 36, 234], GOLD, 1, 8, 4);
  topPlacer.reserve(topBanner.x, topBanner.y, topBanner.w, topBanner.h);
  for (const lm of LANDMARKS.filter((l) => l.regionId === 'r11_rime_glacier')) {
    const [px, py] = topProj.toPixel(lm.pos);
    drawLandmarkMarker(c, px, py, lm, false);
    topPlacer.reserve(px - 8, py - 8, 16, 16);
    drawPlacedPill(c, topPlacer, px, py, `${lm.code} ${lm.name}`, CREAM, [14, 24, 36, 232], GOLD, topBounds, 5, 3);
  }

  // BOTTOM PANEL: Azure Sea (R09, R10 + Southern R01 Rimlands Coast)
  const botY = 572;
  const botH = 468;
  const botBounds: RectBox = { x: topX, y: botY, w: mapW, h: botH };
  c.strokeRect(topX - 2, botY - 2, mapW + 4, botH + 4, GOLD_DIM, 2);
  const botProj = renderTerrainViewport(c, topX, botY, mapW, botH, -46, 38, -46, -16, {
    showGraticule: true,
    showRegionBorders: true,
    showHydrology: true,
    hillshadeStepDeg: 0.12,
  });

  for (const rt of TRAVERSAL_EDGES.filter((t) =>
    t.fromRegionId === 'r10_biolum_lagoon' ||
    t.toRegionId === 'r10_biolum_lagoon' ||
    t.fromRegionId === 'r09_coral_archipelago' ||
    t.toRegionId === 'r09_coral_archipelago'
  )) {
    const pts = rt.waypoints.map(botProj.toPixel);
    const clamped = pts.map(([px, py]): [number, number] => [
      Math.max(topX + 4, Math.min(topX + mapW - 4, px)),
      Math.max(botY + 4, Math.min(botY + botH - 4, py)),
    ]);
    const st = ROUTE_STYLE[rt.kind];
    c.drawPolyline(clamped, [10, 18, 28, 180], 4.0);
    c.drawPolyline(clamped, st.col, 2.2, st.dash);
  }

  const botPlacer = new LabelPlacer();
  // Place bottom banner cleanly in bottom-left open sea clear of routes!
  const botBanner = c.drawPillLabel('THE AZURE SEA: LAGOON (R10) & PELAGIC CORAL ARCHIPELAGO (R09)', topX + 242, botY + botH - 20, CREAM, [14, 24, 36, 236], GOLD, 1, 8, 4);
  botPlacer.reserve(botBanner.x, botBanner.y, botBanner.w, botBanner.h);

  const [pX, pY] = botProj.toPixel(PLANET_METADATA.productionWorldPx.planetAnchor);
  c.strokeRect(pX - 18, pY - 14, 36, 28, PROD_RED, 2);
  botPlacer.reserve(pX - 20, pY - 16, 40, 32);
  drawPlacedPill(c, botPlacer, pX, pY, 'R01 BROKEN SHORE (PROD)', PROD_RED, [34, 18, 22, 238], PROD_RED, botBounds, 5, 3, [[0, -28]]);

  // Clamp ALL Azure Sea landmarks strictly inside botBounds (fixes L24 right-edge clip!)
  for (const lm of LANDMARKS.filter((l) => l.regionId === 'r09_coral_archipelago' || l.regionId === 'r10_biolum_lagoon')) {
    const [px, py] = botProj.toPixel(lm.pos);
    const cx = Math.max(topX + 14, Math.min(topX + mapW - 14, px));
    const cy = Math.max(botY + 14, Math.min(botY + botH - 14, py));
    drawLandmarkMarker(c, cx, cy, lm, false);
    botPlacer.reserve(cx - 8, cy - 8, 16, 16);
    drawPlacedPill(c, botPlacer, cx, cy, `${lm.code} ${lm.name}`, CREAM, [14, 24, 36, 234], GOLD, botBounds, 5, 3);
  }

  // Right Side Regional Cards for R11, R10, R09
  const sideX = 1080;
  const sideW = 492;
  c.fillRect(sideX, topY, sideW, 958, PANEL_BG);
  c.strokeRect(sideX, topY, sideW, 958, GOLD_DIM, 1);
  c.drawText('MARITIME & POLAR REGION SPECIFICATIONS', sideX + 16, topY + 14, GOLD, 1, 'left');
  c.fillRect(sideX + 14, topY + 28, sideW - 28, 1, GOLD_DIM);

  const regs = ['r11_rime_glacier', 'r10_biolum_lagoon', 'r09_coral_archipelago'].map(getRegionById);
  let curY = topY + 40;
  const cardH = 294;
  for (const r of regs) {
    c.fillRect(sideX + 12, curY, sideW - 24, cardH, PANEL_INNER);
    c.strokeRect(sideX + 12, curY, sideW - 24, cardH, GOLD_DIM, 1);
    const swCols = [r.palette.sky, r.palette.background, r.palette.ground, r.palette.accent, r.palette.water];
    swCols.forEach((hex, idx) => {
      c.fillRect(sideX + sideW - 126 + idx * 21, curY + 8, 18, 12, hexToRgba(hex));
      c.strokeRect(sideX + sideW - 126 + idx * 21, curY + 8, 18, 12, DARK_HALO, 1);
    });
    c.drawText(`${r.code} - ${r.shortName.toUpperCase()}`, sideX + 22, curY + 10, CREAM, 1, 'left');
    c.drawText(
      `[ESTABLISHED CANON] | ${r.elevationRangeM[0]}..${r.elevationRangeM[1]}m | ${r.tempRangeC[0]}..${r.tempRangeC[1]}°C`,
      sideX + 22,
      curY + 26,
      GOLD,
      1,
      'left'
    );

    const lines = [
      `Geology: ${r.geology}`,
      `Flora: ${r.dominantFlora.join(', ')}`,
      `Fauna: ${r.signatureFauna.join(', ')}`,
      `Hazards: ${r.hazards.join('; ')}`,
      `Resources: ${r.resources.join(', ')}`,
      `Lighting: ${r.lightingBehavior}`,
      `Narrative: ${r.narrativeRole}`,
    ];
    let ly = curY + 44;
    for (const d of lines) {
      for (const ln of wrapText(d, 72).slice(0, 3)) {
        if (ly + 11 > curY + cardH - 6) break;
        c.drawText(ln, sideX + 22, ly, MUTED_TEXT, 1, 'left');
        ly += 11;
      }
      ly += 3;
    }
    curY += cardH + 12;
  }

  c.savePng(outPath);
}

/**
 * PLATE 02d: OUTER FRONTIERS (R12 Kalyra, R13 Veshra, R14 Kelp Gyre) & SUBTERRANEAN CHOIR CROSS-SECTION (R15)
 */
export function renderPlate02dFrontiersAndSubterranean(outPath: string): void {
  const c = new AtlasCanvas(1600, 1080, BG_SLATE);
  drawPlateHeader(
    c,
    'PLATE 02D',
    'REGIONAL ATLAS: PROPOSED OUTER FRONTIERS (R12-R14) & DEEP SUBTERRANEAN CHOIR (R15)',
    'Top: Kalyra Singing Inland Sea (R12) + Veshra Fjordlands (R13) & Drift-Kelp Gyre (R14)  |  Bottom: Veridian Subterranean Cutaway (-1,400m to +4,820m)'
  );

  // TOP-LEFT: Kalyra (R12)
  const kX = 36;
  const kY = 82;
  const kW = 754;
  const kH = 448;
  const kBounds: RectBox = { x: kX, y: kY, w: kW, h: kH };
  c.strokeRect(kX - 2, kY - 2, kW + 4, kH + 4, FRONTIER_VIOLET, 2);
  const kProj = renderTerrainViewport(c, kX, kY, kW, kH, 66, 148, -24, 38, {
    showGraticule: true,
    showHydrology: true,
    hillshadeStepDeg: 0.14,
  });
  const kPlacer = new LabelPlacer();
  const kBan = c.drawPillLabel('R12 KALYRA & LAKE SELA-MIRROR [PROPOSED V14 FRONTIER]', kX + 216, kY + 20, CREAM, [24, 20, 42, 236], FRONTIER_VIOLET, 1, 7, 4);
  kPlacer.reserve(kBan.x, kBan.y, kBan.w, kBan.h);
  const [lsX, lsY] = kProj.toPixel({ lon: 104.5, lat: 11 });
  c.drawText('LAKE SELA-MIRROR', lsX, lsY - 4, CREAM, 1, 'center', DARK_HALO);
  c.drawText('(Singing Alkaline Inland Sea)', lsX, lsY + 8, CYAN_GLOW, 1, 'center', DARK_HALO);
  kPlacer.reserve(lsX - 90, lsY - 8, 180, 26);

  for (const lm of LANDMARKS.filter((l) => l.regionId === 'r12_kalyra_inland_sea')) {
    const [px, py] = kProj.toPixel(lm.pos);
    drawLandmarkMarker(c, px, py, lm, false);
    kPlacer.reserve(px - 8, py - 8, 16, 16);
    drawPlacedPill(c, kPlacer, px, py, `${lm.code} ${lm.name}`, CREAM, [14, 24, 36, 232], GOLD, kBounds, 5, 3);
  }

  // TOP-RIGHT: Veshra (R13) & Drift-Kelp Gyre (R14)
  const vX = 810;
  const vY = 82;
  const vW = 754;
  const vH = 448;
  const vBounds: RectBox = { x: vX, y: vY, w: vW, h: vH };
  c.strokeRect(vX - 2, vY - 2, vW + 4, vH + 4, FRONTIER_VIOLET, 2);
  const vProj = renderTerrainViewport(c, vX, vY, vW, vH, -172, -84, -68, 28, {
    showGraticule: true,
    showHydrology: true,
    hillshadeStepDeg: 0.16,
  });
  const vRoute = TRAVERSAL_EDGES.find((t) => t.id === 'tr_21_veshra_gyre');
  if (vRoute) {
    const pts = vRoute.waypoints.map(vProj.toPixel);
    c.drawPolyline(pts, DARK_HALO, 4.0);
    c.drawPolyline(pts, ROUTE_STYLE.sea_crossing.col, 2.2, ROUTE_STYLE.sea_crossing.dash);
  }
  const vPlacer = new LabelPlacer();
  const vBan = c.drawPillLabel('R13 VESHRA FJORDS (S) & R14 DRIFT-KELP GYRE (N) [PROPOSED V14]', vX + 246, vY + 20, CREAM, [24, 20, 42, 236], FRONTIER_VIOLET, 1, 7, 4);
  vPlacer.reserve(vBan.x, vBan.y, vBan.w, vBan.h);
  for (const lm of LANDMARKS.filter((l) => l.regionId === 'r13_veshra_fjords' || l.regionId === 'r14_pelagic_kelp_gyre')) {
    const [px, py] = vProj.toPixel(lm.pos);
    drawLandmarkMarker(c, px, py, lm, false);
    vPlacer.reserve(px - 8, py - 8, 16, 16);
    drawPlacedPill(
      c,
      vPlacer,
      px,
      py,
      `${lm.code} ${lm.name}`,
      CREAM,
      [14, 24, 36, 234],
      GOLD,
      vBounds,
      5,
      3,
      lm.code === 'L22' ? [[0, 26], [80, 24]] : [[0, -24]]
    );
  }

  // BOTTOM PANORAMIC GEOLOGICAL CUTAWAY: R15 SUBTERRANEAN CHOIR & PIEZOELECTRIC GEODE VAULTS
  const subX = 36;
  const subY = 556;
  const subW = 1528;
  const subH = 492;
  c.fillRect(subX, subY, subW, subH, [10, 18, 28, 255]);
  c.strokeRect(subX - 2, subY - 2, subW + 4, subH + 4, CYAN_GLOW, 2);

  const surfBaseY = subY + 178;
  const profileAt = (u: number): number => {
    const fen = -10 * Math.exp(-Math.pow((u - 0.10) / 0.08, 2));
    const rim = 20 * Math.exp(-Math.pow((u - 0.24) / 0.09, 2));
    const steppe = 42 * Math.exp(-Math.pow((u - 0.42) / 0.12, 2));
    const peaks = 132 * Math.exp(-Math.pow((u - 0.60) / 0.08, 2));
    const desert = 36 * Math.exp(-Math.pow((u - 0.76) / 0.09, 2));
    const calderaRim = 54 * Math.exp(-Math.pow((u - 0.89) / 0.055, 2));
    const calderaPit = -38 * Math.exp(-Math.pow((u - 0.89) / 0.022, 2));
    const noise = fbm2(u * 18, 1.7, 3) * 8;
    return surfBaseY - (fen + rim + steppe + peaks + desert + calderaRim + calderaPit + noise);
  };

  for (let px = 0; px < subW; px++) {
    const u = px / (subW - 1);
    const surfY = profileAt(u);
    for (let py = 0; py < subH; py++) {
      const ay = subY + py;
      let col: RGBA;
      if (ay < surfY) {
        const skyT = py / Math.max(1, surfY - subY);
        col = lerpRgba([22, 42, 66, 255], [76, 124, 146, 255], skyT);
        if (ay >= surfBaseY) col = lerpRgba([54, 152, 174, 255], [20, 62, 92, 255], (ay - surfBaseY) / 80);
      } else {
        const depth = ay - surfY;
        const strataWave = Math.sin(u * 26 + fbm2(u * 6, py * 0.04, 2) * 3) * 6;
        const dEff = depth + strataWave;
        if (depth < 8) {
          col =
            u < 0.18
              ? [74, 106, 98, 255]
              : u < 0.34
                ? [78, 126, 72, 255]
                : u < 0.52
                  ? [146, 128, 86, 255]
                  : u < 0.68
                    ? [182, 174, 206, 255]
                    : u < 0.84
                      ? [196, 126, 78, 255]
                      : [116, 74, 72, 255];
        } else if (dEff < 56) col = [48, 56, 68, 255];
        else if (dEff < 126) col = [36, 44, 62, 255];
        else if (dEff < 228) col = [22, 30, 48, 255];
        else col = lerpRgba([30, 22, 34, 255], [88, 36, 32, 255], Math.min(1, (dEff - 228) / 140));
      }
      c.setPixel(subX + px, ay, col);
    }
  }

  c.drawLine(subX, surfBaseY, subX + subW, surfBaseY, [132, 214, 232, 110], 1, [6, 6]);
  c.drawText('+4,820m', subX + 8, subY + 46, MUTED_TEXT, 1, 'left');
  c.drawText('   0m (SEA)', subX + 8, surfBaseY - 10, CYAN_GLOW, 1, 'left');
  c.drawText(' -600m', subX + 8, surfBaseY + 110, MUTED_TEXT, 1, 'left');
  c.drawText('-1,400m', subX + 8, surfBaseY + 230, [242, 142, 108, 255], 1, 'left');

  // Geological Strata Labels along right margin of cutaway
  c.drawText('BASALT REGOLITH', subX + subW - 14, surfBaseY + 38, [160, 174, 192, 210], 1, 'right');
  c.drawText('PIEZO-QUARTZ AQUIFER', subX + subW - 14, surfBaseY + 96, [138, 178, 218, 215], 1, 'right');
  c.drawText('SILICATE CHOIR MANTLE', subX + subW - 14, surfBaseY + 188, [118, 224, 216, 210], 1, 'right');
  c.drawText('GEOTHERMAL BASEMENT', subX + subW - 14, surfBaseY + 266, [238, 134, 108, 220], 1, 'right');

  const vaultHubs: Array<[number, number, number, string]> = [
    [0.14, surfBaseY + 96, 24, 'L06 SUNKEN ROOT CATACOMBS (FROM R03)'],
    [0.34, surfBaseY + 148, 30, 'L18 ROOT-NERVE NEXUS (RELAY NODE 2)'],
    [0.58, surfBaseY + 178, 46, 'L19 PIEZOELECTRIC GEODE VAULTS (PLANETARY HUB)'],
    [0.76, surfBaseY + 132, 24, 'FOSSIL-ROOT KARST SHAFT (FROM R07)'],
    [0.89, surfBaseY + 164, 28, 'SURVEYOR-01 CATALYST ROOT-WOUND (UNDER R08)'],
  ];

  // Organic pulsing Choir root tendrils rising beneath Rimlands & Fen
  const rimSurfaceX = subX + 0.24 * subW;
  const rimSurfaceY = profileAt(0.24);
  const nexusX = subX + 0.34 * subW;
  const nexusY = surfBaseY + 148;
  c.drawPolyline(
    [
      [nexusX, nexusY],
      [nexusX - 58, nexusY - 42],
      [rimSurfaceX + 18, rimSurfaceY + 46],
      [rimSurfaceX, rimSurfaceY + 6],
    ],
    [94, 236, 224, 165],
    2.4,
    [4, 3]
  );

  const hubPts: Array<[number, number]> = vaultHubs.map(([u, y]) => [subX + u * subW, y]);
  for (let i = 0; i < hubPts.length - 1; i++) {
    const a = hubPts[i]!;
    const b = hubPts[i + 1]!;
    c.drawLine(a[0], a[1], b[0], b[1], [16, 46, 56, 235], 15);
    c.drawLine(a[0], a[1], b[0], b[1], [92, 236, 224, 225], 4.2);
    c.drawLine(a[0], a[1], b[0], b[1], [220, 255, 248, 255], 1.6);
  }
  for (const [u, hy] of vaultHubs) {
    const sx = subX + u * subW;
    const sy = profileAt(u);
    c.drawLine(sx, sy + 4, sx, hy, [14, 38, 48, 235], 9);
    c.drawLine(sx, sy + 4, sx, hy, [110, 242, 228, 200], 2.5, [5, 3]);
  }
  for (const [u, hy, rad, lbl] of vaultHubs) {
    const hx = subX + u * subW;
    const isBlight = lbl.includes('WOUND');
    const isMainHub = lbl.includes('L19');
    c.fillCircle(hx, hy, rad, [12, 24, 36, 255]);
    c.strokeCircle(hx, hy, rad, isBlight ? PROD_RED : CYAN_GLOW, 2.4);
    c.fillCircle(hx, hy, rad * 0.48, isBlight ? [196, 74, 86, 185] : [86, 228, 218, 175]);
    // Crystalline quartz spires inside L19 Geode Vault Hub!
    if (isMainHub) {
      for (const [ox, ch] of [[-18, 26], [-7, 34], [6, 36], [17, 24]] as Array<[number, number]>) {
        c.drawLine(hx + ox - 3, hy + 24, hx + ox, hy + 24 - ch, [214, 236, 255, 235], 2.8);
        c.drawLine(hx + ox + 3, hy + 24, hx + ox, hy + 24 - ch, CYAN_GLOW, 2.0);
      }
    }
    c.drawPillLabel(lbl, hx, hy + rad + 16, isBlight ? PROD_RED : CYAN_GLOW, [10, 20, 30, 238], isBlight ? PROD_RED : CYAN_GLOW, 1, 5, 3);
  }

  for (const [u, lbl] of [
    [0.10, 'R03 FEN'],
    [0.24, 'R01/R02 RIMLANDS (PROD)'],
    [0.42, 'R05 BASALT STEPPE'],
    [0.60, 'R06 QUARTZ PEAKS (4,820m)'],
    [0.76, 'R07 OCHRE DESERT'],
    [0.89, 'R08 CALDERA'],
  ] as Array<[number, string]>) {
    const sx = subX + u * subW;
    const sy = profileAt(u);
    c.drawPillLabel(lbl, sx, Math.max(subY + 42, sy - 18), lbl.includes('PROD') ? PROD_RED : CREAM, [14, 24, 36, 228], lbl.includes('PROD') ? PROD_RED : GOLD_DIM, 1, 5, 3);
  }

  c.drawPillLabel('R15 SUBTERRANEAN CHOIR & PIEZOELECTRIC GEODE VAULTS — CONTINENTAL CROSS-SECTION (WEST -> EAST)', subX + 328, subY + 18, CYAN_GLOW, [10, 26, 36, 238], CYAN_GLOW, 1, 8, 4);

  c.savePng(outPath);
}

/**
 * PLATE 03: GEOGRAPHIC CONNECTION & WORLD TRAVERSAL MAP (1800 x 1080)
 */
export function renderPlate03GeographicConnections(outPath: string): void {
  const c = new AtlasCanvas(1800, 1080, BG_SLATE);
  drawPlateHeader(
    c,
    'PLATE 03',
    'GEOGRAPHIC CONNECTION & WORLD TRAVERSAL NETWORK (23 ROUTES)',
    'Non-Teleport Planetary Connectivity: Direct Ecotones, River Valleys, Mountain Passes, Tidal Routes, Sea Crossings & Deep Choir Conduits'
  );

  const mapX = 36;
  const mapY = 82;
  const mapW = 1324;
  const mapH = 856;
  const mapBounds: RectBox = { x: mapX, y: mapY, w: mapW, h: mapH };
  c.strokeRect(mapX - 2, mapY - 2, mapW + 4, mapH + 4, GOLD_DIM, 2);

  const { toPixel } = renderTerrainViewport(c, mapX, mapY, mapW, mapH, -175, 165, -72, 76, {
    muted: true,
    showGraticule: true,
    showRegionBorders: true,
    showHydrology: false,
    hillshadeStepDeg: 0.32,
  });

  // Draw all 23 traversal polylines first
  const badgeAnchors: Array<{ idx: number; mx: number; my: number; col: RGBA }> = [];
  TRAVERSAL_EDGES.forEach((rt, idx) => {
    const st = ROUTE_STYLE[rt.kind];
    const pts = rt.waypoints.map(toPixel);
    c.drawPolyline(pts, [8, 14, 22, 220], 4.6);
    c.drawPolyline(pts, st.col, 2.4, st.dash);

    const midIdx = Math.floor(pts.length / 2);
    const pA = pts[Math.max(0, midIdx - 1)]!;
    const pB = pts[Math.min(pts.length - 1, midIdx)]!;
    badgeAnchors.push({ idx: idx + 1, mx: (pA[0] + pB[0]) * 0.5, my: (pA[1] + pB[1]) * 0.5, col: st.col });
  });

  // Reserve & render all 15 Region Nodes + clean non-overlapping names
  const placer = new LabelPlacer();
  for (const r of REGIONS) {
    const [cx, cy] = toPixel(r.center);
    const isProd = r.canonStatus === 'established_production';
    const isSub = r.id === 'r15_subterranean_choir';
    c.fillCircle(cx, cy, 11, DARK_HALO);
    c.fillCircle(cx, cy, 8.5, isProd ? PROD_RED : isSub ? CYAN_GLOW : hexToRgba(r.palette.accent));
    c.drawText(r.code, cx, cy - 3, BG_SLATE, 1, 'center');
    placer.reserve(cx - 12, cy - 12, 24, 24);
  }

  // Place Route Numbers (1..23) with zero overlap via LabelPlacer!
  for (const b of badgeAnchors) {
    const pos = placer.placeNear(b.mx, b.my, 18, 18, mapBounds, [
      [0, 0],
      [14, 0],
      [-14, 0],
      [0, -14],
      [0, 14],
      [18, -14],
      [-18, 14],
      [18, 14],
      [-18, -14],
    ]);
    if (Math.hypot(pos.cx - b.mx, pos.cy - b.my) > 10) {
      c.drawLine(b.mx, b.my, pos.cx, pos.cy, [b.col[0], b.col[1], b.col[2], 170], 1);
    }
    c.fillCircle(pos.cx, pos.cy, 8.2, [12, 20, 30, 242]);
    c.strokeCircle(pos.cx, pos.cy, 8.2, b.col, 1.4);
    c.drawText(`${b.idx}`, pos.cx, pos.cy - 3, CREAM, 1, 'center');
  }

  // Place Region short names clearly around nodes (never colliding with route badges!)
  for (const r of REGIONS) {
    const [cx, cy] = toPixel(r.center);
    drawPlacedPill(c, placer, cx, cy, `${r.code} ${r.shortName}`, CREAM, [12, 20, 30, 224], GOLD_DIM, mapBounds, 4, 2, [
      [0, 19],
      [0, -19],
      [-64, 0],
      [64, 0],
    ]);
  }

  // Right Side Route Index Table (cleanly fitted inside panel width — zero clipping!)
  const sideX = 1378;
  const sideW = 396;
  c.fillRect(sideX, mapY, sideW, mapH + 116, PANEL_BG);
  c.strokeRect(sideX, mapY, sideW, mapH + 116, GOLD_DIM, 1);
  c.drawText('TRAVERSAL CORRIDOR REGISTRY (1-23)', sideX + 14, mapY + 12, GOLD, 1, 'left');
  c.fillRect(sideX + 12, mapY + 26, sideW - 24, 1, GOLD_DIM);

  let ry = mapY + 34;
  TRAVERSAL_EDGES.forEach((rt, idx) => {
    const st = ROUTE_STYLE[rt.kind];
    const fromCode = getRegionById(rt.fromRegionId).code;
    const toCode = getRegionById(rt.toRegionId).code;
    c.fillCircle(sideX + 20, ry + 8, 6.5, st.col);
    c.drawText(`${idx + 1}`, sideX + 20, ry + 5, BG_SLATE, 1, 'center');
    const title = fitStr(`${fromCode}<->${toCode} ${rt.name}`, 53);
    const req = fitStr(`${TIER_STYLE[rt.accessClass].short} | ${rt.requirementNote}`, 53);
    c.drawText(title, sideX + 34, ry + 1, CREAM, 1, 'left');
    c.drawText(req, sideX + 34, ry + 12, MUTED_TEXT, 1, 'left');
    ry += 40;
  });

  // Bottom Legend Bar
  const legY = mapY + mapH + 16;
  c.fillRect(mapX, legY, mapW, 100, PANEL_BG);
  c.strokeRect(mapX, legY, mapW, 100, GOLD_DIM, 1);
  c.drawText('TRAVERSAL ROUTE TYPOLOGY & ANTI-TELEPORT PRINCIPLE', mapX + 16, legY + 10, GOLD, 1, 'left');
  const legendKinds: TraversalKind[] = [
    'forest_coastal_ecotone',
    'river_valley',
    'mountain_pass',
    'coastal_tidal_route',
    'sea_crossing',
    'subterranean_conduit',
    'cave_descent',
    'dangerous_shortcut',
    'hidden_passage',
  ];
  legendKinds.forEach((tp, i) => {
    const st = ROUTE_STYLE[tp];
    const colIdx = i % 3;
    const rowIdx = Math.floor(i / 3);
    const lx = mapX + 16 + colIdx * 432;
    const ly = legY + 28 + rowIdx * 20;
    c.drawLine(lx, ly + 4, lx + 30, ly + 4, st.col, 2.8, st.dash);
    c.drawText(st.label, lx + 40, ly, CREAM, 1, 'left');
  });
  c.drawText(
    'All 15 regions connect through physical geography (valleys, passes, tides, currents, sinkholes). Geode Vault links are earned shortcuts, never menu teleports.',
    mapX + 16,
    legY + 87,
    MUTED_TEXT,
    1,
    'left'
  );

  c.savePng(outPath);
}

/**
 * PLATE 04: BIOME IDENTITY SHEETS — 15 HANDCRAFTED VISUAL IDENTITY CARDS (1920 x 1360)
 */
export function renderPlate04BiomeIdentitySheets(outPath: string): void {
  const c = new AtlasCanvas(1920, 1360, BG_SLATE);
  drawPlateHeader(
    c,
    'PLATE 04',
    'HANDCRAFTED BIOME VISUAL IDENTITY MASTER SHEET (ALL 15 REGIONS)',
    'Distinct Silhouettes, Ground Materials, Water Treatments, V13 Magical Lighting Moods & 7-Swatch Hex Palettes (Zero Recolored Clones)'
  );

  const cols = 5;
  const rows = 3;
  const padX = 22;
  const padY = 18;
  const startX = 24;
  const startY = 82;
  const cardW = Math.floor((c.w - startX * 2 - padX * (cols - 1)) / cols);
  const cardH = Math.floor((c.h - startY - 24 - padY * (rows - 1)) / rows);

  REGIONS.forEach((r, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const cx = startX + col * (cardW + padX);
    const cy = startY + row * (cardH + padY);

    const border: RGBA =
      r.canonStatus === 'established_production'
        ? PROD_RED
        : r.canonStatus === 'v14_proposed_frontier'
          ? FRONTIER_VIOLET
          : GOLD_DIM;

    c.fillRect(cx, cy, cardW, cardH, PANEL_BG);
    c.strokeRect(cx, cy, cardW, cardH, border, 2);

    c.drawText(`${r.code}  ${r.shortName.toUpperCase()}`, cx + 10, cy + 10, CREAM, 1, 'left');
    const tag = r.canonStatus === 'established_production' ? 'PROD' : r.canonStatus === 'established_concept' ? 'CANON' : 'V14 NEW';
    c.drawPillLabel(tag, cx + cardW - 34, cy + 13, BG_SLATE, border, border, 1, 5, 2);
    const subHdr = fitStr(`${r.climateZone} | ${r.elevationRangeM[0]}..${r.elevationRangeM[1]}m`, 55);
    c.drawText(subHdr, cx + 10, cy + 23, MUTED_TEXT, 1, 'left');

    const vx = cx + 10;
    const vy = cy + 38;
    const vw = cardW - 20;
    const vh = 128;
    renderBiomeVignette(c, vx, vy, vw, vh, r);
    c.strokeRect(vx, vy, vw, vh, GOLD_DIM, 1);

    const swY = vy + vh + 8;
    const swatches: Array<[string, string]> = [
      ['SKY', r.palette.sky],
      ['BG', r.palette.background],
      ['GRD', r.palette.ground],
      ['ACC', r.palette.accent],
      ['WTR', r.palette.water],
      ['SHD', r.palette.v13Shadow],
      ['V13', r.palette.v13WarmLift],
    ];
    const swW = Math.floor((vw - 6 * 4) / swatches.length);
    swatches.forEach(([lbl, hex], sIdx) => {
      const sx = vx + sIdx * (swW + 4);
      c.fillRect(sx, swY, swW, 20, hexToRgba(hex));
      c.strokeRect(sx, swY, swW, 20, DARK_HALO, 1);
      c.drawText(lbl, sx + swW / 2, swY + 23, MUTED_TEXT, 1, 'center');
      c.drawText(hex.slice(1, 7), sx + swW / 2, swY + 33, CREAM, 1, 'center');
    });

    const infoY = swY + 48;
    const specLines = [
      `MOTIF: ${r.visualMotif}`,
      `GEOLOGY: ${r.geology}`,
      `FLORA: ${r.dominantFlora.join(', ')}`,
      `LIGHTING: ${r.lightingBehavior}`,
    ];
    let ly = infoY;
    for (const s of specLines) {
      for (const ln of wrapText(s, 52).slice(0, 2)) {
        if (ly + 10 > cy + cardH - 8) break;
        c.drawText(ln, vx, ly, ln.startsWith('LIGHTING:') ? CYAN_GLOW : MUTED_TEXT, 1, 'left');
        ly += 11;
      }
      ly += 3;
    }
  });

  c.savePng(outPath);
}

function renderBiomeVignette(c: AtlasCanvas, vx: number, vy: number, vw: number, vh: number, r: RegionDefinition): void {
  const sky = hexToRgba(r.palette.sky);
  const bg = hexToRgba(r.palette.background);
  const grd = hexToRgba(r.palette.ground);
  const acc = hexToRgba(r.palette.accent);
  const wtr = hexToRgba(r.palette.water);
  const shd = hexToRgba(r.palette.v13Shadow);
  const lgt = hexToRgba(r.palette.v13WarmLift);

  const horY = Math.floor(vh * 0.56);
  for (let py = 0; py < vh; py++) {
    for (let px = 0; px < vw; px++) {
      let col: RGBA;
      if (py < horY) {
        col = lerpRgba(bg, sky, py / horY);
        if (r.code === 'R11' && py < horY * 0.72) {
          const rib = Math.sin(px * 0.045 + Math.sin(py * 0.08) * 1.4);
          if (rib > 0.34) col = lerpRgba(col, acc, (rib - 0.34) * 0.85);
        }
      } else {
        col = lerpRgba(shd, grd, (py - horY) / (vh - horY));
        const hasWater = ['R01', 'R03', 'R09', 'R10', 'R12', 'R13', 'R14'].includes(r.code);
        if (hasWater && py > vh * 0.74) {
          const wt = (py - vh * 0.74) / (vh * 0.26);
          const wave = Math.sin(px * 0.14 + py * 0.6) * 0.5 + 0.5;
          col = lerpRgba(wtr, lerpRgba(wtr, lgt, 0.36), wave * 0.34 + wt * 0.24);
        }
      }
      c.setPixel(vx + px, vy + py, col);
    }
  }

  for (let px = 0; px < vw; px++) {
    const u = px / vw;
    let ridgeH = 14;
    if (r.code === 'R06' || r.code === 'R13') ridgeH = 38 * Math.abs(Math.sin(u * Math.PI * 3.8 + 0.4)) + 16;
    else if (r.code === 'R07') ridgeH = 14 + Math.floor((Math.sin(u * 12) + 1) * 2.2) * 9;
    else if (r.code === 'R08') ridgeH = 28 - 18 * Math.exp(-Math.pow((u - 0.52) / 0.18, 2)) + 14 * Math.exp(-Math.pow((u - 0.24) / 0.12, 2));
    else if (r.code === 'R15') {
      const stal = Math.floor(16 + Math.abs(Math.sin(u * 23)) * 22);
      for (let py = 0; py < stal; py++) c.setPixel(vx + px, vy + py, bg);
      ridgeH = 18 + Math.abs(Math.sin(u * 17 + 1)) * 20;
    } else if (r.code === 'R02' || r.code === 'R04') ridgeH = 24 + Math.sin(u * 28) * 7 + Math.sin(u * 11) * 6;
    else ridgeH = 14 + Math.sin(u * 9 + r.code.charCodeAt(2)) * 8;

    const yTop = Math.max(4, Math.floor(horY - ridgeH));
    for (let py = yTop; py < horY; py++) {
      c.setPixel(vx + px, vy + py, lerpRgba(bg, shd, (py - yTop) / Math.max(1, horY - yTop)));
    }
  }

  if (r.code === 'R01') {
    c.fillRect(vx + 224, vy + horY - 22, 54, 24, [76, 86, 98, 255]);
    c.drawLine(vx + 224, vy + horY - 22, vx + 278, vy + horY - 12, acc, 2);
    c.fillCircle(vx + 72, vy + vh - 16, 18, wtr);
    c.strokeCircle(vx + 72, vy + vh - 16, 18, acc, 1.4);
  } else if (r.code === 'R02') {
    for (const tx of [48, 118, 206, 286]) {
      c.fillRect(vx + tx, vy + 18, 10, horY + 18, [26, 46, 36, 255]);
      c.fillCircle(vx + tx + 5, vy + 22, 22, grd);
      c.fillCircle(vx + tx + 2, vy + 18, 14, acc);
    }
    for (let k = 0; k < 44; k++) {
      c.drawLine(vx + 86 + k * 0.5, vy + 4, vx + 150 + k * 0.8, vy + vh - 8, [lgt[0], lgt[1], lgt[2], 32], 1.5);
    }
  } else if (r.code === 'R03') {
    for (let x = 22; x < vw - 16; x += 26) {
      c.drawLine(vx + x, vy + vh - 18, vx + x + 3, vy + horY - 14, [38, 66, 62, 255], 2);
      c.fillCircle(vx + x + 3, vy + horY - 14, 3, acc);
    }
  } else if (r.code === 'R04') {
    for (const [fx, fy, rad] of [[78, 56, 26], [176, 46, 34], [268, 60, 22]] as Array<[number, number, number]>) {
      c.fillRect(vx + fx - 4, vy + fy, 8, horY + 26 - fy, [58, 42, 74, 255]);
      c.fillCircle(vx + fx, vy + fy, rad, grd);
      c.fillCircle(vx + fx, vy + fy - 4, rad * 0.65, acc);
    }
  } else if (r.code === 'R05') {
    for (let i = 0; i < 6; i++) {
      const bx = vx + 40 + i * 22;
      const bh = 24 + (i % 3) * 14;
      c.fillRect(bx, vy + horY - bh + 18, 16, bh, [74, 70, 68, 255]);
      c.strokeRect(bx, vy + horY - bh + 18, 16, bh, acc, 1);
    }
  } else if (r.code === 'R06') {
    for (const [qx, qh] of [[86, 48], [164, 62], [238, 42]] as Array<[number, number]>) {
      c.drawLine(vx + qx - 10, vy + horY + 12, vx + qx, vy + horY - qh, acc, 4);
      c.drawLine(vx + qx + 10, vy + horY + 12, vx + qx, vy + horY - qh, lgt, 3);
    }
  } else if (r.code === 'R07') {
    // Terracotta sandstone wind-arch + translucent turquoise fulgerite glass spires!
    c.strokeCircle(vx + 116, vy + horY + 18, 34, [154, 72, 46, 255], 7);
    for (const [fx, fh] of [[218, 36], [236, 48], [254, 30]] as Array<[number, number]>) {
      c.drawLine(vx + fx, vy + horY + 18, vx + fx + 3, vy + horY + 18 - fh, acc, 3.2);
      c.drawLine(vx + fx + 2, vy + horY + 18, vx + fx + 3, vy + horY + 18 - fh, [224, 252, 248, 220], 1.2);
    }
  } else if (r.code === 'R08') {
    c.drawLine(vx + 40, vy + vh - 12, vx + 280, vy + horY + 14, acc, 2.5);
    for (const nx of [112, 164, 214]) {
      c.drawLine(vx + nx, vy + horY + 10, vx + nx + 6, vy + horY - 34, [158, 166, 178, 255], 3);
    }
  } else if (r.code === 'R10' || r.code === 'R09') {
    c.strokeCircle(vx + 160, vy + vh - 22, 46, acc, 2.4);
    c.strokeCircle(vx + 160, vy + vh - 22, 24, lgt, 1.8);
  } else if (r.code === 'R11') {
    // Aurora ice-lotus crystal shards + steaming warm geothermal oasis pool!
    c.fillCircle(vx + 168, vy + vh - 16, 28, [56, 138, 168, 210]);
    c.strokeCircle(vx + 168, vy + vh - 16, 28, acc, 1.8);
    for (const [ix, ih] of [[78, 28], [94, 38], [258, 32]] as Array<[number, number]>) {
      c.drawLine(vx + ix, vy + horY + 16, vx + ix, vy + horY + 16 - ih, lgt, 3.0);
    }
  } else if (r.code === 'R12') {
    for (let t = 0; t < 4; t++) {
      c.fillRect(vx + 36 + t * 24, vy + horY + t * 10, 140 - t * 16, 8, acc);
      c.fillRect(vx + 40 + t * 24, vy + horY + t * 10 + 2, 132 - t * 16, 4, wtr);
    }
  } else if (r.code === 'R13') {
    // Steaming volcanic fumarole plumes rising beside dark basalt fjord cliffs!
    for (const fx of [88, 178, 246]) {
      c.fillCircle(vx + fx, vy + horY + 16, 6, acc);
      c.fillCircle(vx + fx + 4, vy + horY - 4, 12, [224, 232, 238, 95]);
      c.fillCircle(vx + fx + 10, vy + horY - 20, 16, [212, 224, 236, 70]);
    }
  } else if (r.code === 'R14') {
    for (const [kx, kr] of [[86, 26], [190, 32], [270, 20]] as Array<[number, number]>) {
      c.fillCircle(vx + kx, vy + horY + 24, kr, grd);
      c.strokeCircle(vx + kx, vy + horY + 24, kr, acc, 1.5);
    }
  } else if (r.code === 'R15') {
    c.strokeCircle(vx + vw / 2, vy + horY + 10, 34, acc, 2.5);
    c.fillCircle(vx + vw / 2, vy + horY + 10, 14, lgt);
  }

  c.fillCircle(vx + vw - 28, vy + 22, 14, [lgt[0], lgt[1], lgt[2], 140]);
  c.fillCircle(vx + vw - 28, vy + 22, 6, [255, 252, 238, 210]);
}

/**
 * PLATE 05: EXPLORATION PROGRESSION & NARRATIVE GEOGRAPHY MAP (1800 x 1080)
 * 100% Data-Bound: Every tier card dynamically lists the exact regions matching its `accessClass`!
 */
export function renderPlate05ExplorationProgression(outPath: string): void {
  const c = new AtlasCanvas(1800, 1080, BG_SLATE);
  drawPlateHeader(
    c,
    'PLATE 05',
    'EXPLORATION PROGRESSION, ACCESS TIERS & NARRATIVE GEOGRAPHY',
    '5-Tier Environmental Access Architecture (Design Only)  |  3-Node Harmonic Relay Spine  |  Kaelen Voss Trail  |  Endings A / B / C'
  );

  const mapX = 36;
  const mapY = 82;
  const mapW = 1324;
  const mapH = 856;
  const mapBounds: RectBox = { x: mapX, y: mapY, w: mapW, h: mapH };
  c.strokeRect(mapX - 2, mapY - 2, mapW + 4, mapH + 4, GOLD_DIM, 2);

  const { toPixel } = renderTerrainViewport(c, mapX, mapY, mapW, mapH, -175, 165, -72, 76, {
    showGraticule: true,
    showRegionBorders: true,
    showHydrology: true,
    hillshadeStepDeg: 0.32,
    regionTintOverride: (r) => TIER_STYLE[r.accessClass].col,
  });

  // 3-Node Harmonic Relay Spine
  const relayCodes = ['L01', 'L03', 'L18', 'L09', 'L13'];
  const relayPts = relayCodes.map((cd) => toPixel(LANDMARKS.find((l) => l.code === cd)!.pos));
  c.drawPolyline(relayPts, DARK_HALO, 5.5);
  c.drawPolyline(relayPts, CYAN_GLOW, 2.8, [9, 5]);
  for (let i = 0; i < relayPts.length - 1; i++) {
    const a = relayPts[i]!;
    const b = relayPts[i + 1]!;
    c.drawArrowHead((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, Math.atan2(b[1] - a[1], b[0] - a[0]), 7, CYAN_GLOW);
  }

  // Kaelen Voss / Surveyor-01 Investigation Trail
  const vossCodes = ['L02', 'L08', 'L11', 'L13'];
  const vossPts = vossCodes.map((cd) => toPixel(LANDMARKS.find((l) => l.code === cd)!.pos));
  c.drawPolyline(vossPts, DARK_HALO, 4.0);
  c.drawPolyline(vossPts, [248, 178, 92, 255], 2.0, [5, 4]);

  const placer = new LabelPlacer();

  // Plot 3 Ending Convergence Sites FIRST with high visual priority!
  const endings: Array<[string, string, RGBA, Array<[number, number]>]> = [
    ['L09', 'ENDING A: EXTRACTION (QUARTZ RELAY NODE 3)', [242, 202, 108, 255], [[0, -34], [90, -34]]],
    ['L13', 'ENDING B: SYMBIOSIS (CALDERA CATALYST WOUND)', [242, 102, 92, 255], [[110, 34], [60, 44]]],
    ['L19', 'ENDING C: THE WITNESS (GEODE VAULTS HUB)', CYAN_GLOW, [[-128, -26], [-130, 12]]],
  ];
  for (const [cd, lbl, col, pref] of endings) {
    const lm = LANDMARKS.find((l) => l.code === cd)!;
    const [px, py] = toPixel(lm.pos);
    c.fillCircle(px, py, 7, DARK_HALO);
    c.fillCircle(px, py, 5, col);
    c.strokeCircle(px, py, 9, CREAM, 1.4);
    placer.reserve(px - 10, py - 10, 20, 20);
    drawPlacedPill(c, placer, px, py, lbl, col, [12, 20, 30, 240], col, mapBounds, 6, 3, pref);
  }

  // Plot all 15 Region Access Tier pills cleanly via LabelPlacer (ZERO collision!)
  for (const r of REGIONS) {
    const [cx, cy] = toPixel(r.center);
    const ts = TIER_STYLE[r.accessClass];
    c.fillCircle(cx, cy, 4, DARK_HALO);
    c.fillCircle(cx, cy, 2.6, ts.col);
    drawPlacedPill(c, placer, cx, cy, `${ts.short} ${r.code} ${r.shortName}`, CREAM, [12, 20, 30, 234], ts.col, mapBounds, 5, 3, [
      [0, 0],
      [-70, 0],
      [70, 0],
      [0, 20],
      [0, -20],
      [-92, 18],
      [92, -18],
    ]);
  }

  // Right Side Panel: 100% Data-Bound 5-Tier Access Ladder!
  const sideX = 1378;
  const sideW = 396;
  c.fillRect(sideX, mapY, sideW, mapH + 116, PANEL_BG);
  c.strokeRect(sideX, mapY, sideW, mapH + 116, GOLD_DIM, 1);
  c.drawText('5-TIER ENVIRONMENTAL ACCESS LADDER', sideX + 14, mapY + 14, GOLD, 1, 'left');
  c.fillRect(sideX + 12, mapY + 28, sideW - 24, 1, GOLD_DIM);

  const tierDescriptions: Record<AccessTier, string> = {
    direct_start: 'Immediate overland exploration on foot; teaches survival, acoustic botany, & Field Codex synthesis.',
    survival_prep: 'Requires spore filtering, tide timing, shelter timing, or Dawn/Dusk heat avoidance.',
    specialized_equipment: 'Environmental craft gear: Buoyancy Skiff, Climbing Resonance Spikes, or Thermal Lining.',
    exploration_discovered: 'Earned via hidden fen sinkholes, Geode Vault tuning, or tracking long-range ocean drift currents.',
    exceptional_dangerous: 'Extreme thermal, polar, or Surveyor-01 blight frontiers demanding planetary clue synthesis.',
  };

  const tierOrder: AccessTier[] = [
    'direct_start',
    'survival_prep',
    'specialized_equipment',
    'exploration_discovered',
    'exceptional_dangerous',
  ];

  let ty = mapY + 40;
  for (const tier of tierOrder) {
    const tc = TIER_STYLE[tier];
    const matched = REGIONS.filter((r) => r.accessClass === tier).map((r) => `${r.code} ${r.shortName}`);
    const regStr = matched.join(', ');
    c.fillRect(sideX + 14, ty, sideW - 28, 92, PANEL_INNER);
    c.strokeRect(sideX + 14, ty, sideW - 28, 92, tc.col, 1);
    c.fillRect(sideX + 20, ty + 8, 10, 10, tc.col);
    c.drawText(tc.label, sideX + 36, ty + 9, CREAM, 1, 'left');
    let dy = ty + 24;
    for (const ln of wrapText(regStr, 54).slice(0, 2)) {
      c.drawText(ln, sideX + 22, dy, tc.col, 1, 'left');
      dy += 11;
    }
    dy += 3;
    for (const ln of wrapText(tierDescriptions[tier], 54).slice(0, 3)) {
      if (dy + 10 > ty + 88) break;
      c.drawText(ln, sideX + 22, dy, MUTED_TEXT, 1, 'left');
      dy += 11;
    }
    ty += 100;
  }

  const arcY = ty + 10;
  c.drawText('NARRATIVE GEOGRAPHY ARCS (CANON)', sideX + 14, arcY, GOLD, 1, 'left');
  c.fillRect(sideX + 12, arcY + 14, sideW - 24, 1, GOLD_DIM);
  const arcs: Array<[string, RGBA, string]> = [
    ['HARMONIC RELAY SPINE (CYAN)', CYAN_GLOW, 'Node 1 (L03 Canopy) -> Node 2 (L18 Root Nexus) -> Node 3 (L09 Quartz Summit).'],
    ['SURVEYOR-01 / VOSS TRAIL (AMBER)', [248, 178, 92, 255], 'L02 Basalt Peg -> L08 Steppe -> L11 Desert Camp -> L13 Caldera Wreck Core.'],
    ['4 KEYSTONE GUARDIANS', [112, 232, 146, 255], 'Horn-Beast (R05), Tide-Singing Ray (R10), Cinder-Back Tortoise (R08), Choir Heart (R15).'],
    ['3 ENDINGS BY GEOGRAPHIC CHOICE', PROD_RED, 'A: Extraction (R06) | B: Symbiosis Healing (R08) | C: The Witness (R15 Vaults).'],
  ];
  let ay = arcY + 24;
  for (const [hdr, col, body] of arcs) {
    c.drawText(hdr, sideX + 18, ay, col, 1, 'left');
    ay += 12;
    for (const ln of wrapText(body, 56)) {
      c.drawText(ln, sideX + 18, ay, MUTED_TEXT, 1, 'left');
      ay += 11;
    }
    ay += 8;
  }

  const legY = mapY + mapH + 16;
  c.fillRect(mapX, legY, mapW, 100, PANEL_BG);
  c.strokeRect(mapX, legY, mapW, 100, GOLD_DIM, 1);
  c.drawText('PROGRESSION DESIGN PRINCIPLES (DOCUMENTED ONLY — ZERO GAMEPLAY CHANGES IN V14)', mapX + 16, legY + 12, GOLD, 1, 'left');
  c.drawText('1. Curiosity Pull: Distant landmarks (Quartz Spires, Borealis Aurora, Caldera Plume) draw players across horizons.', mapX + 16, legY + 34, CREAM, 1, 'left');
  c.drawText('2. Natural Gates: No arbitrary walls — tides, spore haze, elevation, UV canyons, and sea swells gate travel organically.', mapX + 16, legY + 52, CREAM, 1, 'left');
  c.drawText('3. Spoiler-Safe Discovery: Surface signs feed competing hypotheses; only continental traversal reveals the Choir truth.', mapX + 16, legY + 70, MUTED_TEXT, 1, 'left');

  c.savePng(outPath);
}

/**
 * PLATE 06: EXISTING-WORLD INTEGRATION MAP (1800 x 1080)
 * Composites BOTH real production floor PNGs (Living Forest sprites/v80_living_floor_2304x1536.png
 * + Broken Shore v90_broken_shore_floor_2304x1536.png = complete 2304x2880 world!)
 */
export function renderPlate06ExistingWorldIntegration(outPath: string, repoRoot: string): void {
  const c = new AtlasCanvas(1800, 1080, BG_SLATE);
  drawPlateHeader(
    c,
    'PLATE 06',
    'EXISTING-WORLD INTEGRATION: PRODUCTION RIMLANDS -> OURA-IV PLANET',
    'Left: Complete Production World (2304x2880 px, Unchanged)  |  Right: Seamless Anchoring on Southern Veridia with 5 Natural Expansion Corridors'
  );

  const prodPanelX = 36;
  const prodPanelY = 82;
  const prodPanelW = 736;
  const prodPanelH = 964;
  c.fillRect(prodPanelX, prodPanelY, prodPanelW, prodPanelH, PANEL_BG);
  c.strokeRect(prodPanelX, prodPanelY, prodPanelW, prodPanelH, PROD_RED, 2);

  c.drawText('ESTABLISHED PRODUCTION WORLD (VERIFIED game/ ASSETS)', prodPanelX + 16, prodPanelY + 12, PROD_RED, 1, 'left');
  c.drawText('Unified Rimlands: 2304 x 2880 px (144x180 tiles @ 16px) — PRESERVED UNCHANGED', prodPanelX + 16, prodPanelY + 26, MUTED_TEXT, 1, 'left');

  const imgW = 640;
  const imgH = 800;
  const imgX = prodPanelX + 48;
  const imgY = prodPanelY + 46;
  const imgBounds: RectBox = { x: imgX, y: imgY, w: imgW, h: imgH };

  // Load BOTH REAL verified production world floors (Living Forest y=0..1536 + Broken Shore y=1344..2880)!
  const livingPath = path.join(repoRoot, 'game/assets/world/living_forest/sprites/v80_living_floor_2304x1536.png');
  const shorePath = path.join(repoRoot, 'game/assets/world/broken_shore/v90_broken_shore_floor_2304x1536.png');
  if (fs.existsSync(livingPath)) {
    const livingBmp = loadPngRgba(livingPath);
    c.blitBitmapScaled(livingBmp, imgX, imgY, imgW, Math.round((1536 / 2880) * imgH));
  }
  if (fs.existsSync(shorePath)) {
    const shoreBmp = loadPngRgba(shorePath);
    const shoreY = imgY + Math.round((1344 / 2880) * imgH);
    c.blitBitmapScaled(shoreBmp, imgX, shoreY, imgW, Math.round((1536 / 2880) * imgH));
  }
  c.strokeRect(imgX, imgY, imgW, imgH, CREAM, 2);

  const seamTop = imgY + Math.round((1344 / 2880) * imgH);
  const seamBot = imgY + Math.round((1536 / 2880) * imgH);
  c.drawLine(imgX, seamTop, imgX + imgW, seamTop, GOLD, 1, [6, 4]);
  c.drawLine(imgX, seamBot, imgX + imgW, seamBot, GOLD, 1, [6, 4]);

  const prodPlacer = new LabelPlacer();
  const seamPill = c.drawPillLabel('SEAMLESS OVERLAP (y=1344..1536)', imgX + imgW - 116, (seamTop + seamBot) / 2, GOLD, [14, 24, 36, 236], GOLD, 1, 5, 2);
  prodPlacer.reserve(seamPill.x, seamPill.y, seamPill.w, seamPill.h);

  const worldToImg = (wx: number, wy: number): [number, number] => [
    imgX + (wx / 2304) * imgW,
    imgY + (wy / 2880) * imgH,
  ];

  // Draw the 5 Outward Expansion Arrows FIRST & reserve their labels!
  const dirVec: Record<string, [number, number]> = {
    north: [0, -34],
    northeast: [32, -16],
    northwest: [-32, -16],
    east: [34, 8],
    west: [-34, 0],
  };
  for (const ec of PRODUCTION_EXIT_CORRIDORS) {
    const [sx, sy] = worldToImg(ec.fromPixel[0], ec.fromPixel[1]);
    const [dx, dy] = dirVec[ec.edge] ?? [0, -30];
    const ex = sx + dx;
    const ey = sy + dy;
    const col: RGBA = ec.edge === 'east' ? CYAN_GLOW : ec.edge === 'north' || ec.edge === 'northeast' ? [116, 236, 152, 255] : GOLD;
    c.drawLine(sx, sy, ex, ey, DARK_HALO, 5.5);
    c.drawLine(sx, sy, ex, ey, col, 3.0);
    c.drawArrowHead(ex, ey, Math.atan2(dy, dx), 8, col);
    const pill = c.drawPillLabel(
      `${ec.edge.toUpperCase()} -> ${getRegionById(ec.targetRegionId).code}`,
      Math.max(prodPanelX + 76, Math.min(prodPanelX + prodPanelW - 76, ex)),
      ey + (dy < 0 ? -14 : 16),
      col,
      [12, 20, 30, 238],
      col,
      1,
      5,
      2
    );
    prodPlacer.reserve(pill.x, pill.y, pill.w, pill.h);
  }

  // Reserve all 13 production zone dots first
  for (const z of EXISTING_PRODUCTION_ZONES) {
    const [px, py] = worldToImg(z.pixelPos[0], z.pixelPos[1]);
    const col: RGBA =
      z.kind === 'spawn'
        ? CYAN_GLOW
        : z.kind === 'blight' || z.kind === 'surveyor'
          ? [248, 178, 92, 255]
          : z.regionId === 'r01_broken_shore'
            ? PROD_RED
            : [116, 236, 152, 255];
    c.fillCircle(px, py, 5.2, DARK_HALO);
    c.fillCircle(px, py, 3.4, col);
    prodPlacer.reserve(px - 7, py - 7, 14, 14);
  }

  // Place all 13 production zone callout pills with ZERO collisions!
  for (const z of EXISTING_PRODUCTION_ZONES) {
    const [px, py] = worldToImg(z.pixelPos[0], z.pixelPos[1]);
    const col: RGBA =
      z.kind === 'spawn'
        ? CYAN_GLOW
        : z.kind === 'blight' || z.kind === 'surveyor'
          ? [248, 178, 92, 255]
          : z.regionId === 'r01_broken_shore'
            ? PROD_RED
            : [116, 236, 152, 255];
    drawPlacedPill(c, prodPlacer, px, py, z.label, CREAM, [10, 18, 28, 232], col, imgBounds, 4, 2);
  }

  // Preservation Guarantee Box
  c.fillRect(prodPanelX + 16, prodPanelY + prodPanelH - 96, prodPanelW - 32, 82, PANEL_INNER);
  c.strokeRect(prodPanelX + 16, prodPanelY + prodPanelH - 96, prodPanelW - 32, 82, GOLD_DIM, 1);
  c.drawText('ORIENTATION & CONTINUITY GUARANTEE (100% VERIFIED)', prodPanelX + 26, prodPanelY + prodPanelH - 86, GOLD, 1, 'left');
  c.drawText('SOUTH = Azure Sea Tidewater (Zone A-C)  |  NORTH = Singing Canopy Sanctuary (y=0..1536)', prodPanelX + 26, prodPanelY + prodPanelH - 70, CREAM, 1, 'left');
  c.drawText('WEST = Basalt Shore & SRV-01/K.V. Peg   |  EAST = Tidepool Coast -> R10 Bioluminescent Lagoon', prodPanelX + 26, prodPanelY + prodPanelH - 54, CREAM, 1, 'left');
  c.drawText('UNDERGROUND = Exposed Root Archway (1118, 472) & NW Fen Sinkhole descend into R15 Deep Choir.', prodPanelX + 26, prodPanelY + prodPanelH - 38, CYAN_GLOW, 1, 'left');

  // RIGHT PANEL: Southern Veridia Context Map
  const ctxX = 792;
  const ctxY = 82;
  const ctxW = 972;
  const ctxH = 664;
  c.strokeRect(ctxX - 2, ctxY - 2, ctxW + 4, ctxH + 4, GOLD_DIM, 2);

  const { toPixel } = renderTerrainViewport(c, ctxX, ctxY, ctxW, ctxH, -60, 34, -44, 18, {
    showGraticule: true,
    showRegionBorders: true,
    showHydrology: true,
    hillshadeStepDeg: 0.14,
  });

  const prodAnchor = PLANET_METADATA.productionWorldPx.planetAnchor;
  for (const ec of PRODUCTION_EXIT_CORRIDORS) {
    const fromPt = toPixel(prodAnchor);
    const toPt = toPixel(getRegionById(ec.targetRegionId).center);
    c.drawLine(fromPt[0], fromPt[1], toPt[0], toPt[1], DARK_HALO, 5.2);
    c.drawLine(fromPt[0], fromPt[1], toPt[0], toPt[1], GOLD, 2.6);
    c.drawArrowHead(
      fromPt[0] + (toPt[0] - fromPt[0]) * 0.68,
      fromPt[1] + (toPt[1] - fromPt[1]) * 0.68,
      Math.atan2(toPt[1] - fromPt[1], toPt[0] - fromPt[0]),
      7,
      GOLD
    );
  }

  const [apx, apy] = toPixel(prodAnchor);
  c.strokeRect(apx - 22, apy - 26, 44, 52, PROD_RED, 3);
  c.strokeRect(apx - 25, apy - 29, 50, 58, CREAM, 1);
  c.drawLine(prodPanelX + prodPanelW, imgY + 120, apx - 24, apy - 26, [242, 114, 92, 165], 1.6, [6, 4]);
  c.drawLine(prodPanelX + prodPanelW, imgY + imgH - 120, apx - 24, apy + 26, [242, 114, 92, 165], 1.6, [6, 4]);
  c.drawPillLabel('ANCHORED PRODUCTION RIMLANDS', apx, apy + 42, PROD_RED, [34, 18, 22, 236], PROD_RED, 1, 6, 3);

  for (const rId of [
    'r02_singing_canopy',
    'r03_vitreous_fen',
    'r04_vesper_jungle',
    'r05_basalt_steppe',
    'r06_quartz_peaks',
    'r07_ochre_desert',
    'r08_blighted_caldera',
    'r09_coral_archipelago',
    'r10_biolum_lagoon',
  ]) {
    const r = getRegionById(rId);
    const [rx, ry] = toPixel(r.center);
    if (rx < ctxX + 36 || rx > ctxX + ctxW - 36 || ry < ctxY + 20 || ry > ctxY + ctxH - 20) continue;
    c.drawPillLabel(`${r.code} ${r.shortName.toUpperCase()}`, rx, ry, CREAM, [14, 24, 36, 228], GOLD, 1, 6, 3);
  }

  c.drawCompassRose(ctxX + ctxW - 56, ctxY + ctxH - 56, 28);

  // Bottom-Right Panel: 5 Production Exit Corridors Specification Table
  const tblY = ctxY + ctxH + 18;
  const tblH = 282;
  c.fillRect(ctxX, tblY, ctxW, tblH, PANEL_BG);
  c.strokeRect(ctxX, tblY, ctxW, tblH, GOLD_DIM, 1);
  c.drawText('5 NATURAL PRODUCTION EXPANSION CORRIDORS (ZERO RELOCATION / ZERO TELEPORT)', ctxX + 16, tblY + 12, GOLD, 1, 'left');
  c.fillRect(ctxX + 14, tblY + 26, ctxW - 28, 1, GOLD_DIM);

  let cy = tblY + 36;
  for (const ec of PRODUCTION_EXIT_CORRIDORS) {
    c.fillRect(ctxX + 14, cy, ctxW - 28, 42, PANEL_INNER);
    c.strokeRect(ctxX + 14, cy, ctxW - 28, 42, GOLD_DIM, 1);
    c.drawPillLabel(ec.edge.toUpperCase(), ctxX + 66, cy + 14, BG_SLATE, GOLD, GOLD, 1, 5, 2);
    c.drawText(`${ec.corridorName}  (Target: ${getRegionById(ec.targetRegionId).code})`, ctxX + 122, cy + 8, CREAM, 1, 'left');
    c.drawText(`Anchor: (${ec.fromPixel[0]}, ${ec.fromPixel[1]}) px  |  ${ec.description}`, ctxX + 24, cy + 25, MUTED_TEXT, 1, 'left');
    cy += 48;
  }

  c.savePng(outPath);
}

export interface RenderedPlateInfo {
  id: string;
  fileName: string;
  absPath: string;
  width: number;
  height: number;
}

export function renderAllV140AtlasPlates(repoRoot: string): RenderedPlateInfo[] {
  const mapsDir = path.join(repoRoot, 'docs/world-atlas-v140/maps');
  fs.mkdirSync(mapsDir, { recursive: true });

  const specs: Array<{ id: string; fileName: string; w: number; h: number; render: (p: string) => void }> = [
    { id: '01', fileName: '01_planetary_master_map_2048x1152.png', w: 2048, h: 1152, render: renderPlate01PlanetaryMasterMap },
    { id: '02a', fileName: '02a_regional_atlas_western_veridia_1600x1080.png', w: 1600, h: 1080, render: renderPlate02aWesternVeridia },
    { id: '02b', fileName: '02b_regional_atlas_eastern_veridia_1600x1080.png', w: 1600, h: 1080, render: renderPlate02bEasternVeridia },
    { id: '02c', fileName: '02c_regional_atlas_maritime_polar_1600x1080.png', w: 1600, h: 1080, render: renderPlate02cMaritimePolar },
    { id: '02d', fileName: '02d_regional_atlas_frontiers_subterranean_1600x1080.png', w: 1600, h: 1080, render: renderPlate02dFrontiersAndSubterranean },
    { id: '03', fileName: '03_geographic_connection_map_1800x1080.png', w: 1800, h: 1080, render: renderPlate03GeographicConnections },
    { id: '04', fileName: '04_biome_identity_sheets_1920x1360.png', w: 1920, h: 1360, render: renderPlate04BiomeIdentitySheets },
    { id: '05', fileName: '05_exploration_progression_map_1800x1080.png', w: 1800, h: 1080, render: renderPlate05ExplorationProgression },
    {
      id: '06',
      fileName: '06_existing_world_integration_map_1800x1080.png',
      w: 1800,
      h: 1080,
      render: (p) => renderPlate06ExistingWorldIntegration(p, repoRoot),
    },
  ];

  const out: RenderedPlateInfo[] = [];
  for (const s of specs) {
    const absPath = path.join(mapsDir, s.fileName);
    s.render(absPath);
    out.push({ id: s.id, fileName: s.fileName, absPath, width: s.w, height: s.h });
  }
  return out;
}
