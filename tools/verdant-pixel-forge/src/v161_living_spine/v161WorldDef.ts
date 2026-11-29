/**
 * VERDANT SIGNAL V16.1 — The Living Spine Foundation: Authoritative World Definition (PASS 2 REFINED)
 * ===================================================================================================
 * Covers the V16.1 authorized vertical slice strictly on the exact 512x512 chunk grid:
 *   - S01 -> S02/S04 Seamless Northern Gateway Apron: chunks (0,0)..(3,0), feathered y = 180..324
 *   - S02 Sun-Dappled Chime Meadows: x = 512..1856, y = -1536..0 (chunks cx=1..3, cy=-3..-1)
 *   - Lower S04 Reed-Chime River Gorge: x = -512..512, y = -1536..0 (chunks cx=-1..0, cy=-3..-1)
 *
 * ZERO coordinate overlap with:
 *   - Existing R01 Broken Shore (y = 1344..2880)
 *   - Existing S01 Interior Landmarks (y > 320, L03 at (1694,466), L04 at (1118,472))
 *   - Existing V15.2 R05 Basalt Steppe (WORLD_ORIGIN = (1880, -470), x = 1880..3928, y = -470..810)
 */

export const V161_CHUNK_PX = 512;
export const V161_ORIGIN_X = -512;
export const V161_ORIGIN_Y = -1536;
export const V161_CANVAS_W = 2560; // x = -512 .. +2048 (5 chunks wide: cx = -1,0,1,2,3)
export const V161_CANVAS_H = 1888; // y = -1536 .. +352 (covers cy = -3,-2,-1 + S01 feathered gateway cy=0!)

export const V161_PLAYABLE_MIN_X = -430;
export const V161_PLAYABLE_MAX_X_NORTH = 1810; // Safely west of R05 (x=1880) for y in [-1440..0]!
export const V161_PLAYABLE_MIN_Y = -1420;

export interface ChunkCoord {
  cx: number;
  cy: number;
  subregion: 'S02_CHIME_MEADOWS' | 'S04_REED_CHIME_GORGE' | 'S01_NORTHERN_GATEWAY';
  featheredGateway?: boolean;
}

export const V161_ACTIVE_CHUNKS: readonly ChunkCoord[] = [
  // Row cy = -3 (y = -1536 .. -1024)
  { cx: -1, cy: -3, subregion: 'S04_REED_CHIME_GORGE' },
  { cx: 0, cy: -3, subregion: 'S04_REED_CHIME_GORGE' },
  { cx: 1, cy: -3, subregion: 'S02_CHIME_MEADOWS' },
  { cx: 2, cy: -3, subregion: 'S02_CHIME_MEADOWS' },
  { cx: 3, cy: -3, subregion: 'S02_CHIME_MEADOWS' },
  // Row cy = -2 (y = -1024 .. -512)
  { cx: -1, cy: -2, subregion: 'S04_REED_CHIME_GORGE' },
  { cx: 0, cy: -2, subregion: 'S04_REED_CHIME_GORGE' },
  { cx: 1, cy: -2, subregion: 'S02_CHIME_MEADOWS' },
  { cx: 2, cy: -2, subregion: 'S02_CHIME_MEADOWS' },
  { cx: 3, cy: -2, subregion: 'S02_CHIME_MEADOWS' },
  // Row cy = -1 (y = -512 .. 0)
  { cx: -1, cy: -1, subregion: 'S04_REED_CHIME_GORGE' },
  { cx: 0, cy: -1, subregion: 'S04_REED_CHIME_GORGE' },
  { cx: 1, cy: -1, subregion: 'S02_CHIME_MEADOWS' },
  { cx: 2, cy: -1, subregion: 'S02_CHIME_MEADOWS' },
  { cx: 3, cy: -1, subregion: 'S02_CHIME_MEADOWS' },
  // Row cy = 0 (y = 0 .. 512 — Full-width seamless feathered apron merging invisibly onto S01!)
  { cx: 0, cy: 0, subregion: 'S01_NORTHERN_GATEWAY', featheredGateway: true },
  { cx: 1, cy: 0, subregion: 'S01_NORTHERN_GATEWAY', featheredGateway: true },
  { cx: 2, cy: 0, subregion: 'S01_NORTHERN_GATEWAY', featheredGateway: true },
  { cx: 3, cy: 0, subregion: 'S01_NORTHERN_GATEWAY', featheredGateway: true },
];

export interface RiverSample {
  centerX: number;
  halfWidth: number;
  poolFactor: number;
  isBraided: boolean;
  secondaryCenterX?: number;
  secondaryHalfWidth?: number;
}

/**
 * Smooth continuous downhill centerline of rv_reed_chime across Lower S04 (NE -> SW cascade):
 * Uses smooth C2 Gaussian basin curves (ZERO harsh plunge-pool cutoff!)
 */
