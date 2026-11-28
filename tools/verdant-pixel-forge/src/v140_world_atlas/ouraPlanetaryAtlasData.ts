/**
 * VERDANT SIGNAL V14.0 — THE WORLD ATLAS: OURA-IV (Catalog K-419b)
 *
 * Single authoritative planetary data model backing all V14.0 visual cartographic
 * plates, regional specifications, traversal graphs, landmark registries, and
 * geographic consistency validation tests.
 *
 * DESIGN-ONLY MILESTONE: Zero modifications to `game/` production assets or code.
 * Clearly distinguishes Established Canon (verified in `game/` + `docs/concept/`)
 * from Proposed V14.0 Planetary Extensions (pending approval).
 */

export type CanonStatus = 'established_production' | 'established_concept' | 'v14_proposed_frontier';

export type AccessTier =
  | 'direct_start'
  | 'survival_prep'
  | 'specialized_equipment'
  | 'exploration_discovered'
  | 'exceptional_dangerous';

export type MacroTerritoryId =
  | 'veridia'
  | 'azure_sea'
  | 'borealis_crown'
  | 'kalyra'
  | 'veshra'
  | 'pelagic_gyre'
  | 'subterranean_choir';

export type TraversalKind =
  | 'forest_coastal_ecotone'
  | 'river_valley'
  | 'mountain_pass'
  | 'coastal_tidal_route'
  | 'sea_crossing'
  | 'cave_descent'
  | 'subterranean_conduit'
  | 'dangerous_shortcut'
  | 'hidden_passage';

export interface GeoPoint {
  /** Longitude in degrees: -180 (west) to +180 (east) */
  lon: number;
  /** Latitude in degrees: -80 (south) to +80 (north) */
  lat: number;
}

export interface RegionPalette {
  sky: string;
  background: string;
  ground: string;
  accent: string;
  water: string;
  v13Shadow: string;
  v13WarmLift: string;
}

export interface RegionDefinition {
  id: string;
  code: string;
  name: string;
  shortName: string;
  macroTerritory: MacroTerritoryId;
  canonStatus: CanonStatus;
  tier: 1 | 2 | 3 | 4;
  accessClass: AccessTier;
  center: GeoPoint;
  /** Bounding ellipse / polygon seeds on the planetary map */
  polygon: GeoPoint[];
  approxAreaKm2: number;
  elevationRangeM: [number, number];
  tempRangeC: [number, number];
  moisturePct: number;
  climateZone: string;
  geology: string;
  dominantFlora: string[];
  signatureFauna: string[];
  hazards: string[];
  resources: string[];
  subregions: string[];
  visualMotif: string;
  lightingBehavior: string;
  narrativeRole: string;
  palette: RegionPalette;
  /** Symbol family drawn on cartographic plates */
  mapSymbol:
    | 'coast'
    | 'reedwood'
    | 'fen'
    | 'fungal'
    | 'steppe'
    | 'quartz_peaks'
    | 'desert'
    | 'caldera'
    | 'atolls'
    | 'reef'
    | 'glacier'
    | 'travertine'
    | 'fjords'
    | 'kelp_gyre'
    | 'caverns';
}

export interface RiverDefinition {
  id: string;
  name: string;
  continent: MacroTerritoryId;
  /** Ordered strictly downhill from headwater to mouth/basin */
  points: GeoPoint[];
  mouthType: 'ocean_delta' | 'lagoon_estuary' | 'inland_sea' | 'endorheic_salt_pan' | 'fjord';
  widthScale: number;
  seasonalDry?: boolean;
}

export interface MountainSpine {
  id: string;
  name: string;
  continent: MacroTerritoryId;
  points: GeoPoint[];
  peakElevationM: number;
  widthDeg: number;
  isVolcanic?: boolean;
  isQuartz?: boolean;
}

export interface LandmarkDefinition {
  id: string;
  code: string;
  name: string;
  regionId: string;
  pos: GeoPoint;
  canonStatus: CanonStatus;
  category:
    | 'wreckage'
    | 'relay_node'
    | 'keystone_habitat'
    | 'geological_wonder'
    | 'surveyor_trace'
    | 'subterranean_entry'
    | 'ending_convergence'
    | 'mystery_anomaly';
  visualSilhouette: string;
  pullFactor: string;
  discoveries: string;
  challenge: string;
  storyRevelation: string;
}

export interface TraversalEdge {
  id: string;
  fromRegionId: string;
  toRegionId: string;
  kind: TraversalKind;
  accessClass: AccessTier;
  name: string;
  waypoints: GeoPoint[];
  requirementNote: string;
  isSubterranean?: boolean;
}

export interface ExistingProductionZone {
  id: string;
  label: string;
  pixelPos: [number, number];
  regionId: 'r01_broken_shore' | 'r02_singing_canopy';
  kind: 'spawn' | 'wreck' | 'ecotone' | 'harmonic' | 'surveyor' | 'blight' | 'landmark';
}

export interface ProductionExitCorridor {
  id: string;
  edge: 'north' | 'northeast' | 'northwest' | 'east' | 'west';
  fromPixel: [number, number];
  targetRegionId: string;
  corridorName: string;
  description: string;
}

export const PLANET_METADATA = {
  name: 'Oura-IV',
  catalogId: 'K-419b',
  star: 'Aurelia-K (K-type Orange-Gold Dwarf)',
  moons: ['Sela (Inner Pearl Moon)', 'Vesh (Outer Rust-Iron Moon)'],
  gravityG: 0.86,
  radiusKm: 5240,
  circumferenceKm: 32924,
  axialTiltDeg: 11.5,
  orbitalYearDays: 340,
  rotationRealtimeMin: 24,
  oceanCoveragePct: 62,
  landCoveragePct: 38,
  productionWorldPx: {
    width: 2304,
    height: 2880,
    livingForestRect: [0, 0, 2304, 1536] as [number, number, number, number],
    brokenShoreRect: [0, 1344, 2304, 1536] as [number, number, number, number],
    ecotoneOverlapY: [1344, 1536] as [number, number],
    playableClampX: [330, 1974] as [number, number],
    playableClampY: [290, 2520] as [number, number],
    planetAnchor: { lon: -33.0, lat: -26.2 } as GeoPoint,
  },
} as const;

export const MACRO_TERRITORIES: Record<
  MacroTerritoryId,
  { name: string; subtitle: string; canonStatus: CanonStatus; labelPos: GeoPoint }
> = {
  veridia: {
    name: 'VERIDIA',
    subtitle: 'Primary Temperate-to-Rift Supercontinent',
    canonStatus: 'established_concept',
    labelPos: { lon: -16, lat: 24 },
  },
  azure_sea: {
    name: 'THE AZURE SEA',
    subtitle: 'Twin-Moon Tidal Ocean & Coral Shelf',
    canonStatus: 'established_concept',
    labelPos: { lon: -18, lat: -48 },
  },
  borealis_crown: {
    name: 'BOREALIS CROWN',
    subtitle: 'Northern Polar Glacier & Aurora Massif',
    canonStatus: 'established_concept',
    labelPos: { lon: 10, lat: 64 },
  },
  kalyra: {
    name: 'KALYRA',
    subtitle: 'Eastern Continent & Singing Inland Sea (V14 Proposed)',
    canonStatus: 'v14_proposed_frontier',
    labelPos: { lon: 105, lat: 31 },
  },
  veshra: {
    name: 'VESHRA',
    subtitle: 'Sub-Polar Volcanic Fjord Arc (V14 Proposed)',
    canonStatus: 'v14_proposed_frontier',
    labelPos: { lon: -124, lat: -44 },
  },
  pelagic_gyre: {
    name: 'WESTERN PELAGIC GYRE',
    subtitle: 'Open Ocean & Floating Kelp-Gyre (V14 Proposed)',
    canonStatus: 'v14_proposed_frontier',
    labelPos: { lon: -138, lat: 18 },
  },
  subterranean_choir: {
    name: 'THE SUBTERRANEAN CHOIR',
    subtitle: 'Continent-Spanning Mycelial & Crystal Caverns',
    canonStatus: 'established_concept',
    labelPos: { lon: -24, lat: -6 },
  },
};

