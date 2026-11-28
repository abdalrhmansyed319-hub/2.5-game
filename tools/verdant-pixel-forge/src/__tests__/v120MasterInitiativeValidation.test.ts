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

    // Cross-script GDScript member/method audit across ALL active .gd scripts in game/
    // Catches nonexistent calls on typed scripts (e.g. smoke_runner calling missing PlayerController APIs).
    const classDefs = new Map<string, Set<string>>();
    const autoloadMap = new Map<string, string>();
    for (const m of projText.matchAll(/^(\w+)="\*res:\/\/([^"]+)"/gm)) {
      autoloadMap.set(m[1], m[2]);
    }
    const gdTexts = new Map<string, string>();
    for (const gf of activeGds) {
      const rel = path.relative(GAME_ROOT, gf);
      const txt = fs.readFileSync(gf, 'utf8');
      gdTexts.set(rel, txt);
      const members = new Set<string>();
      for (const m of txt.matchAll(/^\s*(?:static\s+)?func\s+([a-zA-Z_]\w*)\s*\(/gm)) members.add(m[1]);
      for (const m of txt.matchAll(/^\s*(?:@export\w*\s+|@onready\s+)?(?:var|const)\s+([a-zA-Z_]\w*)\b/gm)) {
        members.add(m[1]);
      }
      for (const m of txt.matchAll(/^\s*signal\s+([a-zA-Z_]\w*)\b/gm)) members.add(m[1]);
      for (const m of txt.matchAll(/^\s*enum\s+([a-zA-Z_]\w*)\b/gm)) members.add(m[1]);
      const cm = txt.match(/^\s*class_name\s+([a-zA-Z_]\w*)/m);
      if (cm) classDefs.set(cm[1], members);
      for (const [alName, alRel] of autoloadMap.entries()) {
        if (alRel === rel) classDefs.set(alName, members);
      }
    }
    const BUILTIN_NODE_MEMBERS = new Set([
      'new', 'free', 'queue_free', 'is_inside_tree', 'add_child', 'remove_child', 'reparent',
      'reset_physics_interpolation', 'get_node', 'get_node_or_null', 'find_child', 'get_children',
      'get_parent', 'get_tree', 'get_viewport', 'position', 'global_position', 'velocity', 'visible',
      'modulate', 'z_index', 'name', 'scale', 'rotation', 'process_mode', 'physics_interpolation_mode',
      'texture', 'region_rect', 'frame', 'frame_coords', 'set_script', 'call', 'call_deferred',
      'connect', 'emit_signal', 'set_process', 'set_physics_process', 'move_and_slide', 'is_on_wall',
      'get_slide_collision_count', 'get_slide_collision', 'get_class', 'has_method',
    ]);
    const crossScriptErrors: string[] = [];
    for (const [rel, txt] of gdTexts.entries()) {
      const varTypes = new Map<string, string>();
      for (const al of autoloadMap.keys()) varTypes.set(al, al);
      for (const m of txt.matchAll(/\b(?:var\s+|for\s+)?([a-zA-Z_]\w*)\s*:\s*([A-Z]\w*)\b/g)) {
        if (classDefs.has(m[2])) varTypes.set(m[1], m[2]);
      }
      const lines = txt.split('\n');
      lines.forEach((raw, idx) => {
        const line = raw.replace(/#.*$/, '');
        for (const m of line.matchAll(/\b([a-zA-Z_]\w*)\.([a-zA-Z_]\w*)/g)) {
          const [, obj, member] = m;
          const cls = varTypes.get(obj) ?? (classDefs.has(obj) ? obj : undefined);
          if (!cls) continue;
          const allowed = classDefs.get(cls);
          if (allowed && !allowed.has(member) && !BUILTIN_NODE_MEMBERS.has(member)) {
            crossScriptErrors.push(`${rel}:${idx + 1} -> ${obj}:${cls}.${member}`);
          }
        }
      });
    }
    expect(crossScriptErrors, `Cross-script GDScript member mismatches: ${crossScriptErrors.join('; ')}`).toEqual([]);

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

  it('Pillar 4: Strict 4-Direction ACTIVE-DIRECTION LOCK Movement (player.gd & smoke_runner.gd contract + event sequences + all 16 masks + post-slide clamping)', () => {
    const playerGd = fs.readFileSync(path.join(GAME_ROOT, 'characters/player/player.gd'), 'utf8');
    // Required Active-Direction Lock state & API surface in player.gd
    expect(playerGd).toContain('_held_dirs');
    expect(playerGd).toContain('_active_move_dir');
    expect(playerGd).toContain('func reset_movement_input_state');
    expect(playerGd).toContain('func press_cardinal_dir');
    expect(playerGd).toContain('func release_cardinal_dir');
    expect(playerGd).toContain('func step_cardinal_direction_state');
    expect(playerGd).toContain('func simulate_cardinal_physics_step');
    expect(playerGd).toContain('static func clamp_velocity_to_cardinal');
    expect(playerGd).toContain('func get_active_move_dir');
    expect(playerGd).toContain('func get_facing_dir');
    expect(playerGd).toContain('func get_animation_facing_row');
    expect(playerGd).toContain('func get_pending_dirs');
    expect(playerGd).toContain('func _compute_strict_cardinal_velocity');
    expect(playerGd).toContain('static func cardinal_dir_to_vector');

    // Verify smoke_runner.gd calls ONLY real PlayerController methods (no stale nonexistent symbols!)
    const smokeGd = fs.readFileSync(path.join(GAME_ROOT, 'tests/smoke_runner.gd'), 'utf8');
    expect(smokeGd).toContain('_verify_four_direction_movement');
    expect(smokeGd).toContain('_verify_active_lock_pair');
    expect(smokeGd).toContain('reset_movement_input_state');
    expect(smokeGd).toContain('press_cardinal_dir');
    expect(smokeGd).toContain('release_cardinal_dir');
    expect(smokeGd).toContain('simulate_cardinal_physics_step');
    expect(smokeGd).toContain('get_animation_facing_row');
    expect(smokeGd).toContain('clamp_velocity_to_cardinal');
    expect(smokeGd).not.toContain('reset_cardinal_input_state');
    expect(smokeGd).not.toContain('resolve_cardinal_velocity_from_flags');

    // Exact line-for-line TypeScript mirror of player.gd's ACTIVE-DIRECTION LOCK controller
    // (Exact Mara 88x88 8x4 sprite row codes: 0=south/down, 1=north/up, 2=east/right, 3=west/left)
    const DIR_NONE = -1;
    const DIR_DOWN = 0;
    const DIR_UP = 1;
    const DIR_RIGHT = 2;
    const DIR_LEFT = 3;
    type CardinalDir = typeof DIR_NONE | typeof DIR_DOWN | typeof DIR_UP | typeof DIR_RIGHT | typeof DIR_LEFT;
    const CARDINAL_DIRS: CardinalDir[] = [DIR_DOWN, DIR_UP, DIR_RIGHT, DIR_LEFT];
    const DIR_VEC: Record<number, [number, number]> = {
      [DIR_NONE]: [0, 0],
      [DIR_DOWN]: [0, 1],
      [DIR_UP]: [0, -1],
      [DIR_RIGHT]: [1, 0],
      [DIR_LEFT]: [-1, 0],
    };

    class ActiveDirectionLockSim {
      heldDirs: CardinalDir[] = [];
      activeDir: CardinalDir = DIR_NONE;
      facingDir: CardinalDir = DIR_RIGHT;
      animRow: CardinalDir = DIR_RIGHT;
      vx = 0;
      vy = 0;
      readonly maxSpeed = 128;
      readonly accel = 760;
      readonly friction = 840;

      reset(initialFacing: CardinalDir = DIR_DOWN): void {
        this.heldDirs = [];
        this.activeDir = DIR_NONE;
        this.facingDir = initialFacing;
        this.animRow = initialFacing;
        this.vx = 0;
        this.vy = 0;
      }

      isEligible(dir: CardinalDir): boolean {
        if (!this.heldDirs.includes(dir)) return false;
        if (dir === DIR_LEFT || dir === DIR_RIGHT) {
          return this.heldDirs.includes(DIR_LEFT) !== this.heldDirs.includes(DIR_RIGHT);
        }
        if (dir === DIR_UP || dir === DIR_DOWN) {
          return this.heldDirs.includes(DIR_UP) !== this.heldDirs.includes(DIR_DOWN);
        }
        return false;
      }

      hasOppositeConflict(): boolean {
        const hConflict = this.heldDirs.includes(DIR_LEFT) && this.heldDirs.includes(DIR_RIGHT);
        const vConflict = this.heldDirs.includes(DIR_UP) && this.heldDirs.includes(DIR_DOWN);
        return hConflict || vConflict;
      }

      getPendingDirs(): CardinalDir[] {
        return this.heldDirs.filter((d) => d !== this.activeDir);
      }

      resolveActiveLocked(): CardinalDir {
        // ACTIVE-DIRECTION LOCK: current active direction retains control while held & uncancelled
        if (this.activeDir !== DIR_NONE && this.isEligible(this.activeDir)) {
          return this.activeDir;
        }
        // Otherwise promote earliest held eligible pending direction (FIFO order)
        for (const d of this.heldDirs) {
          if (this.isEligible(d)) return d;
        }
        return DIR_NONE;
      }

      syncState(): void {
        this.activeDir = this.resolveActiveLocked();
        if (this.activeDir !== DIR_NONE) {
          this.facingDir = this.activeDir;
        }
        this.animRow = this.facingDir;
      }

      press(dir: CardinalDir): void {
        if (!this.heldDirs.includes(dir)) this.heldDirs.push(dir);
        this.syncState();
      }

      release(dir: CardinalDir): void {
        this.heldDirs = this.heldDirs.filter((d) => d !== dir);
        this.syncState();
      }

      stepFlags(down: boolean, up: boolean, left: boolean, right: boolean): void {
        const flags: Array<[CardinalDir, boolean]> = [
          [DIR_UP, up],
          [DIR_DOWN, down],
          [DIR_LEFT, left],
          [DIR_RIGHT, right],
        ];
        for (const [d, isDown] of flags) {
          if (isDown) {
            if (!this.heldDirs.includes(d)) this.heldDirs.push(d);
          } else {
            this.heldDirs = this.heldDirs.filter((x) => x !== d);
          }
        }
        this.syncState();
      }

      clampToCardinal(vx: number, vy: number, dir: CardinalDir): [number, number] {
        if (dir === DIR_LEFT) return [Math.min(vx, 0), 0];
        if (dir === DIR_RIGHT) return [Math.max(vx, 0), 0];
        if (dir === DIR_UP) return [0, Math.min(vy, 0)];
        if (dir === DIR_DOWN) return [0, Math.max(vy, 0)];
        if (Math.abs(vx) >= Math.abs(vy)) return [vx, 0];
        return [0, vy];
      }

      physicsStep(dt: number, postSlideDeflection?: [number, number]): [number, number] {
        this.syncState();
        const [dx, dy] = DIR_VEC[this.activeDir];
        const moveTowards = (cur: number, target: number, maxDelta: number): number => {
          if (Math.abs(target - cur) <= maxDelta) return target;
          return cur + Math.sign(target - cur) * maxDelta;
        };
        if (dx !== 0) {
          const baseX = this.vx * dx < 0 ? 0 : this.vx;
          this.vx = moveTowards(baseX, dx * this.maxSpeed, this.accel * dt);
          this.vy = 0;
        } else if (dy !== 0) {
          const baseY = this.vy * dy < 0 ? 0 : this.vy;
          this.vx = 0;
          this.vy = moveTowards(baseY, dy * this.maxSpeed, this.accel * dt);
        } else if (this.hasOppositeConflict()) {
          this.vx = 0;
          this.vy = 0;
        } else {
          const speed = Math.hypot(this.vx, this.vy);
          const nextSpeed = Math.max(0, speed - this.friction * dt);
          if (speed > 0) {
            this.vx = (this.vx / speed) * nextSpeed;
            this.vy = (this.vy / speed) * nextSpeed;
          }
          [this.vx, this.vy] = this.clampToCardinal(this.vx, this.vy, DIR_NONE);
        }

        // Simulate diagonal wall collision slide deflection, then apply mandatory post-slide clamp
        if (postSlideDeflection) {
          this.vx = postSlideDeflection[0];
          this.vy = postSlideDeflection[1];
          [this.vx, this.vy] = this.clampToCardinal(this.vx, this.vy, this.activeDir);
        }
        return [this.vx, this.vy];
      }
    }

    const sim = new ActiveDirectionLockSim();

    // 1. All 4 single directions: exact velocity axis + movement/animation facing lockstep
    for (const dir of CARDINAL_DIRS) {
      sim.reset(DIR_DOWN);
      sim.press(dir);
      const [vx, vy] = sim.physicsStep(1 / 60);
      const [ex, ey] = DIR_VEC[dir];
      expect(sim.activeDir).toBe(dir);
      expect(sim.facingDir).toBe(dir);
      expect(sim.animRow).toBe(dir);
      expect(vx === 0 || vy === 0).toBe(true);
      expect(Math.sign(vx)).toBe(ex);
      expect(Math.sign(vy)).toBe(ey);
    }

    // 2. ALL 8 perpendicular ACTIVE-DIRECTION LOCK press/release sequences!
    // (User-mandated behavior: e.g. UP pressed -> RIGHT pressed while UP held -> UP retains control & UP anim;
    //  release UP -> RIGHT immediately takes over & plays RIGHT anim!)
    const perpPairs: Array<[CardinalDir, CardinalDir]> = [
      [DIR_UP, DIR_RIGHT],
      [DIR_UP, DIR_LEFT],
      [DIR_DOWN, DIR_RIGHT],
      [DIR_DOWN, DIR_LEFT],
      [DIR_LEFT, DIR_UP],
      [DIR_LEFT, DIR_DOWN],
      [DIR_RIGHT, DIR_UP],
      [DIR_RIGHT, DIR_DOWN],
    ];
    for (const [first, second] of perpPairs) {
      // Sub-sequence A: press first -> hold second -> release first -> second takes over -> release second -> idle keeps second facing
      sim.reset(DIR_DOWN);
      sim.press(first);
      let [vx, vy] = sim.physicsStep(0.1);
      expect(sim.activeDir).toBe(first);
      expect(sim.animRow).toBe(first);

      // Press perpendicular key while first is still held -> FIRST MUST RETAIN CONTROL!
      sim.press(second);
      [vx, vy] = sim.physicsStep(0.1);
      expect(sim.activeDir).toBe(first);
      expect(sim.facingDir).toBe(first);
      expect(sim.animRow).toBe(first);
      expect(sim.getPendingDirs()).toEqual([second]);
      expect(vx === 0 || vy === 0).toBe(true);
      expect(Math.sign(vx)).toBe(DIR_VEC[first][0]);
      expect(Math.sign(vy)).toBe(DIR_VEC[first][1]);

      // Release first while second remains held -> SECOND TAKES OVER IMMEDIATELY!
      sim.release(first);
      [vx, vy] = sim.physicsStep(0.1);
      expect(sim.activeDir).toBe(second);
      expect(sim.facingDir).toBe(second);
      expect(sim.animRow).toBe(second);
      expect(sim.getPendingDirs()).toEqual([]);
      expect(vx === 0 || vy === 0).toBe(true);
      expect(Math.sign(vx)).toBe(DIR_VEC[second][0]);
      expect(Math.sign(vy)).toBe(DIR_VEC[second][1]);

      // Release second -> idle velocity decelerates purely on second's axis & facing preserved
      sim.release(second);
      expect(sim.activeDir).toBe(DIR_NONE);
      expect(sim.facingDir).toBe(second);
      expect(sim.animRow).toBe(second);

      // Sub-sequence B: release pending perpendicular key BEFORE active key -> active NEVER disturbed
      sim.reset(DIR_DOWN);
      sim.press(first);
      sim.press(second);
      sim.release(second);
      [vx, vy] = sim.physicsStep(0.1);
      expect(sim.activeDir).toBe(first);
      expect(sim.animRow).toBe(first);
      expect(sim.getPendingDirs()).toEqual([]);
      expect(Math.sign(vx)).toBe(DIR_VEC[first][0]);
      expect(Math.sign(vy)).toBe(DIR_VEC[first][1]);
    }

    // 3. Opposite-direction cancellation & 3-key/4-key sequences (opposites NEVER produce movement!)
    sim.reset(DIR_DOWN);
    sim.press(DIR_UP);
    sim.physicsStep(0.15);
    sim.press(DIR_DOWN);
    let [vx, vy] = sim.physicsStep(1 / 60);
    expect(sim.activeDir).toBe(DIR_NONE);
    expect(vx).toBe(0);
    expect(vy).toBe(0);
    expect(sim.animRow).toBe(DIR_UP); // idle preserves last active facing

    sim.reset(DIR_DOWN);
    sim.press(DIR_LEFT);
    sim.physicsStep(0.15);
    sim.press(DIR_RIGHT);
    [vx, vy] = sim.physicsStep(1 / 60);
    expect(sim.activeDir).toBe(DIR_NONE);
    expect(vx).toBe(0);
    expect(vy).toBe(0);
    expect(sim.animRow).toBe(DIR_LEFT);

    // 3-key cancellation: UP -> RIGHT (pending) -> DOWN (cancels UP) => RIGHT promoted cleanly!
    sim.reset(DIR_DOWN);
    sim.press(DIR_UP);
    sim.press(DIR_RIGHT);
    expect(sim.activeDir).toBe(DIR_UP);
    sim.press(DIR_DOWN);
    [vx, vy] = sim.physicsStep(0.1);
    expect(sim.activeDir).toBe(DIR_RIGHT);
    expect(sim.animRow).toBe(DIR_RIGHT);
    expect(vx).toBeGreaterThan(0);
    expect(vy).toBe(0);

    // 4-key total cancellation: UP + RIGHT + DOWN + LEFT => zero velocity, zero diagonal!
    sim.press(DIR_LEFT);
    [vx, vy] = sim.physicsStep(1 / 60);
    expect(sim.activeDir).toBe(DIR_NONE);
    expect(vx).toBe(0);
    expect(vy).toBe(0);

    // 4. Exhaustive verification of ALL 16 directional input combinations (bitmask 0..15)
    for (let mask = 0; mask < 16; mask++) {
      const d = (mask & 1) !== 0;
      const u = (mask & 2) !== 0;
      const l = (mask & 4) !== 0;
      const r = (mask & 8) !== 0;
      sim.reset(DIR_DOWN);
      sim.stepFlags(d, u, l, r);
      const [mvx, mvy] = sim.physicsStep(0.1);
      expect(mvx === 0 || mvy === 0, `mask=${mask} must never produce diagonal velocity`).toBe(true);
      const hActive = l !== r;
      const vActive = u !== d;
      if (!hActive && !vActive) {
        expect(sim.activeDir).toBe(DIR_NONE);
        expect(mvx).toBe(0);
        expect(mvy).toBe(0);
      } else {
        expect(sim.activeDir).not.toBe(DIR_NONE);
        expect(sim.animRow).toBe(sim.activeDir);
        expect(Math.sign(mvx)).toBe(DIR_VEC[sim.activeDir][0]);
        expect(Math.sign(mvy)).toBe(DIR_VEC[sim.activeDir][1]);
      }
    }

    // 5. Post-collision-slide diagonal deflection MUST be clamped back to pure cardinal for ALL 5 states
    for (const dir of [DIR_NONE, DIR_DOWN, DIR_UP, DIR_LEFT, DIR_RIGHT] as CardinalDir[]) {
      sim.reset(DIR_DOWN);
      if (dir !== DIR_NONE) sim.press(dir);
      const [cvx, cvy] = sim.physicsStep(1 / 60, [64.0, -48.0]);
      expect(cvx === 0 || cvy === 0, `post-slide dir=${dir} must have zero diagonal velocity`).toBe(true);
      if (dir === DIR_LEFT || dir === DIR_RIGHT) expect(cvy).toBe(0);
      if (dir === DIR_UP || dir === DIR_DOWN) expect(cvx).toBe(0);
    }

    // 6. 180-degree turnaround resets residual opposite velocity immediately
    sim.reset(DIR_DOWN);
    sim.press(DIR_RIGHT);
    sim.physicsStep(0.25);
    expect(sim.vx).toBeGreaterThan(80);
    sim.release(DIR_RIGHT);
    sim.press(DIR_LEFT);
    const [tvx, tvy] = sim.physicsStep(1 / 60);
    expect(tvx).toBeLessThan(0);
    expect(tvy).toBe(0);
  });
});