export function sampleReedChimeRiver(worldY: number): RiverSample {
  const t = Math.max(0, Math.min(1, (worldY - -1536) / 1536));
  const baseX =
    118 -
    378 * t +
    Math.sin(t * Math.PI * 2.05) * 68 +
    Math.sin(t * Math.PI * 3.8 + 0.5) * 16;

  // Smooth C2 Gaussian plunge pool widening around y = -1115 (zero sharp step!)
  const poolD = (worldY - -1115) / 118;
  const poolFactor = Math.exp(-poolD * poolD * 1.9);
  const poolBulge = poolFactor * 66;

  // Smooth ford widening around y = -265
  const fordD = (worldY - -265) / 145;
  const fordBulge = Math.exp(-fordD * fordD * 2.1) * 38;

  // Gentle gorge pinch directly under the Hollow-Log Bridge (y = -682)
  const bridgeD = (worldY - -682) / 76;
  const bridgePinch = -Math.exp(-bridgeD * bridgeD * 2.4) * 14;

  const halfWidth = 50 + poolBulge + fordBulge + bridgePinch + Math.sin(worldY * 0.017) * 5;

  if (worldY > -448 && worldY < -10) {
    const bt = (worldY - -448) / 438;
    const arch = Math.sin(bt * Math.PI);
    return {
      centerX: baseX - arch * 52,
      halfWidth: Math.max(30, halfWidth * (0.74 + 0.14 * (1 - arch))),
      poolFactor,
      isBraided: true,
      secondaryCenterX: baseX + arch * 98,
      secondaryHalfWidth: 20 + arch * 18,
    };
  }

  return {
    centerX: baseX,
    halfWidth,
    poolFactor,
    isBraided: false,
  };
}

export const BRIDGE_CENTER_Y = -682;
export const BRIDGE_CENTER_X = Math.round(sampleReedChimeRiver(BRIDGE_CENTER_Y).centerX);
export const FALLS_CENTER_Y = -1210;
export const FALLS_CENTER_X = Math.round(sampleReedChimeRiver(FALLS_CENTER_Y).centerX) - 6;

export interface PathRibbon {
  id: string;
  width: number;
  kind: 'meadow_earth' | 'limestone_flag' | 'mossy_gorge_trail';
  points: Array<[number, number]>;
}

export const V161_ORGANIC_PATHS: readonly PathRibbon[] = [
  // 1. Grand S01 Archway Promenade -> Whispering Crossroads -> Resonance Amphitheater
  {
    id: 's01_to_amphitheater',
    width: 68,
    kind: 'meadow_earth',
    points: [
      [1112, 315],
      [1102, 215],
      [1086, 118],
      [1048, 12],
      [1018, -96],
      [1042, -214],
      [1102, -338],
      [1156, -468],
      [1182, -586],
    ],
  },
  // 2. Resonance Amphitheater -> Northern Sunlit Ridge Loop -> West Meadow Glade
  {
    id: 'amphitheater_north_loop',
    width: 58,
    kind: 'meadow_earth',
    points: [
      [1202, -700],
      [1256, -842],
      [1284, -996],
      [1218, -1148],
      [1080, -1232],
      [918, -1210],
      [796, -1086],
      [742, -918],
      [764, -764],
      [874, -674],
      [1028, -642],
    ],
  },
  // 3. Whispering Crossroads -> Hollow-Log River Bridge (centered directly on BRIDGE_CENTER_X!) -> West Bank
  {
    id: 'crossroads_to_bridge',
    width: 56,
    kind: 'mossy_gorge_trail',
    points: [
      [1018, -96],
      [884, -186],
      [748, -310],
      [636, -448],
      [548, -568],
      [414, -648],
      [256, -682],
      [BRIDGE_CENTER_X + 120, BRIDGE_CENTER_Y],
      [BRIDGE_CENTER_X, BRIDGE_CENTER_Y],
      [BRIDGE_CENTER_X - 125, BRIDGE_CENTER_Y + 4],
      [-268, -642],
      [-298, -518],
      [-296, -372],
    ],
  },
  // 4. West Glade -> Chime Falls Plunge Pool East Overlook
  {
    id: 'glade_to_cascade_overlook',
    width: 52,
    kind: 'mossy_gorge_trail',
    points: [
      [742, -918],
      [586, -982],
      [428, -1028],
      [272, -1054],
      [170, -1072],
    ],
  },
  // 5. Lower S04 Southern Return: Whispering Crossroads -> Braided Delta Ford -> West Bank Loop
  {
    id: 'crossroads_to_braided_ford',
    width: 54,
    kind: 'mossy_gorge_trail',
    points: [
      [1048, 12],
      [866, -12],
      [672, -52],
      [482, -104],
      [304, -172],
      [138, -228],
      [-32, -254],
      [-216, -264],
      [-318, -290],
    ],
  },
  // 6. West Bank Cascade Trail (Braided Ford -> Log Bridge -> Chime Falls West Bank)
  {
    id: 'west_bank_gorge_trail',
    width: 48,
    kind: 'mossy_gorge_trail',
    points: [
      [-296, -372],
      [-304, -545],
      [-286, -736],
      [-270, -906],
      [-252, -1042],
      [-210, -1118],
    ],
  },
];

export type V161SpriteSource = 'v161' | 'v80';

export interface V161PropPlacement {
  id: string;
  sprite: string;
  source: V161SpriteSource;
  x: number;
  y: number;
  layer: 'ysort' | 'ground_overlay' | 'canopy' | 'water_anim';
  swayGroup?: 'tall_canopy' | 'meadow_flora' | 'river_reeds' | 'ferns' | 'none';
  flipH?: boolean;
  scale?: number;
  animFrames?: number;
  animFps?: number;
  zOffset?: number;
  collider?: { ox: number; oy: number; rx: number; ry: number };
  shadow?: { ox: number; oy: number; rx: number; ry: number; strength: number };
}

export interface V161ColliderRect {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'cliff' | 'deep_water' | 'boundary_ridge' | 'waterfall';
}