export const REGIONS: RegionDefinition[] = [
  {
    id: 'r01_broken_shore',
    code: 'R01',
    name: 'The Broken Shore & Amber Kelp Littoral',
    shortName: 'Broken Shore',
    macroTerritory: 'veridia',
    canonStatus: 'established_production',
    tier: 1,
    accessClass: 'direct_start',
    center: { lon: -33.0, lat: -27.5 },
    polygon: [
      { lon: -42, lat: -25.5 },
      { lon: -26, lat: -25.2 },
      { lon: -24, lat: -29.2 },
      { lon: -32, lat: -30.5 },
      { lon: -43, lat: -29.0 },
    ],
    approxAreaKm2: 185000,
    elevationRangeM: [-8, 35],
    tempRangeC: [16, 22],
    moisturePct: 85,
    climateZone: 'Southern Temperate Maritime',
    geology: 'Artisanal silica-amber beaches, stratified piezo-basalt headlands, intertidal pools & sea stacks',
    dominantFlora: ['Amber Tide-Kelp (fl_01)', 'Mirror Glasswort (fl_02)', 'Coastal Salt-Shrubs & Sedges'],
    signatureFauna: ['Stilt-Strider (fa_01)', 'Mirror-Shell Crab (fa_02)', 'Chime-Wing Glider (fa_03)'],
    hazards: ['Twin-Moon Syzygy High Tide surges', 'Early ash-grey metallic blight crust at western basalt headland'],
    resources: ['Amber Agar', 'Salt Silicate', 'Salvaged Meridian Hull Alloy'],
    subregions: ['Drift-Wreck Cove (Zones A-B)', 'Tidal Mirror Flats & Surge Channel (Zone C)', 'Piezo-Basalt Headland (Zone D)', 'Coastal Meadow Gateway (Zones E-F)'],
    visualMotif: 'Warm ochre artisanal sand terraces meeting 8-depth Prussian-teal surf, basalt sea stacks, and orange-white Meridian wreckage',
    lightingBehavior: 'Open luminous coastal golden bounce with tamed additive warmth so wet sand and ocean depth stay crisp',
    narrativeRole: 'Crash-landing origin of Dr. Mara Lin (ICV Meridian) and first hidden clues of Surveyor-01 (SRV-01 // K.V. peg)',
    palette: {
      sky: '#C9DCE3',
      background: '#7E9AA2',
      ground: '#C4A06B',
      accent: '#FF6B3D',
      water: '#2F7D8B',
      v13Shadow: '#648AA0',
      v13WarmLift: '#D9A75A',
    },
    mapSymbol: 'coast',
  },
  {
    id: 'r02_singing_canopy',
    code: 'R02',
    name: 'The Singing Canopy (Reedwood Sanctuary)',
    shortName: 'Singing Canopy',
    macroTerritory: 'veridia',
    canonStatus: 'established_production',
    tier: 1,
    accessClass: 'direct_start',
    center: { lon: -33.0, lat: -21.5 },
    polygon: [
      { lon: -43, lat: -25.5 },
      { lon: -41, lat: -17.0 },
      { lon: -26, lat: -17.0 },
      { lon: -25, lat: -25.2 },
    ],
    approxAreaKm2: 520000,
    elevationRangeM: [25, 240],
    tempRangeC: [18, 24],
    moisturePct: 72,
    climateZone: 'Temperate Windward Rainforest-Woodland',
    geology: 'Deep mossy conductive loam over quartz-veined bedrock, rainwater reflection basins, aerial root arches',
    dominantFlora: ['Singing Reedwood (fl_03)', 'Sun-Drop Bulb (fl_04)', 'Cordage Frond (fl_05)', 'Luminous Bracket Fungi'],
    signatureFauna: ['Chime-Wing Glider (fa_03)', 'Prism-Pollen Moth (fa_04)', 'Moss-Back Grazer (fa_05)'],
    hazards: ['Periodic mild spore pollen', 'Pre-storm acoustic resonance warning shifts', 'Choked root-nerve blight tendril in SW deep canopy'],
    resources: ['Resonant Reed', 'Amber Sap', 'Fibrous Bast', 'Potable Mineral Rainwater'],
    subregions: ['Hollow Flute Groves (V8.0 Sanctuary)', 'Sun-Dappled Glades & Waystone Shrine', 'Northern Root-Terrace Uplands'],
    visualMotif: 'Cathedral-tall hollow vertical trunks, emerald-jade mossy floors, sun-dappled rainwater pools, and glowing turquoise waystones',
    lightingBehavior: 'Hero V13 dappled canopy contrast: cool jade-indigo shade broken by warm honey-gold sun shafts and sunlit floating pollen motes',
    narrativeRole: 'Primary starter sanctuary housing Relay Node 1 (The Acoustic Anchor) and first proof of continuous shore-to-canopy resonance',
    palette: {
      sky: '#BDD4C8',
      background: '#3F6458',
      ground: '#6E8C5C',
      accent: '#FFB838',
      water: '#4B8B82',
      v13Shadow: '#466982',
      v13WarmLift: '#F2C66D',
    },
    mapSymbol: 'reedwood',
  },
  {
    id: 'r03_vitreous_fen',
    code: 'R03',
    name: 'Vitreous Fen & Lantern Mire',
    shortName: 'Vitreous Fen',
    macroTerritory: 'veridia',
    canonStatus: 'established_concept',
    tier: 2,
    accessClass: 'survival_prep',
    center: { lon: -45.5, lat: -14.0 },
    polygon: [
      { lon: -56, lat: -18.5 },
      { lon: -54, lat: -7.5 },
      { lon: -36, lat: -8.5 },
      { lon: -35, lat: -17.5 },
      { lon: -43, lat: -21.0 },
    ],
    approxAreaKm2: 740000,
    elevationRangeM: [2, 65],
    tempRangeC: [21, 27],
    moisturePct: 96,
    climateZone: 'Subtropical Alluvial Wetland Basin',
    geology: 'Silica-crusted alluvial delta islands, drowned limestone sinkholes, braided peat channels of the Lumen & Glass-Silt deltas',
    dominantFlora: ['Breath-Sponge Lichen (fl_06)', 'Mimic Pitcher (fl_07)', 'Bog Lantern Reed (fl_08)', 'Cordage Frond (fl_05)'],
    signatureFauna: ['Lichen-Back Newt (fa_06)', 'Reed-Fang Ambush Lurker (fa_07)', 'Prism-Pollen Moth (fa_04)'],
    hazards: ['Low-lying Vitreous Acid Mist (dawn/dusk)', 'Acoustic-mimic carnivorous pitchers', 'Fog-shrouded aquatic ambush lurkers'],
    resources: ['Filter Lichen', 'Bio-Sulfur', 'Peat Resin'],
    subregions: ['Lantern Mire Root-Walks', 'Sunken Root Catacombs (Sinkhole Descent)'],
    visualMotif: 'Steaming jade-verdigris water mirrors bridged by tangled root arches and floating emerald bog-lantern beacons',
    lightingBehavior: 'Low-angle misty diffused twilight with bright emerald-cyan lantern point blooms and humid emerald shadow fog',
    narrativeRole: 'Natural ecological proving ground for Bio-Membrane filtration and first sinkhole gateway down into the Subterranean Choir',
    palette: {
      sky: '#6D837C',
      background: '#2D423E',
      ground: '#4C6356',
      accent: '#6CF2B2',
      water: '#36685E',
      v13Shadow: '#2A4A48',
      v13WarmLift: '#8CE8A8',
    },
    mapSymbol: 'fen',
  },
  {
    id: 'r04_vesper_jungle',
    code: 'R04',
    name: 'Vesper Fungal Jungle',
    shortName: 'Vesper Jungle',
    macroTerritory: 'veridia',
    canonStatus: 'established_concept',
    tier: 2,
    accessClass: 'survival_prep',
    center: { lon: -42.0, lat: 4.0 },
    polygon: [
      { lon: -58, lat: -7.5 },
      { lon: -54, lat: 14.0 },
      { lon: -32, lat: 17.5 },
      { lon: -24, lat: 5.0 },
      { lon: -34, lat: -8.5 },
    ],
    approxAreaKm2: 1480000,
    elevationRangeM: [60, 480],
    tempRangeC: [23, 29],
    moisturePct: 88,
    climateZone: 'Equatorial Orographic Cloud-Rainforest',
    geology: 'Humid windward gorge terraces carved by the Lumen River beneath the western shadow of the Quartz Peaks',
    dominantFlora: ['Vesper Umbrella-Tree (fl_09)', 'Lumen-Cap Bell (fl_10)', 'Static Siphon-Vine (fl_11)', 'Choir Root-Nerve (fl_21)'],
    signatureFauna: ['Canopy Dusk-Stalker (fa_08)', 'Arc-Shell Beetle (fa_09)', 'Sonar Bell-Wing (fa_10)'],
    hazards: ['Vesper Spore-Fall neuro-spore rain', 'Nocturnal arboreal Dusk-Stalkers', 'Battery-draining Static Siphon-Vines'],
    resources: ['Mycelial Filament', 'Luminous Cap', 'Alkaloid Nectar', 'Whisper-Velvet Moss'],
    subregions: ['Spore-Fall Ravine (Lumen Gorge)', 'Parasite Crown Canopy'],
    visualMotif: 'Towering 40m tiered violet-indigo umbrella-fungi blocking 80% of sunlight, lit from below by turquoise spore-drifts and glowing gill-ribs',
    lightingBehavior: 'Perpetual cool plum-indigo twilight punctuated by drifting cyan-gold bioluminescent gill pools and rare laser-sharp sun slits',
    narrativeRole: 'Demonstrates synchronized Blooming Tide spore waves across species (Hypothesis III) and guards the great chasm descent to Root-Nerve Nexus',
    palette: {
      sky: '#3F3A56',
      background: '#2A2440',
      ground: '#524468',
      accent: '#4CE8E0',
      water: '#37556F',
      v13Shadow: '#2B2348',
      v13WarmLift: '#6DE0D6',
    },
    mapSymbol: 'fungal',
  },
  {
    id: 'r05_basalt_steppe',
    code: 'R05',
    name: 'Steppe of Wind-Carved Basalt',
    shortName: 'Basalt Steppe',
    macroTerritory: 'veridia',
    canonStatus: 'established_concept',
    tier: 2,
    accessClass: 'direct_start',
    center: { lon: -17.5, lat: -16.5 },
    polygon: [
      { lon: -26, lat: -25.2 },
      { lon: -26, lat: -10.0 },
      { lon: -12, lat: -6.0 },
      { lon: -7, lat: -17.0 },
      { lon: -11, lat: -26.5 },
    ],
    approxAreaKm2: 960000,
    elevationRangeM: [240, 1150],
    tempRangeC: [11, 20],
    moisturePct: 42,
    climateZone: 'Temperate Highland Steppe',
    geology: 'Broad hexagonal flood-basalt staircases, wind-carved columnar organ monoliths, shallow iron-rich soils',
    dominantFlora: ['Wind-Grain Grass (fl_12)', 'Snap-Burr Thistle (fl_13)', 'Sun-Drop Bulb (fl_04)'],
    signatureFauna: ['Resonant Horn-Beast (fa_11 — Keystone)', 'Rift-Hound Packs (fa_12)', 'Moss-Back Grazer (fa_05)'],
    hazards: ['Sustained katabatic crosswinds', 'Territorial Horn-Beast stampedes', 'Coordinated Rift-Hound pack hunts'],
    resources: ['Piezo-Basalt', 'Wind-Grain', 'Iron Nodules'],
    subregions: ['Grass-Sea Plains', 'Whispering Monoliths (Basalt Organ Cliffs)'],
    visualMotif: 'Sweeping silver-ochre wind-rippled prairie terraces framed by dark hexagonal basalt cliffs and huge travelling cloud shadows',
    lightingBehavior: 'Wide-horizon golden wind-swept sunlight with sweeping high-altitude cloud shadow bands and crisp warm rim-light on basalt edges',
    narrativeRole: 'Open overland crossroads revealing first major Surveyor-01 piezo-extraction drill pylons and Keystone Horn-Beast Matriarch communion',
    palette: {
      sky: '#D8E2E6',
      background: '#8B9AA4',
      ground: '#A29476',
      accent: '#E64A2E',
      water: '#4A7A8C',
      v13Shadow: '#5E6E82',
      v13WarmLift: '#E6BF7A',
    },
    mapSymbol: 'steppe',
  },
  {
    id: 'r06_quartz_peaks',
    code: 'R06',
    name: 'Resonant Quartz Peaks (Highland Divide)',
    shortName: 'Quartz Peaks',
    macroTerritory: 'veridia',
    canonStatus: 'established_concept',
    tier: 3,
    accessClass: 'specialized_equipment',
    center: { lon: -9.5, lat: 14.0 },
    polygon: [
      { lon: -28, lat: 16.0 },
      { lon: -14, lat: 44.0 },
      { lon: 6, lat: 44.0 },
      { lon: 4, lat: 16.0 },
      { lon: -7, lat: -8.0 },
      { lon: -21, lat: -8.0 },
    ],
    approxAreaKm2: 1650000,
    elevationRangeM: [1150, 4820],
    tempRangeC: [-6, 8],
    moisturePct: 48,
    climateZone: 'Alpine Orogenic & Storm-Charge Belt',
    geology: 'Continental tectonic uplift spine pierced by colossal translucent piezoelectric quartz spires; primary rain-shadow wall of Veridia',
    dominantFlora: ['Grounding Storm-Fern (fl_18)', 'Thermal Cushion-Moss (fl_19)', 'Static Siphon-Vine (fl_11)'],
    signatureFauna: ['Storm-Crest Kite (fa_17)', 'Arc-Shell Beetle (fa_09)', 'Rime-Puff Burrower (fa_18)'],
    hazards: ['Piezoelectric Ion Tempests & arc lightning', 'Thin alpine air & wind-chill', 'Exposed cliffside cloud bridges'],
    resources: ['Resonant Quartz', 'Capacitor Ore', 'Alpine Thermal Moss'],
    subregions: ['Cloud-Bridge Ridges', 'Piezoelectric Spires (Relay Node 3 Summit)'],
    visualMotif: 'Sharp slate-indigo alpine ridges bristling with luminous golden-white crystal needles arcing against stormy silver clouds',
    lightingBehavior: 'Crisp high-altitude silver-blue sunlight, razor-sharp alpine shadows, and electric amber-cyan crystal refraction during Ion Tempests',
    narrativeRole: 'Continental climate wall and summit site of Primary Relay Node 3 (The Piezoelectric Spire) where orbital broadcast & Ending A/B converge',
    palette: {
      sky: '#D0DFEE',
      background: '#8CA0B5',
      ground: '#7B8694',
      accent: '#FFE047',
      water: '#5A8BA6',
      v13Shadow: '#465D78',
      v13WarmLift: '#F5E489',
    },
    mapSymbol: 'quartz_peaks',
  },
  {
    id: 'r07_ochre_desert',
    code: 'R07',
    name: 'Ochre Salt-Canyon Desert (Sun-Scoured Rift)',
    shortName: 'Ochre Desert',
    macroTerritory: 'veridia',
    canonStatus: 'established_concept',
    tier: 3,
    accessClass: 'survival_prep',
    center: { lon: 14.5, lat: 4.5 },
    polygon: [
      { lon: 2, lat: 20.0 },
      { lon: 31, lat: 18.0 },
      { lon: 33, lat: -10.0 },
      { lon: 11, lat: -11.0 },
      { lon: -6, lat: -7.0 },
    ],
    approxAreaKm2: 1920000,
    elevationRangeM: [120, 760],
    tempRangeC: [6, 44],
    moisturePct: 14,
    climateZone: 'Leeward Rain-Shadow Arid Basin',
    geology: 'Evaporated ancient inland seabed carved into crimson-ochre sandstone slot canyons, salt-crust flats, and lightning-fused fulgerite glass spires',
    dominantFlora: ['Mirage Wax-Barrel (fl_14)', 'Verdigris Salt-Bloom (fl_15)', 'Mirror Glasswort (fl_02)', 'Snap-Burr Thistle (fl_13)'],
    signatureFauna: ['Glass-Burrow Skink (fa_13)', 'Copper-Plate Roller (fa_14)', 'Rift-Hound (fa_12)'],
    hazards: ['Zenith Heat Scour radiation at midday (safe at Dusk/Night/Dawn!)', 'Flash mineral dust squalls', 'Deep sun-baked canyon labyrinths'],
    resources: ['Fulgerite Glass', 'Copper Salts', 'Cooling Desert Wax'],
    subregions: ['Fulgerite Dunes & Glass Spires', 'Dry Riverbed Fossils (Paleo-Choir Strata)'],
    visualMotif: 'Sculpted vermilion-terracotta wind arches, translucent turquoise fulgerite glass needles, and million-year-old fossilized mega-roots in canyon walls',
    lightingBehavior: 'Blazing amber-apricot canyon sun with deep violet-indigo shade pockets; serene sapphire twilight inviting nocturnal traversal',
    narrativeRole: 'Proves the Mycelial Choir is millions of years old via fossilized canyon roots and hides Kaelen Voss’s weather-tally camp',
    palette: {
      sky: '#E8CEAD',
      background: '#BA835A',
      ground: '#A8673F',
      accent: '#22E0D8',
      water: '#46757A',
      v13Shadow: '#5E3D4B',
      v13WarmLift: '#F2AE63',
    },
    mapSymbol: 'desert',
  },
  {
    id: 'r08_blighted_caldera',
    code: 'R08',
    name: 'The Blighted Caldera (Surveyor-01 Scar)',
    shortName: 'Blighted Caldera',
    macroTerritory: 'veridia',
    canonStatus: 'established_concept',
    tier: 4,
    accessClass: 'exceptional_dangerous',
    center: { lon: 22.0, lat: -18.0 },
    polygon: [
      { lon: 11, lat: -11.0 },
      { lon: 33, lat: -10.0 },
      { lon: 35, lat: -24.5 },
      { lon: 16, lat: -26.5 },
      { lon: 10, lat: -19.0 },
    ],
    approxAreaKm2: 640000,
    elevationRangeM: [350, 1950],
    tempRangeC: [36, 54],
    moisturePct: 25,
    climateZone: 'Active Tectonic Rift & Volcanic Basin',
    geology: 'Collapsed volcanic rift caldera floored with black obsidian flows, sulfur fumaroles, and ash-grey catalyst necrosis from Surveyor-01',
    dominantFlora: ['Cinder-Bloom Mat (fl_23)', 'Grey Catalyst Husk (fl_24 — Blight)', 'Verdigris Salt-Bloom (fl_15)'],
    signatureFauna: ['Cinder-Back Tortoise (fa_20 — Keystone)', 'Copper-Plate Roller (fa_14)'],
    hazards: ['Synthetic catalyst radiation & acoustic static', 'Sulfur acid fumaroles', 'Extreme volcanic heat (requires Cinder-Back steam shade)'],
    resources: ['Reactor Core Cell', 'Obsidian Prism', 'Thermo-Bacterium Bio-Remediation Culture'],
    subregions: ['Obsidian Glass Flows', 'Surveyor-01 Wreck Core (Impact Crater)'],
    visualMotif: 'Jagged smoked-obsidian basalt terraces, amber ember fissures, petrified chalk-grey dead roots, and the colossal steaming silhouette of the Cinder-Back Tortoise',
    lightingBehavior: 'Smoky plum-charcoal atmospheric veil cut by warm molten-amber vents and harsh chalky blight-static zones that dim bio-glow',
    narrativeRole: 'Narrative climax site: origin of the 19-year Surveyor-01 contamination wound; physical locus of Ending A (Core Extraction) vs Ending B/C (Bio-Remediation)',
    palette: {
      sky: '#2B1E24',
      background: '#473236',
      ground: '#5E4644',
      accent: '#FF912E',
      water: '#8C5E2A',
      v13Shadow: '#2A1D24',
      v13WarmLift: '#FF9B45',
    },
    mapSymbol: 'caldera',
  },
  {
    id: 'r09_coral_archipelago',
    code: 'R09',
    name: 'Pelagic Coral Archipelago',
    shortName: 'Coral Archipelago',
    macroTerritory: 'azure_sea',
    canonStatus: 'established_concept',
    tier: 3,
    accessClass: 'specialized_equipment',
    center: { lon: 3.0, lat: -36.5 },
    polygon: [
      { lon: -13, lat: -31.5 },
      { lon: 22, lat: -32.0 },
      { lon: 24, lat: -42.5 },
      { lon: -11, lat: -43.0 },
    ],
    approxAreaKm2: 1120000,
    elevationRangeM: [-25, 110],
    tempRangeC: [19, 25],
    moisturePct: 92,
    climateZone: 'Warm Pelagic Maritime Arc',
    geology: 'Arc of calcified coral-limestone atoll rings, volcanic sea-arches, and tidal sandbars emerging every 3 cycles',
    dominantFlora: ['Float-Bladder Raft (fl_16)', 'Amber Tide-Kelp (fl_01)'],
    signatureFauna: ['Stilt-Strider (fa_01)', 'Mirror-Shell Crab (fa_02)', 'Star-Fin Shoal (fa_15)', 'Tide-Singing Ray (fa_16 — Keystone)'],
    hazards: ['Twin-Moon Syzygy tidal surges', 'Submerging kelp-raft bridges', 'Open-water cross-currents without Buoyancy Skiff'],
    resources: ['Buoy Bladders', 'Pearl Chitin', 'Brine Crystal'],
    subregions: ['Floating Atoll Rings', 'Sunken Monolith Shoals (Low-Tide Ruins)'],
    visualMotif: 'Ivory-rose coral rings encircling luminous turquoise lagoons linked by swaying golden Float-Bladder Raft bridges',
    lightingBehavior: 'Sparkling high-clarity sunlit turquoise caustics, crisp sunlit ivory coral highlights, and warm rose-gold dusk reflections',
    narrativeRole: 'Maritime gateway linking Veridia to the Bioluminescent Lagoon, submerged Surveyor-01 telemetry, and the Shattered Strait toward Kalyra',
    palette: {
      sky: '#C6E7F0',
      background: '#75A7B8',
      ground: '#C9B88E',
      accent: '#FF5E6C',
      water: '#22728F',
      v13Shadow: '#3A7088',
      v13WarmLift: '#FFE09E',
    },
    mapSymbol: 'atolls',
  },
  {
    id: 'r10_biolum_lagoon',
    code: 'R10',
    name: 'Bioluminescent Lagoon & Tidal Reef',
    shortName: 'Biolum Lagoon',
    macroTerritory: 'azure_sea',
    canonStatus: 'established_concept',
    tier: 3,
    accessClass: 'specialized_equipment',
    center: { lon: -21.0, lat: -32.0 },
    polygon: [
      { lon: -29, lat: -28.0 },
      { lon: -13, lat: -28.5 },
      { lon: -13, lat: -36.5 },
      { lon: -28, lat: -36.0 },
    ],
    approxAreaKm2: 490000,
    elevationRangeM: [-380, 12],
    tempRangeC: [9, 15],
    moisturePct: 100,
    climateZone: 'Intertidal Marine Caldera & Abyssal Shelf',
    geology: 'Stepped marine coral terraces plunging abruptly into the Glass-Water Kelp Drop trench; drains selectively during Twin-Moon Low Tide',
    dominantFlora: ['Star-Glass Coral (fl_17)', 'Float-Bladder Raft (fl_16)', 'Cinder-Bloom Mat (fl_23 at thermal vents)'],
    signatureFauna: ['Tide-Singing Ray (fa_16 — Keystone)', 'Star-Fin Shoal (fa_15)'],
    hazards: ['Tidal Vapor Surge at low-tide vents', 'Rapid incoming Syzygy flood tides', 'Stinging Star-Glass coral polyps'],
    resources: ['Pressure Gel', 'Vent Titanium', 'Lumen Coral'],
    subregions: ['Drained Thermal Reef-Basins (Walkable Low-Tide)', 'Glass-Water Kelp Drop (Pelagic Abyss)'],
    visualMotif: 'Translucent deep Prussian-teal waters glowing from below with amber-cyan coral terraces and the sheer sapphire abyssal wall',
    lightingBehavior: 'Deep oceanic cobalt shadows pierced from beneath by glowing coral luminescence and sunlit surface refraction shafts',
    narrativeRole: 'Directly east of Broken Shore Zone C; holds submerged Surveyor-01 Black-Box Buoy, Tide-Singing Ray communion, and Ending C (The Witness) abyss',
    palette: {
      sky: '#0F2233',
      background: '#1A384F',
      ground: '#2B5269',
      accent: '#FF9838',
      water: '#133247',
      v13Shadow: '#12293D',
      v13WarmLift: '#66E6DB',
    },
    mapSymbol: 'reef',
  },
  {
    id: 'r11_rime_glacier',
    code: 'R11',
    name: 'Rime-Glass Tundra & Aurora Glacier',
    shortName: 'Aurora Glacier',
    macroTerritory: 'borealis_crown',
    canonStatus: 'established_concept',
    tier: 4,
    accessClass: 'exceptional_dangerous',
    center: { lon: 4.0, lat: 60.0 },
    polygon: [
      { lon: -66, lat: 52.0 },
      { lon: -42, lat: 73.0 },
      { lon: 54, lat: 74.0 },
      { lon: 74, lat: 54.0 },
      { lon: 18, lat: 47.0 },
      { lon: -24, lat: 48.0 },
    ],
    approxAreaKm2: 3450000,
    elevationRangeM: [0, 2900],
    tempRangeC: [-28, -4],
    moisturePct: 55,
    climateZone: 'Polar Magnetic Aurora & Cryo-Glacial',
    geology: 'Crystalline blue-white glacial ice shelves fractured over deep magnetic superconductor veins and localized geothermal warm springs',
    dominantFlora: ['Aurora Ice-Lotus (fl_20)', 'Thermal Cushion-Moss (fl_19)'],
    signatureFauna: ['Rime-Puff Burrower (fa_18)', 'Storm-Crest Kite (fa_17)'],
    hazards: ['Severe hypothermia outside geothermal pockets', 'Magnetic Aurora Whiteouts deflecting compasses', 'Hidden glacial crevasses'],
    resources: ['Cryo-Enzyme', 'Superconductor Vein', 'Glacial Amber'],
    subregions: ['Aurora Ice Shelves', 'Geothermal Oases (Steaming Refuges)'],
    visualMotif: 'Translucent pale-cerulean ice shelves bathed in ribboned emerald-violet auroras, broken by steaming moss-ringed warm pools',
    lightingBehavior: 'Low-angle steel-cerulean polar light shifting into vivid emerald-violet magnetic aurora curtains and warm golden oasis steam-glow',
    narrativeRole: 'Endgame polar frontier yielding Cryo-Enzyme & Superconductor Veins for the Bio-Remediation / Broadcast climax plus Voss’s frozen log cache',
    palette: {
      sky: '#263B54',
      background: '#86A4BD',
      ground: '#B8CFE0',
      accent: '#FF5B4A',
      water: '#2A5878',
      v13Shadow: '#2B4666',
      v13WarmLift: '#7EF5B8',
    },
    mapSymbol: 'glacier',
  },
  {
    id: 'r12_kalyra_inland_sea',
    code: 'R12',
    name: 'Solis-Veld & The Singing Inland Sea (Kalyra)',
    shortName: 'Singing Inland Sea',
    macroTerritory: 'kalyra',
    canonStatus: 'v14_proposed_frontier',
    tier: 3,
    accessClass: 'exploration_discovered',
    center: { lon: 105.0, lat: 12.0 },
    polygon: [
      { lon: 68, lat: 2.0 },
      { lon: 78, lat: 30.0 },
      { lon: 122, lat: 34.0 },
      { lon: 140, lat: 10.0 },
      { lon: 132, lat: -14.0 },
      { lon: 84, lat: -12.0 },
    ],
    approxAreaKm2: 4100000,
    elevationRangeM: [-15, 2450],
    tempRangeC: [18, 32],
    moisturePct: 64,
    climateZone: 'Warm Continental Endorheic Basin & Mineral Steppe',
    geology: 'Eastern continent enclosing Lake Sela-Mirror — a vast alkaline-silicate inland sea fed by Opaline Ridge rivers, ringed by stepped travertine pools',
    dominantFlora: ['Crimson Salt-Organ Reeds (V14 Proposed)', 'Opaline Crust-Lichens (V14 Proposed)', 'Petrified Choir-Trunks (V14 Proposed)'],
    signatureFauna: ['Mirror-Wing Skimmer (V14 Proposed)', 'Travertine Shell-Grazer (V14 Proposed)', 'Acoustic Heron-Strider (V14 Proposed)'],
    hazards: ['Caustic alkaline spray during basin squalls', 'Fragile hollow travertine salt-crust shelves', 'Resonant standing-wave fogs'],
    resources: ['Opalescent Silicate Salts', 'Resonant Travertine', 'Fossil Choir Amber'],
    subregions: ['Opal Travertine Terraces', 'Lake Sela-Mirror & Crimson Reed-Flats', 'Opaline Ridge Headwaters'],
    visualMotif: 'Stepped pearl-turquoise mineral travertine cascades mirroring Aurelia-K, framed by tall crimson-jade reed flats and giant petrified root arches',
    lightingBehavior: 'Luminous pale-gold mirror reflections bouncing upward off shallow alkaline waters with opalescent rose-teal horizon haze',
    narrativeRole: 'V14 Proposed Frontier: Reveals an ancient, untouched eastern half of the Mycelial Choir whose standing-wave water ripples mirror Veridia’s distress in real time',
    palette: {
      sky: '#E6DFD2',
      background: '#8CB0AB',
      ground: '#D6B89A',
      accent: '#D9546A',
      water: '#4EA6A3',
      v13Shadow: '#4B727A',
      v13WarmLift: '#FFE3B0',
    },
    mapSymbol: 'travertine',
  },
  {
    id: 'r13_veshra_fjords',
    code: 'R13',
    name: 'Cinder-Spine & Geothermal Fjordlands (Veshra)',
    shortName: 'Geothermal Fjords',
    macroTerritory: 'veshra',
    canonStatus: 'v14_proposed_frontier',
    tier: 4,
    accessClass: 'exceptional_dangerous',
    center: { lon: -120.0, lat: -48.0 },
    polygon: [
      { lon: -154, lat: -42.0 },
      { lon: -134, lat: -33.0 },
      { lon: -94, lat: -38.0 },
      { lon: -86, lat: -55.0 },
      { lon: -122, lat: -62.0 },
      { lon: -152, lat: -56.0 },
    ],
    approxAreaKm2: 2680000,
    elevationRangeM: [0, 4120],
    tempRangeC: [-12, 18],
    moisturePct: 78,
    climateZone: 'Sub-Polar Volcanic Maritime & Geothermal',
    geology: 'Active oceanic subduction ridge pushing jagged black-basalt volcanic peaks directly into cold southern seas, carving steaming glacial fjords',
    dominantFlora: ['Thermophilic Silica-Moss Carpets (V14 Proposed)', 'Basalt Steam-Ferns (V14 Proposed)', 'Frost-Ash Lichen (V14 Proposed)'],
    signatureFauna: ['Fjord Steam-Seal (V14 Proposed)', 'Ash-Plume Albatross (V14 Proposed)', 'Caldera Crag-Ibex (V14 Proposed)'],
    hazards: ['Scalding rhythmic geyser eruptions', 'Freezing katabatic fjord squalls', 'Unstable black-ice thermal ledges'],
    resources: ['Subduction Basalt Glass', 'Geothermal Sulfur Crystals', 'Cold-Adapted Thermophiles'],
    subregions: ['Geyser-Mist Fjords', 'Silica-Brimstone Terraces', 'Mount Veshra Snow-Caldera'],
    visualMotif: 'Sheer charcoal-black volcanic sea cliffs plunging into icy cobalt fjords wreathed in billowing white steam and saffron-teal hot-spring terraces',
    lightingBehavior: 'Dramatic low southern golden raking light cutting through sunlit silver steam plumes over dark indigo fjord water',
    narrativeRole: 'V14 Proposed Frontier: Shows Oura-IV’s oldest natural volcanic ecology thriving cleanly without corporate contamination — a direct ecological contrast to the Blighted Caldera',
    palette: {
      sky: '#9EB3C2',
      background: '#3B4854',
      ground: '#4F575E',
      accent: '#E8A838',
      water: '#1F4B66',
      v13Shadow: '#243547',
      v13WarmLift: '#F2C06B',
    },
    mapSymbol: 'fjords',
  },
  {
    id: 'r14_pelagic_kelp_gyre',
    code: 'R14',
    name: 'The Drift-Kelp Gyre & Abyssal Seamount',
    shortName: 'Drift-Kelp Gyre',
    macroTerritory: 'pelagic_gyre',
    canonStatus: 'v14_proposed_frontier',
    tier: 4,
    accessClass: 'exploration_discovered',
    center: { lon: -138.0, lat: 4.0 },
    polygon: [
      { lon: -158, lat: -8.0 },
      { lon: -154, lat: 15.0 },
      { lon: -120, lat: 16.0 },
      { lon: -118, lat: -9.0 },
    ],
    approxAreaKm2: 1240000,
    elevationRangeM: [-3200, 18],
    tempRangeC: [18, 26],
    moisturePct: 100,
    climateZone: 'Open-Ocean Convergent Pelagic Gyre',
    geology: 'Biologically unstable kilometers-wide floating mat of braided mega-kelp & buoyant gas-bladders rotating above a submerged volcanic seamount',
    dominantFlora: ['Sargassum Resonans Mega-Kelp (V14 Proposed)', 'Pelagic Lantern-Bladders (V14 Proposed)'],
    signatureFauna: ['Gyre Leviathan-Filterer (V14 Proposed)', 'Drift-Nesting Kite (V14 Proposed)', 'Bioluminescent Pelagic Shoals (V14 Proposed)'],
    hazards: ['Shifting unstable floating walkways', 'Sudden open-ocean squall swells', 'Deep abyssal currents beneath thin kelp mats'],
    resources: ['Ultra-Buoyant Bladder Resin', 'Deep-Sea Pelagic Spores', 'Drifting Orbital Debris'],
    subregions: ['The Floating Kelp-Gyre', 'Sela Seamount Crown'],
    visualMotif: 'Interwoven amber-emerald floating braided kelp mats spiraling over bottomless indigo-sapphire ocean with glowing night lantern bladders',
    lightingBehavior: 'High open-sky solar brilliance on swaying wet amber kelp by day; mesmerizing spiraling constellations of turquoise bioluminescence at night',
    narrativeRole: 'V14 Proposed Frontier: Catches far-flung orbital wreckage from ICV Meridian’s upper stage and reveals how the Choir seeds life across oceans',
    palette: {
      sky: '#A9D2E0',
      background: '#1E4C66',
      ground: '#8C7A3E',
      accent: '#4CF0C8',
      water: '#10354F',
      v13Shadow: '#153954',
      v13WarmLift: '#D9BC62',
    },
    mapSymbol: 'kelp_gyre',
  },
  {
    id: 'r15_subterranean_choir',
    code: 'R15',
    name: 'Deep Mycelial & Crystal Caverns (Subterranean Choir)',
    shortName: 'Subterranean Choir',
    macroTerritory: 'subterranean_choir',
    canonStatus: 'established_concept',
    tier: 3,
    accessClass: 'exploration_discovered',
    center: { lon: -24.0, lat: -6.0 },
    polygon: [
      { lon: -42, lat: -14.0 },
      { lon: -36, lat: 6.0 },
      { lon: -4, lat: 12.0 },
      { lon: 20, lat: -14.0 },
      { lon: -18, lat: -28.0 },
    ],
    approxAreaKm2: 2150000,
    elevationRangeM: [-1400, -40],
    tempRangeC: [12, 17],
    moisturePct: 80,
    climateZone: 'Subterranean Geothermal-Mycelial Cathedral',
    geology: 'Continental karst & tectonic crystal caverns threaded by massive pulsing bio-electric root-nerves linking Veridia’s regions underground',
    dominantFlora: ['Choir Root-Nerve (fl_21)', 'Whisper-Velvet Moss (fl_22)', 'Lumen-Cap Bell (fl_10)'],
    signatureFauna: ['Choir Root-Weaver (fa_19 — Keystone)', 'Sonar Bell-Wing (fa_10)'],
    hazards: ['Total darkness outside bioluminescent veins', 'Defensive Choir Root-Weavers if roots are harmed', 'Seismic Choir tremors & spore pockets'],
    resources: ['Neural Hyphae', 'Echo Mineral', 'Cave Silkworm Thread'],
    subregions: ['Echoing Dripstone Halls', 'Root-Nerve Nexus (Relay Node 2)', 'Piezoelectric Geode Vaults (Cross-Regional Hub)'],
    visualMotif: 'Cathedral-scale dark slate-indigo caverns spanned by colossal turquoise-pulsing root-nerve highways and humming hexagonal quartz geodes',
    lightingBehavior: 'Zero sunlight; rhythmic travelling waves of cyan-aqua bioluminescent root pulses over velvety obsidian-indigo stone',
    narrativeRole: 'Planetary neural backbone housing Relay Node 2 (Root-Nerve Nexus), the unlockable Geode Vaults hub, and the revelation of Hypothesis IV (The Mycelial Choir)',
    palette: {
      sky: '#111624',
      background: '#212B40',
      ground: '#3C4B63',
      accent: '#5CF5E6',
      water: '#1B4254',
      v13Shadow: '#0F1829',
      v13WarmLift: '#58F0E2',
    },
    mapSymbol: 'caverns',
  },
];

