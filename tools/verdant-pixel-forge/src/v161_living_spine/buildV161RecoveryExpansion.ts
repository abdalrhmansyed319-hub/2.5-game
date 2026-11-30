// Builds ONLY new V16.1.1 northern chunk files. Refuses to overwrite any existing output.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { savePngRgba } from '../v150_r05_basalt_steppe/r05PaletteAndBaker';
import { V161_ACTIVE_CHUNKS, V161_CHUNK_PX, buildRecoveryProps } from './v161RecoveryWorldDef';
import { buildRecoveryTerrain, chunkKey } from './v161RecoveryTerrainPainter';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const requestedOut = process.argv.find(arg => arg.startsWith('--output='))?.slice('--output='.length);
const out = requestedOut ? path.resolve(requestedOut) : path.join(root, 'game/assets/world/great_living_forest/chunks');
fs.mkdirSync(out, { recursive: true });
const props = buildRecoveryProps();
for (const chunk of V161_ACTIVE_CHUNKS) {
  const key = chunkKey(chunk);
  for (const suffix of ['png', 'json']) {
    const file = path.join(out, `chunk_${key}.${suffix}`);
    if (fs.existsSync(file)) throw new Error(`Refusing to overwrite existing asset: ${file}`);
  }
}
const terrain = buildRecoveryTerrain(props);
for (const chunk of V161_ACTIVE_CHUNKS) {
  const key = chunkKey(chunk);
  const file = `chunk_${key}.png`;
  const assigned = props.filter(p => Math.floor(p.x / V161_CHUNK_PX) === chunk.cx && Math.floor(p.y / V161_CHUNK_PX) === chunk.cy);
  savePngRgba(path.join(out, file), terrain.chunkPlates[key]);
  fs.writeFileSync(path.join(out, `chunk_${key}.json`), JSON.stringify({
    version: 'v16.1.1', cx: chunk.cx, cy: chunk.cy,
    worldOrigin: [chunk.cx * V161_CHUNK_PX, chunk.cy * V161_CHUNK_PX],
    chunkPx: V161_CHUNK_PX, subregion: chunk.subregion, featheredGateway: false,
    floorTexture: `res://assets/world/great_living_forest/chunks/${file}`,
    props: assigned, tufts: terrain.chunkTufts[key],
  }, null, 2));
  console.log(key, 'props', assigned.length, 'tufts', terrain.chunkTufts[key].length);
}
