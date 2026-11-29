/**
 * VERDANT SIGNAL V14.1 — AUTHORITATIVE CANON-LOCKED PLANETARY ATLAS DATA
 *
 * Official Canonical World-Design Reference for Oura-IV (Superseding historical V14.0 data
 * while preserving every historical V14.0 file 100% immutable).
 *
 * Locked Decisions Recorded Here:
 *   - D1 (APPROVED): R12 Kalyra, R13 Veshra, and R14 Drift-Kelp Gyre ratified as canonical
 *     outer frontiers (`canonical_ratified_frontier`), clearly distinguished from currently
 *     implemented production regions (`R01`, `R02`).
 *   - D2 (APPROVED): Canonical planetary surface ratio locked at 28.6% Land / 71.4% Ocean;
 *     documented 23,325,000 km² (23.3M km²) defined strictly as the surveyed area of the
 *     15 named core playable macro-biomes (NOT total planetary land area of ~98.7M km²).
 *   - D3 (APPROVED): Dual-Regime Meteorology ratified — Mid-Latitude Temperate Westerlies
 *     (W->E rain-shadow across Veridia) + Equatorial Westward Trade Drift (E->W R03->R14).
 *   - D4 (APPROVED): Ending C — THE WITNESS locked canonically to L15 Glass-Water Kelp Drop
 *     (R10 Bioluminescent Lagoon) per docs/concept/12; `tr_23_glacier_kalyra` locked as
 *     `sea_crossing`; all original V14.0 files remain strictly immutable.
 *   - D5 (DEFERRED): First V15 expansion region (R05 Basalt Steppe vs. R03 Vitreous Fen)
 *     is explicitly DEFERRED pending user selection. V15 implementation is NOT authorized.
 */

import {
  EXISTING_PRODUCTION_ZONES,
  LANDMARKS,
  MACRO_TERRITORIES,
  MOUNTAIN_SPINES,
  PLANET_METADATA,
  PRODUCTION_EXIT_CORRIDORS,
  REGIONS,
  RIVERS,
  TRAVERSAL_EDGES,
  type MacroTerritoryId,
  type RegionDefinition,
  type TraversalEdge,
} from '../v140_world_atlas/ouraPlanetaryAtlasData';

export type CanonStatusV141 =
  | 'established_production'
  | 'established_concept'
  | 'canonical_ratified_frontier';

export type ImplementationStatusV141 =
  | 'implemented_production'
  | 'unbuilt_core_canon'
  | 'unbuilt_ratified_frontier';

export interface RegionDefinitionV141 extends Omit<RegionDefinition, 'canonStatus'> {
  canonStatus: CanonStatusV141;
  implementationStatus: ImplementationStatusV141;
  areaScope: 'surveyed_core_macro_biome';
}

export interface MacroTerritoryV141 {
  name: string;
  subtitle: string;
  canonStatus: CanonStatusV141;
  implementationStatus: ImplementationStatusV141;
  labelPos: { lon: number; lat: number };
}

export interface NarrativeEndingV141 {
  id: 'ending_a_extraction' | 'ending_b_symbiosis' | 'ending_c_the_witness';
  code: 'A' | 'B' | 'C';
  name: string;
  landmarkId: string;
  landmarkCode: string;
  landmarkName: string;
  regionId: string;
  regionCode: string;
  canonSource: string;
  summary: string;
}

export interface V140ErrataEntry {
  id: string;
  decisionRef: 'D1' | 'D2' | 'D3' | 'D4';
  historicalV140Location: string;
  historicalV140Value: string;
  authoritativeV141Value: string;
  notes: string;
}