export const MOUNTAIN_SPINES: MountainSpine[] = [
  {
    id: 'ms_quartz_divide',
    name: 'Resonant Quartz Spine',
    continent: 'veridia',
    points: [
      { lon: -18, lat: -10 },
      { lon: -14, lat: 2 },
      { lon: -10, lat: 14 },
      { lon: -6, lat: 28 },
      { lon: -2, lat: 42 },
    ],
    peakElevationM: 4820,
    widthDeg: 7.5,
    isQuartz: true,
  },
  {
    id: 'ms_basalt_escarpment',
    name: 'Basalt Escarpment',
    continent: 'veridia',
    points: [
      { lon: -24, lat: -22 },
      { lon: -16, lat: -16 },
      { lon: -10, lat: -10 },
    ],
    peakElevationM: 1450,
    widthDeg: 4.0,
  },
  {
    id: 'ms_caldera_rim',
    name: 'Sulfur Rift Caldera Rim',
    continent: 'veridia',
    points: [
      { lon: 15, lat: -14 },
      { lon: 22, lat: -13 },
      { lon: 29, lat: -18 },
      { lon: 22, lat: -23 },
      { lon: 16, lat: -20 },
    ],
    peakElevationM: 1950,
    widthDeg: 3.5,
    isVolcanic: true,
  },
  {
    id: 'ms_borealis_crest',
    name: 'Borealis Glacial Crest',
    continent: 'borealis_crown',
    points: [
      { lon: -36, lat: 60 },
      { lon: -12, lat: 64 },
      { lon: 18, lat: 66 },
      { lon: 48, lat: 62 },
    ],
    peakElevationM: 2900,
    widthDeg: 6.5,
  },
  {
    id: 'ms_opaline_ridge',
    name: 'Opaline Ridge',
    continent: 'kalyra',
    points: [
      { lon: 128, lat: -8 },
      { lon: 132, lat: 6 },
      { lon: 126, lat: 22 },
      { lon: 114, lat: 30 },
    ],
    peakElevationM: 2450,
    widthDeg: 5.5,
    isQuartz: true,
  },
  {
    id: 'ms_cinder_spine',
    name: 'Veshra Cinder-Spine',
    continent: 'veshra',
    points: [
      { lon: -146, lat: -48 },
      { lon: -132, lat: -42 },
      { lon: -114, lat: -44 },
      { lon: -98, lat: -50 },
    ],
    peakElevationM: 4120,
    widthDeg: 5.5,
    isVolcanic: true,
  },
];