export interface V161WaterZone {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'shallow_ford' | 'plunge_spray' | 'bridge_deck' | 'amphitheater_ring';
  currentX: number;
  currentY: number;
  speedMul: number;
}

export interface V161CodexEntryDef {
  id: string;
  region: string;
  zone: string;
  name: string;
  kind: 'organic' | 'harmonic' | 'surveyor';
  x: number;
  y: number;
  radius: number;
  linked_id: string;
  scan_note: string;
  sample_note: string;
}

export const V161_REGIONAL_CODEX_ENTRIES: readonly V161CodexEntryDef[] = [
  {
    id: 'glf_northern_arch_crossing',
    region: 'great_living_forest',
    zone: 'Whispering Crossroads',
    name: 'Northern Archway Ecotone',
    kind: 'organic',
    x: 1054,
    y: 44,
    radius: 132,
    linked_id: 'glf_resonance_amphitheater',
    scan_note: 'Beyond the Exposed Root Archway, the dense sanctuary canopy parts into sunlit golden meadow glades and the rushing murmur of a gorge river to the northwest.',
    sample_note: 'Logged S01->S02 transition humus: richer sunlit moss spores and pale limestone grit washed down from northern upland terraces.',
  },
  {
    id: 'glf_resonance_amphitheater',
    region: 'great_living_forest',
    zone: 'Chime Meadows',
    name: 'The Resonance Amphitheater',
    kind: 'harmonic',
    x: 1180,
    y: -640,
    radius: 158,
    linked_id: 'waystone_spiral',
    scan_note: 'Five ancient fluted Singing Reedwoods encircle a water-filled limestone basin. Your scan returns in layered harmonic fifths — an organic barometer grown by the forest itself.',
    sample_note: 'Recorded polyphonic chord cascade from the Resonance Basin. Acoustic modeling confirms these hollow trunks ring ~60 seconds ahead of incoming barometric storm fronts.',
  },
  {
    id: 'glf_sundrop_meadow_glade',
    region: 'great_living_forest',
    zone: 'Chime Meadows',
    name: 'Sun-Drop Grazing Glade',
    kind: 'organic',
    x: 786,
    y: -782,
    radius: 128,
    linked_id: 'glf_resonance_amphitheater',
    scan_note: 'Dense clusters of golden Sun-Drop Bulbs (Mellifera solaris) drink direct meadow sunlight here, surrounded by broad flattened herbivore grazing beds.',
    sample_note: 'Harvested Sun-Drop nectar sample: high-calorie natural electrolyte profile — primary daytime forage for native forest herds and safe for emergency field rations.',
  },
  {
    id: 'glf_hollow_log_bridge',
    region: 'great_living_forest',
    zone: 'Reed-Chime Gorge',
    name: 'Hollow-Log Gorge Crossing',
    kind: 'organic',
    x: BRIDGE_CENTER_X,
    y: BRIDGE_CENTER_Y,
    radius: 138,
    linked_id: 'glf_chime_falls_cascade',
    scan_note: 'A centuries-old fallen Elder Reedwood bridges the foaming gorge rapids. Its weathered bark and amber shelf fungi hum softly with every surge of water underneath.',
    sample_note: 'Logged water-cured heartwood fibers and amber bracket fungi stabilizing the span — dry passage above swift turquoise currents.',
  },
  {
    id: 'glf_chime_falls_cascade',
    region: 'great_living_forest',
    zone: 'Reed-Chime Gorge',
    name: 'Chime Falls Plunge Basin',
    kind: 'harmonic',
    x: FALLS_CENTER_X + 12,
    y: -1086,
    radius: 178,
    linked_id: 'glf_hollow_log_bridge',
    scan_note: 'Cold highland water spills in twin ribbons over stepped mossy basalt boulders into a glowing turquoise plunge pool, bathing nearby Mist-Berry sedges in sweet mineral spray.',
    sample_note: 'Sampled Reed-Chime River water & Mist-Berry cluster: pristine oxygenated freshwater with dissolved quartz electrolytes — confirming an upland spring source further north.',
  },
  {
    id: 'glf_braided_delta_ford',
    region: 'great_living_forest',
    zone: 'Reed-Chime Gorge',
    name: 'Lower Braided Ford',
    kind: 'organic',
    x: -162,
    y: -258,
    radius: 142,
    linked_id: 'sw_blight_trace',
    scan_note: 'Here the gorge river slows and splits around a mossy silt island lined with emerald Bog Lantern Reeds — the natural threshold sloping southwest toward drowned marshlands.',
    sample_note: 'Logged submerged river pebbles and luminous marsh-reed resin. Downstream sediments carry faint traces of root-marsh silt far below.',
  },
];

export const V161_SHOWCASE_WARPS: ReadonlyArray<{
  id: string;
  label: string;
  x: number;
  y: number;
  dir: number;
}> = [
  { id: 'archway_gateway', label: 'S01->S02 Exposed Root Archway Gateway', x: 1106, y: 245, dir: 1 },
  { id: 'whispering_crossroads', label: 'Whispering Crossroads (S02/S04 Fork)', x: 1024, y: -92, dir: 1 },
  { id: 'resonance_amphitheater', label: 'S02 The Resonance Amphitheater (GLF-L01)', x: 1180, y: -542, dir: 1 },
  { id: 'hollow_log_bridge', label: 'Lower S04 Hollow-Log River Bridge', x: BRIDGE_CENTER_X + 6, y: BRIDGE_CENTER_Y + 2, dir: 2 },
  { id: 'chime_falls_basin', label: 'Lower S04 Chime Falls Plunge Basin', x: 136, y: -1082, dir: 2 },
  { id: 'braided_ford', label: 'Lower S04 Braided Delta Ford', x: -162, y: -256, dir: 3 },
];

