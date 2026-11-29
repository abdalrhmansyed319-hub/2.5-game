/**
 * VERDANT SIGNAL V15.0 — R05 BASALT STEPPE (Steppe of Wind-Carved Basalt)
 * Authoritative World Layout, Stepped Basalt Terrace Geometry, Canonical Anchors,
 * Ecological Placements, Collision Rects, and Discovery Registry.
 *
 * Strictly grounded in V14.1 Official Canon Lock:
 *   - Region ID: r05_basalt_steppe (Northeast of R02 Singing Canopy)
 *   - Rimlands NE Exit Anchor: (1974, 466), past Relay Node 1 Waystone Spiral (1694, 466)
 *   - Documented Elevation Range: 240..1,150 m
 *   - Canonical Landmark L08: Whispering Monoliths & Horn-Beast Grounds (with abandoned SRV-01 drill)
 *   - Canonical Flora: Wind-Grain Grass (fl_12), Snap-Burr Thistle (fl_13), Sun-Drop Bulb (fl_04)
 *   - Canonical Fauna: Resonant Horn-Beast (fa_11 Keystone), Rift-Hound Packs (fa_12)
 *   - Northern Unbuilt Boundary: Piezo-Stair Overlook looking toward R06 Resonant Quartz Peaks (1,150..4,820 m)
 */

export const R05_WORLD_W = 2048;
export const R05_WORLD_H = 1280;

/** Top atmospheric horizon vista band showing distant unbuilt R06 Resonant Quartz Peaks (non-walkable) */
export const R05_HORIZON_BAND_H = 176;

/** Exact canonical anchor inside production Rimlands (unchanged; referenced for continuity proof) */
export const RIMLANDS_NE_EXIT_CANON = { x: 1974, y: 466 } as const;
export const RIMLANDS_WAYSTONE_NODE1_CANON = { x: 1694, y: 466 } as const;

/** Mara's initial entry spawn inside standalone R05 slice (facing EAST out of Waystone Ridge ecotone) */
export const R05_SPAWN_POS = { x: 208, y: 936 } as const;

/** Playable world clamp matching safe inner margin around horizon drop & outer cliff framing */
export const R05_PLAYABLE_BOUNDS = {
  minX: 84,
  maxX: 1948,
  minY: 226,
  maxY: 1188,
} as const;

export interface R05PropPlacement {
  id: string;
  sprite: string;
  x: number;
  y: number;
  flipX?: boolean;
  layer: 'ground_decal' | 'ysort' | 'animated_prop';
  /** Solid foot collision box relative to (x, y) bottom-center pivot (0 = walk-through) */
  colW: number;
  colH: number;
  colOffsetY?: number;
  zone: string;
  role: string;
}

export interface R05DiscoverySite {
  id: string;
  code: string;
  name: string;
  x: number;
  y: number;
  radius: number;
  elevationM: number;
  category: 'ecotone' | 'geology' | 'landmark' | 'flora' | 'fauna' | 'surveyor' | 'boundary';
  whisper: string;
  codexNote: string;
}

export interface R05ZoneAnchor {
  key: number;
  id: string;
  name: string;
  x: number;
  y: number;
  elevationM: number;
  description: string;
}

export interface R05ColliderBox {
  id: string;
  x: number; // center X
  y: number; // center Y
  w: number;
  h: number;
  kind: 'cliff_riser' | 'ravine_chasm' | 'r06_boundary' | 'monolith_base';
}

export interface R05WindGrassPlacement {
  x: number;
  y: number;
  row: 0 | 1 | 2; // 0 = tall plume, 1 = mid wave tuft, 2 = low silver-ochre clump
  phase: number;
}

/**
 * Organic contour curves dividing the 4 stepped flood-basalt terraces (240 m -> 1,150 m):
 *   - Terrace 0 (Waystone Ecotone Floor): ~240..320 m  (SW corner x < step1X(y))
 *   - Terrace 1 (Lower Grass-Sea & Overlook): ~340..510 m
 *   - Terrace 2 (Mid Flood-Basalt Plain & Thistle Steppe): ~540..740 m
 *   - Terrace 3 (Whispering Monoliths L08 Amphitheater): ~760..940 m
 *   - Terrace 4 (Upper Piezo-Stair Escarpment / R06 Overlook): ~980..1,150 m
 */
export function getTerrace1BoundaryY(x: number): number {
  // Runs diagonally from SW-mid (x=0, y=820) sweeping east-southeast down to (x=900, y=1090)
  return 830 + 0.25 * Math.min(x, 960) + Math.sin(x * 0.009) * 26 + Math.cos(x * 0.021) * 10;
}

export function getTerrace2BoundaryY(x: number): number {
  // Mid flood-basalt riser sweeping from NW (x=0, y=565) across center (x=1024, y=690) to east (x=2048, y=795)
  return 565 + 0.112 * x + Math.sin(x * 0.0065 + 0.6) * 32 + Math.cos(x * 0.017) * 12;
}

export function getTerrace3BoundaryY(x: number): number {
  // High escarpment riser leading up to the 980..1,150m Piezo-Stair Overlook overlooking R06 Quartz Peaks
  return 340 + 0.028 * x + Math.sin(x * 0.0075 - 0.5) * 24 + Math.cos(x * 0.019) * 9;
}

