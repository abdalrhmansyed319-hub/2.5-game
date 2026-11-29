import {
  type R05ColliderBox,
  type R05PropPlacement,
  type R05WindGrassPlacement,
  type R05ZoneAnchor,
  R05_WORLD_H,
  R05_WORLD_W,
  R05_ZONES as V150_ZONES,
  buildR05TerrainColliders,
  buildR05WindGrassPlacements,
  getR05Props,
} from '../v150_r05_basalt_steppe/r05WorldDef';

/**
 * VERDANT SIGNAL V15.2 — Production-Integrated R05 Basalt Steppe World Definition
 *
 * Continuous World-Stitching Coordinates inside unified RimlandsPrototype:
 *   - Rimlands Living Forest (R02): x = 0..2304, y = 0..1536
 *   - Canonical NE Exit Gate: (1974, 466) east of Waystone Spiral Conduit (1694, 466)
 *   - R05 Basalt Steppe Origin: Vector2(1880, -470)  -> spans world x = 1880..3928, y = -470..810
 *   - Local Zone 1 Entrance (208, 936) maps EXACTLY onto world (2088, 466) — 114 px due east
 *     of Rimlands NE Exit (1974, 466) on the exact same horizontal Waystone Ridge line (y = 466)!
 *   - Far-west edge (local x = 0..185) uses an organic feathered alpha mask over live
 *     v80_living_floor_2304x1536.png so ground transitions seamlessly without seams or teleports!
 *
 * V15.2 Canon & Scope Enforcements:
 *   - COMPLETELY REMOVED: Surveyor-01 Piezo-Extraction Drill Pylon (all assets/props/roles/codex)
 *   - COMPLETELY REMOVED: Rejected lion-like horned beasts
 *   - ADDED NATURAL LANDMARK: The Resonance Scar (r05_resonance_scar) — ancient fractured
 *     hexagonal basalt organ-pipe spires exposing turquoise-and-copper natural mineral veins
 *   - ADDED REDESIGNED APEX PREDATORS: 3 territorial Korrax Basalt-Stalkers (r05_apex_predator)
 *     with distinct patrol routes, line-of-sight/sound perception, stealth/distraction/combat hooks
 *   - PRESERVED APPROVED SMALL FAUNA: 3 Rift-Hound Scouts (r05_rift_hound) with predator avoidance!
 */

export const R05_WORLD_ORIGIN_X = 1880;
export const R05_WORLD_ORIGIN_Y = -470;
export const R05_PROD_WIDTH = R05_WORLD_W;
export const R05_PROD_HEIGHT = R05_WORLD_H;

export interface R05PredatorTerritory {
  id: string;
  codexId: string;
  displayName: string;
  localHome: [number, number];
  worldHome: [number, number];
  localPatrolWaypoints: Array<[number, number]>;
  territoryRadius: number;
  visionRange: number;
  hearingRange: number;
  facingLeft: boolean;
}

export interface R05RiftHoundDef {
  id: string;
  localHome: [number, number];
  worldHome: [number, number];
  patrolRadius: number;
  alertPredatorRadius: number;
  fleePredatorRadius: number;
}

export interface R05ProductionCodexEntry {
  id: string;
  title: string;
  category: string;
  localPos: [number, number];
  worldPos: [number, number];
  radius: number;
  scanText: string;
  sampleText: string;
  loreNote: string;
}

export const R05_PROD_ZONES: R05ZoneAnchor[] = V150_ZONES.map((z) => {
  if (z.key === 8 || z.id.includes('drill') || z.id.includes('srv01')) {
    return {
      key: 8,
      id: 'zone_8_resonance_scar',
      name: 'The Resonance Scar (Tectonic Basalt Fissure)',
      x: 1692,
      y: 626,
      elevationM: 760,
      description:
        'An ancient natural volcanic fracture splitting twin hexagonal basalt organ-pipe spires apart, exposing shimmering turquoise-and-copper piezoelectric mineral veins that hum quietly whenever katabatic winds sweep the cleft.',
    };
  }
  return { ...z };
});