/**
 * Curated, deliberately composed handcrafted props (PASS 2 REFINED):
 *  - Every reused V80 titan trunk is properly paired with its real crown canopy (`crown_dome_a`/`crown_wide_b`)!
 *  - Hollow-Log Bridge is mathematically centered on `BRIDGE_CENTER_X` spanning bank-to-bank!
 *  - Double-cascade Chime Falls waterfall anchors directly on the stepped rocky lip above the plunge pool!
 *  - ZERO vegetation floating inside water channels!
 */
export function buildV161Props(): V161PropPlacement[] {
  const props: V161PropPlacement[] = [];
  const add = (p: V161PropPlacement): void => {
    props.push(p);
  };

  /** Helper: places a V80 titan trunk WITH its lush matching overhead canopy crown (never chopped off!) */
  const addCappedTitan = (
    id: string,
    trunkSprite: 'titan_buttress.png' | 'titan_gnarled.png' | 'titan_moss_pillar.png',
    crownSprite: 'crown_dome_a.png' | 'crown_wide_b.png',
    x: number,
    y: number,
    flipH = false,
    scale = 1.0,
  ): void => {
    add({
      id,
      sprite: trunkSprite,
      source: 'v80',
      x,
      y,
      layer: 'ysort',
      flipH,
      scale,
      collider: { ox: 0, oy: -22, rx: Math.round(44 * scale), ry: Math.round(22 * scale) },
      shadow: { ox: 8, oy: -6, rx: Math.round(86 * scale), ry: Math.round(38 * scale), strength: 0.42 },
    });
    add({
      id: `${id}_crown`,
      sprite: crownSprite,
      source: 'v80',
      x: x + (flipH ? -4 : 4),
      y: y - Math.round(218 * scale),
      layer: 'canopy',
      swayGroup: 'tall_canopy',
      flipH,
      scale: scale * 1.04,
      zOffset: 10,
    });
  };

  // =========================================================================
  // 1. HERO LANDMARK A — S02 THE RESONANCE AMPHITHEATER (GLF-L01 @ 1180,-640)
  // =========================================================================
  add({
    id: 'glf_resonance_basin_center',
    sprite: 'glf_resonance_basin_128x96_4x1.png',
    source: 'v161',
    x: 1180,
    y: -626,
    layer: 'ysort',
    animFrames: 4,
    animFps: 3.0,
    collider: { ox: 0, oy: -24, rx: 50, ry: 24 },
    shadow: { ox: 2, oy: -4, rx: 64, ry: 30, strength: 0.36 },
  });

  // Ring of 5 museum-grade ancient Singing Reedwoods framing the Amphitheater!
  const amphiTrees: Array<[string, string, number, number, boolean]> = [
    ['amphi_sentinel_nw', 'glf_fluted_reedwood_sentinel_184x280.png', 964, -756, false],
    ['amphi_sentinel_n', 'glf_ancient_meadow_canopy_240x290.png', 1178, -878, false],
    ['amphi_sentinel_ne', 'glf_fluted_reedwood_leaning_216x264.png', 1404, -746, true],
    ['amphi_sentinel_sw', 'glf_fluted_reedwood_leaning_216x264.png', 958, -498, false],
    ['amphi_sentinel_se', 'glf_fluted_reedwood_sentinel_184x280.png', 1398, -508, true],
  ];
  for (const [id, sprite, x, y, flipH] of amphiTrees) {
    add({
      id,
      sprite,
      source: 'v161',
      x,
      y,
      layer: 'ysort',
      flipH,
      collider: { ox: 0, oy: -24, rx: 42, ry: 22 },
      shadow: { ox: 10, oy: -8, rx: 88, ry: 42, strength: 0.42 },
    });
  }

  // Ring of 4 sculpted mossy acoustic standing menhirs echoing Waystone L03!
  const amphiStones: Array<[string, number, number, boolean]> = [
    ['amphi_menhir_w', 1064, -644, false],
    ['amphi_menhir_e', 1300, -640, true],
    ['amphi_menhir_nw', 1094, -746, false],
    ['amphi_menhir_ne', 1272, -742, true],
  ];
  for (const [id, x, y, flipH] of amphiStones) {
    add({
      id,
      sprite: 'glf_meadow_standing_stone_64x88.png',
      source: 'v161',
      x,
      y,
      layer: 'ysort',
      flipH,
      collider: { ox: 0, oy: -14, rx: 22, ry: 12 },
      shadow: { ox: 4, oy: -4, rx: 32, ry: 15, strength: 0.36 },
    });
  }

  // =========================================================================
  // 2. HERO LANDMARK B — LOWER S04 CHIME FALLS DOUBLE-CASCADE WATERFALL
  // =========================================================================
  add({
    id: 'chime_falls_curtain_main',
    sprite: 'glf_gorge_waterfall_curtain_240x192_4x1.png',
    source: 'v161',
    x: FALLS_CENTER_X + 8,
    y: FALLS_CENTER_Y + 26,
    layer: 'water_anim',
    animFrames: 4,
    animFps: 6.5,
    zOffset: -3,
  });
  add({
    id: 'chime_falls_plunge_foam',
    sprite: 'glf_waterfall_plunge_foam_168x64_4x1.png',
    source: 'v161',
    x: FALLS_CENTER_X + 6,
    y: -1090,
    layer: 'water_anim',
    animFrames: 4,
    animFps: 5.5,
    zOffset: -2,
  });

  // Organic stepped mossy basalt canyon cliffs cradling Chime Falls & Gorge Lip
  const gorgeCliffs: Array<[string, number, number, boolean, number]> = [
    ['cliff_falls_w1', -144, -1204, false, 1.04],
    ['cliff_falls_w2', -308, -1248, true, 1.12],
    ['cliff_falls_e1', 158, -1218, true, 1.06],
    ['cliff_falls_e2', 324, -1272, false, 1.10],
    ['cliff_gorge_nw1', -406, -982, false, 0.96],
    ['cliff_gorge_nw2', -416, -714, true, 0.94],
    ['cliff_gorge_ne_shelf', 488, -1124, true, 0.96],
    ['cliff_gorge_east_mid', 474, -448, false, 0.88],
  ];
  for (const [id, x, y, flipH, scale] of gorgeCliffs) {
    add({
      id,
      sprite: 'glf_canyon_basalt_cliff_face_176x112.png',
      source: 'v161',
      x,
      y,
      layer: 'ysort',
      flipH,
      scale,
      collider: { ox: 0, oy: -28, rx: Math.round(64 * scale), ry: Math.round(28 * scale) },
      shadow: { ox: 6, oy: -4, rx: Math.round(74 * scale), ry: Math.round(28 * scale), strength: 0.36 },
    });
  }

  // =========================================================================
  // 3. HERO LANDMARK C — HOLLOW-LOG RIVER BRIDGE (EXACTLY CENTERED ON RIVER!)
  // =========================================================================
  add({
    id: 'hollow_log_river_bridge',
    sprite: 'glf_hollow_log_river_bridge_224x112.png',
    source: 'v161',
    x: BRIDGE_CENTER_X,
    y: BRIDGE_CENTER_Y - 2,
    layer: 'ground_overlay',
    zOffset: -1,
    shadow: { ox: 0, oy: 18, rx: 98, ry: 24, strength: 0.38 },
  });

  // Natural mossy stone-and-root steps easing down from S02 Meadow into S04 Gorge
  add({
    id: 'terrace_steps_bridge_east',
    sprite: 'glf_mossy_terrace_steps_96x64.png',
    source: 'v161',
    x: 472,
    y: -610,
    layer: 'ground_overlay',
    zOffset: -2,
  });
  add({
    id: 'terrace_steps_crossroads_w',
    sprite: 'glf_mossy_terrace_steps_96x64.png',
    source: 'v161',
    x: 612,
    y: -78,
    layer: 'ground_overlay',
    zOffset: -2,
    flipH: true,
  });
  add({
    id: 'terrace_steps_falls_view',
    sprite: 'glf_mossy_terrace_steps_96x64.png',
    source: 'v161',
    x: 342,
    y: -1036,
    layer: 'ground_overlay',
    zOffset: -2,
  });

  // Natural wet stepping stones across the Braided Delta Ford (centered across both river branches!)
  const fordSample = sampleReedChimeRiver(-260);
  const fordStones: Array<[string, number, number, boolean]> = [
    ['ford_stones_west', Math.round(fordSample.centerX - 18), -264, false],
    ['ford_stones_mid', Math.round(fordSample.centerX + 54), -258, true],
    ['ford_stones_east', Math.round((fordSample.secondaryCenterX ?? fordSample.centerX + 98) - 4), -252, false],
  ];
  for (const [id, x, y, flipH] of fordStones) {
    add({
      id,
      sprite: 'glf_river_stepping_stones_64x44.png',
      source: 'v161',
      x,
      y,
      layer: 'ground_overlay',
      flipH,
      zOffset: -2,
    });
  }

  // Animated shimmering current foam strips tracing the downhill Reed-Chime River!
  const shimmerYs = [-1015, -918, -818, -748, -604, -504, -396, -310, -184, -92];
  for (let i = 0; i < shimmerYs.length; i++) {
    const sy = shimmerYs[i];
    const r = sampleReedChimeRiver(sy);
    add({
      id: `river_shimmer_${i}`,
      sprite: 'glf_river_current_shimmer_64x32_4x1.png',
      source: 'v161',
      x: Math.round(r.centerX + (i % 2 === 0 ? -8 : 8)),
      y: sy,
      layer: 'water_anim',
      animFrames: 4,
      animFps: 5.5 + (i % 3) * 0.5,
      flipH: i % 2 === 1,
      zOffset: -3,
    });
    if (r.isBraided && r.secondaryCenterX !== undefined) {
      add({
        id: `river_shimmer_b_${i}`,
        sprite: 'glf_river_current_shimmer_64x32_4x1.png',
        source: 'v161',
        x: Math.round(r.secondaryCenterX),
        y: sy + 14,
        layer: 'water_anim',
        animFrames: 4,
        animFps: 4.8,
        scale: 0.72,
        zOffset: -3,
      });
    }
  }

  // =========================================================================
  // 4. ORGANIC GATEWAY & FOREST CANOPY ARCHITECTURE (ZERO CHOPPED TITANS!)
  // =========================================================================
  // Capped V80 Titan Buttress & Gnarled Elders (each paired with its matching lush crown!)
  addCappedTitan('gw_titan_w', 'titan_buttress.png', 'crown_dome_a.png', 852, 206, false, 0.96);
  addCappedTitan('s02_titan_glade_nw', 'titan_gnarled.png', 'crown_wide_b.png', 612, -1042, false, 0.94);
  addCappedTitan('s02_titan_east_1', 'titan_buttress.png', 'crown_dome_a.png', 1672, -962, true, 0.96);
  addCappedTitan('s02_titan_east_4', 'titan_gnarled.png', 'crown_wide_b.png', 1728, -112, true, 0.94);
  addCappedTitan('s04_titan_falls_w', 'titan_buttress.png', 'crown_dome_a.png', -318, -1068, false, 0.96);
  addCappedTitan('s04_titan_gorge_e2', 'titan_gnarled.png', 'crown_wide_b.png', 392, -412, true, 0.94);
  addCappedTitan('s04_titan_delta_w1', 'titan_buttress.png', 'crown_dome_a.png', -404, -228, false, 0.96);

  // Full self-contained museum-grade V16.1 + verified V8.0 full trees!
  const fullTrees: Array<[string, string, V161SpriteSource, number, number, boolean, number]> = [
    // S01 -> S02 Organic Gateway Guardians
    ['gw_fluted_e', 'glf_fluted_reedwood_leaning_216x264.png', 'v161', 1352, 186, true, 1.0],
    ['gw_elder_far_w', 'glf_ancient_meadow_canopy_240x290.png', 'v161', 640, 148, false, 0.96],
    ['gw_sentinel_far_e', 'glf_fluted_reedwood_sentinel_184x280.png', 'v161', 1624, 152, false, 1.0],
    ['gw_v80_broad_nw', 'full_tree_broad_base.png', 'v80', 420, 164, false, 1.0],

    // S02 Chime Meadows — Varied ancient tree silhouettes & open sunlit sightlines!
    ['s02_tree_cross_e', 'glf_ancient_meadow_canopy_240x290.png', 'v161', 1364, -142, true, 1.0],
    ['s02_tree_cross_w', 'glf_fluted_reedwood_sentinel_184x280.png', 'v161', 804, -366, false, 0.96],
    ['s02_tree_glade_w', 'glf_fluted_reedwood_leaning_216x264.png', 'v161', 558, -764, false, 1.0],
    ['s02_tree_ridge_nw', 'glf_ancient_meadow_canopy_240x290.png', 'v161', 760, -1356, false, 1.0],
    ['s02_tree_ridge_n1', 'glf_fluted_reedwood_sentinel_184x280.png', 'v161', 1024, -1382, true, 1.02],
    ['s02_tree_ridge_n2', 'glf_fluted_reedwood_leaning_216x264.png', 'v161', 1298, -1366, false, 1.0],
    ['s02_tree_ridge_ne', 'glf_ancient_meadow_canopy_240x290.png', 'v161', 1554, -1248, true, 1.0],
    ['s02_tree_east_2', 'glf_fluted_reedwood_sentinel_184x280.png', 'v161', 1736, -692, false, 1.0],
    ['s02_tree_east_3', 'glf_ancient_meadow_canopy_240x290.png', 'v161', 1692, -396, false, 0.98],
    ['s02_tree_mid_accent', 'full_tree_broad_base.png', 'v80', 1492, -956, false, 0.96],
    ['s02_tree_mid_n', 'full_tree_redwood.png', 'v80', 964, -1012, true, 0.96],

    // Lower S04 Reed-Chime Gorge
    ['s04_tree_falls_e', 'glf_fluted_reedwood_leaning_216x264.png', 'v161', 284, -1158, true, 1.0],
    ['s04_tree_gorge_e1', 'glf_ancient_meadow_canopy_240x290.png', 'v161', 356, -826, false, 0.96],
    ['s04_tree_gorge_e3', 'glf_fluted_reedwood_sentinel_184x280.png', 'v161', 274, -46, false, 0.96],
    ['s04_tree_bridge_nw', 'glf_fluted_reedwood_leaning_216x264.png', 'v161', -216, -818, false, 0.98],
    ['s04_tree_bridge_sw', 'full_tree_rock.png', 'v80', -382, -552, false, 0.98],
    ['s04_tree_delta_w2', 'glf_ancient_meadow_canopy_240x290.png', 'v161', -376, 24, true, 0.96],
    ['s04_tree_delta_s', 'full_tree_broad_base.png', 'v80', 54, 42, false, 0.96],
    ['s04_tree_island', 'full_tree_redwood_flip.png', 'v80', -116, -344, false, 0.72],
  ];

  for (const [id, sprite, source, x, y, flipH, scale] of fullTrees) {
    add({
      id,
      sprite,
      source,
      x,
      y,
      layer: 'ysort',
      flipH,
      scale,
      collider: { ox: 0, oy: -22, rx: Math.round(38 * scale), ry: Math.round(20 * scale) },
      shadow: { ox: 8, oy: -6, rx: Math.round(80 * scale), ry: Math.round(36 * scale), strength: 0.40 },
    });
  }

  // =========================================================================
  // 5. BOTANICAL COLONIES, MOSSY BOULDERS & SHORE FLORA (ZERO WATER OVERLAP!)
  // =========================================================================
  const sundropClusters: Array<[number, number]> = [
    [1106, -568], [1252, -572], [1128, -708], [1244, -714],
    [762, -748], [824, -796], [716, -836], [858, -720],
    [942, -1148], [1072, -1180], [1192, -1080], [1292, -932],
    [1014, -296], [1174, -220], [924, -64], [1198, 92],
    [1464, -616], [1512, -456], [648, -564],
  ];
  sundropClusters.forEach(([x, y], i) => {
    add({
      id: `sundrop_bulb_${i}`,
      sprite: 'glf_sundrop_bulb_cluster_40x40_4x1.png',
      source: 'v161',
      x,
      y,
      layer: 'ysort',
      swayGroup: 'meadow_flora',
      animFrames: 4,
      animFps: 2.6 + (i % 3) * 0.4,
      flipH: i % 2 === 1,
    });
  });

  // Dynamically anchor Mist-Berry sedges strictly onto dry/damp RIVERBANKS (22px outside water edge!)
  const mistBerrySpecs: Array<{ y: number; side: -1 | 1; extra?: number }> = [
    { y: -1076, side: -1, extra: 26 },
    { y: -1004, side: -1, extra: 24 },
    { y: -1042, side: 1, extra: 28 },
    { y: -1096, side: 1, extra: 42 },
    { y: -918, side: 1, extra: 24 },
    { y: -864, side: -1, extra: 24 },
    { y: -742, side: 1, extra: 26 },
    { y: -726, side: -1, extra: 26 },
    { y: -584, side: 1, extra: 24 },
    { y: -564, side: -1, extra: 24 },
    { y: -448, side: 1, extra: 28 },
    { y: -420, side: -1, extra: 24 },
    { y: -196, side: -1, extra: 26 },
    { y: -164, side: 1, extra: 34 },
  ];
  mistBerrySpecs.forEach((spec, i) => {
    const r = sampleReedChimeRiver(spec.y);
    const refCenter = spec.side === 1 && r.isBraided && r.secondaryCenterX !== undefined ? r.secondaryCenterX : r.centerX;
    const refHW = spec.side === 1 && r.isBraided && r.secondaryHalfWidth !== undefined ? r.secondaryHalfWidth : r.halfWidth;
    const x = Math.round(refCenter + spec.side * (refHW + (spec.extra ?? 24)));
    add({
      id: `mist_berry_${i}`,
      sprite: 'glf_mist_berry_sedge_44x40.png',
      source: 'v161',
      x,
      y: spec.y,
      layer: 'ysort',
      swayGroup: 'river_reeds',
      flipH: i % 2 === 1,
    });
  });

  // Dynamically anchor Bog Lantern Reeds strictly on damp marsh-delta SHORES (never inside water!)
  const bogLanternSpecs: Array<{ y: number; side: -1 | 1; extra: number }> = [
    { y: -338, side: -1, extra: 22 },
    { y: -222, side: -1, extra: 26 },
    { y: -152, side: -1, extra: 24 },
    { y: -96, side: -1, extra: 24 },
    { y: -346, side: 1, extra: 24 },
    { y: -292, side: 1, extra: 24 },
    { y: -148, side: 1, extra: 24 },
    { y: -98, side: 1, extra: 28 },
  ];
  bogLanternSpecs.forEach((spec, i) => {
    const r = sampleReedChimeRiver(spec.y);
    const refCenter = spec.side === 1 && r.isBraided && r.secondaryCenterX !== undefined ? r.secondaryCenterX : r.centerX;
    const refHW = spec.side === 1 && r.isBraided && r.secondaryHalfWidth !== undefined ? r.secondaryHalfWidth : r.halfWidth;
    const x = Math.round(refCenter + spec.side * (refHW + spec.extra));
    add({
      id: `bog_lantern_${i}`,
      sprite: 'glf_bog_lantern_reed_36x64_4x1.png',
      source: 'v161',
      x,
      y: spec.y,
      layer: 'ysort',
      swayGroup: 'river_reeds',
      animFrames: 4,
      animFps: 3.0 + (i % 2) * 0.6,
      flipH: i % 2 === 1,
    });
  });

  // Verified V8.0 Lush Ferns & Woodland Bushes + V16.1 Spray Ferns (cohesive botanical layering!)
  const undergrowth: Array<[string, V161SpriteSource, number, number, boolean]> = [
    ['fern_cluster.png', 'v80', 996, 152, false],
    ['fern_cluster_flip.png', 'v80', 1214, 144, false],
    ['fern_cluster.png', 'v80', 1272, 266, false],
    ['bush_mid.png', 'v80', 1468, 254, true],
    ['bush_mid.png', 'v80', 914, 34, false],
    ['fern_cluster.png', 'v80', 1186, -54, true],
    ['glf_cordage_frond_lush_56x48.png', 'v161', 902, -408, false],
    ['bush_fg_small_flip.png', 'v80', 1074, -478, false],
    ['fern_cluster.png', 'v80', 1312, -448, false],
    ['bush_mid.png', 'v80', 1464, -764, true],
    ['glf_cordage_frond_lush_56x48.png', 'v161', 836, -938, false],
    ['bush_mid_dark.png', 'v80', 1004, -1264, true],
    ['fern_cluster.png', 'v80', 1344, -1132, false],
    ['bush_fg_huge.png', 'v80', 1524, -812, true],
    ['glf_spray_fern_cluster_52x44.png', 'v161', 516, -424, false],
    ['fern_cluster_small.png', 'v80', 412, -552, true],
    ['glf_spray_fern_cluster_52x44.png', 'v161', 224, -578, false],
    ['glf_spray_fern_cluster_52x44.png', 'v161', -238, -692, true],
    ['glf_spray_fern_cluster_52x44.png', 'v161', -218, -962, false],
    ['bush_mid_dark.png', 'v80', 226, -964, true],
    ['fern_cluster.png', 'v80', 308, -284, false],
    ['bush_mid.png', 'v80', 446, -196, true],
  ];
  undergrowth.forEach(([sprite, source, x, y, flipH], i) => {
    add({
      id: `undergrowth_${i}`,
      sprite,
      source,
      x,
      y,
      layer: 'ysort',
      swayGroup: 'ferns',
      flipH,
    });
  });

  // Real Verified V8.0 Sculpted Mossy Boulders (`mossy_boulder_cluster` & `mossy_boulder_small`!)
  const boulders: Array<[string, number, number, boolean]> = [
    ['mossy_boulder_cluster.png', 934, 126, false],
    ['mossy_boulder_small.png', 1274, 62, true],
    ['mossy_boulder_cluster_flip.png', 892, -264, false],
    ['mossy_boulder_small_flip.png', 1318, -284, false],
    ['mossy_boulder_cluster.png', 1484, -672, false],
    ['mossy_boulder_small.png', 684, -1156, true],
    ['mossy_boulder_cluster.png', 1146, -1298, false],
    ['mossy_boulder_small.png', 262, -1012, true],
    ['mossy_boulder_cluster_flip.png', -218, -1136, false],
    ['mossy_boulder_small.png', 222, -748, false],
    ['mossy_boulder_cluster.png', -196, -604, true],
    ['mossy_boulder_small_flip.png', 238, -262, false],
    ['mossy_boulder_cluster.png', -332, -396, true],
    ['mossy_boulder_small.png', 1572, -262, false],
    ['mossy_boulder_cluster_flip.png', 1586, -848, false],
  ];
  boulders.forEach(([sprite, x, y, flipH], i) => {
    const big = sprite.includes('cluster');
    add({
      id: `glf_mossy_boulder_${i}`,
      sprite,
      source: 'v80',
      x,
      y,
      layer: 'ysort',
      flipH,
      collider: { ox: 0, oy: -14, rx: big ? 36 : 22, ry: big ? 18 : 12 },
      shadow: { ox: 4, oy: -4, rx: big ? 44 : 28, ry: big ? 20 : 14, strength: 0.34 },
    });
  });

  return props;
}

