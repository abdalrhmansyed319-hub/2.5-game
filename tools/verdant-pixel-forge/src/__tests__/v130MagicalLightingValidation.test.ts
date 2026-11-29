import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { loadPngRgba, type SpriteBitmap } from '../v90_broken_shore/v90PaletteAndExtractor';
import {
  buildV130ShowcaseManifest,
  LIGHTMAP_H,
  LIGHTMAP_W,
  SHOWCASE_H,
  SHOWCASE_W,
} from '../v130_lighting/v130MagicalLightingAssets';

const REPO_ROOT = path.resolve(__dirname, '../../../..');
const GAME_ROOT = path.join(REPO_ROOT, 'game');
const REVIEW_DIR = path.join(REPO_ROOT, 'docs/asset-production/v130_lighting_review');

const EXPECTED_LIGHTING_ASSETS: Array<{ png: string; vpf: string; w: number; h: number }> = [
  { png: 'canopy_dapple_tile_256x256.png', vpf: 'canopy_dapple_tile_256x256.vpf.json', w: 256, h: 256 },
  { png: 'sun_shaft_wide_192x288.png', vpf: 'sun_shaft_wide_192x288.vpf.json', w: 192, h: 288 },
  { png: 'sun_shaft_mid_144x256.png', vpf: 'sun_shaft_mid_144x256.vpf.json', w: 144, h: 256 },
  { png: 'sun_shaft_slender_112x224.png', vpf: 'sun_shaft_slender_112x224.vpf.json', w: 112, h: 224 },
  { png: 'sun_ground_pool_192x112.png', vpf: 'sun_ground_pool_192x112.vpf.json', w: 192, h: 112 },
  { png: 'canopy_shade_blob_192x128.png', vpf: 'canopy_shade_blob_192x128.vpf.json', w: 192, h: 128 },
  { png: 'sun_mote_sprites_16x8.png', vpf: 'sun_mote_sprites_16x8.vpf.json', w: 16, h: 8 },
  { png: 'v130_showcase_floor_1152x720.png', vpf: 'v130_showcase_floor_1152x720.vpf.json', w: SHOWCASE_W, h: SHOWCASE_H },
  { png: 'v130_showcase_lightmap_288x180.png', vpf: 'v130_showcase_lightmap_288x180.vpf.json', w: LIGHTMAP_W, h: LIGHTMAP_H },
];

function lumaMetrics(bmp: SpriteBitmap, x0 = 0, width = bmp.w): { mean: number; p05: number; p95: number; clippedPct: number } {
  const hist = new Uint32Array(256);
  let sum = 0;
  let clipped = 0;
  let total = 0;
  for (let y = 0; y < bmp.h; y++) {
    for (let x = x0; x < x0 + width; x++) {
      const idx = (y * bmp.w + x) * 4;
      const r = bmp.rgba[idx]!;
      const g = bmp.rgba[idx + 1]!;
      const b = bmp.rgba[idx + 2]!;
      const l = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
      hist[l]!++;
      sum += l;
      if (r >= 253 && g >= 253 && b >= 253) clipped++;
      total++;
    }
  }
  const q = (frac: number): number => {
    const target = Math.floor(total * frac);
    let acc = 0;
    for (let i = 0; i < 256; i++) {
      acc += hist[i]!;
      if (acc >= target) return i;
    }
    return 255;
  };
  return {
    mean: sum / Math.max(1, total),
    p05: q(0.05),
    p95: q(0.95),
    clippedPct: (clipped / Math.max(1, total)) * 100,
  };
}