export const CANON_LOCK_METADATA_V141 = {
  version: 'V14.1',
  status: 'OFFICIAL_CANON_LOCK' as const,
  v15ImplementationAuthorized: false as const,
  acceptedDate: '2026-11-25',
  supersedesForAuthoritativeReference: 'docs/world-atlas-v140/oura_iv_world_atlas_data.json (archived read-only)',
  decisions: {
    D1: {
      topic: 'Outer Frontiers Ratification',
      status: 'APPROVED' as const,
      ratifiedRegions: ['r12_kalyra_inland_sea', 'r13_veshra_fjords', 'r14_pelagic_kelp_gyre'],
      summary:
        'R12 Kalyra, R13 Veshra, and R14 Drift-Kelp Gyre ratified as canonical planetary geography, distinguished as unbuilt ratified frontiers from implemented production regions (R01, R02).',
    },
    D2: {
      topic: 'Planetary Land/Ocean Surface Ratio & Area Scope',
      status: 'APPROVED' as const,
      landCoveragePct: 28.6,
      oceanCoveragePct: 71.4,
      surveyedCoreMacroBiomesAreaKm2: 23_325_000,
      summary:
        'Adopted 28.6% Land / 71.4% Ocean as Oura-IV planetary ratio; 23.3M km² (23,325,000 km²) explicitly defined as surveyed area of the 15 named core playable macro-biomes, not total planetary land area (~98.7M km²).',
    },
    D3: {
      topic: 'Planetary Meteorology',
      status: 'APPROVED' as const,
      model: 'dual_regime_circulation' as const,
      regimes: ['Mid-Latitude Temperate Westerlies', 'Equatorial Westward Trade Drift'],
      summary:
        'Ratified Dual-Regime Meteorology combining Mid-Latitude Temperate Westerlies (W->E across Veridia driving the R07-R08 rain-shadow) and Equatorial Westward Trade Drift (E->W driving R03->R14 floating kelp drift).',
    },
    D4: {
      topic: 'Canonical Ending C Location, V14.0 Immutability & tr_23 Route Kind',
      status: 'APPROVED' as const,
      endingCLandmarkId: 'lm_15_glass_water_kelp_drop',
      endingCLandmarkCode: 'L15',
      endingCRegionId: 'r10_biolum_lagoon',
      tr23LockedKind: 'sea_crossing' as const,
      v140FilesImmutable: true as const,
      summary:
        'Ending C — THE WITNESS canonically locked to L15 Glass-Water Kelp Drop (R10 Bioluminescent Lagoon) per docs/concept/12; tr_23_glacier_kalyra locked to sea_crossing; all historical V14.0 files preserved immutable with formal errata addendum.',
    },
    D5: {
      topic: 'First V15 Expansion Region Selection',
      status: 'DEFERRED_PENDING_USER_SELECTION' as const,
      candidates: ['r05_basalt_steppe', 'r03_vitreous_fen'],
      selectedRegionId: null as null,
      summary:
        'Deferred until user reviews comparative analysis of R05 Basalt Steppe vs. R03 Vitreous Fen. V15 implementation is NOT authorized.',
    },
  },
} as const;

const TOTAL_SURFACE_AREA_KM2 = Math.round(4 * Math.PI * PLANET_METADATA.radiusKm * PLANET_METADATA.radiusKm); // 345,042,378 km²
const SURVEYED_CORE_AREA_KM2 = REGIONS.reduce((acc, r) => acc + r.approxAreaKm2, 0); // 23,325,000 km²
const TOTAL_LAND_AREA_KM2 = Math.round(TOTAL_SURFACE_AREA_KM2 * 0.286); // 98,682,120 km²