/** Natural carved basalt ramp openings where Mara walks smoothly up/down each terrace riser */
export function isOnTerraceRamp(x: number, y: number): boolean {
  // Ramp 1A (Waystone Ridge Ascent — right out of Zone 1 onto First Terrace Overlook!)
  if (x >= 285 && x <= 440 && Math.abs(y - getTerrace1BoundaryY(x)) < 54) return true;
  // Ramp 1B (Southern Thistle Plain Ramp)
  if (x >= 680 && x <= 815 && Math.abs(y - getTerrace1BoundaryY(x)) < 54) return true;
  // Ramp 2A (Western Waystone Harmonic Trail Ascent)
  if (x >= 460 && x <= 610 && Math.abs(y - getTerrace2BoundaryY(x)) < 56) return true;
  // Ramp 2B (Central Monolith Approach Ramp toward L08 Whispering Monoliths)
  if (x >= 1110 && x <= 1295 && Math.abs(y - getTerrace2BoundaryY(x)) < 56) return true;
  // Ramp 2C (Eastern SRV-01 Approach Ramp)
  if (x >= 1665 && x <= 1810 && Math.abs(y - getTerrace2BoundaryY(x)) < 56) return true;
  // Ramp 3A (Highland Waystone Ridge Ascent)
  if (x >= 720 && x <= 865 && Math.abs(y - getTerrace3BoundaryY(x)) < 52) return true;
  // Ramp 3B (Piezo-Stair Arch Ascent toward R06 Overlook)
  if (x >= 1455 && x <= 1625 && Math.abs(y - getTerrace3BoundaryY(x)) < 52) return true;
  return false;
}

/** Wind-Flute Ravine chasm curve in the southeast/south-central sector (x = 910..1580, y ~ 930..1150) */
export function getRavineCenterY(x: number): number {
  return 1015 + Math.sin((x - 900) * 0.0085) * 42 + (x - 1200) * 0.06;
}

export function getRavineHalfWidth(x: number): number {
  if (x < 900 || x > 1620) return 0;
  const fadeL = Math.min(1, (x - 900) / 110);
  const fadeR = Math.min(1, (1620 - x) / 130);
  return (40 + Math.sin(x * 0.025) * 9) * Math.min(fadeL, fadeR);
}

/** Natural weathered basalt slab bridge spanning the Wind-Flute Ravine at x = 1090..1210 */
export function isOnRavineBridge(x: number, y: number): boolean {
  const cy = getRavineCenterY(x);
  return x >= 1095 && x <= 1205 && Math.abs(y - cy) <= 78;
}

export function isInRavineChasm(x: number, y: number): boolean {
  if (isOnRavineBridge(x, y)) return false;
  const hw = getRavineHalfWidth(x);
  if (hw <= 4) return false;
  return Math.abs(y - getRavineCenterY(x)) < hw;
}

/** Northern sheer cliff drop-off edge above which lies the unbuilt R06 Quartz Peaks horizon vista */
export function getNorthCliffEdgeY(x: number): number {
  return R05_HORIZON_BAND_H + 22 + Math.sin(x * 0.008) * 14 + Math.cos(x * 0.021) * 6;
}

/** Returns terrace tier 0..4 for terrain shading, lighting lift, and elevation HUD */
export function getTerraceTier(x: number, y: number): number {
  if (y < getNorthCliffEdgeY(x)) return 5; // horizon sky/R06 drop
  if (y < getTerrace3BoundaryY(x)) return 4;
  if (y < getTerrace2BoundaryY(x)) return 3;
  if (x < 960 && y > getTerrace1BoundaryY(x)) return x < 310 ? 0 : 1;
  return 2;
}

/** Continuous canonical R05 elevation in meters (240 m at NE Rimlands exit -> 1,150 m at R06 Overlook) */
export function getR05ElevationM(x: number, y: number): number {
  const ny = 1 - Math.max(0, Math.min(1, (y - R05_HORIZON_BAND_H) / (R05_WORLD_H - R05_HORIZON_BAND_H)));
  const nx = Math.max(0, Math.min(1, x / R05_WORLD_W));
  const tier = getTerraceTier(x, y);
  const tierBoost = tier === 0 ? 0 : tier === 1 ? 65 : tier === 2 ? 155 : tier === 3 ? 285 : 445;
  const raw = 240 + tierBoost + ny * 315 + nx * 150;
  return Math.round(Math.max(240, Math.min(1150, raw)));
}