export const RIVERS: RiverDefinition[] = [
  {
    id: 'rv_lumen',
    name: 'Lumen River',
    continent: 'veridia',
    points: [
      { lon: -12, lat: 14 },
      { lon: -24, lat: 9 },
      { lon: -36, lat: 3 },
      { lon: -42, lat: -5 },
      { lon: -47, lat: -12 },
      { lon: -55, lat: -15 },
    ],
    mouthType: 'ocean_delta',
    widthScale: 1.4,
  },
  {
    id: 'rv_glass_silt',
    name: 'Glass-Silt River',
    continent: 'veridia',
    points: [
      { lon: -8, lat: 26 },
      { lon: -22, lat: 20 },
      { lon: -38, lat: 12 },
      { lon: -48, lat: 2 },
      { lon: -54, lat: -8 },
      { lon: -58, lat: -11 },
    ],
    mouthType: 'ocean_delta',
    widthScale: 1.2,
  },
  {
    id: 'rv_reed_chime',
    name: 'Reed-Chime River',
    continent: 'veridia',
    points: [
      { lon: -17, lat: -12 },
      { lon: -24, lat: -16 },
      { lon: -29, lat: -20 },
      { lon: -29.5, lat: -24.5 },
      { lon: -27.5, lat: -28.0 },
    ],
    mouthType: 'lagoon_estuary',
    widthScale: 1.1,
  },
  {
    id: 'rv_basalt_cataract',
    name: 'Basalt Cataract',
    continent: 'veridia',
    points: [
      { lon: -12, lat: -11 },
      { lon: -13, lat: -18 },
      { lon: -13.5, lat: -25 },
      { lon: -13, lat: -29 },
    ],
    mouthType: 'lagoon_estuary',
    widthScale: 0.9,
  },
  {
    id: 'rv_ochre_wash',
    name: 'Ochre Dry-Wash (Paleo-River)',
    continent: 'veridia',
    points: [
      { lon: -6, lat: 12 },
      { lon: 4, lat: 8 },
      { lon: 14, lat: 3 },
      { lon: 21, lat: -4 },
      { lon: 24, lat: -9 },
    ],
    mouthType: 'endorheic_salt_pan',
    widthScale: 0.9,
    seasonalDry: true,
  },
  {
    id: 'rv_borealis_melt',
    name: 'Aurora Melt-Stream',
    continent: 'borealis_crown',
    points: [
      { lon: 6, lat: 64 },
      { lon: -4, lat: 60 },
      { lon: -14, lat: 55 },
      { lon: -20, lat: 50 },
    ],
    mouthType: 'fjord',
    widthScale: 0.95,
  },
  {
    id: 'rv_opaline_north',
    name: 'Opaline Cascade',
    continent: 'kalyra',
    points: [
      { lon: 124, lat: 22 },
      { lon: 118, lat: 18 },
      { lon: 113, lat: 15 },
    ],
    mouthType: 'inland_sea',
    widthScale: 1.0,
  },
  {
    id: 'rv_opaline_south',
    name: 'Travertine Run',
    continent: 'kalyra',
    points: [
      { lon: 127, lat: -4 },
      { lon: 119, lat: 2 },
      { lon: 112, lat: 7 },
    ],
    mouthType: 'inland_sea',
    widthScale: 1.0,
  },
  {
    id: 'rv_veshra_geyser',
    name: 'Geyser-Melt Fjord',
    continent: 'veshra',
    points: [
      { lon: -124, lat: -45 },
      { lon: -120, lat: -39 },
      { lon: -116, lat: -34 },
    ],
    mouthType: 'fjord',
    widthScale: 1.0,
  },
];