export const PLANET_METADATA_V141 = {
  ...PLANET_METADATA,
  oceanCoveragePct: 71.4,
  landCoveragePct: 28.6,
  totalSurfaceAreaKm2: TOTAL_SURFACE_AREA_KM2,
  totalLandAreaKm2: TOTAL_LAND_AREA_KM2,
  surveyedCoreMacroBiomesAreaKm2: SURVEYED_CORE_AREA_KM2,
  unmappedOuterShelvesAndMarginsAreaKm2: TOTAL_LAND_AREA_KM2 - SURVEYED_CORE_AREA_KM2,
  areaAccountingNote:
    '23,325,000 km² (~23.3M km²) is the surveyed area of the 15 named core playable macro-biomes; total planetary land area at 28.6% of 345.04M km² is ~98.68M km², with the remaining ~75.36M km² comprising unmapped outer shelves, polar ice margins, coastal archipelagos, and pelagic volcanic rims.',
  meteorology: {
    model: 'dual_regime_circulation' as const,
    regimes: [
      {
        id: 'mid_latitude_temperate_westerlies',
        name: 'Mid-Latitude Temperate Westerlies',
        direction: 'West -> East',
        latitudeBelt: '20°–55° S & N (converging along Veridia highland wall)',
        geographicalRole:
          'Drives warm moisture off the Azure Sea across R01–R05 into the 4,820 m Resonant Quartz Peaks (R06), casting the eastern orographic rain-shadow across R07 Ochre Desert and R08 Blighted Caldera.',
      },
      {
        id: 'equatorial_westward_trade_drift',
        name: 'Equatorial Westward Trade Drift',
        direction: 'East -> West',
        latitudeBelt: '12° S – 12° N',
        geographicalRole:
          'Peels nutrient-rich Mist Gulf outflow and floating mega-kelp mats westward from R03 Vitreous Fen across Route tr_22 into the rotating pelagic ring of R14 Drift-Kelp Gyre.',
      },
    ],
  },
} as const;

const RATIFIED_FRONTIER_IDS = new Set([
  'r12_kalyra_inland_sea',
  'r13_veshra_fjords',
  'r14_pelagic_kelp_gyre',
]);

function normalizeFrontierText(s: string): string {
  return s
    .replaceAll('(V14 Proposed)', '(V14.1 Frontier)')
    .replaceAll('V14 Proposed Frontier:', 'V14.1 Ratified Frontier:')
    .replaceAll('V14 Proposed Expansion:', 'V14.1 Ratified Frontier:');
}

export const MACRO_TERRITORIES_V141: Record<MacroTerritoryId, MacroTerritoryV141> = {
  veridia: {
    ...MACRO_TERRITORIES.veridia,
    canonStatus: 'established_concept',
    implementationStatus: 'implemented_production', // Partially implemented via R01 & R02
  },
  azure_sea: {
    ...MACRO_TERRITORIES.azure_sea,
    canonStatus: 'established_concept',
    implementationStatus: 'unbuilt_core_canon',
  },
  borealis_crown: {
    ...MACRO_TERRITORIES.borealis_crown,
    canonStatus: 'established_concept',
    implementationStatus: 'unbuilt_core_canon',
  },
  kalyra: {
    ...MACRO_TERRITORIES.kalyra,
    subtitle: 'Eastern Continent & Singing Inland Sea (V14.1 Ratified Frontier)',
    canonStatus: 'canonical_ratified_frontier',
    implementationStatus: 'unbuilt_ratified_frontier',
  },
  veshra: {
    ...MACRO_TERRITORIES.veshra,
    subtitle: 'Sub-Polar Volcanic Fjord Arc (V14.1 Ratified Frontier)',
    canonStatus: 'canonical_ratified_frontier',
    implementationStatus: 'unbuilt_ratified_frontier',
  },
  pelagic_gyre: {
    ...MACRO_TERRITORIES.pelagic_gyre,
    subtitle: 'Open Ocean & Floating Kelp-Gyre (V14.1 Ratified Frontier)',
    canonStatus: 'canonical_ratified_frontier',
    implementationStatus: 'unbuilt_ratified_frontier',
  },
  subterranean_choir: {
    ...MACRO_TERRITORIES.subterranean_choir,
    canonStatus: 'established_concept',
    implementationStatus: 'unbuilt_core_canon',
  },
};

export const REGIONS_V141: RegionDefinitionV141[] = REGIONS.map((r) => {
  const dominantFlora = r.dominantFlora.map(normalizeFrontierText);
  const signatureFauna = r.signatureFauna.map(normalizeFrontierText);
  const resources = r.resources.map(normalizeFrontierText);
  const narrativeRole = normalizeFrontierText(r.narrativeRole);

  if (r.canonStatus === 'established_production') {
    return {
      ...r,
      dominantFlora,
      signatureFauna,
      resources,
      narrativeRole,
      canonStatus: 'established_production',
      implementationStatus: 'implemented_production',
      areaScope: 'surveyed_core_macro_biome',
    };
  }
  if (RATIFIED_FRONTIER_IDS.has(r.id) || r.canonStatus === 'v14_proposed_frontier') {
    return {
      ...r,
      dominantFlora,
      signatureFauna,
      resources,
      narrativeRole,
      canonStatus: 'canonical_ratified_frontier',
      implementationStatus: 'unbuilt_ratified_frontier',
      areaScope: 'surveyed_core_macro_biome',
    };
  }
  return {
    ...r,
    dominantFlora,
    signatureFauna,
    resources,
    narrativeRole,
    canonStatus: 'established_concept',
    implementationStatus: 'unbuilt_core_canon',
    areaScope: 'surveyed_core_macro_biome',
  };
});

