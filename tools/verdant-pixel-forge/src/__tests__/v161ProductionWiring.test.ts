import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8');

describe('V16.1 production wiring static checks (not gameplay)', () => {
  it('uses the production chunk ring and preserves the existing player scene', () => {
    const streamer = read('game/world/world_chunk_streamer.gd');
    const world = read('game/world/rimlands_prototype.gd');
    const scene = read('game/world/rimlands_prototype.tscn');
    expect(world).toContain('_world_streamer.configure_great_forest(ysort_target, self)');
    expect(streamer).toContain('_load_glf_chunk(chunk_coord, prop_bucket)');
    expect(scene).toContain('res://characters/player/player.tscn');
    expect(world).not.toContain('GreatForestChunkStreamer.new()');
    expect(world).not.toContain('register_regional_entries');
  });
  it('retains an authored scenery halo and avoids tile erasure for authored chunks', () => {
    const streamer = read('game/world/world_chunk_streamer.gd');
    expect(streamer).toContain('const GLF_HALO_RADIUS: int = 2');
    expect(streamer).toContain('if not desired.has(existing) and not halo.has(existing)');
    expect(streamer).toContain('if ground_bucket == null:');
    expect(streamer).toContain('full_tree_broad_base.png');
    expect(streamer).toContain('crown_wide_b_flip.png');
    expect(streamer).toContain('[V161 PROFILE] load');
  });
  it('validates GLF inputs before publishing a chunk and retains the previous ring on core failure', () => {
    const streamer = read('game/world/world_chunk_streamer.gd');
    expect(streamer).toContain('if is_glf and not _validate_glf_chunk(chunk_coord):');
    expect(streamer).toContain('if not _load_glf_chunk(chunk_coord, prop_bucket):');
    expect(streamer).toContain('if not core_ready:\n\t\treturn');
    expect(streamer).toContain('_stream_retry_seconds = 2.0');
    expect(streamer).toContain('get_parent().remove_child(bucket)');
    expect(streamer).toContain('func get_streamed_node_count() -> int:');
  });
  it('provides explicit production capture and gateway controls', () => {
    const world = read('game/world/rimlands_prototype.gd');
    expect(world).toContain('--capture-v161-proofs');
    expect(world).toContain('KEY_F8:');
    expect(world).toContain('_open_northern_gateway()');
    expect(world).toContain('_build_great_forest_boundaries()');
  });
});