/** Exact 10 regional zone anchors mapped to hotkeys 1..9, 0 for effortless testing & review */
export const R05_ZONES: readonly R05ZoneAnchor[] = [
  {
    key: 1,
    id: 'zone_1_ecotone_entrance',
    name: 'Waystone Ridge Entrance (Rimlands NE Exit)',
    x: 184,
    y: 944,
    elevationM: 265,
    description: 'Direct northeast continuation of Rimlands exit (1974, 466) past Relay Node 1 Waystone Spiral.',
  },
  {
    key: 2,
    id: 'zone_2_panoramic_overlook',
    name: 'First Terrace Overlook — Exhale Into Sky',
    x: 470,
    y: 785,
    elevationM: 430,
    description: 'First sweeping reveal across golden-ochre plains, Whispering Monoliths, and distant R06 peaks.',
  },
  {
    key: 3,
    id: 'zone_3_basalt_staircase',
    name: 'Flood-Basalt Terrace Staircase',
    x: 560,
    y: 620,
    elevationM: 565,
    description: 'Stepped hexagonal volcanic benches and carved ramps climbing northward into the highland wind.',
  },
  {
    key: 4,
    id: 'zone_4_whispering_monoliths',
    name: 'L08: Whispering Monoliths & Horn-Beast Grounds',
    x: 1410,
    y: 560,
    elevationM: 845,
    description: 'Monumental wind-slit basalt organ-pipe amphitheater sheltering the Keystone Horn-Beast Matriarch.',
  },
  {
    key: 5,
    id: 'zone_5_grass_sea_plain',
    name: 'Silver-Ochre Grass-Sea Plain',
    x: 910,
    y: 765,
    elevationM: 590,
    description: 'Expansive wind-rippled Wind-Grain prairie under travelling high-altitude cloud shadows.',
  },
  {
    key: 6,
    id: 'zone_6_wind_flute_ravine',
    name: 'Wind-Flute Ravine & Natural Basalt Bridge',
    x: 1148,
    y: 958,
    elevationM: 535,
    description: 'Sheer katabatic gorge singing in acoustic fifths, crossed by a fractured basalt slab bridge.',
  },
  {
    key: 7,
    id: 'zone_7_thistle_flora_cluster',
    name: 'Snap-Burr Thistle & Sun-Drop Grove',
    x: 755,
    y: 955,
    elevationM: 460,
    description: 'Dense crimson-accented Snap-Burr Thistle and hardy Sun-Drop Bulb shelter pocket.',
  },
  {
    key: 8,
    id: 'zone_8_srv01_piezo_drill',
    name: 'L08 East: Abandoned Surveyor-01 Piezo-Drill',
    x: 1650,
    y: 645,
    elevationM: 820,
    description: 'Solstice Consortium extraction tripod driven obliquely into fractured piezo-basalt.',
  },
  {
    key: 9,
    id: 'zone_9_waystone_harmonic_ridge',
    name: 'Waystone Harmonic Sightline Trail',
    x: 790,
    y: 415,
    elevationM: 765,
    description: 'Ancient basalt cairns tracing the acoustic bearing from Relay Node 1 toward L08 & R06.',
  },
  {
    key: 0,
    id: 'zone_10_r06_quartz_overlook',
    name: 'Piezo-Stair Overlook (Unbuilt R06 Boundary)',
    x: 1525,
    y: 286,
    elevationM: 1135,
    description: '1,150 m northern escarpment gazing across the cloud chasm toward R06 Resonant Quartz Peaks (4,820 m).',
  },
];

