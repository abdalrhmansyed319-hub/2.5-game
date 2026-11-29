/**
 * VERDANT SIGNAL V14.1 — Atlas Visual & Geographic Excellence Audit Build Script.
 *
 * Outputs (strictly isolated — zero modifications to V14.0 originals or `game/`):
 *  - `docs/world-atlas-v140/maps_v14_1/`   (Complete 9-plate V14.1 Refined Edition set)
 *  - `docs/world-atlas-v140/audit_v14_1/`  (Original V14.0 Contact Sheet, Refined V14.1 Contact Sheet,
 *                                           9 Before/After Comparison Plates, and audit metrics JSON)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hexToRgba } from '../v140_world_atlas/atlasCanvas';
import {
  renderPlate01PlanetaryMasterV141,
  renderPlate02aWesternVeridiaV141,
  renderPlate02bEasternVeridiaV141,
  renderPlate02cMaritimePolarV141,
  renderPlate02dFrontiersSubterraneanV141,
  renderPlate03GeographicConnectionsV141,
  renderPlate04BiomeIdentityV141,
  renderPlate05ExplorationProgressionV141,
  renderPlate06ExistingWorldIntegrationV141,
} from './v141AtlasPlateRenderer';
import { buildV141CanonicalAtlasJson } from './v141CanonicalAtlasData';
import { runGeographicSelfAuditV141 } from './v141GeographicRefinements';
import {
  buildBeforeAfterComparison,
  buildContactSheet,
  sha256File,
  type ContactSheetPlateSpec,
} from './v141ImageUtils';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');
const ATLAS_DIR = path.join(REPO_ROOT, 'docs/world-atlas-v140');
const ORIG_MAPS_DIR = path.join(ATLAS_DIR, 'maps');
const V141_MAPS_DIR = path.join(ATLAS_DIR, 'maps_v14_1');
const AUDIT_DIR = path.join(ATLAS_DIR, 'audit_v14_1');

fs.mkdirSync(V141_MAPS_DIR, { recursive: true });
fs.mkdirSync(AUDIT_DIR, { recursive: true });

interface PlateBuildEntry {
  key: string;
  code: string;
  title: string;
  v140File: string;
  v141File: string;
  improvements: string[];
  render: (outPath: string) => { width: number; height: number };
}

const PLATES: PlateBuildEntry[] = [
  {
    key: '01',
    code: 'PLATE 01',
    title: 'Planetary Master Map',
    v140File: '01_planetary_master_map_2048x1152.png',
    v141File: '01_planetary_master_map_v14_1_2048x1152.png',
    improvements: [
      'Pass 1: Authentic tectonic silhouettes (crescent Kalyra, 7-fjord Veshra, asymmetric Borealis, shattered R07 Ochre coast, emergent L24 stepping atolls).',
      'Pass 1: Ridged multifractal mountains, calibrated R05 Steppe plateau, 9/9 strictly downhill meandering rivers & coastal deltas.',
      'Pass 2: Organic domain-warped biome ecotones, NW Aurelia-K hillshading, topographic & bathymetric contours, mid-ocean ridges.',
      'Pass 3: Physically coherent dual wind/current arrows (Temperate Westerlies + Equatorial Trade Drift), Locator Inset scale disclaimer, honest land/ocean telemetry.',
    ],
    render: renderPlate01PlanetaryMasterV141,
  },
  {
    key: '02a',
    code: 'PLATE 02A',
    title: 'Regional Atlas: Western Veridia',
    v140File: '02a_regional_atlas_western_veridia_1600x1080.png',
    v141File: '02a_regional_atlas_western_veridia_v14_1_1600x1080.png',
    improvements: [
      'Pass 1: Meandering Lumen & Glass-Silt rivers carved downhill into braided Mist Gulf coastal deltas (replacing straight dry-land cyan sticks).',
      'Pass 2: Wide organic ecotone transitions eliminating the razor-sharp purple-to-green fill border between R04 Vesper Jungle & R03 Vitreous Fen.',
      'Pass 3: Subtle curved dotted trails replacing harsh intersecting beams; collision-free L01-L07 callouts; 100% unclipped R01-R04 dossier cards.',
    ],
    render: renderPlate02aWesternVeridiaV141,
  },
  {
    key: '02b',
    code: 'PLATE 02B',
    title: 'Regional Atlas: Eastern Veridia',
    v140File: '02b_regional_atlas_eastern_veridia_1600x1080.png',
    v141File: '02b_regional_atlas_eastern_veridia_v14_1_1600x1080.png',
    improvements: [
      'Pass 1: Broke boxy 90-degree NE corner of R07 Ochre Desert; calibrated R05 Basalt Steppe plateau cleanly below R06 4,820m Quartz Peaks.',
      'Pass 1: Carved downhill rv_ochre_wash draining into R07 endorheic salt-pan depression; sculpted ridged multifractal Quartz Divide.',
      'Pass 2/3: Organic foothill-to-desert ecotones; softened curved passes; collision-free L08-L13 callouts; fixed clipped R08 dossier text.',
    ],
    render: renderPlate02bEasternVeridiaV141,
  },
  {
    key: '02c',
    code: 'PLATE 02C',
    title: 'Regional Atlas: Maritime & Polar',
    v140File: '02c_regional_atlas_maritime_polar_1600x1080.png',
    v141File: '02c_regional_atlas_maritime_polar_v14_1_1600x1080.png',
    improvements: [
      'Pass 1 CRITICAL FIX: Expanded bottom viewport (-44..+62 lon) & sculpted emergent coral-ring Shattered Strait atolls directly beneath canonical L24 (46, -22)!',
      'Pass 1: Replaced artificial circular dark punch-hole south of R01 Broken Shore with organic sweeping Amber Bay & turquoise reef shelf.',
      'Pass 2/3: Asymmetric fractured Borealis Crown ice-continent + downhill melt fjord; clipped maritime routes cleanly; zero-clip R11/R10/R09 dossiers.',
    ],
    render: renderPlate02cMaritimePolarV141,
  },
  {
    key: '02d',
    code: 'PLATE 02D',
    title: 'Regional Atlas: Frontiers & Subterranean',
    v140File: '02d_regional_atlas_frontiers_subterranean_1600x1080.png',
    v141File: '02d_regional_atlas_frontiers_subterranean_v14_1_1600x1080.png',
    improvements: [
      'Pass 1: Transformed circular Kalyra into crescent-ring basin with BOTH meandering opaline rivers entering Lake Sela-Mirror; carved 7 deep fjords in Veshra.',
      'Pass 1: Corrected rv_veshra_geyser & tr_21 sea route so neither shoots through Veshra interior / open ocean improperly.',
      'Pass 2/3: Upgraded R15 Subterranean Choir cutaway into museum-grade lithological cross-section (basalt columns, quartz veins, magma plume, surface silhouettes).',
    ],
    render: renderPlate02dFrontiersSubterraneanV141,
  },
  {
    key: '03',
    code: 'PLATE 03',
    title: 'Geographic Connections (23 Routes)',
    v140File: '03_geographic_connection_map_1800x1080.png',
    v141File: '03_geographic_connection_map_v14_1_1800x1080.png',
    improvements: [
      'Pass 3 CRITICAL LEGIBILITY FIX: Added dedicated 2.3x Zoomed Central Veridia Core Inset eliminating the central 18-route spiderweb overlap completely!',
      'Pass 3: Replaced stiff crossing straight chords with smooth quadratic Bezier curves and collision-free numbered route badges.',
      'Pass 3: Rewrote complete 23-Corridor Registry with concise structured titles & physical gate notes - ZERO "..." truncations across all 23 routes!',
    ],
    render: renderPlate03GeographicConnectionsV141,
  },
  {
    key: '04',
    code: 'PLATE 04',
    title: 'Biome Identity Sheets (15 Regions)',
    v140File: '04_biome_identity_sheets_1920x1360.png',
    v141File: '04_biome_identity_sheets_v14_1_1920x1500.png',
    improvements: [
      'Pass 2 MAJOR ARTISTIC OVERHAUL: Replaced ALL 15 crude geometric clip-art thumbnails with bespoke procedural fine-art 2.5D landscape dioramas!',
      'Pass 2: Every biome now passes the silhouette anti-recolor test with unique sky/twin-moon/aurora/cavern moods, flora, geology & reflective water caustics.',
      'Pass 3: Upgraded canvas height (1920x1500) eliminating EVERY mid-sentence text truncation & title cutoff across all 15 region cards!',
    ],
    render: renderPlate04BiomeIdentityV141,
  },
  {
    key: '05',
    code: 'PLATE 05',
    title: 'Exploration Progression & Narrative',
    v140File: '05_exploration_progression_map_1800x1080.png',
    v141File: '05_exploration_progression_map_v14_1_1800x1080.png',
    improvements: [
      'Pass 3 CRITICAL CANON FIX: Restored Ending C (The Witness) to L15 Glass-Water Kelp Drop (R10 Biolum Lagoon) matching docs/concept/12!',
      'Pass 2: Replaced flat risk-board paint wash with translucent shaded-relief choropleth keeping mountains, rivers & coastlines vivid underneath.',
      'Pass 3: Pushed all 15 tier callouts + 3 Ending banners cleanly onto open ocean negative space via radial leader lines - ZERO label collisions!',
    ],
    render: renderPlate05ExplorationProgressionV141,
  },
  {
    key: '06',
    code: 'PLATE 06',
    title: 'Existing-World Integration',
    v140File: '06_existing_world_integration_map_1800x1080.png',
    v141File: '06_existing_world_integration_map_v14_1_1800x1080.png',
    improvements: [
      'Protection Verified: Preserves 100% unmodified authentic v80_living_floor + v90_broken_shore_floor production artwork on left panel.',
      'Pass 1/2: Upgraded right Southern Veridia anchor with organic Amber Bay coastline (no circular dark manhole hole!), smooth ecotones & meandering rivers.',
      'Pass 3: Differentiated West Coast (-> R03 Fen Estuary) vs NW Grove (-> R03 Lantern Fen); curved non-crossing arrows; explicit Locator Inset scale note.',
    ],
    render: (outPath) => renderPlate06ExistingWorldIntegrationV141(REPO_ROOT, outPath),
  },
];

console.log('=== VERDANT SIGNAL V14.1 ATLAS VISUAL & GEOGRAPHIC AUDIT BUILD ===');
const geoAudit = runGeographicSelfAuditV141();
console.log(
  `Geographic Self-Audit: Spherical Land=${geoAudit.sphericalLandPct}% | 9/9 Rivers Valid=${geoAudit.riversAllValid} | Landmark Mismatches=${geoAudit.landmarkRegionMismatches.length}`
);

const v140ContactSpecs: ContactSheetPlateSpec[] = [];
const v141ContactSpecs: ContactSheetPlateSpec[] = [];
const plateResults: Array<{
  key: string;
  code: string;
  v140Path: string;
  v141Path: string;
  comparePath: string;
  v141Dims: { width: number; height: number };
  v140Sha256: string;
  v141Sha256: string;
  changedPixelPct: number;
  meanAbsChannelDelta: number;
}> = [];

for (const p of PLATES) {
  const v140Path = path.join(ORIG_MAPS_DIR, p.v140File);
  const v141Path = path.join(V141_MAPS_DIR, p.v141File);
  const comparePath = path.join(AUDIT_DIR, `compare_${p.key}_v14_0_vs_v14_1.png`);

  const t0 = Date.now();
  const dims = p.render(v141Path);
  const dt = Date.now() - t0;

  const cmp = buildBeforeAfterComparison(
    p.code,
    p.title,
    v140Path,
    v141Path,
    p.improvements,
    comparePath
  );

  v140ContactSpecs.push({ code: p.code, title: p.title, filePath: v140Path });
  v141ContactSpecs.push({ code: p.code, title: `${p.title} (V14.1)`, filePath: v141Path });

  const v140Sha = sha256File(v140Path);
  const v141Sha = sha256File(v141Path);
  plateResults.push({
    key: p.key,
    code: p.code,
    v140Path: path.relative(REPO_ROOT, v140Path),
    v141Path: path.relative(REPO_ROOT, v141Path),
    comparePath: path.relative(REPO_ROOT, comparePath),
    v141Dims: dims,
    v140Sha256: v140Sha,
    v141Sha256: v141Sha,
    changedPixelPct: cmp.changedPixelPct,
    meanAbsChannelDelta: cmp.meanAbsChannelDelta,
  });
  console.log(
    `  [${p.code}] Rendered ${p.v141File} (${dims.width}x${dims.height}) in ${dt}ms | Delta vs V14.0: ${cmp.changedPixelPct}% px`
  );
}

// Rebuild Original V14.0 Contact Sheet + Build Refined V14.1 Contact Sheet
const origContactPath = path.join(AUDIT_DIR, '00_v14_0_original_contact_sheet_2880x1860.png');
buildContactSheet(
  v140ContactSpecs,
  'V14.0 ORIGINAL WORLD ATLAS - 9-PLATE AUDIT CONTACT SHEET',
  'Unmodified V14.0 Baseline Plates (Commit e8169c2) | Preserved 100% Untouched for Side-by-Side Comparison',
  'V14.0 BASELINE',
  hexToRgba('#D98E6B'),
  origContactPath
);

const refinedContactPath = path.join(AUDIT_DIR, '01_v14_1_refined_contact_sheet_2880x1860.png');
buildContactSheet(
  v141ContactSpecs,
  'V14.1 CANON-LOCKED WORLD ATLAS - 9-PLATE AUDIT CONTACT SHEET',
  'Officially Accepted Canon-Locked Edition (D1 R12-R14 Ratified | D2 28.6%/71.4% | D3 Dual-Regime Winds | D4 Ending C L15 + tr_23 Sea Crossing)',
  'V14.1 CANON LOCK',
  hexToRgba('#6EE0B8'),
  refinedContactPath
);

// Write authoritative V14.1 Canon-Locked structured atlas JSON (preserving V14.0 JSON 100% immutable!)
const v141CanonJsonPath = path.join(ATLAS_DIR, 'oura_iv_world_atlas_data_v14_1_canon_lock.json');
fs.writeFileSync(v141CanonJsonPath, JSON.stringify(buildV141CanonicalAtlasJson(), null, 2));

// Write machine-readable audit metrics JSON
const metricsPath = path.join(AUDIT_DIR, 'v14_1_audit_metrics.json');
fs.writeFileSync(
  metricsPath,
  JSON.stringify(
    {
      milestone: 'V14.1 Atlas Visual & Geographic Excellence Audit (CANON LOCKED)',
      canonLockStatus: 'OFFICIAL_CANON_LOCK',
      v141CanonDataJson: path.relative(REPO_ROOT, v141CanonJsonPath),
      geographicAuditV141: geoAudit,
      contactSheets: {
        v140Original: path.relative(REPO_ROOT, origContactPath),
        v141Refined: path.relative(REPO_ROOT, refinedContactPath),
      },
      plates: plateResults,
    },
    null,
    2
  )
);

console.log(`=== COMPLETE: 9 V14.1 Canon-Locked Plates + 2 Contact Sheets + 9 Comparisons + V14.1 Canon JSON written! ===`);