export const LANDMARKS_V141 = LANDMARKS.map((lm) => ({
  ...lm,
  canonStatus: (lm.canonStatus === 'v14_proposed_frontier'
    ? 'canonical_ratified_frontier'
    : lm.canonStatus) as CanonStatusV141,
  storyRevelation: normalizeFrontierText(lm.storyRevelation),
}));

export const TRAVERSAL_EDGES_V141: TraversalEdge[] = TRAVERSAL_EDGES.map((edge) => {
  const cleanName = edge.name.replace('(V14 Proposed)', '(V14.1 Ratified Frontier)');
  if (edge.id === 'tr_23_glacier_kalyra') {
    return {
      ...edge,
      kind: 'sea_crossing',
      name: cleanName,
      requirementNote:
        'Seasonal polar pack-ice sea crossing (~3,500 km strait) navigating open leads and grounded floes between Borealis Crown (R11) and Kalyra (R12)',
    };
  }
  return {
    ...edge,
    name: cleanName,
  };
});

export const NARRATIVE_ENDINGS_V141: NarrativeEndingV141[] = [
  {
    id: 'ending_a_extraction',
    code: 'A',
    name: 'Core Extraction (Broadcast & Departure)',
    landmarkId: 'lm_09_quartz_spire_3',
    landmarkCode: 'L09',
    landmarkName: 'Piezoelectric Quartz Spire (Relay Node 3)',
    regionId: 'r06_quartz_peaks',
    regionCode: 'R06',
    canonSource: 'docs/concept/12-main-objective-missions-and-endings.md',
    summary:
      'Mara powers Relay Node 3 atop the 4,820 m Resonant Quartz Peaks using the salvaged Surveyor-01 fusion core to send an orbital extraction beacon.',
  },
  {
    id: 'ending_b_symbiosis',
    code: 'B',
    name: 'Symbiosis (Caldera Healing & Harmonic Broadcast)',
    landmarkId: 'lm_13_surveyor_01_wreck',
    landmarkCode: 'L13',
    landmarkName: 'Surveyor-01 Wreck & Blight Epicenter',
    regionId: 'r08_blighted_caldera',
    regionCode: 'R08',
    canonSource: 'docs/concept/12-main-objective-missions-and-endings.md',
    summary:
      'Mara neutralizes the metallic-blight catalyst at the Surveyor-01 wreck in Blighted Caldera and harmonizes the planetary Choir signal.',
  },
  {
    id: 'ending_c_the_witness',
    code: 'C',
    name: 'The Witness (Silence the Beacon in the Abyss)',
    landmarkId: 'lm_15_glass_water_kelp_drop',
    landmarkCode: 'L15',
    landmarkName: 'Glass-Water Kelp Drop (Abyssal Shelf)',
    regionId: 'r10_biolum_lagoon',
    regionCode: 'R10',
    canonSource: 'docs/concept/12-main-objective-missions-and-endings.md (line 36)',
    summary:
      'Mara carries the salvaged corporate transponder to the Glass-Water Kelp Drop in R10 Bioluminescent Lagoon and sinks it permanently into the abyss so Oura-IV remains unexploited.',
  },
];

