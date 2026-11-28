import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { describe, expect, it } from 'vitest';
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
} from '../v140_world_atlas/ouraPlanetaryAtlasData';

const REPO_ROOT = path.resolve(__dirname, '../../../..');
const ATLAS_DIR = path.join(REPO_ROOT, 'docs/world-atlas-v140');
const MAPS_DIR = path.join(ATLAS_DIR, 'maps');

function readPngDimensions(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  // PNG signature check
  expect(buf.slice(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return { width, height };
}

describe('V14.0 World Atlas: Oura-IV Integrity, Connectivity & Deliverables Validation', () => {
  it('1. validates planetary metadata, counts, unique IDs, and referential integrity', () => {
    expect(PLANET_METADATA.name).toBe('Oura-IV');
    expect(PLANET_METADATA.catalogId).toBe('K-419b');
    expect(Object.keys(MACRO_TERRITORIES)).toHaveLength(7);
    expect(REGIONS).toHaveLength(15);
    expect(MOUNTAIN_SPINES).toHaveLength(6);
    expect(RIVERS).toHaveLength(9);
    expect(LANDMARKS).toHaveLength(24);
    expect(TRAVERSAL_EDGES).toHaveLength(23);
    expect(EXISTING_PRODUCTION_ZONES).toHaveLength(13);
    expect(PRODUCTION_EXIT_CORRIDORS).toHaveLength(5);

    const regionIds = new Set(REGIONS.map((r) => r.id));
    expect(regionIds.size).toBe(15);
    expect(new Set(REGIONS.map((r) => r.code)).size).toBe(15);

    for (const lm of LANDMARKS) {
      expect(regionIds.has(lm.regionId)).toBe(true);
    }
    for (const edge of TRAVERSAL_EDGES) {
      expect(regionIds.has(edge.fromRegionId)).toBe(true);
      expect(regionIds.has(edge.toRegionId)).toBe(true);
      expect(edge.fromRegionId).not.toBe(edge.toRegionId);
      expect(edge.waypoints.length).toBeGreaterThanOrEqual(2);
    }
    for (const exit of PRODUCTION_EXIT_CORRIDORS) {
      expect(regionIds.has(exit.targetRegionId)).toBe(true);
    }
  });

  it('2. proves non-teleport global connectivity (BFS from Broken Shore reaches all 15 regions)', () => {
    const adj = new Map<string, string[]>();
    for (const r of REGIONS) adj.set(r.id, []);
    for (const e of TRAVERSAL_EDGES) {
      adj.get(e.fromRegionId)!.push(e.toRegionId);
      adj.get(e.toRegionId)!.push(e.fromRegionId);
    }
    const visited = new Set<string>(['r01_broken_shore']);
    const queue = ['r01_broken_shore'];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      for (const nxt of adj.get(cur) ?? []) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
    expect(visited.size).toBe(REGIONS.length);
  });

  it('3. strictly separates established production, established concept canon, and V14 proposed frontiers', () => {
    const prod = REGIONS.filter((r) => r.canonStatus === 'established_production').map((r) => r.code);
    const concept = REGIONS.filter((r) => r.canonStatus === 'established_concept').map((r) => r.code);
    const proposed = REGIONS.filter((r) => r.canonStatus === 'v14_proposed_frontier').map((r) => r.code);

    expect(prod).toEqual(['R01', 'R02']);
    expect(concept).toEqual(['R03', 'R04', 'R05', 'R06', 'R07', 'R08', 'R09', 'R10', 'R11', 'R15']);
    expect(proposed).toEqual(['R12', 'R13', 'R14']);
  });

  it('4. locks existing production world footprint (2304x2880) and Mara sprite sheet SHA-256 unchanged', () => {
    const p = PLANET_METADATA.productionWorldPx;
    expect(p.width).toBe(2304);
    expect(p.height).toBe(2880);
    expect(p.livingForestRect).toEqual([0, 0, 2304, 1536]);
    expect(p.brokenShoreRect).toEqual([0, 1344, 2304, 1536]);
    expect(p.ecotoneOverlapY).toEqual([1344, 1536]);

    for (const z of EXISTING_PRODUCTION_ZONES) {
      expect(z.pixelPos[0]).toBeGreaterThanOrEqual(0);
      expect(z.pixelPos[0]).toBeLessThanOrEqual(2304);
      expect(z.pixelPos[1]).toBeGreaterThanOrEqual(0);
      expect(z.pixelPos[1]).toBeLessThanOrEqual(2880);
    }

    // Verify Mara's approved 88x88 sprite sheet remains byte-identical
    const maraPath = path.join(REPO_ROOT, 'game/assets/sprites/player/mara_sheet_88x88.png');
    if (fs.existsSync(maraPath)) {
      const sha = crypto.createHash('sha256').update(fs.readFileSync(maraPath)).digest('hex');
      expect(sha).toBe('3f1af2382e43545db215ff24265297dace44170308a672d17cadc07f9a1839ac');
    }
  });

  it('5. ensures all 15 regions have distinct handcrafted visual palettes (zero duplicate color scripts)', () => {
    const sigs = new Set<string>();
    for (const r of REGIONS) {
      const sig = `${r.palette.ground}|${r.palette.accent}|${r.palette.water}`.toLowerCase();
      expect(sigs.has(sig)).toBe(false);
      sigs.add(sig);
    }
    expect(sigs.size).toBe(15);
  });

  it('6. verifies all 9 rendered cartographic PNG plates, 8 markdown docs, and JSON manifest exist with exact specs', () => {
    const expectedPlates: Array<[string, number, number]> = [
      ['01_planetary_master_map_2048x1152.png', 2048, 1152],
      ['02a_regional_atlas_western_veridia_1600x1080.png', 1600, 1080],
      ['02b_regional_atlas_eastern_veridia_1600x1080.png', 1600, 1080],
      ['02c_regional_atlas_maritime_polar_1600x1080.png', 1600, 1080],
      ['02d_regional_atlas_frontiers_subterranean_1600x1080.png', 1600, 1080],
      ['03_geographic_connection_map_1800x1080.png', 1800, 1080],
      ['04_biome_identity_sheets_1920x1360.png', 1920, 1360],
      ['05_exploration_progression_map_1800x1080.png', 1800, 1080],
      ['06_existing_world_integration_map_1800x1080.png', 1800, 1080],
    ];

    for (const [fname, w, h] of expectedPlates) {
      const fullPath = path.join(MAPS_DIR, fname);
      expect(fs.existsSync(fullPath)).toBe(true);
      const dims = readPngDimensions(fullPath);
      expect(dims.width).toBe(w);
      expect(dims.height).toBe(h);
      expect(fs.statSync(fullPath).size).toBeGreaterThan(50_000);
    }

    const expectedDocs = [
      '00_WORLD_ATLAS_OVERVIEW.md',
      '01_EXISTING_WORLD_AUDIT.md',
      '02_PLANETARY_MASTER_ATLAS_AND_REGIONS.md',
      '03_GEOGRAPHIC_CONNECTIONS_AND_TRAVERSAL.md',
      '04_BIOME_VISUAL_IDENTITY_AND_LIGHTING.md',
      '05_LANDMARK_CATALOGUE_AND_EXPLORATION.md',
      '06_PLANETARY_ECOLOGY_AND_NARRATIVE_GEOGRAPHY.md',
      '07_TECHNICAL_SCALE_AND_WORLD_ARCHITECTURE.md',
    ];
    for (const doc of expectedDocs) {
      const p = path.join(ATLAS_DIR, doc);
      expect(fs.existsSync(p)).toBe(true);
      expect(fs.readFileSync(p, 'utf8').length).toBeGreaterThan(1500);
    }

    const jsonPath = path.join(ATLAS_DIR, 'oura_iv_world_atlas_data.json');
    expect(fs.existsSync(jsonPath)).toBe(true);
    const parsed = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    expect(parsed.counts.regions).toBe(15);
    expect(parsed.counts.landmarks).toBe(24);
    expect(parsed.counts.traversalEdges).toBe(23);
    expect(parsed.counts.visualPlates).toBe(9);
  });
});