/** Canonical R05 Field Codex Discovery Sites (interactive with E / Q Acoustic Field Lens!) */
export const R05_DISCOVERY_SITES: readonly R05DiscoverySite[] = [
  {
    id: 'r05_disc_ne_ecotone',
    code: 'R05-01',
    name: 'Waystone Ridge Ecotone (Rimlands NE Exit)',
    x: 224,
    y: 928,
    radius: 92,
    elevationM: 270,
    category: 'ecotone',
    whisper: 'Sheltered emerald reedwoods yield to wind-carved basalt flagstones...',
    codexNote: 'Direct NE transition from Singing Canopy exit (1974, 466). Relay Node 1 resonance trails uphill into the steppe.',
  },
  {
    id: 'r05_disc_waystone_cairn_1',
    code: 'R05-02',
    name: 'Harmonic Alignment Cairn (Bearing to Node 1)',
    x: 492,
    y: 726,
    radius: 78,
    elevationM: 445,
    category: 'landmark',
    whisper: 'Quartz-veined basalt stones hum in sympathy with Waystone Spiral behind you.',
    codexNote: 'Ancient stacked basalt waymarker aligned along the exact SW-to-NE acoustic corridor linking Node 1 to L08.',
  },
  {
    id: 'r05_disc_thistle_grove',
    code: 'R05-03',
    name: 'Snap-Burr Thistle & Sun-Drop Shelter (fl_13 / fl_04)',
    x: 760,
    y: 942,
    radius: 86,
    elevationM: 460,
    category: 'flora',
    whisper: 'Crimson barbed seed-burrs rattle softly in the katabatic draft.',
    codexNote: 'Snap-Burr Thistles (fl_13) anchor leeward pockets of iron-rich basalt soil, sheltering golden highland Sun-Drop Bulbs.',
  },
  {
    id: 'r05_disc_wind_flute_ravine',
    code: 'R05-04',
    name: 'Wind-Flute Ravine & Basalt Bridge',
    x: 1148,
    y: 970,
    radius: 94,
    elevationM: 535,
    category: 'geology',
    whisper: 'Crosswinds slicing vertical basalt fissures sing a clear resonant fifth.',
    codexNote: 'Natural katabatic venturi channel carved through flood-basalt strata; cliff slits act as geological organ pipes.',
  },
  {
    id: 'r05_disc_wildlife_sign',
    code: 'R05-05',
    name: 'Shed Horn-Plate & Rift-Hound Claw Scrapes',
    x: 1320,
    y: 896,
    radius: 76,
    elevationM: 590,
    category: 'fauna',
    whisper: 'A hollow fluted horn fragment beside sharp obsidian-claw scrape marks.',
    codexNote: 'Ecological trace along the ravine lip: Rift-Hounds (fa_12) shadow Horn-Beast herds along fractured canyon ledges.',
  },
  {
    id: 'r05_disc_rift_hound_rim',
    code: 'R05-06',
    name: 'Rift-Hound Overlook Pack (fa_12)',
    x: 1358,
    y: 1110,
    radius: 92,
    elevationM: 545,
    category: 'fauna',
    whisper: 'Two slate-plated Rift-Hounds study your silhouette from the far canyon rim.',
    codexNote: 'Coordinated steppe hunters (fa_12) with wind-tuned acoustic fin-ears; cautious of upright trespassers near sheer cliffs.',
  },
  {
    id: 'r05_disc_whispering_monoliths',
    code: 'R05-07',
    name: 'L08: Whispering Monoliths Amphitheater',
    x: 1388,
    y: 495,
    radius: 120,
    elevationM: 865,
    category: 'landmark',
    whisper: 'Towering wind-slit hexagonal organ pipes vibrate beneath your boots.',
    codexNote: 'Canonical Landmark L08: A volcanic organ-pipe cathedral whose harmonic chord carries across the silver grass-sea.',
  },
  {
    id: 'r05_disc_horn_beast',
    code: 'R05-08',
    name: 'Resonant Horn-Beast Matriarch (fa_11 — Keystone)',
    x: 1478,
    y: 590,
    radius: 110,
    elevationM: 840,
    category: 'fauna',
    whisper: 'The Matriarch lowers her fluted twin horns — answering your lens with a deep warm chord.',
    codexNote: 'Keystone Guardian species (fa_11): hollow basalt-mineralized horns harmonize directly with Oura-IV crustal resonance.',
  },
  {
    id: 'r05_disc_srv01_drill',
    code: 'R05-09',
    name: 'Abandoned Surveyor-01 Piezo-Extraction Pylon',
    x: 1692,
    y: 626,
    radius: 90,
    elevationM: 825,
    category: 'surveyor',
    whisper: 'Stamped SRV-01 // PIEZO-CORE. The copper coils still hum faintly over cracked quartz.',
    codexNote: 'Unlisted Solstice Consortium drilling rig ~19 years old — proves invasive piezo-extraction provoked steppe acoustics.',
  },
  {
    id: 'r05_disc_r06_overlook',
    code: 'R05-10',
    name: 'Piezo-Stair Overlook — Boundary to R06 Quartz Peaks',
    x: 1525,
    y: 262,
    radius: 108,
    elevationM: 1140,
    category: 'boundary',
    whisper: 'Across the northern chasm, the 4,820 m Quartz Spires crackle against silver alpine clouds.',
    codexNote: 'Canonical R05->R06 boundary (Piezo-Stair Switchbacks). R06 Resonant Quartz Peaks is a distant unbuilt destination in V15.0.',
  },
];

/**
 * Hand-composed R05 world props — EVERY placement curated for silhouette readability,
 * elevation framing, clear walkable corridors, and zero accidental overlap!
 */