export const LANDMARKS: LandmarkDefinition[] = [
  {
    id: 'lm_01_meridian_wreck',
    code: 'L01',
    name: 'ICV Meridian Crash Hull & Breached Bay',
    regionId: 'r01_broken_shore',
    pos: { lon: -32.8, lat: -27.2 },
    canonStatus: 'established_production',
    category: 'wreckage',
    visualSilhouette: 'Scorched orange-white orbital lander tilted in a plowed coastal sand furrow with open glowing aft ramp',
    pullFactor: 'Immediate survival landmark & origin point visible from spawn; flickering rescue beacon draws curiosity',
    discoveries: 'Black-box 43 Hz ground-wave surge log, emergency supply locker, detached thruster & cracked specimen pod',
    challenge: 'Safe Tier-1 coastal exploration; western headland introduces first static-damping blight trace',
    storyRevelation: 'Proves the crash was caused by an organized 43 Hz prime-interval ground surge, not ordinary weather (Hypothesis I)',
  },
  {
    id: 'lm_02_srv01_coastal_peg',
    code: 'L02',
    name: 'Basalt Headland & SRV-01 Survey Peg',
    regionId: 'r01_broken_shore',
    pos: { lon: -36.5, lat: -27.4 },
    canonStatus: 'established_production',
    category: 'surveyor_trace',
    visualSilhouette: 'Stratified piezo-basalt cliff monolith sheltering a salt-pitted titanium survey stake stamped SRV-01 // K.V.',
    pullFactor: 'Unnatural metallic glint tucked against alien hexagonal cliffs beside an ash-grey blighted root',
    discoveries: 'Proof of an unlisted human landing ~19 years earlier plus first coastal sample of metallic blight crust',
    challenge: 'Requires observant coastal perimeter exploration and Acoustic Field Lens scanning',
    storyRevelation: 'Breaks the Consortium claim that Oura-IV was an untouched first landing (Hypothesis II seed)',
  },
  {
    id: 'lm_03_waystone_spiral',
    code: 'L03',
    name: 'Waystone Spiral Conduit & Hollow Flute Grove (Node 1)',
    regionId: 'r02_singing_canopy',
    pos: { lon: -31.2, lat: -21.2 },
    canonStatus: 'established_production',
    category: 'relay_node',
    visualSilhouette: 'Cathedral-tall hollow Singing Reedwoods circling a spiral quartz stone embraced by luminous turquoise roots',
    pullFactor: 'Audible musical fifth chords carried on the wind and sympathetic harmonic replies to Mara’s scanner',
    discoveries: 'Relay Node 1 tuning site (The Acoustic Anchor), Chime-Reed harmonic ratios, and continuous shore-to-forest pulse lock',
    challenge: 'Aligning salvaged Meridian dish struts while reading storm-warning reed shifts',
    storyRevelation: 'Detects repeating prime-interval echoes rising from deep strata — launching the 4-layer planetary mystery without premature spoilers',
  },
  {
    id: 'lm_04_root_archway',
    code: 'L04',
    name: 'Exposed Root Archway & Northern Gate',
    regionId: 'r02_singing_canopy',
    pos: { lon: -33.2, lat: -19.2 },
    canonStatus: 'established_production',
    category: 'geological_wonder',
    visualSilhouette: 'Intertwined multi-species aerial root tunnel draped in moss with echoing subterranean acoustics underfoot',
    pullFactor: 'Framing archway visibly beckoning north toward deeper terrain and glowing sub-bark mycelium',
    discoveries: 'Cross-species mycorrhizal root fusion proving three distinct tree families share one electrical lattice',
    challenge: 'Gateway threshold toward wetter northern fen margins and denser shade',
    storyRevelation: 'Physical botanical prelude to the continental root-nerve web beneath Veridia',
  },
  {
    id: 'lm_05_lantern_causeway',
    code: 'L05',
    name: 'The Lantern Causeway',
    regionId: 'r03_vitreous_fen',
    pos: { lon: -44.5, lat: -14.8 },
    canonStatus: 'established_concept',
    category: 'geological_wonder',
    visualSilhouette: 'Elevated braided root-arch walkway lined with pulsing emerald Bog Lantern Reeds floating above rolling acid mist',
    pullFactor: 'Clear luminous breadcrumb corridor cutting across perilous steaming wetlands',
    discoveries: 'Breath-Sponge Lichen / Lichen-Back Newt symbiosis and first elevated sightlines toward Vesper umbrella crowns',
    challenge: 'Timing dawn/dusk Vitreous Acid Mist cycles and avoiding Reed-Fang Lurkers below the root arches',
    storyRevelation: 'Demonstrates active ecological filtration and cooperative native symbiosis',
  },
  {
    id: 'lm_06_sunken_catacombs',
    code: 'L06',
    name: 'Sunken Root Catacombs Sinkhole',
    regionId: 'r03_vitreous_fen',
    pos: { lon: -41.5, lat: -11.2 },
    canonStatus: 'established_concept',
    category: 'subterranean_entry',
    visualSilhouette: 'Collapsed limestone funnel ringed by cascading waterfall curtains and glowing cyan tendrils descending into darkness',
    pullFactor: 'Deep resonant hum rising from the flooded shaft and swirling Prism-Pollen Moths circling the rim',
    discoveries: 'Primary western descent into the Echoing Dripstone Halls of the Subterranean Choir',
    challenge: 'Acid mist funneling in the sinkhole throat plus slippery wet limestone ledges',
    storyRevelation: 'Reveals that Veridia’s surface wetlands sit directly atop living cavern galleries',
  },
  {
    id: 'lm_07_vesper_cathedral',
    code: 'L07',
    name: 'Spore-Fall Ravine & Umbrella Cathedral',
    regionId: 'r04_vesper_jungle',
    pos: { lon: -40.5, lat: 4.5 },
    canonStatus: 'established_concept',
    category: 'geological_wonder',
    visualSilhouette: 'Triple-tiered 40m violet umbrella-fungi arching across the mist-filled Lumen River gorge like living cathedral vaults',
    pullFactor: 'Visible bioluminescent spore-waves sweeping across the gorge canopy during dusk and Blooming Tides',
    discoveries: 'Synchronized continental spore-wave telemetry (Hypothesis III), Whisper-Velvet Moss, and Kaelen Voss Cache #3',
    challenge: 'Neuro-Spore Rain forcing umbrella shelter stops and nocturnal Dusk-Stalker stealth evasion',
    storyRevelation: 'Proves continental bio-acoustic synchronization across unrelated kingdoms of life',
  },
  {
    id: 'lm_08_whispering_monoliths',
    code: 'L08',
    name: 'Whispering Monoliths & Horn-Beast Grounds',
    regionId: 'r05_basalt_steppe',
    pos: { lon: -16.8, lat: -17.5 },
    canonStatus: 'established_concept',
    category: 'keystone_habitat',
    visualSilhouette: 'Ring of towering wind-slit hexagonal basalt columns vibrating like organ pipes above silver grass-sea plains',
    pullFactor: 'Monumental silhouetted stone amphitheater visible miles across the flat steppe; resonant herd bellows',
    discoveries: 'Keystone Communion #1 (Resonant Horn-Beast Matriarch) + abandoned Surveyor-01 piezo-extraction drill pylon',
    challenge: 'High crosswinds, Rift-Hound packs, and respecting protective Horn-Beast herd boundaries',
    storyRevelation: 'Reveals Solstice’s invasive piezo-drilling apparatus and demonstrates that megafauna harmonize directly with crustal resonance',
  },
  {
    id: 'lm_09_piezo_spire_summit',
    code: 'L09',
    name: 'Piezoelectric Spires Summit (Relay Node 3)',
    regionId: 'r06_quartz_peaks',
    pos: { lon: -9.8, lat: 15.5 },
    canonStatus: 'established_concept',
    category: 'relay_node',
    visualSilhouette: 'Crown of translucent 60m quartz crystal needles piercing cloud decks and crackling with golden-cyan discharges',
    pullFactor: 'Visible from across northern Veridia as a glowing mountain crown; highest clear line-of-sight to orbit',
    discoveries: 'Relay Node 3 construction site (The Piezoelectric Spire), Capacitor Ore, and orbital signal-jamming diagnostic',
    challenge: 'Ion Tempest lightning strikes (requiring Grounding Storm-Fern shelter), thin air, and Storm-Crest Kites',
    storyRevelation: 'Pinpoints the exact carrier distortion choking Oura-IV’s ionosphere back to Surveyor-01’s leaking core in the Blighted Caldera',
  },
  {
    id: 'lm_10_cloud_bridge_pass',
    code: 'L10',
    name: 'Cloud-Bridge High Pass',
    regionId: 'r06_quartz_peaks',
    pos: { lon: -12.5, lat: 2.5 },
    canonStatus: 'established_concept',
    category: 'geological_wonder',
    visualSilhouette: 'Narrow natural quartz-veined stone arch suspended above swirling rain-shadow cloud strata dividing jungle from desert',
    pullFactor: 'Dramatic climate watershed boundary where moist indigo jungle fog abruptly yields to blistering ochre desert sun',
    discoveries: 'Primary overland highland corridor between Western Veridia and the Sun-Scoured Rift + Geode Vault fissure',
    challenge: 'Extreme gust shear and thermal shock transition across the pass',
    storyRevelation: 'Makes Oura-IV’s orographic rain-shadow climate engine tangibly visible in a single vista',
  },
  {
    id: 'lm_11_fossil_root_canyon',
    code: 'L11',
    name: 'Dry Riverbed Fossil-Root Canyon & Voss Camp',
    regionId: 'r07_ochre_desert',
    pos: { lon: 12.0, lat: 3.5 },
    canonStatus: 'established_concept',
    category: 'surveyor_trace',
    visualSilhouette: 'Red sandstone slot canyon spanned by colossal petrified fossil root-arcs beside a tattered shelter with prime-number tally scratches',
    pullFactor: 'Unmistakable ancient biological geometry preserved inside sheer desert rock strata',
    discoveries: 'Geological proof that the Mycelial Choir is millions of years old + Kaelen Voss’s Blooming Tide tally camp (Cache #5)',
    challenge: 'Midday Zenith Heat Scour requiring twilight/night travel or Glass-Burrow Skink canyon shade',
    storyRevelation: 'Deepens Kaelen Voss’s story arc and proves Oura-IV’s biosphere pre-dates human arrival by geological epochs',
  },
  {
    id: 'lm_12_fulgerite_glass_forest',
    code: 'L12',
    name: 'The Fulgerite Glass Spires',
    regionId: 'r07_ochre_desert',
    pos: { lon: 21.5, lat: 10.5 },
    canonStatus: 'established_concept',
    category: 'geological_wonder',
    visualSilhouette: 'Cluster of twisted branching turquoise-amber lightning-glass tubes ringing like wind chimes across crimson dunes',
    pullFactor: 'Glittering prismatic reflections visible across the arid salt flat; rare post-storm Verdigris Copper-Blooms',
    discoveries: 'Pure Fulgerite Glass & hyper-accumulated copper salts required for Relay Node 3 copper windings',
    challenge: 'Blistering heat exposure and erratic desert lightning discharge bursts',
    storyRevelation: 'Shows how planetary electrical storms physically fuse desert silica into acoustic glass resonators',
  },
  {
    id: 'lm_13_surveyor01_core',
    code: 'L13',
    name: 'Surveyor-01 Wreck Core & Catalyst Wound',
    regionId: 'r08_blighted_caldera',
    pos: { lon: 22.8, lat: -17.8 },
    canonStatus: 'established_concept',
    category: 'ending_convergence',
    visualSilhouette: 'Half-melted corporate drill-lander wedged inside an obsidian crater leaking ash-grey necrotic crust into glowing subterranean roots',
    pullFactor: 'Visible dark ash plume and acoustic dead-zone pulling every forensic thread from across the planet',
    discoveries: 'Surveyor-01 fusion core, Consortium sabotage black-box, and the physical locus for Bio-Remediation inoculation',
    challenge: 'Lethal radiation & sulfur heat requiring traversal inside the moving steam-shadow of the ancient Cinder-Back Tortoise (Keystone #4)',
    storyRevelation: 'Climactic moral convergence: extract the core for Ending A (Cold Signal) or heal the wound for Endings B/C',
  },
  {
    id: 'lm_14_sunken_monolith_shoals',
    code: 'L14',
    name: 'Sunken Monolith Shoals',
    regionId: 'r09_coral_archipelago',
    pos: { lon: 4.5, lat: -36.8 },
    canonStatus: 'established_concept',
    category: 'geological_wonder',
    visualSilhouette: 'Concentric rings of calcified basalt monoliths draped in amber kelp rising out of turquoise surf during Syzygy Low Tide',
    pullFactor: 'Submerged circular silhouette visible from Buoyancy Skiff, emerging completely every 3 tidal cycles',
    discoveries: 'Twin-Moon tidal chronology, rare Brine Crystals, and Kaelen Voss Cache #4 hidden beneath a tidal arch',
    challenge: 'Strict 6-minute Syzygy Low-Tide exploration window before surging ocean currents re-submerge the shoals',
    storyRevelation: 'Shows submerged coastal root-stone resonance extends unbroken beneath the shallow continental shelf',
  },
  {
    id: 'lm_15_glass_water_drop',
    code: 'L15',
    name: 'Glass-Water Kelp Drop & Submerged Buoy',
    regionId: 'r10_biolum_lagoon',
    pos: { lon: -20.5, lat: -33.2 },
    canonStatus: 'established_concept',
    category: 'ending_convergence',
    visualSilhouette: 'Razor-sharp terraced coral shelf breaking off into a bottomless luminous sapphire abyss patrolled by the Tide-Singing Ray',
    pullFactor: 'Hypnotic sub-surface harmonic song echoing up through crystal-clear water + blinking amber buoy beneath the waves',
    discoveries: 'Keystone Communion #2 (Tide-Singing Ray), Surveyor-01 submerged telemetry buoy (open-band encryption bypass), and Ending C site',
    challenge: 'Requires Buoyancy Skiff at High Tide or careful Twin-Moon Low-Tide boardwalk traversal amid Tidal Vapor Surges',
    storyRevelation: 'Unlocks both the international broadcast bypass (Ending B) and the quiet abyssal burial site for Ending C (The Witness)',
  },
  {
    id: 'lm_16_aurora_oasis_sanctum',
    code: 'L16',
    name: 'The Aurora Geothermal Oasis',
    regionId: 'r11_rime_glacier',
    pos: { lon: 8.5, lat: 60.5 },
    canonStatus: 'established_concept',
    category: 'geological_wonder',
    visualSilhouette: 'Steaming emerald-gold hot spring bowl sunken inside pale-blue glacier ice beneath rippling emerald-violet aurora ribbons',
    pullFactor: 'Warm glowing steam plume beckoning across lethal frozen tundra; curious Rime-Puff Burrowers guide observant travelers',
    discoveries: 'Aurora Ice-Lotus (blooming exclusively during Magnetic Whiteouts), Superconductor Veins, and Kaelen Voss’s final Cache #7',
    challenge: 'Extreme hypothermia between oases and compass drift during Aurora Whiteouts',
    storyRevelation: 'Reveals Voss’s final peaceful journal entry explaining why he buried his distress beacon to protect Oura-IV',
  },
  {
    id: 'lm_17_frost_gate_saddle',
    code: 'L17',
    name: 'Frost-Gate Glacial Saddle',
    regionId: 'r11_rime_glacier',
    pos: { lon: -1.5, lat: 47.5 },
    canonStatus: 'v14_proposed_frontier',
    category: 'geological_wonder',
    visualSilhouette: 'Twin rime-encrusted quartz spires framing the glaciated continental land-bridge linking Veridia to Borealis Crown',
    pullFactor: 'Natural monumental northern portal visible from the northern Quartz Peaks ridges',
    discoveries: 'High-latitude atmospheric monitoring beacon remnants and transition zone from alpine lightning to polar aurora',
    challenge: 'Freezing katabatic cross-pass winds requiring Thermal Wax/Moss Suit Lining',
    storyRevelation: 'Establishes physical overland continuity between Veridia and the Polar Crown without arbitrary teleportation',
  },
  {
    id: 'lm_18_root_nerve_nexus',
    code: 'L18',
    name: 'The Root-Nerve Nexus (Relay Node 2)',
    regionId: 'r15_subterranean_choir',
    pos: { lon: -26.5, lat: -4.5 },
    canonStatus: 'established_concept',
    category: 'relay_node',
    visualSilhouette: 'Colossal vaulted underground chamber where continent-spanning turquoise root-nerves braid into a glowing luminous heart',
    pullFactor: 'Rhythmic travelling waves of teal-gold light flowing down cavern tunnels converge directly here',
    discoveries: 'Relay Node 2 non-invasive bio-cable tap, Keystone Communion #3 (Choir Root-Weaver Elder), and active necrotic blight front',
    challenge: 'Darkness, spores, and earning peaceful passage from protective Choir Root-Weavers via Harmonic Greeting (zero brute-force combat)',
    storyRevelation: 'The central epiphany of Hypothesis IV: Oura-IV’s biosphere is a living distributed planetary mind actively cauterizing Surveyor-01’s wound',
  },
  {
    id: 'lm_19_geode_vaults_hub',
    code: 'L19',
    name: 'Piezoelectric Geode Vaults (Subterranean Hub)',
    regionId: 'r15_subterranean_choir',
    pos: { lon: -11.5, lat: -8.5 },
    canonStatus: 'established_concept',
    category: 'subterranean_entry',
    visualSilhouette: 'Nested crystalline amethyst-quartz cavern dome humming with standing harmonic waves where four deep tunnels intersect',
    pullFactor: 'Clear musical chime triangulation audible from adjacent cavern branches',
    discoveries: 'Unlockable planetary subterranean shortcut nexus stitching Bioluminescent Lagoon, Quartz Peaks, Root-Nerve Nexus, and Blighted Caldera',
    challenge: 'Requires harmonizing four crystal tuning pylons during a Subterranean Choir Tremor',
    storyRevelation: 'Demonstrates that Oura-IV’s crustal piezo-geology and mycelial biology co-evolved as a unified continental waveguide',
  },
  {
    id: 'lm_20_sela_mirror_amphitheater',
    code: 'L20',
    name: 'Opal Travertine Amphitheater (Lake Sela-Mirror)',
    regionId: 'r12_kalyra_inland_sea',
    pos: { lon: 102.0, lat: 13.5 },
    canonStatus: 'v14_proposed_frontier',
    category: 'mystery_anomaly',
    visualSilhouette: 'Hundred-tier pearl-turquoise mineral pools stepping down into an endless mirror inland sea ringed by crimson wind-reeds',
    pullFactor: 'Cymatic standing-wave geometric rings visible across the flat inland sea echoing harmonic bursts from Veridia',
    discoveries: 'Proof that Kalyra’s untouched eastern Choir hears and attempts to soothe Veridia’s caldera wound across the ocean floor',
    challenge: 'Brittle hollow travertine shelves and sudden alkaline standing-wave squalls',
    storyRevelation: 'V14 Proposed Expansion: Elevates the Mycelial Choir from continental scale to true planet-wide consciousness',
  },
  {
    id: 'lm_21_petrified_choir_arch',
    code: 'L21',
    name: 'The Great Petrified Salt-Choir',
    regionId: 'r12_kalyra_inland_sea',
    pos: { lon: 84.5, lat: -3.5 },
    canonStatus: 'v14_proposed_frontier',
    category: 'geological_wonder',
    visualSilhouette: 'Towering crystallized white-rose fossilized mega-roots arching over Kalyra’s western salt-flats like bleached whale ribs',
    pullFactor: 'Dramatic horizon-piercing white mineral arches greeting explorers landing across the Shattered Strait',
    discoveries: 'Deep-time paleobotanical stratigraphy showing how Choir megastructures shifted as ancient seas dried',
    challenge: 'Blinding mineral glare and abrasive salt gusts',
    storyRevelation: 'V14 Proposed Expansion: Connects eastern Kalyra’s geological age to Veridia’s Dry Riverbed Fossils',
  },
  {
    id: 'lm_22_veshra_steam_caldera',
    code: 'L22',
    name: 'Mount Veshra Boiling Fjord & Steam-Crown',
    regionId: 'r13_veshra_fjords',
    pos: { lon: -120.0, lat: -44.5 },
    canonStatus: 'v14_proposed_frontier',
    category: 'geological_wonder',
    visualSilhouette: 'Snow-capped black basalt volcanic cone venting rhythmic silver steam rings straight down into an icy sapphire fjord',
    pullFactor: 'Visible thermal plume rising kilometers above the southern horizon',
    discoveries: 'Pristine uncontaminated volcanic thermophiles & deep subduction crystal acoustics',
    challenge: 'Extreme fire-and-ice hazard alternation between scalding geysers and freezing sub-polar spray',
    storyRevelation: 'V14 Proposed Expansion: Shows what a healthy volcanic Choir vent looks like — underscoring how unnatural Surveyor-01’s blight really is',
  },
  {
    id: 'lm_23_sela_seamount_eye',
    code: 'L23',
    name: 'Eye of the Drift-Kelp Gyre (Sela Seamount)',
    regionId: 'r14_pelagic_kelp_gyre',
    pos: { lon: -138.0, lat: 4.5 },
    canonStatus: 'v14_proposed_frontier',
    category: 'mystery_anomaly',
    visualSilhouette: 'Calm sapphire vortex ring surrounded by rotating golden-emerald braided mega-kelp mats and glowing pelagic lantern bladders',
    pullFactor: 'Drifting orbital beacon debris from ICV Meridian’s upper transfer stage caught in the rotating kelp spiral',
    discoveries: 'Upper-stage Meridian atmospheric entry sensor logs + pelagic floating spore-colony biology',
    challenge: 'Constantly shifting floating kelp terrain and sudden open-ocean gyre swells',
    storyRevelation: 'V14 Proposed Expansion: Reveals Oura-IV’s upper ionosphere emitted a planetary warning pulse before Meridian even entered orbit',
  },
  {
    id: 'lm_24_shattered_strait_beacons',
    code: 'L24',
    name: 'The Shattered Strait Stepping Atolls',
    regionId: 'r09_coral_archipelago',
    pos: { lon: 46.0, lat: -22.0 },
    canonStatus: 'v14_proposed_frontier',
    category: 'geological_wonder',
    visualSilhouette: 'Chain of volcanic sea-pillars draped in luminous coral bridging the deep channel between Eastern Veridia and Kalyra',
    pullFactor: 'Natural island-hopping horizon markers guiding maritime Buoyancy Skiff expeditions eastward',
    discoveries: 'Submerged seafloor piezo-ridge carrying faint harmonic pulses between Veridia and Kalyra',
    challenge: 'Cross-strait tidal rips requiring Buoyancy Skiff upgrades and Syzygy tide timing',
    storyRevelation: 'V14 Proposed Expansion: Provides a geographically honest maritime link from Veridia to Eastern Continent Kalyra',
  },
];

