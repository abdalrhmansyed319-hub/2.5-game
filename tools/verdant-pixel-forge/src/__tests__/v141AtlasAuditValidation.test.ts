import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  runGeographicSelfAuditV141,
  sampleElevationV141,
  samplePlanetaryTerrainV141,
} from '../v141_atlas_audit/v141GeographicRefinements.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');
const ATLAS_DIR = path.join(REPO_ROOT, 'docs/world-atlas-v140');
const ORIG_MAPS_DIR = path.join(ATLAS_DIR, 'maps');
const V141_MAPS_DIR = path.join(ATLAS_DIR, 'maps_v14_1');
const AUDIT_DIR = path.join(ATLAS_DIR, 'audit_v14_1');

function sha256File(absPath: string): string {
  const buf = fs.readFileSync(absPath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function readPngDimensions(absPath: string): { w: number; h: number } {
  const buf = fs.readFileSync(absPath);
  // Standard PNG signature 89 50 4E 47 0D 0A 1A 0A + IHDR width/height at offsets 16 and 20
  expect(buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe(true);
  return {
    w: buf.readUInt32BE(16),
    h: buf.readUInt32BE(20),
  };
}

describe('VERDANT SIGNAL V14.1 — Atlas Visual & Geographic Excellence Audit Validation', () => {
  it('1. Unconditionally preserves all 3 protected Mara 88x88 sheets and both production floor PNGs', () => {
    const protectedMaraSheets: Array<[string, string]> = [
      [
        'game/assets/characters/player/mara_original/char_idle_88x88_8x4.png',
        '3f1af2382e43545db215ff24265297dace44170308a672d17cadc07f9a1839ac',
      ],
      [
        'game/assets/characters/player/mara_original/char_running_88x88_8x4.png',
        'a08a8bfd95f044a5d835fff9877a7ad1284627bd37101e3d407168f0c0431da2',
      ],
      [
        'game/assets/characters/player/mara_original/char_walking_88x88_8x4.png',
        '202c20c0826f64c9ac5a9b83c835b74f406a835a90a7db31f36380b49deedcff',
      ],
    ];

    for (const [relPath, expectedSha] of protectedMaraSheets) {
      const fullPath = path.join(REPO_ROOT, relPath);
      expect(fs.existsSync(fullPath), `Missing protected Mara sheet: ${relPath}`).toBe(true);
      expect(sha256File(fullPath), `SHA-256 mismatch on ${relPath}`).toBe(expectedSha);
    }

    const floors = [
      'game/assets/world/living_forest/sprites/v80_living_floor_2304x1536.png',
      'game/assets/world/broken_shore/v90_broken_shore_floor_2304x1536.png',
    ];
    for (const relPath of floors) {
      const fullPath = path.join(REPO_ROOT, relPath);
      expect(fs.existsSync(fullPath), `Missing production floor: ${relPath}`).toBe(true);
      expect(readPngDimensions(fullPath)).toEqual({ w: 2304, h: 1536 });
    }
  });

  it('2. Unconditionally preserves all 9 original V14.0 atlas PNG plates with exact SHA-256 hashes', () => {
    const expectedV140Plates: Array<[string, string]> = [
      ['01_planetary_master_map_2048x1152.png', '48da91efb1d850f09d9f7c2b7ef87190ab2c26054b8ad0e8bd0467caa20f62bb'],
      ['02a_regional_atlas_western_veridia_1600x1080.png', 'db63199653ed7a023d2896a156499a1dae7dc0ff026ee261e2985f64f1449055'],
      ['02b_regional_atlas_eastern_veridia_1600x1080.png', '5f4f1bbd8d5b54db6e98a05e4e9501a77fec1052ec14307d5c3647f591d90a29'],
      ['02c_regional_atlas_maritime_polar_1600x1080.png', '9655c8ad81f580cbcbe664e8b3d89e3004523ab896e0be572c45f0af892e810c'],
      ['02d_regional_atlas_frontiers_subterranean_1600x1080.png', '94a6749ebd0a8af0bf085296a2243635c18b0aca46ad0828e19f63939ab98d96'],
      ['03_geographic_connection_map_1800x1080.png', '862551ad9cbc3f91d30b18fc08ac29c8f6d69b2cc9c241f866a1afa7def2be1c'],
      ['04_biome_identity_sheets_1920x1360.png', '528aa3e6ffbc4d0be1b2dc2357e7fca4f2401354c47634ca7dbedab291816f35'],
      ['05_exploration_progression_map_1800x1080.png', 'be78652f4002f23fd95cf03df8a21a1e75fc7b3e2a18d8a7f6a490ef8c061426'],
      ['06_existing_world_integration_map_1800x1080.png', '8de5ee34d0167225ff27dc41a195933af93b4301aa402d6d8fefda9edbd2fd26'],
    ];

    for (const [filename, expectedSha] of expectedV140Plates) {
      const fullPath = path.join(ORIG_MAPS_DIR, filename);
      expect(fs.existsSync(fullPath), `Missing original V14.0 plate: ${filename}`).toBe(true);
      expect(sha256File(fullPath), `Original V14.0 plate mutated: ${filename}`).toBe(expectedSha);
    }
  });

  it('3. Passes V14.1 mathematical hydrology (9/9 downhill rivers), landmark alignment (0/24 mismatches), and relief hierarchy', () => {
    const audit = runGeographicSelfAuditV141();

    expect(audit.riversAllValid).toBe(true);
    expect(audit.riverStats).toHaveLength(9);
    for (const r of audit.riverStats) {
      expect(r.uphillSteps, `River ${r.id} has uphill step(s)`).toBe(0);
      expect(r.reachesTargetMouth, `River ${r.id} mouth invalid`).toBe(true);
    }

    expect(audit.landmarkRegionMismatches).toHaveLength(0);
    expect(audit.sphericalLandPct).toBeGreaterThanOrEqual(26);
    expect(audit.sphericalLandPct).toBeLessThanOrEqual(35);

    // Specific critical regressions resolved in V14.1:
    // L24 Shattered Strait Stepping Atolls sits on real emergent R09 island crust at canonical (46, -22)
    expect(sampleElevationV141(46, -22).elev).toBeGreaterThan(0.15);
    expect(samplePlanetaryTerrainV141(46, -22).region.region.id).toBe('r09_coral_archipelago');

    // L18 Subterranean Root-Nerve Nexus projects underneath solid dry Veridia interior crust
    expect(sampleElevationV141(-26.5, -4.5).elev).toBeGreaterThan(0.25);

    // R05 Basalt Steppe plateau sits strictly below R06 Resonant Quartz Peaks alpine crests
    expect(audit.r05CenterElev).toBeGreaterThan(0.4);
    expect(audit.r05CenterElev).toBeLessThan(0.75);
    expect(audit.r06CenterElev).toBeGreaterThan(audit.r05CenterElev + 0.15);
  });

  it('4. Verifies existence and exact pixel dimensions of all 9 V14.1 refined plates, 2 contact sheets, 9 comparisons, and metrics JSON', () => {
    const expectedV141Plates: Array<[string, number, number]> = [
      ['01_planetary_master_map_v14_1_2048x1152.png', 2048, 1152],
      ['02a_regional_atlas_western_veridia_v14_1_1600x1080.png', 1600, 1080],
      ['02b_regional_atlas_eastern_veridia_v14_1_1600x1080.png', 1600, 1080],
      ['02c_regional_atlas_maritime_polar_v14_1_1600x1080.png', 1600, 1080],
      ['02d_regional_atlas_frontiers_subterranean_v14_1_1600x1080.png', 1600, 1080],
      ['03_geographic_connection_map_v14_1_1800x1080.png', 1800, 1080],
      ['04_biome_identity_sheets_v14_1_1920x1500.png', 1920, 1500],
      ['05_exploration_progression_map_v14_1_1800x1080.png', 1800, 1080],
      ['06_existing_world_integration_map_v14_1_1800x1080.png', 1800, 1080],
    ];

    for (const [filename, w, h] of expectedV141Plates) {
      const fullPath = path.join(V141_MAPS_DIR, filename);
      expect(fs.existsSync(fullPath), `Missing V14.1 plate: ${filename}`).toBe(true);
      expect(readPngDimensions(fullPath)).toEqual({ w, h });
    }

    const contactSheets = [
      '00_v14_0_original_contact_sheet_2880x1860.png',
      '01_v14_1_refined_contact_sheet_2880x1860.png',
    ];
    for (const sheet of contactSheets) {
      const fullPath = path.join(AUDIT_DIR, sheet);
      expect(fs.existsSync(fullPath), `Missing contact sheet: ${sheet}`).toBe(true);
      expect(readPngDimensions(fullPath)).toEqual({ w: 2880, h: 1860 });
    }

    const compareIds = ['01', '02a', '02b', '02c', '02d', '03', '04', '05', '06'];
    for (const id of compareIds) {
      const fullPath = path.join(AUDIT_DIR, `compare_${id}_v14_0_vs_v14_1.png`);
      expect(fs.existsSync(fullPath), `Missing before/after comparison: ${id}`).toBe(true);
      const dims = readPngDimensions(fullPath);
      expect(dims.w).toBeGreaterThanOrEqual(1900);
      expect(dims.h).toBeGreaterThanOrEqual(700);
    }

    const metricsPath = path.join(AUDIT_DIR, 'v14_1_audit_metrics.json');
    expect(fs.existsSync(metricsPath)).toBe(true);
    const metrics = JSON.parse(fs.readFileSync(metricsPath, 'utf-8'));
    expect(metrics.milestone).toContain('V14.1');
    expect(metrics.geographicAuditV141.riversAllValid).toBe(true);
    expect(metrics.geographicAuditV141.landmarkRegionMismatches).toHaveLength(0);
    expect(metrics.plates).toHaveLength(9);
    for (const plate of metrics.plates) {
      expect(plate.changedPixelPct).toBeGreaterThan(50);
    }
  });

  it('5. Verifies all 4 required V14.1 audit markdown documents exist with required sections and honest review verdict', () => {
    const requiredDocs = [
      '08_V14_1_INDEPENDENT_ATLAS_AUDIT.md',
      '09_V14_1_GEOGRAPHIC_CONSISTENCY_REPORT.md',
      '10_V14_1_ARTISTIC_REFINEMENT_LOG.md',
      '11_V14_1_FINAL_APPROVAL_RECOMMENDATION.md',
    ];

    for (const docName of requiredDocs) {
      const fullPath = path.join(ATLAS_DIR, docName);
      expect(fs.existsSync(fullPath), `Missing audit doc: ${docName}`).toBe(true);
      const text = fs.readFileSync(fullPath, 'utf-8');
      expect(text.length).toBeGreaterThan(2500);
    }

    const approvalText = fs.readFileSync(
      path.join(ATLAS_DIR, '11_V14_1_FINAL_APPROVAL_RECOMMENDATION.md'),
      'utf-8'
    );
    expect(approvalText).toContain('APPROVED WITH RESERVATIONS');
    expect(approvalText).toContain('D1');
    expect(approvalText).toContain('D2');
    expect(approvalText).toContain('D3');
    expect(approvalText).toContain('D4');
    expect(approvalText).toContain('D5');
  });
});