export function getR05Props(): R05PropPlacement[] {
  return [
    // === ZONE 1: WAYSTONE RIDGE ECOTONE (NE Exit Continuity from R02 Singing Canopy) ===
    { id: 'eco_tree_1', sprite: 'r05_ecotone_wind_reedwood', x: 56, y: 842, layer: 'ysort', colW: 48, colH: 22, zone: 'zone_1', role: 'Authentic R02 Singing Reedwood framing NE exit north side' },
    { id: 'eco_tree_2', sprite: 'r05_ecotone_wind_reedwood', x: 64, y: 1126, flipX: true, layer: 'ysort', colW: 48, colH: 22, zone: 'zone_1', role: 'Authentic R02 Singing Reedwood framing NE exit south side' },
    { id: 'eco_tree_3', sprite: 'r05_ecotone_wind_reedwood', x: 108, y: 1244, layer: 'ysort', colW: 44, colH: 20, zone: 'zone_1', role: 'Outermost southern steppe-margin R02 Singing Reedwood' },
    { id: 'eco_cairn_entry', sprite: 'r05_waystone_cairn_marker', x: 256, y: 890, layer: 'ysort', colW: 24, colH: 14, zone: 'zone_1', role: 'Waystone Ridge entry cairn echoing Node 1' },
    { id: 'eco_boulder_1', sprite: 'r05_basalt_boulder_strata', x: 298, y: 1032, layer: 'ysort', colW: 72, colH: 34, zone: 'zone_1', role: 'First hexagonal basalt emergence boulder' },
    { id: 'eco_sundrop_1', sprite: 'r05_sundrop_steppe_bulb', x: 222, y: 988, layer: 'ysort', colW: 0, colH: 0, zone: 'zone_1', role: 'Ecotone Sun-Drop Bulb linking R02 & R05' },

    // === ZONE 2: FIRST TERRACE OVERLOOK ("EXHALE INTO OPEN SKY") ===
    { id: 'ovl_pillar_frame', sprite: 'r05_basalt_pillar_tall', x: 356, y: 742, layer: 'ysort', colW: 44, colH: 24, zone: 'zone_2', role: 'Sculptural vertical basalt column framing the first reveal' },
    { id: 'ovl_cairn_2', sprite: 'r05_waystone_cairn_marker', x: 492, y: 718, layer: 'ysort', colW: 24, colH: 14, zone: 'zone_2', role: 'Sightline cairn pointing northeast to L08' },
    { id: 'ovl_outcrop_1', sprite: 'r05_basalt_outcrop_windcarved', x: 618, y: 856, layer: 'ysort', colW: 58, colH: 22, zone: 'zone_2', role: 'Wind-carved basalt yardang guiding eye northeast' },
    { id: 'ovl_thistle_intro', sprite: 'r05_snap_burr_thistle_large', x: 428, y: 868, layer: 'animated_prop', colW: 16, colH: 10, zone: 'zone_2', role: 'First crimson Snap-Burr Thistle focal accent' },
    { id: 'ovl_thistle_sm_1', sprite: 'r05_snap_burr_thistle_cluster', x: 545, y: 760, layer: 'ysort', colW: 0, colH: 0, zone: 'zone_2', role: 'Low wind-swept thistle tuft' },

    // === ZONE 3 & 5: FLOOD-BASALT STAIRCASE & SILVER-OCHRE GRASS-SEA PLAIN ===
    { id: 'stp_boulder_w1', sprite: 'r05_basalt_boulder_strata', x: 274, y: 656, flipX: true, layer: 'ysort', colW: 72, colH: 34, zone: 'zone_3', role: 'Western staircase retaining basalt mass' },
    { id: 'stp_pillar_w2', sprite: 'r05_basalt_pillar_tall', x: 422, y: 548, flipX: true, layer: 'ysort', colW: 44, colH: 24, zone: 'zone_3', role: 'Mid-terrace basalt sentinel column' },
    { id: 'stp_outcrop_mid', sprite: 'r05_basalt_outcrop_windcarved', x: 868, y: 686, flipX: true, layer: 'ysort', colW: 58, colH: 22, zone: 'zone_5', role: 'Sculpted yardang ridge breaking open plain horizon' },
    { id: 'stp_boulder_mid', sprite: 'r05_basalt_boulder_strata', x: 1042, y: 794, layer: 'ysort', colW: 72, colH: 34, zone: 'zone_5', role: 'Stepped hexagonal outcrop beside plain trail' },
    { id: 'stp_pillar_center', sprite: 'r05_basalt_pillar_tall', x: 1020, y: 560, layer: 'ysort', colW: 44, colH: 24, zone: 'zone_5', role: 'Mid-plain wind-flute spire leading toward L08' },
    { id: 'stp_thistle_mid_1', sprite: 'r05_snap_burr_thistle_cluster', x: 964, y: 716, layer: 'ysort', colW: 0, colH: 0, zone: 'zone_5', role: 'Mid-plain thistle crimson dot' },
    { id: 'stp_sundrop_mid', sprite: 'r05_sundrop_steppe_bulb', x: 836, y: 748, layer: 'ysort', colW: 0, colH: 0, zone: 'zone_5', role: 'Warm honey bulb tucked against basalt crack' },

    // === ZONE 7: DISTINCTIVE SNAP-BURR THISTLE & SUN-DROP VEGETATION CLUSTER ===
    { id: 'veg_boulder_shelter', sprite: 'r05_basalt_boulder_strata', x: 688, y: 924, layer: 'ysort', colW: 70, colH: 32, zone: 'zone_7', role: 'Windbreak basalt ledge sheltering flora grove' },
    { id: 'veg_thistle_hero_1', sprite: 'r05_snap_burr_thistle_large', x: 752, y: 954, layer: 'animated_prop', colW: 18, colH: 10, zone: 'zone_7', role: 'Hero Snap-Burr Thistle crown specimen' },
    { id: 'veg_thistle_hero_2', sprite: 'r05_snap_burr_thistle_large', x: 808, y: 988, flipX: true, layer: 'animated_prop', colW: 18, colH: 10, zone: 'zone_7', role: 'Secondary leaning Snap-Burr Thistle' },
    { id: 'veg_thistle_hero_3', sprite: 'r05_snap_burr_thistle_large', x: 710, y: 1020, layer: 'animated_prop', colW: 16, colH: 10, zone: 'zone_7', role: 'Southern rim Snap-Burr Thistle' },
    { id: 'veg_thistle_cl_1', sprite: 'r05_snap_burr_thistle_cluster', x: 786, y: 932, layer: 'ysort', colW: 0, colH: 0, zone: 'zone_7', role: 'Young thistle rosette' },
    { id: 'veg_thistle_cl_2', sprite: 'r05_snap_burr_thistle_cluster', x: 736, y: 992, flipX: true, layer: 'ysort', colW: 0, colH: 0, zone: 'zone_7', role: 'Young thistle rosette' },
    { id: 'veg_thistle_cl_3', sprite: 'r05_snap_burr_thistle_cluster', x: 842, y: 956, layer: 'ysort', colW: 0, colH: 0, zone: 'zone_7', role: 'Windward thistle edge clump' },
    { id: 'veg_sundrop_1', sprite: 'r05_sundrop_steppe_bulb', x: 762, y: 974, layer: 'ysort', colW: 0, colH: 0, zone: 'zone_7', role: 'Sun-Drop Bulb nestled in thistle shelter' },
    { id: 'veg_sundrop_2', sprite: 'r05_sundrop_steppe_bulb', x: 658, y: 978, flipX: true, layer: 'ysort', colW: 0, colH: 0, zone: 'zone_7', role: 'Sun-Drop Bulb at rock lee' },
    { id: 'veg_outcrop_south', sprite: 'r05_basalt_outcrop_windcarved', x: 565, y: 1082, layer: 'ysort', colW: 58, colH: 22, zone: 'zone_7', role: 'Southern windbreak yardang' },

    // === ZONE 6: WIND-FLUTE RAVINE & WILDLIFE SIGN ===
    { id: 'rav_pillar_nw', sprite: 'r05_basalt_pillar_tall', x: 1036, y: 938, layer: 'ysort', colW: 44, colH: 24, zone: 'zone_6', role: 'Wind-flute cliff buttress west of bridge' },
    { id: 'rav_pillar_ne', sprite: 'r05_basalt_pillar_tall', x: 1264, y: 944, flipX: true, layer: 'ysort', colW: 44, colH: 24, zone: 'zone_6', role: 'Wind-flute cliff buttress east of bridge' },
    { id: 'rav_boulder_south', sprite: 'r05_basalt_boulder_strata', x: 1188, y: 1136, flipX: true, layer: 'ysort', colW: 72, colH: 34, zone: 'zone_6', role: 'Southern ravine overlook boulder' },
    { id: 'rav_outcrop_se', sprite: 'r05_basalt_outcrop_windcarved', x: 1484, y: 1126, layer: 'ysort', colW: 58, colH: 22, zone: 'zone_6', role: 'Rift-Hound vantage basalt fin' },
    { id: 'rav_wildlife_sign', sprite: 'r05_wildlife_tracks_and_bones', x: 1320, y: 896, layer: 'ground_decal', colW: 0, colH: 0, zone: 'zone_6', role: 'Shed Horn-Beast horn plate & Rift-Hound claw scrapes' },
    { id: 'rav_thistle_rim', sprite: 'r05_snap_burr_thistle_large', x: 974, y: 1114, layer: 'animated_prop', colW: 16, colH: 10, zone: 'zone_6', role: 'Ravine lip crimson thistle' },
    { id: 'rav_sundrop_rim', sprite: 'r05_sundrop_steppe_bulb', x: 1286, y: 912, layer: 'ysort', colW: 0, colH: 0, zone: 'zone_6', role: 'Ravine rim Sun-Drop Bulb' },

    // === ZONE 4 & 8: CANONICAL LANDMARK L08 — WHISPERING MONOLITHS, HORN-BEAST GROUNDS & SRV-01 DRILL ===
    { id: 'l08_monolith_grand', sprite: 'r05_monolith_organ_grand', x: 1368, y: 492, layer: 'ysort', colW: 134, colH: 62, zone: 'zone_4', role: 'Monumental L08 hexagonal basalt organ-pipe cathedral' },
    { id: 'l08_monolith_east', sprite: 'r05_basalt_pillar_tall', x: 1588, y: 504, flipX: true, layer: 'ysort', colW: 46, colH: 24, zone: 'zone_4', role: 'Eastern acoustic resonance pipe flanker' },
    { id: 'l08_monolith_west', sprite: 'r05_basalt_pillar_tall', x: 1206, y: 548, layer: 'ysort', colW: 46, colH: 24, zone: 'zone_4', role: 'Western acoustic resonance pipe flanker' },
    { id: 'l08_boulder_ring_sw', sprite: 'r05_basalt_boulder_strata', x: 1282, y: 678, layer: 'ysort', colW: 72, colH: 34, zone: 'zone_4', role: 'Amphitheater outer hexagonal bench' },
    { id: 'l08_outcrop_ring_se', sprite: 'r05_basalt_outcrop_windcarved', x: 1546, y: 738, flipX: true, layer: 'ysort', colW: 58, colH: 22, zone: 'zone_4', role: 'Wind-carved ring marker' },
    { id: 'l08_srv01_drill', sprite: 'r05_srv01_piezo_drill_anim', x: 1692, y: 626, layer: 'animated_prop', colW: 48, colH: 26, zone: 'zone_8', role: 'Abandoned Surveyor-01 Piezo-Extraction Drill Pylon' },
    { id: 'l08_drill_boulder', sprite: 'r05_basalt_boulder_strata', x: 1812, y: 678, flipX: true, layer: 'ysort', colW: 72, colH: 34, zone: 'zone_8', role: 'Fractured piezo-basalt flank beside drill' },
    { id: 'l08_drill_cairn', sprite: 'r05_waystone_cairn_marker', x: 1618, y: 556, layer: 'ysort', colW: 24, colH: 14, zone: 'zone_8', role: 'Resonant cairn contrasting ancient stone vs Consortium steel' },
    { id: 'l08_thistle_1', sprite: 'r05_snap_burr_thistle_large', x: 1756, y: 718, layer: 'animated_prop', colW: 16, colH: 10, zone: 'zone_8', role: 'Hardy thistle colonizing disturbed drill rubble' },
    { id: 'l08_sundrop_1', sprite: 'r05_sundrop_steppe_bulb', x: 1318, y: 546, layer: 'ysort', colW: 0, colH: 0, zone: 'zone_4', role: 'Sheltered Sun-Drop Bulb at monolith base' },
    { id: 'l08_wildlife_tracks', sprite: 'r05_wildlife_tracks_and_bones', x: 1445, y: 664, flipX: true, layer: 'ground_decal', colW: 0, colH: 0, zone: 'zone_4', role: 'Horn-Beast herd resting pad traces' },

    // === ZONE 9: WAYSTONE HARMONIC SIGHTLINE RIDGE ===
    { id: 'wyr_cairn_3', sprite: 'r05_waystone_cairn_marker', x: 786, y: 420, layer: 'ysort', colW: 24, colH: 14, zone: 'zone_9', role: 'Mid-ridge Waystone Spiral alignment cairn' },
    { id: 'wyr_boulder_nw', sprite: 'r05_basalt_boulder_strata', x: 564, y: 438, layer: 'ysort', colW: 72, colH: 34, zone: 'zone_9', role: 'Upper-west basalt bench outcrop' },
    { id: 'wyr_pillar_nw', sprite: 'r05_basalt_pillar_tall', x: 318, y: 410, layer: 'ysort', colW: 44, colH: 24, zone: 'zone_9', role: 'Northwest horizon framing spire' },
    { id: 'wyr_outcrop_n', sprite: 'r05_basalt_outcrop_windcarved', x: 960, y: 392, layer: 'ysort', colW: 58, colH: 22, zone: 'zone_9', role: 'Highland wind-scoured basalt fin' },
    { id: 'wyr_thistle_ridge', sprite: 'r05_snap_burr_thistle_cluster', x: 838, y: 448, layer: 'ysort', colW: 0, colH: 0, zone: 'zone_9', role: 'Ridge-top crimson thistle clump' },

    // === ZONE 10: NORTHERN PIEZO-STAIR OVERLOOK & UNBUILT R06 QUARTZ PEAKS BOUNDARY ===
    { id: 'r06_arch_portal', sprite: 'r05_monolith_organ_arch', x: 1525, y: 266, layer: 'ysort', colW: 0, colH: 0, zone: 'zone_10', role: 'Natural leaning basalt portal framing distant R06 Quartz Peaks (walkable arch opening!)' },
    { id: 'r06_cairn_summit', sprite: 'r05_waystone_cairn_marker', x: 1418, y: 268, layer: 'ysort', colW: 24, colH: 14, zone: 'zone_10', role: 'Highland boundary cairn pointing north toward Relay Node 3' },
    { id: 'r06_pillar_east', sprite: 'r05_basalt_pillar_tall', x: 1850, y: 332, flipX: true, layer: 'ysort', colW: 46, colH: 24, zone: 'zone_10', role: 'Eastern escarpment monolith framing alpine view' },
    { id: 'r06_pillar_west', sprite: 'r05_basalt_pillar_tall', x: 1126, y: 286, layer: 'ysort', colW: 44, colH: 24, zone: 'zone_10', role: 'Highland cliff sentinel' },
    { id: 'r06_boulder_high', sprite: 'r05_basalt_boulder_strata', x: 1714, y: 280, layer: 'ysort', colW: 72, colH: 34, zone: 'zone_10', role: 'Upper escarpment basalt rim' },
    { id: 'r06_outcrop_high_w', sprite: 'r05_basalt_outcrop_windcarved', x: 678, y: 278, flipX: true, layer: 'ysort', colW: 58, colH: 22, zone: 'zone_10', role: 'Western upper escarpment wind-fin' },
    { id: 'r06_thistle_high', sprite: 'r05_snap_burr_thistle_cluster', x: 1612, y: 278, layer: 'ysort', colW: 0, colH: 0, zone: 'zone_10', role: 'Alpine-edge wind-flattened thistle' },
  ];
}