export const TRAVERSAL_EDGES: TraversalEdge[] = [
  // Core Rimlands & Veridia Surface Corridors
  {
    id: 'tr_01_shore_canopy',
    fromRegionId: 'r01_broken_shore',
    toRegionId: 'r02_singing_canopy',
    kind: 'forest_coastal_ecotone',
    accessClass: 'direct_start',
    name: 'Zone F Inland Gateway (Existing Seamless Transition)',
    waypoints: [
      { lon: -33.0, lat: -27.5 },
      { lon: -33.0, lat: -24.8 },
      { lon: -33.0, lat: -21.5 },
    ],
    requirementNote: 'Direct seamless traversal already playable in production RimlandsPrototype (y=1344..1536)',
  },
  {
    id: 'tr_02_canopy_fen',
    fromRegionId: 'r02_singing_canopy',
    toRegionId: 'r03_vitreous_fen',
    kind: 'river_valley',
    accessClass: 'survival_prep',
    name: 'Western Mycelial Marshland Margin',
    waypoints: [
      { lon: -33.0, lat: -21.5 },
      { lon: -39.0, lat: -19.0 },
      { lon: -45.5, lat: -14.0 },
    ],
    requirementNote: 'Safe wet border yields Breath-Sponge Lichen; Bio-Membrane Filter Mk1 needed for deep Acid Mist basins',
  },
  {
    id: 'tr_03_canopy_steppe',
    fromRegionId: 'r02_singing_canopy',
    toRegionId: 'r05_basalt_steppe',
    kind: 'forest_coastal_ecotone',
    accessClass: 'direct_start',
    name: 'Waystone Ridge Ascent',
    waypoints: [
      { lon: -33.0, lat: -21.5 },
      { lon: -26.0, lat: -19.5 },
      { lon: -17.5, lat: -16.5 },
    ],
    requirementNote: 'Open highland trail ascending northeast past Waystone Spiral Conduit onto Basalt Terraces (zero suit gate)',
  },
  {
    id: 'tr_04_shore_lagoon',
    fromRegionId: 'r01_broken_shore',
    toRegionId: 'r10_biolum_lagoon',
    kind: 'coastal_tidal_route',
    accessClass: 'specialized_equipment',
    name: 'Eastern Tidepool Surge Channel',
    waypoints: [
      { lon: -33.0, lat: -27.5 },
      { lon: -27.5, lat: -28.5 },
      { lon: -21.0, lat: -32.0 },
    ],
    requirementNote: 'Accessible on foot along drained reef margins at Twin-Moon Low Tide; full traversal via Buoyancy Skiff',
  },
  {
    id: 'tr_05_fen_jungle',
    fromRegionId: 'r03_vitreous_fen',
    toRegionId: 'r04_vesper_jungle',
    kind: 'river_valley',
    accessClass: 'survival_prep',
    name: 'Lumen River Gorge Corridor',
    waypoints: [
      { lon: -45.5, lat: -14.0 },
      { lon: -44.0, lat: -5.5 },
      { lon: -42.0, lat: 4.0 },
    ],
    requirementNote: 'Bio-Membrane Filter Mk1 + umbrella-cap sheltering during Spore-Fall rain',
  },
  {
    id: 'tr_06_steppe_peaks',
    fromRegionId: 'r05_basalt_steppe',
    toRegionId: 'r06_quartz_peaks',
    kind: 'mountain_pass',
    accessClass: 'specialized_equipment',
    name: 'Piezo-Stair Alpine Switchbacks',
    waypoints: [
      { lon: -17.5, lat: -16.5 },
      { lon: -14.0, lat: -4.0 },
      { lon: -9.5, lat: 14.0 },
    ],
    requirementNote: 'Thermal Lining + Grounding Storm-Fern shelter timing; Arc-Grounded Suit for Ion Tempests',
  },
  {
    id: 'tr_07_steppe_desert',
    fromRegionId: 'r05_basalt_steppe',
    toRegionId: 'r07_ochre_desert',
    kind: 'mountain_pass',
    accessClass: 'survival_prep',
    name: 'Southern Rain-Shadow Gap',
    waypoints: [
      { lon: -17.5, lat: -16.5 },
      { lon: -4.0, lat: -7.0 },
      { lon: 14.5, lat: 4.5 },
    ],
    requirementNote: 'Safely traversable at Dusk/Night/Dawn without thermal gear; Thermal Wax Lining unlocks midday crossing',
  },
  {
    id: 'tr_08_jungle_peaks',
    fromRegionId: 'r04_vesper_jungle',
    toRegionId: 'r06_quartz_peaks',
    kind: 'dangerous_shortcut',
    accessClass: 'specialized_equipment',
    name: 'Cloud-Bridge Cliff Ascent (High-Risk Shortcut)',
    waypoints: [
      { lon: -42.0, lat: 4.0 },
      { lon: -25.0, lat: 8.5 },
      { lon: -9.5, lat: 14.0 },
    ],
    requirementNote: 'Steep Parasite Crown climb through Static Siphon-Vines directly to Cloud-Bridge Pass',
  },
  {
    id: 'tr_09_peaks_desert',
    fromRegionId: 'r06_quartz_peaks',
    toRegionId: 'r07_ochre_desert',
    kind: 'mountain_pass',
    accessClass: 'specialized_equipment',
    name: 'Ochre Dry-Wash Headwater Pass',
    waypoints: [
      { lon: -9.5, lat: 14.0 },
      { lon: 2.0, lat: 9.5 },
      { lon: 14.5, lat: 4.5 },
    ],
    requirementNote: 'High leeward canyon descent following the paleo-riverbed from alpine snowline to desert floor',
  },
  {
    id: 'tr_10_desert_caldera',
    fromRegionId: 'r07_ochre_desert',
    toRegionId: 'r08_blighted_caldera',
    kind: 'mountain_pass',
    accessClass: 'exceptional_dangerous',
    name: 'Obsidian Rift Throat',
    waypoints: [
      { lon: 14.5, lat: 4.5 },
      { lon: 19.5, lat: -8.0 },
      { lon: 22.0, lat: -18.0 },
    ],
    requirementNote: 'Thermal protection + Bio-Filter + Cinder-Back Tortoise steam-shadow timing to survive catalyst radiation',
  },
  {
    id: 'tr_11_peaks_glacier',
    fromRegionId: 'r06_quartz_peaks',
    toRegionId: 'r11_rime_glacier',
    kind: 'mountain_pass',
    accessClass: 'exceptional_dangerous',
    name: 'Frost-Gate Glacial Land-Bridge',
    waypoints: [
      { lon: -9.5, lat: 14.0 },
      { lon: -2.0, lat: 44.0 },
      { lon: 4.0, lat: 60.0 },
    ],
    requirementNote: 'Thermal Wax/Moss Lining + Geothermal Oasis route hopping guided by Rime-Puff Burrowers',
  },
  {
    id: 'tr_12_lagoon_archipelago',
    fromRegionId: 'r10_biolum_lagoon',
    toRegionId: 'r09_coral_archipelago',
    kind: 'coastal_tidal_route',
    accessClass: 'specialized_equipment',
    name: 'Float-Bladder Reef Causeway',
    waypoints: [
      { lon: -21.0, lat: -32.0 },
      { lon: -10.0, lat: -34.5 },
      { lon: 3.0, lat: -36.5 },
    ],
    requirementNote: 'Buoyancy Skiff or Syzygy High-Tide Float-Bladder Raft bridges',
  },
  {
    id: 'tr_13_steppe_archipelago',
    fromRegionId: 'r05_basalt_steppe',
    toRegionId: 'r09_coral_archipelago',
    kind: 'coastal_tidal_route',
    accessClass: 'specialized_equipment',
    name: 'Basalt Cataract Sea-Arch Bay',
    waypoints: [
      { lon: -17.5, lat: -16.5 },
      { lon: -12.0, lat: -27.5 },
      { lon: 3.0, lat: -36.5 },
    ],
    requirementNote: 'Coastal cliff descent to Buoyancy Skiff launch coves overlooking the coral ring chain',
  },
  // Subterranean Choir & Geode Vault Network
  {
    id: 'tr_14_fen_caverns',
    fromRegionId: 'r03_vitreous_fen',
    toRegionId: 'r15_subterranean_choir',
    kind: 'cave_descent',
    accessClass: 'survival_prep',
    name: 'Sunken Root Catacombs Sinkhole',
    waypoints: [
      { lon: -45.5, lat: -14.0 },
      { lon: -38.0, lat: -10.5 },
      { lon: -24.0, lat: -6.0 },
    ],
    requirementNote: 'Bio-Filter Mk1 + light source / Echo-Bat acoustic mapping',
    isSubterranean: true,
  },
  {
    id: 'tr_15_jungle_caverns',
    fromRegionId: 'r04_vesper_jungle',
    toRegionId: 'r15_subterranean_choir',
    kind: 'cave_descent',
    accessClass: 'survival_prep',
    name: 'Spore-Fall Abyssal Fissure',
    waypoints: [
      { lon: -42.0, lat: 4.0 },
      { lon: -32.0, lat: -1.5 },
      { lon: -24.0, lat: -6.0 },
    ],
    requirementNote: 'Whisper-Moss Stealth Boots recommended for quiet entry near Choir Root-Weavers',
    isSubterranean: true,
  },
  {
    id: 'tr_16_caverns_peaks_hub',
    fromRegionId: 'r15_subterranean_choir',
    toRegionId: 'r06_quartz_peaks',
    kind: 'subterranean_conduit',
    accessClass: 'exploration_discovered',
    name: 'Geode Vaults -> Quartz Fissure Lift',
    waypoints: [
      { lon: -24.0, lat: -6.0 },
      { lon: -11.5, lat: -8.5 },
      { lon: -9.5, lat: 14.0 },
    ],
    requirementNote: 'Unlocked via Geode Vaults crystal harmonization after Relay Node 2',
    isSubterranean: true,
  },
  {
    id: 'tr_17_caverns_lagoon_hub',
    fromRegionId: 'r15_subterranean_choir',
    toRegionId: 'r10_biolum_lagoon',
    kind: 'hidden_passage',
    accessClass: 'exploration_discovered',
    name: 'Geode Vaults -> Low-Tide Reef Vent Shaft',
    waypoints: [
      { lon: -24.0, lat: -6.0 },
      { lon: -14.0, lat: -19.0 },
      { lon: -21.0, lat: -32.0 },
    ],
    requirementNote: 'Hidden subterranean sea-vent tunnel open only during Twin-Moon Low Tide / Tidal Vapor Seal',
    isSubterranean: true,
  },
  {
    id: 'tr_18_caverns_caldera',
    fromRegionId: 'r15_subterranean_choir',
    toRegionId: 'r08_blighted_caldera',
    kind: 'dangerous_shortcut',
    accessClass: 'exceptional_dangerous',
    name: 'Cauterized Root-Wound Tunnel',
    waypoints: [
      { lon: -24.0, lat: -6.0 },
      { lon: 2.0, lat: -13.0 },
      { lon: 22.0, lat: -18.0 },
    ],
    requirementNote: 'Follows Choir Root-Weavers directly beneath Surveyor-01’s blight perimeter (extreme static/radiation)',
    isSubterranean: true,
  },
  // V14 Proposed Planetary Frontier Maritime & Deep-Crust Connections
  {
    id: 'tr_19_archipelago_kalyra',
    fromRegionId: 'r09_coral_archipelago',
    toRegionId: 'r12_kalyra_inland_sea',
    kind: 'sea_crossing',
    accessClass: 'exploration_discovered',
    name: 'Shattered Strait Island-Hopping Route (V14 Proposed)',
    waypoints: [
      { lon: 3.0, lat: -36.5 },
      { lon: 46.0, lat: -22.0 },
      { lon: 84.0, lat: -6.0 },
      { lon: 105.0, lat: 12.0 },
    ],
    requirementNote: 'Long-range Skiff navigation across Shattered Strait stepping atolls following seafloor piezo-pulses',
  },
  {
    id: 'tr_20_lagoon_veshra',
    fromRegionId: 'r10_biolum_lagoon',
    toRegionId: 'r13_veshra_fjords',
    kind: 'sea_crossing',
    accessClass: 'exceptional_dangerous',
    name: 'Sub-Polar Current Crossing (V14 Proposed)',
    waypoints: [
      { lon: -21.0, lat: -32.0 },
      { lon: -66.0, lat: -44.0 },
      { lon: -120.0, lat: -48.0 },
    ],
    requirementNote: 'Storm-hardened Skiff crossing riding cold southern gyre toward Veshra’s steaming fjords',
  },
  {
    id: 'tr_21_veshra_gyre',
    fromRegionId: 'r13_veshra_fjords',
    toRegionId: 'r14_pelagic_kelp_gyre',
    kind: 'sea_crossing',
    accessClass: 'exploration_discovered',
    name: 'Western Upwelling Drift Current (V14 Proposed)',
    waypoints: [
      { lon: -120.0, lat: -48.0 },
      { lon: -136.0, lat: -24.0 },
      { lon: -138.0, lat: 4.0 },
    ],
    requirementNote: 'Follows pelagic nutrient upwelling northward into the rotating Drift-Kelp Gyre',
  },
  {
    id: 'tr_22_fen_gyre',
    fromRegionId: 'r03_vitreous_fen',
    toRegionId: 'r14_pelagic_kelp_gyre',
    kind: 'sea_crossing',
    accessClass: 'exploration_discovered',
    name: 'Mist Gulf Equatorial Trade Drift (V14 Proposed)',
    waypoints: [
      { lon: -45.5, lat: -14.0 },
      { lon: -88.0, lat: -6.0 },
      { lon: -138.0, lat: 4.0 },
    ],
    requirementNote: 'Open-ocean maritime route tracking floating kelp-spores westward from Veridia’s Mist Gulf',
  },
  {
    id: 'tr_23_glacier_kalyra',
    fromRegionId: 'r11_rime_glacier',
    toRegionId: 'r12_kalyra_inland_sea',
    kind: 'coastal_tidal_route',
    accessClass: 'exceptional_dangerous',
    name: 'Borealis Pack-Ice Strait (V14 Proposed)',
    waypoints: [
      { lon: 4.0, lat: 60.0 },
      { lon: 58.0, lat: 52.0 },
      { lon: 94.0, lat: 30.0 },
      { lon: 105.0, lat: 12.0 },
    ],
    requirementNote: 'Seasonal glacial pack-ice passage descending from eastern Borealis Crown onto Kalyra’s northern terraces',
  },
];