export function buildR05ProductionProps(): R05PropPlacement[] {
  const cleaned: R05PropPlacement[] = [];
  for (const p of getR05Props()) {
    // Strictly omit the rejected drill pylon and any rejected lion-beast props
    if (
      p.id === 'l08_srv01_drill' ||
      p.sprite.includes('drill') ||
      p.sprite.includes('srv01') ||
      p.sprite.includes('horn_beast')
    ) {
      continue;
    }
    // Cleanly sanitize surrounding props around Zone 8 so zero drill wording remains!
    if (p.id === 'l08_drill_boulder') {
      cleaned.push({
        ...p,
        id: 'scar_flank_boulder',
        role: 'Fractured natural basalt scree framing The Resonance Scar',
      });
      continue;
    }
    if (p.id === 'l08_drill_cairn') {
      cleaned.push({
        ...p,
        id: 'scar_waystone_cairn',
        role: 'Ancient hand-stacked basalt cairn beside The Resonance Scar',
      });
      continue;
    }
    if (p.id === 'l08_thistle_1') {
      cleaned.push({
        ...p,
        id: 'scar_thistle_1',
        role: 'Hardy crimson Snap-Burr Thistle rooted in fractured mineral scree',
      });
      continue;
    }
    if (p.id === 'rav_wildlife_sign') {
      cleaned.push({
        ...p,
        role: 'Predator talon scrapes and Rift-Hound scatter tracks across basalt scree',
      });
      continue;
    }
    if (p.id === 'eco_tree_1') {
      cleaned.push({ ...p, x: 54, y: 760 });
      continue;
    }
    if (p.id === 'eco_tree_2') {
      cleaned.push({ ...p, x: 76, y: 1196 });
      continue;
    }
    if (p.id === 'l08_wildlife_tracks') {
      cleaned.push({
        ...p,
        role: 'Korrax Basalt-Stalker territory claw gouges and shed carapace shards',
      });
      continue;
    }
    cleaned.push({ ...p });
  }

  // Insert replacement Natural Monument: The Resonance Scar (pure alien volcanic geology, ZERO machinery!)
  cleaned.push({
    id: 'l08_resonance_scar',
    sprite: 'r05_resonance_scar_anim_164x156_4x1',
    x: 1692,
    y: 626,
    layer: 'animated_prop',
    colW: 112,
    colH: 48,
    zone: 'zone_8',
    role: 'The Resonance Scar — twin fractured hexagonal basalt spires exposing turquoise-copper mineral veins',
  });
  cleaned.push({
    id: 'scar_sundrop_west',
    sprite: 'r05_sundrop_steppe_bulb',
    x: 1614,
    y: 656,
    layer: 'ysort',
    colW: 0,
    colH: 0,
    zone: 'zone_8',
    role: 'Sun-Drop Bulb thriving in warm mineral hollow west of The Resonance Scar',
  });
  cleaned.push({
    id: 'scar_sundrop_east',
    sprite: 'r05_sundrop_steppe_bulb',
    x: 1742,
    y: 682,
    flipX: true,
    layer: 'ysort',
    colW: 0,
    colH: 0,
    zone: 'zone_8',
    role: 'Sun-Drop Bulb catching golden light along natural scree base',
  });

  return cleaned;
}

export function buildR05ProductionColliders(): R05ColliderBox[] {
  return buildR05TerrainColliders().map((c) => ({ ...c }));
}

export function buildR05ProductionWindGrass(): R05WindGrassPlacement[] {
  return buildR05WindGrassPlacements();
}

// 3 Territorial Korrax Basalt-Stalkers (redesigned Oura-IV alien apex predators!)
export const R05_APEX_PREDATORS: R05PredatorTerritory[] = [
  {
    id: 'stalker_l08_warden',
    codexId: 'r05_korrax_stalker',
    displayName: 'Korrax Basalt-Stalker (Monolith Warden)',
    localHome: [1435, 592],
    worldHome: [R05_WORLD_ORIGIN_X + 1435, R05_WORLD_ORIGIN_Y + 592],
    localPatrolWaypoints: [
      [1435, 592],
      [1295, 562],
      [1238, 650],
      [1418, 704],
      [1520, 645],
    ],
    territoryRadius: 310,
    visionRange: 215,
    hearingRange: 175,
    facingLeft: true,
  },
  {
    id: 'stalker_scar_prowler',
    codexId: 'r05_korrax_stalker',
    displayName: 'Korrax Basalt-Stalker (Scar Prowler)',
    localHome: [1708, 822],
    worldHome: [R05_WORLD_ORIGIN_X + 1708, R05_WORLD_ORIGIN_Y + 822],
    localPatrolWaypoints: [
      [1708, 822],
      [1615, 825],
      [1585, 895],
      [1760, 882],
      [1808, 780],
    ],
    territoryRadius: 295,
    visionRange: 210,
    hearingRange: 170,
    facingLeft: true,
  },
  {
    id: 'stalker_high_ridge',
    codexId: 'r05_korrax_stalker',
    displayName: 'Korrax Basalt-Stalker (High Ridge Alpha)',
    localHome: [870, 445],
    worldHome: [R05_WORLD_ORIGIN_X + 870, R05_WORLD_ORIGIN_Y + 445],
    localPatrolWaypoints: [
      [870, 445],
      [715, 435],
      [675, 515],
      [845, 510],
      [1010, 455],
    ],
    territoryRadius: 290,
    visionRange: 225,
    hearingRange: 180,
    facingLeft: false,
  },
];

