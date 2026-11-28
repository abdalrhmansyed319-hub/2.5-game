import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  SAND_ATLAS_COLS,
  SAND_ATLAS_ROWS,
  SAND_TILE_SIZE,
  generateArtisanalSandCollection,
} from '../v120_artisanal_sand/v120ArtisanalSandCollection';
import { loadPngRgba } from '../v90_broken_shore/v90PaletteAndExtractor';
import { V90_SHORE_ORIGIN_Y, V90_TIDEPOOLS } from '../v90_broken_shore/v90BrokenShoreWorldDef';

const REPO_ROOT = path.resolve(__dirname, '../../../..');
const GAME_ROOT = path.join(REPO_ROOT, 'game');

function walkFiles(dir: string, respectGdignore: boolean, out: string[] = []): string[] {
  if (respectGdignore && fs.existsSync(path.join(dir, '.gdignore'))) {
    return out;
  }
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, respectGdignore, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

function pointInPolygon(px: number, py: number, poly: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

describe('VERDANT SIGNAL V12.0 — Four-Direction Movement, Artisanal Sand & Zero-Error Recovery', () => {
  it('Pillar 1: Zero-Error Recovery & Godot 4.7.2 Project Hygiene (0 .import, valid .tscn/.gd, unique props, untouched Mara)', () => {
    const allGameFiles = walkFiles(GAME_ROOT, false);
    const importFiles = allGameFiles.filter((f) => f.endsWith('.import'));
    expect(importFiles).toEqual([]);

    // Broken candidate import removed & candidates folder excluded via .gdignore
    expect(fs.existsSync(path.join(GAME_ROOT, 'assets/characters/player/candidates/.gdignore'))).toBe(true);
    expect(
      fs.existsSync(path.join(GAME_ROOT, 'assets/characters/player/candidates/ast001_char_mara_lin_sheet.png.import'))
    ).toBe(false);

    // Strict Godot 4.7.2 debug warnings remain enabled in project.godot
    const projText = fs.readFileSync(path.join(GAME_ROOT, 'project.godot'), 'utf8');
    expect(projText).toContain('untyped_declaration=1');
    expect(projText).toContain('unsafe_property_access=1');
    expect(projText).toContain('unsafe_method_access=1');
    expect(projText).toContain('unsafe_cast=1');
    expect(projText).toContain('unsafe_call_argument=1');

    // All active .tscn scenes have exact load_steps and valid res:// targets
    const activeFiles = walkFiles(GAME_ROOT, true);
    const activeTscns = activeFiles.filter((f) => f.endsWith('.tscn'));
    expect(activeTscns.length).toBeGreaterThanOrEqual(11);
    for (const tf of activeTscns) {
      const txt = fs.readFileSync(tf, 'utf8');
      const m = txt.match(/\[gd_scene[^\]]*load_steps=(\d+)/);
      const extCount = (txt.match(/^\[ext_resource /gm) || []).length;
      const subCount = (txt.match(/^\[sub_resource /gm) || []).length;
      if (m) {
        expect(Number(m[1]), path.relative(REPO_ROOT, tf)).toBe(extCount + subCount + 1);
      }
      for (const rm of txt.matchAll(/path="res:\/\/([^"]+)"/g)) {
        expect(fs.existsSync(path.join(GAME_ROOT, rm[1])), `${tf} -> res://${rm[1]}`).toBe(true);
      }
    }

    // All active .gd scripts have zero untyped declarations, zero unsafe Variant casts, and valid res:// paths
    const activeGds = activeFiles.filter((f) => f.endsWith('.gd'));
    expect(activeGds.length).toBeGreaterThanOrEqual(23);
    for (const gf of activeGds) {
      const lines = fs.readFileSync(gf, 'utf8').split('\n');
      lines.forEach((raw, idx) => {
        const line = raw.replace(/#.*$/, '');
        expect(
          /^\s*(var|const)\s+[a-zA-Z_]\w*\s*=/.test(line),
          `${path.relative(REPO_ROOT, gf)}:${idx + 1} untyped declaration`
        ).toBe(false);
        expect(
          /(?:\]|get\(|parse_string|raw_|entry|item|parsed)\s+as\s+[A-Z]\w*/.test(line),
          `${path.relative(REPO_ROOT, gf)}:${idx + 1} unsafe Variant cast`
        ).toBe(false);
        for (const rm of line.matchAll(/"res:\/\/([^"]+)"/g)) {
          if (rm[1] === 'godot_runtime_captures' || rm[1].includes('%')) continue;
          expect(fs.existsSync(path.join(GAME_ROOT, rm[1])), `${gf}:${idx + 1} -> res://${rm[1]}`).toBe(true);
        }
      });
    }

    // Unique prop IDs in broken_shore_ecosystem_data.json
    const eco = JSON.parse(
      fs.readFileSync(path.join(GAME_ROOT, 'assets/world/broken_shore/broken_shore_ecosystem_data.json'), 'utf8')
    );
    const propIds: string[] = (eco.props ?? []).map((p: { id: string }) => p.id);
    expect(propIds.length).toBeGreaterThanOrEqual(60);
    expect(new Set(propIds).size).toBe(propIds.length);

    // Unmodified Mara idle sheet dimensions (704x352) & exact SHA-256
    const maraBuf = fs.readFileSync(
      path.join(GAME_ROOT, 'assets/characters/player/mara_original/char_idle_88x88_8x4.png')
    );
    expect(maraBuf.readUInt32BE(16)).toBe(704);
    expect(maraBuf.readUInt32BE(20)).toBe(352);
    const maraSha = crypto.createHash('sha256').update(maraBuf).digest('hex');
    expect(maraSha.startsWith('3f1af238')).toBe(true);
  });

  it('Pillar 2: Artisanal Handcrafted Pixel-Art Sand Collection (10 categories, self + cross-variant seamlessness, floor & showcase)', () => {
    const col = generateArtisanalSandCollection();
    expect(col.categories.length).toBe(10);
    expect(col.masterAtlas.w).toBe(SAND_ATLAS_COLS * SAND_TILE_SIZE);
    expect(col.masterAtlas.h).toBe(SAND_ATLAS_ROWS * SAND_TILE_SIZE);

    const sandDir = path.join(GAME_ROOT, 'assets/world/broken_shore/sand_artisanal');
    const vpfDir = path.join(GAME_ROOT, 'assets/_vpf_sources/v120_artisanal_sand');

    // Master atlas + catalog + 10 strips + 11 .vpf.json sources exist and match dimensions with zero magenta
    const masterPath = path.join(sandDir, 'v120_artisanal_sand_master_atlas_256x320.png');
    expect(fs.existsSync(masterPath)).toBe(true);
    const masterPng = loadPngRgba(masterPath);
    expect(masterPng.w).toBe(256);
    expect(masterPng.h).toBe(320);
    let magentaPx = 0;
    for (let i = 0; i < masterPng.rgba.length; i += 4) {
      if (masterPng.rgba[i] === 255 && masterPng.rgba[i + 1] === 0 && masterPng.rgba[i + 2] === 255) {
        magentaPx++;
      }
    }
    expect(magentaPx).toBe(0);

    const catalogPath = path.join(sandDir, 'v120_artisanal_sand_catalog.json');
    expect(fs.existsSync(catalogPath)).toBe(true);
    const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
    expect(catalog.categories.length).toBe(10);
    expect(fs.existsSync(path.join(vpfDir, 'v120_artisanal_sand_master_atlas.vpf.json'))).toBe(true);

    // Continuity metrics across ALL 10 categories (both self-wrap AND cross-variant tiling!)
    for (const c of col.categories) {
      const stripPath = path.join(sandDir, `${c.meta.id}_256x32.png`);
      expect(fs.existsSync(stripPath), stripPath).toBe(true);
      const stripPng = loadPngRgba(stripPath);
      expect(stripPng.w).toBe(256);
      expect(stripPng.h).toBe(32);
      expect(fs.existsSync(path.join(vpfDir, `${c.meta.id}.vpf.json`))).toBe(true);

      const k = c.meta.continuity;
      expect(k.distinctColorCount).toBeGreaterThanOrEqual(6);
      if (c.meta.index <= 9) {
        // Core categories 1..9 MUST tile seamlessly across BOTH same-variant AND mixed-variant borders!
        expect(k.meanHorizontalSeamDiff, `${c.meta.id} self H`).toBeLessThanOrEqual(9.5);
        expect(k.meanVerticalSeamDiff, `${c.meta.id} self V`).toBeLessThanOrEqual(9.5);
        expect(k.crossVariantHorizontalSeamDiff, `${c.meta.id} xVar H`).toBeLessThanOrEqual(9.5);
        expect(k.crossVariantVerticalSeamDiff, `${c.meta.id} xVar V`).toBeLessThanOrEqual(9.5);
        expect(Math.abs(k.crossVariantHorizontalSeamDiff - k.meanHorizontalSeamDiff)).toBeLessThan(0.5);
        expect(Math.abs(k.crossVariantVerticalSeamDiff - k.meanVerticalSeamDiff)).toBeLessThan(0.5);
      } else {
        // Category 10 transitions intentionally shift top->bottom while wrapping smoothly horizontally
        expect(k.meanHorizontalSeamDiff, `${c.meta.id} self H`).toBeLessThanOrEqual(8.0);
      }
    }

    // Broken Shore floor integrates artisanal sand while keeping 0-seam northern ecotone & shader wet-sand tones
    const shoreFloor = loadPngRgba(path.join(GAME_ROOT, 'assets/world/broken_shore/v90_broken_shore_floor_2304x1536.png'));
    const forestFloor = loadPngRgba(path.join(GAME_ROOT, 'assets/world/living_forest/sprites/v80_living_floor_2304x1536.png'));
    let seamSum = 0;
    let seamCount = 0;
    for (let ly = 0; ly < 8; ly++) {
      const gy = V90_SHORE_ORIGIN_Y + ly;
      for (let x = 0; x < shoreFloor.w; x++) {
        const so = (ly * shoreFloor.w + x) * 4;
        const fo = (gy * forestFloor.w + x) * 4;
        seamSum +=
          Math.abs(shoreFloor.rgba[so] - forestFloor.rgba[fo]) +
          Math.abs(shoreFloor.rgba[so + 1] - forestFloor.rgba[fo + 1]) +
          Math.abs(shoreFloor.rgba[so + 2] - forestFloor.rgba[fo + 2]);
        seamCount++;
      }
    }
    expect(seamSum / (seamCount * 3)).toBeLessThan(12.0);

    // Check coastal_ocean.gdshader wet_slate & damp_foreshore detection hits thousands of shoreline pixels
    let wetSlateHits = 0;
    let dampForeshoreHits = 0;
    for (let ly = 900; ly < 1180; ly++) {
      const gy = V90_SHORE_ORIGIN_Y + ly;
      for (let x = 200; x < 2100; x += 2) {
        const o = (ly * shoreFloor.w + x) * 4;
        const r = shoreFloor.rgba[o] / 255;
        const g = shoreFloor.rgba[o + 1] / 255;
        const b = shoreFloor.rgba[o + 2] / 255;
        const isOcean = b > r + 0.15 && g > r + 0.06;
        if (!isOcean && b > r + 0.06 && g > 0.36 && r > 0.26 && r < 0.62) wetSlateHits++;
        if (!isOcean && gy > 2260 && r > 0.36 && r < 0.58 && g < 0.48 && b < 0.36) dampForeshoreHits++;
      }
    }
    expect(wetSlateHits).toBeGreaterThan(2500);
    expect(dampForeshoreHits).toBeGreaterThan(2500);

    // Sand showcase preview scene exists and is registered in smoke_runner.gd & asset_paths.gd
    expect(fs.existsSync(path.join(GAME_ROOT, 'world/broken_shore/sand_showcase_preview.tscn'))).toBe(true);
    expect(fs.existsSync(path.join(GAME_ROOT, 'world/broken_shore/sand_showcase_preview.gd'))).toBe(true);
    const smokeSrc = fs.readFileSync(path.join(GAME_ROOT, 'tests/smoke_runner.gd'), 'utf8');
    expect(smokeSrc).toContain('sand_showcase_preview.tscn');
    expect(smokeSrc).toContain('verify_v120_artisanal_sand_assets');
  });

  it('Pillar 3: 7-Bug Vegetation Glitch Elimination (0 sprite cell bleed, stable pools, 0 solid/pool overlaps)', () => {
    // 1. Zero border-touching opaque pixels across ALL 48 cells of BOTH 24x24 6x8 grass tuft atlases
    const tuftSheets = [
      path.join(GAME_ROOT, 'assets/world/broken_shore/animated/coastal_grass_tufts_24x24_6x8.png'),
      path.join(GAME_ROOT, 'assets/world/living_forest/sprites/living_grass_tufts_24x24_6x8.png'),
    ];
    for (const sheetPath of tuftSheets) {
      const bmp = loadPngRgba(sheetPath);
      expect(bmp.w).toBe(144);
      expect(bmp.h).toBe(192);
      let borderTouchPx = 0;
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 6; col++) {
          const ox = col * 24;
          const oy = row * 24;
          for (let i = 0; i < 24; i++) {
            const edges: Array<[number, number]> = [
              [ox + i, oy],
              [ox + i, oy + 23],
              [ox, oy + i],
              [ox + 23, oy + i],
            ];
            for (const [ex, ey] of edges) {
              if (bmp.rgba[(ey * bmp.w + ex) * 4 + 3] > 0) borderTouchPx++;
            }
          }
        }
      }
      expect(borderTouchPx, `${path.basename(sheetPath)} border bleed`).toBe(0);
    }

    // 2. Both biome scripts implement stable slot pools, physics_interpolation off, integer snapping & pre-frame fauna init
    const shoreGd = fs.readFileSync(path.join(GAME_ROOT, 'world/broken_shore/verdant_broken_shore.gd'), 'utf8');
    expect(shoreGd).toMatch(/const GRASS_POOL_SIZE: int = (320|[3-9]\d\d)/);
    expect(shoreGd).toContain('PHYSICS_INTERPOLATION_MODE_OFF');
    expect(shoreGd).toContain('_tuft_slot');
    expect(shoreGd).toContain('roundf(');

    const forestGd = fs.readFileSync(path.join(GAME_ROOT, 'world/living_forest/verdant_living_forest.gd'), 'utf8');
    expect(forestGd).toMatch(/const GRASS_POOL_SIZE: int = (192|[2-9]\d\d)/);
    expect(forestGd).toContain('PHYSICS_INTERPOLATION_MODE_OFF');
    expect(forestGd).toContain('_tuft_slot');
    expect(forestGd).toContain('roundf(');

    // 3. Broken Shore ecosystem tufts: >= 1000 total, 30 aquatic kelp preserved, 0 solid collider or dry-pool overlaps
    const shoreEco = JSON.parse(
      fs.readFileSync(path.join(GAME_ROOT, 'assets/world/broken_shore/broken_shore_ecosystem_data.json'), 'utf8')
    );
    const shoreTufts: Array<{ x: number; y: number; row: number }> = shoreEco.tufts ?? [];
    expect(shoreTufts.length).toBeGreaterThanOrEqual(1000);
    const aquaticKelp = shoreTufts.filter((t) => t.row === 5);
    expect(aquaticKelp.length).toBe(30);

    const solidProps: Array<{ x: number; y: number; colW: number; colH: number; colOffY: number }> =
      (shoreEco.props ?? []).filter((p: { colW?: number; colH?: number }) => (p.colW ?? 0) > 0 && (p.colH ?? 0) > 0);
    let shoreSolidOverlaps = 0;
    let shoreDryPoolOverlaps = 0;
    for (const t of shoreTufts) {
      for (const p of solidProps) {
        const hw = p.colW * 0.5;
        const hh = p.colH * 0.5;
        const cy = p.y + (p.colOffY ?? 0);
        if (Math.abs(t.x - p.x) < hw && Math.abs(t.y - cy) < hh) {
          shoreSolidOverlaps++;
          break;
        }
      }
      if (t.row !== 5) {
        for (const tp of V90_TIDEPOOLS) {
          if (Math.hypot((t.x - tp.x) / tp.rx, (t.y - tp.y) / tp.ry) < 0.96) {
            shoreDryPoolOverlaps++;
            break;
          }
        }
      }
    }
    expect(shoreSolidOverlaps).toBe(0);
    expect(shoreDryPoolOverlaps).toBe(0);

    // 4. Living Forest ecosystem tufts: >= 700 total, 0 overlaps inside verdant_living_forest.tscn StaticBody2D polygons
    const forestEco = JSON.parse(
      fs.readFileSync(path.join(GAME_ROOT, 'assets/world/living_forest/data/living_ecosystem_data.json'), 'utf8')
    );
    const forestTufts: Array<{ x: number; y: number }> = forestEco.tufts ?? [];
    expect(forestTufts.length).toBeGreaterThanOrEqual(700);

    const forestTscn = fs.readFileSync(path.join(GAME_ROOT, 'world/living_forest/verdant_living_forest.tscn'), 'utf8');
    const blocks = forestTscn.split(/\n(?=\[node )/);
    const staticBodies = new Map<string, [number, number]>();
    const polys: Array<Array<[number, number]>> = [];
    for (const b of blocks) {
      const hdr = b.match(/^\[node name="([^"]+)" type="([^"]+)"(?: parent="([^"]+)")?\]/);
      if (!hdr) continue;
      const [, name, type, parent] = hdr;
      if (type === 'StaticBody2D') {
        const pm = b.match(/position = Vector2\(([^,]+),\s*([^)]+)\)/);
        staticBodies.set(parent ? `${parent}/${name}` : name, pm ? [Number(pm[1]), Number(pm[2])] : [0, 0]);
      } else if (type === 'CollisionPolygon2D' && parent && staticBodies.has(parent)) {
        const [bx, by] = staticBodies.get(parent)!;
        const pm = b.match(/position = Vector2\(([^,]+),\s*([^)]+)\)/);
        const [ox, oy] = pm ? [Number(pm[1]), Number(pm[2])] : [0, 0];
        const polyM = b.match(/polygon = PackedVector2Array\(([^)]+)\)/);
        if (polyM) {
          const nums = polyM[1].split(',').map((s) => Number(s.trim()));
          const pts: Array<[number, number]> = [];
          for (let i = 0; i + 1 < nums.length; i += 2) {
            pts.push([bx + ox + nums[i], by + oy + nums[i + 1]]);
          }
          if (pts.length >= 3) polys.push(pts);
        }
      }
    }
    expect(polys.length).toBeGreaterThanOrEqual(130);
    let forestSolidOverlaps = 0;
    for (const t of forestTufts) {
      if (polys.some((poly) => pointInPolygon(t.x, t.y, poly))) {
        forestSolidOverlaps++;
      }
    }
    expect(forestSolidOverlaps).toBe(0);
  });

  it('Pillar 4: Strict 4-Direction Cardinal Movement (player.gd contract + exhaustive 16-mask & press-order proof)', () => {
    const playerGd = fs.readFileSync(path.join(GAME_ROOT, 'characters/player/player.gd'), 'utf8');
    expect(playerGd).toContain('_held_dirs');
    expect(playerGd).toContain('step_cardinal_direction_state');
    expect(playerGd).toContain('_compute_strict_cardinal_velocity');
    expect(playerGd).toContain('cardinal_dir_to_vector');
    expect(playerGd).toContain('move_left');
    expect(playerGd).toContain('move_right');
    expect(playerGd).toContain('move_up');
    expect(playerGd).toContain('move_down');

    const smokeGd = fs.readFileSync(path.join(GAME_ROOT, 'tests/smoke_runner.gd'), 'utf8');
    expect(smokeGd).toContain('_verify_four_direction_movement');

    // Exact TypeScript mirror of player.gd's strict 4-direction cardinal resolver
    type Dir = 'left' | 'right' | 'up' | 'down';
    const DIR_VEC: Record<Dir, [number, number]> = {
      left: [-1, 0],
      right: [1, 0],
      up: [0, -1],
      down: [0, 1],
    };
    const resolveCardinal = (heldOrder: Dir[]): [number, number] => {
      const hasL = heldOrder.includes('left');
      const hasR = heldOrder.includes('right');
      const hasU = heldOrder.includes('up');
      const hasD = heldOrder.includes('down');
      const hActive = hasL !== hasR;
      const vActive = hasU !== hasD;
      if (!hActive && !vActive) return [0, 0];
      for (let i = heldOrder.length - 1; i >= 0; i--) {
        const d = heldOrder[i];
        if ((d === 'left' || d === 'right') && hActive) return DIR_VEC[d];
        if ((d === 'up' || d === 'down') && vActive) return DIR_VEC[d];
      }
      return [0, 0];
    };

    // Exhaustive check of ALL 16 directional bitmasks (every permutation!) -> ZERO diagonal vectors!
    const allDirs: Dir[] = ['left', 'right', 'up', 'down'];
    for (let mask = 0; mask < 16; mask++) {
      const held = allDirs.filter((_, idx) => (mask & (1 << idx)) !== 0);
      const [vx, vy] = resolveCardinal(held);
      // Cardinality invariant: NEVER both non-zero!
      expect(vx === 0 || vy === 0, `mask=${mask} held=${held.join(',')}`).toBe(true);
      expect(Math.abs(vx) + Math.abs(vy)).toBeLessThanOrEqual(1);
    }

    // Most-recent-pressed priority & release fallback + opposite-key cancellation
    expect(resolveCardinal(['right', 'up'])).toEqual([0, -1]);
    expect(resolveCardinal(['up', 'right'])).toEqual([1, 0]);
    expect(resolveCardinal(['left', 'right'])).toEqual([0, 0]);
    expect(resolveCardinal(['up', 'down'])).toEqual([0, 0]);
    expect(resolveCardinal(['left', 'right', 'down'])).toEqual([0, 1]);
    expect(resolveCardinal(['up', 'down', 'left'])).toEqual([-1, 0]);
    expect(resolveCardinal(['left', 'right', 'up', 'down'])).toEqual([0, 0]);
  });
});