/** Exact verified production coordinates inside `game/` (2304x2880 unified world) */
export const EXISTING_PRODUCTION_ZONES: ExistingProductionZone[] = [
  { id: 'zone_a', label: 'Zone A: Waking Shore (Spawn)', pixelPos: [748, 2288], regionId: 'r01_broken_shore', kind: 'spawn' },
  { id: 'zone_b', label: 'Zone B/B2: ICV Meridian Hull & Bay', pixelPos: [1300, 2168], regionId: 'r01_broken_shore', kind: 'wreck' },
  { id: 'zone_c', label: 'Zone C: Tidepool Coast & Surge Channel', pixelPos: [1762, 2188], regionId: 'r01_broken_shore', kind: 'harmonic' },
  { id: 'zone_d', label: 'Zone D: Basalt Headland & SRV-01 Peg', pixelPos: [468, 2224], regionId: 'r01_broken_shore', kind: 'surveyor' },
  { id: 'zone_blight_s', label: 'Coastal Blight Crust', pixelPos: [478, 1796], regionId: 'r01_broken_shore', kind: 'blight' },
  { id: 'zone_f', label: 'Zone F: Inland Gateway & Waymarker', pixelPos: [1088, 1492], regionId: 'r01_broken_shore', kind: 'ecotone' },
  { id: 'lf_basins', label: 'South Reflective Rain Basins', pixelPos: [1144, 1038], regionId: 'r02_singing_canopy', kind: 'landmark' },
  { id: 'lf_hub', label: 'Woodland Hub & Colossal Reedwood', pixelPos: [1088, 796], regionId: 'r02_singing_canopy', kind: 'landmark' },
  { id: 'lf_chime', label: 'Sunlit Chime Clearing', pixelPos: [1712, 774], regionId: 'r02_singing_canopy', kind: 'harmonic' },
  { id: 'lf_waystone', label: 'Waystone Spiral Conduit (Node 1)', pixelPos: [1694, 466], regionId: 'r02_singing_canopy', kind: 'harmonic' },
  { id: 'lf_arch', label: 'Exposed Root Archway', pixelPos: [1118, 472], regionId: 'r02_singing_canopy', kind: 'ecotone' },
  { id: 'lf_nw_myc', label: 'NW Sub-Bark Luminous Mycelium', pixelPos: [596, 568], regionId: 'r02_singing_canopy', kind: 'harmonic' },
  { id: 'lf_sw_blight', label: 'SW Choked Root-Nerve Blight', pixelPos: [668, 1108], regionId: 'r02_singing_canopy', kind: 'blight' },
];