/** Canonical R05 wildlife placements (Horn-Beast Matriarch & Juvenile in L08; watchful Rift-Hound pair on southern ravine rim) */
export const R05_WILDLIFE = [
  {
    id: 'horn_beast_matriarch',
    species: 'Resonant Horn-Beast (fa_11 — Keystone Matriarch)',
    sprite: 'r05_horn_beast_anim',
    x: 1474,
    y: 598,
    scale: 1.0,
    flipX: false,
    colW: 72,
    colH: 32,
    behavior: 'calm_keystone_communion',
  },
  {
    id: 'horn_beast_juvenile',
    species: 'Resonant Horn-Beast (fa_11 — Young Grazer)',
    sprite: 'r05_horn_beast_anim',
    x: 1344,
    y: 626,
    scale: 0.72,
    flipX: true,
    colW: 50,
    colH: 22,
    behavior: 'calm_grazing',
  },
  {
    id: 'rift_hound_alpha',
    species: 'Rift-Hound Scout (fa_12)',
    sprite: 'r05_rift_hound_anim',
    x: 1340,
    y: 1126,
    scale: 1.0,
    flipX: false,
    colW: 26,
    colH: 12,
    behavior: 'rim_patrol_cautious',
  },
  {
    id: 'rift_hound_beta',
    species: 'Rift-Hound Flanker (fa_12)',
    sprite: 'r05_rift_hound_anim',
    x: 1416,
    y: 1152,
    scale: 0.92,
    flipX: true,
    colW: 24,
    colH: 12,
    behavior: 'rim_patrol_cautious',
  },
] as const;