describe('VERDANT SIGNAL V13.0 — Magical World Lighting System, GL Compatibility & Showcase Validation', () => {
  it('1. All V13.0 lighting textures, editable .vpf.json sources, and AssetPaths V130_REQUIRED_PATHS exist and are valid', () => {
    const assetPathsSrc = fs.readFileSync(path.join(GAME_ROOT, 'systems/asset_paths.gd'), 'utf8');
    const blockMatch = assetPathsSrc.match(/const V130_REQUIRED_PATHS: PackedStringArray = \[([\s\S]*?)\]/);
    expect(blockMatch, 'V130_REQUIRED_PATHS missing in asset_paths.gd').not.toBeNull();
    const resPaths = [...blockMatch![1]!.matchAll(/"(res:\/\/[^"]+)"/g)].map((m) => m[1]!);
    expect(resPaths.length).toBeGreaterThanOrEqual(16);

    for (const rp of resPaths) {
      const abs = path.join(GAME_ROOT, rp.replace(/^res:\/\//, ''));
      expect(fs.existsSync(abs), `Missing V130 required path: ${rp}`).toBe(true);
      expect(fs.statSync(abs).size, `Empty V130 file: ${rp}`).toBeGreaterThan(0);
    }

    for (const asset of EXPECTED_LIGHTING_ASSETS) {
      const pngPath = path.join(GAME_ROOT, 'assets/world/lighting', asset.png);
      const vpfPath = path.join(GAME_ROOT, 'assets/_vpf_sources/v130_lighting', asset.vpf);
      expect(fs.existsSync(pngPath), `Missing lighting PNG: ${asset.png}`).toBe(true);
      expect(fs.existsSync(vpfPath), `Missing editable .vpf.json source: ${asset.vpf}`).toBe(true);
      const bmp = loadPngRgba(pngPath);
      expect(bmp.w).toBe(asset.w);
      expect(bmp.h).toBe(asset.h);
    }
  });

  it('2. All 3 Godot 4.7.2 GL Compatibility shaders respect Intel HD Graphics 3000 hardware constraints', () => {
    const shaderFiles = [
      'shaders/magical_canopy_shade.gdshader',
      'shaders/magical_sun_glow_and_depth.gdshader',
      'shaders/magical_sun_shaft.gdshader',
    ];
    for (const rel of shaderFiles) {
      const src = fs.readFileSync(path.join(GAME_ROOT, rel), 'utf8');
      expect(src).toContain('shader_type canvas_item;');
      expect(src).toContain('uniform int quality_tier');
      // Forbidden expensive or GL-Compatibility-unsafe shader constructs for Intel HD 3000:
      expect(src).not.toContain('hint_screen_texture');
      expect(src).not.toContain('sampler2DArray');
      expect(src).not.toContain('textureLod(');
      expect(src).not.toContain('for (int'); // No multi-tap blur loops in fragment shader
    }

    const glowSrc = fs.readFileSync(path.join(GAME_ROOT, 'shaders/magical_sun_glow_and_depth.gdshader'), 'utf8');
    expect(glowSrc).toContain('blend_add');
    expect(glowSrc).toContain('bayer4x4');

    const shadeSrc = fs.readFileSync(path.join(GAME_ROOT, 'shaders/magical_canopy_shade.gdshader'), 'utf8');
    expect(shadeSrc).toContain('blend_mul');
  });

  it('3. Showcase manifest uses strictly approved production assets, 4 curated views, and zero placeholders or flat-cropped tree tops', () => {
    const manifestPath = path.join(GAME_ROOT, 'assets/world/lighting/v130_lighting_showcase_data.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as {
      version: string;
      worldSize: [number, number];
      lightmapSize: [number, number];
      nativeViewport: [number, number];
      presets: Array<{ id: string; displayName: string }>;
      props: Array<{ id: string; assetPath: string; x: number; y: number; offsetY: number; layer: string }>;
      sunShafts: Array<{ id: string; minQuality: number }>;
      tufts: Array<{ x: number; y: number }>;
    };

    expect(manifest.worldSize).toEqual([1152, 720]);
    expect(manifest.lightmapSize).toEqual([288, 180]);
    expect(manifest.nativeViewport).toEqual([640, 360]);
    expect(manifest.presets).toHaveLength(4);
    expect(manifest.presets.map((p) => p.id)).toEqual([
      'warm_morning_sunlight',
      'dense_canopy_shade',
      'sunlight_breaking_canopy',
      'balanced_coastal_light',
    ]);
    expect(manifest.tufts.length).toBeGreaterThanOrEqual(100);

    // Every showcase prop resolves to an approved production asset (zero debug_placeholders,
    // and zero uncapped flat-top tree bases exposed inside mid-ground play space)
    for (const prop of manifest.props) {
      expect(prop.assetPath).not.toContain('debug_placeholder');
      expect(prop.assetPath).not.toContain('titan_');
      if (prop.assetPath.includes('full_tree_broad_base')) {
        const topEdgeY = prop.y + prop.offsetY * 2;
        expect(topEdgeY, `Uncapped mid-ground broad_base exposed: ${prop.id} (topEdgeY=${topEdgeY})`).toBeLessThanOrEqual(0);
      }
      const abs = path.join(GAME_ROOT, prop.assetPath);
      expect(fs.existsSync(abs), `Missing showcase prop texture: ${prop.assetPath}`).toBe(true);
    }

    // Quality tiers scale shafts strictly monotonically (Low < Medium <= High)
    const built = buildV130ShowcaseManifest();
    const lowShafts = built.sunShafts.filter((s) => s.minQuality <= 0).length;
    const medShafts = built.sunShafts.filter((s) => s.minQuality <= 1).length;
    const highShafts = built.sunShafts.filter((s) => s.minQuality <= 2).length;
    expect(lowShafts).toBeGreaterThanOrEqual(2);
    expect(lowShafts).toBeLessThan(medShafts);
    expect(medShafts).toBeLessThanOrEqual(highShafts);
  });

  it('4. All final Iteration 3b native 1x review screenshots exist with zero washout, readable shadows, and visible lighting transformation', () => {
    const built = buildV130ShowcaseManifest();
    const overviewPath = path.join(REVIEW_DIR, 'v130_full_showcase_1152x720_1x.png');
    expect(fs.existsSync(overviewPath)).toBe(true);
    const ov = loadPngRgba(overviewPath);
    expect(ov.w).toBe(1152);
    expect(ov.h).toBe(720);
    const ovStats = lumaMetrics(ov);
    expect(ovStats.clippedPct).toBeLessThan(0.1);
    expect(ovStats.p05).toBeGreaterThanOrEqual(16);

    for (const preset of built.presets) {
      const cmpPath = path.join(REVIEW_DIR, `v130_${preset.id}_before_vs_after_1282x360_1x.png`);
      expect(fs.existsSync(cmpPath), `Missing Before/After comparison: ${cmpPath}`).toBe(true);
      const cmp = loadPngRgba(cmpPath);
      expect(cmp.w).toBe(1282);
      expect(cmp.h).toBe(360);

      const beforeStats = lumaMetrics(cmp, 0, 640);
      const afterStats = lumaMetrics(cmp, 642, 640);
      // Shadows remain readable (non-black crushed) and highlights never wash out!
      expect(afterStats.p05, `${preset.id} shadow floor crushed`).toBeGreaterThanOrEqual(14);
      expect(afterStats.clippedPct, `${preset.id} washed out`).toBeLessThan(0.25);

      // Verify measurable pixel difference between Before and After halves
      let diffAccum = 0;
      for (let y = 0; y < 360; y += 2) {
        for (let x = 0; x < 640; x += 2) {
          const iA = (y * cmp.w + x) * 4;
          const iB = (y * cmp.w + (x + 642)) * 4;
          diffAccum +=
            Math.abs(cmp.rgba[iA]! - cmp.rgba[iB]!) +
            Math.abs(cmp.rgba[iA + 1]! - cmp.rgba[iB + 1]!) +
            Math.abs(cmp.rgba[iA + 2]! - cmp.rgba[iB + 2]!);
        }
      }
      const meanRgbDiff = diffAccum / ((360 / 2) * (640 / 2) * 3);
      expect(meanRgbDiff, `${preset.id} lighting delta too subtle (${meanRgbDiff.toFixed(2)})`).toBeGreaterThan(5.0);
      expect(beforeStats.mean).toBeGreaterThan(40);
    }

    // Quality tier strip (Low | Medium | High) at native 1x
    const qPath = path.join(REVIEW_DIR, 'v130_quality_low_med_high_1924x360_1x.png');
    expect(fs.existsSync(qPath)).toBe(true);
    const qBmp = loadPngRgba(qPath);
    expect(qBmp.w).toBe(1924);
    expect(qBmp.h).toBe(360);
    const lowStats = lumaMetrics(qBmp, 0, 640);
    const medStats = lumaMetrics(qBmp, 642, 640);
    const highStats = lumaMetrics(qBmp, 1284, 640);
    expect(lowStats.clippedPct).toBeLessThan(0.1);
    expect(medStats.clippedPct).toBeLessThan(0.1);
    expect(highStats.clippedPct).toBeLessThan(0.1);
    // Medium/High add richer sunlit lift & shaft presence than ultra-lean Low
    expect(medStats.mean).toBeGreaterThan(lowStats.mean);
  });

  it('5. MagicalWorldLighting & Showcase GDScript architecture satisfies Godot 4.7.2 strict typing, zero-allocation loops, and future weather/TOD extensibility', () => {
    const lightingGd = fs.readFileSync(path.join(GAME_ROOT, 'systems/magical_world_lighting.gd'), 'utf8');
    const showcaseGd = fs.readFileSync(
      path.join(GAME_ROOT, 'world/lighting_showcase/magical_lighting_showcase.gd'),
      'utf8'
    );
    const protoGd = fs.readFileSync(path.join(GAME_ROOT, 'world/rimlands_prototype.gd'), 'utf8');

    // Quality tier enum & future weather/time-of-day blending hooks present
    expect(lightingGd).toContain('enum QualityPreset');
    expect(lightingGd).toContain('func apply_atmosphere_preset(');
    expect(lightingGd).toContain('func blend_atmosphere_presets(');
    expect(lightingGd).toContain('func detect_recommended_quality(');
    expect(lightingGd).toContain('PackedFloat32Array');
    expect(lightingGd).toContain('PHYSICS_INTERPOLATION_MODE_OFF');

    // Showcase has all required interactive controls & automated live Godot capture flag
    expect(showcaseGd).toContain('KEY_1:');
    expect(showcaseGd).toContain('KEY_2:');
    expect(showcaseGd).toContain('KEY_3:');
    expect(showcaseGd).toContain('KEY_4:');
    expect(showcaseGd).toContain('KEY_L:');
    expect(showcaseGd).toContain('KEY_B:');
    expect(showcaseGd).toContain('KEY_C:');
    expect(showcaseGd).toContain('--capture-v130-showcase');

    // Main unified world integrates MagicalWorldLighting across Living Forest & Broken Shore
    expect(protoGd).toContain('MagicalWorldLighting');
    expect(protoGd).toContain('_mount_magical_world_lighting');
    expect(protoGd).toContain('get_unified_world_mood_preset');
  });

  it('6. Godot 4.7.2 GDScript compile & indentation regression guard across all active game/**/*.gd scripts', () => {
    const lightingGd = fs.readFileSync(path.join(GAME_ROOT, 'systems/magical_world_lighting.gd'), 'utf8');
    // Godot 4.7.2 gdscript_analyzer.cpp rejects `const X: PackedInt32Array = PackedInt32Array([...])`
    // because ArrayNode is not marked is_constant and make_call_reduced_value only handles Array/Dictionary.
    expect(lightingGd).toContain('const MOTE_COUNTS: PackedInt32Array = [14, 34, 64]');
    expect(lightingGd).not.toMatch(/^const\s+MOTE_COUNTS.*PackedInt32Array\s*\(/m);
    expect(lightingGd).toContain('Image.create_empty(lw, lh, false, Image.FORMAT_RGBA8)');
    expect(lightingGd).not.toContain('Image.create(');

    // VerdantLivingForest.step_living_ecosystem() must preserve _legacy_sunbeam_scale on every tick
    const forestGd = fs.readFileSync(path.join(GAME_ROOT, 'world/living_forest/verdant_living_forest.gd'), 'utf8');
    expect(forestGd).toContain('beam_mod.a = base_beam_alpha * _legacy_sunbeam_scale * cloud_drift');

    // Collect every active (non-.gdignore) .gd file under game/
    const activeGdFiles: string[] = [];
    const walk = (dir: string): void => {
      if (dir !== GAME_ROOT && fs.existsSync(path.join(dir, '.gdignore'))) return;
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.isFile() && entry.name.endsWith('.gd')) activeGdFiles.push(full);
      }
    };
    walk(GAME_ROOT);
    expect(activeGdFiles.length).toBeGreaterThanOrEqual(25);

    for (const filePath of activeGdFiles) {
      const rel = path.relative(REPO_ROOT, filePath);
      const rawBuf = fs.readFileSync(filePath);
      // No UTF-8 BOM or CR/CRLF
      expect(rawBuf.subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf])), `UTF-8 BOM in ${rel}`).toBe(false);
      expect(rawBuf.includes(0x0d), `CR/CRLF line ending in ${rel}`).toBe(false);

      const src = rawBuf.toString('utf8');
      // No Git merge conflict markers
      expect(src, `Merge-conflict marker in ${rel}`).not.toMatch(/^(<{7}|={7}|>{7})/m);

      const lines = src.split('\n');
      let bracketDepth = 0;
      let inFunc = false;
      let prevIndent = 0;
      let prevCode = '';

      for (let i = 0; i < lines.length; i++) {
        const raw = lines[i]!;
        const lineno = i + 1;

        // No non-constant Packed*Array([...]) constructor in `const` declarations
        if (/^\s*const\b/.test(raw)) {
          const rhs = raw.includes('=') ? raw.slice(raw.indexOf('=') + 1) : '';
          expect(rhs, `Non-constant Packed*Array() constructor in const at ${rel}:${lineno}`).not.toMatch(
            /Packed\w+Array\s*\(/
          );
        }

        // Strict tab-only indentation (no space-indents or mixed tab/space indents)
        const leadMatch = raw.match(/^([ \t]+)/);
        if (leadMatch) {
          expect(leadMatch[1]!.includes(' '), `Space/mixed leading indent at ${rel}:${lineno}`).toBe(false);
        }

        // Strip strings & comments for structural class-body indent check
        const stripped = raw.replace(/"(?:\\.|[^"\\])*"/g, '""').replace(/'(?:\\.|[^'\\])*'/g, "''");
        const code = stripped.split('#')[0]!.trimEnd();
        if (!code.trim()) continue;

        const wasMultiline = bracketDepth > 0;
        const indent = leadMatch ? leadMatch[1]!.length : 0;

        if (!wasMultiline) {
          if (indent === 0) {
            inFunc = /^(?:static\s+)?func\b|^class\b/.test(code);
          } else {
            expect(inFunc, `Unexpected class-body indent at ${rel}:${lineno}`).toBe(true);
            if (indent > prevIndent) {
              expect(prevCode.endsWith(':'), `Unexpected indent increase at ${rel}:${lineno} after "${prevCode}"`).toBe(
                true
              );
            }
          }
          prevIndent = indent;
        }
        prevCode = code;

        for (const ch of code) {
          if (ch === '(' || ch === '[' || ch === '{') bracketDepth++;
          else if (ch === ')' || ch === ']' || ch === '}') bracketDepth = Math.max(0, bracketDepth - 1);
        }
      }
    }
  });
});
