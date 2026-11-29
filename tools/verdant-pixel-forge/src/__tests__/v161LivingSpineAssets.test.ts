import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { createHash } from 'crypto';
import { fileURLToPath } from 'url';
import { loadPngRgba } from '../v150_r05_basalt_steppe/r05PaletteAndBaker';
import { V161_SHOWCASE_WARPS } from '../v161_living_spine/v161WorldDef';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const game = path.join(root, 'game');
const assets = path.join(game, 'assets/world/great_living_forest');
const manifest = JSON.parse(fs.readFileSync(path.join(assets, 'data/v161_living_spine_manifest.json'), 'utf8'));

describe('V16.1 offline living spine assets', () => {
  it('provides the intended chunk footprint and valid 512px floors', () => {
    expect(manifest.activeChunks).toHaveLength(19);
    const keys = new Set<string>();
    for (const ch of manifest.activeChunks) {
      const key = `${ch.cx}_${ch.cy}`;
      expect(keys.has(key)).toBe(false);
      keys.add(key);
      const payload = JSON.parse(fs.readFileSync(path.join(assets, `chunks/chunk_${key}.json`), 'utf8'));
      expect(payload.worldOrigin).toEqual([ch.cx * 512, ch.cy * 512]);
      const image = loadPngRgba(path.join(assets, `chunks/chunk_${key}.png`));
      expect([image.w, image.h]).toEqual([512, 512]);
      expect(payload.props).toHaveLength(ch.propCount);
      expect(payload.tufts).toHaveLength(ch.tuftCount);
      for (const prop of payload.props) {
        const dir = prop.source === 'v80' ? 'assets/world/living_forest/sprites' : 'assets/world/great_living_forest/sprites';
        expect(fs.existsSync(path.join(game, dir, prop.sprite)), prop.sprite).toBe(true);
      }
    }
    for (let y = -3; y <= -1; y++) for (let x = -1; x <= 3; x++) expect(keys.has(`${x}_${y}`)).toBe(true);
    for (let x = 0; x <= 3; x++) expect(keys.has(`${x}_0`)).toBe(true);
  });

  it('keeps all 18 verified sprite files byte-identical to the recorded baseline', () => {
    const lines = fs.readFileSync(path.join(root, 'docs/v161_living_spine/audit/baseline_sprite_sha256.txt'), 'utf8').trim().split('\n');
    expect(lines).toHaveLength(18);
    for (const line of lines) {
      const match = /^([a-f0-9]{64})  (.+)$/.exec(line);
      expect(match).not.toBeNull();
      if (!match) throw new Error('Invalid baseline hash line');
      const actual = createHash('sha256').update(fs.readFileSync(path.join(root, match[2]))).digest('hex');
      expect(actual, match[2]).toBe(match[1]);
    }
  });

  it('preserves six unique regional discoveries and a crossing deck', () => {
    expect(manifest.codexEntries).toHaveLength(6);
    expect(new Set(manifest.codexEntries.map((entry: { id: string }) => entry.id)).size).toBe(6);
    expect(manifest.waterZones.some((zone: { kind: string }) => zone.kind === 'bridge_deck')).toBe(true);
    expect(manifest.waterZones.some((zone: { kind: string }) => zone.kind === 'shallow_ford')).toBe(true);
  });

  it('keeps proposed warps consistent and outside the proposed blocking rectangles', () => {
    expect(manifest.showcaseWarps).toEqual(V161_SHOWCASE_WARPS);
    for (const warp of manifest.showcaseWarps) {
      for (const rect of manifest.colliders) {
        const inside = warp.x >= rect.x && warp.x <= rect.x + rect.w &&
          warp.y >= rect.y && warp.y <= rect.y + rect.h;
        expect(inside, `${warp.id} intersects ${rect.id}`).toBe(false);
      }
    }
    // This checks center points against proposed rectangles, not character shape,
    // prop collisions, actual Godot physics, or walkability.
  });

  it('stores source reference art for portable rebuilding and offline review images', () => {
    const rawDir = path.join(root, 'tools/verdant-pixel-forge/src/v161_living_spine/raw');
    expect(fs.readdirSync(rawDir).filter(name => name.endsWith('_raw.png'))).toHaveLength(10);
    const captures = path.join(root, 'docs/v161_living_spine/captures');
    for (const pass of ['pass1', 'pass2', 'pass3']) {
      expect(fs.readdirSync(captures).filter(name => name.startsWith(`${pass}_`) && name.endsWith('.png'))).toHaveLength(5);
    }
    expect(fs.existsSync(path.join(captures, 'comparison_pass1_vs_pass3_offline.png'))).toBe(true);
  });
});