// Preserved Approved Small Fauna (Rift-Hounds — fa_12) with predator avoidance!
export const R05_RIFT_HOUNDS: R05RiftHoundDef[] = [
  {
    id: 'rift_hound_ravine_a',
    localHome: [765, 920],
    worldHome: [R05_WORLD_ORIGIN_X + 765, R05_WORLD_ORIGIN_Y + 920],
    patrolRadius: 64,
    alertPredatorRadius: 190,
    fleePredatorRadius: 135,
  },
  {
    id: 'rift_hound_ravine_b',
    localHome: [1205, 895],
    worldHome: [R05_WORLD_ORIGIN_X + 1205, R05_WORLD_ORIGIN_Y + 895],
    patrolRadius: 58,
    alertPredatorRadius: 195,
    fleePredatorRadius: 140,
  },
  {
    id: 'rift_hound_steppe_c',
    localHome: [1388, 704],
    worldHome: [R05_WORLD_ORIGIN_X + 1388, R05_WORLD_ORIGIN_Y + 704],
    patrolRadius: 54,
    alertPredatorRadius: 200,
    fleePredatorRadius: 148,
  },
];

export const R05_PRODUCTION_CODEX_ENTRIES: R05ProductionCodexEntry[] = [
  {
    id: 'r05_entry_cairn',
    title: 'Waystone Ridge Boundary Cairn',
    category: 'R05 Landmark',
    localPos: [256, 890],
    worldPos: [R05_WORLD_ORIGIN_X + 256, R05_WORLD_ORIGIN_Y + 890],
    radius: 88,
    scanText: 'Hand-stacked basalt cairn marking the windward threshold where Singing Canopy yields to the high Basalt Steppe.',
    sampleText: 'Wind-scoured columnar chips stacked in a primitive tri-stone harmonic stack — ancient natural-stone trail marker.',
    loreNote: 'Stands east of Rimlands NE Exit (1974, 466). No suit gate; open air dry katabatic gusts begin here.',
  },
  {
    id: 'r05_wind_grain',
    title: 'Wind-Grain Grass (fl_12)',
    category: 'R05 Flora',
    localPos: [380, 910],
    worldPos: [R05_WORLD_ORIGIN_X + 380, R05_WORLD_ORIGIN_Y + 910],
    radius: 82,
    scanText: 'Silica-tipped amber steppe grass bending in synchronized laminar wave ripples under katabatic crosswinds.',
    sampleText: 'Dry hollow culms resonate softly when brushed; dense clumps partially mask cautious crouched movement.',
    loreNote: 'Dominant groundcover across R05 elevations 240–1,150 m (42% RH).',
  },
  {
    id: 'r05_snap_burr',
    title: 'Snap-Burr Thistle (fl_13)',
    category: 'R05 Flora',
    localPos: [752, 954],
    worldPos: [R05_WORLD_ORIGIN_X + 752, R05_WORLD_ORIGIN_Y + 954],
    radius: 84,
    scanText: 'Spring-loaded crimson seed pods armed with hooked obsidian barbs that snap audibly if brushed too quickly.',
    sampleText: 'Collected barbed pod husks. Running carelessly through Snap-Burr patches alerts nearby Korrax predators.',
    loreNote: 'Wind-dispersed highland flora thriving along rocky fracture terraces.',
  },
  {
    id: 'r05_wind_flute_ravine',
    title: 'Wind-Flute Ravine & Basalt Arch',
    category: 'R05 Geology',
    localPos: [1150, 960],
    worldPos: [R05_WORLD_ORIGIN_X + 1150, R05_WORLD_ORIGIN_Y + 960],
    radius: 112,
    scanText: 'A deep volcanic fissure spanned by a natural hexagonal basalt bridge; crosswinds turn the cleft into a stone pipe organ.',
    sampleText: 'Recorded harmonic standing waves from the ravine throat — low A-minor volcanic overtones.',
    loreNote: 'Primary central corridor linking Lower Steppe Terrace to the Eastern Rift-Hound Plains.',
  },
  {
    id: 'r05_rift_hound',
    title: 'Rift-Hound Scout (fa_12)',
    category: 'R05 Fauna',
    localPos: [765, 920],
    worldPos: [R05_WORLD_ORIGIN_X + 765, R05_WORLD_ORIGIN_Y + 920],
    radius: 90,
    scanText: 'Agile small volcanic scavengers that forage wind-borne burrs and scatter instantly when a Korrax Basalt-Stalker approaches.',
    sampleText: 'Observed ear-tuft tremor warnings; Rift-Hounds act as reliable living early-warning sentinels for apex predators.',
    loreNote: 'Approved native R05 mesopredator / scavenger adapted to open rocky terraces.',
  },
  {
    id: 'r05_whispering_monoliths',
    title: 'Whispering Monoliths (L08)',
    category: 'R05 Hero Landmark',
    localPos: [1368, 492],
    worldPos: [R05_WORLD_ORIGIN_X + 1368, R05_WORLD_ORIGIN_Y + 492],
    radius: 136,
    scanText: 'Towering wind-carved columnar basalt spires honeycombed with vertical acoustic flutes that sing in shifting chords.',
    sampleText: 'Captured natural piezoelectric quartz-seam chime inside the central basalt spire — ancient geological resonance.',
    loreNote: 'Canon hero landmark L08 anchoring the central terrace amphitheater.',
  },
  {
    id: 'r05_korrax_stalker',
    title: 'Korrax Basalt-Stalker (Apex Predator)',
    category: 'R05 Apex Fauna',
    localPos: [1435, 592],
    worldPos: [R05_WORLD_ORIGIN_X + 1435, R05_WORLD_ORIGIN_Y + 592],
    radius: 116,
    scanText: 'Territorial Oura-IV apex predator: bone-armored cranium fused into swept obsidian horns, hexagonal basalt carapace, and crimson acoustic throat sacs.',
    sampleText: 'Field notes: Hunts by sight and vibration. Crouch [C] behind basalt outcrops, throw a pebble lure [R] to draw it away, or fire an acoustic deterrent burst [F] when cornered.',
    loreNote: 'V15.2 native alien apex hunter replacing rejected prototype fauna.',
  },
  {
    id: 'r05_resonance_scar',
    title: 'The Resonance Scar',
    category: 'R05 Natural Landmark',
    localPos: [1692, 626],
    worldPos: [R05_WORLD_ORIGIN_X + 1692, R05_WORLD_ORIGIN_Y + 626],
    radius: 124,
    scanText: 'Twin fractured hexagonal basalt cathedrals torn open by an ancient tectonic split, revealing glowing turquoise-and-copper natural mineral veins.',
    sampleText: 'Sampled natural copper-turquoise piezoelectric crystal crust. Zero artificial construction — purely ancient Oura-IV planetary geology.',
    loreNote: 'V15.2 primitive planetary geological landmark replacing rejected industrial machinery.',
  },
  {
    id: 'r05_sun_drop_bulb',
    title: 'Sun-Drop Bulb (fl_04)',
    category: 'R05 Flora',
    localPos: [1318, 546],
    worldPos: [R05_WORLD_ORIGIN_X + 1318, R05_WORLD_ORIGIN_Y + 546],
    radius: 82,
    scanText: 'Translucent golden succulent bulbs storing highland dew in warm mineral hollows between basalt columns.',
    sampleText: 'Collected golden solar-sap sample; faintly luminescent in cloud-shadow passes.',
    loreNote: 'Shared dry-upland species bridging R02 sun-clearings and R05 basalt cracks.',
  },
  {
    id: 'r05_r06_overlook',
    title: 'Piezo-Stair Overlook (R06 Horizon)',
    category: 'R05 Frontier Vista',
    localPos: [1460, 278],
    worldPos: [R05_WORLD_ORIGIN_X + 1460, R05_WORLD_ORIGIN_Y + 278],
    radius: 124,
    scanText: 'High windswept northern parapet gazing across sheer tectonic drops toward the crystalline spires of R06 Resonant Quartz Peaks (1,150–4,820 m).',
    sampleText: 'Logged barometric frontier bearings toward future Region R06 ascent route (beyond current playable horizon).',
    loreNote: 'Modular northern expansion seam ready for future R06 mountain linkage.',
  },
];