export const V140_CANON_ERRATA_V141: V140ErrataEntry[] = [
  {
    id: 'ERRATA-D1',
    decisionRef: 'D1',
    historicalV140Location: 'docs/world-atlas-v140/00..07_*.md, oura_iv_world_atlas_data.json, maps/*.png',
    historicalV140Value: 'R12 Kalyra, R13 Veshra, R14 Drift-Kelp Gyre labeled v14_proposed_frontier (pending approval)',
    authoritativeV141Value: 'canonical_ratified_frontier (unbuilt_ratified_frontier — canonical planetary geography distinct from implemented production R01/R02)',
    notes: 'Historical V14.0 files remain immutable; V14.1 Canon Lock ratifies R12–R14.',
  },
  {
    id: 'ERRATA-D2',
    decisionRef: 'D2',
    historicalV140Location: 'docs/world-atlas-v140/00_WORLD_ATLAS_OVERVIEW.md, 02_PLANETARY_MASTER_ATLAS_AND_REGIONS.md, oura_iv_world_atlas_data.json, maps/01_*.png',
    historicalV140Value: 'oceanCoveragePct: 62 / landCoveragePct: 38; unqualified approxAreaKm2 sum 23.3M km²',
    authoritativeV141Value: 'oceanCoveragePct: 71.4 / landCoveragePct: 28.6; 23,325,000 km² explicitly scoped as surveyed core playable macro-biomes (~98.68M km² total planetary land)',
    notes: 'Matches true spherical integration of V14.1 tectonic relief.',
  },
  {
    id: 'ERRATA-D3',
    decisionRef: 'D3',
    historicalV140Location: 'docs/world-atlas-v140/maps/01_planetary_master_map_2048x1152.png',
    historicalV140Value: 'Uniform West-to-East wind arrows across equatorial latitudes conflicting with westward tr_22 drift',
    authoritativeV141Value: 'Dual-Regime Circulation Model: Mid-Latitude Temperate Westerlies (W->E) + Equatorial Westward Trade Drift (E->W)',
    notes: 'Preserves both Veridia orographic rain-shadow and Mist Gulf->Gyre floating kelp drift.',
  },
  {
    id: 'ERRATA-D4A',
    decisionRef: 'D4',
    historicalV140Location: 'docs/world-atlas-v140/05_LANDMARK_CATALOGUE_AND_EXPLORATION.md, 06_PLANETARY_ECOLOGY_AND_NARRATIVE_GEOGRAPHY.md, maps/05_exploration_progression_map_1800x1080.png',
    historicalV140Value: 'Ending C — The Witness erroneously associated with L19 Piezoelectric Geode Vaults (R15)',
    authoritativeV141Value: 'Ending C — The Witness locked canonically to L15 Glass-Water Kelp Drop (R10 Bioluminescent Lagoon) per docs/concept/12',
    notes: 'Historical V14.0 Docs 05/06 and Plate 05 remain untouched per immutability directive; V14.1 is authoritative.',
  },
  {
    id: 'ERRATA-D4B',
    decisionRef: 'D4',
    historicalV140Location: 'tools/verdant-pixel-forge/src/v140_world_atlas/ouraPlanetaryAtlasData.ts & docs/world-atlas-v140/oura_iv_world_atlas_data.json (tr_23_glacier_kalyra)',
    historicalV140Value: 'kind: "coastal_tidal_route"',
    authoritativeV141Value: 'kind: "sea_crossing"',
    notes: 'Reflects the ~3,500 km sub-polar pack-ice strait between Borealis Crown (R11) and Kalyra (R12).',
  },
];

export function buildV141CanonicalAtlasJson() {
  return {
    schema: 'verdant-signal.oura-iv-atlas.v14.1.canon-lock',
    canonLock: CANON_LOCK_METADATA_V141,
    planet: PLANET_METADATA_V141,
    macroTerritories: MACRO_TERRITORIES_V141,
    regions: REGIONS_V141,
    mountainSpines: MOUNTAIN_SPINES,
    rivers: RIVERS,
    landmarks: LANDMARKS_V141,
    traversalEdges: TRAVERSAL_EDGES_V141,
    narrativeEndings: NARRATIVE_ENDINGS_V141,
    existingProductionWorld: {
      zones: EXISTING_PRODUCTION_ZONES,
      exitCorridors: PRODUCTION_EXIT_CORRIDORS,
    },
    v140HistoricalErrata: V140_CANON_ERRATA_V141,
  };
}