export function buildV161Colliders(): V161ColliderRect[] {
  const rxTop = Math.round(sampleReedChimeRiver(-900).centerX);
  const rxBot = Math.round(sampleReedChimeRiver(-515).centerX);
  return [
    // Deep un-fordable rapids & waterfall basin (leaves Hollow-Log Bridge at BRIDGE_CENTER_Y & Braided Ford open!)
    { id: 'river_deep_upper_pool', x: FALLS_CENTER_X - 118, y: -1245, w: 236, h: 175, kind: 'waterfall' },
    { id: 'river_deep_gorge_n', x: rxTop - 48, y: -1028, w: 96, h: 282, kind: 'deep_water' },
    { id: 'river_deep_gorge_s', x: rxBot - 48, y: -616, w: 96, h: 204, kind: 'deep_water' },
    // Northern highland cliff rim
    { id: 'north_rim_west', x: -512, y: -1536, w: 1024, h: 160, kind: 'cliff' },
    { id: 'north_rim_east', x: 512, y: -1536, w: 1536, h: 120, kind: 'boundary_ridge' },
    // Western canyon rim
    { id: 'west_canyon_rim', x: -512, y: -1376, w: 86, h: 1376, kind: 'cliff' },
    // Eastern timber-basalt ridge cleanly west of V15.2 R05 (x >= 1806, y < -16)
    { id: 'east_r05_buffer_ridge', x: 1806, y: -1416, w: 242, h: 1416, kind: 'boundary_ridge' },
    // South-west marsh threshold rim (awaits V16.2 S03 expansion!)
    { id: 'sw_marsh_threshold', x: -512, y: -44, w: 840, h: 120, kind: 'boundary_ridge' },
  ];
}

export function buildV161WaterZones(): V161WaterZone[] {
  return [
    {
      id: 'braided_ford_crossing',
      x: -288,
      y: -318,
      w: 396,
      h: 124,
      kind: 'shallow_ford',
      currentX: -14.0,
      currentY: 10.0,
      speedMul: 0.78,
    },
    {
      id: 'hollow_log_bridge_deck',
      x: BRIDGE_CENTER_X - 112,
      y: BRIDGE_CENTER_Y - 38,
      w: 224,
      h: 76,
      kind: 'bridge_deck',
      currentX: 0.0,
      currentY: 0.0,
      speedMul: 1.0,
    },
    {
      id: 'chime_falls_spray_bank',
      x: FALLS_CENTER_X - 220,
      y: -1148,
      w: 448,
      h: 150,
      kind: 'plunge_spray',
      currentX: 0.0,
      currentY: 0.0,
      speedMul: 0.94,
    },
    {
      id: 'resonance_amphitheater_ring',
      x: 1012,
      y: -788,
      w: 340,
      h: 300,
      kind: 'amphitheater_ring',
      currentX: 0.0,
      currentY: 0.0,
      speedMul: 1.0,
    },
  ];
}
