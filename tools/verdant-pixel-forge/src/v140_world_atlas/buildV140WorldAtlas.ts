/**
 * CLI generator for VERDANT SIGNAL — V14.0: THE WORLD ATLAS: OURA-IV.
 * Exports canonical JSON manifest (`docs/world-atlas-v140/oura_iv_world_atlas_data.json`)
 * and renders all 9 handcrafted cartographic atlas plates into `docs/world-atlas-v140/maps/`.
 *
 * WORLD DESIGN ONLY — Never modifies `game/` production assets or code.
 */
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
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
} from './ouraPlanetaryAtlasData';
import { renderAllV140AtlasPlates } from './v140AtlasPlateRenderer';

function main(): void {
  const thisDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(thisDir, '../../../..');
  const atlasDir = path.join(repoRoot, 'docs/world-atlas-v140');
  fs.mkdirSync(atlasDir, { recursive: true });

  const t0 = Date.now();
  const plates = renderAllV140AtlasPlates(repoRoot);

  const manifest = {
    schemaVersion: 'v14.0-world-atlas-1.0',
    milestone: 'VERDANT SIGNAL — V14.0: THE WORLD ATLAS: OURA-IV (WORLD DESIGN ONLY)',
    planet: PLANET_METADATA,
    counts: {
      macroTerritories: Object.keys(MACRO_TERRITORIES).length,
      regions: REGIONS.length,
      mountainSpines: MOUNTAIN_SPINES.length,
      rivers: RIVERS.length,
      landmarks: LANDMARKS.length,
      traversalEdges: TRAVERSAL_EDGES.length,
      existingProductionZones: EXISTING_PRODUCTION_ZONES.length,
      productionExitCorridors: PRODUCTION_EXIT_CORRIDORS.length,
      visualPlates: plates.length,
    },
    macroTerritories: MACRO_TERRITORIES,
    regions: REGIONS,
    mountainSpines: MOUNTAIN_SPINES,
    rivers: RIVERS,
    landmarks: LANDMARKS,
    traversalEdges: TRAVERSAL_EDGES,
    existingProductionZones: EXISTING_PRODUCTION_ZONES,
    productionExitCorridors: PRODUCTION_EXIT_CORRIDORS,
    visualPlates: plates.map((p) => ({
      id: p.id,
      fileName: p.fileName,
      relPath: path.relative(repoRoot, p.absPath),
      width: p.width,
      height: p.height,
    })),
  };

  const jsonPath = path.join(atlasDir, 'oura_iv_world_atlas_data.json');
  fs.writeFileSync(jsonPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  const elapsed = ((Date.now() - t0) / 1000).toFixed(2);
  console.log(`V14.0 World Atlas built in ${elapsed}s:`);
  console.log(`  JSON: ${path.relative(repoRoot, jsonPath)}`);
  for (const p of plates) {
    const kb = (fs.statSync(p.absPath).size / 1024).toFixed(1);
    console.log(`  Plate ${p.id}: ${path.relative(repoRoot, p.absPath)} (${p.width}x${p.height}, ${kb} KB)`);
  }
}

main();