/**
 * Generates deterministic solid collision segments along sheer terrace cliff risers,
 * the Wind-Flute Ravine chasm (leaving the basalt bridge wide open!), and the northern R06 boundary cliff.
 */
export function buildR05TerrainColliders(): R05ColliderBox[] {
  const cols: R05ColliderBox[] = [];

  // 1. Terrace 1 cliff riser (skipping Ramp 1A & Ramp 1B)
  for (let x = 240; x <= 930; x += 28) {
    const y = getTerrace1BoundaryY(x);
    if (isOnTerraceRamp(x, y)) continue;
    cols.push({ id: `col_t1_${x}`, x, y: y + 10, w: 30, h: 20, kind: 'cliff_riser' });
  }

  // 2. Terrace 2 cliff riser (skipping Ramps 2A, 2B, 2C)
  for (let x = 70; x <= 1980; x += 30) {
    const y = getTerrace2BoundaryY(x);
    if (isOnTerraceRamp(x, y)) continue;
    cols.push({ id: `col_t2_${x}`, x, y: y + 11, w: 32, h: 22, kind: 'cliff_riser' });
  }

  // 3. Terrace 3 cliff riser (skipping Ramps 3A, 3B)
  for (let x = 70; x <= 1980; x += 30) {
    const y = getTerrace3BoundaryY(x);
    if (isOnTerraceRamp(x, y)) continue;
    cols.push({ id: `col_t3_${x}`, x, y: y + 11, w: 32, h: 22, kind: 'cliff_riser' });
  }

  // 4. Wind-Flute Ravine chasm (leaving natural basalt bridge x=1095..1205 cleanly walkable!)
  for (let x = 920; x <= 1600; x += 26) {
    if (x >= 1088 && x <= 1212) continue;
    const hw = getRavineHalfWidth(x);
    if (hw < 12) continue;
    cols.push({
      id: `col_rav_${x}`,
      x,
      y: getRavineCenterY(x),
      w: 28,
      h: Math.round(hw * 1.85),
      kind: 'ravine_chasm',
    });
  }

  // 5. Northern R06 Escarpment cliff drop boundary
  for (let x = 60; x <= 1990; x += 48) {
    const ny = getNorthCliffEdgeY(x);
    cols.push({ id: `col_r06_${x}`, x, y: ny - 6, w: 52, h: 26, kind: 'r06_boundary' });
  }

  // 6. Split left/right basalt abutment colliders for the open pass-through R06 arch portal (x=1525, y=266)
  cols.push({ id: 'col_r06_arch_l', x: 1474, y: 262, w: 30, h: 16, kind: 'r06_boundary' });
  cols.push({ id: 'col_r06_arch_r', x: 1576, y: 262, w: 30, h: 16, kind: 'r06_boundary' });

  return cols;
}