export const PRODUCTION_EXIT_CORRIDORS: ProductionExitCorridor[] = [
  {
    id: 'exit_north',
    edge: 'north',
    fromPixel: [1118, 290],
    targetRegionId: 'r02_singing_canopy',
    corridorName: 'North: Root-Terrace Uplands -> Lumen Basin',
    description: 'Extends north from Exposed Root Archway (1118, 472) into upper Singing Canopy & Vesper foothills',
  },
  {
    id: 'exit_northeast',
    edge: 'northeast',
    fromPixel: [1974, 466],
    targetRegionId: 'r05_basalt_steppe',
    corridorName: 'Northeast: Waystone Ridge -> Basalt Steppe (R05)',
    description: 'Climbs east-northeast past Waystone Spiral Conduit (1694, 466) onto the Steppe of Wind-Carved Basalt',
  },
  {
    id: 'exit_northwest',
    edge: 'northwest',
    fromPixel: [330, 568],
    targetRegionId: 'r03_vitreous_fen',
    corridorName: 'Northwest: Shaded Grove -> Vitreous Fen (R03)',
    description: 'Descends northwest past NW Sub-Bark Mycelium (596, 568) into the wet Breath-Sponge border of Vitreous Fen',
  },
  {
    id: 'exit_east',
    edge: 'east',
    fromPixel: [1974, 2188],
    targetRegionId: 'r10_biolum_lagoon',
    corridorName: 'East: Surge Channel -> Bioluminescent Lagoon (R10)',
    description: 'Continues east past Tidepool Coast & Outer Surge Channel (1892, 2212) into the drained reefs & Coral Archipelago',
  },
  {
    id: 'exit_west',
    edge: 'west',
    fromPixel: [330, 1960],
    targetRegionId: 'r03_vitreous_fen',
    corridorName: 'West: Piezo-Basalt Headland -> Mist Estuary & Fault',
    description: 'Follows the stratified basalt cliffs & early blight crust (468..478) westward along the coastal escarpment',
  },
];

export function getRegionById(id: string): RegionDefinition {
  const found = REGIONS.find((r) => r.id === id);
  if (!found) {
    throw new Error(`Unknown Oura-IV region ID: ${id}`);
  }
  return found;
}
