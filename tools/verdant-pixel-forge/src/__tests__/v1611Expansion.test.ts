import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPngRgba } from '../v150_r05_basalt_steppe/r05PaletteAndBaker';
import { buildRecoveryProps, V161_ACTIVE_CHUNKS } from '../v161_living_spine/v161RecoveryWorldDef';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const dir = path.join(root, 'game/assets/world/great_living_forest');

describe('V16.1.1 northern expansion data (not graphical gameplay)', () => {
  it('owns ten complete new chunk plates and the authored props exactly once', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'data/v1611_northern_expansion.json'), 'utf8'));
    expect(manifest.chunkCoordinates).toHaveLength(10);
    const ids: string[] = [];
    for (const ch of V161_ACTIVE_CHUNKS) {
      const key = `${ch.cx}_${ch.cy}`;
      const chunk = JSON.parse(fs.readFileSync(path.join(dir, `chunks/chunk_${key}.json`), 'utf8'));
      expect(chunk.worldOrigin).toEqual([ch.cx * 512, ch.cy * 512]);
      const image = loadPngRgba(path.join(dir, `chunks/chunk_${key}.png`));
      expect([image.w, image.h]).toEqual([512,512]);
      expect(chunk.tufts.length).toBeGreaterThan(0);
      for (const p of chunk.props) ids.push(p.id);
    }
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.sort()).toEqual(buildRecoveryProps().map(p => p.id).sort());
  });
  it('keeps all existing paired titan crowns in their trunk owner chunks', () => {
    const files = fs.readdirSync(path.join(dir,'chunks')).filter(f => f.endsWith('.json'));
    const owners = new Map<string,string>();
    for (const file of files) {
      const chunk = JSON.parse(fs.readFileSync(path.join(dir,'chunks',file), 'utf8'));
      for (const p of chunk.props) owners.set(p.id,file);
    }
    for (const [id, owner] of owners) if (id.endsWith('_crown') && owners.has(id.slice(0,-6))) {
      expect(owner, id).toBe(owners.get(id.slice(0,-6)));
    }
  });
});