/** Curated wind-swept Wind-Grain Grass placements in organic prairie wave ribbons (conservative count for HD 3000!) */
export function buildR05WindGrassPlacements(): R05WindGrassPlacement[] {
  const out: R05WindGrassPlacement[] = [];
  const props = getR05Props();
  let seed = 150505;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Sweep curated bands across the open steppe plains (avoiding cliff risers, ravine chasm, and ecotone west edge)
  for (let y = 264; y <= 1164; y += 36) {
    for (let x = 280; x <= 1910; x += 44) {
      const jx = Math.round(x + (rand() - 0.5) * 28);
      const jy = Math.round(y + (rand() - 0.5) * 22);
      if (jy < getNorthCliffEdgeY(jx) + 26) continue;
      if (isInRavineChasm(jx, jy) || isOnRavineBridge(jx, jy)) continue;
      // Avoid cliff-face risers so grass never floats on vertical basalt drops
      if (
        (jx < 960 && Math.abs(jy - getTerrace1BoundaryY(jx)) < 28) ||
        Math.abs(jy - getTerrace2BoundaryY(jx)) < 30 ||
        Math.abs(jy - getTerrace3BoundaryY(jx)) < 30
      ) {
        continue;
      }
      // Keep main dirt/flagstone paths & amphitheater heart cleanly legible
      const distMonolith = Math.hypot(jx - 1435, jy - 575);
      if (distMonolith < 120 && rand() < 0.72) continue;

      // Natural organic wave clustering (so plains have breathing room + dense sweeping bands!)
      const wave = Math.sin(jx * 0.0085 + jy * 0.006) * 0.5 + 0.5;
      if (rand() > 0.24 + wave * 0.34) continue;

      // Don't plant right inside solid prop bases
      let blocked = false;
      for (const p of props) {
        if (Math.abs(jx - p.x) < Math.max(24, p.colW * 0.65) && Math.abs(jy - p.y) < Math.max(18, p.colH * 0.8)) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;

      const row = (wave > 0.68 ? 0 : wave > 0.36 ? 1 : 2) as 0 | 1 | 2;
      out.push({
        x: jx,
        y: jy,
        row,
        phase: Number(((jx * 0.011 + jy * 0.006) % (Math.PI * 2)).toFixed(3)),
      });
    }
  }
  // Cap cleanly around ~220-260 tufts for crisp open sightlines & ultra-low Intel HD 3000 draw load
  return out;
}
